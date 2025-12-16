import type { StateCreator } from 'zustand';
import type { LLMProvider } from '../../../shared/types';
import type { BaseGameState } from '../../../shared/store/storeState';

export interface SettingsSlice {
  providers: LLMProvider[];
  providerKeys: Record<string, string>;
  activeProviders: string[];
  setActiveProviders: (providers: string[]) => void;
  setProviderKey: (providerId: string, key: string) => void;
  addProvider: (provider: LLMProvider) => void;
  updateProvider: (id: string, updatedFields: Partial<LLMProvider>) => void;
  deleteProvider: (id: string) => void;
}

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

  setActiveProviders: (providers) => set({ activeProviders: providers }),

  setProviderKey: (providerId, key) =>
    set((state: SettingsSlice) => ({
      providerKeys: { ...state.providerKeys, [providerId]: key },
    })),

  addProvider: (provider) =>
    set((state: SettingsSlice) => ({
      providers: [...state.providers, { ...provider, id: crypto.randomUUID() }],
    })),

  updateProvider: (id, updatedFields) =>
    set((state: SettingsSlice) => ({
      providers: state.providers.map(p => p.id === id ? { ...p, ...updatedFields } : p),
    })),

  deleteProvider: (id) =>
    set((state: SettingsSlice) => ({
      providers: state.providers.filter(p => p.id !== id),
      activeProviders: state.activeProviders.filter(pId => pId !== id),
    })),
});
