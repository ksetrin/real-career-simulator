import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { loadTransformersModel, isModelLoaded, clearTransformersCache } from '../lib/transformersWhisper';
import type { ModelSize } from '../lib/transformersWhisper';
import type { VoiceApiConfig } from '../../../shared/types';

type VoiceEngine = 'browser' | 'api' | 'transformers';
type VoiceLanguage = 'auto' | 'ru' | 'en';

const ENGINE_LABELS: Record<VoiceEngine, string> = {
  browser: 'Browser',
  api: 'API Provider',
  transformers: 'Transformers.js (local)',
};

const LANGUAGE_LABELS: Record<VoiceLanguage, string> = {
  auto: 'Auto',
  ru: 'Русский',
  en: 'English',
};

const MODEL_SIZE_LABELS: Record<ModelSize, string> = {
  tiny: 'Tiny ~180MB',
  small: 'Small ~1GB',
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
    <div className="space-y-5">
      <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">Voice Recognition</h3>

      {/* Engine */}
      <div className="space-y-1.5">
        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Engine</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(ENGINE_LABELS) as VoiceEngine[]).map(engine => (
            <button
              key={engine}
              type="button"
              onClick={() => setVoiceEngine(engine)}
              className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg border transition-all cursor-pointer ${
                voiceEngine === engine
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {ENGINE_LABELS[engine]}
            </button>
          ))}
        </div>
        {voiceEngine === 'browser' && (
          <p className="text-[10px] text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Браузерный движок плохо распознаёт технические термины. Рекомендуем API Provider (Groq Whisper — бесплатно).
          </p>
        )}
      </div>

      {/* API Provider form */}
      {voiceEngine === 'api' && (
        <div className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">API Provider</p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Name</label>
              <input
                type="text"
                value={localConfig.name}
                onChange={e => setLocalConfig(c => ({ ...c, name: e.target.value }))}
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-[11px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                placeholder="e.g. Groq"
              />
            </div>
            <div>
              <label className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Whisper Model</label>
              <input
                type="text"
                value={localConfig.model}
                onChange={e => setLocalConfig(c => ({ ...c, model: e.target.value }))}
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-[11px] font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                placeholder="whisper-large-v3-turbo"
              />
            </div>
          </div>

          <div>
            <label className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Audio Transcription URL</label>
            <input
              type="text"
              value={localConfig.baseUrl}
              onChange={e => setLocalConfig(c => ({ ...c, baseUrl: e.target.value }))}
              className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-[11px] font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
              placeholder="https://api.groq.com/openai/v1/audio/transcriptions"
            />
          </div>

          <div>
            <label className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block mb-1">API Key</label>
            <input
              type="password"
              value={localConfig.apiKey}
              onChange={e => setLocalConfig(c => ({ ...c, apiKey: e.target.value }))}
              className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-[11px] font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
              placeholder="API key..."
            />
          </div>

          <button
            type="button"
            onClick={handleSaveConfig}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] uppercase tracking-widest rounded-xl transition-all cursor-pointer"
          >
            Save Provider
          </button>

          {voiceApiConfig?.baseUrl && (
            <p className="text-[10px] text-emerald-600 font-bold text-center">✓ Saved: {voiceApiConfig.name || voiceApiConfig.baseUrl}</p>
          )}
        </div>
      )}

      {/* Transformers.js */}
      {voiceEngine === 'transformers' && (
        <div className="space-y-2">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Model Size</p>
          <div className="flex gap-2">
            {(Object.keys(MODEL_SIZE_LABELS) as ModelSize[]).map(size => (
              <button
                key={size}
                type="button"
                onClick={() => { setTransformersModelSize(size); setModelReady(isModelLoaded(size)); }}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg border transition-all cursor-pointer ${
                  transformersModelSize === size
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {MODEL_SIZE_LABELS[size]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {modelReady ? (
              <>
                <span className="text-[10px] text-emerald-600 font-bold">✓ Model loaded</span>
                <button
                  type="button"
                  onClick={() => void handleClearCache()}
                  className="text-[10px] text-rose-500 underline cursor-pointer"
                >
                  Clear cache
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void handleDownload()}
                disabled={downloadProgress !== null}
                className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 cursor-pointer disabled:opacity-50"
              >
                {downloadProgress !== null ? `Downloading... ${downloadProgress}%` : 'Download model'}
              </button>
            )}
          </div>

          {downloadError && (
            <p className="text-[10px] text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{downloadError}</p>
          )}
        </div>
      )}

      {/* Language */}
      <div className="space-y-1.5">
        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Language</p>
        <div className="flex gap-2">
          {(Object.keys(LANGUAGE_LABELS) as VoiceLanguage[]).map(lang => (
            <button
              key={lang}
              type="button"
              onClick={() => setVoiceLanguage(lang)}
              className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg border transition-all cursor-pointer ${
                voiceLanguage === lang
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {LANGUAGE_LABELS[lang]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
