import type { StateCreator } from 'zustand';
import type { ViewType } from '../../../shared/types';
import type { BaseGameState } from '../../../shared/store/storeState';

export interface AppSlice {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
}

export const createAppSlice: StateCreator<BaseGameState, [], [], AppSlice> = (set) => ({
  currentView: 'dashboard',
  setCurrentView: (view) => set({ currentView: view }),
});
