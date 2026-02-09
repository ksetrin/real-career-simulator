import { Icons } from '../shared/ui/Icons';
import { useRef, useEffect } from 'react';
import { COMPANIES } from '../shared/constants';
import { useGameStore } from '../shared/store/useGameStore';
import { useSubmitRaid } from '../features/submit-raid/model/useSubmitRaid';

export const RaidPage = () => {
  const raidState       = useGameStore(s => s.raidState);
  const raidQuestions   = useGameStore(s => s.raidQuestions);
  const raidCurrentIdx  = useGameStore(s => s.raidCurrentIdx);
  const raidUserAnswer  = useGameStore(s => s.raidUserAnswer);
  const raidResult      = useGameStore(s => s.raidResult);
  const targetCompanyId = useGameStore(s => s.targetCompanyId);
  const rolledOffer     = useGameStore(s => s.rolledOffer);
  const raidRerolled    = useGameStore(s => s.raidRerolled);
  const gold            = useGameStore(s => s.gold);

  const setRaidUserAnswer  = useGameStore(s => s.actions.setRaidUserAnswer);
  const setRaidState       = useGameStore(s => s.actions.setRaidState);
  const setCurrentView     = useGameStore(s => s.actions.setCurrentView);
  const setSelectedCategories = useGameStore(s => s.actions.setSelectedCategories);
  const equipOffer         = useGameStore(s => s.actions.equipOffer);
  const rerollRaid         = useGameStore(s => s.actions.rerollRaid);

  const { submitRaidQuestion } = useSubmitRaid();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
  }, [raidUserAnswer]);

  const company = targetCompanyId ? COMPANIES.find(c => c.id === targetCompanyId) : null;
  const currentQ = raidQuestions[raidCurrentIdx];
  const passed = raidResult ? raidResult.score >= 80 : false;

  if (raidState === 'inactive') return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'var(--bg-00)',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Vault grain overlay */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.95  0 0 0 0 0.85  0 0 0 0 0.65  0 0 0 0.045 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        mixBlendMode: 'screen', opacity: 0.6,
      }} />

      {/* Header bar */}
      <div style={{
        position: 'relative', zIndex: 2,
        background: 'linear-gradient(180deg, var(--rust-bed) 0%, var(--bg-01) 100%)',
        border: '0 0 1px 0', borderBottom: '1px solid var(--rust-dim)',
        padding: '12px 22px',
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--rust)', letterSpacing: '0.08em' }}>
          <Icons.Sword /> BOSS RAID
        </div>
        {company && (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.1em' }}>
            · {company.name}
          </span>
        )}
        <span style={{ flex: 1 }} />
        {raidState === 'active' && (
          <span className="pill-tag rust">
            Q {raidCurrentIdx + 1} / {raidQuestions.length}
          </span>
        )}
        {raidState === 'evaluating' && (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--rust)', animation: 'blink 1.4s steps(2) infinite' }}>
            EVALUATING...
          </span>
        )}
        <button className="btn btn-rust btn-sm" onClick={() => { setRaidState('inactive'); setCurrentView('dashboard'); }}>
          Abandon Raid
        </button>
      </div>

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 2, flex: 1, overflowY: 'auto', padding: '24px', maxWidth: 760, margin: '0 auto', width: '100%' }}>

        {/* Active question */}
        {raidState === 'active' && currentQ && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Warning stripe */}
            <div className="warning-stripes" />

            {/* Re-roll banner — only on first question, before first answer */}
            {raidCurrentIdx === 0 && !raidRerolled && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'var(--bg-01)', border: '1px solid var(--amber-faint)',
                borderRadius: 'var(--r-md)', padding: '10px 16px', gap: 12,
              }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em', color: 'var(--amber)', textTransform: 'uppercase' as const, marginBottom: 2 }}>
                    RE-ROLL · ONE-TIME
                  </div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-03)' }}>
                    Не нравятся вопросы? Замени набор за 250 ◈
                  </div>
                </div>
                <button
                  className="btn btn-sm"
                  style={{
                    color: gold >= 250 ? 'var(--amber)' : 'var(--ink-05)',
                    borderColor: gold >= 250 ? 'var(--amber-dim)' : 'var(--line)',
                    background: gold >= 250 ? 'var(--amber-bed)' : 'var(--bg-deepwell)',
                    flexShrink: 0,
                    opacity: gold >= 250 ? 1 : 0.5,
                  }}
                  disabled={gold < 250}
                  onClick={rerollRaid}
                >
                  Re-roll · 250 ◈
                </button>
              </div>
            )}

            {raidRerolled && raidCurrentIdx === 0 && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--teal)', letterSpacing: '0.1em', textAlign: 'center' as const }}>
                ✓ QUESTIONS REROLLED
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <span className="pill-tag rust">{currentQ.topic}</span>
              <span className="pill-tag">Tier {currentQ.minLevel}</span>
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 19, fontWeight: 500, color: 'var(--ink-00)', lineHeight: 1.4 }}>
              {currentQ.question}
            </div>
            <textarea
              ref={textareaRef}
              value={raidUserAnswer}
              onChange={e => setRaidUserAnswer(e.target.value)}
              placeholder="Your answer..."
              style={{
                minHeight: 160,
                background: 'var(--bg-deepwell)', border: '1px solid var(--rust-dim)',
                borderRadius: 'var(--r-md)', padding: 14,
                fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.55,
                resize: 'vertical', outline: 'none',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--rust)'; e.target.style.boxShadow = '0 0 0 2px var(--rust-bed)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--rust-dim)'; e.target.style.boxShadow = 'none'; }}
            />
            <button
              className="cta-jumbo"
              onClick={submitRaidQuestion}
              disabled={!raidUserAnswer.trim()}
              style={{ justifyContent: 'center', opacity: raidUserAnswer.trim() ? 1 : 0.4, background: 'linear-gradient(180deg, var(--rust-dim) 0%, var(--rust-dim) 100%)', borderColor: 'var(--rust-dim)', color: 'var(--ink-00)', boxShadow: '0 0 16px color-mix(in srgb, var(--rust) 30%, transparent)' }}
            >
              {raidCurrentIdx + 1 < raidQuestions.length ? 'Submit & Next' : 'Finish Raid'} <span className="arrow">›</span>
            </button>
          </div>
        )}

        {/* Evaluating */}
        {raidState === 'evaluating' && (
          <div style={{ textAlign: 'center' as const, paddingTop: 60 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--rust)', letterSpacing: '0.1em', marginBottom: 16 }}><Icons.Sword /></div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--rust)', letterSpacing: '0.14em', animation: 'blink 1.4s steps(2) infinite' }}>
              THE BOSS IS JUDGING...
            </div>
          </div>
        )}

        {/* Result */}
        {raidState === 'result' && raidResult && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', textAlign: 'center' as const }}>
            <div className="warning-stripes" style={{ width: '100%' }} />

            <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: passed ? 'var(--amber)' : 'var(--rust)', letterSpacing: '0.1em' }}>
              {passed ? 'RAID CLEARED' : 'RAID FAILED'}
            </div>
            <div className={`score lg ${passed ? 'ok' : 'crit'}`} style={{ fontSize: 40, padding: '12px 24px', minWidth: 100 }}>
              {Math.round(raidResult.score)}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.08em' }}>
              {passed ? 'Average score ≥ 80 · Pass threshold met' : 'Average score &lt; 80 · Requires ≥ 80 to pass'}
            </div>

            {/* Oracle feedback */}
            {raidResult.feedback && (
              <div className="verdict-box" style={{ width: '100%' }}>
                <div className="k">Oracle Verdict</div>
                <div className="v" style={{ fontSize: 12 }}>{raidResult.feedback}</div>
              </div>
            )}

            {/* Offer result */}
            {passed && rolledOffer ? (
              <div className="rail-card" style={{ width: '100%', borderLeft: '3px solid var(--amber)' }}>
                <div className="rt"><span style={{ color: 'var(--amber)' }}>NEW OFFER RECEIVED</span><span className="grow" /></div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--amber)', marginBottom: 6 }}>{rolledOffer.companyName}</div>
                <div className="kv-grid" style={{ marginBottom: 10 }}>
                  <span className="k">Rarity</span>  <span className="v amber">{rolledOffer.rarity}</span>
                  <span className="k">EXP mult</span> <span className="v amber">×{rolledOffer.multipliers.exp.toFixed(2)}</span>
                  <span className="k">Gold mult</span><span className="v amber">×{rolledOffer.multipliers.gold.toFixed(2)}</span>
                </div>
                <button className="btn btn-amber btn-sm" onClick={() => { equipOffer(rolledOffer.id); setRaidState('inactive'); setCurrentView('career'); }}>
                  Equip Offer ›
                </button>
              </div>
            ) : passed ? (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)' }}>No offer rolled this time.</div>
            ) : null}

            <div style={{ display: 'flex', gap: 12 }}>
              <button className="cta-jumbo" onClick={() => { setRaidState('inactive'); setCurrentView('dashboard'); }}>
                Return to Vault <span className="arrow">›</span>
              </button>
              {passed && (
                <button className="btn btn-ghost" onClick={() => { setSelectedCategories([]); setRaidState('inactive'); setCurrentView('arena'); }}>
                  Practice Weaknesses
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
