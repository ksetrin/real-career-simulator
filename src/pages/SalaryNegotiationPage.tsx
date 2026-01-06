import { useGameStore } from '../shared/store/useGameStore';
import { useSalaryNegotiation } from '../features/salary-negotiation/model/useSalaryNegotiation';

export const SalaryNegotiationPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const {
    phase, initialOffer, currentOffer, finalOffer, round, history, userInput,
    isLoading, error, formatSalary, startNegotiation, setUserInput,
    submitArgument, acceptOffer, resetNegotiation, maxRounds,
  } = useSalaryNegotiation();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      <div style={{ padding: '14px 22px', borderBottom: '1px solid oklch(0.08 0.015 50)', background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700, marginBottom: 4 }}>SALARY NEGOTIATION</div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 600, color: 'var(--ink-00)' }}>
            {phase === 'intro' ? 'Negotiation Simulator' : `Round ${round} / ${maxRounds}`}
          </div>
        </div>
        <span style={{ flex: 1 }} />
        {currentOffer != null && (
          <span className="pill-tag amber">Current: {formatSalary(currentOffer)}</span>
        )}
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')}>← Studio</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {phase === 'intro' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, paddingTop: 40, textAlign: 'center' as const }}>
            <div className="instruction">
              <div className="lbl">About this mode</div>
              <div className="body">Negotiate a job offer using data-driven arguments. Each round, make your case and the recruiter responds. Maximize your final package.</div>
            </div>
            <button className="cta-jumbo" onClick={startNegotiation}>Start Negotiation <span className="arrow">›</span></button>
          </div>
        )}

        {phase === 'negotiating' && (
          <>
            {/* Offer display */}
            <div className="rail-card" style={{ borderLeft: '3px solid var(--amber)' }}>
              <div className="rt"><span>Current Offer</span><span className="grow" /></div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--amber)', fontVariantNumeric: 'tabular-nums', marginBottom: 4 }}>
                {currentOffer != null ? formatSalary(currentOffer) : '—'}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)' }}>
                Initial: {initialOffer != null ? formatSalary(initialOffer) : '—'}
              </div>
            </div>

            {/* History */}
            {history.length > 0 && (
              <div>
                <div className="t-eyebrow" style={{ marginBottom: 8 }}>Negotiation Log</div>
                {history.map((h, i) => (
                  <div key={i} className={`log${h.role === 'hr' ? ' sys' : ' ok'}`} style={{ marginBottom: 6 }}>
                    <span className="ts">{i + 1}</span>
                    <span className="tag">{h.role === 'hr' ? 'RECR' : 'YOU'}</span>
                    <span className="msg">{h.text}</span>
                  </div>
                ))}
              </div>
            )}

            {isLoading && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', animation: 'blink 1.4s steps(2) infinite' }}>
                HR is responding...
              </div>
            )}

            {phase === 'negotiating' && (
              <>
                <textarea
                  value={userInput}
                  onChange={e => setUserInput(e.target.value)}
                  placeholder="Make your argument..."
                  style={{
                    minHeight: 100,
                    background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                    borderRadius: 'var(--r-sm)', padding: '12px 14px',
                    fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.5,
                    resize: 'vertical', outline: 'none',
                  }}
                  onFocus={e => { e.target.style.borderColor = 'var(--amber-dim)'; }}
                  onBlur={e => { e.target.style.borderColor = 'var(--line)'; }}
                />
                {error && <div className="verdict-box crit"><div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="cta-jumbo" onClick={submitArgument} disabled={isLoading || !userInput.trim()} style={{ opacity: (!userInput.trim() || isLoading) ? 0.4 : 1 }}>
                    Argue <span className="arrow">›</span>
                  </button>
                  <button className="btn btn-teal" onClick={acceptOffer}>Accept Offer</button>
                </div>
              </>
            )}
          </>
        )}

        {phase === 'result' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="verdict-box">
              <div className="k">Final Package</div>
              <div className="pct" style={{ color: 'var(--amber)' }}>{finalOffer != null ? formatSalary(finalOffer) : '—'}</div>
              {initialOffer != null && finalOffer != null && (
                <div className="v teal">+{formatSalary(finalOffer - initialOffer)} above initial offer</div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost" onClick={resetNegotiation}>Try Again</button>
              <button className="btn btn-ghost" onClick={() => setCurrentView('studio')}>← Studio</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
