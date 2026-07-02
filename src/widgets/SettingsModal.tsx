import { useState } from 'react';
import type { LLMProvider } from '../shared/types';
import { exportSave, importSave } from '../shared/utils/saveManager';
import { useGameStore } from '../shared/store/useGameStore';
import { CloudSyncManager } from '../features/cloud-sync/ui/CloudSyncManager';
import { VoiceSettingsSection } from '../features/voice-input/ui/VoiceSettingsSection';

interface SettingsModalProps {
  show: boolean;
  onClose: () => void;
}

const inputStyle = {
  width: '100%',
  background: 'var(--bg-deepwell)',
  border: '1px solid var(--line)',
  borderRadius: 'var(--r-sm)',
  padding: '8px 12px',
  fontFamily: 'var(--font-mono)',
  fontSize: 11.5,
  color: 'var(--ink-01)',
  outline: 'none',
  boxSizing: 'border-box' as const,
  transition: '100ms ease',
};

const labelStyle = {
  fontFamily: 'var(--font-mono)',
  fontSize: 9,
  letterSpacing: '0.16em',
  textTransform: 'uppercase' as const,
  color: 'var(--ink-05)',
  display: 'block',
  marginBottom: 6,
};

export const SettingsModal = ({ show, onClose }: SettingsModalProps) => {
  const [activeTab, setActiveTab]             = useState<'connection' | 'voice' | 'storage'>('connection');
  const [importString, setImportString]       = useState('');
  const [copyStatus, setCopyStatus]           = useState('Скопировать в буфер обмена');
  const [providerToDelete, setProviderToDelete] = useState<LLMProvider | null>(null);
  const [showImportConfirm, setShowImportConfirm] = useState(false);

  const providers       = useGameStore(s => s.providers);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const activeProviders = useGameStore(s => s.activeProviders);

  const setActiveProviders = useGameStore(s => s.actions.setActiveProviders);
  const setProviderKey     = useGameStore(s => s.actions.setProviderKey);
  const addProvider        = useGameStore(s => s.actions.addProvider);
  const updateProvider     = useGameStore(s => s.actions.updateProvider);
  const deleteProvider     = useGameStore(s => s.actions.deleteProvider);

  if (!show) return null;

  const currentSave = exportSave();

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSave);
    setCopyStatus('Скопировано!');
    setTimeout(() => setCopyStatus('Скопировать в буфер обмена'), 2000);
  };

  const toggleProvider = (providerId: string) => {
    const isActive = activeProviders.includes(providerId);
    if (isActive) {
      if (activeProviders.length === 1) return;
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
    addProvider({ id: '', name: 'Свой провайдер', baseUrl: 'http://localhost:1234/v1/chat/completions', defaultModel: 'local-model', requiresKey: false });
  };

  const TABS: { id: 'connection' | 'voice' | 'storage'; label: string }[] = [
    { id: 'connection', label: 'Oracle' },
    { id: 'voice',      label: 'Голос'  },
    { id: 'storage',    label: 'Хранилище'},
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'color-mix(in srgb, var(--ink-00) 65%, transparent)',
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Modal panel */}
      <div style={{
        position: 'fixed', zIndex: 1001,
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '100%', maxWidth: 560,
        maxHeight: '90vh',
        display: 'flex', flexDirection: 'column',
        background: 'var(--bg-01)',
        border: '1px solid var(--line)',
        borderRadius: 'var(--r-lg)',
        boxShadow: '0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px var(--line-soft)',
        overflow: 'hidden',
      }}>

        {/* Header */}
        <div style={{
          padding: '14px 20px',
          borderBottom: '1px solid var(--bg-00)',
          background: 'linear-gradient(180deg, var(--bg-02), var(--bg-01))',
          display: 'flex', alignItems: 'center', gap: 12,
          flexShrink: 0,
        }}>
          <div className="warning-stripes thin" style={{ width: 40, flexShrink: 0 }} />
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', color: 'var(--amber)', fontWeight: 700, textTransform: 'uppercase' }}>
              VAULT · СИСТЕМА
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.01em' }}>
              Настройки системы
            </div>
          </div>
          <span style={{ flex: 1 }} />
          <button
            onClick={onClose}
            style={{
              width: 28, height: 28, borderRadius: 'var(--r-sm)',
              background: 'var(--bg-03)', border: '1px solid var(--line)',
              color: 'var(--ink-04)', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: 14,
              appearance: 'none', flexShrink: 0,
            }}
          >
            ×
          </button>
        </div>

        {/* Tab bar */}
        <div style={{
          display: 'flex', borderBottom: '1px solid var(--bg-00)',
          background: 'var(--bg-01)', flexShrink: 0,
        }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                appearance: 'none', cursor: 'pointer',
                padding: '10px 20px', background: 'transparent', border: 'none',
                fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 600,
                letterSpacing: '0.18em', textTransform: 'uppercase',
                color: activeTab === tab.id ? 'var(--amber)' : 'var(--ink-04)',
                textShadow: activeTab === tab.id ? '0 0 8px var(--amber-glow)' : 'none',
                position: 'relative', transition: '100ms ease',
                borderBottom: activeTab === tab.id ? '2px solid var(--amber)' : '2px solid transparent',
                marginBottom: -1,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>

          {/* ── Oracle / Connection ── */}
          {activeTab === 'connection' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Fallback priority */}
              {activeProviders.length > 0 && (
                <div className="rail-card">
                  <div className="rt"><span>ПОРЯДОК ПРИОРИТЕТА FALLBACK</span></div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {activeProviders.map((providerId, idx) => {
                      const provider = providers.find(p => p.id === providerId);
                      if (!provider) return null;
                      return (
                        <div key={providerId} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'var(--bg-00)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', width: 16 }}>{idx + 1}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-01)', flex: 1 }}>{provider.name}</span>
                          <button className="btn btn-ghost btn-sm" onClick={() => moveProvider(providerId, 'up')} disabled={idx === 0}>▲</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => moveProvider(providerId, 'down')} disabled={idx === activeProviders.length - 1}>▼</button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Provider configs */}
              <div>
                <div className="t-eyebrow" style={{ marginBottom: 10 }}>Провайдеры ({providers.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {providers.map(provider => {
                    const isActive    = activeProviders.includes(provider.id);
                    const isLastActive = isActive && activeProviders.length === 1;

                    return (
                      <div key={provider.id} className="rail-card" style={{ borderLeft: `3px solid ${isActive ? 'var(--teal)' : 'var(--line)'}` }}>
                        {/* Controls */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: '1px dashed var(--line)' }}>
                          <button
                            onClick={() => toggleProvider(provider.id)}
                            disabled={isLastActive}
                            style={{
                              width: 18, height: 18, borderRadius: 3,
                              background: isActive ? 'var(--teal-bed)' : 'var(--bg-deepwell)',
                              border: `1px solid ${isActive ? 'var(--teal-dim)' : 'var(--line)'}`,
                              cursor: isLastActive ? 'not-allowed' : 'pointer',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: 'var(--teal)', fontSize: 10, flexShrink: 0,
                              appearance: 'none',
                            }}
                          >
                            {isActive && '✓'}
                          </button>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: isActive ? 'var(--teal)' : 'var(--ink-05)', letterSpacing: '0.08em' }}>
                            {isActive ? 'ACTIVE IN SEQUENCE' : 'INACTIVE'}
                          </span>
                          <span style={{ flex: 1 }} />
                          <button className="btn btn-rust btn-sm" onClick={() => setProviderToDelete(provider)}>Удалить</button>
                        </div>

                        {/* Inputs grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                          <div>
                            <label style={labelStyle}>Название провайдера</label>
                            <input type="text" value={provider.name} onChange={e => updateProvider(provider.id, { name: e.target.value })} style={inputStyle} placeholder="Название..." />
                          </div>
                          <div>
                            <label style={labelStyle}>Модель по умолчанию</label>
                            <input type="text" value={provider.defaultModel} onChange={e => updateProvider(provider.id, { defaultModel: e.target.value })} style={inputStyle} placeholder="Название модели..." />
                          </div>
                        </div>
                        <div style={{ marginBottom: 10 }}>
                          <label style={labelStyle}>Базовый URL endpoint</label>
                          <input type="text" value={provider.baseUrl} onChange={e => updateProvider(provider.id, { baseUrl: e.target.value })} style={inputStyle} placeholder="https://..." />
                        </div>
                        <div style={{ paddingTop: 10, borderTop: '1px dashed var(--line)' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={provider.requiresKey}
                              onChange={e => updateProvider(provider.id, { requiresKey: e.target.checked })}
                              style={{ accentColor: 'var(--amber)', width: 13, height: 13 }}
                            />
                            <span style={labelStyle}>Требуется API-ключ</span>
                          </label>
                          {provider.requiresKey && (
                            <input type="password" value={providerKeys[provider.id] || ''} onChange={e => setProviderKey(provider.id, e.target.value)} placeholder={`API-ключ ${provider.name}...`} style={{ ...inputStyle, marginTop: 8 }} />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={handleAddCustom}
                className="btn btn-ghost"
                style={{
                  width: '100%', justifyContent: 'center',
                  borderStyle: 'dashed', padding: '12px',
                }}
              >
                + Добавить свой провайдер
              </button>
            </div>
          )}

          {/* ── Voice ── */}
          {activeTab === 'voice' && (
            <div>
              <div className="instruction" style={{ marginBottom: 16 }}>
                <div className="lbl">Голосовой ввод</div>
                <div className="body">Настройка распознавания речи для голосовых ответов на Арене. Поддержка Browser STT, Groq Whisper API и локального Transformers.js.</div>
              </div>
              <VoiceSettingsSection />
            </div>
          )}

          {/* ── Storage ── */}
          {activeTab === 'storage' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              <div className="rail-card">
                <div className="rt"><span>ПРОТОКОЛ ЭКСПОРТА СОХРАНЕНИЯ</span></div>
                <textarea
                  readOnly value={currentSave}
                  style={{ ...inputStyle, height: 80, resize: 'none', marginBottom: 8, fontSize: 10, color: 'var(--ink-04)' }}
                />
                <button className="btn btn-ghost" onClick={handleCopy} style={{ width: '100%', justifyContent: 'center' }}>
                  {copyStatus}
                </button>
              </div>

              <CloudSyncManager />

              <div className="rail-card" style={{ borderLeft: '3px solid var(--rust)' }}>
                <div className="rt"><span style={{ color: 'var(--rust)' }}>ИМПОРТ ВНЕШНЕГО УЗЛА</span></div>
                <div className="instruction" style={{ marginBottom: 10 }}>
                  <div className="lbl">Предупреждение</div>
                  <div className="body">Импорт <em>полностью перезапишет</em> текущий прогресс. Сначала сохрани экспорт!</div>
                </div>
                <textarea
                  value={importString} onChange={e => setImportString(e.target.value)}
                  placeholder="Вставьте строку сохранения Base64..."
                  style={{ ...inputStyle, height: 72, resize: 'none', marginBottom: 8, fontSize: 10 }}
                />
                <button
                  className="btn btn-rust"
                  onClick={() => importString.trim() && setShowImportConfirm(true)}
                  disabled={!importString.trim()}
                  style={{ width: '100%', justifyContent: 'center', opacity: importString.trim() ? 1 : 0.4 }}
                >
                  Импортировать и перезаписать сохранение
                </button>
              </div>

            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '10px 20px', borderTop: '1px solid var(--bg-00)', background: 'var(--bg-01)', flexShrink: 0, textAlign: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
            Данные шифруются через Nomad Protocol v1.0
          </span>
        </div>
      </div>

      {/* Provider delete confirm */}
      {providerToDelete && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--ink-00) 70%, transparent)', backdropFilter: 'blur(4px)' }}>
          <div style={{ background: 'var(--bg-01)', border: '1px solid var(--rust-dim)', borderRadius: 'var(--r-lg)', padding: 28, maxWidth: 380, width: '100%', textAlign: 'center' as const }}>
            <div className="warning-stripes" style={{ marginBottom: 16 }} />
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--rust)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>Удалить провайдера?</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-01)', marginBottom: 10, padding: '6px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)' }}>
              {providerToDelete.name}
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-03)', lineHeight: 1.55, marginBottom: 20 }}>
              API ключи и конфигурация провайдера будут удалены с устройства. Действие необратимо.
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setProviderToDelete(null)}>Отмена</button>
              <button className="btn btn-rust" onClick={() => { deleteProvider(providerToDelete.id); setProviderToDelete(null); }}>Удалить</button>
            </div>
          </div>
        </div>
      )}

      {/* Import confirm */}
      {showImportConfirm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--ink-00) 70%, transparent)', backdropFilter: 'blur(4px)' }}>
          <div style={{ background: 'var(--bg-01)', border: '1px solid var(--rust-dim)', borderRadius: 'var(--r-lg)', padding: 28, maxWidth: 380, width: '100%', textAlign: 'center' as const }}>
            <div className="warning-stripes" style={{ marginBottom: 16 }} />
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--rust)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10 }}>Перезаписать весь прогресс?</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-02)', lineHeight: 1.55, marginBottom: 8 }}>
              <strong>Внимание!</strong> Весь текущий прогресс — кристаллы, опыт, навыки, история ответов — будет <strong>необратимо</strong> перезаписан.
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', marginBottom: 20 }}>
              Убедись что сохранил текущий экспорт перед импортом.
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setShowImportConfirm(false)}>Отмена</button>
              <button className="btn btn-rust" onClick={() => { importSave(importString); setShowImportConfirm(false); }}>Импортировать и перезаписать</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
