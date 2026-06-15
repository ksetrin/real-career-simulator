import type { GradeId } from '../shared/types';
import { GRADE_LABELS, GRADE_REWARDS } from '../shared/constants/gradeSystem';

interface RankUpModalProps {
  /** The grade just certified — null hides the overlay. */
  grade: GradeId | null;
  onClose: () => void;
}

/**
 * Rank-up celebration — the "награда" moment (Pillar 6 / carrot-story spine).
 *
 * Fires the instant a company interview certifies the next grade. Unlike the
 * level-up flash, this one pays off the climb: the new title, the gold bonus
 * handed over, and the concrete things the rank unlocks — so promotion FEELS
 * like progress, not just a number ticking up.
 */
export const RankUpModal = ({ grade, onClose }: RankUpModalProps) => {
  if (!grade) return null;

  const reward = GRADE_REWARDS[grade];

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'color-mix(in srgb, var(--bg-deepwell) 84%, transparent)', backdropFilter: 'blur(5px)',
      animation: 'fadeIn 220ms ease-out forwards',
    }}>
      <div style={{
        background: 'var(--bg-deepwell)',
        border: '1px solid var(--amber-dim)',
        padding: '34px 40px 30px',
        borderRadius: 'var(--r-lg)',
        textAlign: 'center',
        maxWidth: 420,
        margin: '0 16px',
        boxShadow: '0 0 60px var(--amber-glow)',
        animation: 'rankPop 320ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
      }}>
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.28em',
          textTransform: 'uppercase', color: 'var(--ink-04)', fontWeight: 700, marginBottom: 10,
        }}>
          ✦ Повышение ✦
        </div>

        <h3 style={{
          fontFamily: 'var(--font-display)', fontSize: 38, fontWeight: 800,
          color: 'var(--amber)', marginBottom: 6, letterSpacing: '-0.02em', textTransform: 'uppercase',
          textShadow: '0 0 24px var(--amber-glow)',
        }}>
          {GRADE_LABELS[grade]}
        </h3>

        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink-02)', marginBottom: 18, lineHeight: 1.4,
        }}>
          {reward.headline}
        </p>

        {reward.certGold > 0 && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 700, color: 'var(--teal)',
            border: '1px solid var(--line-soft)', borderRadius: 'var(--r-sm)',
            padding: '8px 16px', marginBottom: 20,
            background: 'color-mix(in srgb, var(--teal) 8%, transparent)',
          }}>
            ◆ +{reward.certGold} gold
          </div>
        )}

        {reward.unlocks.length > 0 && (
          <div style={{
            textAlign: 'left', marginBottom: 24,
            borderTop: '1px solid var(--line-soft)', paddingTop: 16,
          }}>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em',
              textTransform: 'uppercase', color: 'var(--ink-04)', fontWeight: 700, marginBottom: 10,
            }}>
              Открыто
            </div>
            {reward.unlocks.map((u) => (
              <div key={u} style={{
                display: 'flex', alignItems: 'flex-start', gap: 8,
                fontSize: 13, color: 'var(--ink-02)', lineHeight: 1.4, marginBottom: 7,
              }}>
                <span style={{ color: 'var(--teal)', fontWeight: 700, flexShrink: 0 }}>✓</span>
                {u}
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          className="cta-jumbo"
          style={{ width: '100%', justifyContent: 'center' }}
        >
          Вперёд <span className="arrow">›</span>
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes rankPop {
          0%   { transform: scale(0.88) translateY(8px); opacity: 0; }
          60%  { transform: scale(1.03); }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
      `}} />
    </div>
  );
};
