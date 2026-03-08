import { useRef, useEffect } from 'react';
import type { NarrativeScene } from '../../../shared/types';
import { sound } from '../../../shared/utils/soundEffects';

interface NarrativeModalProps {
  scene: NarrativeScene;
  currentMsgIndex: number;
  advance: () => void;
  close: () => void;
  interpolate: (text: string) => string;
}

export const NarrativeModal = ({
  scene, currentMsgIndex, advance, close, interpolate,
}: NarrativeModalProps) => {
  const visibleMessages = scene.messages.slice(0, currentMsgIndex + 1);
  const isLast = currentMsgIndex >= scene.messages.length - 1;
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { sound.playLevelUp(); }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentMsgIndex]);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.88)',
        padding: 20,
      }}
      onClick={close}
    >
      <div
        style={{
          width: '100%', maxWidth: 500,
          background: 'var(--bg-deepwell)',
          border: '1px solid var(--amber-dim)',
          borderRadius: 'var(--r-md)',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          boxShadow: [
            '0 0 0 1px var(--amber-faint)',
            '0 0 60px color-mix(in srgb, var(--amber) 18%, transparent)',
            '0 24px 48px rgba(0,0,0,0.6)',
          ].join(', '),
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '12px 16px',
          background: 'var(--bg-02)',
          borderBottom: '1px solid var(--amber-faint)',
          display: 'flex', alignItems: 'center', gap: 14,
        }}>
          {/* Level number */}
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: 36,
            color: 'var(--amber)', lineHeight: 1,
            textShadow: '0 0 18px var(--amber-glow)',
          }}>
            {scene.level}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 7.5, letterSpacing: '0.22em',
              textTransform: 'uppercase', color: 'var(--ink-05)', marginBottom: 3,
            }}>
              Level Reached · Incoming Transmission
            </div>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 10.5, letterSpacing: '0.14em',
              textTransform: 'uppercase', color: 'var(--amber)', fontWeight: 700,
            }}>
              ▼ Mentor Broadcast
            </div>
          </div>

          <button
            onClick={close}
            style={{
              appearance: 'none', background: 'none', cursor: 'pointer',
              border: '1px solid var(--line)', borderRadius: 'var(--r-sm)',
              padding: '4px 8px', fontFamily: 'var(--font-mono)', fontSize: 10,
              color: 'var(--ink-04)', flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>

        {/* Accent stripe */}
        <div className="warning-stripes" />

        {/* Messages */}
        <div
          ref={scrollRef}
          style={{
            padding: '18px 20px',
            display: 'flex', flexDirection: 'column', gap: 18,
            maxHeight: 360, overflowY: 'auto',
          }}
        >
          {visibleMessages.map((msg, i) => {
            const isMentor = msg.role === 'mentor';

            return isMentor ? (
              <div key={i}>
                {/* Mentor label */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: 3, flexShrink: 0,
                    background: 'var(--amber-bed)', border: '1px solid var(--amber-dim)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, color: 'var(--amber)',
                  }}>
                    M
                  </div>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.18em',
                    textTransform: 'uppercase', color: 'var(--amber)',
                  }}>
                    Oracle-Mentor
                  </span>
                  <div style={{ flex: 1, height: 1, background: 'var(--amber-faint)' }} />
                </div>
                {/* Mentor text */}
                <div style={{
                  fontSize: 14, color: 'var(--ink-00)', lineHeight: 1.72,
                  fontFamily: 'var(--font-sans)',
                }}>
                  {interpolate(msg.text)}
                </div>
              </div>
            ) : (
              <div key={i} style={{
                paddingLeft: 14, marginLeft: 4,
                borderLeft: '2px solid var(--teal-dim)',
              }}>
                {/* Operator label */}
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.18em',
                  textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 5,
                }}>
                  ▸ Operator
                </div>
                {/* Operator text */}
                <div style={{
                  fontSize: 13, color: 'var(--teal)', lineHeight: 1.6,
                  fontFamily: 'var(--font-sans)', opacity: 0.85,
                }}>
                  {interpolate(msg.text)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom stripe */}
        <div className="warning-stripes" />

        {/* Action */}
        <div style={{
          padding: '12px 16px',
          background: 'var(--bg-02)',
          borderTop: '1px solid var(--amber-faint)',
        }}>
          <button
            onClick={isLast ? close : advance}
            className="cta-jumbo"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isLast ? 'Принято ✓' : 'Продолжить'} <span className="arrow">›</span>
          </button>
        </div>
      </div>
    </div>
  );
};
