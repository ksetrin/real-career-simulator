import type { StateCreator } from 'zustand';
import type { ArchiveEntry, TelemetryState, Offer } from '../../../shared/types';
import type { BaseGameState, ArchiveSlice } from '../../../shared/store/types';
import { SCORE_PERFECT_THRESHOLD, TECH_DEBT_FORGIVENESS_COUNT } from '../../../shared/constants/economy';
import { calcEffectiveTokens, calcUpdatedTelemetry } from '../lib/telemetryCalc';

export const selectTechDebt = (state: { archiveLogs: ArchiveEntry[]; activeOffer?: Offer | null }): number => {
  const now = Date.now();
  const baseTechDebt = state.archiveLogs.filter(log => {
    if (log.type === 'raid') return false;
    const ageMs = now - new Date(log.date).getTime();
    return ageMs > 24 * 60 * 60 * 1000 && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored;
  }).length;
  return baseTechDebt + (state.activeOffer?.techDebtPenalty || 0);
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
    set((state: BaseGameState) => ({
      archiveLogs: state.archiveLogs.filter(log => log.id !== id),
    })),

  refactorArchiveEntry: (id) =>
    set((state: BaseGameState) => ({
      archiveLogs: state.archiveLogs.map(log => log.id === id ? { ...log, refactored: true } : log),
    })),

  forgiveTechDebt: () =>
    set((state: BaseGameState) => {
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
    set((state: BaseGameState) => ({
      telemetry: calcUpdatedTelemetry(state.telemetry, providerId, providerName, effectiveTokens),
    }));
  },

  applyRefactorResult: (logId, score, userAnswer, feedback) =>
    set((state: BaseGameState) => ({
      archiveLogs: state.archiveLogs.map(item =>
        item.id === logId
          ? { ...item, refactored: true, score, details: { ...item.details, userAnswer, feedback } }
          : item,
      ),
    })),
});
export type { ArchiveSlice };
