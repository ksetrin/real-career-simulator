import type { StateCreator } from 'zustand';
import type { BaseGameState } from '../../../shared/store/storeState';
import {
  JUNIOR_UPGRADE_BASE_COST,
  JUNIOR_UPGRADE_COST_MULTIPLIER,
  MAX_FOCUS_CAPACITY,
} from '../../../shared/constants/economy';
import { calcUnclaimedCrystals } from '../lib/idleCalc';
import { filterRecentFocus, calcCurrentFocus } from '../lib/focusCalc';

export interface EconomySlice {
  crystals: number;
  focusHistory: number[];
  juniorLevel: number;
  lastClaimTimestamp: number;
  raidTickets: number;
  offers: string[];
  setCrystals: (val: number | ((prev: number) => number)) => void;
  setRaidTickets: (val: number | ((prev: number) => number)) => void;
  addCrystals: (amount: number) => void;
  deductCrystals: (amount: number) => void;
  claimIdleCrystals: () => void;
  upgradeJuniors: () => void;
  consumeFocus: () => void;
  resetFocus: (count: number) => void;
}

export const selectCurrentFocus = (state: { focusHistory: number[] }): number =>
  calcCurrentFocus(state.focusHistory);

export const selectUnclaimedCrystals = (state: { lastClaimTimestamp: number; juniorLevel: number }): number =>
  calcUnclaimedCrystals(state.lastClaimTimestamp, state.juniorLevel);

export const createEconomySlice: StateCreator<BaseGameState, [], [], EconomySlice> = (set) => ({
  crystals: 0,
  focusHistory: [],
  juniorLevel: 1,
  lastClaimTimestamp: Date.now(),
  raidTickets: 0,
  offers: [],

  setCrystals: (val) =>
    set((state: EconomySlice) => ({
      crystals: typeof val === 'function' ? val(state.crystals) : val,
    })),

  setRaidTickets: (val) =>
    set((state: EconomySlice) => ({
      raidTickets: typeof val === 'function' ? val(state.raidTickets) : val,
    })),

  addCrystals: (amount) =>
    set((state: EconomySlice) => ({ crystals: state.crystals + amount })),

  deductCrystals: (amount) =>
    set((state: EconomySlice) => ({ crystals: Math.max(0, state.crystals - amount) })),

  claimIdleCrystals: () =>
    set((state: EconomySlice) => ({
      crystals: state.crystals + calcUnclaimedCrystals(state.lastClaimTimestamp, state.juniorLevel),
      lastClaimTimestamp: Date.now(),
    })),

  upgradeJuniors: () =>
    set((state: EconomySlice) => {
      const cost = Math.round(
        JUNIOR_UPGRADE_BASE_COST * Math.pow(JUNIOR_UPGRADE_COST_MULTIPLIER, state.juniorLevel),
      );
      if (state.crystals < cost) return {};
      const unclaimed = calcUnclaimedCrystals(state.lastClaimTimestamp, state.juniorLevel);
      return {
        crystals: state.crystals - cost + unclaimed,
        lastClaimTimestamp: Date.now(),
        juniorLevel: state.juniorLevel + 1,
      };
    }),

  consumeFocus: () =>
    set((state: EconomySlice) => ({
      focusHistory: [...filterRecentFocus(state.focusHistory), Date.now()].slice(-MAX_FOCUS_CAPACITY),
    })),

  resetFocus: (count) =>
    set((state: EconomySlice) => ({
      focusHistory: [...state.focusHistory].sort((a, b) => a - b).slice(count),
    })),
});
