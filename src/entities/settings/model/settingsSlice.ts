import type { StateCreator } from 'zustand';
import type { LLMProvider } from '../../../shared/types';
import type { BaseGameState, SettingsSlice } from '../../../shared/store/types';

const DEFAULT_PROVIDERS: LLMProvider[] = [{
  id: 'groq',
  name: 'Groq',
  baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
  defaultModel: 'qwen/qwen3-32b',
  requiresKey: true,
}];

export const createSettingsSlice: StateCreator<BaseGameState, [], [], SettingsSlice> = (set) => ({
  providers: DEFAULT_PROVIDERS,
  providerKeys: {},
  activeProviders: ['groq'],
  targetRole: '',
  theme: 'vault',
  pressureModeEnabled: false,
  voiceEngine: 'browser',
  voiceApiConfig: null,
  voiceLanguage: 'auto',
  transformersModelSize: 'tiny',
  transformersModelDownloaded: false,
  soundEnabled: true,
  soundVolume: 50,
  keyboardSoundEnabled: true,
  fontScale: 'normal',
  defaultSessionRounds: 8,
  ttsVoice: '',

  setActiveProviders: (providers) => set({ activeProviders: providers }),

  setProviderKey: (providerId, key) =>
    set((state: BaseGameState) => ({
      providerKeys: { ...state.providerKeys, [providerId]: key },
    })),

  addProvider: (provider) =>
    set((state: BaseGameState) => ({
      providers: [...state.providers, { ...provider, id: crypto.randomUUID() }],
    })),

  updateProvider: (id, updatedFields) =>
    set((state: BaseGameState) => ({
      providers: state.providers.map(p => p.id === id ? { ...p, ...updatedFields } : p),
    })),

  deleteProvider: (id) =>
    set((state: BaseGameState) => ({
      providers: state.providers.filter(p => p.id !== id),
      activeProviders: state.activeProviders.filter(pId => pId !== id),
    })),

  setTargetRole: (role) => set({ targetRole: role }),
  setTheme: (t) => set({ theme: t }),
  setPressureModeEnabled: (v) => set({ pressureModeEnabled: v }),
  setVoiceEngine: (engine) => set({ voiceEngine: engine }),
  setVoiceApiConfig: (config) => set({ voiceApiConfig: config }),
  setVoiceLanguage: (lang) => set({ voiceLanguage: lang }),
  setTransformersModelSize: (size) => set({ transformersModelSize: size }),
  setTransformersModelDownloaded: (downloaded) => set({ transformersModelDownloaded: downloaded }),
  setSoundEnabled: (v) => set({ soundEnabled: v }),
  setSoundVolume: (v) => set({ soundVolume: v }),
  setKeyboardSoundEnabled: (v) => set({ keyboardSoundEnabled: v }),
  setFontScale: (scale) => set({ fontScale: scale }),
  setDefaultSessionRounds: (v) => set({ defaultSessionRounds: v }),
  setTtsVoice: (v) => set({ ttsVoice: v }),
});
export type { SettingsSlice };
