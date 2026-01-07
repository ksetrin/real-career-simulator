import { useState, useCallback } from 'react';
import type { QuizQuestion } from '../shared/types';
import quizData from '../data/quiz';
import { useGameStore } from '../shared/store/useGameStore';
import { useTrainingClaim } from '../features/training-claim/model/useTrainingClaim';
import { MAX_FOCUS_CAPACITY, TIER_UNLOCK_EVERY_N_LEVELS } from '../shared/constants/economy';
import { CategorySelector } from '../features/toggle-category/ui/CategorySelector';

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
    setIsCorrect(correct.every(id => selectedOptionIds.includes(id)) && selectedOptionIds.every(id => correct.includes(id)));
    setIsVerified(true);
  };

  const handleNext = () => {
    if (!currentQuiz) return;
    claimTraining(isCorrect, currentQuiz.category);
    loadRandomQuiz();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* Header */}
      <div style={{ padding: '14px 22px', borderBottom: '1px solid oklch(0.08 0.015 50)', background: 'linear-gradient(180deg, oklch(0.18 0.022 55), var(--bg-deepwell))', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', marginBottom: 4, fontWeight: 700 }}>QUICK QUIZ</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 600, color: 'var(--ink-00)', letterSpacing: '-0.01em' }}>
              {currentQuiz?.question ?? 'Loading...'}
            </div>
          </div>
          <span style={{ flex: 1 }} />
          <span className="pill-tag">{currentQuiz?.category ?? '—'}</span>
          <span className="pill-tag">Tier {currentQuiz?.minLevel ?? '?'}</span>
          <span className={`pill-tag${currentFocus < 5 ? ' rust' : ' amber'}`}>{currentFocus}/{MAX_FOCUS_CAPACITY} ep</span>
        </div>
        
        {/* Category & Tier Filters */}
        <CategorySelector />
      </div>

      {/* Focus empty state */}
      {currentFocus === 0 ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 40, textAlign: 'center' as const, background: 'var(--bg-deepwell)' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, color: 'var(--rust)', letterSpacing: '0.14em' }}>FOCUS DEPLETED</div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 600, color: 'var(--ink-00)' }}>0 / {MAX_FOCUS_CAPACITY} EP</div>
          <button className="cta-jumbo" onClick={() => setCurrentView('tavern')}>Visit Tavern <span className="arrow">›</span></button>
        </div>
      ) : (
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', background: 'var(--bg-deepwell)', display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Options */}
          {currentQuiz?.options.map(option => {
            const selected = selectedOptionIds.includes(option.id);
            let borderColor = selected ? 'var(--amber-dim)' : 'var(--line)';
            let bg = selected ? 'var(--amber-bed)' : 'oklch(0.13 0.018 55)';
            let textColor = selected ? 'var(--amber)' : 'var(--ink-01)';

            if (isVerified) {
              if (option.isCorrect) { borderColor = 'var(--teal-dim)'; bg = 'var(--teal-bed)'; textColor = 'var(--teal)'; }
              else if (selected && !option.isCorrect) { borderColor = 'var(--rust-dim)'; bg = 'var(--rust-bed)'; textColor = 'var(--rust)'; }
              else { borderColor = 'var(--line-soft)'; bg = 'oklch(0.13 0.018 55)'; textColor = 'var(--ink-04)'; }
            }

            return (
              <button
                key={option.id}
                onClick={() => handleOptionToggle(option.id)}
                style={{
                  appearance: 'none', cursor: isVerified ? 'default' : 'pointer',
                  textAlign: 'left' as const, padding: '12px 16px',
                  background: bg, border: `1px solid ${borderColor}`,
                  borderRadius: 'var(--r-sm)', transition: '80ms ease',
                  fontFamily: 'var(--font-sans)', fontSize: 13, color: textColor, lineHeight: 1.4,
                }}
              >
                {option.text}
              </button>
            );
          })}

          {/* Result */}
          {isVerified && (
            <div className={`verdict-box${isCorrect ? '' : ' crit'}`}>
              <div className="k">{isCorrect ? 'Correct' : 'Incorrect'}</div>
              {isCorrect
                ? <div className="v teal">+5 XP in {currentQuiz?.category}</div>
                : <div className="v rust">Correct: {currentQuiz?.options.filter(o => o.isCorrect).map(o => o.text).join(', ')}</div>
              }
            </div>
          )}

          {/* Actions */}
          {!isVerified ? (
            <button
              className="cta-jumbo"
              onClick={verifyAnswer}
              disabled={selectedOptionIds.length === 0}
              style={{ alignSelf: 'flex-start', opacity: selectedOptionIds.length === 0 ? 0.4 : 1 }}
            >
              Check Answer <span className="arrow">›</span>
            </button>
          ) : (
            <button className="cta-jumbo" onClick={handleNext} style={{ alignSelf: 'flex-start' }}>
              Next Question <span className="arrow">›</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
