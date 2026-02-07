import type { StateCreator } from 'zustand';
import type { BaseGameState, EconomySlice } from '../../../shared/store/types';
import type { Offer } from '../../../shared/types';
import {
  JUNIOR_UPGRADE_BASE_COST,
  JUNIOR_UPGRADE_COST_MULTIPLIER,
  MAX_FOCUS_CAPACITY,
} from '../../../shared/constants/economy';
import { calcUnclaimedGold } from '../lib/idleCalc';
import { filterRecentFocus, calcCurrentFocus } from '../lib/focusCalc';
import { selectSkillEffects } from '../../skills/model/skillsSlice';

export const selectCurrentFocus = (state: { focusHistory: number[] }): number =>
  calcCurrentFocus(state.focusHistory);

export const selectUnclaimedGold = (state: {
  lastClaimTimestamp: number;
  juniorLevel: number;
  activeOffer: Offer | null;
  unlockedSkills: string[];
}): number => {
  const skillEffects = selectSkillEffects(state.unlockedSkills);
  const offerMult = state.activeOffer?.multipliers.gold || 1.0;
  return calcUnclaimedGold(state.lastClaimTimestamp, state.juniorLevel, offerMult * skillEffects.cryptoBoost);
};

export const PR_TO_CRYPTO_RATE = 4;

export const createEconomySlice: StateCreator<BaseGameState, [], [], EconomySlice> = (set) => ({
  gold: 0,
  crypto: 0,
  focusHistory: [],
  juniorLevel: 1,
  lastClaimTimestamp: Date.now(),
  raidTickets: 0,
  offers: [],
  activeOffer: null,
  prPoints: 0,
  prPointsHistory: [],

  setGold: (val) =>
    set((state: BaseGameState) => ({
      gold: typeof val === 'function' ? val(state.gold) : val,
    })),

  setCrypto: (val) =>
    set((state: BaseGameState) => ({
      crypto: typeof val === 'function' ? val(state.crypto) : val,
    })),

  setRaidTickets: (val) =>
    set((state: BaseGameState) => ({
      raidTickets: typeof val === 'function' ? val(state.raidTickets) : val,
    })),

  addGold: (amount) =>
    set((state: BaseGameState) => ({ gold: state.gold + amount })),

  deductGold: (amount) =>
    set((state: BaseGameState) => ({ gold: Math.max(0, state.gold - amount) })),

  addCrypto: (amount) =>
    set((state: BaseGameState) => ({ crypto: state.crypto + amount })),

  deductCrypto: (amount) =>
    set((state: BaseGameState) => ({ crypto: Math.max(0, state.crypto - amount) })),

  claimIdleGold: () =>
    set((state: BaseGameState) => {
      const skillEffects = selectSkillEffects(state.unlockedSkills);
      const offerMult = state.activeOffer?.multipliers.gold || 1.0;
      const unclaimed = calcUnclaimedGold(state.lastClaimTimestamp, state.juniorLevel, offerMult * skillEffects.cryptoBoost);
      return {
        gold: state.gold + unclaimed,
        lastClaimTimestamp: Date.now(),
      };
    }),

  upgradeJuniors: () =>
    set((state: BaseGameState) => {
      const cost = Math.round(
        JUNIOR_UPGRADE_BASE_COST * Math.pow(JUNIOR_UPGRADE_COST_MULTIPLIER, state.juniorLevel),
      );
      if (state.gold < cost) return {};
      const skillEffects = selectSkillEffects(state.unlockedSkills);
      const offerMult = state.activeOffer?.multipliers.gold || 1.0;
      const unclaimed = calcUnclaimedGold(state.lastClaimTimestamp, state.juniorLevel, offerMult * skillEffects.cryptoBoost);
      return {
        gold: state.gold - cost + unclaimed,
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

  buyFocus: (amount, cost) =>
    set((state: BaseGameState) => {
      if (state.crypto < cost) return {};
      return {
        crypto: state.crypto - cost,
        focusHistory: [...state.focusHistory].sort((a, b) => a - b).slice(amount),
      };
    }),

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

  addPrPoints: (amount, source) =>
    set((state: BaseGameState) => {
      const today = new Date().toISOString().slice(0, 10);
      const newEntry = { date: today, source, amount };
      // Keep up to 90 entries (≈ 3 months of history)
      const history = [...(state.prPointsHistory as { date: string; source: string; amount: number }[]), newEntry].slice(-90);
      return {
        prPoints: (state.prPoints ?? 0) + amount,
        prPointsHistory: history,
      };
    }),

  convertPrToCrypto: (prAmount) =>
    set((state: BaseGameState) => {
      const available = state.prPoints ?? 0;
      const actual = Math.min(prAmount, available);
      if (actual <= 0) return {};
      const cryptoGained = actual * PR_TO_CRYPTO_RATE;
      return {
        prPoints: available - actual,
        crypto: state.crypto + cryptoGained,
      };
    }),
});
export type { EconomySlice };
