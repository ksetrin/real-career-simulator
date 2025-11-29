import React, { useState, useEffect } from 'react';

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

  const renderContent = () => {
    switch (statusEvent.status) {
      case 'idle':
        return <span style={{ color: '#4CAF50', opacity: 0.8 }}>[ Network: Standby ]</span>;
      case 'loading':
        return (
          <span style={{ color: '#FFC107', animation: 'pulse 1.5s infinite' }}>
            [ Routing ➔ {statusEvent.provider} ]
          </span>
        );
      case 'fallback':
        return (
          <span style={{ color: '#F44336' }}>
            [ {statusEvent.failedProvider} ❌ ➔ Rerouting ➔ {statusEvent.nextProvider} ]
          </span>
        );
    }
  };

  return (
    <div style={{
      fontSize: '0.85rem',
      fontFamily: 'monospace',
      background: 'rgba(0,0,0,0.4)',
      padding: '4px 12px',
      borderRadius: '4px',
      border: '1px solid #333',
      display: 'inline-block'
    }}>
      <style>{`
        @keyframes pulse {
          0% { opacity: 0.6; }
          50% { opacity: 1; text-shadow: 0 0 8px rgba(255, 193, 7, 0.6); }
          100% { opacity: 0.6; }
        }
      `}</style>
      {renderContent()}
    </div>
  );
}
