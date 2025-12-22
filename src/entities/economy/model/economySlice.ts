import type { StateCreator } from 'zustand';
import type { BaseGameState, EconomySlice } from '../../../shared/store/types';
import type { Offer } from '../../../shared/types';
import {
  JUNIOR_UPGRADE_BASE_COST,
  JUNIOR_UPGRADE_COST_MULTIPLIER,
  MAX_FOCUS_CAPACITY,
} from '../../../shared/constants/economy';
import { calcUnclaimedCrystals } from '../lib/idleCalc';
import { filterRecentFocus, calcCurrentFocus } from '../lib/focusCalc';
import { selectSkillEffects } from '../../skills/model/skillsSlice';

export const selectCurrentFocus = (state: { focusHistory: number[] }): number =>
  calcCurrentFocus(state.focusHistory);

export const selectUnclaimedCrystals = (state: {
  lastClaimTimestamp: number;
  juniorLevel: number;
  activeOffer: Offer | null;
  unlockedSkills: string[];
}): number => {
  const skillEffects = selectSkillEffects(state.unlockedSkills);
  const offerMult = state.activeOffer?.multipliers.crystals || 1.0;
  return calcUnclaimedCrystals(state.lastClaimTimestamp, state.juniorLevel, offerMult * skillEffects.crystalBoost);
};

export const createEconomySlice: StateCreator<BaseGameState, [], [], EconomySlice> = (set) => ({
  crystals: 0,
  focusHistory: [],
  juniorLevel: 1,
  lastClaimTimestamp: Date.now(),
  raidTickets: 0,
  offers: [],
  activeOffer: null,

  setCrystals: (val) =>
    set((state: BaseGameState) => ({
      crystals: typeof val === 'function' ? val(state.crystals) : val,
    })),

  setRaidTickets: (val) =>
    set((state: BaseGameState) => ({
      raidTickets: typeof val === 'function' ? val(state.raidTickets) : val,
    })),

  addCrystals: (amount) =>
    set((state: BaseGameState) => ({ crystals: state.crystals + amount })),

  deductCrystals: (amount) =>
    set((state: BaseGameState) => ({ crystals: Math.max(0, state.crystals - amount) })),

  claimIdleCrystals: () =>
    set((state: BaseGameState) => {
      const skillEffects = selectSkillEffects(state.unlockedSkills);
      const offerMult = state.activeOffer?.multipliers.crystals || 1.0;
      const unclaimed = calcUnclaimedCrystals(state.lastClaimTimestamp, state.juniorLevel, offerMult * skillEffects.crystalBoost);
      return {
        crystals: state.crystals + unclaimed,
        lastClaimTimestamp: Date.now(),
      };
    }),

  upgradeJuniors: () =>
    set((state: BaseGameState) => {
      const cost = Math.round(
        JUNIOR_UPGRADE_BASE_COST * Math.pow(JUNIOR_UPGRADE_COST_MULTIPLIER, state.juniorLevel),
      );
      if (state.crystals < cost) return {};
      const skillEffects = selectSkillEffects(state.unlockedSkills);
      const offerMult = state.activeOffer?.multipliers.crystals || 1.0;
      const unclaimed = calcUnclaimedCrystals(state.lastClaimTimestamp, state.juniorLevel, offerMult * skillEffects.crystalBoost);
      return {
        crystals: state.crystals - cost + unclaimed,
        lastClaimTimestamp: Date.now(),
        juniorLevel: state.juniorLevel + 1,
      };
    }),

  consumeFocus: () =>
    set((state: BaseGameState) => ({
      focusHistory: [...filterRecentFocus(state.focusHistory), Date.now()].slice(-MAX_FOCUS_CAPACITY),
    })),

  resetFocus: (count) =>
    set((state: BaseGameState) => ({
      focusHistory: [...state.focusHistory].sort((a, b) => a - b).slice(count),
    })),

  equipOffer: (offerId) =>
    set((state: BaseGameState) => {
      const found = state.offers.find(o => o.id === offerId);
      return { activeOffer: found || null };
    }),

  addOffer: (offer) =>
    set((state: BaseGameState) => ({
      offers: [...state.offers, offer],
    })),

  removeOffer: (offerId) =>
    set((state: BaseGameState) => {
      const filteredOffers = state.offers.filter(o => o.id !== offerId);
      const isCurrentlyEquipped = state.activeOffer?.id === offerId;
      return {
        offers: filteredOffers,
        activeOffer: isCurrentlyEquipped ? null : state.activeOffer,
      };
    }),
});
export type { EconomySlice };

