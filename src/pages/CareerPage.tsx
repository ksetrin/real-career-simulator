import { Icons } from '../shared/ui/Icons';
import { useEffect, useState } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { COMPANIES } from '../shared/constants';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import type { Offer } from '../shared/types';

// Dev helper — keep for QA
const useDevHelper = () => {
  useEffect(() => {
    const win = window as typeof globalThis & { addTestOffer?: (rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary') => void };
    win.addTestOffer = (rarity) => {
      const names: Record<string, string> = { Legendary: 'GigaCorp Quantum', Epic: 'Goldman FinTech', Rare: 'CryptoVault Inc', Common: 'Stealth AI Startup' };
      const mults: Record<string, { exp: number; gold: number; debt: number }> = {
        Common: { exp: 1.2, gold: 1.2, debt: 0 }, Rare: { exp: 1.55, gold: 1.45, debt: 1 },
        Epic: { exp: 2.10, gold: 1.95, debt: 3 }, Legendary: { exp: 3.25, gold: 2.80, debt: 5 },
      };
      const m = mults[rarity];
      const o: Offer = { id: crypto.randomUUID(), companyName: names[rarity], rarity, multipliers: { exp: m.exp, gold: m.gold }, techDebtPenalty: m.debt };
      useGameStore.getState().actions.addOffer(o);
    };
    return () => { delete win.addTestOffer; };
  }, []);
};

const RARITY_COLOR: Record<string, string> = {
  Legendary: 'var(--amber)',
  Epic:      'var(--orchid)',
  Rare:      'var(--teal)',
  Common:    'var(--ink-04)',
};

const OfferCard = ({ offer, isActive, onEquip, onRemove }: {
  offer: Offer; isActive: boolean;
  onEquip: () => void; onRemove: () => void;
}) => (
  <div className="rail-card" style={{ borderLeft: `3px solid ${RARITY_COLOR[offer.rarity] ?? 'var(--line)'}`, marginBottom: 8 }}>
    <div className="rt">
      <span style={{ color: RARITY_COLOR[offer.rarity] ?? 'var(--ink-04)' }}>
        {offer.rarity.toUpperCase()}
      </span>
      <span className="grow" />
      {isActive && <span className="pill-tag teal">Active</span>}
    </div>
    <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600, color: 'var(--ink-00)', marginBottom: 8 }}>
      {offer.companyName}
    </div>
    <div className="kv-grid" style={{ marginBottom: 10 }}>
      <span className="k">EXP mult</span>   <span className="v amber">×{offer.multipliers.exp.toFixed(2)}</span>
      <span className="k">Gold mult</span>  <span className="v amber">×{offer.multipliers.gold.toFixed(2)}</span>
      <span className="k">Debt /wk</span>   <span className={`v${offer.techDebtPenalty > 0 ? ' rust' : ''}`}>+{offer.techDebtPenalty}</span>
    </div>
    <div style={{ display: 'flex', gap: 6 }}>
      {!isActive && <button className="btn btn-amber btn-sm" onClick={onEquip}>Equip</button>}
      {isActive  && <button className="btn btn-ghost btn-sm" onClick={onRemove}>Unequip</button>}
      {!isActive && <button className="btn btn-rust btn-sm" onClick={onRemove}>Discard</button>}
    </div>
  </div>
);

// Left panel — offers
const CareerLeft = () => {
  const offers      = useGameStore(s => s.offers);
  const activeOffer = useGameStore(s => s.activeOffer);
  const equipOffer  = useGameStore(s => s.actions.equipOffer);
  const removeOffer = useGameStore(s => s.actions.removeOffer);

  return (
    <div className="scroll">
      <div className="rail-card" style={{ marginBottom: 0 }}>
        <div className="rt"><span>EMPLOYMENT STATUS</span></div>
        {activeOffer ? (
          <>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'var(--teal)', marginBottom: 4 }}>
              Employed
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--ink-00)', marginBottom: 6 }}>
              {activeOffer.companyName}
            </div>
            <div className="kv-grid">
              <span className="k">EXP</span>  <span className="v amber">×{activeOffer.multipliers.exp.toFixed(2)}</span>
              <span className="k">Gold</span> <span className="v amber">×{activeOffer.multipliers.gold.toFixed(2)}</span>
              <span className="k">Debt</span> <span className={`v${activeOffer.techDebtPenalty > 0 ? ' rust' : ''}`}>+{activeOffer.techDebtPenalty}/wk</span>
            </div>
          </>
        ) : (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--ink-05)', letterSpacing: '0.06em', lineHeight: 1.5 }}>
            Freelancer · No active contract.<br/>
            Pass an interview to get an offer.
          </div>
        )}
      </div>

      {offers.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div className="t-eyebrow" style={{ marginBottom: 10 }}>
            Offers in wallet ({offers.length})
          </div>
          {offers.map(o => (
            <OfferCard
              key={o.id}
              offer={o}
              isActive={activeOffer?.id === o.id}
              onEquip={() => equipOffer(o.id)}
              onRemove={() => removeOffer(o.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Center — companies
const CareerCenter = () => {
  const gold            = useGameStore(s => s.gold);
  const raidTickets     = useGameStore(s => s.raidTickets);
  const startRaid       = useGameStore(s => s.actions.startRaid);
  const startCompanyRaid = useGameStore(s => s.actions.startCompanyRaid);
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 22, background: 'var(--bg-deepwell)', minHeight: 0 }}>

      {/* ── Career Header ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', marginBottom: 6, fontWeight: 700 }}>
            05 · CAREER
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em', marginBottom: 4 }}>
            Career · Real Interviews
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' as const }}>
            Вступительный взнос · средний балл ≥ <span style={{ color: 'var(--amber)' }}>80</span> → постоянный оффер-контракт
          </div>
        </div>
        <div style={{ textAlign: 'right' as const, fontFamily: 'var(--font-mono)' }}>
          <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: 'var(--ink-04)' }}>
            Tickets
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--orchid)', fontVariantNumeric: 'tabular-nums' as const }}>
            {raidTickets} <Icons.Ticket />
          </div>
        </div>
      </div>

      {/* ── Boss Raid Hero ── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>● BOSS RAID</span>
          <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
        </div>
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr auto', gap: 20, alignItems: 'center',
          background: `linear-gradient(135deg, color-mix(in srgb, var(--bg-01) 50%, transparent), var(--bg-01))`,
          border: '1px solid var(--orchid-dim)',
          borderRadius: 'var(--r-md)',
          padding: '20px 24px',
          boxShadow: '0 0 0 1px color-mix(in srgb, var(--amber-mid) 15%, transparent), inset 0 1px 0 var(--bg-04)',
          overflow: 'hidden',
          position: 'relative' as const,
        }}>
          <div style={{ position: 'absolute' as const, top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, var(--orchid), transparent)', opacity: 0.4 }} />
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--orchid)', fontWeight: 700, marginBottom: 4 }}>
              ▼ BOSS RAID · ROLL
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em', marginBottom: 8 }}>
              Senior <em style={{ fontStyle: 'normal', color: 'var(--orchid)' }}>Crucible</em> · 3 вопроса
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-03)', lineHeight: 1.5, marginBottom: 16, maxWidth: 380 }}>
              Три вопроса уровня Senior. Случайный оффер при успехе — rarity-roll зависит от уровня.
            </div>
            <div style={{ display: 'flex', gap: 20, fontFamily: 'var(--font-mono)', fontSize: 10, marginBottom: 16 }}>
              {[
                { k: 'cost',     v: '1 <Icons.Ticket />', color: 'var(--orchid)' },
                { k: 'pass ≥',   v: '75',   color: 'var(--amber)' },
                { k: 'reward',   v: 'offer', color: 'var(--teal)' },
              ].map(s => (
                <div key={s.k}>
                  <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--ink-05)' }}>{s.k}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: s.color, fontVariantNumeric: 'tabular-nums' as const, marginTop: 2 }}>{s.v}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="btn btn-tall"
                style={{ color: 'var(--orchid)', borderColor: 'var(--orchid-dim)', background: 'var(--orchid-bed)', opacity: raidTickets > 0 ? 1 : 0.4 }}
                disabled={raidTickets <= 0}
                onClick={startRaid}
              >
                {raidTickets > 0 ? 'Enter Raid ›' : 'No tickets'}
              </button>
            </div>
          </div>
          {/* Rarity orb */}
          <div style={{ display: 'flex', flexDirection: 'column' as const, alignItems: 'center', gap: 6 }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'radial-gradient(circle, var(--orchid) 0%, var(--bg-01) 70%)', border: '1px solid var(--orchid)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px color-mix(in srgb, var(--amber-mid) 40%, transparent)' }}>
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="var(--ink-00)" strokeWidth="1.5" strokeLinejoin="round">
                <path d="M12 2 L14 9 L21 9 L15 13 L17 21 L12 17 L7 21 L9 13 L3 9 L10 9 Z"/>
              </svg>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', color: 'var(--orchid)', textTransform: 'uppercase' as const }}>
              RARITY ROLL
            </div>
          </div>
        </div>
      </div>

      {/* ── Company Interviews ── */}
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
        <span>COMPANY INTERVIEWS</span>
        <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
        <span style={{ fontSize: 10, color: 'var(--ink-05)' }}>AVG ≥ 80 → OFFER</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {COMPANIES.map(company => {
          const canAfford = gold >= company.cost;
          const isSelected = activeId === company.id;
          const rarityLabel = company.offerMultiplier >= 2 ? 'Legendary' : company.offerMultiplier >= 1.5 ? 'Epic' : 'Rare';
          const tierLabel   = company.difficulty >= 5 ? 'L+' : company.difficulty >= 4 ? 'SR' : 'MID';
          const tierColor   = tierLabel === 'L+' ? 'var(--orchid)' : tierLabel === 'SR' ? 'var(--amber)' : 'var(--teal)';
          const tierBed     = tierLabel === 'L+' ? 'var(--orchid-bed)' : tierLabel === 'SR' ? 'var(--amber-bed)' : 'var(--teal-bed)';
          const tierDim     = tierLabel === 'L+' ? 'var(--orchid-dim)' : tierLabel === 'SR' ? 'var(--amber-dim)' : 'var(--teal-dim)';
          return (
            <div
              key={company.id}
              onClick={() => setActiveId(isSelected ? null : company.id)}
              className={`poster corner-ticks`}
              style={{
                cursor: 'pointer', transition: '120ms ease',
                border: `1px solid ${isSelected ? 'var(--amber-dim)' : 'var(--amber-faint)'}`,
                boxShadow: isSelected ? '0 0 0 1px var(--amber-faint), 0 0 24px var(--amber-glow), 0 4px 12px rgba(0,0,0,0.4)' : undefined,
              }}
            >
              {/* Card header with logo + tier */}
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 8 }}>
                <div style={{ width: 42, height: 42, borderRadius: 'var(--r-sm)', background: tierBed, border: `1px solid ${tierDim}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: 18, color: tierColor, flexShrink: 0 }}>
                  {company.name[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <h2 style={{ margin: 0, fontSize: 16 }}>
                      {company.name.split(' ')[0]}{' '}
                      <em>{company.name.split(' ').slice(1).join(' ')}</em>
                    </h2>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.14em', color: tierColor, background: tierBed, border: `1px solid ${tierDim}`, borderRadius: 3, padding: '2px 6px' }}>{tierLabel}</span>
                  </div>
                  <div className="kicker" style={{ marginBottom: 0 }}>
                    {['★','★★','★★★'][company.difficulty - 2] ?? '★'} diff {company.difficulty}/5 · {company.questionsCount} q
                  </div>
                </div>
              </div>
              <p style={{ marginTop: 0, marginBottom: 10 }}>{company.description}</p>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="pill-tag amber">×{company.offerMultiplier} offer · {rarityLabel}</span>
                <span className="pill-tag">{company.cost} ◈ entry fee</span>
              </div>

              {isSelected && (
                <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px dashed var(--amber-faint)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  {canAfford
                    ? <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.06em' }}>
                        Entry fee: <span style={{ color: 'var(--amber)' }}>{company.cost} ◈</span>
                      </div>
                    : <div className="verdict-box crit" style={{ flex: 1, marginTop: 0 }}>
                        <div className="k">Insufficient Gold</div>
                        <div className="v rust" style={{ fontSize: 11 }}>Need {company.cost} ◈ to start this interview</div>
                      </div>
                  }
                  <button
                    className="cta-jumbo"
                    disabled={!canAfford}
                    onClick={e => { e.stopPropagation(); startCompanyRaid(company.id); }}
                    style={{ opacity: canAfford ? 1 : 0.4, flexShrink: 0 }}
                  >
                    Start Interview <span className="arrow">›</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Right panel — tips / offer detail
const CareerRight = () => (
  <div className="scroll">
    <div className="instruction">
      <div className="lbl">Interview Strategy</div>
      <div className="body">
        Проходи собеседования только после практики в <em>Арене</em>. Начни с <em>Local Startup</em> для первого оффера — он даст базовый EXP-множитель.
      </div>
    </div>

    <div className="rail-card" style={{ marginTop: 14 }}>
      <div className="rt"><span>OFFER RARITIES</span></div>
      <div className="kv-grid">
        <span className="k" style={{ color: 'var(--amber)' }}>Legendary</span><span className="v amber">×3.25 EXP</span>
        <span className="k" style={{ color: 'var(--orchid)' }}>Epic</span>      <span className="v" style={{ color: 'var(--orchid)' }}>×2.10 EXP</span>
        <span className="k" style={{ color: 'var(--teal)' }}>Rare</span>       <span className="v teal">×1.55 EXP</span>
        <span className="k">Common</span>     <span className="v">×1.20 EXP</span>
      </div>
    </div>

    <div className="rail-card" style={{ marginTop: 8, borderLeft: '3px solid var(--rust)' }}>
      <div className="rt"><span style={{ color: 'var(--rust)' }}>Debt Warning</span></div>
      <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.55 }}>
        Редкие офферы (Epic, Legendary) начисляют техдолг каждую неделю. Следи за балансом в Архиве.
      </div>
    </div>
  </div>
);

export const CareerPage = () => {
  useDevHelper();
  return (
    <PanelLayout
      leftLabel="Offers · Contracts"
      rightLabel="Career · Guide"
      left={<CareerLeft />}
      right={<CareerRight />}
    >
      <CareerCenter />
    </PanelLayout>
  );
};
