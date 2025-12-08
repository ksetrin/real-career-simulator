import type { StateCreator } from 'zustand';
import type { Question, Evaluation, Skills } from '../../../shared/types';
import { DEFAULT_SKILLS, ARTIFACTS, COMPANIES } from '../../../shared/constants';
import {
  SCORE_PERFECT_THRESHOLD,
  SCORE_ACCEPTABLE_THRESHOLD,
  CRYSTAL_REWARD_PERFECT,
  CRYSTAL_REWARD_ACCEPTABLE,
  TECH_DEBT_THRESHOLD,
  FIRST_CLEAR_CRYSTAL_BONUS,
  MAX_FOCUS_CAPACITY,
} from '../../../shared/constants/economy';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import questionsData from '../../../data/questions';
import { calcCurrentFocus, filterRecentFocus } from '../../economy/lib/focusCalc';
import { selectTechDebt } from '../../archive/model/archiveSlice';

const allQuestions = questionsData as Question[];

export interface PlayerSlice {
  level: number;
  exp: number;
  skills: Skills;
  currentIdx: number;
  streak: number;
  lastPlayedDate: string;
  clearedQuestions: string[];
  inventory: string[];
  setInventory: (val: string[] | ((prev: string[]) => string[])) => void;
  handleEvaluate: () => Promise<void>;
  handleClaim: () => void;
  handleTrainingClaim: (isCorrect: boolean, category: string) => void;
  checkDailyReset: () => void;
}

export const selectAvailableQuestions = (state: { level: number }): Question[] => {
  const lvl = typeof state.level === 'number' && !isNaN(state.level) && state.level >= 1 ? state.level : 1;
  return allQuestions.filter(q => q.minLevel <= lvl);
};

export const selectCurrentQuestion = (state: { level: number; currentIdx: number }): Question => {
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

export const createPlayerSlice: StateCreator<any, [], [], PlayerSlice> = (set, get) => ({
  level: 1,
  exp: 0,
  skills: DEFAULT_SKILLS,
  currentIdx: 0,
  streak: 1,
  lastPlayedDate: '',
  clearedQuestions: [],
  inventory: [],

  setInventory: (val) =>
    set((state: any) => ({
      inventory: typeof val === 'function' ? val(state.inventory) : val,
    })),

  handleEvaluate: async () => {
    const state = get() as any;
    const currentQuestion = selectCurrentQuestion(state);
    const currentFocus = calcCurrentFocus(state.focusHistory);
    if (!state.userAnswer.trim() || currentFocus === 0) return;

    set({ isAnalyzing: true, error: null, evaluation: null });

    try {
      const result = await evaluateWithOracle(
        currentQuestion.question,
        currentQuestion.answer,
        state.userAnswer,
        state.activeProviders,
        state.providerKeys,
        state.providers,
      );
      set({ evaluation: result });
      state.recordTelemetry(result.providerId, result.tokens, result.score);
    } catch {
      set({ error: 'All Oracle connections failed. Configure a provider in Settings.' });
    } finally {
      set({ isAnalyzing: false });
    }
  },

  handleClaim: () =>
    set((s: any) => {
      const expInfo = selectExpInfo(s);
      const available = selectAvailableQuestions(s);
      const curQ = selectCurrentQuestion(s);
      if (!expInfo || !curQ || !s.evaluation) return {};

      const { finalExp } = expInfo;
      const category = curQ.category;

      const newEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type: 'legendary' as const,
        title: curQ.topic,
        score: s.evaluation.score,
        details: {
          question: curQ.question,
          answer: curQ.answer,
          userAnswer: s.userAnswer,
          feedback: s.evaluation.feedback,
        },
      };

      const newArchiveLogs = [newEntry, ...s.archiveLogs];

      let newExp = s.exp + finalExp;
      let newLevel = s.level;
      let showLevelUp = s.showLevelUp;
      if (newExp >= 100) { newExp -= 100; newLevel += 1; showLevelUp = true; }

      const newSkills = { ...s.skills };
      const skillData = newSkills[category] || { level: 1, exp: 0 };
      let nExp = skillData.exp + finalExp;
      let nLvl = skillData.level;
      if (nExp >= 100) { nLvl += 1; nExp -= 100; }
      newSkills[category] = { level: nLvl, exp: nExp };

      let newCrystals = s.crystals;
      const newClearedQuestions = [...s.clearedQuestions];

      if (selectTechDebt({ archiveLogs: newArchiveLogs }) < TECH_DEBT_THRESHOLD) {
        if (s.evaluation.score >= SCORE_PERFECT_THRESHOLD) {
          const qIdStr = curQ.id.toString();
          if (!newClearedQuestions.includes(qIdStr)) {
            newCrystals += FIRST_CLEAR_CRYSTAL_BONUS;
            newClearedQuestions.push(qIdStr);
          } else {
            newCrystals += CRYSTAL_REWARD_PERFECT;
          }
        } else if (s.evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD) {
          newCrystals += CRYSTAL_REWARD_ACCEPTABLE;
        }
      }

      const newFocusHistory = [...filterRecentFocus(s.focusHistory), Date.now()].slice(-MAX_FOCUS_CAPACITY);

      return {
        archiveLogs: newArchiveLogs,
        exp: newExp,
        level: newLevel,
        showLevelUp,
        skills: newSkills,
        crystals: newCrystals,
        clearedQuestions: newClearedQuestions,
        focusHistory: newFocusHistory,
        userAnswer: '',
        evaluation: null,
        currentIdx: available.length > 0 ? (s.currentIdx + 1) % available.length : 0,
      };
    }),

  handleTrainingClaim: (isCorrect, category) =>
    set((s: any) => {
      if (calcCurrentFocus(s.focusHistory) === 0) return {};

      let newExp = s.exp;
      let newLevel = s.level;
      let showLevelUp = s.showLevelUp;
      const newSkills = { ...s.skills };

      if (isCorrect) {
        newExp += 5;
        if (newExp >= 100) { newExp -= 100; newLevel += 1; showLevelUp = true; }
        const sk = newSkills[category] || { level: 1, exp: 0 };
        let nExp = sk.exp + 5;
        let nLvl = sk.level;
        if (nExp >= 100) { nLvl += 1; nExp -= 100; }
        newSkills[category] = { level: nLvl, exp: nExp };
      }

      const newFocusHistory = [...filterRecentFocus(s.focusHistory), Date.now()].slice(-MAX_FOCUS_CAPACITY);
      return { exp: newExp, level: newLevel, showLevelUp, skills: newSkills, focusHistory: newFocusHistory };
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
});
