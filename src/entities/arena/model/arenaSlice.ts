import type { StateCreator } from 'zustand';
import type { BaseGameState } from '../../../shared/store/storeState';

export interface ArenaSlice {
  userAnswer: string;
  showLevelUp: boolean;
  mentorExplanation: string | null;
  setUserAnswer: (ans: string | ((prev: string) => string)) => void;
  setShowLevelUp: (show: boolean) => void;
  setMentorExplanation: (expl: string | null) => void;
}

export const createArenaSlice: StateCreator<BaseGameState, [], [], ArenaSlice> = (set) => ({
  userAnswer: '',
  showLevelUp: false,
  mentorExplanation: null,
  setUserAnswer: (val) =>
    set((state: ArenaSlice) => ({
      userAnswer: typeof val === 'function' ? val(state.userAnswer) : val,
    })),
  setShowLevelUp: (show) => set({ showLevelUp: show }),
  setMentorExplanation: (expl) => set({ mentorExplanation: expl }),
});
