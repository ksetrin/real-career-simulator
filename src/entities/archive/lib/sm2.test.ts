import { describe, it, expect } from 'vitest';
import { calcSM2, getInitialSM2, LONG_TERM_STREAK } from './sm2';

describe('calcSM2', () => {
  it('first perfect answer → interval 1 day, streak 1', () => {
    const r = getInitialSM2(95);
    expect(r.reviewStreak).toBe(1);
    expect(r.interval).toBe(1);
    expect(r.isLongTermMemory).toBe(false);
  });

  it('second perfect answer → interval 6 days', () => {
    const r = calcSM2(95, { interval: 1, easeFactor: 2.5, reviewStreak: 1 });
    expect(r.interval).toBe(6);
    expect(r.reviewStreak).toBe(2);
  });

  it('third perfect answer → interval grows by ease factor', () => {
    const r = calcSM2(95, { interval: 6, easeFactor: 2.5, reviewStreak: 2 });
    expect(r.interval).toBe(15);
    expect(r.reviewStreak).toBe(3);
  });

  it('wrong answer resets streak and interval', () => {
    const r = calcSM2(50, { interval: 15, easeFactor: 2.5, reviewStreak: 3 });
    expect(r.reviewStreak).toBe(0);
    expect(r.interval).toBe(1);
    expect(r.easeFactor).toBeLessThan(2.5);
  });

  it('ease factor does not drop below MIN (1.3)', () => {
    const r = calcSM2(40, { interval: 1, easeFactor: 1.3, reviewStreak: 0 });
    expect(r.easeFactor).toBeGreaterThanOrEqual(1.3);
  });

  it(`streak ${LONG_TERM_STREAK} marks entry as long-term memory`, () => {
    const state = { interval: 1, easeFactor: 2.5, reviewStreak: LONG_TERM_STREAK - 1 };
    const r = calcSM2(90, state);
    expect(r.isLongTermMemory).toBe(true);
    expect(r.interval).toBe(30);
  });

  it('nextReviewDate is in the future', () => {
    const r = getInitialSM2(80);
    expect(new Date(r.nextReviewDate).getTime()).toBeGreaterThan(Date.now());
  });

  it('acceptable score (75) advances streak', () => {
    const r = getInitialSM2(75);
    expect(r.reviewStreak).toBe(1);
  });
});
