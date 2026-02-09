import type { StateCreator } from 'zustand';
import type { Question, Evaluation, Offer, FactionId, GradeId } from '../../../shared/types';
import type { BaseGameState, PlayerSlice, EvaluationResultPayload, TrainingResultPayload, OnboardingStep, SeasonHistoryEntry, MockSession } from '../../../shared/store/types';
import { COMPANY_CERTIFIES_GRADE, GRADE_ORDER } from '../../../shared/constants/gradeSystem';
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
import questionsData from '../../../data/questions';
import { selectTechDebt } from '../../archive/model/archiveSlice';
import { selectSkillEffects } from '../../skills/model/skillsSlice';
import { getTodayDateStr } from '../lib/dailyChallenge';
import { getWeightedQuestion } from '../lib/adaptiveSelection';

const allQuestions = questionsData as Question[];

import { FACTION_CATS } from '../../../shared/constants/factions';
import { PATH_POOL_BIASES } from '../../../shared/constants/learningPaths';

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

  setCurrentQuestionId: (id: string | null) => set({ currentQuestionId: id }),

  conceptExplanations: {},

  setConceptExplanation: (conceptId: string, explanation: string) =>
    set((state: BaseGameState) => ({
      conceptExplanations: {
        ...(state.conceptExplanations as Record<string, string>),
        [conceptId]: explanation,
      },
    })),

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
      return { exp, level, showLevelUp };
    }),

  setProblemCode: (problemId, code) =>
    set((state: BaseGameState) => ({
      problemCodes: {
        ...state.problemCodes,
        [problemId]: code,
      },
    })),

  setProblemEvaluation: (problemId, evalResult) =>
    set((state: BaseGameState) => ({
      problemEvaluations: {
        ...state.problemEvaluations,
        [problemId]: evalResult,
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
      const FACTION_IDS: FactionId[] = ['frontend', 'backend', 'devops', 'fullstack'];
      const FACTION_NAMES: Record<FactionId, string> = {
        frontend: 'Frontend Federation',
        backend:  'Backend Brotherhood',
        devops:   'DevOps Division',
        fullstack: 'Fullstack Freelancers',
      };
      const playerFaction = state.faction as FactionId | null;
      const isElite = tier === 1 && !!playerFaction;
      const winnerFaction: FactionId = isElite
        ? playerFaction!
        : FACTION_IDS.filter(f => f !== playerFaction)[
            Math.floor(Math.random() * (playerFaction ? 3 : 4))
          ] ?? 'frontend';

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
