import { useState, useEffect } from 'react';

interface OracleStatusEvent {
  status: 'loading' | 'fallback' | 'idle';
  provider?: string;
  failedProvider?: string;
  nextProvider?: string;
}

export function NetworkMonitor() {
  const [statusEvent, setStatusEvent] = useState<OracleStatusEvent>({ status: 'idle' });

  useEffect(() => {
    const handleStatus = (e: Event) => {
      const customEvent = e as CustomEvent<OracleStatusEvent>;
      setStatusEvent(customEvent.detail);
    };

    window.addEventListener('oracle-status', handleStatus);
    return () => window.removeEventListener('oracle-status', handleStatus);
  }, []);

  if (statusEvent.status === 'idle') {
    return (
      <span className="live" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span className="dot teal live" /> ORACLE · IDLE
      </span>
    );
  }

  if (statusEvent.status === 'loading') {
    return (
      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--amber)' }}>
        <span className="dot amber live" /> ORACLE · {statusEvent.provider?.toUpperCase()}
      </span>
    );
  }

  if (statusEvent.status === 'fallback') {
    return (
      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--hazard)' }}>
        <span className="dot rust live" /> FALLBACK · {statusEvent.nextProvider?.toUpperCase()}
      </span>
    );
  }

  return null;
}
