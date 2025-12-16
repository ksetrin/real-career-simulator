import type { StateCreator } from 'zustand';
import type { Question, Evaluation, RaidState, ArchiveEntry } from '../../../shared/types';
import type { BaseGameState } from '../../../shared/store/storeState';
import { COMPANIES } from '../../../shared/constants';
import questionsData from '../../../data/questions';

const allQuestions = questionsData as Question[];

export interface RaidResultPayload {
  result: Evaluation;
  entry: ArchiveEntry;
  raidAnswers: string[];
  exp: number;
  level: number;
  crystals: number;
  offers: string[];
}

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
  advanceRaid: (newAnswers: string[]) => void;
  beginRaidEvaluation: (newAnswers: string[]) => void;
  applyRaidResult: (payload: RaidResultPayload) => void;
}

export const createRaidSlice: StateCreator<BaseGameState, [], [], RaidSlice> = (set) => ({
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
    set((state: BaseGameState) => {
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
    set((state: BaseGameState) => {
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

  advanceRaid: (newAnswers) =>
    set((state: RaidSlice) => ({
      raidAnswers: newAnswers,
      raidUserAnswer: '',
      raidCurrentIdx: state.raidCurrentIdx + 1,
    })),

  beginRaidEvaluation: (newAnswers) =>
    set({ raidAnswers: newAnswers, raidUserAnswer: '', raidState: 'evaluating' }),

  applyRaidResult: (payload) =>
    set((state: BaseGameState) => ({
      raidResult: payload.result,
      raidState: 'result',
      raidAnswers: payload.raidAnswers,
      archiveLogs: [payload.entry, ...state.archiveLogs],
      exp: payload.exp,
      level: payload.level,
      crystals: payload.crystals,
      offers: payload.offers,
    })),
});
