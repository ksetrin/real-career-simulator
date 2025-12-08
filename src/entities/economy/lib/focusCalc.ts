import { MAX_FOCUS_CAPACITY, FOCUS_WINDOW_MS } from '../../../shared/constants/economy';

export const calcCurrentFocus = (focusHistory: number[]): number => {
  const now = Date.now();
  const recent = focusHistory.filter(t => now - t < FOCUS_WINDOW_MS);
  return Math.max(0, MAX_FOCUS_CAPACITY - recent.length);
};

export const filterRecentFocus = (focusHistory: number[]): number[] => {
  const now = Date.now();
  return focusHistory.filter(t => now - t < FOCUS_WINDOW_MS);
};
