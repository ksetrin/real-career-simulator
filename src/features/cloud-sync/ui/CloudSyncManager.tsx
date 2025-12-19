import { useState } from 'react';
import { useCloudSync } from '../hooks/useCloudSync';

export const CloudSyncManager = () => {
  const {
    syncCode,
    isConnected,
    generateCode,
    connectSync,
    disconnectSync,
    pushImmediately
  } = useCloudSync();

  const [inputCode, setInputCode] = useState('');
  const [copyStatus, setCopyStatus] = useState('Copy Code');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'done'>('idle');
  const [isLinking, setIsLinking] = useState(false);

  const handleCopy = () => {
    if (!syncCode) return;
    navigator.clipboard.writeText(syncCode);
    setCopyStatus('Copied!');
    setTimeout(() => setCopyStatus('Copy Code'), 2000);
  };

  const handleManualPush = async () => {
    setSyncStatus('syncing');
    await pushImmediately();
    setSyncStatus('done');
    setTimeout(() => setSyncStatus('idle'), 2000);
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim() || inputCode.trim().length < 4) return;
    
    setIsLinking(true);
    try {
      const success = await connectSync(inputCode);
      if (success) {
        setInputCode('');
      } else {
        alert('Failed to connect. Please check your Sync Code and network.');
      }
    } catch (err) {
      console.error(err);
      alert('Error linking device.');
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <div className="border border-slate-200 rounded-[1.5rem] bg-slate-50/30 p-5 space-y-4 relative overflow-hidden">
      {/* Visual background gradient glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-50/5 via-transparent to-transparent pointer-events-none" />

      <div className="flex items-center justify-between border-b border-slate-250/50 pb-3 relative z-10">
        <div>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Cloud Synchronization</span>
          <span className="text-[8px] text-slate-450 uppercase tracking-wider">Nomad Link protocol (Optional)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-350'}`} />
          <span className="text-[9px] font-bold text-slate-650 uppercase tracking-wider">
            {isConnected ? 'Connected' : 'Offline Mode'}
          </span>
        </div>
      </div>

      <div className="relative z-10">
        {isConnected ? (
          <div className="space-y-4">
            <p className="text-[10px] text-slate-600 leading-relaxed">
              Your save state is linked to the cloud. You can copy the code below to link other devices and share progress automatically.
            </p>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div className="bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-center shadow-inner font-mono text-base font-black tracking-widest text-blue-650 select-all">
                {syncCode}
              </div>
              <button
                onClick={handleCopy}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-[9px] rounded-xl uppercase tracking-widest transition-all cursor-pointer"
              >
                {copyStatus === 'Copied!' ? '📋 Copied!' : '🔗 Copy Code'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleManualPush}
                disabled={syncStatus !== 'idle'}
                className="py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[9px] rounded-xl uppercase tracking-widest transition-all cursor-pointer shadow-sm disabled:opacity-50"
              >
                {syncStatus === 'syncing' ? '⌛ Syncing...' : syncStatus === 'done' ? '✓ Synced' : '🚀 Push Progress'}
              </button>

              <button
                onClick={disconnectSync}
                className="py-2.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 font-bold text-[9px] rounded-xl uppercase tracking-widest transition-all cursor-pointer"
              >
                断 Disconnect Link
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Generate a unique Sync Code to upload your progress, or enter a code from another device to sync your states.
            </p>

            <div className="flex flex-col gap-3">
              {/* Generate Trigger */}
              <button
                onClick={generateCode}
                className="w-full py-3 bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-700 font-bold text-[10px] rounded-xl uppercase tracking-widest transition-all cursor-pointer shadow-sm"
              >
                🔑 Generate New Sync Room
              </button>

              <div className="flex items-center gap-2 py-1">
                <div className="h-px bg-slate-200 flex-1" />
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Or Link Existing</span>
                <div className="h-px bg-slate-200 flex-1" />
              </div>

              {/* Link Input Form */}
              <form onSubmit={handleConnect} className="flex gap-2">
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  placeholder="ENTER SYNC CODE..."
                  maxLength={6}
                  className="bg-white border border-slate-350 rounded-xl px-3 py-2.5 text-[11px] font-mono font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all flex-1 text-center tracking-widest uppercase"
                />
                <button
                  type="submit"
                  disabled={isLinking || !inputCode.trim() || inputCode.trim().length < 4}
                  className="px-4 py-2.5 bg-slate-850 hover:bg-slate-900 text-white font-bold text-[9px] rounded-xl uppercase tracking-widest transition-all disabled:opacity-30 cursor-pointer flex-shrink-0"
                >
                  {isLinking ? 'Linking...' : 'Link Device'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
