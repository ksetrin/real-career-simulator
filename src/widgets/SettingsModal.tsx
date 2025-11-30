import { useState } from 'react';
import { exportSave, importSave } from '../shared/utils/saveManager';
import type { GameState } from '../shared/hooks/useGameState';

interface SettingsModalProps {
  show: boolean;
  onClose: () => void;
  gameState: GameState;
}

export const SettingsModal = ({ show, onClose, gameState }: SettingsModalProps) => {
  const [activeTab, setActiveTab] = useState<'connection' | 'storage'>('connection');
  const [importString, setImportString] = useState('');
  const [copyStatus, setCopyStatus] = useState('Copy to Clipboard');
  const [providerToDelete, setProviderToDelete] = useState<any | null>(null);
  const [showImportConfirm, setShowImportConfirm] = useState(false);

  if (!show) return null;

  const {
    providers,
    providerKeys,
    activeProviders,
    setActiveProviders,
    setProviderKey,
    addProvider,
    updateProvider,
    deleteProvider
  } = gameState;

  const currentSave = exportSave();

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSave);
    setCopyStatus('Copied!');
    setTimeout(() => setCopyStatus('Copy to Clipboard'), 2000);
  };

  const handleImport = () => {
    if (!importString.trim()) return;
    setShowImportConfirm(true);
  };

  const toggleProvider = (providerId: string) => {
    const isActive = activeProviders.includes(providerId);
    if (isActive) {
      if (activeProviders.length === 1) return; // Prevent removing the last active provider
      setActiveProviders(activeProviders.filter(id => id !== providerId));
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

  const handleAddCustom = () => {
    addProvider({
      id: '', // Will be overridden by UUID in useGameState
      name: 'Custom Provider',
      baseUrl: 'http://localhost:1234/v1/chat/completions',
      defaultModel: 'local-model',
      requiresKey: false
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in p-4">
      <div className="bg-[#111] border border-gray-800 w-full max-w-lg rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden max-h-[90vh] flex flex-col">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-black text-white uppercase tracking-tighter">System Settings</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors text-xl">✕</button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-black/50 border border-gray-800 rounded-2xl mb-6 flex-shrink-0">
          <button
            onClick={() => setActiveTab('connection')}
            className={`py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
              activeTab === 'connection'
                ? 'bg-blue-600/15 border border-blue-500/30 text-blue-400 font-bold'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            📡 Oracle Networks
          </button>
          <button
            onClick={() => setActiveTab('storage')}
            className={`py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
              activeTab === 'storage'
                ? 'bg-blue-600/15 border border-blue-500/30 text-blue-400 font-bold'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            💾 Nomad Storage
          </button>
        </div>

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto space-y-6 pr-1 custom-scrollbar">
          {activeTab === 'connection' && (
            <div className="space-y-6">
              {/* Fallback priority order */}
              {activeProviders.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest px-1">Fallback Priority Order</p>
                  <div className="space-y-1.5">
                    {activeProviders.map((providerId, idx) => {
                      const provider = providers.find(p => p.id === providerId);
                      if (!provider) return null;
                      return (
                        <div key={providerId} className="flex items-center gap-2 bg-black/40 border border-gray-900 rounded-xl px-3 py-2">
                          <span className="text-[10px] font-mono font-black text-gray-600 w-4">{idx + 1}</span>
                          <span className="text-[11px] font-bold text-white flex-1 truncate">{provider.name}</span>
                          <button
                            onClick={() => moveProvider(providerId, 'up')}
                            disabled={idx === 0}
                            className="text-gray-600 hover:text-blue-400 disabled:opacity-20 transition-colors text-xs px-1"
                            title="Move Up"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => moveProvider(providerId, 'down')}
                            disabled={idx === activeProviders.length - 1}
                            className="text-gray-600 hover:text-blue-400 disabled:opacity-20 transition-colors text-xs px-1"
                            title="Move Down"
                          >
                            ▼
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Provider configuration list */}
              <div className="space-y-4">
                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest px-1">Dynamic Providers ({providers.length})</p>
                {providers.map((provider) => {
                  const isActive = activeProviders.includes(provider.id);
                  const isLastActive = isActive && activeProviders.length === 1;

                  return (
                    <div
                      key={provider.id}
                      className={`rounded-[1.5rem] border transition-all p-5 space-y-4 ${
                        isActive
                          ? 'border-blue-500/25 bg-blue-500/5'
                          : 'border-gray-800 bg-black/20'
                      }`}
                    >
                      {/* Top bar controls */}
                      <div className="flex items-center justify-between gap-3 border-b border-gray-900/60 pb-3">
                        <div className="flex items-center gap-3">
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
                            {isActive && <span className="text-[10px] leading-none font-bold">✓</span>}
                          </button>
                          <span className="text-[10px] font-black text-white uppercase tracking-wider">
                            Active in sequence
                          </span>
                        </div>

                        <button
                          onClick={() => setProviderToDelete(provider)}
                          className="text-[10px] font-bold text-red-500/60 hover:text-red-400 uppercase tracking-wider transition-colors px-2 py-1 bg-red-950/20 rounded-lg border border-red-900/20"
                        >
                          Delete
                        </button>
                      </div>

                      {/* Inputs Grid */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[8px] font-bold text-gray-600 uppercase tracking-widest block mb-1">Provider Name</label>
                          <input
                            type="text"
                            value={provider.name}
                            onChange={(e) => updateProvider(provider.id, { name: e.target.value })}
                            className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-[11px] text-white focus:outline-none focus:border-blue-500/50 transition-all font-sans"
                            placeholder="Name..."
                          />
                        </div>
                        <div>
                          <label className="text-[8px] font-bold text-gray-600 uppercase tracking-widest block mb-1">Default Model</label>
                          <input
                            type="text"
                            value={provider.defaultModel}
                            onChange={(e) => updateProvider(provider.id, { defaultModel: e.target.value })}
                            className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-[11px] font-mono text-white focus:outline-none focus:border-blue-500/50 transition-all"
                            placeholder="Model name..."
                          />
                        </div>
                      </div>

                      {/* Base URL */}
                      <div>
                        <label className="text-[8px] font-bold text-gray-600 uppercase tracking-widest block mb-1">Base Endpoint URL</label>
                        <input
                          type="text"
                          value={provider.baseUrl}
                          onChange={(e) => updateProvider(provider.id, { baseUrl: e.target.value })}
                          className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-[11px] font-mono text-white focus:outline-none focus:border-blue-500/50 transition-all"
                          placeholder="Endpoint URL..."
                        />
                      </div>

                      {/* Requires Key & Key Password Mask */}
                      <div className="space-y-2 pt-2 border-t border-gray-900/60">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`req-key-${provider.id}`}
                            checked={provider.requiresKey}
                            onChange={(e) => updateProvider(provider.id, { requiresKey: e.target.checked })}
                            className="rounded bg-black border-gray-800 text-blue-500 focus:ring-0 w-3.5 h-3.5"
                          />
                          <label htmlFor={`req-key-${provider.id}`} className="text-[9px] font-bold text-gray-400 uppercase tracking-wide select-none cursor-pointer">
                            Requires Authentication API Key
                          </label>
                        </div>

                        {provider.requiresKey && (
                          <input
                            type="password"
                            value={providerKeys[provider.id] || ''}
                            onChange={(e) => setProviderKey(provider.id, e.target.value)}
                            placeholder={`${provider.name} API Key...`}
                            className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-[11px] font-mono text-white focus:outline-none focus:border-blue-500/50 transition-all placeholder-gray-700"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add custom network trigger */}
              <button
                onClick={handleAddCustom}
                className="w-full py-4 border-2 border-dashed border-gray-850 hover:border-blue-500/40 text-gray-500 hover:text-blue-400 font-bold text-[10px] rounded-[1.5rem] uppercase tracking-widest hover:bg-blue-500/5 transition-all"
              >
                ➕ Add Custom Provider Network
              </button>
            </div>
          )}

          {activeTab === 'storage' && (
            <div className="space-y-6">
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
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-[8px] text-gray-600 uppercase tracking-[0.2em] pt-4 border-t border-gray-900 flex-shrink-0">
          Data encrypted via Nomad Protocol v1.0
        </p>
      </div>

      {/* Provider Delete Confirmation Modal */}
      {providerToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[#111] border border-red-500/30 w-full max-w-sm rounded-[2rem] p-6 shadow-2xl relative animate-in zoom-in-95 duration-200 text-center">
            <div className="absolute inset-0 bg-gradient-to-b from-red-500/5 to-transparent pointer-events-none rounded-[2rem]"></div>
            
            <div className="text-4xl mb-3">📡</div>
            <h3 className="text-base font-black text-red-500 uppercase tracking-wider mb-2">
              Удалить Провайдер?
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed mb-2">
              Вы собираетесь удалить конфигурацию сети:
            </p>
            <div className="bg-black/40 border border-gray-800 rounded-lg p-2.5 text-xs font-bold text-white font-mono mb-4 truncate">
              {providerToDelete.name}
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed mb-6">
              Это действие полностью сотрет API ключи, конечные URL-адреса и другие настройки провайдера с вашего устройства. Вы потеряете доступ к этой сети, пока не настроите её заново.
            </p>

            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setProviderToDelete(null)}
                className="px-4 py-2 bg-gray-900 border border-gray-800 text-white font-bold rounded-xl uppercase text-[9px] tracking-wider transition-all"
              >
                Отмена
              </button>
              <button
                onClick={() => {
                  deleteProvider(providerToDelete.id);
                  setProviderToDelete(null);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl uppercase text-[9px] tracking-wider transition-all shadow-[0_0_15px_rgba(220,38,38,0.3)]"
              >
                Да, Удалить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Import & Overwrite Confirmation Modal */}
      {showImportConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[#111] border border-red-500/30 w-full max-w-sm rounded-[2rem] p-6 shadow-2xl relative animate-in zoom-in-95 duration-200 text-center">
            <div className="absolute inset-0 bg-gradient-to-b from-red-500/5 to-transparent pointer-events-none rounded-[2rem]"></div>
            
            <div className="text-4xl mb-3">⚠️</div>
            <h3 className="text-base font-black text-red-500 uppercase tracking-wider mb-2">
              Перезаписать Весь Прогресс?
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed mb-4">
              Внимание! Импорт стороннего сохранения полностью сотрет ваш текущий игровой прогресс, кристаллы, накопленный опыт, навыки и историю ответов!
            </p>
            <p className="text-[10px] text-gray-500 leading-relaxed mb-6">
              Это действие необратимо. Убедитесь, что вы скопировали текущее сохранение в надежное место перед импортом.
            </p>

            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setShowImportConfirm(false)}
                className="px-4 py-2 bg-gray-900 border border-gray-800 text-white font-bold rounded-xl uppercase text-[9px] tracking-wider transition-all"
              >
                Отмена
              </button>
              <button
                onClick={() => {
                  importSave(importString);
                  setShowImportConfirm(false);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl uppercase text-[9px] tracking-wider transition-all shadow-[0_0_15px_rgba(220,38,38,0.3)]"
              >
                Да, Импортировать
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
