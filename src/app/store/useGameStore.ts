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
import { getInitialStateFromOldKeys } from '../../shared/utils/storageMigration';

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
      const legacy = getInitialStateFromOldKeys();

      return {
        ...app,
        ...arena,
        ...player,
        ...economy,
        ...settings,
        ...archive,
        ...raid,
        ...legacy,
        actions: {
          setCurrentView: app.setCurrentView,
          setUserAnswer: arena.setUserAnswer,
          setShowLevelUp: arena.setShowLevelUp,
          setMentorExplanation: arena.setMentorExplanation,
          setInventory: player.setInventory,
          applyEvaluationResult: player.applyEvaluationResult,
          applyTrainingResult: player.applyTrainingResult,
          checkDailyReset: player.checkDailyReset,
          skipCurrentQuestion: player.skipCurrentQuestion,
          toggleCategory: player.toggleCategory,
          rollNextQuestion: player.rollNextQuestion,
          setCrystals: economy.setCrystals,
          setRaidTickets: economy.setRaidTickets,
          addCrystals: economy.addCrystals,
          deductCrystals: economy.deductCrystals,
          claimIdleCrystals: economy.claimIdleCrystals,
          upgradeJuniors: economy.upgradeJuniors,
          consumeFocus: economy.consumeFocus,
          resetFocus: economy.resetFocus,
          setActiveProviders: settings.setActiveProviders,
          setProviderKey: settings.setProviderKey,
          addProvider: settings.addProvider,
          updateProvider: settings.updateProvider,
          deleteProvider: settings.deleteProvider,
          setSelectedLog: archive.setSelectedLog,
          burnArchiveEntry: archive.burnArchiveEntry,
          refactorArchiveEntry: archive.refactorArchiveEntry,
          forgiveTechDebt: archive.forgiveTechDebt,
          recordTelemetry: archive.recordTelemetry,
          applyRefactorResult: archive.applyRefactorResult,
          setRaidState: raid.setRaidState,
          setRaidUserAnswer: raid.setRaidUserAnswer,
          startRaid: raid.startRaid,
          startCompanyRaid: raid.startCompanyRaid,
          advanceRaid: raid.advanceRaid,
          beginRaidEvaluation: raid.beginRaidEvaluation,
          applyRaidResult: raid.applyRaidResult,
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
        if (typeof merged.crystals !== 'number' || isNaN(merged.crystals) || merged.crystals < 0) merged.crystals = 0;
        if (typeof merged.raidTickets !== 'number' || isNaN(merged.raidTickets) || merged.raidTickets < 0) merged.raidTickets = 0;
        if (!Array.isArray(merged.selectedCategories)) merged.selectedCategories = [];
        if (typeof merged.currentQuestionId !== 'string' && merged.currentQuestionId !== null) merged.currentQuestionId = null;
        if (!Array.isArray(merged.seenQuestionsToday)) merged.seenQuestionsToday = [];
        if (typeof merged.lastPlayedDate !== 'string') merged.lastPlayedDate = '';
        return merged;
      },
    },
  ),
);
