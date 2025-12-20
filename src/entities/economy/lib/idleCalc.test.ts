import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { calcUnclaimedCrystals, calcElapsedHours } from './idleCalc';

describe('idleCalc math utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should calculate 0 unclaimed crystals when no time has passed', () => {
    const baseTime = Date.now();
    const result = calcUnclaimedCrystals(baseTime, 1);
    expect(result).toBe(0);
  });

  it('should calculate unclaimed crystals correctly for standard values', () => {
    const baseTime = Date.now();
    // 2 hours passed
    vi.setSystemTime(baseTime + 2 * 3600000);
    // rate = 0.5/hour * level 2 = 1.0 crystals/hour. For 2 hours = 2 crystals
    expect(calcUnclaimedCrystals(baseTime, 2)).toBe(2);
  });

  it('should cap unclaimed crystals at 12 hours buffer capacity', () => {
    const baseTime = Date.now();
    // 20 hours passed
    vi.setSystemTime(baseTime + 20 * 3600000);
    // rate = 0.5/hour * level 10 = 5.0 crystals/hour. Capped at 12 hours = 60 crystals
    expect(calcUnclaimedCrystals(baseTime, 10)).toBe(60);
  });

  it('should apply crystalMultiplier to unclaimed crystals', () => {
    const baseTime = Date.now();
    // 2 hours passed
    vi.setSystemTime(baseTime + 2 * 3600000);
    // rate = 0.5/hour * level 2 * 1.5 crystalMultiplier = 1.5 crystals/hour. For 2 hours = 3 crystals
    expect(calcUnclaimedCrystals(baseTime, 2, 1.5)).toBe(3);
  });


  it('should correctly calculate elapsed hours', () => {
    const baseTime = Date.now();
    vi.setSystemTime(baseTime + 6 * 3600000);
    expect(calcElapsedHours(baseTime)).toBe(6);
  });

  it('should cap elapsed hours at 12', () => {
    const baseTime = Date.now();
    vi.setSystemTime(baseTime + 24 * 3600000);
    expect(calcElapsedHours(baseTime)).toBe(12);
  });
});
