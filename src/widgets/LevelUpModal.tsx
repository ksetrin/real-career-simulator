import { Icons } from '../shared/ui/Icons';
interface LevelUpModalProps {
  level: number;
  show: boolean;
  onClose: () => void;
}

export const LevelUpModal = ({ level, show, onClose }: LevelUpModalProps) => {
  if (!show) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'color-mix(in srgb, var(--bg-deepwell) 80%, transparent)', backdropFilter: 'blur(4px)',
      animation: 'fadeIn 200ms ease-out forwards'
    }}>
      <div style={{
        background: 'var(--bg-deepwell)',
        border: '1px solid var(--amber-dim)',
        padding: '32px 48px',
        borderRadius: 'var(--r-lg)',
        textAlign: 'center',
        maxWidth: 380,
        margin: '0 16px',
        boxShadow: '0 0 40px var(--amber-glow)',
        animation: 'zoomIn 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards'
      }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}><Icons.Check /></div>
        <h3 style={{
          fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800,
          color: 'var(--amber)', marginBottom: 8, letterSpacing: '-0.02em', textTransform: 'uppercase'
        }}>
          Level Up!
        </h3>
        <p style={{
          fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-03)', marginBottom: 32, letterSpacing: '0.05em'
        }}>
          Level <span style={{ color: 'var(--teal)', fontWeight: 700 }}>{level}</span> reached.
        </p>
        <button 
          onClick={onClose} 
          className="cta-jumbo"
          style={{ width: '100%', justifyContent: 'center' }}
        >
          Acknowledge <span className="arrow">›</span>
        </button>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes zoomIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      `}} />
    </div>
  );
};
