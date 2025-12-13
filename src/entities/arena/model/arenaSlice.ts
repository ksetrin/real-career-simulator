import type { StateCreator } from 'zustand';

export interface ArenaSlice {
  userAnswer: string;
  showLevelUp: boolean;
  mentorExplanation: string | null;
  setUserAnswer: (ans: string | ((prev: string) => string)) => void;
  setShowLevelUp: (show: boolean) => void;
  setMentorExplanation: (expl: string | null) => void;
}

export const createArenaSlice: StateCreator<any, [], [], ArenaSlice> = (set) => ({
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
