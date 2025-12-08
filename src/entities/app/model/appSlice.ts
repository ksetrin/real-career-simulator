import type { StateCreator } from 'zustand';
import type { ViewType } from '../../../shared/types';

export interface AppSlice {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
}

export const createAppSlice: StateCreator<any, [], [], AppSlice> = (set) => ({
  currentView: 'dashboard',
  setCurrentView: (view) => set({ currentView: view }),
});
