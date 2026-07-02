import React, { useState, useEffect } from 'react';
import type { LLMProvider } from '../shared/types';
import { exportSave, importSave, exportSettings, importSettings } from '../shared/utils/saveManager';
import { useGameStore } from '../shared/store/useGameStore';
import { CloudSyncManager } from '../features/cloud-sync/ui/CloudSyncManager';
import { getOrCreateDeviceId } from '../features/cloud-sync/hooks/useAutoBackup';
import { fetchAutoBackup, fetchDailySnapshot } from '../features/cloud-sync/api/syncApi';
import { VoiceSettingsSection } from '../features/voice-input/ui/VoiceSettingsSection';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { FACTION_COLOR, FACTION_INITIAL } from '../shared/constants/factions';

const inputStyle = {
  width: '100%', background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
  borderRadius: 'var(--r-sm)', padding: '8px 12px',
  fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-01)',
  outline: 'none', boxSizing: 'border-box' as const, transition: '100ms ease',
};

const fieldLabel = {
  fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em',
  textTransform: 'uppercase' as const, color: 'var(--ink-05)', display: 'block', marginBottom: 6,
};

type Tab = 'interface' | 'oracle' | 'voice' | 'storage';

// ─────────────────────────────────────────────
// Left — settings nav
// ─────────────────────────────────────────────
const SettingsNav = ({ active, onSelect }: { active: Tab; onSelect: (t: Tab) => void }) => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const TABS: { id: Tab; label: string; sub: string }[] = [
    { id: 'interface', label: 'Интерфейс', sub: 'Тема и оформление' },
    { id: 'oracle',    label: 'Oracle',    sub: 'LLM-провайдеры и модели' },
    { id: 'voice',     label: 'Голос',     sub: 'Настройка распознавания речи'  },
    { id: 'storage',   label: 'Хранилище', sub: 'Экспорт · Импорт · Синхронизация' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ padding: '14px 14px 8px', borderBottom: '1px solid var(--bg-00)' }}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setCurrentView('dashboard')}
          style={{ marginBottom: 12 }}
        >
          ← Назад
        </button>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', color: 'var(--ink-05)', textTransform: 'uppercase' as const }}>
          Система
        </div>
      </div>
      <div style={{ flex: 1, padding: '8px 10px', overflowY: 'auto' }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`set-tab${active === tab.id ? ' on' : ''}`}
            onClick={() => onSelect(tab.id)}
          >
            <span className="t-name">{tab.label}</span>
            <span className="t-sub">{tab.sub}</span>
          </button>
        ))}
      </div>
      <div style={{ padding: '12px 14px', borderTop: '1px solid var(--bg-00)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)', letterSpacing: '0.16em', textTransform: 'uppercase' as const }}>
          Nomad Protocol v1.0
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Interface tab
// ─────────────────────────────────────────────
const InterfaceTab = () => {
  const theme = useGameStore(s => s.theme);
  const setTheme = useGameStore(s => s.actions.setTheme);
  const fontScale = useGameStore(s => s.fontScale);
  const setFontScale = useGameStore(s => s.actions.setFontScale);
  const soundEnabled = useGameStore(s => s.soundEnabled);
  const setSoundEnabled = useGameStore(s => s.actions.setSoundEnabled);
  const soundVolume = useGameStore(s => s.soundVolume);
  const setSoundVolume = useGameStore(s => s.actions.setSoundVolume);
  const keyboardSoundEnabled = useGameStore(s => s.keyboardSoundEnabled);
  const setKeyboardSoundEnabled = useGameStore(s => s.actions.setKeyboardSoundEnabled);
  const pressureModeEnabled = useGameStore(s => s.pressureModeEnabled);
  const setPressureModeEnabled = useGameStore(s => s.actions.setPressureModeEnabled);
  const defaultSessionRounds = useGameStore(s => s.defaultSessionRounds);
  const setDefaultSessionRounds = useGameStore(s => s.actions.setDefaultSessionRounds);
  const faction = useGameStore(s => s.faction);
  const activeLearningPathId = useGameStore(s => s.activeLearningPathId);
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const ttsVoice = useGameStore(s => s.ttsVoice);
  const setTtsVoice = useGameStore(s => s.actions.setTtsVoice);

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const updateVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    updateVoices();
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
    };
  }, []);

  const ruVoices = voices.filter(v => v.lang.toLowerCase().startsWith('ru') || v.lang.toLowerCase().startsWith('ru-'));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="instruction">
        <div className="lbl">Оформление</div>
        <div className="body">Выбор визуальной темы интерфейса.</div>
      </div>

      <div className="rail-card">
        <div className="rt"><span>ТЕМА СИСТЕМЫ</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, marginTop: 12 }}>
          <button
            onClick={() => setTheme('vault')}
            style={{
              padding: '16px', appearance: 'none', cursor: 'pointer',
              background: theme === 'vault' ? 'var(--bg-02)' : 'var(--bg-deepwell)',
              border: `1px solid ${theme === 'vault' ? 'var(--amber)' : 'var(--line)'}`,
              borderRadius: 'var(--r-md)', textAlign: 'left',
              boxShadow: theme === 'vault' ? '0 0 12px var(--amber-glow)' : 'none',
              transition: '100ms ease',
            }}
          >
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 700, color: theme === 'vault' ? 'var(--amber)' : 'var(--ink-01)', marginBottom: 4 }}>Vault OS</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)' }}>Тёмный ретро-терминал</div>
          </button>
          
          <button
            onClick={() => setTheme('milky-way')}
            style={{
              padding: '16px', appearance: 'none', cursor: 'pointer',
              background: theme === 'milky-way' ? 'var(--bg-02)' : 'var(--bg-deepwell)',
              border: `1px solid ${theme === 'milky-way' ? 'var(--teal)' : 'var(--line)'}`,
              borderRadius: 'var(--r-md)', textAlign: 'left',
              boxShadow: theme === 'milky-way' ? '0 0 12px color-mix(in srgb, var(--amber-mid) 35%, transparent)' : 'none',
              transition: '100ms ease',
            }}
          >
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 700, color: theme === 'milky-way' ? 'var(--teal)' : 'var(--ink-01)', marginBottom: 4 }}>Milky Way</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)' }}>Орбитальная светлая станция</div>
          </button>

          <button
            onClick={() => setTheme('observatory-2')}
            style={{
              padding: '16px', appearance: 'none', cursor: 'pointer',
              background: theme === 'observatory-2' ? 'var(--bg-02)' : 'var(--bg-deepwell)',
              border: `1px solid ${theme === 'observatory-2' ? 'var(--teal)' : 'var(--line)'}`,
              borderRadius: 'var(--r-md)', textAlign: 'left',
              boxShadow: theme === 'observatory-2' ? '0 0 12px color-mix(in srgb, var(--teal) 35%, transparent)' : 'none',
              transition: '100ms ease',
            }}
          >
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 700, color: theme === 'observatory-2' ? 'var(--teal)' : 'var(--ink-01)', marginBottom: 4 }}>Observatory II</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)' }}>Холодные оттенки звёздной туманности</div>
          </button>

          <button
            onClick={() => setTheme('bakelite')}
            style={{
              padding: '16px', appearance: 'none', cursor: 'pointer',
              background: theme === 'bakelite' ? 'var(--bg-02)' : 'var(--bg-deepwell)',
              border: `1px solid ${theme === 'bakelite' ? 'var(--amber)' : 'var(--line)'}`,
              borderRadius: 'var(--r-md)', textAlign: 'left',
              boxShadow: theme === 'bakelite' ? '0 0 12px color-mix(in srgb, var(--amber) 35%, transparent)' : 'none',
              transition: '100ms ease',
            }}
          >
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 700, color: theme === 'bakelite' ? 'var(--amber)' : 'var(--ink-01)', marginBottom: 4 }}>Verdant Atrium</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)' }}>Тёплая читальня в шалфейных тонах</div>
          </button>

        </div>
      </div>

      <div className="rail-card">
        <div className="rt"><span>ДОСТУПНОСТЬ И ЗВУК</span></div>

        {/* Global font scaling */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', marginTop: 12, marginBottom: 10 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-01)' }}>Масштаб текста</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 2 }}>Увеличивает основной текст, описания и логи чата для лучшей читаемости</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={() => setFontScale('normal')}
              className={`btn btn-sm ${fontScale === 'normal' ? 'active' : ''}`}
              style={{ background: fontScale === 'normal' ? 'var(--teal-bed)' : 'transparent', borderColor: fontScale === 'normal' ? 'var(--teal-dim)' : 'var(--line)', color: fontScale === 'normal' ? 'var(--teal)' : 'var(--ink-03)' }}
            >
              Обычный
            </button>
            <button
              onClick={() => setFontScale('large')}
              className={`btn btn-sm ${fontScale === 'large' ? 'active' : ''}`}
              style={{ background: fontScale === 'large' ? 'var(--teal-bed)' : 'transparent', borderColor: fontScale === 'large' ? 'var(--teal-dim)' : 'var(--line)', color: fontScale === 'large' ? 'var(--teal)' : 'var(--ink-03)' }}
            >
              Крупный (+15%)
            </button>
          </div>
        </div>

        {/* Tactical UI Sound toggle */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-01)' }}>Тактильная звуковая обратная связь</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 2 }}>Синтезирует звуки терминала, щелчки клавиш и сигналы оценки в реальном времени</div>
          </div>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`btn btn-sm ${soundEnabled ? 'btn-teal' : 'btn-ghost'}`}
            style={{ width: 90, justifyContent: 'center' }}
          >
            {soundEnabled ? 'ENABLED' : 'MUTED'}
          </button>
        </div>

        {/* Tactical UI Sound Volume Slider */}
        {soundEnabled && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', marginTop: 10 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-01)' }}>Громкость звука</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 2 }}>Настройка громкости синтезированных звуков интерфейса ({soundVolume}%)</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: 140 }}>
              <input
                type="range"
                min="0"
                max="100"
                value={soundVolume}
                onChange={e => setSoundVolume(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--teal)', cursor: 'pointer' }}
              />
            </div>
          </div>
        )}

        {/* Keyboard Typing Sounds Toggle */}
        {soundEnabled && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', marginTop: 10 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-01)' }}>Звук набора текста</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 2 }}>Тихие механические щелчки клавиш при вводе ответов</div>
            </div>
            <button
              onClick={() => setKeyboardSoundEnabled(!keyboardSoundEnabled)}
              className={`btn btn-sm ${keyboardSoundEnabled ? 'btn-teal' : 'btn-ghost'}`}
              style={{ width: 90, justifyContent: 'center' }}
            >
              {keyboardSoundEnabled ? 'ENABLED' : 'MUTED'}
            </button>
          </div>
        )}

        {/* Oracle TTS Voice selection dropdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 16px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', marginTop: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-01)' }}>Голос Oracle (TTS)</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 2 }}>
                Голос озвучки ответов Оракула (Все доступные голоса системы)
              </div>
            </div>
          </div>
          <div style={{ position: 'relative', marginTop: 4 }}>
            <select
              value={ttsVoice}
              onChange={e => setTtsVoice(e.target.value)}
              style={{
                width: '100%',
                background: 'var(--bg-deepwell)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--r-sm)',
                padding: '8px 30px 8px 12px',
                fontFamily: 'var(--font-mono)',
                fontSize: 11.5,
                color: 'var(--ink-01)',
                outline: 'none',
                boxSizing: 'border-box',
                transition: '100ms ease',
                appearance: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="" style={{ background: 'var(--bg-deepwell)', color: 'var(--ink-01)' }}>
                [Авто-выбор] Рекомендуемый голос системы
              </option>
              {ruVoices.map(v => (
                <option key={v.name} value={v.name} style={{ background: 'var(--bg-deepwell)', color: 'var(--ink-01)' }}>
                  {v.name} ({v.localService ? 'Локальный' : 'Облачный'})
                </option>
              ))}
            </select>
            <div style={{
              position: 'absolute',
              right: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
              fontFamily: 'var(--font-mono)',
              fontSize: 9,
              color: 'var(--ink-04)',
            }}>
              ▼
            </div>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, color: 'var(--ink-05)', lineHeight: 1.4 }}>
            * Доступность голосов зависит от вашей операционной системы и браузера. Для macOS высококачественные голоса (например, улучшенные версии Милены или Сири) можно бесплатно скачать в настройках Универсального доступа системы.
          </div>
        </div>
      </div>

      {/* ── GAMEPLAY ───────────────────────────────── */}
      <div className="rail-card">
        <div className="rt"><span>ИГРОВОЙ ПРОЦЕСС</span></div>

        {/* Pressure Mode */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', marginTop: 12 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-01)' }}>Pressure Mode</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 2 }}>Скрывает оценку до завершения сессии · повышает фокусировку</div>
          </div>
          <button
            onClick={() => setPressureModeEnabled(!pressureModeEnabled)}
            className={`btn btn-sm ${pressureModeEnabled ? 'btn-rust' : 'btn-ghost'}`}
            style={{ width: 90, justifyContent: 'center' }}
          >
            {pressureModeEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Session Round Count */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', marginTop: 8 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-01)' }}>Количество вопросов в сессии</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 2 }}>Количество вопросов по умолчанию в одной сессии Арены</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {([4, 8, 16] as const).map(n => (
              <button
                key={n}
                onClick={() => setDefaultSessionRounds(n)}
                className={`btn btn-sm`}
                style={{
                  background: defaultSessionRounds === n ? 'var(--amber-bed)' : 'transparent',
                  borderColor: defaultSessionRounds === n ? 'var(--amber-dim)' : 'var(--line)',
                  color: defaultSessionRounds === n ? 'var(--amber)' : 'var(--ink-03)',
                  minWidth: 36,
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Active Faction */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', marginTop: 8 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-01)' }}>Активная фракция</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 2 }}>Текущая фракция влияет на пул вопросов и бонусы к опыту</div>
          </div>
          {faction ? (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setCurrentView('career')}
              style={{
                color: FACTION_COLOR[faction],
                borderColor: FACTION_COLOR[faction],
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.1em',
              }}
            >
              [{FACTION_INITIAL[faction]}] {faction.toUpperCase()}
            </button>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('career')} style={{ opacity: 0.5, fontSize: 10 }}>
              Не выбрана →
            </button>
          )}
        </div>

        {/* Active Learning Path */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', marginTop: 8 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: 'var(--ink-01)' }}>Путь обучения</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 2 }}>Активный путь обучения смещает пул вопросов в сторону нужных тем</div>
          </div>
          {activeLearningPathId ? (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setCurrentView('arena')}
              style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', fontFamily: 'var(--font-mono)', fontSize: 10 }}
            >
              {activeLearningPathId}
            </button>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('arena')} style={{ opacity: 0.5, fontSize: 10 }}>
              Не выбран →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Oracle tab
// ─────────────────────────────────────────────
const OracleTab = () => {
  const [providerToDelete, setProviderToDelete] = useState<LLMProvider | null>(null);

  const providers       = useGameStore(s => s.providers);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const activeProviders = useGameStore(s => s.activeProviders);
  const setActiveProviders = useGameStore(s => s.actions.setActiveProviders);
  const setProviderKey     = useGameStore(s => s.actions.setProviderKey);
  const addProvider        = useGameStore(s => s.actions.addProvider);
  const updateProvider     = useGameStore(s => s.actions.updateProvider);
  const deleteProvider     = useGameStore(s => s.actions.deleteProvider);

  const toggleProvider = (id: string) => {
    const isActive = activeProviders.includes(id);
    if (isActive && activeProviders.length === 1) return;
    setActiveProviders(isActive ? activeProviders.filter(x => x !== id) : [...activeProviders, id]);
  };

  const moveProvider = (id: string, dir: 'up' | 'down') => {
    const idx = activeProviders.indexOf(id);
    if (idx === -1) return;
    const next = [...activeProviders];
    const swap = dir === 'up' ? idx - 1 : idx + 1;
    if (swap < 0 || swap >= next.length) return;
    [next[idx], next[swap]] = [next[swap], next[idx]];
    setActiveProviders(next);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="instruction">
        <div className="lbl">Провайдеры Oracle</div>
        <div className="body">Настрой подключение к LLM-провайдерам. Оракул использует провайдеры по очереди при сбоях (<em>fallback chain</em>).</div>
      </div>

      {/* Priority order */}
      {activeProviders.length > 0 && (
        <div className="rail-card">
          <div className="rt"><span>ПОРЯДОК ПРИОРИТЕТА FALLBACK</span></div>
          {activeProviders.map((id, idx) => {
            const p = providers.find(x => x.id === id);
            if (!p) return null;
            return (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'var(--bg-00)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 4 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--amber)', width: 16 }}>{idx + 1}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-01)', flex: 1 }}>{p.name}</span>
                <span className="dot teal live" />
                <button className="btn btn-ghost btn-sm" onClick={() => moveProvider(id, 'up')}  disabled={idx === 0}>▲</button>
                <button className="btn btn-ghost btn-sm" onClick={() => moveProvider(id, 'down')} disabled={idx === activeProviders.length - 1}>▼</button>
              </div>
            );
          })}
        </div>
      )}

      {/* Provider configs */}
      <div>
        <div className="t-eyebrow" style={{ marginBottom: 12 }}>Провайдеры ({providers.length})</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {providers.map(p => {
            const isActive     = activeProviders.includes(p.id);
            const isLastActive = isActive && activeProviders.length === 1;
            return (
              <div key={p.id} className="rail-card" style={{ borderLeft: `3px solid ${isActive ? 'var(--teal)' : 'var(--line)'}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: '1px dashed var(--line)' }}>
                  <button
                    onClick={() => toggleProvider(p.id)}
                    disabled={isLastActive}
                    style={{ width: 18, height: 18, borderRadius: 3, background: isActive ? 'var(--teal-bed)' : 'var(--bg-deepwell)', border: `1px solid ${isActive ? 'var(--teal-dim)' : 'var(--line)'}`, cursor: isLastActive ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal)', fontSize: 10, flexShrink: 0, appearance: 'none' }}
                  >
                    {isActive && '✓'}
                  </button>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: isActive ? 'var(--teal)' : 'var(--ink-05)', letterSpacing: '0.08em', flex: 1 }}>
                    {isActive ? 'ACTIVE IN SEQUENCE' : 'INACTIVE'}
                  </span>
                  <button className="btn btn-rust btn-sm" onClick={() => setProviderToDelete(p)}>Удалить</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                  <div><label style={fieldLabel}>Название провайдера</label><input type="text" value={p.name} onChange={e => updateProvider(p.id, { name: e.target.value })} style={inputStyle} /></div>
                  <div><label style={fieldLabel}>Модель по умолчанию</label><input type="text" value={p.defaultModel} onChange={e => updateProvider(p.id, { defaultModel: e.target.value })} style={inputStyle} /></div>
                </div>
                <div style={{ marginBottom: 10 }}>
                  <label style={fieldLabel}>Базовый URL endpoint</label>
                  <input type="text" value={p.baseUrl} onChange={e => updateProvider(p.id, { baseUrl: e.target.value })} style={inputStyle} placeholder="https://..." />
                </div>
                <div style={{ paddingTop: 10, borderTop: '1px dashed var(--line)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={p.requiresKey} onChange={e => updateProvider(p.id, { requiresKey: e.target.checked })} style={{ accentColor: 'var(--amber)' }} />
                  <label style={{ ...fieldLabel, marginBottom: 0 }}>Требуется API-ключ</label>
                </div>
                {p.requiresKey && (
                  <input type="password" value={providerKeys[p.id] || ''} onChange={e => setProviderKey(p.id, e.target.value)} placeholder={`API-ключ ${p.name}...`} style={{ ...inputStyle, marginTop: 8 }} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <button onClick={() => addProvider({ id: '', name: 'Свой провайдер', baseUrl: 'http://localhost:1234/v1/chat/completions', defaultModel: 'local-model', requiresKey: false })} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', borderStyle: 'dashed', padding: '12px' }}>
        + Добавить свой провайдер
      </button>

      {/* Delete confirm */}
      {providerToDelete && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--ink-00) 70%, transparent)' }}>
          <div style={{ background: 'var(--bg-01)', border: '1px solid var(--rust-dim)', borderRadius: 'var(--r-lg)', padding: 28, maxWidth: 360, width: '100%', textAlign: 'center' as const }}>
            <div className="warning-stripes" style={{ marginBottom: 14 }} />
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--rust)', letterSpacing: '0.12em', textTransform: 'uppercase' as const, marginBottom: 8 }}>Удалить провайдера?</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-01)', padding: '6px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 16 }}>{providerToDelete.name}</div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setProviderToDelete(null)}>Отмена</button>
              <button className="btn btn-rust" onClick={() => { deleteProvider(providerToDelete.id); setProviderToDelete(null); }}>Удалить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// Storage tab
// ─────────────────────────────────────────────
const LS_LIMIT_BYTES = 5 * 1024 * 1024;

const getStorageUsedBytes = () => {
  let total = 0;
  for (const key of Object.keys(localStorage)) {
    total += (localStorage.getItem(key)?.length ?? 0) + key.length;
  }
  return total * 2; // UTF-16: 2 bytes per char
};

const StorageTab = () => {
  const [importStr, setImportStr]           = useState('');
  const [copyLabel, setCopyLabel]           = useState('Скопировать в буфер обмена');
  const [showConfirm, setShowConfirm]       = useState(false);
  const [deviceId]                          = useState<string>(getOrCreateDeviceId);
  const [copyDeviceLabel, setCopyDeviceLabel] = useState('Скопировать');
  const [restoreCode, setRestoreCode]       = useState('');
  const [restoreStatus, setRestoreStatus]   = useState<'idle' | 'loading' | 'ok' | 'fail'>('idle');
  const [snapshotStatus, setSnapshotStatus] = useState<'idle' | 'loading' | 'fail'>('idle');
  const [{ snapshotTs, snapshotAge }] = useState(() => {
    const ts = parseInt(localStorage.getItem('iid_snapshot_at') ?? '0', 10);
    return { snapshotTs: ts, snapshotAge: ts ? Math.round((Date.now() - ts) / (1000 * 60 * 60)) : null };
  });
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const currentSave = exportSave();

  const [importSettingsStr, setImportSettingsStr] = useState('');
  const [copySettingsLabel, setCopySettingsLabel] = useState('Copy Settings');
  const settingsFileInputRef = React.useRef<HTMLInputElement>(null);
  const currentSettingsStr = exportSettings();

  const handleCopySettings = () => {
    navigator.clipboard.writeText(currentSettingsStr);
    setCopySettingsLabel('Скопировано!');
    setTimeout(() => setCopySettingsLabel('Copy Settings'), 2000);
  };

  const handleDownloadSettings = () => {
    const blob = new Blob([currentSettingsStr], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iid-settings-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSettingsFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = (ev.target?.result as string)?.trim();
      if (content) setImportSettingsStr(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportSettings = () => {
    if (importSettingsStr.trim()) {
      importSettings(importSettingsStr);
    }
  };

  const usedBytes = getStorageUsedBytes();
  const usedMB    = usedBytes / 1024 / 1024;
  const pct       = Math.min(100, (usedBytes / LS_LIMIT_BYTES) * 100);
  const barColor  = pct >= 80 ? 'var(--rust)' : pct >= 50 ? 'var(--amber)' : 'var(--teal)';

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSave);
    setCopyLabel('Скопировано!');
    setTimeout(() => setCopyLabel('Скопировать в буфер обмена'), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([currentSave], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iid-save-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = (ev.target?.result as string)?.trim();
      if (content) setImportStr(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyDeviceId = () => {
    navigator.clipboard.writeText(deviceId);
    setCopyDeviceLabel('Скопировано!');
    setTimeout(() => setCopyDeviceLabel('Скопировать'), 2000);
  };

  const handleRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = restoreCode.trim().toUpperCase();
    if (!code) return;
    setRestoreStatus('loading');
    const data = await fetchAutoBackup(code);
    if (data) {
      importSave(data);
    } else {
      setRestoreStatus('fail');
      setTimeout(() => setRestoreStatus('idle'), 3000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="rail-card">
        <div className="rt">
          <span>ИСПОЛЬЗОВАНИЕ ЛОКАЛЬНОГО ХРАНИЛИЩА</span>
          <span className="grow" />
          <span className="pill" style={{ color: barColor, borderColor: barColor, background: 'transparent' }}>
            {usedMB.toFixed(2)} MB / 5 MB
          </span>
        </div>
        <div className="track" style={{ marginTop: 10, marginBottom: 6, background: 'var(--bg-03)' }}>
          <div className="fill" style={{ width: `${pct.toFixed(1)}%`, background: barColor, transition: 'width 0.4s ease' }} />
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em' }}>
          ИСПОЛЬЗОВАНО {pct.toFixed(1)}% · СВОБОДНО {(LS_LIMIT_BYTES / 1024 / 1024 - usedMB).toFixed(2)} MB
        </div>
      </div>

      <div className="rail-card">
        <div className="rt"><span>ПРОТОКОЛ ЭКСПОРТА СОХРАНЕНИЯ</span></div>
        <textarea readOnly value={currentSave} style={{ ...inputStyle, height: 80, resize: 'none', marginBottom: 8, fontSize: 10, color: 'var(--ink-04)' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button className="btn btn-ghost" onClick={handleCopy} style={{ justifyContent: 'center' }}>{copyLabel}</button>
          <button className="btn btn-ghost" onClick={handleDownload} style={{ justifyContent: 'center' }}>Скачать файл</button>
        </div>
      </div>

      <CloudSyncManager />

      {/* Auto-Backup Recovery */}
      <div className="rail-card" style={{ borderLeft: '3px solid var(--teal)' }}>
        <div className="rt"><span style={{ color: 'var(--teal)' }}>АВТО-БЭКАП · ВОССТАНОВЛЕНИЕ</span></div>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-03)', lineHeight: 1.7, marginBottom: 12 }}>
          Прогресс автоматически сохраняется в облако каждые 5 минут. Recovery Code — это твой уникальный идентификатор устройства. Сохрани его вне браузера (заметки, email).
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, alignItems: 'center', marginBottom: 14 }}>
          <div style={{
            background: 'var(--bg-03)', border: '1px solid var(--teal-dim)',
            borderRadius: 'var(--r-md)', padding: '10px 14px',
            fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 800,
            letterSpacing: '0.18em', color: 'var(--teal)', userSelect: 'all'
          }}>
            {deviceId}
          </div>
          <button className="btn btn-ghost" onClick={handleCopyDeviceId} style={{ padding: '10px 14px', fontSize: 9, whiteSpace: 'nowrap' }}>
            {copyDeviceLabel}
          </button>
        </div>
        <div style={{ borderTop: '1px dashed var(--line-soft)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Снимок за 48 часов
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)', marginTop: 2 }}>
                {snapshotAge !== null ? `сохранён ~${snapshotAge} ч. назад` : 'ещё не создан'}
              </div>
            </div>
            <button
              disabled={snapshotStatus === 'loading' || snapshotTs === 0}
              className="btn btn-ghost"
              onClick={async () => {
                setSnapshotStatus('loading');
                const data = await fetchDailySnapshot(deviceId);
                if (data) { importSave(data); } else { setSnapshotStatus('fail'); setTimeout(() => setSnapshotStatus('idle'), 3000); }
              }}
              style={{ padding: '8px 14px', fontSize: 9, flexShrink: 0, opacity: snapshotTs > 0 ? 1 : 0.3 }}
            >
              {snapshotStatus === 'loading' ? 'Загрузка...' : snapshotStatus === 'fail' ? 'Не найдено' : 'Восстановить снимок'}
            </button>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Восстановление по Recovery Code
          </div>
          <form onSubmit={handleRestore} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={restoreCode}
              onChange={e => setRestoreCode(e.target.value.toUpperCase())}
              placeholder="ВВЕДИТЕ RECOVERY CODE..."
              style={{ ...inputStyle, flex: 1, letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: 11 }}
            />
            <button
              type="submit"
              disabled={restoreStatus === 'loading' || !restoreCode.trim()}
              className="btn btn-ghost"
              style={{ padding: '10px 14px', fontSize: 9, flexShrink: 0, opacity: restoreCode.trim() ? 1 : 0.3 }}
            >
              {restoreStatus === 'loading' ? 'Загрузка...' : restoreStatus === 'fail' ? 'Не найдено' : 'Восстановить'}
            </button>
          </form>
        </div>
      </div>

      {/* Settings Only Export & Import Card */}
      <div className="rail-card" style={{ borderLeft: '3px solid var(--teal)' }}>
        <div className="rt"><span style={{ color: 'var(--teal)' }}>ЭКСПОРТ / ИМПОРТ ТОЛЬКО НАСТРОЕК СИСТЕМЫ</span></div>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-03)', lineHeight: 1.7, marginBottom: 12 }}>
          Экспорт и импорт только системных настроек (Оракулы, API-ключи, аудио, масштаб шрифта, темы). Игровой прогресс (валюта, навыки, квизы, лаборатории) при этом НЕ затрагивается.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
          <textarea
            readOnly
            value={currentSettingsStr}
            placeholder="Здесь появится строка экспортированных настроек..."
            style={{ ...inputStyle, height: 60, resize: 'none', fontSize: 10, color: 'var(--ink-04)' }}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button className="btn btn-ghost" onClick={handleCopySettings} style={{ justifyContent: 'center', fontSize: 9.5 }}>
              {copySettingsLabel}
            </button>
            <button className="btn btn-ghost" onClick={handleDownloadSettings} style={{ justifyContent: 'center', fontSize: 9.5 }}>
              Скачать файл настроек
            </button>
          </div>
        </div>
        <div style={{ borderTop: '1px dashed var(--line-soft)', paddingTop: 12 }}>
          <input ref={settingsFileInputRef} type="file" accept=".txt" onChange={handleSettingsFileUpload} style={{ display: 'none' }} />
          <button className="btn btn-ghost" onClick={() => settingsFileInputRef.current?.click()} style={{ width: '100%', justifyContent: 'center', marginBottom: 8, borderStyle: 'dashed', fontSize: 9.5 }}>
            Загрузить настройки из файла
          </button>
          <textarea
            value={importSettingsStr}
            onChange={e => setImportSettingsStr(e.target.value)}
            placeholder="Вставьте строку настроек Base64..."
            style={{ ...inputStyle, height: 60, resize: 'none', marginBottom: 8, fontSize: 10 }}
          />
          <button
            className="btn btn-teal"
            onClick={handleImportSettings}
            disabled={!importSettingsStr.trim()}
            style={{ width: '100%', justifyContent: 'center', opacity: importSettingsStr.trim() ? 1 : 0.4 }}
          >
            Импортировать только настройки
          </button>
        </div>
      </div>

      <div className="rail-card" style={{ borderLeft: '3px solid var(--rust)' }}>
        <div className="rt"><span style={{ color: 'var(--rust)' }}>ИМПОРТ ВНЕШНЕГО УЗЛА</span></div>
        <div className="instruction" style={{ marginBottom: 10 }}>
          <div className="lbl">Предупреждение</div>
          <div className="body">Импорт <em>полностью перезапишет</em> прогресс. Сначала сохрани экспорт!</div>
        </div>
        <input ref={fileInputRef} type="file" accept=".txt" onChange={handleFileUpload} style={{ display: 'none' }} />
        <button className="btn btn-ghost" onClick={() => fileInputRef.current?.click()} style={{ width: '100%', justifyContent: 'center', marginBottom: 8, borderStyle: 'dashed' }}>
          Загрузить из файла
        </button>
        <textarea value={importStr} onChange={e => setImportStr(e.target.value)} placeholder="Вставьте строку сохранения Base64..." style={{ ...inputStyle, height: 72, resize: 'none', marginBottom: 8, fontSize: 10 }} />
        <button className="btn btn-rust" onClick={() => importStr.trim() && setShowConfirm(true)} disabled={!importStr.trim()} style={{ width: '100%', justifyContent: 'center', opacity: importStr.trim() ? 1 : 0.4 }}>
          Импортировать и перезаписать сохранение
        </button>
      </div>

      {showConfirm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--ink-00) 70%, transparent)' }}>
          <div style={{ background: 'var(--bg-01)', border: '1px solid var(--rust-dim)', borderRadius: 'var(--r-lg)', padding: 28, maxWidth: 360, width: '100%', textAlign: 'center' as const }}>
            <div className="warning-stripes" style={{ marginBottom: 14 }} />
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--rust)', letterSpacing: '0.12em', textTransform: 'uppercase' as const, marginBottom: 10 }}>Перезаписать весь прогресс?</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-02)', lineHeight: 1.55, marginBottom: 20 }}>Весь текущий прогресс будет необратимо перезаписан.</div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setShowConfirm(false)}>Отмена</button>
              <button className="btn btn-rust" onClick={() => { importSave(importStr); setShowConfirm(false); }}>Импортировать</button>
            </div>
          </div>
        </div>
      )}

      {/* Danger Zone: Clear Progress */}
      <div className="rail-card" style={{ borderLeft: '3px solid var(--rust)', marginTop: 8 }}>
        <div className="rt"><span style={{ color: 'var(--rust)' }}>ЗОНА РИСКА · ПРОТОКОЛ</span></div>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-03)', lineHeight: 1.7, marginBottom: 12 }}>
          Очистить все сохраненные данные игры в браузере. Это действие необратимо и вернет вас на начальный экран выбора направления.
        </p>
        <button
          className="btn btn-rust"
          onClick={() => {
            const confirmed = window.confirm("ВНИМАНИЕ: Вы уверены, что хотите полностью стереть свой игровой профиль и сбросить весь прогресс? Это действие необратимо!");
            if (confirmed) {
              // Defer the actual wipe to the next page load (handled by an inline
              // script in index.html, before any app code runs). Removing the key
              // here would race App's beforeunload/visibilitychange session listeners,
              // which can re-save the state via Zustand persist after our removeItem.
              localStorage.setItem('iid_reset_pending', '1');
              window.location.reload();
            }
          }}
          style={{ width: '100%', justifyContent: 'center' }}
        >
          Сбросить профиль и начать заново
        </button>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────
export const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>('interface');

  const tabContent: Record<Tab, React.ReactNode> = {
    interface: <InterfaceTab />,
    oracle:    <OracleTab />,
    voice:     <VoiceSettingsSection />,
    storage:   <StorageTab />,
  };

  const tabHelp: Record<Tab, { title: string; body: string }> = {
    interface: { title: 'Настройки интерфейса', body: 'Настройте внешний вид системы. Выберите между темным бункером и светлой орбитальной станцией.' },
    oracle:    { title: 'Провайдеры Oracle', body: 'Оракул использует LLM провайдеры для оценки ответов. Поддержка Groq, OpenAI-compatible API и локальных моделей (LM Studio, Ollama).' },
    voice:     { title: 'Голосовой ввод', body: 'Голосовой ввод ответов на Арене. Поддержка Browser STT (Chrome), Groq Whisper API (сервер) и Transformers.js (локально, без сети).' },
    storage:   { title: 'Протокол сохранения', body: 'Экспорт/импорт игрового прогресса в Base64. Используй для резервных копий или переноса данных между устройствами.' },
  };

  return (
    <PanelLayout
      leftLabel="Настройки · Система"
      rightLabel="Справка"
      left={<SettingsNav active={activeTab} onSelect={setActiveTab} />}
      right={
        <div className="scroll">
          <div className="instruction">
            <div className="lbl">{tabHelp[activeTab].title}</div>
            <div className="body">{tabHelp[activeTab].body}</div>
          </div>
          {activeTab === 'oracle' && (
            <div className="rail-card" style={{ marginTop: 14 }}>
              <div className="rt"><span>Поддерживаемые провайдеры</span></div>
              {[
                { name: 'Groq Cloud', note: 'Llama-3.3-70b · рекомендуется' },
                { name: 'OpenAI', note: 'GPT-4o / GPT-4 mini' },
                { name: 'Local LM Studio', note: 'Любая GGUF модель' },
                { name: 'Ollama', note: 'localhost:11434' },
              ].map(p => (
                <div key={p.name} className="log sys" style={{ marginBottom: 6 }}>
                  <span className="ts">✓</span>
                  <span className="tag">{p.name}</span>
                  <span className="msg">{p.note}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      }
    >
      <div style={{ flex: 1, overflowY: 'auto', padding: 22, background: 'var(--bg-deepwell)', minHeight: 0 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', marginBottom: 6, fontWeight: 700 }}>
          СИСТЕМА · НАСТРОЙКИ
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em', marginBottom: 20 }}>
          {activeTab === 'interface' ? 'Оформление интерфейса' : activeTab === 'oracle' ? 'Настройка Oracle' : activeTab === 'voice' ? 'Настройки голоса' : 'Хранение данных'}
        </div>
        {tabContent[activeTab]}
      </div>
    </PanelLayout>
  );
};
