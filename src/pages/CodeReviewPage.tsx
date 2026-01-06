import { useGameStore } from '../shared/store/useGameStore';
import { useCodeReview } from '../features/code-review/model/useCodeReview';

export const CodeReviewPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const { currentPR, userReview, setUserReview, phase, result, error, nextPR, submit, reset, prCount, prIndex } = useCodeReview();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      <div style={{ padding: '14px 22px', borderBottom: '1px solid oklch(0.08 0.015 50)', background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700, marginBottom: 4 }}>CODE REVIEW</div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 600, color: 'var(--ink-00)' }}>
            {currentPR?.title ?? 'Code Review Arena'}
          </div>
        </div>
        <span style={{ flex: 1 }} />
        <span className="pill-tag">{prIndex + 1} / {prCount}</span>
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')}>← Studio</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {phase === 'evaluating' && (
          <div style={{ textAlign: 'center' as const, paddingTop: 60, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '0.14em', animation: 'blink 1.4s steps(2) infinite' }}>
            REVIEWING YOUR FEEDBACK...
          </div>
        )}

        {phase === 'reviewing' && currentPR && (
          <>
            <div className="rail-card">
              <div className="rt"><span>PR Description</span></div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--ink-03)', lineHeight: 1.5 }}>
                Issues: {currentPR.knownIssues?.join(' · ') ?? 'Review the code below'}
              </div>
            </div>
            {currentPR.code && (
              <div>
                <div className="t-eyebrow" style={{ marginBottom: 8 }}>Code Changes</div>
                <pre style={{ background: 'oklch(0.10 0.018 55)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-02)', lineHeight: 1.6, overflowX: 'auto' }}>
                  {currentPR.code}
                </pre>
              </div>
            )}
            <div>
              <div className="t-eyebrow" style={{ marginBottom: 8, color: 'var(--amber)' }}>Your Review</div>
              <textarea
                value={userReview}
                onChange={e => setUserReview(e.target.value)}
                placeholder="Provide your code review feedback..."
                style={{
                  width: '100%', minHeight: 120,
                  background: 'var(--bg-deepwell)', border: '1px solid var(--amber-faint)',
                  borderRadius: 'var(--r-sm)', padding: '12px 14px',
                  fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.5,
                  resize: 'vertical', outline: 'none', boxSizing: 'border-box' as const,
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--amber-dim)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--amber-faint)'; }}
              />
            </div>
            {error && <div className="verdict-box crit"><div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}
            <button className="cta-jumbo" onClick={submit} disabled={!userReview.trim()} style={{ alignSelf: 'flex-start', opacity: userReview.trim() ? 1 : 0.4 }}>
              Submit Review <span className="arrow">›</span>
            </button>
          </>
        )}

        {phase === 'result' && result && (
          <>
            <div className={`verdict-box${result.score >= 70 ? '' : ' crit'}`}>
              <div className="pct" style={{ color: result.score >= 70 ? 'var(--teal)' : 'var(--rust)' }}>{result.score}</div>
              <div className="v" style={{ fontSize: 12 }}>{result.feedback}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="cta-jumbo" onClick={nextPR}>Next PR <span className="arrow">›</span></button>
              <button className="btn btn-ghost" onClick={reset}>Reset</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
