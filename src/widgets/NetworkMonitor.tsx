import { useState, useEffect } from 'react';
import { ProviderBadge } from '../entities/settings/ui/ProviderBadge';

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

  return (
    <div className="bg-white/95 border border-slate-200 shadow-sm px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase inline-flex items-center">
      <ProviderBadge
        status={statusEvent.status}
        provider={statusEvent.provider}
        failedProvider={statusEvent.failedProvider}
        nextProvider={statusEvent.nextProvider}
      />
    </div>
  );
}
