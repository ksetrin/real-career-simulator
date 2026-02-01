import type { NarrativeScene } from '../../../shared/types';

interface NarrativeModalProps {
  scene: NarrativeScene;
  currentMsgIndex: number;
  advance: () => void;
  close: () => void;
  interpolate: (text: string) => string;
}

export const NarrativeModal = ({
  scene,
  currentMsgIndex,
  advance,
  close,
  interpolate,
}: NarrativeModalProps) => {
  const visibleMessages = scene.messages.slice(0, currentMsgIndex + 1);
  const isLast = currentMsgIndex >= scene.messages.length - 1;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'color-mix(in srgb, var(--bg-deepwell) 80%, transparent)', padding: 16
      }}
      onClick={close}
    >
      <div
        style={{
          width: '100%', maxWidth: '380px', background: 'var(--bg-deepwell)',
          borderRadius: 'var(--r-lg)', border: '1px solid var(--line-soft)',
          overflow: 'hidden', display: 'flex', flexDirection: 'column',
          boxShadow: '0 0 40px rgba(0,0,0,0.5)'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '16px 20px', borderBottom: '1px solid var(--line-soft)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--amber)', fontFamily: 'var(--font-mono)' }}>▸</span>
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 800,
              textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--ink-00)'
            }}>
              Разговор с ментором
            </span>
          </div>
          <button
            onClick={close}
            className="btn btn-ghost"
            style={{ width: 24, height: 24, padding: 0, fontSize: 12 }}
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>

        {/* Chat messages */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: 16, maxHeight: 384,
          display: 'flex', flexDirection: 'column', gap: 12
        }}>
          {visibleMessages.map((msg, i) => {
            const isMentor = msg.role === 'mentor';
            return (
              <div
                key={i}
                style={{
                  display: 'flex', alignItems: 'flex-end', gap: 8,
                  justifyContent: isMentor ? 'flex-start' : 'flex-end'
                }}
              >
                {isMentor && (
                  <div style={{
                    flexShrink: 0, width: 32, height: 32, borderRadius: 16,
                    background: 'var(--bg-03)', border: '1px solid var(--line-soft)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12,
                    fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--amber)'
                  }}>
                    M
                  </div>
                )}
                <div
                  style={{
                    maxWidth: '80%', padding: '10px 16px', borderRadius: 'var(--r-md)',
                    fontSize: 14, lineHeight: 1.6, fontFamily: 'var(--font-sans)',
                    border: isMentor ? '1px solid var(--line-soft)' : 'none',
                    background: isMentor ? 'var(--bg-02)' : 'var(--teal-dim)',
                    color: isMentor ? 'var(--ink-00)' : 'var(--teal)',
                    borderBottomLeftRadius: isMentor ? 4 : 'var(--r-md)',
                    borderBottomRightRadius: !isMentor ? 4 : 'var(--r-md)'
                  }}
                >
                  {interpolate(msg.text)}
                </div>
                {!isMentor && (
                  <div style={{
                    flexShrink: 0, width: 32, height: 32, borderRadius: 16,
                    background: 'var(--teal-bed)', border: '1px solid var(--teal-dim)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12,
                    fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--teal)'
                  }}>
                    O
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action button */}
        <div style={{ padding: 16, borderTop: '1px solid var(--line-soft)' }}>
          {isLast ? (
            <button
              onClick={close}
              className="btn btn-ghost"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Закрыть
            </button>
          ) : (
            <button
              onClick={advance}
              className="btn btn-teal"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Далее →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
