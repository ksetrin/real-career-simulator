import type { Question } from '../../../shared/types';

const BONUS_HOUR_THRESHOLD = 2;

const hashDate = (dateStr: string, total: number): number => {
  let hash = 0;
  for (const char of dateStr) {
    hash = ((hash * 31) + char.charCodeAt(0)) | 0;
  }
  return Math.abs(hash) % total;
};

export const getTodayDateStr = (): string =>
  new Date().toISOString().split('T')[0];

export const getQuestionOfTheDay = (dateStr: string, questions: Question[]): Question | null => {
  if (questions.length === 0) return null;
  return questions[hashDate(dateStr, questions.length)];
};

export const isWithinBonusWindow = (): boolean =>
  new Date().getHours() < BONUS_HOUR_THRESHOLD;
