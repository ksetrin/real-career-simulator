import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { loadTransformersModel, isModelLoaded, clearTransformersCache } from '../lib/transformersWhisper';
import type { ModelSize } from '../lib/transformersWhisper';
import type { VoiceApiConfig } from '../../../shared/types';

type VoiceEngine = 'browser' | 'api' | 'transformers';
type VoiceLanguage = 'auto' | 'ru' | 'en';

const ENGINE_LABELS: Record<VoiceEngine, string> = {
  browser: 'Браузер',
  api: 'API-провайдер',
  transformers: 'Transformers.js (локально)',
};

const LANGUAGE_LABELS: Record<VoiceLanguage, string> = {
  auto: 'Авто',
  ru: 'Русский',
  en: 'English',
};

const MODEL_SIZE_LABELS: Record<ModelSize, string> = {
  tiny: 'Крошечная ~180MB',
  small: 'Малая ~1GB',
};

export const VoiceSettingsSection = () => {
  const voiceEngine = useGameStore(s => s.voiceEngine);
  const voiceApiConfig = useGameStore(s => s.voiceApiConfig);
  const voiceLanguage = useGameStore(s => s.voiceLanguage);
  const transformersModelSize = useGameStore(s => s.transformersModelSize);

  const setVoiceEngine = useGameStore(s => s.actions.setVoiceEngine);
  const setVoiceApiConfig = useGameStore(s => s.actions.setVoiceApiConfig);
  const setVoiceLanguage = useGameStore(s => s.actions.setVoiceLanguage);
  const setTransformersModelSize = useGameStore(s => s.actions.setTransformersModelSize);
  const setTransformersModelDownloaded = useGameStore(s => s.actions.setTransformersModelDownloaded);

  const [modelReady, setModelReady] = useState(() => isModelLoaded(transformersModelSize));
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const [localConfig, setLocalConfig] = useState<VoiceApiConfig>(
    voiceApiConfig ?? { name: '', baseUrl: '', model: '', apiKey: '' }
  );

  const handleSaveConfig = useCallback(() => {
    setVoiceApiConfig(localConfig.baseUrl.trim() && localConfig.model.trim() ? localConfig : null);
  }, [localConfig, setVoiceApiConfig]);

  const handleDownload = useCallback(async () => {
    setDownloadError(null);
    setDownloadProgress(0);
    setModelReady(false);
    try {
      await loadTransformersModel(transformersModelSize, (pct) => setDownloadProgress(pct));
      setModelReady(true);
      setDownloadProgress(null);
      setTransformersModelDownloaded(true);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : String(err));
      setDownloadProgress(null);
      setModelReady(false);
    }
  }, [transformersModelSize, setTransformersModelDownloaded]);

  const handleClearCache = useCallback(async () => {
    await clearTransformersCache();
    setModelReady(false);
    setDownloadProgress(null);
    setDownloadError(null);
    setTransformersModelDownloaded(false);
  }, [setTransformersModelDownloaded]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <h3 style={{
        fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 800,
        color: 'var(--ink-03)', textTransform: 'uppercase', letterSpacing: '0.15em'
      }}>Распознавание голоса</h3>

      {/* Engine */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{
          fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 800,
          color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em'
        }}>Движок</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(Object.keys(ENGINE_LABELS) as VoiceEngine[]).map(engine => (
            <button
              key={engine}
              type="button"
              onClick={() => setVoiceEngine(engine)}
              className={`btn ${voiceEngine === engine ? 'btn-teal' : 'btn-ghost'}`}
              style={{ padding: '6px 12px', fontSize: 10 }}
            >
              {ENGINE_LABELS[engine]}
            </button>
          ))}
        </div>
        {voiceEngine === 'browser' && (
          <p style={{
            fontSize: 10, color: 'var(--amber)', background: 'var(--amber-bed)',
            border: '1px solid var(--amber-dim)', borderRadius: 'var(--r-md)', padding: '8px 12px',
            fontFamily: 'var(--font-sans)', marginTop: 4
          }}>
            Браузерный движок плохо распознаёт технические термины. Рекомендуем API Provider (Groq Whisper — бесплатно).
          </p>
        )}
      </div>

      {/* API Provider form */}
      {voiceEngine === 'api' && (
        <div style={{
          padding: 16, background: 'var(--bg-02)', border: '1px solid var(--line-soft)',
          borderRadius: 'var(--r-lg)', display: 'flex', flexDirection: 'column', gap: 12
        }}>
          <p style={{
            fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 800,
            color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em'
          }}>API-провайдер</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{
                fontFamily: 'var(--font-mono)', fontSize: 8, fontWeight: 700,
                color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em',
                display: 'block', marginBottom: 4
              }}>Название</label>
              <input
                type="text"
                value={localConfig.name}
                onChange={e => setLocalConfig(c => ({ ...c, name: e.target.value }))}
                className="v-input"
                style={{ width: '100%' }}
                placeholder="например, Groq"
              />
            </div>
            <div>
              <label style={{
                fontFamily: 'var(--font-mono)', fontSize: 8, fontWeight: 700,
                color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em',
                display: 'block', marginBottom: 4
              }}>Модель Whisper</label>
              <input
                type="text"
                value={localConfig.model}
                onChange={e => setLocalConfig(c => ({ ...c, model: e.target.value }))}
                className="v-input"
                style={{ width: '100%' }}
                placeholder="whisper-large-v3-turbo"
              />
            </div>
          </div>

          <div>
            <label style={{
              fontFamily: 'var(--font-mono)', fontSize: 8, fontWeight: 700,
              color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em',
              display: 'block', marginBottom: 4
            }}>URL транскрибации аудио</label>
            <input
              type="text"
              value={localConfig.baseUrl}
              onChange={e => setLocalConfig(c => ({ ...c, baseUrl: e.target.value }))}
              className="v-input"
              style={{ width: '100%' }}
              placeholder="https://api.groq.com/openai/v1/audio/transcriptions"
            />
          </div>

          <div>
            <label style={{
              fontFamily: 'var(--font-mono)', fontSize: 8, fontWeight: 700,
              color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em',
              display: 'block', marginBottom: 4
            }}>API-ключ</label>
            <input
              type="password"
              value={localConfig.apiKey}
              onChange={e => setLocalConfig(c => ({ ...c, apiKey: e.target.value }))}
              className="v-input"
              style={{ width: '100%' }}
              placeholder="API-ключ..."
            />
          </div>

          <button
            type="button"
            onClick={handleSaveConfig}
            className="btn btn-teal"
            style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
          >
            Сохранить провайдера
          </button>

          {voiceApiConfig?.baseUrl && (
            <p style={{
              fontSize: 10, color: 'var(--teal)', fontWeight: 700, textAlign: 'center', marginTop: 4
            }}>✓ Сохранено: {voiceApiConfig.name || voiceApiConfig.baseUrl}</p>
          )}
        </div>
      )}

      {/* Transformers.js */}
      {voiceEngine === 'transformers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{
            fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 800,
            color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em'
          }}>Размер модели</p>
          <div style={{ display: 'flex', gap: 8 }}>
            {(Object.keys(MODEL_SIZE_LABELS) as ModelSize[]).map(size => (
              <button
                key={size}
                type="button"
                onClick={() => { setTransformersModelSize(size); setModelReady(isModelLoaded(size)); }}
                className={`btn ${transformersModelSize === size ? 'btn-teal' : 'btn-ghost'}`}
                style={{ padding: '6px 12px', fontSize: 10 }}
              >
                {MODEL_SIZE_LABELS[size]}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {modelReady ? (
              <>
                <span style={{ fontSize: 10, color: 'var(--teal)', fontWeight: 700 }}>✓ Модель загружена</span>
                <button
                  type="button"
                  onClick={() => void handleClearCache()}
                  style={{
                    fontSize: 10, color: 'var(--rust)', textDecoration: 'underline',
                    background: 'none', border: 'none', cursor: 'pointer'
                  }}
                >
                  Очистить кэш
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void handleDownload()}
                disabled={downloadProgress !== null}
                className="btn btn-ghost"
                style={{ padding: '6px 12px', fontSize: 10, opacity: downloadProgress !== null ? 0.5 : 1 }}
              >
                {downloadProgress !== null ? `Загрузка... ${downloadProgress}%` : 'Скачать модель'}
              </button>
            )}
          </div>

          {downloadError && (
            <p style={{
              fontSize: 10, color: 'var(--rust)', background: 'var(--rust-bed)',
              border: '1px solid var(--rust-dim)', borderRadius: 'var(--r-md)', padding: '8px 12px'
            }}>{downloadError}</p>
          )}
        </div>
      )}

      {/* Language */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{
          fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 800,
          color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em'
        }}>Язык</p>
        <div style={{ display: 'flex', gap: 8 }}>
          {(Object.keys(LANGUAGE_LABELS) as VoiceLanguage[]).map(lang => (
            <button
              key={lang}
              type="button"
              onClick={() => setVoiceLanguage(lang)}
              className={`btn ${voiceLanguage === lang ? 'btn-teal' : 'btn-ghost'}`}
              style={{ padding: '6px 12px', fontSize: 10 }}
            >
              {LANGUAGE_LABELS[lang]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
