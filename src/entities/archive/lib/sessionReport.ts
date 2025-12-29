import type { ArchiveEntry } from '../../../shared/types';
import { SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD } from '../../../shared/constants/economy';

export interface SessionReport {
  date: string;
  totalAnswered: number;
  avgScore: number;
  perfectCount: number;
  passCount: number;
  failCount: number;
  topCategory: string | null;
  categoriesPracticed: string[];
  improvement: number | null; // delta vs yesterday's avg
}

const getTodayStr = () => new Date().toISOString().split('T')[0];
const getYesterdayStr = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

const avgScoreFor = (logs: ArchiveEntry[]): number | null => {
  if (logs.length === 0) return null;
  return Math.round(logs.reduce((s, l) => s + l.score, 0) / logs.length);
};

export const computeSessionReport = (archiveLogs: ArchiveEntry[]): SessionReport => {
  const today = getTodayStr();
  const yesterday = getYesterdayStr();

  const todayLogs = archiveLogs.filter(l => l.type !== 'raid' && l.date.startsWith(today));
  const yesterdayLogs = archiveLogs.filter(l => l.type !== 'raid' && l.date.startsWith(yesterday));

  const todayAvg = avgScoreFor(todayLogs);
  const yesterdayAvg = avgScoreFor(yesterdayLogs);
  const improvement = todayAvg !== null && yesterdayAvg !== null ? todayAvg - yesterdayAvg : null;

  const categoryCount: Record<string, number> = {};
  todayLogs.forEach(l => {
    if (l.category) categoryCount[l.category] = (categoryCount[l.category] ?? 0) + 1;
  });
  const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return {
    date: today,
    totalAnswered: todayLogs.length,
    avgScore: todayAvg ?? 0,
    perfectCount: todayLogs.filter(l => l.score >= SCORE_PERFECT_THRESHOLD).length,
    passCount: todayLogs.filter(l => l.score >= SCORE_ACCEPTABLE_THRESHOLD && l.score < SCORE_PERFECT_THRESHOLD).length,
    failCount: todayLogs.filter(l => l.score < SCORE_ACCEPTABLE_THRESHOLD).length,
    topCategory,
    categoriesPracticed: Object.keys(categoryCount),
    improvement,
  };
};
