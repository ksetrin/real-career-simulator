import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameState } from '../../shared/store/types';
import { createAppSlice } from '../../entities/app/model/appSlice';
import { createArenaSlice } from '../../entities/arena/model/arenaSlice';
import { createPlayerSlice } from '../../entities/player/model/playerSlice';
import { createEconomySlice } from '../../entities/economy/model/economySlice';
import { createSettingsSlice } from '../../entities/settings/model/settingsSlice';
import { createArchiveSlice } from '../../entities/archive/model/archiveSlice';
import { createRaidSlice } from '../../entities/raid/model/raidSlice';
import { createSkillsSlice } from '../../entities/skills/model/skillsSlice';
import { createOnboardingSlice } from '../../entities/player/model/onboardingSlice';
import { COMPANIES } from '../../shared/constants';
import type { Offer } from '../../shared/types';

export const useGameStoreImpl = create<GameState>()(
  persist(
    (set, get, store) => {
      const app = createAppSlice(set, get, store);
      const arena = createArenaSlice(set, get, store);
      const player = createPlayerSlice(set, get, store);
      const economy = createEconomySlice(set, get, store);
      const settings = createSettingsSlice(set, get, store);
      const archive = createArchiveSlice(set, get, store);
      const raid = createRaidSlice(set, get, store);
      const skills = createSkillsSlice(set, get, store);
      const onboarding = createOnboardingSlice(set, get, store);

      return {
        ...app,
        ...arena,
        ...player,
        ...economy,
        ...settings,
        ...archive,
        ...raid,
        ...skills,
        ...onboarding,
        actions: {
          setCurrentView: app.setCurrentView,
          setPendingLabCategory: app.setPendingLabCategory,
          unlockSkill: skills.unlockSkill,
          contributeToSkill: skills.contributeToSkill,
          setUserAnswer: arena.setUserAnswer,
          setShowLevelUp: arena.setShowLevelUp,
          setRankUpGrade: arena.setRankUpGrade,
          setInventory: player.setInventory,
          applyEvaluationResult: player.applyEvaluationResult,
          applyTrainingResult: player.applyTrainingResult,
          checkDailyReset: player.checkDailyReset,
          skipCurrentQuestion: player.skipCurrentQuestion,
          toggleCategory: player.toggleCategory,
          rollNextQuestion: player.rollNextQuestion,
          setSelectedCategories: player.setSelectedCategories,
          setSelectedTiers: player.setSelectedTiers,
          completeDailyChallenge: player.completeDailyChallenge,
          checkDailyChallengeReset: player.checkDailyChallengeReset,
          performPrestige: player.performPrestige,
          setFaction: player.setFaction,
          addFactionContribution: player.addFactionContribution,
          setActiveLearningPath: player.setActiveLearningPath,
          advanceLearningPath: player.advanceLearningPath,
          markNarrativeSeen: player.markNarrativeSeen,
          setGold: economy.setGold,
          setCrypto: economy.setCrypto,
          setRaidTickets: economy.setRaidTickets,
          addGold: economy.addGold,
          deductGold: economy.deductGold,
          addCrypto: economy.addCrypto,
          deductCrypto: economy.deductCrypto,
          claimIdleGold: economy.claimIdleGold,
          upgradeJuniors: economy.upgradeJuniors,
          consumeFocus: economy.consumeFocus,
          resetFocus: economy.resetFocus,
          buyFocus: economy.buyFocus,
          equipOffer: economy.equipOffer,
          addOffer: economy.addOffer,
          removeOffer: economy.removeOffer,
          addPrPoints: economy.addPrPoints,
          convertPrToCrypto: economy.convertPrToCrypto,
          setActiveProviders: settings.setActiveProviders,
          setProviderKey: settings.setProviderKey,
          addProvider: settings.addProvider,
          updateProvider: settings.updateProvider,
          deleteProvider: settings.deleteProvider,
          setTargetRole: settings.setTargetRole,
          setTheme: settings.setTheme,
          setPressureModeEnabled: settings.setPressureModeEnabled,
          setVoiceEngine: settings.setVoiceEngine,
          setVoiceApiConfig: settings.setVoiceApiConfig,
          setVoiceLanguage: settings.setVoiceLanguage,
          setTransformersModelSize: settings.setTransformersModelSize,
          setTransformersModelDownloaded: settings.setTransformersModelDownloaded,
          setSoundEnabled: settings.setSoundEnabled,
          setSoundVolume: settings.setSoundVolume,
          setKeyboardSoundEnabled: settings.setKeyboardSoundEnabled,
          setFontScale: settings.setFontScale,
          setDefaultSessionRounds: settings.setDefaultSessionRounds,
          setTtsVoice: settings.setTtsVoice,
          setSelectedLog: archive.setSelectedLog,
          addArchiveEntry: archive.addArchiveEntry,
          burnArchiveEntry: archive.burnArchiveEntry,
          refactorArchiveEntry: archive.refactorArchiveEntry,
          forgiveTechDebt: archive.forgiveTechDebt,
          recordTelemetry: archive.recordTelemetry,
          applyRefactorResult: archive.applyRefactorResult,
          scheduleReview: archive.scheduleReview,
          setMentorExplanationForArchive: archive.setMentorExplanationForArchive,
          redrill: archive.redrill,
          permanentlyMaster: archive.permanentlyMaster,
          setRaidState: raid.setRaidState,
          setRaidUserAnswer: raid.setRaidUserAnswer,
          startRaid: raid.startRaid,
          startCompanyRaid: raid.startCompanyRaid,
          advanceRaid: raid.advanceRaid,
          beginRaidEvaluation: raid.beginRaidEvaluation,
          applyRaidResult: raid.applyRaidResult,
          claimRecoveryRefund: raid.claimRecoveryRefund,
          rerollRaid: raid.rerollRaid,
          setOnboardingStep: onboarding.setOnboardingStep,
          setConceptMastery: player.setConceptMastery,
          setConceptSelfAssessment: player.setConceptSelfAssessment,
          setConceptQuizState: player.setConceptQuizState,
          setConceptExamResult: player.setConceptExamResult,
          resetConceptExamResult: player.resetConceptExamResult,
          setCurrentQuestionId: player.setCurrentQuestionId,
          incrementDailyConcepts: player.incrementDailyConcepts,
          addExp: player.addExp,
          setProblemCode: player.setProblemCode,
          certifyGrade: player.certifyGrade,
          setCurrentGrade: player.setCurrentGrade,
          claimSeasonReward: player.claimSeasonReward,
          incrementBehavioralSessions: player.incrementBehavioralSessions,
          incrementSystemDesignSessions: player.incrementSystemDesignSessions,
          incrementSession: player.incrementSession,
          startMockSession: player.startMockSession,
          submitMockAnswer: player.submitMockAnswer,
          completeMockSession: player.completeMockSession,
          abandonMockSession: player.abandonMockSession,
          addConceptExamHistoryEntry: player.addConceptExamHistoryEntry,
          addConceptSelfAssessmentHistoryEntry: player.addConceptSelfAssessmentHistoryEntry,
          saveDailyQuizAnswer: player.saveDailyQuizAnswer,
          setDailyChallengePhase: player.setDailyChallengePhase,
          setPendingArenaEvaluation: player.setPendingArenaEvaluation,
          setDailyChallengeEvaluation: player.setDailyChallengeEvaluation,
        },
      } as GameState;
    },
    {
      name: 'iid_gamestate',
      partialize: (state: GameState) => {
        const out: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(state)) {
          if (key !== 'actions' && typeof value !== 'function') {
            out[key] = value;
          }
        }
        return out as unknown as GameState;
      },
      merge: (persistedState: unknown, currentState: GameState): GameState => {
        if (!persistedState) return currentState;
        const merged = Object.assign({}, currentState, persistedState as Partial<GameState>) as GameState;
        merged.actions = currentState.actions;
        for (const [key, val] of Object.entries(currentState)) {
          if (typeof val === 'function') {
            (merged as unknown as Record<string, unknown>)[key] = val;
          }
        }

        // Keep core primitive numbers typed and bound strictly (runtime schema verification/migration fallback)
        if (typeof merged.level !== 'number' || isNaN(merged.level) || merged.level < 1) merged.level = 1;
        if (typeof merged.exp !== 'number' || isNaN(merged.exp) || merged.exp < 0) merged.exp = 0;
        // Migrate legacy crypto → gold
        const legacy = merged as unknown as Record<string, unknown>;
        if (typeof legacy['crypto'] === 'number' && typeof merged.gold !== 'number') {
          merged.gold = legacy['crypto'] as number;
        }
        if (typeof merged.gold !== 'number' || isNaN(merged.gold) || merged.gold < 0) merged.gold = 0;
        if (typeof merged.crypto !== 'number' || isNaN(merged.crypto) || merged.crypto < 0) merged.crypto = 0;
        if (typeof merged.raidTickets !== 'number' || isNaN(merged.raidTickets) || merged.raidTickets < 0) merged.raidTickets = 0;
        if (!Array.isArray(merged.selectedCategories)) merged.selectedCategories = [];
        if (!Array.isArray(merged.selectedTiers)) merged.selectedTiers = [];
        if (typeof merged.currentQuestionId !== 'string' && merged.currentQuestionId !== null) merged.currentQuestionId = null;
        if (!Array.isArray(merged.seenQuestionsToday)) merged.seenQuestionsToday = [];
        if (typeof merged.lastPlayedDate !== 'string') merged.lastPlayedDate = '';

        // Migrate legacy string[] offers to structured Offer[] inventory
        if (Array.isArray(merged.offers) && merged.offers.length > 0 && typeof merged.offers[0] === 'string') {
          const legacyOfferIds = merged.offers as unknown as string[];
          const migratedOffers: Offer[] = [];

          legacyOfferIds.forEach(offerId => {
            const company = COMPANIES.find(c => c.id === offerId);
            if (company) {
              migratedOffers.push({
                id: crypto.randomUUID(),
                companyName: company.name,
                rarity: 'Common',
                multipliers: {
                  exp: company.offerMultiplier,
                  gold: company.offerMultiplier,
                },
                techDebtPenalty: 0,
              });
            }
          });

          merged.offers = migratedOffers;
        }

        if (!Array.isArray(merged.offers)) merged.offers = [];
        if (merged.activeOffer === undefined) merged.activeOffer = null;
        if (merged.rolledOffer === undefined) merged.rolledOffer = null;
        if (typeof merged.prPoints !== 'number' || isNaN(merged.prPoints)) merged.prPoints = 0;
        if (!Array.isArray(merged.prPointsHistory)) merged.prPointsHistory = [];
        if (!Array.isArray(merged.unlockedSkills)) merged.unlockedSkills = [];
        if (!merged.skillProgress || typeof merged.skillProgress !== 'object') merged.skillProgress = {};
        if (!Array.isArray(merged.seenNarrativeScenes)) merged.seenNarrativeScenes = [];
        if (typeof merged.lastPlayedAt !== 'number' || isNaN(merged.lastPlayedAt)) merged.lastPlayedAt = 0;
        if (!merged.problemCodes) merged.problemCodes = {};
        if (!merged.conceptSelfAssessments || typeof merged.conceptSelfAssessments !== 'object') merged.conceptSelfAssessments = {};
        if (!merged.conceptQuizStates || typeof merged.conceptQuizStates !== 'object') merged.conceptQuizStates = {};
        if (!merged.conceptExamResults || typeof merged.conceptExamResults !== 'object') merged.conceptExamResults = {};
        if (!merged.pathStreaks || typeof merged.pathStreaks !== 'object') merged.pathStreaks = {};
        if (!merged.lastPathActivityDates || typeof merged.lastPathActivityDates !== 'object') merged.lastPathActivityDates = {};
        if (merged.dailyPathCheckIn === undefined) merged.dailyPathCheckIn = false;
        if (typeof merged.dailyPathCheckInDate !== 'string') merged.dailyPathCheckInDate = '';
        if (!Array.isArray(merged.rejectedInterviews)) merged.rejectedInterviews = [];
        if (typeof merged.currentSeasonId !== 'number') merged.currentSeasonId = 3;
        if (typeof merged.seasonStartDate !== 'string') merged.seasonStartDate = '';
        if (merged.seasonRewardClaimed === undefined) merged.seasonRewardClaimed = false;
        if (!Array.isArray(merged.seasonHistory)) merged.seasonHistory = [];
        if (merged.dailyQuizProgress === undefined) merged.dailyQuizProgress = null;
        if (merged.pendingArenaEvaluation === undefined) merged.pendingArenaEvaluation = null;
        if (merged.dailyChallengeEvaluation === undefined) merged.dailyChallengeEvaluation = null;

        // Adaptive ELO migration
        if (typeof merged.playerElo !== 'number' || isNaN(merged.playerElo)) merged.playerElo = 1200;
        if (!merged.questionElos || typeof merged.questionElos !== 'object') merged.questionElos = {};
        if (!merged.questionLastAnswered || typeof merged.questionLastAnswered !== 'object') merged.questionLastAnswered = {};

        // Grade system migration
        if (!merged.currentGrade) merged.currentGrade = 'ungraded';
        if (!Array.isArray(merged.certifiedGrades)) merged.certifiedGrades = [];
        if (!merged.gradeUnlockedAt || typeof merged.gradeUnlockedAt !== 'object') merged.gradeUnlockedAt = {};
        if (typeof merged.behavioralSessionsCompleted !== 'number') merged.behavioralSessionsCompleted = 0;
        if (typeof merged.systemDesignSessionsCompleted !== 'number') merged.systemDesignSessionsCompleted = 0;
        if (merged.roleLastChangedAt === undefined) merged.roleLastChangedAt = null;
        if (typeof merged.sessionCount !== 'number') merged.sessionCount = 0;
        if (typeof merged.totalPlaytimeMs !== 'number') merged.totalPlaytimeMs = 0;
        if (merged.activeMockSession === undefined) merged.activeMockSession = null;
        if (merged.raidRerolled === undefined) merged.raidRerolled = false;

        // Backward compat: existing players who already chose a faction graduate onboarding
        if (merged.faction) {
          const totalLogs = Array.isArray(merged.archiveLogs) ? merged.archiveLogs.length : 0;
          const lvl = typeof merged.level === 'number' ? merged.level : 1;
          if (lvl >= 15) merged.onboardingStep = 'graduated';
          else if (lvl >= 10) merged.onboardingStep = 'advanced';
          else if (lvl >= 5) merged.onboardingStep = 'expanding';
          else if (totalLogs >= 3) merged.onboardingStep = 'base-unlocked';
          else merged.onboardingStep = 'arena-trial';
        } else if (!merged.onboardingStep) {
          merged.onboardingStep = 'faction-select';
        }

        if (!['vault', 'milky-way', 'bakelite', 'observatory-2', 'bakelite-2'].includes(merged.theme)) {
          merged.theme = 'vault';
        }

        if (merged.soundEnabled === undefined) merged.soundEnabled = true;
        if (merged.soundVolume === undefined) merged.soundVolume = 50;
        if (merged.keyboardSoundEnabled === undefined) merged.keyboardSoundEnabled = true;
        if (merged.fontScale === undefined) merged.fontScale = 'normal';
        if (merged.ttsVoice === undefined) merged.ttsVoice = '';

        return merged;
      },
    },
  ),
);
