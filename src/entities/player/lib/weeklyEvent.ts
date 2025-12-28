import { GAME_EVENTS } from '../../../shared/constants/events';
import type { GameEvent } from '../../../shared/constants/events';

const getISOWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
};

export const getCurrentEvent = (): GameEvent => {
  const week = getISOWeekNumber(new Date());
  return GAME_EVENTS[week % GAME_EVENTS.length];
};

export const getDaysUntilNextEvent = (): number => {
  const now = new Date();
  const dayOfWeek = now.getUTCDay(); // 0=Sun, 1=Mon...
  // Events rotate weekly on Monday
  const daysUntilMonday = dayOfWeek === 1 ? 7 : (8 - dayOfWeek) % 7;
  return daysUntilMonday;
};
