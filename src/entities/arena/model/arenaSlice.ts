import type { StateCreator } from 'zustand';
import type { Evaluation } from '../../../shared/types';

export interface ArenaSlice {
  userAnswer: string;
  isAnalyzing: boolean;
  evaluation: Evaluation | null;
  error: string | null;
  showLevelUp: boolean;
  setUserAnswer: (ans: string | ((prev: string) => string)) => void;
  setShowLevelUp: (show: boolean) => void;
}

export const createArenaSlice: StateCreator<any, [], [], ArenaSlice> = (set) => ({
  userAnswer: '',
  isAnalyzing: false,
  evaluation: null,
  error: null,
  showLevelUp: false,
  setUserAnswer: (val) =>
    set((state: ArenaSlice) => ({
      userAnswer: typeof val === 'function' ? val(state.userAnswer) : val,
    })),
  setShowLevelUp: (show) => set({ showLevelUp: show }),
});
