import { useState } from 'react';
import { exportSave, importSave } from '../shared/utils/saveManager';
import type { GameState } from '../shared/hooks/useGameState';
import { PROVIDERS } from '../shared/constants';

interface SettingsModalProps {
  show: boolean;
  onClose: () => void;
  gameState: GameState;
}

export const SettingsModal = ({ show, onClose, gameState }: SettingsModalProps) => {
  const [importString, setImportString] = useState('');
  const [copyStatus, setCopyStatus] = useState('Copy to Clipboard');

  if (!show) return null;

  const { activeProviders, setActiveProviders, providerKeys, setProviderKey } = gameState;

  const currentSave = exportSave();

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSave);
    setCopyStatus('Copied!');
    setTimeout(() => setCopyStatus('Copy to Clipboard'), 2000);
  };

  const handleImport = () => {
    if (!importString.trim()) return;
    if (window.confirm('⚠️ WARNING: This will OVERWRITE your current progress. Are you sure?')) {
      importSave(importString);
    }
  };

  const toggleProvider = (providerId: string) => {
    const isActive = activeProviders.includes(providerId);
    if (isActive) {
      // Prevent removing the last active provider
      if (activeProviders.length === 1) return;
      setActiveProviders([...activeProviders.filter(id => id !== providerId)]);
    } else {
      setActiveProviders([...activeProviders, providerId]);
    }
  };

  const moveProvider = (providerId: string, direction: 'up' | 'down') => {
    const idx = activeProviders.indexOf(providerId);
    if (idx === -1) return;
    const newList = [...activeProviders];
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= newList.length) return;
    [newList[idx], newList[swapIdx]] = [newList[swapIdx], newList[idx]];
    setActiveProviders(newList);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in p-4">
      <div className="bg-[#111] border border-gray-800 w-full max-w-lg rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />

        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black text-white uppercase tracking-tighter">System Settings</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors text-xl">✕</button>
        </div>

        <div className="space-y-8">
          {/* Export Section */}
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-3 px-1">Export Save Protocol</label>
            <textarea
              readOnly
              value={currentSave}
              className="w-full h-24 bg-black border border-gray-800 rounded-2xl p-4 text-[10px] font-mono text-gray-400 focus:outline-none resize-none"
            />
            <button
              onClick={handleCopy}
              className="mt-3 w-full py-3 bg-blue-600/10 border border-blue-600/30 text-blue-400 font-bold text-[10px] rounded-xl uppercase tracking-widest hover:bg-blue-600/20 transition-all"
            >
              {copyStatus}
            </button>
          </div>

          {/* Import Section */}
          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-3 px-1">Import External Node</label>
            <textarea
              value={importString}
              onChange={(e) => setImportString(e.target.value)}
              placeholder="Paste Base64 string here..."
              className="w-full h-24 bg-black border border-gray-800 rounded-2xl p-4 text-[10px] font-mono text-white focus:outline-none focus:border-red-500/50 transition-all resize-none"
            />
            <button
              onClick={handleImport}
              disabled={!importString.trim()}
              className="mt-3 w-full py-3 bg-red-600/10 border border-red-600/30 text-red-500 font-bold text-[10px] rounded-xl uppercase tracking-widest hover:bg-red-600/20 transition-all disabled:opacity-30"
            >
              🚀 Import &amp; Overwrite Save
            </button>
          </div>

          {/* Oracle Multi-Provider Section */}
          <div className="pt-4 border-t border-gray-800">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-1 px-1">
              📡 Oracle Connection
            </label>
            <p className="text-[10px] text-gray-600 mb-4 px-1">
              Enable providers and set fallback priority. Top = highest priority.
            </p>

            {/* Active Provider Priority List */}
            {activeProviders.length > 0 && (
              <div className="mb-4 space-y-1">
                <p className="text-[9px] font-black text-gray-600 uppercase tracking-widest px-1 mb-2">Fallback Order</p>
                {activeProviders.map((providerId, idx) => {
                  const provider = PROVIDERS.find(p => p.id === providerId);
                  if (!provider) return null;
                  return (
                    <div key={providerId} className="flex items-center gap-2 bg-black/50 border border-gray-800 rounded-xl px-3 py-2">
                      <span className="text-[10px] font-black text-gray-600 w-4">{idx + 1}</span>
                      <span className="text-[11px] font-bold text-white flex-1">{provider.name}</span>
                      <button
                        onClick={() => moveProvider(providerId, 'up')}
                        disabled={idx === 0}
                        className="text-gray-600 hover:text-blue-400 disabled:opacity-20 transition-colors text-xs px-1"
                        title="Move up"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => moveProvider(providerId, 'down')}
                        disabled={idx === activeProviders.length - 1}
                        className="text-gray-600 hover:text-blue-400 disabled:opacity-20 transition-colors text-xs px-1"
                        title="Move down"
                      >
                        ▼
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* All Providers Configuration */}
            <div className="space-y-3">
              {PROVIDERS.map((provider) => {
                const isActive = activeProviders.includes(provider.id);
                const isLastActive = isActive && activeProviders.length === 1;

                return (
                  <div
                    key={provider.id}
                    className={`rounded-2xl border transition-all ${
                      isActive
                        ? 'border-blue-500/30 bg-blue-500/5'
                        : 'border-gray-800 bg-black/30'
                    }`}
                  >
                    {/* Provider Header */}
                    <div className="flex items-center gap-3 p-3">
                      <button
                        onClick={() => toggleProvider(provider.id)}
                        disabled={isLastActive}
                        title={isLastActive ? 'Cannot disable the last active provider' : undefined}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all flex-shrink-0 disabled:opacity-40 ${
                          isActive
                            ? 'bg-blue-500 border-blue-500 text-white'
                            : 'border-gray-600 bg-transparent'
                        }`}
                      >
                        {isActive && <span className="text-[10px] leading-none">✓</span>}
                      </button>

                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-black text-white uppercase tracking-wide">{provider.name}</p>
                        <p className="text-[9px] text-gray-600 truncate font-mono">{provider.defaultModel}</p>
                      </div>

                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        provider.requiresKey
                          ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                          : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                      }`}>
                        {provider.requiresKey ? 'Key Required' : 'Free'}
                      </span>
                    </div>

                    {/* API Key Input */}
                    {provider.requiresKey && (
                      <div className="px-3 pb-3">
                        <input
                          type="password"
                          value={providerKeys[provider.id] || ''}
                          onChange={(e) => setProviderKey(provider.id, e.target.value)}
                          placeholder={`${provider.name} API Key...`}
                          className="w-full bg-black border border-gray-700 rounded-xl p-2.5 text-[11px] font-mono text-white focus:outline-none focus:border-blue-500/50 transition-all placeholder-gray-700"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-[8px] text-gray-600 uppercase tracking-[0.2em]">
          Data encrypted via Nomad Protocol v1.0
        </p>
      </div>
    </div>
  );
};
