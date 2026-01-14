import { Icons } from '../../../shared/ui/Icons';
import type { ArchiveEntry } from '../../../shared/types';

interface LogEntryCardProps {
  log: ArchiveEntry;
  rotting: boolean;
  onSelect: (log: ArchiveEntry) => void;
  onBurn: (e: React.MouseEvent, log: ArchiveEntry) => void;
}

export const LogEntryCard = ({ log, rotting, onSelect, onBurn }: LogEntryCardProps) => (
  <div style={{
    width: '100%', padding: '20px 24px',
    background: rotting ? 'var(--rust-bed)' : 'var(--bg-02)',
    border: `1px solid ${rotting ? 'var(--rust-dim)' : 'var(--line-soft)'}`,
    borderRadius: 'var(--r-md)',
    display: 'flex', flexDirection: 'column',
    transition: 'all 150ms ease',
    cursor: 'pointer',
    opacity: rotting ? 0.9 : 1
  }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
      <div
        onClick={() => onSelect(log)}
        style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0, flex: 1, marginRight: 16 }}
      >
        <span style={{ fontSize: 24, flexShrink: 0, color: 'var(--ink-03)' }}>
          {log.refactored ? <Icons.Gear /> : log.type === 'legendary' ? '₿' : <Icons.Skull />}
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
            <span style={{
              fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 700,
              color: 'var(--ink-00)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
            }}>
              {log.title}
            </span>
            {log.refactored && (
              <span className="pill-tag teal">Refactored</span>
            )}
            {rotting && (
              <span className="pill-tag rust" style={{ animation: 'blink 1.4s steps(2) infinite' }}><Icons.Warning /> Tech Debt</span>
            )}
          </div>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)',
            textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em'
          }}>
            {new Date(log.date).toLocaleDateString()}
          </span>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 800,
          color: log.score >= 75 ? 'var(--teal)' : 'var(--rust)'
        }}>
          {log.score}%
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); onBurn(e, log); }}
          className="btn btn-ghost btn-sm"
          style={{ padding: '0 8px', height: 24, fontSize: 9, color: 'var(--rust)' }}
          title="Burn permanently"
        >
          Burn
        </button>
      </div>
    </div>

    {log.details?.mentorExplanation && (
      <div style={{
        marginTop: 16, paddingTop: 16, borderTop: `1px solid ${rotting ? 'var(--rust-dim)' : 'var(--line-soft)'}`
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span style={{ color: 'var(--amber)', fontSize: 14 }}>▸</span>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--amber)'
          }}>
            Tech Lead's Note Included
          </span>
        </div>
        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-03)',
          lineHeight: 1.6, margin: 0,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
        }}>
          {log.details.mentorExplanation}
        </p>
      </div>
    )}
  </div>
);
