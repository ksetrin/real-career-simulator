import { useState, useMemo } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { useDailyChallenge } from '../features/daily-challenge/model/useDailyChallenge';
import { AnswerPanel } from '../features/answer-session';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import type { QuizQuestion } from '../shared/types';
import quizData from '../data/quiz';
import { getTodayDateStr } from '../entities/player/lib/dailyChallenge';
import { QuizCard, checkQuizCorrectness } from '../entities/quiz';
import { useQuizExplanation } from '../features/lab-explanation/model/useQuizExplanation';

const allQuizzes = quizData as QuizQuestion[];
const QUIZ_COUNT = 3;

function hashDate(dateStr: string, total: number): number {
  let h = 0;
  for (const c of dateStr) h = ((h * 31) + c.charCodeAt(0)) | 0;
  return Math.abs(h) % total;
}

function pickDailyQuizzes(dateStr: string, pool: QuizQuestion[], count: number): QuizQuestion[] {
  if (pool.length === 0) return [];
  const result: QuizQuestion[] = [];
  const used = new Set<number>();
  let seed = hashDate(dateStr, pool.length);
  for (let i = 0; i < count && result.length < pool.length; i++) {
    while (used.has(seed)) seed = (seed + 1) % pool.length;
    used.add(seed);
    result.push(pool[seed]);
    seed = (seed * 7 + 13) % pool.length;
  }
  return result;
}

export const DailyChallengePage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const dailyQuizProgress = useGameStore(s => s.dailyQuizProgress);
  const saveDailyQuizAnswer = useGameStore(s => s.actions.saveDailyQuizAnswer);
  const setDailyChallengePhase = useGameStore(s => s.actions.setDailyChallengePhase);
  const addArchiveEntry = useGameStore(s => s.actions.addArchiveEntry);

  const {
    question, milestoneCategories,
    isCompleted, streak, isBonus, goldReward,
    isAnalyzing, evaluation, error,
    userAnswer, setUserAnswer, handleEvaluate, handleClaim,
  } = useDailyChallenge();

  const { explain, explanation, loading: explaining, reset: resetExplanation, error: explainError } = useQuizExplanation();

  const today = getTodayDateStr();
  const todayProgress = dailyQuizProgress?.date === today ? dailyQuizProgress : null;

  const [quizIndex, setQuizIndex] = useState<number>(() => {
    const state = useGameStore.getState();
    const today = getTodayDateStr();
    const progress = state.dailyQuizProgress?.date === today ? state.dailyQuizProgress : null;
    if (!progress) return 0;
    const firstNull = progress.answers.findIndex(a => a === null);
    return firstNull === -1 ? Math.max(0, progress.answers.length - 1) : firstNull;
  });
  const [quizSelected, setQuizSelected] = useState<string[]>([]);

  // Derived from persisted store — cannot be reset by refresh
  const phase = todayProgress?.phase ?? 'quiz';
  const quizVerified = (todayProgress?.answers[quizIndex] ?? null) !== null;
  const quizCorrect = todayProgress?.answers.filter(a => a?.isCorrect).length ?? 0;
  // When quiz already verified restore stored selection for display; otherwise use local
  const displaySelectedIds = quizVerified
    ? (todayProgress?.answers[quizIndex]?.selectedIds ?? [])
    : quizSelected;

  const quizPool = useMemo(() => {
    const filtered = milestoneCategories.length > 0
      ? allQuizzes.filter(q => milestoneCategories.includes(q.category))
      : allQuizzes;
    return pickDailyQuizzes(today, filtered.length > 0 ? filtered : allQuizzes, QUIZ_COUNT);
  }, [today, milestoneCategories]);

  const currentQuiz = quizPool[quizIndex] ?? null;
  const isLastQuiz  = quizIndex === quizPool.length - 1;
  const isQuizSummary = isLastQuiz && quizVerified;

  const handleOptionToggle = (id: string) => {
    if (quizVerified || !currentQuiz) return;
    if (currentQuiz.multiSelect) {
      setQuizSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    } else {
      setQuizSelected([id]);
    }
  };

  const handleVerify = () => {
    if (!currentQuiz || quizSelected.length === 0 || quizVerified) return;
    const isRight = checkQuizCorrectness(currentQuiz, quizSelected);
    saveDailyQuizAnswer(quizIndex, quizSelected, isRight);
    const selectedText = quizSelected
      .map(id => currentQuiz.options.find(o => o.id === id)?.text ?? id)
      .join(', ');
    const correctText = currentQuiz.options.filter(o => o.isCorrect).map(o => o.text).join(', ');
    addArchiveEntry({
      id: `daily-quiz-${today}-${quizIndex}`,
      date: new Date().toISOString(),
      type: 'daily',
      title: currentQuiz.question.length > 70 ? currentQuiz.question.slice(0, 70) + '…' : currentQuiz.question,
      category: currentQuiz.category ?? 'Daily',
      score: isRight ? 100 : 0,
      details: {
        question: currentQuiz.question,
        userAnswer: selectedText,
        answer: correctText,
        feedback: isRight ? 'Верно' : `Правильный ответ: ${correctText}`,
      },
    });
  };

  const handleNext = () => {
    resetExplanation();
    if (!isLastQuiz) {
      setQuizIndex(i => i + 1);
      setQuizSelected([]);
    }
  };

  const currentStep = phase === 'quiz' ? quizIndex : QUIZ_COUNT;
  const steps = [...Array.from({ length: QUIZ_COUNT }, (_, i) => `Quiz ${i + 1}`), 'Challenge'];

  if (isCompleted) {
    return (
      <PanelLayout>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, textAlign: 'center', height: '100%' }}>
          <div className="brand" style={{ flexDirection: 'column', gap: 16 }}>
            <div className="brand-dial" style={{ width: 64, height: 64 }}><span className="glyph t-display" style={{ fontSize: 32 }}>✓</span></div>
            <div className="wordmark" style={{ textAlign: 'center' }}>
              <div className="wordmark-top t-display" style={{ fontSize: 24 }}>Daily Complete</div>
              <div className="wordmark-sub">Challenge Conquered</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            {streak > 0 && <span className="pill-tag amber">{streak} DAY STREAK</span>}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', letterSpacing: '0.04em', maxWidth: 300, lineHeight: 1.6 }}>
            Return tomorrow for the next challenge. No Focus consumed.
          </div>
          <button className="cta-jumbo" style={{ padding: '0 30px' }} onClick={() => setCurrentView('dashboard')}>
            Return to Vault <span className="arrow">›</span>
          </button>
        </div>
      </PanelLayout>
    );
  }

  if (!question) return null;

  return (
    <PanelLayout>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

        {/* Header */}
        <div className="panel-head">
          <span className="label">Daily Challenge</span>
          {isBonus && <span className="sub" style={{ color: 'var(--amber)' }}>Bonus +{goldReward} ◈</span>}
          <span className="grow" />
          <div className="hd-stats">
            <div className="hd-stat"><span className="sl">Streak</span><span className="sv amber">{streak}</span></div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ display: 'flex', gap: 6, padding: '10px 20px', borderBottom: '1px solid var(--line-soft)', background: 'var(--bg-deepwell)', flexShrink: 0 }}>
          {steps.map((label, idx) => {
            const isActive = idx === currentStep;
            const isDone = idx < currentStep || (phase === 'open' && idx < QUIZ_COUNT);
            return (
              <div key={label} style={{
                fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.08em',
                padding: '3px 10px', borderRadius: 99,
                background: isActive ? 'var(--orchid)' : isDone ? 'var(--bg-04)' : 'var(--bg-02)',
                color: isActive ? 'var(--bg-deepwell)' : isDone ? 'var(--ink-03)' : 'var(--ink-05)',
                border: `1px solid ${isActive ? 'var(--orchid)' : 'var(--line)'}`,
                fontWeight: isActive ? 700 : 400,
                transition: 'all 200ms ease',
              }}>
                {isDone && !isActive ? '✓ ' : ''}{label}
              </div>
            );
          })}
        </div>

        <div className="quiz-layout" style={{ flex: 1 }}>

          {/* Quiz phase */}
          {phase === 'quiz' && quizPool.length > 0 && currentQuiz && (
            <QuizCard
              question={currentQuiz}
              selectedOptionIds={displaySelectedIds}
              isVerified={quizVerified}
              isCorrect={todayProgress?.answers[quizIndex]?.isCorrect ?? false}
              explanation={explanation}
              isExplaining={explaining}
              explanationError={explainError}
              onOptionToggle={handleOptionToggle}
              onVerify={handleVerify}
              onExplain={() => {
                const wrongText = currentQuiz.options.filter(o => displaySelectedIds.includes(o.id)).map(o => o.text).join(', ');
                const correctText = currentQuiz.options.filter(o => o.isCorrect).map(o => o.text).join(', ');
                explain(currentQuiz.question, wrongText, correctText);
              }}
              onNext={isLastQuiz ? () => { resetExplanation(); setDailyChallengePhase('open'); } : handleNext}
              nextButtonText={isLastQuiz ? 'Continue to Challenge ›' : 'Next ›'}
              currentIndex={quizIndex + 1}
              totalQuestions={QUIZ_COUNT}
              categoryLabel={currentQuiz.category}
              footerExtra={
                isQuizSummary ? (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: quizCorrect >= 2 ? 'var(--teal)' : 'var(--hazard)', marginLeft: 'auto' }}>
                    {quizCorrect}/{QUIZ_COUNT} правильно
                  </span>
                ) : undefined
              }
            />
          )}

          {/* Open question phase */}
          {(phase === 'open' || quizPool.length === 0) && (
            <div className="q-card">
              <div className="q-card-head">
                <div className="q-meta">
                  <span className="q-disc-b">{question.category.toUpperCase()}</span>
                  <span className="q-tier-b">DAILY</span>
                </div>
                <div className="q-text">{question.question}</div>
              </div>
              <div style={{ padding: '0 24px 24px' }}>
                <AnswerPanel
                  userAnswer={userAnswer}
                  onAnswerChange={setUserAnswer}
                  onSubmit={handleEvaluate}
                  isAnalyzing={isAnalyzing}
                  evaluation={evaluation}
                  error={error}
                  onClaim={handleClaim}
                />
              </div>
            </div>
          )}

        </div>
      </div>
    </PanelLayout>
  );
};
