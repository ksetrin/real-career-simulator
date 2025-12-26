const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;
const MAX_EASE = 3.0;
export const LONG_TERM_STREAK = 5;
const LONG_TERM_INTERVAL = 30;

export interface SM2State {
  interval: number;
  easeFactor: number;
  reviewStreak: number;
}

export interface SM2Result extends SM2State {
  nextReviewDate: string;
  isLongTermMemory: boolean;
}

const scoreToQuality = (score: number): number => {
  if (score >= 90) return 5;
  if (score >= 75) return 4;
  if (score >= 60) return 3;
  return 1;
};

export const calcSM2 = (score: number, current?: Partial<SM2State>): SM2Result => {
  const quality = scoreToQuality(score);
  const prevInterval = current?.interval ?? 1;
  const prevEase = current?.easeFactor ?? DEFAULT_EASE;
  const prevStreak = current?.reviewStreak ?? 0;

  let nextInterval: number;
  let nextEase: number;
  let nextStreak: number;

  if (quality >= 3) {
    if (prevStreak === 0) {
      nextInterval = 1;
    } else if (prevStreak === 1) {
      nextInterval = 6;
    } else {
      nextInterval = Math.round(prevInterval * prevEase);
    }
    nextStreak = prevStreak + 1;
    nextEase = Math.min(MAX_EASE, Math.max(MIN_EASE,
      prevEase + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    ));
  } else {
    nextInterval = 1;
    nextStreak = 0;
    nextEase = Math.max(MIN_EASE, prevEase - 0.2);
  }

  const isLongTermMemory = nextStreak >= LONG_TERM_STREAK;
  if (isLongTermMemory) nextInterval = LONG_TERM_INTERVAL;

  const nextReviewDate = new Date(
    Date.now() + nextInterval * 24 * 60 * 60 * 1000
  ).toISOString();

  return { interval: nextInterval, easeFactor: nextEase, reviewStreak: nextStreak, nextReviewDate, isLongTermMemory };
};

export const getInitialSM2 = (score: number): SM2Result => calcSM2(score);
