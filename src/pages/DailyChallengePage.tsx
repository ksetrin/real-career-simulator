import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useGameStore } from '../shared/store/useGameStore';
import { useDailyChallenge } from '../features/daily-challenge/model/useDailyChallenge';
import { SCORE_PERFECT_THRESHOLD } from '../shared/constants/economy';

export const DailyChallengePage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    question, isCompleted, streak, isBonus, goldReward,
    isAnalyzing, evaluation, error,
    userAnswer, setUserAnswer, handleEvaluate, handleClaim,
  } = useDailyChallenge();

  if (isCompleted) {
    return (
      <div className="layout">
        <main className="panel center" style={{ alignItems: 'center', justifyContent: 'center', gap: 20, textAlign: 'center' }}>
          <div className="brand" style={{ flexDirection: 'column', gap: 16 }}>
            <div className="brand-dial" style={{ width: 64, height: 64 }}><span className="glyph t-display" style={{ fontSize: 32 }}>✓</span></div>
            <div className="wordmark" style={{ textAlign: 'center' }}>
              <div className="wordmark-top t-display" style={{ fontSize: 24 }}>Daily Complete</div>
              <div className="wordmark-sub">Challenge Conquered</div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 10 }}>
            {streak > 0 && <span className="pill-tag amber">{streak} DAY STREAK</span>}
          </div>
          
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', letterSpacing: '0.04em', maxWidth: 300, lineHeight: 1.6, marginTop: 10 }}>
            Return tomorrow for the next challenge. No Focus consumed.
          </div>
          
          <button className="cta-jumbo" style={{ marginTop: 20, padding: '0 30px' }} onClick={() => setCurrentView('dashboard')}>
            Return to Vault <span className="arrow">›</span>
          </button>
        </main>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="layout">
      <main className="panel center" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        {/* Header */}
        <div className="panel-head">
          <button className="btn btn-ghost btn-sm" style={{ marginRight: 6 }} onClick={() => setCurrentView('dashboard')}>← Vault</button>
          <span className="label">Daily Challenge</span>
          {isBonus && <span className="sub" style={{ color: 'var(--amber)' }}>Bonus +{goldReward} ◈</span>}
          <span className="grow"></span>
          <div className="hd-stats">
            <div className="hd-stat"><span className="sl">Streak</span><span className="sv amber">{streak}</span></div>
            <div className="hd-stat"><span className="sl">Category</span><span className="sv">{question.category}</span></div>
          </div>
        </div>

        <div className="quiz-layout">
          {/* Question card */}
          <div className="q-card">
            <div className="q-card-head">
              <div className="q-meta">
                <span className="q-disc-b">{question.category.toUpperCase()}</span>
                <span className="q-tier-b">DAILY</span>
              </div>
              <div className="q-text" style={{ fontSize: 16 }}>
                {question.question}
              </div>
            </div>

            <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {!evaluation ? (
                <>
                  <textarea
                    value={userAnswer}
                    onChange={e => setUserAnswer(e.target.value)}
                    placeholder="Formulate your answer..."
                    className="vault-input"
                    style={{
                      width: '100%', minHeight: 180,
                      background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                      borderRadius: 'var(--r-md)', padding: 14,
                      fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.55,
                      resize: 'vertical', outline: 'none', transition: 'all 200ms ease'
                    }}
                    onFocus={e => { e.target.style.borderColor = 'var(--orchid-dim)'; e.target.style.boxShadow = '0 0 0 2px var(--orchid-bed)'; }}
                    onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none'; }}
                  />
                  {error && <div className="verdict-box crit"><div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}
                  
                  <div className="q-footer" style={{ padding: '16px 0 0', borderTop: '1px solid var(--line-soft)' }}>
                    <button
                      className="btn btn-orchid"
                      onClick={handleEvaluate}
                      disabled={isAnalyzing || !userAnswer.trim()}
                      style={{ padding: '0 24px', opacity: (isAnalyzing || !userAnswer.trim()) ? 0.4 : 1 }}
                    >
                      {isAnalyzing ? 'ANALYZING...' : 'SUBMIT ANSWER ›'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className={`verdict-box${evaluation.score >= SCORE_PERFECT_THRESHOLD ? '' : ' crit'}`}>
                    <div className="pct" style={{ color: evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal)' : evaluation.score >= 75 ? 'var(--hazard)' : 'var(--rust)' }}>
                      {evaluation.score}
                    </div>
                    <div className="v" style={{ fontSize: 12 }}>{evaluation.feedback}</div>
                  </div>
                  {evaluation.mentorExplanation && (
                    <div className="instruction" style={{ margin: '10px 0' }}>
                      <div className="lbl">Tech Lead's Note</div>
                      <div className="body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{evaluation.mentorExplanation}</ReactMarkdown></div>
                    </div>
                  )}
                  
                  <div className="q-footer" style={{ padding: '16px 0 0', borderTop: '1px solid var(--line-soft)' }}>
                    <button className="btn btn-teal" onClick={handleClaim} style={{ padding: '0 24px' }}>
                      CLAIM REWARD ›
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
