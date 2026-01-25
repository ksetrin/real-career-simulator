import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { calcUnclaimedGold, calcElapsedHours } from './idleCalc';

describe('idleCalc math utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should calculate 0 unclaimed gold when no time has passed', () => {
    const baseTime = Date.now();
    const result = calcUnclaimedGold(baseTime, 1);
    expect(result).toBe(0);
  });

  it('should calculate unclaimed gold correctly for standard values', () => {
    const baseTime = Date.now();
    // 2 hours passed
    vi.setSystemTime(baseTime + 2 * 3600000);
    // rate = 2.0/hour * level 2 = 4.0 gold/hour. For 2 hours = 8 gold
    expect(calcUnclaimedGold(baseTime, 2)).toBe(8);
  });

  it('should cap unclaimed gold at 12 hours buffer capacity', () => {
    const baseTime = Date.now();
    // 20 hours passed
    vi.setSystemTime(baseTime + 20 * 3600000);
    // rate = 2.0/hour * level 10 = 20.0 gold/hour. Capped at 12 hours = 240 gold
    expect(calcUnclaimedGold(baseTime, 10)).toBe(240);
  });

  it('should apply goldMultiplier to unclaimed gold', () => {
    const baseTime = Date.now();
    // 2 hours passed
    vi.setSystemTime(baseTime + 2 * 3600000);
    // rate = 2.0/hour * level 2 * 1.5 goldMultiplier = 6.0 gold/hour. For 2 hours = 12 gold
    expect(calcUnclaimedGold(baseTime, 2, 1.5)).toBe(12);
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
