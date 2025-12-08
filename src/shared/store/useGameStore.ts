import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Skills, LLMProvider, TelemetryState } from '../types';
import { DEFAULT_SKILLS } from '../constants';
import { createAppSlice, type AppSlice } from '../../entities/app/model/appSlice';
import { createArenaSlice, type ArenaSlice } from '../../entities/arena/model/arenaSlice';
import { createPlayerSlice, type PlayerSlice } from '../../entities/player/model/playerSlice';
import { createEconomySlice, type EconomySlice } from '../../entities/economy/model/economySlice';
import { createSettingsSlice, type SettingsSlice } from '../../entities/settings/model/settingsSlice';
import { createArchiveSlice, type ArchiveSlice } from '../../entities/archive/model/archiveSlice';
import { createRaidSlice, type RaidSlice } from '../../entities/raid/model/raidSlice';

// Re-export selectors for backward compatibility — views import these from this path
export { selectAvailableQuestions, selectCurrentQuestion, selectExpInfo } from '../../entities/player/model/playerSlice';
export { selectCurrentFocus, selectUnclaimedCrystals } from '../../entities/economy/model/economySlice';
export { selectTechDebt } from '../../entities/archive/model/archiveSlice';

export interface GameStoreActions {
  // app
  setCurrentView: AppSlice['setCurrentView'];
  // arena
  setUserAnswer: ArenaSlice['setUserAnswer'];
  setShowLevelUp: ArenaSlice['setShowLevelUp'];
  // player
  setInventory: PlayerSlice['setInventory'];
  handleEvaluate: PlayerSlice['handleEvaluate'];
  handleClaim: PlayerSlice['handleClaim'];
  handleTrainingClaim: PlayerSlice['handleTrainingClaim'];
  checkDailyReset: PlayerSlice['checkDailyReset'];
  // economy
  setCrystals: EconomySlice['setCrystals'];
  setRaidTickets: EconomySlice['setRaidTickets'];
  claimIdleCrystals: EconomySlice['claimIdleCrystals'];
  upgradeJuniors: EconomySlice['upgradeJuniors'];
  consumeFocus: EconomySlice['consumeFocus'];
  resetFocus: EconomySlice['resetFocus'];
  // settings
  setActiveProviders: SettingsSlice['setActiveProviders'];
  setProviderKey: SettingsSlice['setProviderKey'];
  addProvider: SettingsSlice['addProvider'];
  updateProvider: SettingsSlice['updateProvider'];
  deleteProvider: SettingsSlice['deleteProvider'];
  // archive
  setSelectedLog: ArchiveSlice['setSelectedLog'];
  setRefactorEvaluation: ArchiveSlice['setRefactorEvaluation'];
  burnArchiveEntry: ArchiveSlice['burnArchiveEntry'];
  refactorArchiveEntry: ArchiveSlice['refactorArchiveEntry'];
  forgiveTechDebt: ArchiveSlice['forgiveTechDebt'];
  recordTelemetry: ArchiveSlice['recordTelemetry'];
  refactorEvaluate: ArchiveSlice['refactorEvaluate'];
  // raid
  setRaidState: RaidSlice['setRaidState'];
  setRaidUserAnswer: RaidSlice['setRaidUserAnswer'];
  startRaid: RaidSlice['startRaid'];
  startCompanyRaid: RaidSlice['startCompanyRaid'];
  submitRaidQuestion: RaidSlice['submitRaidQuestion'];
}

export type GameState = AppSlice & ArenaSlice & PlayerSlice & EconomySlice & SettingsSlice & ArchiveSlice & RaidSlice & {
  actions: GameStoreActions;
};

// Legacy migration: reads discrete localStorage keys written before the persist middleware existed
const getInitialStateFromOldKeys = () => {
  const exp = parseInt(localStorage.getItem('iid_exp') || '0', 10);
  const level = parseInt(localStorage.getItem('iid_level') || '1', 10);
  const currentIdx = parseInt(localStorage.getItem('iid_idx') || '0', 10);

  let skills: Skills = DEFAULT_SKILLS;
  try { skills = { ...DEFAULT_SKILLS, ...JSON.parse(localStorage.getItem('iid_skills') || 'null') }; } catch {}

  let focusHistory: number[] = [];
  try { focusHistory = JSON.parse(localStorage.getItem('iid_focus_history') || 'null') || []; } catch {}

  const streak = parseInt(localStorage.getItem('iid_streak') || '1', 10);
  const lastPlayedDate = localStorage.getItem('iid_last_date') || '';
  const crystals = parseInt(localStorage.getItem('iid_crystals') || '0', 10);
  const raidTickets = parseInt(localStorage.getItem('iid_raid_tickets') || '0', 10);

  let clearedQuestions: string[] = [];
  try { clearedQuestions = JSON.parse(localStorage.getItem('iid_cleared_questions') || 'null') || []; } catch {}

  const juniorLevel = parseInt(localStorage.getItem('iid_junior_level') || '1', 10);
  const lastClaimTimestamp = parseInt(localStorage.getItem('iid_last_claim_timestamp') || Date.now().toString(), 10);

  let inventory: string[] = [];
  try { inventory = JSON.parse(localStorage.getItem('iid_inventory') || 'null') || []; } catch {}

  let archiveLogs = [];
  try { archiveLogs = JSON.parse(localStorage.getItem('iid_archive') || 'null') || []; } catch {}

  let offers: string[] = [];
  try { offers = JSON.parse(localStorage.getItem('iid_offers') || 'null') || []; } catch {}

  let providerKeys: Record<string, string> = {};
  try { providerKeys = JSON.parse(localStorage.getItem('iid_provider_keys') || 'null') || {}; } catch {}

  let activeProviders = ['groq'];
  try { activeProviders = JSON.parse(localStorage.getItem('iid_active_providers') || 'null') || ['groq']; } catch {}

  const defaultProvider: LLMProvider = {
    id: 'groq',
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'qwen/qwen3-32b',
    requiresKey: true,
  };
  let providers: LLMProvider[] = [defaultProvider];
  try {
    const parsed = JSON.parse(localStorage.getItem('iid_dynamic_providers') || 'null');
    if (Array.isArray(parsed) && parsed.length > 0) providers = parsed;
  } catch {}

  const emptyTelemetry: TelemetryState = { totalEffectiveTokens: 0, providerTokens: {}, milestones: [], affinities: [] };
  let telemetry: TelemetryState = emptyTelemetry;
  try { telemetry = JSON.parse(localStorage.getItem('iid_telemetry') || 'null') || emptyTelemetry; } catch {}

  return {
    exp, level, currentIdx, skills, focusHistory, streak, lastPlayedDate,
    crystals, raidTickets, clearedQuestions, juniorLevel, lastClaimTimestamp,
    inventory, archiveLogs, offers, providerKeys, activeProviders, providers, telemetry,
  };
};

export const useGameStore = create<GameState>()(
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
        // Legacy keys override slice defaults; persist.merge will further override if iid_gamestate exists
        ...legacy,
        actions: {
          setCurrentView: app.setCurrentView,
          setUserAnswer: arena.setUserAnswer,
          setShowLevelUp: arena.setShowLevelUp,
          setInventory: player.setInventory,
          handleEvaluate: player.handleEvaluate,
          handleClaim: player.handleClaim,
          handleTrainingClaim: player.handleTrainingClaim,
          checkDailyReset: player.checkDailyReset,
          setCrystals: economy.setCrystals,
          setRaidTickets: economy.setRaidTickets,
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
          setRefactorEvaluation: archive.setRefactorEvaluation,
          burnArchiveEntry: archive.burnArchiveEntry,
          refactorArchiveEntry: archive.refactorArchiveEntry,
          forgiveTechDebt: archive.forgiveTechDebt,
          recordTelemetry: archive.recordTelemetry,
          refactorEvaluate: archive.refactorEvaluate,
          setRaidState: raid.setRaidState,
          setRaidUserAnswer: raid.setRaidUserAnswer,
          startRaid: raid.startRaid,
          startCompanyRaid: raid.startCompanyRaid,
          submitRaidQuestion: raid.submitRaidQuestion,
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
        return out as GameState;
      },
      merge: (persistedState: unknown, currentState: GameState): GameState => {
        if (!persistedState) return currentState;
        const merged = Object.assign({}, currentState, persistedState as Partial<GameState>) as GameState;

        // Restore all functions and the actions object from currentState
        merged.actions = currentState.actions;
        for (const [key, val] of Object.entries(currentState)) {
          if (typeof val === 'function') {
            (merged as Record<string, unknown>)[key] = val;
          }
        }

        // Sanitize critical numbers to prevent NaN / invalid state
        if (typeof merged.level !== 'number' || isNaN(merged.level) || merged.level < 1) merged.level = 1;
        if (typeof merged.currentIdx !== 'number' || isNaN(merged.currentIdx) || merged.currentIdx < 0) merged.currentIdx = 0;
        if (typeof merged.exp !== 'number' || isNaN(merged.exp) || merged.exp < 0) merged.exp = 0;
        if (typeof merged.crystals !== 'number' || isNaN(merged.crystals) || merged.crystals < 0) merged.crystals = 0;
        if (typeof merged.raidTickets !== 'number' || isNaN(merged.raidTickets) || merged.raidTickets < 0) merged.raidTickets = 0;

        return merged;
      },
    },
  ),
);
