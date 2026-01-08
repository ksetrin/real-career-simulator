import { useGameStore } from '../../../shared/store/useGameStore';
import { CRYPTO_FOCUS_RESTORE_ONE, CRYPTO_FOCUS_RESTORE_ALL, MAX_FOCUS_CAPACITY } from '../../../shared/constants/economy';

interface FocusIndicatorProps {
  description: string;
  onVisitTavern?: () => void;
  onBack?: () => void;
}

export const FocusIndicator = ({ description, onVisitTavern, onBack }: FocusIndicatorProps) => {
  const crypto = useGameStore(s => s.crypto);
  const buyFocus = useGameStore(s => s.actions.buyFocus);

  return (
    <div style={{
      textAlign: 'center', padding: '48px 32px',
      background: 'var(--bg-deepwell)',
      border: '1px dashed var(--rust-dim)',
      borderRadius: 'var(--r-lg)',
      width: '100%', maxWidth: '400px', margin: '0 auto',
      boxShadow: 'inset 0 0 40px rgba(0,0,0,0.5)'
    }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>🪫</div>
      <h3 style={{
        fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800,
        color: 'var(--rust)', marginBottom: 8, letterSpacing: '0.02em', textTransform: 'uppercase'
      }}>
        Out of Focus Capacity
      </h3>
      <p style={{
        fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-03)',
        marginBottom: 24, lineHeight: 1.6
      }}>
        {description}
      </p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button
          onClick={() => buyFocus(1, CRYPTO_FOCUS_RESTORE_ONE)}
          disabled={crypto < CRYPTO_FOCUS_RESTORE_ONE}
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'space-between', padding: '12px 16px', opacity: crypto < CRYPTO_FOCUS_RESTORE_ONE ? 0.4 : 1 }}
        >
          <span>Restore 1 Focus</span>
          <span style={{ color: 'var(--amber)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>- {CRYPTO_FOCUS_RESTORE_ONE} ₿</span>
        </button>
        
        <button
          onClick={() => buyFocus(MAX_FOCUS_CAPACITY, CRYPTO_FOCUS_RESTORE_ALL)}
          disabled={crypto < CRYPTO_FOCUS_RESTORE_ALL}
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'space-between', padding: '12px 16px', opacity: crypto < CRYPTO_FOCUS_RESTORE_ALL ? 0.4 : 1 }}
        >
          <span>Restore All Focus</span>
          <span style={{ color: 'var(--amber)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>- {CRYPTO_FOCUS_RESTORE_ALL} ₿</span>
        </button>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 8 }}>
          {onBack && (
            <button
              onClick={onBack}
              className="btn btn-ghost"
            >
              Back
            </button>
          )}
          {onVisitTavern && (
            <button
              onClick={onVisitTavern}
              className="btn btn-amber"
            >
              Visit Tavern
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
