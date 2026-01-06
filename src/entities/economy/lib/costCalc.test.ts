import { describe, it, expect } from 'vitest';
import {
  calcFocusResetCost,
  calcTechDebtForgivenessCost,
  calcJuniorUpgradeCost,
} from './costCalc';

describe('costCalc math utilities', () => {
  describe('calcFocusResetCost', () => {
    it('should return base cost at level 0', () => {
      expect(calcFocusResetCost(0)).toBe(15);
    });

    it('should scale cost exponentially with inflation', () => {
      // 15 * (1.15 ^ 1) = 17.25 => rounded to 17
      expect(calcFocusResetCost(1)).toBe(17);
      // 15 * (1.15 ^ 5) = 30.17 => rounded to 30
      expect(calcFocusResetCost(5)).toBe(30);
    });
  });

  describe('calcTechDebtForgivenessCost', () => {
    it('should return base cost at level 0', () => {
      expect(calcTechDebtForgivenessCost(0)).toBe(500);
    });

    it('should scale cost exponentially with inflation', () => {
      // 500 * (1.15 ^ 3) = 760.43 => rounded to 760
      expect(calcTechDebtForgivenessCost(3)).toBe(760);
    });
  });

  describe('calcJuniorUpgradeCost', () => {
    it('should return base upgrade cost at level 0', () => {
      expect(calcJuniorUpgradeCost(0)).toBe(100);
    });

    it('should scale exponentially with junior cost multiplier', () => {
      // 100 * (1.5 ^ 1) = 150
      expect(calcJuniorUpgradeCost(1)).toBe(150);
      // 100 * (1.5 ^ 4) = 506.25 => rounded to 506
      expect(calcJuniorUpgradeCost(4)).toBe(506);
    });
  });
});
