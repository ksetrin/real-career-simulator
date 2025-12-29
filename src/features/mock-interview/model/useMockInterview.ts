import { useState, useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import type { Question } from '../../../shared/types';
import questionsData from '../../../data/questions';

const ALL_QUESTIONS = questionsData as Question[];
const SESSION_QUESTIONS = 5;
const SESSION_SECONDS = 20 * 60; // 20 minutes

export type SessionLevel = 'junior' | 'middle' | 'senior';

const LEVEL_TIER: Record<SessionLevel, number> = { junior: 1, middle: 2, senior: 3 };
const LEVEL_LABEL: Record<SessionLevel, string> = {
  junior: 'Junior — Tier 1 questions',
  middle: 'Middle — Tier 2 questions',
  senior: 'Senior — Tier 3+ questions',
};

const pickQuestions = (level: SessionLevel): Question[] => {
  const tier = LEVEL_TIER[level];
  const pool = ALL_QUESTIONS.filter(q => (q.tier ?? q.minLevel) === tier);
  const fallback = ALL_QUESTIONS.filter(q => q.minLevel <= tier);
  const source = pool.length >= SESSION_QUESTIONS ? pool : fallback;
  return [...source].sort(() => Math.random() - 0.5).slice(0, SESSION_QUESTIONS);
};

export interface RoundResult {
  question: string;
  topic: string;
  category: string;
  score: number;
  feedback: string;
}

export const useMockInterview = () => {
  const [level, setLevel] = useState<SessionLevel>('middle');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [phase, setPhase] = useState<'setup' | 'active' | 'complete'>('setup');
  const [timeLeft, setTimeLeft] = useState(SESSION_SECONDS);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);
  const addCrystals = useGameStore(s => s.actions.addCrystals);
  const recordTelemetry = useGameStore(s => s.actions.recordTelemetry);

  useEffect(() => {
    if (phase === 'active') {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            setPhase('complete');
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  const startSession = useCallback(() => {
    const qs = pickQuestions(level);
    setQuestions(qs);
    setCurrentIdx(0);
    setResults([]);
    setUserAnswer('');
    setTimeLeft(SESSION_SECONDS);
    setPhase('active');
    setError(null);
  }, [level]);

  const currentQuestion = questions[currentIdx] ?? null;

  const handleSubmit = async () => {
    if (!userAnswer.trim() || !currentQuestion || isAnalyzing) return;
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
      );
      recordTelemetry(result.providerId, result.tokens, result.score);
      const round: RoundResult = {
        question: currentQuestion.question,
        topic: currentQuestion.topic,
        category: currentQuestion.category,
        score: result.score,
        feedback: result.feedback,
      };
      setResults(prev => {
        const next = [...prev, round];
        if (next.length >= SESSION_QUESTIONS) {
          if (timerRef.current) clearInterval(timerRef.current);
          setPhase('complete');
          const avg = Math.round(next.reduce((s, r) => s + r.score, 0) / next.length);
          if (avg >= 80) addCrystals(30);
          else if (avg >= 60) addCrystals(10);
        }
        return next;
      });
      setUserAnswer('');
      setCurrentIdx(i => i + 1);
    } catch {
      setError('Oracle connection failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const avgScore = results.length > 0
    ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)
    : 0;

  return {
    level, setLevel, levelLabel: LEVEL_LABEL[level],
    phase, startSession,
    currentQuestion, currentIdx, totalQuestions: SESSION_QUESTIONS,
    userAnswer, setUserAnswer,
    isAnalyzing, error,
    results, avgScore,
    timeLeft, timeStr: formatTime(timeLeft),
    handleSubmit,
  };
};
