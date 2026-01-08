import { getCurrentEvent, getDaysUntilNextEvent } from '../../../entities/player/lib/weeklyEvent';

export const EventBanner = () => {
  const event = getCurrentEvent();
  const daysLeft = getDaysUntilNextEvent();

  return (
    <div style={{
      background: event.color, border: `1px solid ${event.borderColor}`,
      padding: '16px', borderRadius: 'var(--r-lg)', marginBottom: '24px',
      position: 'relative', overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute', top: 0, right: 0, padding: '12px',
        fontSize: '36px', opacity: 0.15, pointerEvents: 'none', userSelect: 'none'
      }}>
        {event.icon}
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px',
        position: 'relative', zIndex: 10
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
            <span style={{ fontSize: '18px' }}>{event.icon}</span>
            <span style={{
              fontSize: '10px', fontWeight: 800, textTransform: 'uppercase',
              letterSpacing: '0.15em', color: event.textColor, fontFamily: 'var(--font-mono)'
            }}>
              Weekly Event
            </span>
          </div>
          <h3 style={{
            fontSize: '14px', fontWeight: 700, color: 'var(--ink-00)', marginBottom: '2px',
            fontFamily: 'var(--font-sans)'
          }}>{event.name}</h3>
          <p style={{
            fontSize: '10px', color: 'var(--ink-03)', lineHeight: 1.6, fontFamily: 'var(--font-sans)'
          }}>{event.description}</p>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{
            fontSize: '12px', fontWeight: 800, color: event.textColor, marginBottom: '2px',
            fontFamily: 'var(--font-mono)'
          }}>{event.effect}</div>
          <div style={{
            fontSize: '9px', color: 'var(--ink-04)', fontWeight: 700, fontFamily: 'var(--font-mono)'
          }}>
            Ends in {daysLeft}d
          </div>
        </div>
      </div>
    </div>
  );
};
