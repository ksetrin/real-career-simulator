import type { StateCreator } from 'zustand';
import type { BaseGameState, AppSlice } from '../../../shared/store/types';

export const createAppSlice: StateCreator<BaseGameState, [], [], AppSlice> = (set) => ({
  currentView: 'dashboard',
  pendingLabCategory: null,
  setCurrentView: (view) => set({ currentView: view }),
  setPendingLabCategory: (cat) => set({ pendingLabCategory: cat }),
});
export type { AppSlice };
