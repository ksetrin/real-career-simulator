import type { StateCreator } from 'zustand';
import type { Question, Evaluation, RaidState, ArchiveEntry } from '../../../shared/types';
import { COMPANIES } from '../../../shared/constants';
import { evaluateRaidWithOracle } from '../../../shared/api/oracle';
import questionsData from '../../../data/questions';

const allQuestions = questionsData as Question[];

export interface RaidSlice {
  raidState: RaidState;
  raidQuestions: Question[];
  raidAnswers: string[];
  raidCurrentIdx: number;
  raidResult: Evaluation | null;
  raidUserAnswer: string;
  targetCompanyId: string | null;
  setRaidState: (state: RaidState) => void;
  setRaidUserAnswer: (ans: string | ((prev: string) => string)) => void;
  startRaid: () => void;
  startCompanyRaid: (companyId: string) => void;
  submitRaidQuestion: () => Promise<void>;
}

export const createRaidSlice: StateCreator<any, [], [], RaidSlice> = (set, get) => ({
  raidState: 'inactive',
  raidQuestions: [],
  raidAnswers: [],
  raidCurrentIdx: 0,
  raidResult: null,
  raidUserAnswer: '',
  targetCompanyId: null,

  setRaidState: (state) => set({ raidState: state }),

  setRaidUserAnswer: (val) =>
    set((state: RaidSlice) => ({
      raidUserAnswer: typeof val === 'function' ? val(state.raidUserAnswer) : val,
    })),

  startRaid: () =>
    set((state: any) => {
      if (state.raidTickets <= 0) return {};
      const hardQs = allQuestions
        .filter(q => q.minLevel >= 2)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      return {
        raidQuestions: hardQs,
        raidAnswers: [],
        raidCurrentIdx: 0,
        raidUserAnswer: '',
        targetCompanyId: null,
        raidState: 'active',
        raidTickets: state.raidTickets - 1,
      };
    }),

  startCompanyRaid: (companyId) =>
    set((state: any) => {
      const company = COMPANIES.find(c => c.id === companyId);
      if (!company || state.crystals < company.cost) return {};

      const companyQs = allQuestions
        .filter(q => q.minLevel >= company.difficulty - 1 && q.minLevel <= company.difficulty + 1)
        .sort(() => 0.5 - Math.random())
        .slice(0, company.questionsCount);

      return {
        raidQuestions: companyQs.length > 0 ? companyQs : allQuestions.slice(0, company.questionsCount),
        raidAnswers: [],
        raidCurrentIdx: 0,
        raidUserAnswer: '',
        targetCompanyId: companyId,
        raidState: 'active',
        crystals: state.crystals - company.cost,
      };
    }),

  submitRaidQuestion: async () => {
    const state = get() as any;
    const newAnswers = [...state.raidAnswers, state.raidUserAnswer];

    set({ raidAnswers: newAnswers, raidUserAnswer: '' });

    if (state.raidCurrentIdx < state.raidQuestions.length - 1) {
      set({ raidCurrentIdx: state.raidCurrentIdx + 1 });
      return;
    }

    set({ raidState: 'evaluating' });
    try {
      const result = await evaluateRaidWithOracle(
        state.raidQuestions,
        newAnswers,
        state.activeProviders,
        state.providerKeys,
        state.providers,
      );

      const newEntry: ArchiveEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type: 'raid',
        title: state.targetCompanyId ? 'Company Interview Result' : 'Boss Raid Result',
        score: result.score,
        details: { questions: state.raidQuestions, answers: newAnswers, feedback: result.feedback },
      };

      set((s: any) => {
        let newExp = s.exp;
        let newLevel = s.level;
        let newCrystals = s.crystals;
        const newOffers = [...s.offers];

        if (result.score >= 80) {
          if (s.targetCompanyId && !newOffers.includes(s.targetCompanyId)) {
            newOffers.push(s.targetCompanyId);
          }
          newExp += 100;
          if (newExp >= 100) { newExp -= 100; newLevel += 1; }
          newCrystals += 5;
        } else {
          newExp = (newExp + 10) % 100;
        }

        return {
          raidResult: result,
          raidState: 'result',
          archiveLogs: [newEntry, ...s.archiveLogs],
          exp: newExp,
          level: newLevel,
          crystals: newCrystals,
          offers: newOffers,
        };
      });

      state.recordTelemetry(result.providerId, result.tokens, result.score);
    } catch {
      set({ error: 'All Oracle connections failed.', raidState: 'inactive' });
    }
  },
});
