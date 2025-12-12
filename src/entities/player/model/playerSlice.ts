import type { StateCreator } from 'zustand';
import type { Question, Evaluation, Skills, ArchiveEntry } from '../../../shared/types';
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
  currentIdx: number;
  streak: number;
  lastPlayedDate: string;
  clearedQuestions: string[];
  inventory: string[];
  selectedCategories: string[];
  setInventory: (val: string[] | ((prev: string[]) => string[])) => void;
  applyEvaluationResult: (payload: EvaluationResultPayload) => void;
  applyTrainingResult: (payload: TrainingResultPayload) => void;
  checkDailyReset: () => void;
  skipCurrentQuestion: () => void;
  toggleCategory: (category: string) => void;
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

export const selectCurrentQuestion = (state: { level: number; currentIdx: number; selectedCategories?: string[] }): Question => {
  const available = selectAvailableQuestions(state);
  if (available.length === 0) return allQuestions[0];
  const idx =
    typeof state.currentIdx === 'number' && !isNaN(state.currentIdx) && state.currentIdx >= 0
      ? state.currentIdx
      : 0;
  return available[idx % available.length] || available[0] || allQuestions[0];
};

export const selectExpInfo = (state: {
  evaluation: Evaluation | null;
  inventory: string[];
  offers: string[];
  currentIdx: number;
  level: number;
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

export const createPlayerSlice: StateCreator<any, [], [], PlayerSlice> = (set) => ({
  level: 1,
  exp: 0,
  skills: DEFAULT_SKILLS,
  currentIdx: 0,
  streak: 1,
  lastPlayedDate: '',
  clearedQuestions: [],
  inventory: [],
  selectedCategories: [],

  setInventory: (val) =>
    set((state: any) => ({
      inventory: typeof val === 'function' ? val(state.inventory) : val,
    })),

  applyEvaluationResult: (payload) =>
    set((state: any) => ({
      archiveLogs: [payload.entry, ...state.archiveLogs],
      exp: payload.expAfter,
      level: payload.levelAfter,
      showLevelUp: payload.showLevelUp,
      skills: payload.skills,
      crystals: state.crystals + payload.crystalReward,
      clearedQuestions: payload.clearedQuestions,
      focusHistory: payload.focusHistory,
      userAnswer: '',
      currentIdx: payload.nextIdx,
    })),

  applyTrainingResult: (payload) =>
    set({
      exp: payload.expAfter,
      level: payload.levelAfter,
      showLevelUp: payload.showLevelUp,
      skills: payload.skills,
      focusHistory: payload.focusHistory,
    }),

  checkDailyReset: () =>
    set((s: any) => {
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
      return { streak: newStreak, lastPlayedDate: today };
    }),

  skipCurrentQuestion: () =>
    set((state: any) => {
      const available = selectAvailableQuestions({
        level: state.level,
        selectedCategories: state.selectedCategories,
      });
      return {
        currentIdx: available.length > 0 ? (state.currentIdx + 1) % available.length : 0,
        userAnswer: '', // Reset the textarea input
      };
    }),

  toggleCategory: (category: string) =>
    set((state: any) => {
      const selected = state.selectedCategories.includes(category)
        ? state.selectedCategories.filter((c: string) => c !== category)
        : [...state.selectedCategories, category];
      return { selectedCategories: selected, currentIdx: 0 };
    }),
});

export { selectTechDebt };
