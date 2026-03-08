import { useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useGameStore } from '../shared/store/useGameStore';
import { useSpacedRepetition } from '../features/spaced-repetition/model/useSpacedRepetition';
import { LONG_TERM_STREAK } from '../entities/archive/lib/sm2';
import { SCORE_PERFECT_THRESHOLD } from '../shared/constants/economy';

export const ReviewPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    sessionQueue, currentEntry, currentIdx,
    isAnalyzing, evaluation, error,
    userAnswer, setUserAnswer,
    sessionComplete, sessionStarted,
    startSession, handleEvaluate, handleClaim,
  } = useSpacedRepetition();

  useEffect(() => {
    if (!sessionStarted) startSession();
  }, [sessionStarted, startSession]);

  const progressPct = sessionQueue.length > 0 ? Math.round((currentIdx / sessionQueue.length) * 100) : 0;
  const isLongTerm  = (currentEntry?.reviewStreak ?? 0) >= LONG_TERM_STREAK - 1;

  // Complete state
  if (sessionComplete) {
    return (
      <div className="layout">
        <main className="panel center" style={{ alignItems: 'center', justifyContent: 'center', gap: 20, textAlign: 'center' }}>
          <div className="brand" style={{ flexDirection: 'column', gap: 16 }}>
            <div className="brand-dial" style={{ width: 64, height: 64, background: 'var(--teal-bed)', color: 'var(--teal)', borderColor: 'var(--teal-dim)' }}>
              <span className="glyph t-display" style={{ fontSize: 32 }}>✓</span>
            </div>
            <div className="wordmark" style={{ textAlign: 'center' }}>
              <div className="wordmark-top t-display" style={{ fontSize: 24, color: 'var(--teal)' }}>SESSION COMPLETE</div>
              <div className="wordmark-sub">{sessionQueue.length} reviews done</div>
            </div>
          </div>
          
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', letterSpacing: '0.04em', maxWidth: 300, lineHeight: 1.6, marginTop: 10 }}>
            SM-2 intervals updated — next reviews scheduled automatically.
          </div>
          
          <button className="cta-jumbo" style={{ marginTop: 20, padding: '0 30px' }} onClick={() => setCurrentView('dashboard')}>
            Return to Vault <span className="arrow">›</span>
          </button>
        </main>
      </div>
    );
  }

  // Empty queue
  if (!currentEntry) {
    return (
      <div className="layout">
        <main className="panel center" style={{ alignItems: 'center', justifyContent: 'center', gap: 20, textAlign: 'center' }}>
          <div className="brand" style={{ flexDirection: 'column', gap: 16, opacity: 0.5 }}>
            <div className="brand-dial" style={{ width: 64, height: 64, background: 'var(--bg-02)', color: 'var(--ink-05)', borderColor: 'var(--line)' }}>
              <span className="glyph t-display" style={{ fontSize: 32 }}>—</span>
            </div>
            <div className="wordmark" style={{ textAlign: 'center' }}>
              <div className="wordmark-top t-display" style={{ fontSize: 24, color: 'var(--ink-03)' }}>QUEUE IS CLEAR</div>
              <div className="wordmark-sub">No reviews due</div>
            </div>
          </div>
          
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', letterSpacing: '0.04em', maxWidth: 300, lineHeight: 1.6, marginTop: 10 }}>
            Answers due for SRS review will appear here.
          </div>
          
          <button className="btn btn-ghost" style={{ marginTop: 20 }} onClick={() => setCurrentView('archive')}>
            View Archive ›
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="layout">
      <main className="panel center" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        {/* Header */}
        <div className="panel-head">
          <button className="btn btn-ghost btn-sm" style={{ marginRight: 6 }} onClick={() => setCurrentView('dashboard')}>← Vault</button>
          <span className="label">Spaced Repetition Review</span>
          <span className="grow"></span>
          <div className="hd-stats">
            {isLongTerm && <div className="hd-stat"><span className="sv teal">Long-term memory</span></div>}
            <div className="hd-stat"><span className="sl">Progress</span><span className="sv">{currentIdx + 1} / {sessionQueue.length}</span></div>
          </div>
        </div>

        <div className="quiz-layout">
          {/* Progress bar */}
          <div className="q-progress">
            <div className="q-progress-fill teal" style={{ width: `${progressPct}%`, background: 'var(--teal)' }}></div>
          </div>

          {/* Question card */}
          <div className="q-card">
            <div className="q-card-head">
              <div className="q-meta">
                <span className="q-num-b">REVIEW {currentIdx + 1}</span>
                <span className="q-disc-b">{currentEntry.category?.toUpperCase() ?? 'REVIEW'}</span>
                <span className="q-tier-b" style={{ color: 'var(--amber)' }}>LAST {currentEntry.score}</span>
              </div>
              <div className="q-text" style={{ fontSize: 16 }}>
                {currentEntry.details.question}
              </div>
            </div>

            <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {!evaluation ? (
                <>
                  <textarea
                    value={userAnswer}
                    onChange={e => setUserAnswer(e.target.value)}
                    placeholder="Your refined answer..."
                    className="vault-input"
                    style={{
                      width: '100%', minHeight: 180,
                      background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                      borderRadius: 'var(--r-md)', padding: 14,
                      fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.55,
                      resize: 'vertical', outline: 'none', transition: 'all 200ms ease'
                    }}
                    onFocus={e => { e.target.style.borderColor = 'var(--amber-dim)'; e.target.style.boxShadow = '0 0 0 2px var(--amber-bed)'; }}
                    onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none'; }}
                  />
                  {error && <div className="verdict-box crit"><div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}
                  
                  <div className="q-footer" style={{ padding: '16px 0 0', borderTop: '1px solid var(--line-soft)' }}>
                    <button
                      className="btn btn-amber"
                      onClick={handleEvaluate}
                      disabled={isAnalyzing || !userAnswer.trim()}
                      style={{ padding: '0 24px', opacity: (isAnalyzing || !userAnswer.trim()) ? 0.4 : 1 }}
                    >
                      {isAnalyzing ? 'ANALYZING...' : 'SUBMIT REVISION ›'}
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
                      NEXT REVIEW ›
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
