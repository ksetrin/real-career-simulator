import { useState, useCallback } from 'react';
import type { QuizQuestion } from '../shared/types';
import quizData from '../data/quiz';
import { useGameStore } from '../shared/store/useGameStore';
import { useTrainingClaim } from '../features/training-claim/model/useTrainingClaim';
import { MAX_FOCUS_CAPACITY, TIER_UNLOCK_EVERY_N_LEVELS } from '../shared/constants/economy';
import { CategorySelector } from '../features/toggle-category/ui/CategorySelector';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import './training.css';

const allQuizzes = quizData as QuizQuestion[];

export const TrainingPage = () => {
  const setCurrentView      = useGameStore(s => s.actions.setCurrentView);
  const selectedCategories  = useGameStore(s => s.selectedCategories);
  const selectedTiers       = useGameStore(s => s.selectedTiers);
  const level               = useGameStore(s => s.level);
  const { currentFocus, claimTraining } = useTrainingClaim();

  const getRandomQuiz = useCallback((): QuizQuestion | null => {
    const allowedTier = Math.floor((level - 1) / TIER_UNLOCK_EVERY_N_LEVELS) + 1;
    
    const pool = allQuizzes.filter(q => {
      const cat = q.category || q.id.split('-')[0];
      const qTier = q.minLevel ?? 1;
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(cat);
      const matchesTier = qTier <= allowedTier && (selectedTiers.length === 0 || selectedTiers.includes(qTier));
      return matchesCategory && matchesTier;
    });
    
    const arr = pool.length > 0 ? pool : allQuizzes;
    return arr[Math.floor(Math.random() * arr.length)] || null;
  }, [selectedCategories, selectedTiers, level]);

  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion | null>(() => getRandomQuiz());
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [isVerified, setIsVerified] = useState(false);
  const [isCorrect,  setIsCorrect]  = useState(false);

  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const streak = useGameStore(s => s.streak);

  // When filters change, try to load a new question immediately if the current one doesn't match
  // For simplicity, we just let the user answer the current one or we could force a reload. 
  // Let's rely on the user to press 'Skip/Next' or answer.

  const loadRandomQuiz = useCallback(() => {
    setCurrentQuiz(getRandomQuiz());
    setSelectedOptionIds([]); setIsVerified(false); setIsCorrect(false);
  }, [getRandomQuiz]);

  const handleOptionToggle = (id: string) => {
    if (isVerified || !currentQuiz) return;
    if (currentQuiz.multiSelect) {
      setSelectedOptionIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    } else {
      setSelectedOptionIds([id]);
    }
  };

  const verifyAnswer = () => {
    if (!currentQuiz || selectedOptionIds.length === 0) return;
    const correct = currentQuiz.options.filter(o => o.isCorrect).map(o => o.id);
    const correctGuess = correct.every(id => selectedOptionIds.includes(id)) && selectedOptionIds.every(id => correct.includes(id));
    setIsCorrect(correctGuess);
    setIsVerified(true);
    setSessionTotal(prev => prev + 1);
    if (correctGuess) setSessionCorrect(prev => prev + 1);
  };

  const handleNext = () => {
    if (!currentQuiz) return;
    claimTraining(isCorrect, currentQuiz.category);
    loadRandomQuiz();
  };

  const MARKERS = ['A', 'B', 'C', 'D'];

  const accuracy = sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 0;

  return (
    <PanelLayout
      leftLabel="Sim Lab · Filters"
      left={
        <div style={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <CategorySelector />
        </div>
      }
      rightLabel="Session · Status"
      right={
        <div style={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="rail-card">
            <div className="rt"><span>SESSION STATS</span><span className="grow" /></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--ink-05)', textTransform: 'uppercase' }}>Correct</span>
                <span style={{ fontSize: 20, fontFamily: 'var(--font-sans)', color: 'var(--teal)', fontWeight: 600 }}>{sessionCorrect}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--ink-05)', textTransform: 'uppercase' }}>Total</span>
                <span style={{ fontSize: 20, fontFamily: 'var(--font-sans)', color: 'var(--ink-01)', fontWeight: 600 }}>{sessionTotal}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--ink-05)', textTransform: 'uppercase' }}>Accuracy</span>
                <span style={{ fontSize: 20, fontFamily: 'var(--font-sans)', color: accuracy >= 80 ? 'var(--teal)' : accuracy >= 50 ? 'var(--amber)' : 'var(--rust)', fontWeight: 600 }}>{accuracy}%</span>
              </div>
            </div>
          </div>

          <div className="rail-card">
            <div className="rt"><span>PLAYER STATUS</span><span className="grow" /></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--ink-05)', textTransform: 'uppercase' }}>Streak</span>
                <span style={{ fontSize: 20, fontFamily: 'var(--font-sans)', color: 'var(--amber)', fontWeight: 600 }}>{streak}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: 'var(--ink-05)', textTransform: 'uppercase' }}>Focus</span>
                <span style={{ fontSize: 20, fontFamily: 'var(--font-sans)', color: currentFocus < 5 ? 'var(--rust)' : 'var(--ink-01)', fontWeight: 600 }}>{currentFocus} <span style={{ fontSize: 12 }}>EP</span></span>
              </div>
            </div>
          </div>
          
          <div className="rail-card" style={{ background: 'var(--bg-02)', border: '1px dashed var(--line)' }}>
            <div className="rt"><span>TIPS</span><span className="grow" /></div>
            <div style={{ fontSize: 12, color: 'var(--ink-03)', lineHeight: 1.5, marginTop: 8 }}>
              Quick Quiz is a great way to farm EXP and memorize specifics before attempting high-stakes Arena runs!
            </div>
          </div>
        </div>
      }
    >
        <>
          <div className="panel-head">
            <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')} style={{ marginRight: 6 }}>← SIM LAB</button>
            <span className="label">Quick Quiz</span>
            {selectedCategories.length > 0 && <span className="sub">· {selectedCategories.join(', ')}</span>}
            <span className="grow"></span>
            <div className="hd-stats">
              <div className="hd-stat"><span className="sl">Focus</span><span className={`sv${currentFocus < 5 ? ' rust' : ' amber'}`}>{currentFocus}</span></div>
            </div>
          </div>

          <div className="quiz-layout">
            {/* Progress bar */}
            <div className="q-progress">
              <div className="q-progress-fill" style={{ width: isVerified ? '100%' : '0%' }} />
            </div>

            {/* Focus empty state */}
            {currentFocus === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 40, textAlign: 'center', background: 'var(--bg-deepwell)' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, color: 'var(--rust)', letterSpacing: '0.14em' }}>FOCUS DEPLETED</div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 600, color: 'var(--ink-00)' }}>0 / {MAX_FOCUS_CAPACITY} EP</div>
                <button className="cta-jumbo" onClick={() => setCurrentView('tavern')}>Visit Tavern <span className="arrow">›</span></button>
              </div>
            ) : (
              <>
                <div className="q-card">
                  {/* Question header */}
                  <div className="q-card-head">
                    <div className="q-meta">
                      <span className="q-disc-b">{currentQuiz?.category ?? '—'}</span>
                      <span className="q-tier-b">T {currentQuiz?.minLevel ?? '?'}</span>
                    </div>
                    <div className="q-text">{currentQuiz?.question ?? 'Loading...'}</div>
                  </div>

                  {/* Options */}
                  <div className="q-options">
                    {currentQuiz?.options.map((option, idx) => {
                      const selected = selectedOptionIds.includes(option.id);
                      let cls = 'q-option';
                      if (isVerified) {
                        cls += ' answered';
                        if (option.isCorrect) cls += ' correct';
                        else if (selected) cls += ' wrong';
                      } else if (selected) {
                        cls += ' selected';
                      }
                      return (
                        <button key={option.id} className={cls} onClick={() => handleOptionToggle(option.id)}>
                          <span className="opt-marker">{MARKERS[idx] ?? idx}</span>
                          <span>{option.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Feedback */}
                  {isVerified && (
                    <div className={`feedback-box show ${isCorrect ? 'c' : 'w'}`}>
                      <div className={`fb-tag ${isCorrect ? 'c' : 'w'}`}>{isCorrect ? '✓ ПРАВИЛЬНО' : '✗ НЕВЕРНО'}</div>
                      {!isCorrect && (
                        <div className="fb-text">Верный ответ: {currentQuiz?.options.filter(o => o.isCorrect).map(o => o.text).join(', ')}</div>
                      )}
                    </div>
                  )}

                  {/* Footer actions */}
                  <div className="q-footer">
                    {!isVerified ? (
                      <button
                        className="cta-jumbo"
                        onClick={verifyAnswer}
                        disabled={selectedOptionIds.length === 0}
                        style={{ opacity: selectedOptionIds.length === 0 ? 0.4 : 1 }}
                      >
                        Check Answer <span className="arrow">›</span>
                      </button>
                    ) : (
                      <button className="cta-jumbo" onClick={handleNext}>
                        Next Question <span className="arrow">›</span>
                      </button>
                    )}
                    <span style={{ flex: 1 }} />
                    <button className="btn btn-ghost btn-sm" onClick={loadRandomQuiz} style={{ color: 'var(--ink-05)', fontSize: 10 }}>
                      SKIP
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </>
    </PanelLayout>
  );
};
