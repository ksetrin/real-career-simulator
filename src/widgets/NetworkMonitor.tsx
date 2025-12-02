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

  const renderContent = () => {
    switch (statusEvent.status) {
      case 'idle':
        return (
          <span className="text-emerald-600 font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            Network: Standby
          </span>
        );
      case 'loading':
        return (
          <span className="text-blue-600 font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping shrink-0" />
            Routing &rarr; {statusEvent.provider}
          </span>
        );
      case 'fallback':
        return (
          <span className="text-rose-600 font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
            {statusEvent.failedProvider} ❌ &rarr; Rerouting &rarr; {statusEvent.nextProvider}
          </span>
        );
    }
  };

  return (
    <div className="bg-white/95 border border-slate-200 shadow-sm px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase inline-flex items-center">
      {renderContent()}
    </div>
  );
}
