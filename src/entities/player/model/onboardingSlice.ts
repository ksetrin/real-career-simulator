import type { StateCreator } from 'zustand';
import type { GameState, OnboardingSlice } from '../../../shared/store/types';

export const createOnboardingSlice: StateCreator<GameState, [], [], OnboardingSlice> = (set) => ({
  onboardingStep: 'faction-select',
  setOnboardingStep: (step) => set({ onboardingStep: step }),
});
