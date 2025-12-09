import type { StateCreator } from 'zustand';

export interface ArenaSlice {
  userAnswer: string;
  showLevelUp: boolean;
  setUserAnswer: (ans: string | ((prev: string) => string)) => void;
  setShowLevelUp: (show: boolean) => void;
}

export const createArenaSlice: StateCreator<any, [], [], ArenaSlice> = (set) => ({
  userAnswer: '',
  showLevelUp: false,
  setUserAnswer: (val) =>
    set((state: ArenaSlice) => ({
      userAnswer: typeof val === 'function' ? val(state.userAnswer) : val,
    })),
  setShowLevelUp: (show) => set({ showLevelUp: show }),
});
