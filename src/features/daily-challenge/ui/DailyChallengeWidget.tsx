import { Icons } from '../../../shared/ui/Icons';
import { useGameStore } from '../../../shared/store/useGameStore';
import { DAILY_CHALLENGE_BONUS_GOLD, DAILY_CHALLENGE_STANDARD_GOLD } from '../../../shared/constants/economy';
import { isWithinBonusWindow } from '../../../entities/player/lib/dailyChallenge';

interface Props {
  onStart: () => void;
}

export const DailyChallengeWidget = ({ onStart }: Props) => {
  const isCompleted = useGameStore(s => s.dailyChallengeCompleted);
  const streak = useGameStore(s => s.dailyChallengeStreak);
  const inBonus = isWithinBonusWindow();

  return (
    <div style={{
      background: 'var(--bg-02)',
      border: `1px solid ${isCompleted ? 'var(--teal-dim)' : inBonus ? 'var(--amber-dim)' : 'var(--rust-dim)'}`,
      padding: '24px', borderRadius: 'var(--r-xl)', marginBottom: '32px',
      position: 'relative', overflow: 'hidden',
      transition: 'all 0.3s ease',
      opacity: isCompleted ? 0.75 : 1
    }}>
      <div style={{
        position: 'absolute', top: 0, right: 0, padding: '16px',
        fontSize: '48px', opacity: 0.1, pointerEvents: 'none', userSelect: 'none'
      }}>
        {isCompleted ? '✓' : '▣'}
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px',
        position: 'relative', zIndex: 10
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 800,
              textTransform: 'uppercase', letterSpacing: '0.15em',
              color: isCompleted ? 'var(--teal)' : inBonus ? 'var(--amber)' : 'var(--rust)'
            }}>
              Daily Challenge
            </span>
            {streak > 0 && (
              <span className="pill-tag rust" style={{ padding: '2px 6px' }}>
                ◈ {streak}d active
              </span>
            )}
          </div>
          {isCompleted ? (
            <h3 style={{
              fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--ink-00)',
              marginBottom: 4
            }}>Completed today!</h3>
          ) : (
            <h3 style={{
              fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--ink-00)',
              marginBottom: 4
            }}>Question of the Day</h3>
          )}
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-03)', lineHeight: 1.6
          }}>
            {isCompleted
              ? 'Come back tomorrow for a new challenge.'
              : inBonus
                ? <><span style={{ fontWeight: 700, color: 'var(--amber)' }}><Icons.Energy /> Bonus active: +{DAILY_CHALLENGE_BONUS_GOLD}◈</span> — first 2 hours of the day!</>
                : <>Answer today's question for <span style={{ fontWeight: 600, color: 'var(--rust)' }}>+{DAILY_CHALLENGE_STANDARD_GOLD}◈</span>. No Focus cost.</>
            }
          </p>
        </div>
        {!isCompleted && (
          <button
            onClick={onStart}
            className={`btn ${inBonus ? 'btn-amber' : 'btn-ghost'}`}
            style={{ flexShrink: 0, padding: '10px 20px', fontSize: 10, ...(inBonus ? {} : { color: 'var(--rust)', border: '1px solid var(--rust)' }) }}
          >
            Start →
          </button>
        )}
      </div>
    </div>
  );
};
