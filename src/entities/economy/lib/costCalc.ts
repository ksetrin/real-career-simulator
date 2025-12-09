import {
  FOCUS_RESET_COST,
  TECH_DEBT_FORGIVENESS_COST,
  JUNIOR_UPGRADE_BASE_COST,
  JUNIOR_UPGRADE_COST_MULTIPLIER,
  INFLATION_BASE_RATE,
} from '../../../shared/constants/economy';

export const calcFocusResetCost = (playerLevel: number): number =>
  Math.round(FOCUS_RESET_COST * Math.pow(INFLATION_BASE_RATE, playerLevel));

export const calcTechDebtForgivenessCost = (playerLevel: number): number =>
  Math.round(TECH_DEBT_FORGIVENESS_COST * Math.pow(INFLATION_BASE_RATE, playerLevel));

export const calcJuniorUpgradeCost = (juniorLevel: number): number =>
  Math.round(JUNIOR_UPGRADE_BASE_COST * Math.pow(JUNIOR_UPGRADE_COST_MULTIPLIER, juniorLevel));
