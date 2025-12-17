import type { StateCreator } from 'zustand';
import type { BaseGameState, ArenaSlice } from '../../../shared/store/types';

export const createArenaSlice: StateCreator<BaseGameState, [], [], ArenaSlice> = (set) => ({
  userAnswer: '',
  showLevelUp: false,
  mentorExplanation: null,
  setUserAnswer: (val) =>
    set((state: BaseGameState) => ({
      userAnswer: typeof val === 'function' ? val(state.userAnswer) : val,
    })),
  setShowLevelUp: (show) => set({ showLevelUp: show }),
  setMentorExplanation: (expl) => set({ mentorExplanation: expl }),
});
export type { ArenaSlice };
