import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import questionsData from '../../data/questions';
import type { 
  Question, 
  Evaluation, 
  Skills, 
  ArchiveEntry, 
  RaidState, 
  ViewType,
  LLMProvider,
  TelemetryState
} from '../types';
import { 
  DEFAULT_SKILLS, 
  ARTIFACTS,
  COMPANIES
} from '../constants';
import {
  MAX_FOCUS_CAPACITY,
  FOCUS_WINDOW_MS,
  SCORE_PERFECT_THRESHOLD,
  SCORE_ACCEPTABLE_THRESHOLD,
  CRYSTAL_REWARD_PERFECT,
  CRYSTAL_REWARD_ACCEPTABLE,
  TECH_DEBT_THRESHOLD,
  TECH_DEBT_FORGIVENESS_COUNT,
  REFACTOR_CRYSTAL_REWARD,
  FIRST_CLEAR_CRYSTAL_BONUS,
  JUNIOR_BASE_PRODUCTION_RATE,
  JUNIOR_UPGRADE_BASE_COST,
  JUNIOR_UPGRADE_COST_MULTIPLIER
} from '../constants/economy';
import { 
  evaluateWithOracle, 
  evaluateRaidWithOracle 
} from '../api/oracle';

const allQuestions = questionsData as Question[];

export interface GameStoreState {
  // Navigation
  currentView: ViewType;

  // Provider State
  providers: LLMProvider[];
  providerKeys: Record<string, string>;
  activeProviders: string[];

  // Global State
  exp: number;
  level: number;
  currentIdx: number;
  
  // Skills
  skills: Skills;

  // Habit State
  focusHistory: number[];
  streak: number;
  lastPlayedDate: string;

  // Economy
  crystals: number;
  raidTickets: number;
  clearedQuestions: string[];
  juniorLevel: number;
  lastClaimTimestamp: number;

  // Artifacts
  inventory: string[];

  // Archive
  archiveLogs: ArchiveEntry[];
  selectedLog: ArchiveEntry | null;

  // Career Mode
  offers: string[];

  // Raid State
  raidState: RaidState;
  raidQuestions: Question[];
  raidAnswers: string[];
  raidCurrentIdx: number;
  raidResult: Evaluation | null;
  raidUserAnswer: string;
  targetCompanyId: string | null;

  // Telemetry
  telemetry: TelemetryState;

  // Arena/Standard answering State
  userAnswer: string;
  isAnalyzing: boolean;
  evaluation: Evaluation | null;
  error: string | null;
  showLevelUp: boolean;

  // Refactoring Forge states
  refactorEvaluation: Evaluation | null;
  isRefactoringAnalyzing: boolean;
  refactorError: string | null;
}

export interface GameStoreActions {
  setCurrentView: (view: ViewType) => void;
  setSelectedLog: (log: ArchiveEntry | null) => void;
  setRaidState: (state: RaidState) => void;
  setRaidUserAnswer: (ans: string | ((prev: string) => string)) => void;
  setUserAnswer: (ans: string | ((prev: string) => string)) => void;
  setShowLevelUp: (show: boolean) => void;
  setRefactorEvaluation: (evalObj: Evaluation | null) => void;
  
  // Dynamic Updaters supporting callbacks
  setCrystals: (val: number | ((prev: number) => number)) => void;
  setRaidTickets: (val: number | ((prev: number) => number)) => void;
  setInventory: (val: string[] | ((prev: string[]) => string[])) => void;
  setActiveProviders: (providers: string[]) => void;
  setProviderKey: (providerId: string, key: string) => void;

  // Dynamic Provider Actions
  addProvider: (provider: LLMProvider) => void;
  updateProvider: (id: string, updatedFields: Partial<LLMProvider>) => void;
  deleteProvider: (id: string) => void;

  // Actions
  claimIdleCrystals: () => void;
  upgradeJuniors: () => void;
  consumeFocus: () => void;
  resetFocus: (count: number) => void;
  burnArchiveEntry: (id: string) => void;
  refactorArchiveEntry: (id: string) => void;
  forgiveTechDebt: () => void;
  recordTelemetry: (providerId: string | undefined, rawTokens: number | undefined, score: number) => void;
  refactorEvaluate: (logId: string, newAnswer: string) => Promise<void>;
  handleEvaluate: () => Promise<void>;
  handleClaim: () => void;
  handleTrainingClaim: (isCorrect: boolean, category: string) => void;
  startRaid: () => void;
  startCompanyRaid: (companyId: string) => void;
  submitRaidQuestion: () => Promise<void>;
  checkDailyReset: () => void;
}

export type GameStore = GameStoreState & GameStoreActions & { actions: GameStoreActions };

// Graceful fallback parser loading discrete keys from localStorage if Zustand's monolith key doesn't exist yet
const getInitialStateFromOldKeys = (): GameStoreState => {
  const exp = parseInt(localStorage.getItem('iid_exp') || '0', 10);
  const level = parseInt(localStorage.getItem('iid_level') || '1', 10);
  const currentIdx = parseInt(localStorage.getItem('iid_idx') || '0', 10);
  
  let skills = DEFAULT_SKILLS;
  const savedSkills = localStorage.getItem('iid_skills');
  if (savedSkills) {
    try { skills = { ...DEFAULT_SKILLS, ...JSON.parse(savedSkills) }; } catch {}
  }
  
  let focusHistory: number[] = [];
  const savedFocus = localStorage.getItem('iid_focus_history');
  if (savedFocus) {
    try { focusHistory = JSON.parse(savedFocus); } catch {}
  }
  
  const streak = parseInt(localStorage.getItem('iid_streak') || '1', 10);
  const lastPlayedDate = localStorage.getItem('iid_last_date') || '';
  const crystals = parseInt(localStorage.getItem('iid_crystals') || '0', 10);
  const raidTickets = parseInt(localStorage.getItem('iid_raid_tickets') || '0', 10);
  
  let clearedQuestions: string[] = [];
  const savedCleared = localStorage.getItem('iid_cleared_questions');
  if (savedCleared) {
    try { clearedQuestions = JSON.parse(savedCleared); } catch {}
  }
  
  const juniorLevel = parseInt(localStorage.getItem('iid_junior_level') || '1', 10);
  const lastClaimTimestamp = parseInt(localStorage.getItem('iid_last_claim_timestamp') || Date.now().toString(), 10);
  
  let inventory: string[] = [];
  const savedInv = localStorage.getItem('iid_inventory');
  if (savedInv) {
    try { inventory = JSON.parse(savedInv); } catch {}
  }
  
  let archiveLogs: ArchiveEntry[] = [];
  const savedArchive = localStorage.getItem('iid_archive');
  if (savedArchive) {
    try { archiveLogs = JSON.parse(savedArchive); } catch {}
  }
  
  let offers: string[] = [];
  const savedOffers = localStorage.getItem('iid_offers');
  if (savedOffers) {
    try { offers = JSON.parse(savedOffers); } catch {}
  }
  
  let providerKeys: Record<string, string> = {};
  const savedKeys = localStorage.getItem('iid_provider_keys');
  if (savedKeys) {
    try { providerKeys = JSON.parse(savedKeys); } catch {}
  }
  
  let activeProviders = ['groq'];
  const savedActive = localStorage.getItem('iid_active_providers');
  if (savedActive) {
    try { activeProviders = JSON.parse(savedActive); } catch {}
  }
  
  let providers: LLMProvider[] = [{ 
    id: 'groq', 
    name: 'Groq', 
    baseUrl: 'https://api.groq.com/openai/v1/chat/completions', 
    defaultModel: 'qwen/qwen3-32b', 
    requiresKey: true 
  }];
  const savedProviders = localStorage.getItem('iid_dynamic_providers');
  if (savedProviders) {
    try {
      const parsed = JSON.parse(savedProviders);
      if (Array.isArray(parsed) && parsed.length > 0) providers = parsed;
    } catch {}
  }
  
  let telemetry: TelemetryState = {
    totalEffectiveTokens: 0,
    providerTokens: {},
    milestones: [],
    affinities: []
  };
  const savedTelemetry = localStorage.getItem('iid_telemetry');
  if (savedTelemetry) {
    try { telemetry = JSON.parse(savedTelemetry); } catch {}
  }
  
  return {
    currentView: 'dashboard',
    providers,
    providerKeys,
    activeProviders,
    exp,
    level,
    currentIdx,
    skills,
    focusHistory,
    streak,
    lastPlayedDate,
    crystals,
    raidTickets,
    clearedQuestions,
    juniorLevel,
    lastClaimTimestamp,
    inventory,
    archiveLogs,
    selectedLog: null,
    offers,
    raidState: 'inactive',
    raidQuestions: [],
    raidAnswers: [],
    raidCurrentIdx: 0,
    raidResult: null,
    raidUserAnswer: '',
    targetCompanyId: null,
    telemetry,
    userAnswer: '',
    isAnalyzing: false,
    evaluation: null,
    error: null,
    showLevelUp: false,
    refactorEvaluation: null,
    isRefactoringAnalyzing: false,
    refactorError: null
  };
};

export const useGameStore = create<GameStore>()(
  persist(
    (
      set: (
        partial: GameStore | Partial<GameStore> | ((state: GameStore) => GameStore | Partial<GameStore>),
        replace?: false
      ) => void,
      get: () => GameStore
    ) => {
      const initialState = getInitialStateFromOldKeys();

      const actions: GameStoreActions = {
        setCurrentView: (view) => set({ currentView: view }),
        setSelectedLog: (log) => set({ selectedLog: log }),
        setRaidState: (state) => set({ raidState: state }),
        setRaidUserAnswer: (val) => set((state) => ({
          raidUserAnswer: typeof val === 'function' ? val(state.raidUserAnswer) : val
        })),
        setUserAnswer: (val) => set((state) => ({
          userAnswer: typeof val === 'function' ? val(state.userAnswer) : val
        })),
        setShowLevelUp: (show) => set({ showLevelUp: show }),
        setRefactorEvaluation: (evalObj) => set({ refactorEvaluation: evalObj }),

        setCrystals: (val) => set((state) => ({
          crystals: typeof val === 'function' ? val(state.crystals) : val
        })),
        setRaidTickets: (val) => set((state) => ({
          raidTickets: typeof val === 'function' ? val(state.raidTickets) : val
        })),
        setInventory: (val) => set((state) => ({
          inventory: typeof val === 'function' ? val(state.inventory) : val
        })),
        setActiveProviders: (providers) => set({ activeProviders: providers }),
        setProviderKey: (providerId, key) => set((state) => ({
          providerKeys: { ...state.providerKeys, [providerId]: key }
        })),

        addProvider: (provider) => set((state) => {
          const id = crypto.randomUUID();
          return { providers: [...state.providers, { ...provider, id }] };
        }),
        updateProvider: (id, updatedFields) => set((state) => ({
          providers: state.providers.map(p => p.id === id ? { ...p, ...updatedFields } : p)
        })),
        deleteProvider: (id) => set((state) => ({
          providers: state.providers.filter(p => p.id !== id),
          activeProviders: state.activeProviders.filter(pId => pId !== id)
        })),

        claimIdleCrystals: () => set((state) => {
          const hoursPassed = Math.min(12, (Date.now() - state.lastClaimTimestamp) / 3600000);
          const amount = Math.floor(hoursPassed * JUNIOR_BASE_PRODUCTION_RATE * state.juniorLevel);
          return {
            crystals: state.crystals + amount,
            lastClaimTimestamp: Date.now()
          };
        }),

        upgradeJuniors: () => set((state) => {
          const cost = Math.round(JUNIOR_UPGRADE_BASE_COST * Math.pow(JUNIOR_UPGRADE_COST_MULTIPLIER, state.juniorLevel));
          if (state.crystals >= cost) {
            const hoursPassed = Math.min(12, (Date.now() - state.lastClaimTimestamp) / 3600000);
            const unclaimed = Math.floor(hoursPassed * JUNIOR_BASE_PRODUCTION_RATE * state.juniorLevel);
            return {
              crystals: state.crystals - cost + unclaimed,
              lastClaimTimestamp: Date.now(),
              juniorLevel: state.juniorLevel + 1
            };
          }
          return {};
        }),

        consumeFocus: () => set((state) => {
          const now = Date.now();
          const recent = state.focusHistory.filter(t => now - t < FOCUS_WINDOW_MS);
          return {
            focusHistory: [...recent, now].slice(-MAX_FOCUS_CAPACITY)
          };
        }),

        resetFocus: (count) => set((state) => {
          const sorted = [...state.focusHistory].sort((a, b) => a - b);
          return {
            focusHistory: sorted.slice(count)
          };
        }),

        burnArchiveEntry: (id) => set((state) => ({
          archiveLogs: state.archiveLogs.filter(log => log.id !== id)
        })),

        refactorArchiveEntry: (id) => set((state) => ({
          archiveLogs: state.archiveLogs.map(log => log.id === id ? { ...log, refactored: true } : log)
        })),

        forgiveTechDebt: () => set((state) => {
          const unRefactored = state.archiveLogs
            .filter(log => log.type !== 'raid' && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, TECH_DEBT_FORGIVENESS_COUNT);
          
          const unRefactoredIds = new Set(unRefactored.map(log => log.id));
          return {
            archiveLogs: state.archiveLogs.filter(log => !unRefactoredIds.has(log.id))
          };
        }),

        recordTelemetry: (providerId, rawTokens, score) => set((state) => {
          if (!providerId || rawTokens === undefined) return {};
          const providerName = state.providers.find(p => p.id === providerId)?.name || providerId;
          const effectiveTokens = Math.floor(rawTokens * (score / 100));
          
          const newTotal = state.telemetry.totalEffectiveTokens + effectiveTokens;
          const newProviderTokens = { ...state.telemetry.providerTokens };
          newProviderTokens[providerId] = (newProviderTokens[providerId] || 0) + effectiveTokens;
          
          const newMilestones = [...state.telemetry.milestones];
          if (newTotal >= 10000 && !newMilestones.includes('Neophyte Node')) newMilestones.push('Neophyte Node');
          if (newTotal >= 50000 && !newMilestones.includes('Data Weaver')) newMilestones.push('Data Weaver');
          if (newTotal >= 250000 && !newMilestones.includes('Oracle Incarnate')) newMilestones.push('Oracle Incarnate');
          
          const newAffinities = [...state.telemetry.affinities];
          const affinityStr = `${providerName} Whisperer`;
          if (newProviderTokens[providerId] >= 20000 && !newAffinities.includes(affinityStr)) {
            newAffinities.push(affinityStr);
          }
          
          return {
            telemetry: {
              totalEffectiveTokens: newTotal,
              providerTokens: newProviderTokens,
              milestones: newMilestones,
              affinities: newAffinities
            }
          };
        }),

        refactorEvaluate: async (logId, newAnswer) => {
          const state = get();
          const log = state.archiveLogs.find(l => l.id === logId);
          if (!log || !log.details.question || !log.details.answer) return;
          
          set({
            isRefactoringAnalyzing: true,
            refactorError: null,
            refactorEvaluation: null
          });

          try {
            const result = await evaluateWithOracle(
              log.details.question,
              log.details.answer,
              newAnswer,
              state.activeProviders,
              state.providerKeys,
              state.providers
            );
            
            set({ refactorEvaluation: result });
            state.recordTelemetry(result.providerId, result.tokens, result.score);

            if (result.score >= SCORE_PERFECT_THRESHOLD) {
              set((s) => ({
                archiveLogs: s.archiveLogs.map(item => 
                  item.id === logId 
                    ? { 
                        ...item, 
                        refactored: true, 
                        score: result.score, 
                        details: { 
                          ...item.details, 
                          userAnswer: newAnswer, 
                          feedback: result.feedback 
                        } 
                      } 
                    : item
                ),
                crystals: s.crystals + REFACTOR_CRYSTAL_REWARD
              }));
            }
          } catch (err) {
            set({ refactorError: 'All Oracle connections failed. Configure a provider in Settings.' });
          } finally {
            set({ isRefactoringAnalyzing: false });
          }
        },

        handleEvaluate: async () => {
          const state = get();
          const available = selectAvailableQuestions(state);
          const currentQuestion = available[state.currentIdx];
          const currentFocus = selectCurrentFocus(state);
          if (!state.userAnswer.trim() || currentFocus === 0) return;
          
          set({
            isAnalyzing: true,
            error: null,
            evaluation: null
          });
          
          try {
            const result = await evaluateWithOracle(
              currentQuestion.question,
              currentQuestion.answer,
              state.userAnswer,
              state.activeProviders,
              state.providerKeys,
              state.providers
            );
            set({ evaluation: result });
            state.recordTelemetry(result.providerId, result.tokens, result.score);
          } catch (err) {
            set({ error: 'All Oracle connections failed. Configure a provider in Settings.' });
          } finally {
            set({ isAnalyzing: false });
          }
        },

        handleClaim: () => set((state) => {
          const expInfo = selectExpInfo(state);
          const available = selectAvailableQuestions(state);
          const curQ = available[state.currentIdx];
          if (!expInfo || !curQ || !state.evaluation) return {};
          
          const { finalExp } = expInfo;
          const category = curQ.category;

          const newEntry: ArchiveEntry = {
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            type: 'legendary',
            title: curQ.topic,
            score: state.evaluation.score,
            details: {
              question: curQ.question,
              answer: curQ.answer,
              userAnswer: state.userAnswer,
              feedback: state.evaluation.feedback
            }
          };
          
          const newArchiveLogs = [newEntry, ...state.archiveLogs];

          let newExp = state.exp + finalExp;
          let newLevel = state.level;
          let showLevelUp = state.showLevelUp;
          if (newExp >= 100) { 
            newExp -= 100;
            newLevel += 1;
            showLevelUp = true;
          }

          const newSkills = { ...state.skills };
          const s = newSkills[category] || { level: 1, exp: 0 };
          let nExp = s.exp + finalExp;
          let nLvl = s.level;
          if (nExp >= 100) { nLvl += 1; nExp -= 100; }
          newSkills[category] = { level: nLvl, exp: nExp };

          let newCrystals = state.crystals;
          let newClearedQuestions = [...state.clearedQuestions];
          
          const techDebt = selectTechDebt({ ...state, archiveLogs: newArchiveLogs });
          if (techDebt < TECH_DEBT_THRESHOLD) {
            if (state.evaluation.score >= SCORE_PERFECT_THRESHOLD) {
              const qIdStr = curQ.id.toString();
              if (!newClearedQuestions.includes(qIdStr)) {
                newCrystals += FIRST_CLEAR_CRYSTAL_BONUS;
                newClearedQuestions.push(qIdStr);
              } else {
                newCrystals += CRYSTAL_REWARD_PERFECT;
              }
            } else if (state.evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD) {
              newCrystals += CRYSTAL_REWARD_ACCEPTABLE;
            }
          }

          const now = Date.now();
          const recent = state.focusHistory.filter(t => now - t < FOCUS_WINDOW_MS);
          const newFocusHistory = [...recent, now].slice(-MAX_FOCUS_CAPACITY);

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
            currentIdx: available.length > 0 ? (state.currentIdx + 1) % available.length : 0
          };
        }),

        handleTrainingClaim: (isCorrect, category) => set((state) => {
          const currentFocus = selectCurrentFocus(state);
          if (currentFocus === 0) return {};

          let newExp = state.exp;
          let newLevel = state.level;
          let showLevelUp = state.showLevelUp;
          const newSkills = { ...state.skills };

          if (isCorrect) {
            newExp += 5;
            if (newExp >= 100) { 
              newExp -= 100;
              newLevel += 1;
              showLevelUp = true;
            }

            const s = newSkills[category] || { level: 1, exp: 0 };
            let nExp = s.exp + 5;
            let nLvl = s.level;
            if (nExp >= 100) { nLvl += 1; nExp -= 100; }
            newSkills[category] = { level: nLvl, exp: nExp };
          }

          const now = Date.now();
          const recent = state.focusHistory.filter(t => now - t < FOCUS_WINDOW_MS);
          const newFocusHistory = [...recent, now].slice(-MAX_FOCUS_CAPACITY);

          return {
            exp: newExp,
            level: newLevel,
            showLevelUp,
            skills: newSkills,
            focusHistory: newFocusHistory
          };
        }),

        startRaid: () => set((state) => {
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
            raidTickets: state.raidTickets - 1
          };
        }),

        startCompanyRaid: (companyId) => set((state) => {
          const company = COMPANIES.find(c => c.id === companyId);
          if (!company || state.crystals < company.cost) return {};

          const companyQs = allQuestions
            .filter(q => q.minLevel >= company.difficulty - 1 && q.minLevel <= company.difficulty + 1)
            .sort(() => 0.5 - Math.random())
            .slice(0, company.questionsCount);

          const questions = companyQs.length > 0 ? companyQs : allQuestions.slice(0, company.questionsCount);

          return {
            raidQuestions: questions,
            raidAnswers: [],
            raidCurrentIdx: 0,
            raidUserAnswer: '',
            targetCompanyId: companyId,
            raidState: 'active',
            crystals: state.crystals - company.cost
          };
        }),

        submitRaidQuestion: async () => {
          const state = get();
          const newAnswers = [...state.raidAnswers, state.raidUserAnswer];
          
          set({
            raidAnswers: newAnswers,
            raidUserAnswer: ''
          });
          
          if (state.raidCurrentIdx < state.raidQuestions.length - 1) {
            set({ raidCurrentIdx: state.raidCurrentIdx + 1 });
          } else {
            set({ raidState: 'evaluating' });
            try {
              const result = await evaluateRaidWithOracle(
                state.raidQuestions,
                newAnswers,
                state.activeProviders,
                state.providerKeys,
                state.providers
              );
              
              const newEntry: ArchiveEntry = {
                id: crypto.randomUUID(),
                date: new Date().toISOString(),
                type: 'raid',
                title: state.targetCompanyId ? `Company Interview Result` : 'Boss Raid Result',
                score: result.score,
                details: {
                  questions: state.raidQuestions,
                  answers: newAnswers,
                  feedback: result.feedback
                }
              };

              set((s) => {
                let newExp = s.exp;
                let newLevel = s.level;
                let newCrystals = s.crystals;
                const newOffers = [...s.offers];

                if (result.score >= 80) {
                  if (s.targetCompanyId && !newOffers.includes(s.targetCompanyId)) {
                    newOffers.push(s.targetCompanyId);
                  }

                  newExp += 100;
                  if (newExp >= 100) {
                    newExp -= 100;
                    newLevel += 1;
                  }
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
                  offers: newOffers
                };
              });
              
              state.recordTelemetry(result.providerId, result.tokens, result.score);
            } catch (err) {
              set({
                error: 'All Oracle connections failed.',
                raidState: 'inactive'
              });
            }
          }
        },

        checkDailyReset: () => set((state) => {
          const today = new Date().toISOString().split('T')[0];
          if (state.lastPlayedDate !== today) {
            let newStreak = state.streak;
            if (state.lastPlayedDate) {
              const lastDate = new Date(state.lastPlayedDate);
              const diffDays = Math.ceil(Math.abs(new Date().getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
              if (diffDays === 1) newStreak += 1;
              else if (diffDays > 1) newStreak = 1;
            }
            return {
              streak: newStreak,
              lastPlayedDate: today
            };
          }
          return {};
        })
      };

      return {
        ...initialState,
        ...actions,
        actions
      };
    },
    {
      name: 'iid_gamestate',
      partialize: (state) => {
        const { actions, ...rest } = state;
        const serializedState = {} as any;
        for (const [key, value] of Object.entries(rest)) {
          if (typeof value !== 'function') {
            serializedState[key] = value;
          }
        }
        return serializedState;
      },
      merge: (persistedState: any, currentState: any) => {
        if (!persistedState) return currentState;
        const merged = { ...currentState, ...persistedState };
        
        // Ensure actions and functions are never overwritten by persisted state
        merged.actions = currentState.actions;
        for (const [key, val] of Object.entries(currentState)) {
          if (typeof val === 'function') {
            merged[key] = val;
          }
        }

        // Sanitize numbers to prevent NaNs or invalid values
        if (typeof merged.level !== 'number' || isNaN(merged.level) || merged.level < 1) {
          merged.level = 1;
        }
        if (typeof merged.currentIdx !== 'number' || isNaN(merged.currentIdx) || merged.currentIdx < 0) {
          merged.currentIdx = 0;
        }
        if (typeof merged.exp !== 'number' || isNaN(merged.exp) || merged.exp < 0) {
          merged.exp = 0;
        }
        if (typeof merged.crystals !== 'number' || isNaN(merged.crystals) || merged.crystals < 0) {
          merged.crystals = 0;
        }
        if (typeof merged.raidTickets !== 'number' || isNaN(merged.raidTickets) || merged.raidTickets < 0) {
          merged.raidTickets = 0;
        }

        return merged;
      }
    }
  )
);

// --- Derived State Selectors ---
export const selectAvailableQuestions = (state: GameStoreState) => {
  const lvl = typeof state.level === 'number' && !isNaN(state.level) && state.level >= 1 ? state.level : 1;
  return allQuestions.filter(q => q.minLevel <= lvl);
};

export const selectCurrentQuestion = (state: GameStoreState) => {
  const available = selectAvailableQuestions(state);
  if (available.length === 0) {
    return allQuestions[0];
  }
  const idx = typeof state.currentIdx === 'number' && !isNaN(state.currentIdx) && state.currentIdx >= 0 ? state.currentIdx : 0;
  return available[idx % available.length] || available[0] || allQuestions[0];
};

export const selectCurrentFocus = (state: GameStoreState) => {
  const now = Date.now();
  const recent = state.focusHistory.filter(t => now - t < FOCUS_WINDOW_MS);
  return Math.max(0, MAX_FOCUS_CAPACITY - recent.length);
};

export const selectUnclaimedCrystals = (state: GameStoreState) => {
  const hoursPassed = Math.min(12, (Date.now() - state.lastClaimTimestamp) / 3600000);
  return Math.floor(hoursPassed * JUNIOR_BASE_PRODUCTION_RATE * state.juniorLevel);
};

export const selectTechDebt = (state: GameStoreState) => {
  const now = Date.now();
  return state.archiveLogs.filter(log => {
    if (log.type === 'raid') return false;
    const ageMs = now - new Date(log.date).getTime();
    const isOld = ageMs > 24 * 60 * 60 * 1000;
    return isOld && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored;
  }).length;
};

export const selectExpInfo = (state: GameStoreState) => {
  if (!state.evaluation) return null;
  const baseExp = Math.round(state.evaluation.score / 5);
  let multiplier = 1;
  const available = selectAvailableQuestions(state);
  const curQ = available[state.currentIdx];
  if (!curQ) return { baseExp, multiplier, finalExp: baseExp };

  state.inventory.forEach(artId => {
    const art = ARTIFACTS.find(a => a.id === artId);
    if (art) {
      if (art.type === 'global') multiplier *= art.multiplier;
      else if (art.type === 'specific' && art.targetCategory === curQ.category) multiplier *= art.multiplier;
    }
  });

  state.offers.forEach(offerId => {
    const company = COMPANIES.find(c => c.id === offerId);
    if (company) {
      multiplier *= company.offerMultiplier;
    }
  });

  const finalExp = Math.round(baseExp * multiplier);
  return { baseExp, multiplier, finalExp };
};
