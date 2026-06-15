import type { StateCreator } from 'zustand';
import type { Question, Evaluation, Offer, FactionId, GradeId } from '../../../shared/types';
import type { BaseGameState, PlayerSlice, EvaluationResultPayload, TrainingResultPayload, OnboardingStep, SeasonHistoryEntry, MockSession } from '../../../shared/store/types';
import { COMPANY_CERTIFIES_GRADE, GRADE_ORDER, GRADE_REWARDS } from '../../../shared/constants/gradeSystem';
import { STEP_ORDER } from '../lib/onboarding';
import { DEFAULT_SKILLS, ARTIFACTS } from '../../../shared/constants';
import {
  EXP_FROM_SCORE_DIVISOR,
  EXP_PER_LEVEL,
  TIER_UNLOCK_EVERY_N_LEVELS,
  CRYPTO_REWARD_DAILY_LOGIN,
  CRYPTO_STREAK_3_BONUS,
  CRYPTO_STREAK_7_BONUS,
  CRYPTO_DAILY_CHALLENGE_REWARD,
} from '../../../shared/constants/economy';
import questionsData from '../../../data/questions/index';
import { selectTechDebt } from '../../archive/model/archiveSlice';
import { selectSkillEffects } from '../../skills/model/skillsSlice';
import { getTodayDateStr } from '../lib/dailyChallenge';
import { getWeightedQuestion } from '../lib/adaptiveSelection';

const allQuestions = questionsData as Question[];

import { FACTION_CATS } from '../../../shared/constants/factions';
import { PATH_POOL_BIASES } from '../../../shared/constants/learningPaths';
import { CONCEPT_TREE, MASTERY_PRACTICED } from '../../../data/conceptTree';

export const selectAvailableQuestions = (state: { level: number; selectedCategories?: string[]; selectedTiers?: number[]; faction?: string | null }): Question[] => {
  const lvl = typeof state.level === 'number' && !isNaN(state.level) && state.level >= 1 ? state.level : 1;
  const allowedTier = Math.floor((lvl - 1) / TIER_UNLOCK_EVERY_N_LEVELS) + 1;
  const selectedCats = state.selectedCategories || [];
  const selectedTiers = state.selectedTiers || [];
  const factionCats = state.faction ? (FACTION_CATS[state.faction as keyof typeof FACTION_CATS] ?? []) : [];
  const activeCats = selectedCats.length > 0 ? selectedCats : factionCats;

  const available = allQuestions.filter(q => {
    const qTier = q.tier ?? q.minLevel ?? 1;
    const matchesTier = qTier <= allowedTier && (selectedTiers.length === 0 || selectedTiers.includes(qTier));
    const qCategory = q.category || String(q.id).split('-')[0];
    const matchesCategory = activeCats.length === 0 || activeCats.includes(qCategory);
    return matchesTier && matchesCategory;
  });

  return available.length > 0 ? available : allQuestions;
};

export const selectCurrentQuestion = (state: { currentQuestionId: string | null; level: number; selectedCategories?: string[]; selectedTiers?: number[]; faction?: string | null }): Question => {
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
  activeOffer: Offer | null;
  currentQuestionId: string | null;
  level: number;
  selectedCategories?: string[];
  selectedTiers?: number[];
  unlockedSkills?: string[];
}) => {
  if (!state.evaluation) return null;
  const baseExp = Math.round(state.evaluation.score / EXP_FROM_SCORE_DIVISOR);
  let multiplier = 1;
  const curQ = selectCurrentQuestion(state);

  state.inventory.forEach(artId => {
    const art = ARTIFACTS.find(a => a.id === artId);
    if (art) {
      if (art.type === 'global') multiplier *= art.multiplier;
      else if (art.type === 'specific' && art.targetCategory === curQ.category) multiplier *= art.multiplier;
    }
  });

  if (state.activeOffer) {
    multiplier *= state.activeOffer.multipliers.exp;
  }

  if (state.unlockedSkills) {
    const skillEffects = selectSkillEffects(state.unlockedSkills);
    multiplier *= skillEffects.expBoost;
  }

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
  selectedTiers: [],
  currentQuestionId: null,
  seenQuestionsToday: [],
  prestige: 0,
  dailyChallengeDate: '',
  dailyChallengeCompleted: false,
  dailyChallengeStreak: 0,
  dailyChallengeLastDate: '',
  dailyQuizProgress: null,
  pendingArenaEvaluation: null,
  dailyChallengeEvaluation: null,
  dailyChallengeUserAnswer: '',
  // Wave 48: Factions
  faction: null,
  factionContribution: 0,
  // Wave 8: Season System
  currentSeasonId: 3,
  seasonStartDate: '',
  seasonRewardClaimed: false,
  seasonHistory: [] as SeasonHistoryEntry[],
  // Wave 52: Learning Paths
  activeLearningPathId: null,
  learningPathProgress: {},
  pathStreaks: {},
  lastPathActivityDates: {},
  dailyPathCheckIn: false,
  dailyPathCheckInDate: '',
  // Wave 60: Narrative Layer
  seenNarrativeScenes: [],
  lastPlayedAt: 0,
  // Concept Lab
  conceptMastery: {},
  conceptSelfAssessments: {},
  conceptQuizStates: {},
  conceptExamResults: {},
  conceptExamHistory: {},
  conceptSelfAssessmentHistory: {},
  dailyConceptsStudied: 0,
  dailyConceptsDate: '',
  problemCodes: {},
  problemEvaluations: {},
  // Session stats (Wave 7)
  sessionCount: 0,
  totalPlaytimeMs: 0,
  // Mock session persistence (Wave 5)
  activeMockSession: null as MockSession | null,
  // Adaptive ELO
  playerElo: 1200,
  questionElos: {} as Record<string, number>,
  questionLastAnswered: {} as Record<string, string>,
  // Grade System
  currentGrade: 'ungraded' as GradeId,
  certifiedGrades: [] as string[],
  gradeUnlockedAt: {} as Record<string, number>,
  behavioralSessionsCompleted: 0,
  systemDesignSessionsCompleted: 0,
  roleLastChangedAt: null as number | null,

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

      // ── Adaptive ELO update (K=32, standard formula) ──────────────────────
      const ELO_K = 32;
      const qId = currentQuestionId ?? '';
      const qElo = (state.questionElos as Record<string, number>)[qId] ?? 1200;
      const pElo = (state.playerElo as number) ?? 1200;
      const expected = 1 / (1 + Math.pow(10, (qElo - pElo) / 400));
      const won = payload.entry.score >= 75 ? 1 : 0;
      const newPlayerElo = Math.max(800, Math.round(pElo + ELO_K * (won - expected)));
      const newQuestionElo = Math.max(800, Math.round(qElo + ELO_K * (expected - won)));
      const today = new Date().toISOString().split('T')[0];

      return {
        archiveLogs: [payload.entry, ...state.archiveLogs],
        exp: payload.expAfter,
        level: payload.levelAfter,
        showLevelUp: payload.showLevelUp,
        skills: payload.skills,
        gold: state.gold + payload.goldReward,
        crypto: state.crypto + payload.cryptoReward,
        clearedQuestions: payload.clearedQuestions,
        focusHistory: payload.focusHistory,
        userAnswer: '',
        mentorExplanation: null,
        seenQuestionsToday: seen,
        lastPlayedAt: Date.now(),
        playerElo: newPlayerElo,
        questionElos: qId
          ? { ...(state.questionElos as Record<string, number>), [qId]: newQuestionElo }
          : state.questionElos,
        questionLastAnswered: qId
          ? { ...(state.questionLastAnswered as Record<string, string>), [qId]: today }
          : state.questionLastAnswered,
      };
    });
    // Arena → Concept Tree: update mastery for concepts linked to this question
    const questionId = String(payload.entry.questionId ?? '');
    if (questionId) {
      const linkedConcepts = CONCEPT_TREE.filter(c => c.questionIds.includes(questionId));
      if (linkedConcepts.length > 0) {
        const score = payload.entry.score ?? 0;
        const masteryGain = score >= 85 ? MASTERY_PRACTICED + 10
          : score >= 70 ? MASTERY_PRACTICED
          : score >= 50 ? 30
          : 15;
        const currentMastery = get().conceptMastery as Record<string, number>;
        const updated: Record<string, number> = {};
        for (const c of linkedConcepts) {
          updated[c.id] = Math.max(currentMastery[c.id] ?? 0, masteryGain);
        }
        set({ conceptMastery: { ...currentMastery, ...updated } });
      }
    }

    // Onboarding: auto-advance after answering 3+ questions
    const state = get();
    const totalLogs = state.archiveLogs.length;
    const step = state.onboardingStep;
    const advanceTo = (target: OnboardingStep) => {
      if (STEP_ORDER.indexOf(target) > STEP_ORDER.indexOf(step)) {
        set({ onboardingStep: target });
      }
    };
    if (totalLogs >= 3 && STEP_ORDER.indexOf(step) < STEP_ORDER.indexOf('base-unlocked')) {
      advanceTo('base-unlocked');
    }
    if (state.level >= 5 && STEP_ORDER.indexOf(step) < STEP_ORDER.indexOf('expanding')) {
      advanceTo('expanding');
    }
    if (state.level >= 10 && STEP_ORDER.indexOf(step) < STEP_ORDER.indexOf('advanced')) {
      advanceTo('advanced');
    }
    if (state.level >= 15 && STEP_ORDER.indexOf(step) < STEP_ORDER.indexOf('graduated')) {
      advanceTo('graduated');
    }
    get().rollNextQuestion();
  },

  applyTrainingResult: (payload) =>
    set((state: BaseGameState) => {
      const level = payload.levelAfter;
      let onboardingStep = state.onboardingStep;
      if (onboardingStep !== 'faction-select') {
        if (level >= 15 && STEP_ORDER.indexOf(onboardingStep) < STEP_ORDER.indexOf('graduated')) {
          onboardingStep = 'graduated';
        } else if (level >= 10 && STEP_ORDER.indexOf(onboardingStep) < STEP_ORDER.indexOf('advanced')) {
          onboardingStep = 'advanced';
        } else if (level >= 5 && STEP_ORDER.indexOf(onboardingStep) < STEP_ORDER.indexOf('expanding')) {
          onboardingStep = 'expanding';
        }
      }
      return {
        exp: payload.expAfter,
        level,
        showLevelUp: payload.showLevelUp,
        skills: payload.skills,
        focusHistory: payload.focusHistory,
        onboardingStep,
      };
    }),

  checkDailyReset: () =>
    set((s: BaseGameState) => {
      const today = new Date().toISOString().split('T')[0];

      // Path daily check-in: award +50 gold on first login per day when a path is active
      const needsPathCheckin = !!(s.activeLearningPathId && (s.dailyPathCheckInDate as string) !== today);
      const pathGoldBonus = needsPathCheckin ? 50 : 0;

      if (s.lastPlayedDate === today) {
        if (!needsPathCheckin) return {};
        return {
          dailyPathCheckIn: true,
          dailyPathCheckInDate: today,
          gold: s.gold + 50,
        };
      }

      let newStreak = s.streak;
      if (s.lastPlayedDate) {
        const diffDays = Math.ceil(
          Math.abs(new Date().getTime() - new Date(s.lastPlayedDate).getTime()) / (1000 * 60 * 60 * 24),
        );
        if (diffDays === 1) newStreak += 1;
        else if (diffDays > 1) newStreak = 1;
      }
      let cryptoBonus = CRYPTO_REWARD_DAILY_LOGIN;
      if (newStreak % 7 === 0) cryptoBonus += CRYPTO_STREAK_7_BONUS;
      else if (newStreak % 3 === 0) cryptoBonus += CRYPTO_STREAK_3_BONUS;
      return {
        streak: newStreak,
        lastPlayedDate: today,
        seenQuestionsToday: [],
        crypto: s.crypto + cryptoBonus,
        gold: s.gold + pathGoldBonus,
        ...(needsPathCheckin ? { dailyPathCheckIn: true, dailyPathCheckInDate: today } : {}),
        // Initialize season start date on first daily reset
        ...(!(s.seasonStartDate as string) ? { seasonStartDate: today } : {}),
      };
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

  setSelectedCategories: (categories) => {
    set({ selectedCategories: categories, currentQuestionId: null });
    get().rollNextQuestion();
  },

  setSelectedTiers: (tiers) => {
    set({ selectedTiers: tiers, currentQuestionId: null });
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
    // Questions answered within the last 3 days are on cooldown
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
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
        selectedTiers: state.selectedTiers,
        faction: state.faction,
      });

      const lastAnswered = state.questionLastAnswered as Record<string, string>;

      // Compute which questions are "learned" (≥2 good answers) — used for weight penalty
      const goodAnswerCounts: Record<string, number> = {};
      for (const log of state.archiveLogs) {
        if (log.score >= 75 && log.questionId !== undefined) {
          const id = String(log.questionId);
          goodAnswerCounts[id] = (goodAnswerCounts[id] ?? 0) + 1;
        }
      }
      const learnedIds = new Set(
        Object.entries(goodAnswerCounts)
          .filter(([, count]) => count >= 2)
          .map(([id]) => id),
      );

      // Primary pool: exclude seen-today AND questions in 3-day cooldown
      let pool = available.filter((q: Question) => {
        const qId = String(q.id);
        if (seen.includes(qId)) return false;
        const last = lastAnswered[qId];
        return !last || last < threeDaysAgo;
      });

      // Fallback 1: ignore seen-today, keep 3-day cooldown
      if (pool.length === 0) {
        seen = [];
        pool = available.filter((q: Question) => {
          const last = lastAnswered[String(q.id)];
          return !last || last < threeDaysAgo;
        });
      }

      // Fallback 2: ignore all filters (very small question pool edge case)
      if (pool.length === 0) {
        pool = available;
      }

      if (pool.length === 0) {
        return {
          seenQuestionsToday: seen,
          lastPlayedDate: lastDate,
          currentQuestionId: null,
        };
      }

      // Apply path pool bias if a learning path is active
      const pathBias: Record<string, number> = state.activeLearningPathId
        ? (PATH_POOL_BIASES[state.activeLearningPathId] ?? {})
        : {};

      const randomQ = getWeightedQuestion(
        pool,
        state.skills,
        (state.playerElo as number) ?? 1200,
        state.questionElos as Record<string, number>,
        learnedIds,
        pathBias,
      );
      return {
        seenQuestionsToday: seen,
        lastPlayedDate: lastDate,
        currentQuestionId: String(randomQ.id),
      };
    });
  },

  completeDailyChallenge: (goldReward) =>
    set((state: BaseGameState) => {
      const today = getTodayDateStr();
      const prev = state.dailyChallengeLastDate;
      let newStreak = 1;
      if (prev) {
        const diffMs = new Date(today).getTime() - new Date(prev).getTime();
        const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays === 1) newStreak = state.dailyChallengeStreak + 1;
      }
      return {
        dailyChallengeCompleted: true,
        dailyChallengeStreak: newStreak,
        dailyChallengeLastDate: today,
        dailyChallengeEvaluation: null,
        dailyChallengeUserAnswer: '',
        gold: state.gold + goldReward,
        crypto: state.crypto + CRYPTO_DAILY_CHALLENGE_REWARD,
      };
    }),

  checkDailyChallengeReset: () =>
    set((state: BaseGameState) => {
      const today = getTodayDateStr();
      if (state.dailyChallengeDate === today) return {};
      return { dailyChallengeDate: today, dailyChallengeCompleted: false };
    }),

  saveDailyQuizAnswer: (index, selectedIds, isCorrect) =>
    set((state: BaseGameState) => {
      const today = getTodayDateStr();
      const current = state.dailyQuizProgress;
      const isToday = current?.date === today;
      const answers = isToday ? [...current!.answers] : [null, null, null];
      answers[index] = { selectedIds, isCorrect };
      return {
        dailyQuizProgress: {
          date: today,
          answers,
          phase: (isToday ? current!.phase : 'quiz') as 'quiz' | 'open',
        },
      };
    }),

  setDailyChallengePhase: (phase) =>
    set((state: BaseGameState) => {
      const today = getTodayDateStr();
      const current = state.dailyQuizProgress;
      const isToday = current?.date === today;
      return {
        dailyQuizProgress: {
          date: today,
          answers: isToday ? current!.answers : [],
          phase,
        },
      };
    }),

  setPendingArenaEvaluation: (data) => set({ pendingArenaEvaluation: data }),

  setDailyChallengeEvaluation: (evaluation, userAnswer = '') => set({ dailyChallengeEvaluation: evaluation, dailyChallengeUserAnswer: userAnswer }),

  performPrestige: () =>
    set((state: BaseGameState) => ({
      prestige: state.prestige + 1,
      level: 1,
      exp: 0,
      skills: DEFAULT_SKILLS,
      clearedQuestions: [],
      archiveLogs: [],
      seenQuestionsToday: [],
      currentQuestionId: null,
      playerElo: 1200,
      questionElos: {},
      questionLastAnswered: {},
    })),

  markNarrativeSeen: (id: string) =>
    set((state: BaseGameState) => ({
      seenNarrativeScenes: state.seenNarrativeScenes.includes(id)
        ? state.seenNarrativeScenes
        : [...state.seenNarrativeScenes, id],
    })),

  setFaction: (f: FactionId) => {
    set((state: BaseGameState) => {
      if (f === 'demo') {
        const demoCats = FACTION_CATS['demo'];
        const referenceTime = Date.now();
        return {
          faction: 'demo',
          selectedCategories: demoCats,
          onboardingStep: 'graduated',
          level: 18,
          exp: 340,
          streak: 5,
          gold: 8500,
          crypto: 420,
          currentGrade: 'senior',
          certifiedGrades: ['tech_internship', 'startup', 'fintech', 'bigtech'],
          gradeUnlockedAt: {
            tech_internship: referenceTime - 30 * 24 * 60 * 60 * 1000,
            startup:         referenceTime - 20 * 24 * 60 * 60 * 1000,
            fintech:         referenceTime - 10 * 24 * 60 * 60 * 1000,
            bigtech:         referenceTime - 2 * 24 * 60 * 60 * 1000,
          },
          behavioralSessionsCompleted: 3,
          systemDesignSessionsCompleted: 3,
          unlockedSkills: [
            'ats_optimization', 'headhunter_magnet', 'portfolio_architecture',
            'small_talk', 'stress_tolerance', 'salary_negotiation',
            'clean_architecture', 'system_design_mastery', 'performance_engineering'
          ],
          skillProgress: {
            ats_optimization: 100,
            headhunter_magnet: 100,
            portfolio_architecture: 100,
            small_talk: 100,
            stress_tolerance: 100,
            salary_negotiation: 100,
            clean_architecture: 100,
            system_design_mastery: 100,
            performance_engineering: 100,
          },
          skills: {
            javascript: { level: 8, exp: 200 },
            react: { level: 8, exp: 150 },
            react_native: { level: 6, exp: 100 },
            architecture: { level: 7, exp: 300 },
            web_basics: { level: 9, exp: 50 },
            typescript: { level: 7, exp: 180 },
            node: { level: 6, exp: 120 },
            databases: { level: 6, exp: 140 },
            algorithms: { level: 5, exp: 80 },
            devops: { level: 6, exp: 110 }
          },
          inventory: ['ring_of_wisdom', 'js_scroll', 'react_crown'],
          clearedQuestions: [
            'js_001', 'js_002', 'js_003', 'js_004', 'js_005', 'js_006',
            'react_001', 'react_002', 'react_003', 'react_004', 'react_005',
            'arch_001', 'arch_002', 'arch_003', 'arch_004',
            'web_001', 'web_002', 'web_003',
            'ai_001', 'ai_002', 'ai_003',
            'algo_001', 'algo_002', 'algo_003', 'algo_004',
            'ts_001', 'ts_002', 'ts_003'
          ],
          conceptMastery: {
            'jsx': 100,
            'components-props': 100,
            'state-usestate': 100,
            'virtual-dom': 100,
            'rerender-triggers': 100,
            'useeffect': 100,
            'context-api': 90,
            'reconciliation': 85,
            'react-fiber': 80,
            'js-types-basic': 100,
            'js-variables': 100,
            'js-scope-closures': 100,
            'js-this-context': 100,
            'js-promises': 100,
            'js-async-await': 100,
            'js-event-loop-basic': 100,
            'js-micro-macro-tasks': 95,
            'ts-basics': 100,
            'ts-types-interfaces': 100
          },
          problemCodes: {
            'js_056': `function countShips(grid) {
  const visited = Array.from({length: grid.length}, () => new Array(grid[0].length).fill(false));
  let count = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1 && !visited[r][c]) {
        count++;
        dfs(grid, visited, r, c);
      }
    }
  }
  return count;
}

function dfs(grid, visited, r, c) {
  if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || visited[r][c] || grid[r][c] === 0) return;
  visited[r][c] = true;
  dfs(grid, visited, r+1, c);
  dfs(grid, visited, r-1, c);
  dfs(grid, visited, r, c+1);
  dfs(grid, visited, r, c-1);
}`,
            'js_057': `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
  }

  get(key) {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }

  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.capacity) {
      this.map.delete(this.map.keys().next().value);
    }
    this.map.set(key, value);
  }
}`
          },
          archiveLogs: [
            {
              id: 'log_001',
              questionId: 'js_001',
              date: new Date(referenceTime - 25 * 24 * 60 * 60 * 1000).toISOString(),
              type: 'legendary',
              title: 'Разница между var, let и const',
              category: 'javascript',
              score: 85,
              refactored: true,
              details: {
                question: 'В чём разница между var, let и const?',
                userAnswer: 'var имеет функциональную область видимости и подвержен hoisting. let и const имеют блочную область видимости и находятся в TDZ (Temporal Dead Zone) до объявления. const не позволяет переопределять ссылку на объект.',
                feedback: 'Отличный структурированный ответ. Упомянуты области видимости, поднятие (hoisting) и TDZ.',
                mentorExplanation: 'Идеально. TDZ — важный аспект при работе с let/const.',
              }
            },
            {
              id: 'log_002',
              questionId: 'react_003',
              date: new Date(referenceTime - 15 * 24 * 60 * 60 * 1000).toISOString(),
              type: 'legendary',
              title: 'Как работает useState',
              category: 'react',
              score: 92,
              refactored: false,
              details: {
                question: 'Как работает useState, почему нельзя мутировать state напрямую?',
                userAnswer: 'useState возвращает кортеж из текущего значения и функции обновления. React сравнивает новое значение со старым по алгоритму Object.is. Мутация стейта напрямую ломает сравнение ссылок и компонент не перерендерится.',
                feedback: 'Превосходное понимание процесса сверки и иммутабельности стейта.',
                mentorExplanation: 'Иммутабельность является ключевым принципом в React.',
              }
            },
            {
              id: 'log_003',
              questionId: 'algo_001',
              date: new Date(referenceTime - 5 * 24 * 60 * 60 * 1000).toISOString(),
              type: 'legendary',
              title: 'Big O нотация',
              category: 'algorithms',
              score: 78,
              refactored: true,
              details: {
                question: 'Что такое Big O нотация? Объясните O(1), O(log n), O(n).',
                userAnswer: 'Big O описывает асимптотическую сложность алгоритма по времени или памяти в худшем случае при стремлении входных данных к бесконечности. O(1) - константное время, O(log n) - логарифмическое (например, бинарный поиск), O(n) - линейное.',
                feedback: 'Хорошее объяснение сложности. Приведены правильные примеры.',
              }
            },
            {
              id: 'raid_intern',
              questionId: 'raid_intern_sec',
              date: new Date(referenceTime - 30 * 24 * 60 * 60 * 1000).toISOString(),
              type: 'raid',
              title: 'Tech Internship Drive — Pass',
              category: 'javascript',
              score: 82,
              refactored: false,
              details: {
                question: 'Рейд-испытание: Tech Internship',
                userAnswer: 'Пройдены все этапы технического интервью начального уровня.',
                feedback: 'Успешное прохождение интернатуры. Продемонстрированы базовые знания JavaScript.',
              }
            },
            {
              id: 'raid_junior',
              questionId: 'raid_junior_sec',
              date: new Date(referenceTime - 20 * 24 * 60 * 60 * 1000).toISOString(),
              type: 'raid',
              title: 'Local Startup — Certified Junior',
              category: 'react',
              score: 85,
              refactored: false,
              details: {
                question: 'Рейд-испытание: Junior Developer Certification',
                userAnswer: 'Успешное проектирование несложной клиентской части приложения.',
                feedback: 'Подтверждена квалификация Junior. Уверенное владение React хуками и базовой версткой.',
              }
            },
            {
              id: 'raid_middle',
              questionId: 'raid_middle_sec',
              date: new Date(referenceTime - 10 * 24 * 60 * 60 * 1000).toISOString(),
              type: 'raid',
              title: 'FinTech Enterprise — Certified Middle',
              category: 'architecture',
              score: 88,
              refactored: false,
              details: {
                question: 'Рейд-испытание: Middle Developer Certification',
                userAnswer: 'Проектирование безопасной архитектуры данных и кэширования.',
                feedback: 'Успешно защищена позиция Middle. Хорошее понимание архитектурных паттернов и кэширования.',
              }
            },
            {
              id: 'raid_senior',
              questionId: 'raid_senior_sec',
              date: new Date(referenceTime - 2 * 24 * 60 * 60 * 1000).toISOString(),
              type: 'raid',
              title: 'Global BigTech — Certified Senior',
              category: 'system_design',
              score: 91,
              refactored: false,
              details: {
                question: 'Рейд-испытание: Senior Developer Certification',
                userAnswer: 'Спроектирована отказоустойчивая распределенная система расчетов с репликацией данных.',
                feedback: 'Блестящее прохождение Senior секции. Глубокое понимание масштабируемых систем и code-review.',
              }
            }
          ]
        };
      }

      const isSwitch = state.faction && state.faction !== f;
      if (isSwitch && state.gold < 500) return {}; // Cannot afford switch

      const cats = FACTION_CATS[f] ?? [];
      const newContrib = isSwitch ? Math.floor(state.factionContribution / 2) : state.factionContribution;
      const newGold = isSwitch ? state.gold - 500 : state.gold;

      const step = state.onboardingStep;
      let newStep = step;
      if (STEP_ORDER.indexOf(step) < STEP_ORDER.indexOf('arena-trial')) {
        newStep = 'arena-trial';
      }

      return {
        faction: f,
        selectedCategories: cats,
        factionContribution: newContrib,
        gold: newGold,
        onboardingStep: newStep,
      };
    });
  },

  addFactionContribution: (points: number) =>
    set((state: BaseGameState) => ({ factionContribution: state.factionContribution + points })),

  setActiveLearningPath: (id: string | null) => set({ activeLearningPathId: id }),

  advanceLearningPath: (pathId: string, isCapstone = false) =>
    set((state: BaseGameState) => {
      const today = getTodayDateStr();
      const lastDate = (state.lastPathActivityDates as Record<string, string>)[pathId] ?? '';
      const curStreak = (state.pathStreaks as Record<string, number>)[pathId] ?? 0;

      // Compute yesterday string
      const yd = new Date();
      yd.setDate(yd.getDate() - 1);
      const yesterday = yd.toISOString().slice(0, 10);

      const alreadyToday = lastDate === today;
      const newStreak = alreadyToday
        ? curStreak                              // no change — already logged today
        : lastDate === yesterday
          ? curStreak + 1                        // consecutive day → extend streak
          : 1;                                   // gap or first day → reset

      // Capstone: +500 crypto + artifact roll
      let newInventory = state.inventory as string[];
      let cryptoBonus = 0;
      let goldBonus = alreadyToday ? 0 : 50;
      if (isCapstone) {
        cryptoBonus = 500;
        goldBonus += 50; // extra 50 gold on capstone
        const ROLLABLE_ARTIFACTS = ['ring_of_wisdom', 'js_scroll', 'react_crown'];
        const unowned = ROLLABLE_ARTIFACTS.filter(id => !newInventory.includes(id));
        if (unowned.length > 0) {
          const pick = unowned[Math.floor(Math.random() * unowned.length)];
          newInventory = [...newInventory, pick];
        }
      }

      return {
        learningPathProgress: {
          ...state.learningPathProgress,
          [pathId]: (state.learningPathProgress[pathId] ?? 0) + 1,
        },
        pathStreaks: {
          ...(state.pathStreaks as Record<string, number>),
          [pathId]: newStreak,
        },
        lastPathActivityDates: {
          ...(state.lastPathActivityDates as Record<string, string>),
          [pathId]: today,
        },
        gold: state.gold + goldBonus,
        crypto: state.crypto + cryptoBonus,
        inventory: newInventory,
      };
    }),

  setConceptMastery: (conceptId: string, score: number) =>
    set((state: BaseGameState) => ({
      conceptMastery: {
        ...state.conceptMastery,
        [conceptId]: Math.max((state.conceptMastery as Record<string, number>)[conceptId] ?? 0, score),
      },
    })),

  setConceptSelfAssessment: (conceptId: string, text: string) =>
    set((state: BaseGameState) => ({
      conceptSelfAssessments: {
        ...state.conceptSelfAssessments,
        [conceptId]: text,
      },
    })),

  setConceptQuizState: (conceptId: string, quizState: {
    questionIds: string[];
    quizIdx: number;
    results: boolean[];
    selectedOpts: string[];
    showAnswer: boolean;
    answersHistory?: string[][];
  }) =>
    set((state: BaseGameState) => ({
      conceptQuizStates: {
        ...state.conceptQuizStates,
        [conceptId]: quizState,
      },
    })),

  setConceptExamResult: (conceptId: string, result: {
    userAnswer: string;
    score: number;
    feedback: string;
    mentorExplanation: string;
  }) =>
    set((state: BaseGameState) => ({
      conceptExamResults: {
        ...state.conceptExamResults,
        [conceptId]: result,
      },
    })),

  resetConceptExamResult: (conceptId: string) =>
    set((state: BaseGameState) => {
      const copy = { ...state.conceptExamResults };
      delete copy[conceptId];
      return { conceptExamResults: copy };
    }),

  addConceptExamHistoryEntry: (conceptId: string, entry: {
    date: string;
    userAnswer: string;
    score: number;
    feedback: string;
  }) =>
    set((state: BaseGameState) => ({
      conceptExamHistory: {
        ...state.conceptExamHistory,
        [conceptId]: [...((state.conceptExamHistory as Record<string, typeof entry[]>)[conceptId] ?? []), entry],
      },
    })),

  addConceptSelfAssessmentHistoryEntry: (conceptId: string, entry: { date: string; text: string }) =>
    set((state: BaseGameState) => ({
      conceptSelfAssessmentHistory: {
        ...(state.conceptSelfAssessmentHistory as Record<string, typeof entry[]>),
        [conceptId]: [...((state.conceptSelfAssessmentHistory as Record<string, typeof entry[]>)[conceptId] ?? []), entry],
      },
    })),

  setCurrentQuestionId: (id: string | null) => set({ currentQuestionId: id }),

  incrementDailyConcepts: () =>
    set((state: BaseGameState) => {
      const today = getTodayDateStr();
      const sameDay = (state.dailyConceptsDate as string) === today;
      return {
        dailyConceptsDate: today,
        dailyConceptsStudied: sameDay ? (state.dailyConceptsStudied as number) + 1 : 1,
      };
    }),

  addExp: (amount: number) =>
    set((state: BaseGameState) => {
      let exp = state.exp + amount;
      let level = state.level;
      let showLevelUp = state.showLevelUp;
      while (exp >= EXP_PER_LEVEL) {
        exp -= EXP_PER_LEVEL;
        level += 1;
        showLevelUp = true;
      }
      let onboardingStep = state.onboardingStep;
      if (onboardingStep !== 'faction-select') {
        if (level >= 15 && STEP_ORDER.indexOf(onboardingStep) < STEP_ORDER.indexOf('graduated')) {
          onboardingStep = 'graduated';
        } else if (level >= 10 && STEP_ORDER.indexOf(onboardingStep) < STEP_ORDER.indexOf('advanced')) {
          onboardingStep = 'advanced';
        } else if (level >= 5 && STEP_ORDER.indexOf(onboardingStep) < STEP_ORDER.indexOf('expanding')) {
          onboardingStep = 'expanding';
        }
      }
      return { exp, level, showLevelUp, onboardingStep };
    }),

  setProblemCode: (problemId, code) =>
    set((state: BaseGameState) => ({
      problemCodes: {
        ...state.problemCodes,
        [problemId]: code,
      },
    })),

  // ── Season System ─────────────────────────────────────────────────────────

  claimSeasonReward: () =>
    set((state: BaseGameState) => {
      const today = new Date().toISOString().split('T')[0];
      const contrib = state.factionContribution;

      // Map contribution → personal tier
      const tier = contrib >= 2000 ? 1 : contrib >= 500 ? 2 : contrib >= 100 ? 3 : 4;
      const goldAward = tier === 1 ? 2000 : tier === 2 ? 800 : tier === 3 ? 300 : 50;

      // Determine winning faction: player wins T1, otherwise random
      const FACTION_IDS: FactionId[] = ['frontend', 'backend', 'devops', 'data_engineering', 'fullstack', 'demo'];
      const FACTION_NAMES: Record<FactionId, string> = {
        frontend: 'Frontend Federation',
        backend:  'Backend Brotherhood',
        devops:   'DevOps Division',
        data_engineering: 'Data Engineering (DE)',
        fullstack: 'Fullstack Freelancers',
        demo:      'Senior Developer (Demo)',
      };
      const playerFaction = state.faction as FactionId | null;
      const isElite = tier === 1 && !!playerFaction;
      const otherFactions = FACTION_IDS.filter(f => f !== playerFaction);
      const winnerFaction: FactionId = isElite
        ? playerFaction!
        : otherFactions[Math.floor(Math.random() * otherFactions.length)] ?? 'frontend';

      const playerWinsArtifact = isElite && winnerFaction === playerFaction;
      const artifactId = 'concurrent_crown';

      const historyEntry: SeasonHistoryEntry = {
        seasonId:          state.currentSeasonId as number,
        winnerFaction:     winnerFaction,
        winnerFactionName: FACTION_NAMES[winnerFaction] ?? winnerFaction,
        playerTier:        tier,
        goldAwarded:       goldAward,
        artifactAwarded:   playerWinsArtifact,
        endDate:           today,
      };

      return {
        gold:               state.gold + goldAward,
        currentSeasonId:    (state.currentSeasonId as number) + 1,
        seasonStartDate:    today,
        seasonRewardClaimed: false,  // new season → reward not yet claimable
        factionContribution: 0,
        seasonHistory:      [historyEntry, ...(state.seasonHistory as SeasonHistoryEntry[])],
        inventory:          playerWinsArtifact && !state.inventory.includes(artifactId)
          ? [...state.inventory, artifactId]
          : state.inventory,
      };
    }),

  // ── Grade System ───────────────────────────────────────────────────────────

  /**
   * Award the grade that corresponds to the given company interview.
   * Only advances by exactly one step — no grade skipping allowed.
   * Called from raidSlice.applyRaidResult when a company raid passes.
   */
  certifyGrade: (companyId: string) => {
    const state = get();
    const targetGrade = COMPANY_CERTIFIES_GRADE[companyId];
    if (!targetGrade) return;

    const currentIdx = GRADE_ORDER.indexOf(state.currentGrade);
    const targetIdx = GRADE_ORDER.indexOf(targetGrade);
    // Must be the immediate next grade — no skipping
    if (targetIdx !== currentIdx + 1) return;

    set({
      currentGrade: targetGrade,
      certifiedGrades: [...state.certifiedGrades, companyId],
      gradeUnlockedAt: { ...state.gradeUnlockedAt, [targetGrade]: Date.now() },
      // Hand over the rank-up reward + trigger the celebration overlay.
      gold: state.gold + (GRADE_REWARDS[targetGrade]?.certGold ?? 0),
      rankUpGrade: targetGrade,
    });
  },

  setCurrentGrade: (grade: GradeId) => set({ currentGrade: grade }),

  incrementBehavioralSessions: () =>
    set((state: BaseGameState) => ({
      behavioralSessionsCompleted: state.behavioralSessionsCompleted + 1,
    })),

  incrementSystemDesignSessions: () =>
    set((state: BaseGameState) => ({
      systemDesignSessionsCompleted: state.systemDesignSessionsCompleted + 1,
    })),

  incrementSession: (durationMs: number) =>
    set((state: BaseGameState) => ({
      sessionCount: (state.sessionCount ?? 0) + 1,
      totalPlaytimeMs: (state.totalPlaytimeMs ?? 0) + durationMs,
    })),

  startMockSession: (session: MockSession) => set({ activeMockSession: session }),

  submitMockAnswer: (roundIdx: number, qIdx: number, answer: string, score: number, feedback: string) =>
    set((state: BaseGameState) => {
      const s = state.activeMockSession;
      if (!s) return {};

      const rounds = s.rounds.map((r, ri) => {
        if (ri !== roundIdx) return r;
        const questions = r.questions.map((q, qi) =>
          qi === qIdx ? { ...q, answer, score, feedback } : q,
        );
        // Check if all questions in this round are answered
        const allDone = questions.every(q => q.score !== null);
        const roundScore = allDone
          ? Math.round(questions.reduce((sum, q) => sum + (q.score ?? 0), 0) / questions.length)
          : r.score;
        return {
          ...r,
          questions,
          status: allDone ? 'complete' : r.status,
          score: allDone ? roundScore : r.score,
        } as typeof r;
      });

      // Advance to next round if current round is done
      const currentRound = rounds[roundIdx];
      let currentRoundIdx = s.currentRoundIdx;
      let currentQuestionIdx = s.currentQuestionIdx;

      if (currentRound.status === 'complete') {
        const nextRoundIdx = roundIdx + 1;
        if (nextRoundIdx < rounds.length) {
          rounds[nextRoundIdx] = { ...rounds[nextRoundIdx], status: 'active' };
          currentRoundIdx = nextRoundIdx;
          currentQuestionIdx = 0;
        }
      } else {
        currentQuestionIdx = qIdx + 1;
      }

      return {
        activeMockSession: { ...s, rounds, currentRoundIdx, currentQuestionIdx },
      };
    }),

  completeMockSession: () => set({ activeMockSession: null }),

  abandonMockSession: () => set({ activeMockSession: null }),
});

export { selectTechDebt };
export type { PlayerSlice, EvaluationResultPayload, TrainingResultPayload };
