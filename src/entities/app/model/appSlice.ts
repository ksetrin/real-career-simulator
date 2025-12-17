import type { StateCreator } from 'zustand';
import type { BaseGameState, AppSlice } from '../../../shared/store/types';

export const createAppSlice: StateCreator<BaseGameState, [], [], AppSlice> = (set) => ({
  currentView: 'dashboard',
  setCurrentView: (view) => set({ currentView: view }),
});
export type { AppSlice };
