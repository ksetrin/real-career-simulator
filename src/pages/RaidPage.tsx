import { Icons } from '../shared/ui/Icons';
import { useRef, useEffect } from 'react';
import { COMPANIES } from '../shared/constants';
import { useGameStore } from '../shared/store/useGameStore';
import { useSessionStore } from '../shared/store/useSessionStore';
import { useSubmitRaid } from '../features/submit-raid/model/useSubmitRaid';

export const RaidPage = () => {
  const raidState       = useGameStore(s => s.raidState);
  const raidQuestions   = useGameStore(s => s.raidQuestions);
  const raidCurrentIdx  = useGameStore(s => s.raidCurrentIdx);
  const raidUserAnswer  = useGameStore(s => s.raidUserAnswer);
  const raidResult      = useSessionStore(s => s.raidResult);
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
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', flexDirection: 'column', background: 'var(--bg-00)', overflow: 'hidden' }}>

      {/* Vault grain overlay */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.95  0 0 0 0 0.85  0 0 0 0 0.65  0 0 0 0.045 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        mixBlendMode: 'screen', opacity: 0.6,
      }} />

      <main className="panel center" style={{ flex: 1, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 2 }}>
        
        {/* Header bar */}
        <div className="panel-head" style={{ borderBottom: '1px solid var(--rust-dim)' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--rust)', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icons.Sword /> BOSS RAID
          </div>
          {company && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.1em' }}>
              · {company.name}
            </span>
          )}
          <span className="grow" />
          
          <div className="hd-stats">
            {raidState === 'active' && (
              <div className="hd-stat"><span className="sv rust">Q {raidCurrentIdx + 1} / {raidQuestions.length}</span></div>
            )}
            {raidState === 'evaluating' && (
              <div className="hd-stat"><span className="sv rust" style={{ animation: 'blink 1.4s steps(2) infinite' }}>ОЦЕНКА...</span></div>
            )}
            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--rust)', borderColor: 'var(--rust-dim)', background: 'var(--rust-bed)' }} onClick={() => { setRaidState('inactive'); setCurrentView('dashboard'); }}>
              Покинуть рейд
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="quiz-layout" style={{ maxWidth: 760, margin: '0 auto', width: '100%', padding: '24px 22px' }}>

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
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em', color: 'var(--amber)', textTransform: 'uppercase', marginBottom: 2 }}>
                      ПЕРЕБРОС · ОДНОРАЗОВО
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
                    Переброс · 250 ◈
                  </button>
                </div>
              )}

              {raidRerolled && raidCurrentIdx === 0 && (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--teal)', letterSpacing: '0.1em', textAlign: 'center' }}>
                  ✓ ВОПРОСЫ ПЕРЕБРОШЕНЫ
                </div>
              )}

              <div className="q-card" style={{ borderColor: 'var(--rust-dim)', boxShadow: 'inset 0 1px 0 var(--bevel-lo), 0 4px 16px rgba(0,0,0,0.4), 0 0 20px var(--rust-bed)' }}>
                <div className="q-card-head" style={{ borderBottom: '1px solid var(--rust-bed)' }}>
                  <div className="q-meta">
                    <span className="q-num-b" style={{ color: 'var(--rust)' }}>ВОПРОС РЕЙДА {raidCurrentIdx + 1}</span>
                    <span className="q-disc-b">{currentQ.topic.toUpperCase()}</span>
                    <span className="q-tier-b">УРОВЕНЬ {currentQ.minLevel}</span>
                  </div>
                  <div className="q-text">
                    {currentQ.question}
                  </div>
                </div>

                <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <textarea
                    ref={textareaRef}
                    value={raidUserAnswer}
                    onChange={e => setRaidUserAnswer(e.target.value)}
                    placeholder="Приведи свою защиту..."
                    className="vault-input"
                    style={{
                      width: '100%', minHeight: 180,
                      background: 'var(--bg-deepwell)', border: '1px solid var(--rust-dim)',
                      borderRadius: 'var(--r-md)', padding: 14,
                      fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.55,
                      resize: 'vertical', outline: 'none', transition: 'all 200ms ease'
                    }}
                    onFocus={e => { e.target.style.borderColor = 'var(--rust)'; e.target.style.boxShadow = '0 0 0 2px var(--rust-bed)'; }}
                    onBlur={e => { e.target.style.borderColor = 'var(--rust-dim)'; e.target.style.boxShadow = 'none'; }}
                  />
                  <div className="q-footer" style={{ padding: '16px 0 0', borderTop: '1px solid var(--rust-bed)' }}>
                    <button
                      className="cta-jumbo"
                      onClick={submitRaidQuestion}
                      disabled={!raidUserAnswer.trim()}
                      style={{ 
                        justifyContent: 'center', opacity: raidUserAnswer.trim() ? 1 : 0.4, 
                        background: 'linear-gradient(180deg, var(--rust-dim) 0%, var(--rust-dim) 100%)', 
                        borderColor: 'var(--rust-dim)', color: 'var(--ink-00)', 
                        boxShadow: '0 0 16px color-mix(in srgb, var(--rust) 30%, transparent)' 
                      }}
                    >
                      {raidCurrentIdx + 1 < raidQuestions.length ? 'Отправить и дальше' : 'Завершить рейд'} <span className="arrow">›</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Evaluating */}
          {raidState === 'evaluating' && (
            <div style={{ textAlign: 'center', paddingTop: 60 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--rust)', letterSpacing: '0.1em', marginBottom: 16 }}><Icons.Sword /></div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--rust)', letterSpacing: '0.14em', animation: 'blink 1.4s steps(2) infinite' }}>
                БОСС ВЫНОСИТ ВЕРДИКТ...
              </div>
            </div>
          )}

          {/* Result */}
          {raidState === 'result' && raidResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', textAlign: 'center' }}>
              <div className="warning-stripes" style={{ width: '100%' }} />

              <div className="brand" style={{ flexDirection: 'column', gap: 16 }}>
                <div className="brand-dial" style={{ width: 80, height: 80, background: passed ? 'var(--amber-bed)' : 'var(--rust-bed)', color: passed ? 'var(--amber)' : 'var(--rust)', borderColor: passed ? 'var(--amber-dim)' : 'var(--rust-dim)' }}>
                  <span className="glyph t-display" style={{ fontSize: 32 }}>{passed ? '★' : '✕'}</span>
                </div>
                <div className="wordmark" style={{ textAlign: 'center' }}>
                  <div className="wordmark-top t-display" style={{ fontSize: 28, color: passed ? 'var(--amber)' : 'var(--rust)' }}>
                    {passed ? 'РЕЙД ПРОЙДЕН' : 'РЕЙД ПРОВАЛЕН'}
                  </div>
                  <div className="wordmark-sub">
                    {passed ? 'Средний балл ≥ 80 · порог пройден' : 'Средний балл < 80 · нужно ≥ 80 для прохождения'}
                  </div>
                </div>
              </div>

              <div className={`score lg ${passed ? 'ok' : 'crit'}`} style={{ fontSize: 40, padding: '12px 24px', minWidth: 100 }}>
                {Math.round(raidResult.score)}
              </div>

              {/* Oracle feedback */}
              {raidResult.feedback && (
                <div className="verdict-box" style={{ width: '100%', textAlign: 'left' }}>
                  <div className="k">Вердикт Oracle</div>
                  <div className="v" style={{ fontSize: 12 }}>{raidResult.feedback}</div>
                </div>
              )}

              {/* Offer result */}
              {passed && rolledOffer ? (
                <div className="rail-card" style={{ width: '100%', borderLeft: '3px solid var(--amber)', textAlign: 'left' }}>
                  <div className="rt"><span style={{ color: 'var(--amber)' }}>ПОЛУЧЕН НОВЫЙ ОФФЕР</span><span className="grow" /></div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--amber)', marginBottom: 6 }}>{rolledOffer.companyName}</div>
                  <div className="kv-grid" style={{ marginBottom: 10 }}>
                    <span className="k">Редкость</span>  <span className="v amber">{rolledOffer.rarity}</span>
                    <span className="k">Множ. EXP</span> <span className="v amber">×{rolledOffer.multipliers.exp.toFixed(2)}</span>
                    <span className="k">Множ. Gold</span><span className="v amber">×{rolledOffer.multipliers.gold.toFixed(2)}</span>
                  </div>
                  <button className="btn btn-amber btn-sm" onClick={() => { equipOffer(rolledOffer.id); setRaidState('inactive'); setCurrentView('career'); }}>
                    Экипировать оффер ›
                  </button>
                </div>
              ) : passed ? (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)' }}>На этот раз оффер не выпал.</div>
              ) : null}

              <div style={{ display: 'flex', gap: 12 }}>
                <button className="cta-jumbo" onClick={() => { setRaidState('inactive'); setCurrentView('dashboard'); }}>
                  Вернуться в Vault <span className="arrow">›</span>
                </button>
                {passed && (
                  <button className="btn btn-ghost" onClick={() => { setSelectedCategories([]); setRaidState('inactive'); setCurrentView('arena'); }}>
                    Тренировать слабые места
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
