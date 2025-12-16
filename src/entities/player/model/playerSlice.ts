import type { StateCreator } from 'zustand';
import type { Question, Evaluation, Skills, ArchiveEntry } from '../../../shared/types';
import type { BaseGameState } from '../../../shared/store/storeState';
import { DEFAULT_SKILLS, ARTIFACTS, COMPANIES } from '../../../shared/constants';
import questionsData from '../../../data/questions';
import { selectTechDebt } from '../../archive/model/archiveSlice';

const allQuestions = questionsData as Question[];

export interface EvaluationResultPayload {
  entry: ArchiveEntry;
  expAfter: number;
  levelAfter: number;
  showLevelUp: boolean;
  skills: Skills;
  crystalReward: number;
  clearedQuestions: string[];
  focusHistory: number[];
  nextIdx: number;
}

export interface TrainingResultPayload {
  expAfter: number;
  levelAfter: number;
  showLevelUp: boolean;
  skills: Skills;
  focusHistory: number[];
}

export interface PlayerSlice {
  level: number;
  exp: number;
  skills: Skills;
  streak: number;
  lastPlayedDate: string;
  clearedQuestions: string[];
  inventory: string[];
  selectedCategories: string[];
  currentQuestionId: string | null;
  seenQuestionsToday: string[];
  setInventory: (val: string[] | ((prev: string[]) => string[])) => void;
  applyEvaluationResult: (payload: Omit<EvaluationResultPayload, 'nextIdx'>) => void;
  applyTrainingResult: (payload: TrainingResultPayload) => void;
  checkDailyReset: () => void;
  skipCurrentQuestion: () => void;
  toggleCategory: (category: string) => void;
  rollNextQuestion: () => void;
}

export const selectAvailableQuestions = (state: { level: number; selectedCategories?: string[] }): Question[] => {
  const lvl = typeof state.level === 'number' && !isNaN(state.level) && state.level >= 1 ? state.level : 1;
  const allowedTier = Math.floor((lvl - 1) / 5) + 1;
  const selectedCats = state.selectedCategories || [];
  
  const available = allQuestions.filter(q => {
    const matchesTier = (q.tier || 1) <= allowedTier;
    const qCategory = q.category || String(q.id).split('-')[0];
    const matchesCategory = selectedCats.length === 0 || selectedCats.includes(qCategory);
    return matchesTier && matchesCategory;
  });

  return available.length > 0 ? available : allQuestions;
};

export const selectCurrentQuestion = (state: { currentQuestionId: string | null; level: number; selectedCategories?: string[] }): Question => {
  if (state.currentQuestionId) {
    const found = allQuestions.find(q => String(q.id) === String(state.currentQuestionId));
    if (found) return found;
  }
  const available = selectAvailableQuestions(state);
  return available[0] || allQuestions[0];
};

export const selectExpInfo = (state: {
  evaluation: Evaluation | null;
  inventory: string[];
  offers: string[];
  currentQuestionId: string | null;
  level: number;
  selectedCategories?: string[];
}) => {
  if (!state.evaluation) return null;
  const baseExp = Math.round(state.evaluation.score / 5);
  let multiplier = 1;
  const curQ = selectCurrentQuestion(state);

  state.inventory.forEach(artId => {
    const art = ARTIFACTS.find(a => a.id === artId);
    if (art) {
      if (art.type === 'global') multiplier *= art.multiplier;
      else if (art.type === 'specific' && art.targetCategory === curQ.category) multiplier *= art.multiplier;
    }
  });

  state.offers.forEach(offerId => {
    const company = COMPANIES.find(c => c.id === offerId);
    if (company) multiplier *= company.offerMultiplier;
  });

  return { baseExp, multiplier, finalExp: Math.round(baseExp * multiplier) };
};

export const createPlayerSlice: StateCreator<BaseGameState, [], [], PlayerSlice> = (set, get) => ({
  level: 1,
  exp: 0,
  skills: DEFAULT_SKILLS,
  streak: 1,
  lastPlayedDate: '',
  clearedQuestions: [],
  inventory: [],
  selectedCategories: [],
  currentQuestionId: null,
  seenQuestionsToday: [],

  setInventory: (val) =>
    set((state: BaseGameState) => ({
      inventory: typeof val === 'function' ? val(state.inventory) : val,
    })),

  applyEvaluationResult: (payload) => {
    set((state: BaseGameState) => {
      const currentQuestionId = state.currentQuestionId;
      const seen = currentQuestionId && !state.seenQuestionsToday.includes(currentQuestionId)
        ? [...state.seenQuestionsToday, currentQuestionId]
        : state.seenQuestionsToday;
      return {
        archiveLogs: [payload.entry, ...state.archiveLogs],
        exp: payload.expAfter,
        level: payload.levelAfter,
        showLevelUp: payload.showLevelUp,
        skills: payload.skills,
        crystals: state.crystals + payload.crystalReward,
        clearedQuestions: payload.clearedQuestions,
        focusHistory: payload.focusHistory,
        userAnswer: '',
        mentorExplanation: null,
        seenQuestionsToday: seen,
      };
    });
    get().rollNextQuestion();
  },

  applyTrainingResult: (payload) =>
    set({
      exp: payload.expAfter,
      level: payload.levelAfter,
      showLevelUp: payload.showLevelUp,
      skills: payload.skills,
      focusHistory: payload.focusHistory,
    }),

  checkDailyReset: () =>
    set((s: BaseGameState) => {
      const today = new Date().toISOString().split('T')[0];
      if (s.lastPlayedDate === today) return {};
      let newStreak = s.streak;
      if (s.lastPlayedDate) {
        const diffDays = Math.ceil(
          Math.abs(new Date().getTime() - new Date(s.lastPlayedDate).getTime()) / (1000 * 60 * 60 * 24),
        );
        if (diffDays === 1) newStreak += 1;
        else if (diffDays > 1) newStreak = 1;
      }
      return { streak: newStreak, lastPlayedDate: today, seenQuestionsToday: [] };
    }),

  skipCurrentQuestion: () => {
    set((state: BaseGameState) => {
      const currentQuestionId = state.currentQuestionId;
      const seen = currentQuestionId && !state.seenQuestionsToday.includes(currentQuestionId)
        ? [...state.seenQuestionsToday, currentQuestionId]
        : state.seenQuestionsToday;
      return {
        userAnswer: '',
        mentorExplanation: null,
        seenQuestionsToday: seen,
      };
    });
    get().rollNextQuestion();
  },

  toggleCategory: (category: string) => {
    set((state: BaseGameState) => {
      const selected = state.selectedCategories.includes(category)
        ? state.selectedCategories.filter((c: string) => c !== category)
        : [...state.selectedCategories, category];
      return { selectedCategories: selected, currentQuestionId: null };
    });
    get().rollNextQuestion();
  },

  rollNextQuestion: () => {
    const today = new Date().toISOString().split('T')[0];
    set((state: BaseGameState) => {
      let seen = state.seenQuestionsToday;
      let lastDate = state.lastPlayedDate;
      if (lastDate !== today) {
        seen = [];
        lastDate = today;
      }

      const available = selectAvailableQuestions({
        level: state.level,
        selectedCategories: state.selectedCategories,
      });

      let pool = available.filter((q: Question) => !seen.includes(String(q.id)));
      if (pool.length === 0) {
        seen = [];
        pool = available;
      }

      if (pool.length === 0) {
        return {
          seenQuestionsToday: seen,
          lastPlayedDate: lastDate,
          currentQuestionId: null,
        };
      }

      const randomQ = pool[Math.floor(Math.random() * pool.length)];
      return {
        seenQuestionsToday: seen,
        lastPlayedDate: lastDate,
        currentQuestionId: String(randomQ.id),
      };
    });
  },
});

export { selectTechDebt };
