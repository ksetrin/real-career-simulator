import { Icons } from '../../../shared/ui/Icons';
import { useGameStore } from '../../../shared/store/useGameStore';
import { selectReviewsDueToday } from '../../../entities/archive/model/archiveSlice';
import { LONG_TERM_STREAK } from '../../../entities/archive/lib/sm2';

interface Props {
  onStart: () => void;
}

export const ReviewWidget = ({ onStart }: Props) => {
  const archiveLogs = useGameStore(s => s.archiveLogs);
  const due = selectReviewsDueToday(archiveLogs);
  const longTermCount = archiveLogs.filter(
    l => l.type !== 'raid' && (l.reviewStreak ?? 0) >= LONG_TERM_STREAK,
  ).length;

  if (due.length === 0) return null;

  return (
    <div style={{
      background: 'var(--bg-02)', border: '1px solid var(--blue-dim)',
      padding: '24px', borderRadius: 'var(--r-xl)', marginBottom: '32px',
      position: 'relative', overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute', top: 0, right: 0, padding: '16px',
        fontSize: '48px', opacity: 0.1, pointerEvents: 'none', userSelect: 'none'
      }}><Icons.Brain /></div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px',
        position: 'relative', zIndex: 10
      }}>
        <div style={{ flex: 1 }}>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 800,
            textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--blue)',
            display: 'block', marginBottom: 4
          }}>
            Spaced Repetition
          </span>
          <h3 style={{
            fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--ink-00)',
            marginBottom: 4
          }}>
            {due.length} question{due.length !== 1 ? 's' : ''} due for review
          </h3>
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-03)', lineHeight: 1.6
          }}>
            Reinforces long-term memory.{' '}
            <span style={{ fontWeight: 600, color: 'var(--blue)' }}>No Focus cost.</span>
            {longTermCount > 0 && (
              <span style={{ marginLeft: 8, color: 'var(--teal)', fontWeight: 600 }}>
                🧬 {longTermCount} in long-term memory
              </span>
            )}
          </p>
        </div>
        <button
          onClick={onStart}
          className="btn btn-blue"
          style={{ flexShrink: 0, padding: '10px 20px', fontSize: 10 }}
        >
          Start Review →
        </button>
      </div>
    </div>
  );
};
