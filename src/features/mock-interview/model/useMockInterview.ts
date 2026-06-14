import { useState, useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import type { Question } from '../../../shared/types';
import type { MockSession, MockRound } from '../../../shared/store/types';
import questionsData from '../../../data/questions/index';

const ALL_QUESTIONS = questionsData as Question[];
const SESSION_SECONDS = 20 * 60; // 20 minutes

export type SessionLevel = 'junior' | 'middle' | 'senior';

export const LEVEL_TIER: Record<SessionLevel, number> = { junior: 1, middle: 2, senior: 3 };
export const LEVEL_LABEL: Record<SessionLevel, string> = {
  junior: 'Junior — Tier 1 questions',
  middle: 'Middle — Tier 2 questions',
  senior: 'Senior — Tier 3+ questions',
};

const ROUND_Q_COUNTS = { hr: 2, technical: 3, system_design: 2 } as const;

const pickForCategory = (cats: string[], count: number, tier?: number): Question[] => {
  let pool = ALL_QUESTIONS.filter(q => cats.includes(q.category));
  if (tier !== undefined) pool = pool.filter(q => (q.tier ?? q.minLevel) <= tier);
  if (pool.length < count) pool = ALL_QUESTIONS.filter(q => cats.includes(q.category));
  return [...pool].sort(() => Math.random() - 0.5).slice(0, count);
};

const buildSession = (level: SessionLevel): MockSession => {
  const tier = LEVEL_TIER[level];
  const hrQs     = pickForCategory(['soft_skills', 'behavioral'], ROUND_Q_COUNTS.hr);
  const techQs   = pickForCategory(['javascript', 'typescript', 'react', 'node', 'css', 'web_basics', 'algorithms'], ROUND_Q_COUNTS.technical, tier);
  const sdQs     = pickForCategory(['system_design', 'architecture', 'databases'], ROUND_Q_COUNTS.system_design);

  const makeRound = (type: MockRound['type'], qs: Question[], status: MockRound['status']): MockRound => ({
    type,
    status,
    score: null,
    questions: qs.map(q => ({ questionId: q.id ?? q.question.slice(0, 30), answer: null, score: null, feedback: null })),
  });

  return {
    id: crypto.randomUUID(),
    level,
    rounds: [
      makeRound('hr', hrQs, 'active'),
      makeRound('technical', techQs, 'pending'),
      makeRound('system_design', sdQs, 'pending'),
    ],
    startedAt: Date.now(),
    currentRoundIdx: 0,
    currentQuestionIdx: 0,
  };
};

export interface RoundResult {
  question: string;
  topic: string;
  category: string;
  score: number;
  feedback: string;
  roundType: MockRound['type'];
}

export const useMockInterview = () => {
  const [level, setLevel]           = useState<SessionLevel>('middle');
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [timeLeft, setTimeLeft]     = useState(SESSION_SECONDS);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Store state
  const activeMockSession     = useGameStore(s => s.activeMockSession);
  const activeProviders       = useGameStore(s => s.activeProviders);
  const providerKeys          = useGameStore(s => s.providerKeys);
  const providers             = useGameStore(s => s.providers);
  const unlockedSkills        = useGameStore(s => s.unlockedSkills);
  const startMockSession      = useGameStore(s => s.actions.startMockSession);
  const submitMockAnswer      = useGameStore(s => s.actions.submitMockAnswer);
  const completeMockSession   = useGameStore(s => s.actions.completeMockSession);
  const abandonMockSession    = useGameStore(s => s.actions.abandonMockSession);
  const addGold               = useGameStore(s => s.actions.addGold);
  const recordTelemetry       = useGameStore(s => s.actions.recordTelemetry);
  const addPrPoints           = useGameStore(s => s.actions.addPrPoints);
  const addArchiveEntry       = useGameStore(s => s.actions.addArchiveEntry);

  const isActive  = !!activeMockSession;
  const allRoundsDone = activeMockSession?.rounds.every(r => r.status === 'complete') ?? false;
  const phase: 'setup' | 'active' | 'complete' = !isActive ? 'setup' : allRoundsDone ? 'complete' : 'active';

  // Timer — runs only when active (not complete)
  useEffect(() => {
    if (phase === 'active') {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  // Sync timer when resuming a session (estimate elapsed) — deferred to avoid sync setState in effect
  useEffect(() => {
    if (activeMockSession && phase === 'active') {
      const elapsed = Math.floor((Date.now() - activeMockSession.startedAt) / 1000);
      const t = setTimeout(() => setTimeLeft(Math.max(0, SESSION_SECONDS - elapsed)), 0);
      return () => clearTimeout(t);
    }
  // Only on session id change (new/resume)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMockSession?.id]);

  const startSession = useCallback(() => {
    const session = buildSession(level);
    startMockSession(session);
    setUserAnswer('');
    setError(null);
  }, [level, startMockSession]);

  const resumeSession = useCallback(() => {
    setUserAnswer('');
    setError(null);
  }, []);

  // Derive current question from session state
  const currentRoundIdx    = activeMockSession?.currentRoundIdx ?? 0;
  const currentQuestionIdx = activeMockSession?.currentQuestionIdx ?? 0;
  const currentRound       = activeMockSession?.rounds[currentRoundIdx] ?? null;
  const currentSessionQ    = currentRound?.questions[currentQuestionIdx] ?? null;

  const currentQuestion: Question | null = currentSessionQ
    ? (ALL_QUESTIONS.find(q => {
        const qId = q.id ?? q.question.slice(0, 30);
        return String(qId) === String(currentSessionQ.questionId);
      }) ?? null)
    : null;

  const totalQuestions = activeMockSession
    ? activeMockSession.rounds.reduce((s, r) => s + r.questions.length, 0)
    : 0;

  const answeredCount = activeMockSession
    ? activeMockSession.rounds.reduce((s, r) => s + r.questions.filter(q => q.score !== null).length, 0)
    : 0;

  const handleSubmit = async () => {
    if (!userAnswer.trim() || !currentQuestion || isAnalyzing || !activeMockSession) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await evaluateWithOracle(
        currentQuestion.question,
        currentQuestion.answer,
        userAnswer,
        activeProviders,
        providerKeys,
        providers,
        unlockedSkills,
        activeMockSession.level,
      );
      recordTelemetry(result.providerId, result.tokens, result.score);
      submitMockAnswer(currentRoundIdx, currentQuestionIdx, userAnswer, result.score, result.feedback);
      addArchiveEntry({
        id: `mock-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'mock-interview',
        title: currentQuestion.question.length > 70 ? currentQuestion.question.slice(0, 70) + '…' : currentQuestion.question,
        category: currentQuestion.category,
        score: result.score,
        details: {
          question: currentQuestion.question,
          userAnswer,
          feedback: result.feedback,
        },
      });
      setUserAnswer('');

      // Check if session is now fully complete (after this submission)
      const updatedRounds = activeMockSession.rounds.map((r, ri) => {
        if (ri !== currentRoundIdx) return r;
        const questions = r.questions.map((q, qi) =>
          qi === currentQuestionIdx ? { ...q, score: result.score } : q,
        );
        return { ...r, questions };
      });
      const sessionDone = updatedRounds.every(r =>
        r.questions.every(q => q.score !== null) ||
        // last question of last round
        (r.type === 'system_design' && updatedRounds.every(rr => rr.questions.every(qq => qq.score !== null || (rr === r && r.questions.indexOf(qq as typeof r.questions[0]) === currentQuestionIdx))))
      );

      if (sessionDone) {
        if (timerRef.current) clearInterval(timerRef.current);
        // Compute overall avg
        const allScores = updatedRounds.flatMap(r => r.questions.map(q => q.score ?? 0));
        const avg = allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;
        if (avg >= 80) addGold(50);
        else if (avg >= 60) addGold(15);
        addPrPoints(avg >= 80 ? 20 : avg >= 60 ? 10 : 5, 'Mock Interview');
      }
    } catch {
      setError('Oracle connection failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Build flat results list for the summary screen
  const results: RoundResult[] = (activeMockSession?.rounds ?? []).flatMap(r =>
    r.questions
      .filter(q => q.score !== null)
      .map(q => {
        const found = ALL_QUESTIONS.find(aq => String(aq.id ?? aq.question.slice(0, 30)) === String(q.questionId));
        return {
          question: found?.question ?? String(q.questionId),
          topic: found?.topic ?? '—',
          category: found?.category ?? '—',
          score: q.score ?? 0,
          feedback: q.feedback ?? '',
          roundType: r.type,
        };
      }),
  );

  const avgScore = results.length > 0
    ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)
    : 0;

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const ROUND_LABELS: Record<MockRound['type'], string> = {
    hr: 'R1 · HR',
    technical: 'R2 · TECHNICAL',
    system_design: 'R3 · SYSTEM DESIGN',
  };

  return {
    level, setLevel, levelLabel: LEVEL_LABEL[level],
    phase, startSession, resumeSession,
    activeMockSession,
    currentRound, currentRoundIdx, currentQuestionIdx,
    currentQuestion,
    totalQuestions, answeredCount,
    userAnswer, setUserAnswer,
    isAnalyzing, error,
    results, avgScore,
    timeLeft, timeStr: formatTime(timeLeft),
    handleSubmit,
    completeMockSession,
    abandonMockSession,
    ROUND_LABELS,
  };
};
