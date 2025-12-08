import type { StateCreator } from 'zustand';
import type { ArchiveEntry, TelemetryState, Evaluation } from '../../../shared/types';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import {
  SCORE_PERFECT_THRESHOLD,
  TECH_DEBT_FORGIVENESS_COUNT,
  REFACTOR_CRYSTAL_REWARD,
} from '../../../shared/constants/economy';
import { calcEffectiveTokens, calcUpdatedTelemetry } from '../lib/telemetryCalc';

export interface ArchiveSlice {
  archiveLogs: ArchiveEntry[];
  selectedLog: ArchiveEntry | null;
  telemetry: TelemetryState;
  refactorEvaluation: Evaluation | null;
  isRefactoringAnalyzing: boolean;
  refactorError: string | null;
  setSelectedLog: (log: ArchiveEntry | null) => void;
  setRefactorEvaluation: (evalObj: Evaluation | null) => void;
  burnArchiveEntry: (id: string) => void;
  refactorArchiveEntry: (id: string) => void;
  forgiveTechDebt: () => void;
  recordTelemetry: (providerId: string | undefined, rawTokens: number | undefined, score: number) => void;
  refactorEvaluate: (logId: string, newAnswer: string) => Promise<void>;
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

export const createArchiveSlice: StateCreator<any, [], [], ArchiveSlice> = (set, get) => ({
  archiveLogs: [],
  selectedLog: null,
  telemetry: EMPTY_TELEMETRY,
  refactorEvaluation: null,
  isRefactoringAnalyzing: false,
  refactorError: null,

  setSelectedLog: (log) => set({ selectedLog: log }),

  setRefactorEvaluation: (evalObj) => set({ refactorEvaluation: evalObj }),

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
    const fullState = get() as any;
    const providerName: string =
      (fullState.providers as Array<{ id: string; name: string }>)?.find(p => p.id === providerId)?.name ?? providerId;
    const effectiveTokens = calcEffectiveTokens(rawTokens, score);
    set((state: ArchiveSlice) => ({
      telemetry: calcUpdatedTelemetry(state.telemetry, providerId, providerName, effectiveTokens),
    }));
  },

  refactorEvaluate: async (logId, newAnswer) => {
    const fullState = get() as any;
    const log = (fullState.archiveLogs as ArchiveEntry[]).find(l => l.id === logId);
    if (!log || !log.details.question || !log.details.answer) return;

    set({ isRefactoringAnalyzing: true, refactorError: null, refactorEvaluation: null });

    try {
      const result = await evaluateWithOracle(
        log.details.question,
        log.details.answer,
        newAnswer,
        fullState.activeProviders,
        fullState.providerKeys,
        fullState.providers,
      );

      set({ refactorEvaluation: result });
      fullState.recordTelemetry(result.providerId, result.tokens, result.score);

      if (result.score >= SCORE_PERFECT_THRESHOLD) {
        set((s: ArchiveSlice & { crystals: number }) => ({
          archiveLogs: s.archiveLogs.map(item =>
            item.id === logId
              ? {
                  ...item,
                  refactored: true,
                  score: result.score,
                  details: { ...item.details, userAnswer: newAnswer, feedback: result.feedback },
                }
              : item,
          ),
          crystals: s.crystals + REFACTOR_CRYSTAL_REWARD,
        }));
      }
    } catch {
      set({ refactorError: 'All Oracle connections failed. Configure a provider in Settings.' });
    } finally {
      set({ isRefactoringAnalyzing: false });
    }
  },
});
