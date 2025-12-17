import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { calcCurrentFocus, filterRecentFocus } from './focusCalc';
import { MAX_FOCUS_CAPACITY } from '../../../shared/constants/economy';

describe('focusCalc utilities', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return max capacity if focus history is empty', () => {
    expect(calcCurrentFocus([])).toBe(MAX_FOCUS_CAPACITY);
  });

  it('should deduct recent items within the focus window', () => {
    const now = Date.now();
    // 3 events within the last 4 hours
    const history = [
      now - 10 * 60 * 1000, // 10 mins ago
      now - 1 * 3600000,    // 1 hour ago
      now - 3 * 3600000,    // 3 hours ago
    ];

    expect(calcCurrentFocus(history)).toBe(MAX_FOCUS_CAPACITY - 3);
    expect(filterRecentFocus(history)).toHaveLength(3);
  });

  it('should ignore events older than the focus window', () => {
    const now = Date.now();
    // 2 events within, 2 events outside the 4-hour window
    const history = [
      now - 1 * 3600000,    // 1 hour ago (within)
      now - 3 * 3600000,    // 3 hours ago (within)
      now - 5 * 3600000,    // 5 hours ago (outside)
      now - 10 * 3600000,   // 10 hours ago (outside)
    ];

    expect(calcCurrentFocus(history)).toBe(MAX_FOCUS_CAPACITY - 2);
    
    const filtered = filterRecentFocus(history);
    expect(filtered).toHaveLength(2);
    expect(filtered).toContain(now - 1 * 3600000);
    expect(filtered).toContain(now - 3 * 3600000);
  });

  it('should cap current focus at 0 if events exceed capacity', () => {
    const now = Date.now();
    // Create 50 events within the window (capacity is 40)
    const history = Array(50).fill(now - 1000);

    expect(calcCurrentFocus(history)).toBe(0);
  });
});
