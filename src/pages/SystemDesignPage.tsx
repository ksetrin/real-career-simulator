import { useGameStore } from '../shared/store/useGameStore';
import { useSystemDesign } from '../features/system-design/model/useSystemDesign';

export const SystemDesignPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const { components, placed, toggleComponent, rationale, setRationale, phase, result, submit, error } = useSystemDesign();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      <div style={{ padding: '14px 22px', borderBottom: '1px solid oklch(0.08 0.015 50)', background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700, marginBottom: 4 }}>SYSTEM DESIGN</div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 600, color: 'var(--ink-00)' }}>Architecture Challenge</div>
        </div>
        <span style={{ flex: 1 }} />
        <span className="pill-tag">{placed.length} components selected</span>
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')}>← Studio</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {phase === 'designing' && (
          <>
            <div className="instruction">
              <div className="lbl">Challenge</div>
              <div className="body">Design a <em>scalable web system</em>. Select components and explain your architectural decisions.</div>
            </div>

            {/* Component palette */}
            <div>
              <div className="t-eyebrow" style={{ marginBottom: 10 }}>Available Components</div>
              <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 8 }}>
                {components.map(comp => {
                  const isPlaced = placed.includes(comp);
                  return (
                    <button
                      key={comp}
                      onClick={() => toggleComponent(comp)}
                      style={{
                        appearance: 'none', cursor: 'pointer',
                        padding: '6px 14px',
                        background: isPlaced ? 'var(--amber-bed)' : 'oklch(0.13 0.018 55)',
                        border: `1px solid ${isPlaced ? 'var(--amber-dim)' : 'var(--line)'}`,
                        borderRadius: 'var(--r-sm)',
                        fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 600,
                        color: isPlaced ? 'var(--amber)' : 'var(--ink-03)',
                        letterSpacing: '0.08em', transition: '80ms ease',
                      }}
                    >
                      {isPlaced ? '◉' : '○'} {comp}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected */}
            {placed.length > 0 && (
              <div className="rail-card">
                <div className="rt"><span style={{ color: 'var(--amber)' }}>Your Architecture</span></div>
                <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 6 }}>
                  {placed.map(c => <span key={c} className="pill-tag amber">{c}</span>)}
                </div>
              </div>
            )}

            {/* Rationale */}
            <div>
              <div className="t-eyebrow" style={{ marginBottom: 8, color: 'var(--amber)' }}>Architecture Rationale</div>
              <textarea
                value={rationale}
                onChange={e => setRationale(e.target.value)}
                placeholder="Explain your architectural decisions, tradeoffs, scalability approach..."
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
            <button className="cta-jumbo" onClick={submit} disabled={placed.length === 0 || !rationale.trim()} style={{ alignSelf: 'flex-start', opacity: (placed.length === 0 || !rationale.trim()) ? 0.4 : 1 }}>
              Submit Design <span className="arrow">›</span>
            </button>
          </>
        )}

        {phase === 'evaluating' && (
          <div style={{ textAlign: 'center' as const, paddingTop: 60, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '0.14em', animation: 'blink 1.4s steps(2) infinite' }}>
            ARCHITECT IS REVIEWING YOUR DESIGN...
          </div>
        )}

        {phase === 'result' && result && (
          <>
            <div className={`verdict-box${result.score >= 70 ? '' : ' crit'}`}>
              <div className="pct" style={{ color: result.score >= 70 ? 'var(--teal)' : 'var(--rust)' }}>{result.score}</div>
              <div className="v" style={{ fontSize: 12, lineHeight: 1.55 }}>{result.feedback}</div>
            </div>
            <button className="btn btn-ghost" onClick={() => setCurrentView('studio')}>← Back to Studio</button>
          </>
        )}
      </div>
    </div>
  );
};
