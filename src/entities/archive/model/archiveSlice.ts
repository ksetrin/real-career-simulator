import type { StateCreator } from 'zustand';
import type { ArchiveEntry, TelemetryState } from '../../../shared/types';
import type { BaseGameState } from '../../../shared/store/storeState';
import { SCORE_PERFECT_THRESHOLD, TECH_DEBT_FORGIVENESS_COUNT } from '../../../shared/constants/economy';
import { calcEffectiveTokens, calcUpdatedTelemetry } from '../lib/telemetryCalc';

export interface ArchiveSlice {
  archiveLogs: ArchiveEntry[];
  selectedLog: ArchiveEntry | null;
  telemetry: TelemetryState;
  setSelectedLog: (log: ArchiveEntry | null) => void;
  burnArchiveEntry: (id: string) => void;
  refactorArchiveEntry: (id: string) => void;
  forgiveTechDebt: () => void;
  recordTelemetry: (providerId: string | undefined, rawTokens: number | undefined, score: number) => void;
  applyRefactorResult: (logId: string, score: number, userAnswer: string, feedback: string) => void;
}

export const selectTechDebt = (state: { archiveLogs: ArchiveEntry[] }): number => {
  const now = Date.now();
  return state.archiveLogs.filter(log => {
    if (log.type === 'raid') return false;
    const ageMs = now - new Date(log.date).getTime();
    return ageMs > 24 * 60 * 60 * 1000 && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored;
  }).length;
};

const EMPTY_TELEMETRY: TelemetryState = {
  totalEffectiveTokens: 0,
  providerTokens: {},
  milestones: [],
  affinities: [],
};

export const createArchiveSlice: StateCreator<BaseGameState, [], [], ArchiveSlice> = (set, get) => ({
  archiveLogs: [],
  selectedLog: null,
  telemetry: EMPTY_TELEMETRY,

  setSelectedLog: (log) => set({ selectedLog: log }),

  burnArchiveEntry: (id) =>
    set((state: ArchiveSlice) => ({
      archiveLogs: state.archiveLogs.filter(log => log.id !== id),
    })),

  refactorArchiveEntry: (id) =>
    set((state: ArchiveSlice) => ({
      archiveLogs: state.archiveLogs.map(log => log.id === id ? { ...log, refactored: true } : log),
    })),

  forgiveTechDebt: () =>
    set((state: ArchiveSlice) => {
      const toRemove = state.archiveLogs
        .filter(log => log.type !== 'raid' && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, TECH_DEBT_FORGIVENESS_COUNT);
      const removeIds = new Set(toRemove.map(log => log.id));
      return { archiveLogs: state.archiveLogs.filter(log => !removeIds.has(log.id)) };
    }),

  recordTelemetry: (providerId, rawTokens, score) => {
    if (!providerId || rawTokens === undefined) return;
    const fullState = get();
    const providerName: string = fullState.providers.find(p => p.id === providerId)?.name ?? providerId;
    const effectiveTokens = calcEffectiveTokens(rawTokens, score);
    set((state: ArchiveSlice) => ({
      telemetry: calcUpdatedTelemetry(state.telemetry, providerId, providerName, effectiveTokens),
    }));
  },

  applyRefactorResult: (logId, score, userAnswer, feedback) =>
    set((state: ArchiveSlice) => ({
      archiveLogs: state.archiveLogs.map(item =>
        item.id === logId
          ? { ...item, refactored: true, score, details: { ...item.details, userAnswer, feedback } }
          : item,
      ),
    })),
});
