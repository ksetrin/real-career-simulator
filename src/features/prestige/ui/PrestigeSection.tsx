import { useState } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { PRESTIGE_EXP_BONUS_PER_LEVEL } from '../../../shared/constants/economy';

const PRESTIGE_THRESHOLD = 20;
const MAX_PRESTIGE = 5;

export const PrestigeSection = () => {
  const level     = useGameStore(s => s.level);
  const prestige  = useGameStore(s => s.prestige);
  const performPrestige = useGameStore(s => s.actions.performPrestige);
  const [confirming, setConfirming] = useState(false);

  const canPrestige = level >= PRESTIGE_THRESHOLD && prestige < MAX_PRESTIGE;
  const expBonus    = Math.round(prestige * PRESTIGE_EXP_BONUS_PER_LEVEL * 100);
  const nextBonus   = Math.round((prestige + 1) * PRESTIGE_EXP_BONUS_PER_LEVEL * 100);
  const pct         = Math.min(100, (level / PRESTIGE_THRESHOLD) * 100);

  return (
    <div className="rail-card" style={{ borderLeft: canPrestige ? '3px solid var(--amber)' : undefined }}>

      {/* Header */}
      <div className="rt" style={{ color: 'var(--amber)' }}>
        <span>▣ PRESTIGE · SECOND CAREER</span>
        <span className="grow" />
        {prestige > 0 && (
          <span className="pill amber">★ {prestige}</span>
        )}
      </div>

      {/* 5-star row */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        {Array.from({ length: MAX_PRESTIGE }, (_, i) => (
          <span
            key={i}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22,
              color: i < prestige ? 'var(--amber)' : 'oklch(0.30 0.020 55)',
              textShadow: i < prestige ? '0 0 8px var(--amber-glow)' : 'none',
              transition: '200ms ease',
            }}
          >★</span>
        ))}
      </div>

      {/* Active bonus */}
      {prestige > 0 && (
        <div style={{ fontSize: 12, color: 'var(--ink-02)', lineHeight: 1.45, marginBottom: 8 }}>
          Сейчас{' '}
          <b style={{ color: 'var(--amber)' }}>★ {prestige} · +{expBonus}% perm XP</b>.
          {prestige < MAX_PRESTIGE && (
            <> Следующий престиж на{' '}
              <b style={{ color: 'var(--ink-01)' }}>L {PRESTIGE_THRESHOLD}</b>.
            </>
          )}
        </div>
      )}

      {/* Progress */}
      {prestige < MAX_PRESTIGE && (
        <>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', textTransform: 'uppercase' as const, marginBottom: 6 }}>
            PROGRESS · L {level} / {PRESTIGE_THRESHOLD}
          </div>
          <div className="track">
            <div className="fill" style={{ width: `${pct}%` }} />
          </div>
        </>
      )}

      {/* Action */}
      {prestige >= MAX_PRESTIGE ? (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--amber)', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginTop: 10, textAlign: 'center' as const }}>
          ★ MAX PRESTIGE · Legend
        </div>
      ) : !confirming ? (
        <button
          className="btn btn-amber btn-sm"
          style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
          disabled={!canPrestige}
          onClick={() => setConfirming(true)}
        >
          {canPrestige
            ? `★ Start Second Career (Prestige ${prestige + 1})`
            : `Require L ${PRESTIGE_THRESHOLD} (+${nextBonus}% XP)`}
        </button>
      ) : (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', letterSpacing: '0.1em', textAlign: 'center' as const, marginBottom: 8, textTransform: 'uppercase' as const }}>
            ВНИМАНИЕ: Сбросит уровень, скиллы и архив. Уверен?
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="btn btn-sm"
              style={{ flex: 1, justifyContent: 'center', color: 'var(--rust)', borderColor: 'var(--rust-dim)', background: 'var(--rust-bed)' }}
              onClick={() => { performPrestige(); setConfirming(false); }}
            >
              Да, престиж
            </button>
            <button
              className="btn btn-ghost btn-sm"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => setConfirming(false)}
            >
              Отмена
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
