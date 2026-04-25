import type { StateCreator } from 'zustand';
import type { ArchiveEntry, TelemetryState, Offer } from '../../../shared/types';
import type { BaseGameState, ArchiveSlice } from '../../../shared/store/types';
import { SCORE_PERFECT_THRESHOLD, TECH_DEBT_FORGIVENESS_COUNT } from '../../../shared/constants/economy';
import { calcEffectiveTokens, calcUpdatedTelemetry } from '../lib/telemetryCalc';
import { selectSkillEffects } from '../../skills/model/skillsSlice';
import { calcSM2 } from '../lib/sm2';

export const selectTechDebt = (state: {
  archiveLogs: ArchiveEntry[];
  activeOffer?: Offer | null;
  unlockedSkills?: string[];
}): number => {
  const now = Date.now();
  const baseTechDebt = state.archiveLogs.filter(log => {
    if (log.type === 'raid' || log.type === 'concept' || log.type === 'daily' || log.type === 'training' || log.type === 'salary-negotiation' || log.type === 'mock-interview' || log.type === 'mentor') return false;
    const ageMs = now - new Date(log.date).getTime();
    return ageMs > 24 * 60 * 60 * 1000 && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored;
  }).length;

  let reduction = 0;
  if (state.unlockedSkills) {
    const effects = selectSkillEffects(state.unlockedSkills);
    reduction = effects.techDebtReduction;
  }

  const finalTechDebt = baseTechDebt + (state.activeOffer?.techDebtPenalty || 0) - reduction;
  return Math.max(0, finalTechDebt);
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

  addArchiveEntry: (entry) =>
    set((state: BaseGameState) => {
      // Strip only long mentor explanations (1k-5k chars) to keep localStorage lean.
      // Keep feedback (200-600 chars) — users need it to see where they went wrong.
      const cleanEntry = {
        ...entry,
        details: {
          ...entry.details,
          mentorExplanation: undefined,
        }
      };
      return {
        archiveLogs: [...state.archiveLogs, cleanEntry],
      };
    }),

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
        .filter(log => log.type !== 'raid' && log.type !== 'daily' && log.type !== 'training' && log.type !== 'salary-negotiation' && log.type !== 'mock-interview' && log.type !== 'mentor' && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored)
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

  applyRefactorResult: (logId, score, userAnswer) =>
    set((state: BaseGameState) => ({
      archiveLogs: state.archiveLogs.map(item =>
        item.id === logId
          ? { ...item, refactored: true, score, details: { ...item.details, userAnswer, feedback: undefined } }
          : item,
      ),
    })),

  scheduleReview: (logId, score) =>
    set((state: BaseGameState) => ({
      archiveLogs: state.archiveLogs.map(log => {
        if (log.id !== logId) return log;
        const sm2 = calcSM2(score, {
          interval: log.reviewInterval,
          easeFactor: log.reviewEaseFactor,
          reviewStreak: log.reviewStreak,
        });
        return {
          ...log,
          nextReviewDate: sm2.nextReviewDate,
          reviewInterval: sm2.interval,
          reviewEaseFactor: sm2.easeFactor,
          reviewStreak: sm2.reviewStreak,
        };
      }),
    })),

  setMentorExplanationForArchive: (logId, explanation) =>
    set((state: BaseGameState) => ({
      archiveLogs: state.archiveLogs.map(log =>
        log.id === logId
          ? { ...log, details: { ...log.details, mentorExplanation: explanation } }
          : log
      ),
      selectedLog: state.selectedLog?.id === logId
        ? { ...state.selectedLog, details: { ...state.selectedLog.details, mentorExplanation: explanation } }
        : state.selectedLog
    })),

  redrill: (logId: string) =>
    set((state: BaseGameState) => {
      const future30d = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
      const updated = state.archiveLogs.map(log =>
        log.id === logId
          ? { ...log, nextReviewDate: future30d, reviewInterval: 30 }
          : log
      );
      return {
        archiveLogs: updated,
        selectedLog: state.selectedLog?.id === logId
          ? { ...state.selectedLog, nextReviewDate: future30d, reviewInterval: 30 }
          : state.selectedLog,
      };
    }),

  permanentlyMaster: (logId: string) =>
    set((state: BaseGameState) => {
      const updated = state.archiveLogs.map(log =>
        log.id === logId ? { ...log, permanentlyMastered: true } : log
      );
      return {
        archiveLogs: updated,
        selectedLog: state.selectedLog?.id === logId
          ? { ...state.selectedLog, permanentlyMastered: true }
          : state.selectedLog,
      };
    }),
});

export const selectReviewsDueToday = (archiveLogs: ArchiveEntry[]): ArchiveEntry[] => {
  const now = new Date();
  return archiveLogs.filter(
    log => log.type !== 'raid' && log.nextReviewDate && new Date(log.nextReviewDate) <= now,
  );
};

export type { ArchiveSlice };
