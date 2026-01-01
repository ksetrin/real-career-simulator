import type {
  Question,
  Evaluation,
  Skills,
  ArchiveEntry,
  LLMProvider,
  TelemetryState,
  RaidState,
  ViewType,
  Offer,
  FactionId
} from '../types';

export interface AppSlice {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
}

export interface ArenaSlice {
  userAnswer: string;
  showLevelUp: boolean;
  mentorExplanation: string | null;
  setUserAnswer: (ans: string | ((prev: string) => string)) => void;
  setShowLevelUp: (show: boolean) => void;
  setMentorExplanation: (expl: string | null) => void;
}

export interface EvaluationResultPayload {
  entry: ArchiveEntry;
  expAfter: number;
  levelAfter: number;
  showLevelUp: boolean;
  skills: Skills;
  crystalReward: number;
  clearedQuestions: string[];
  focusHistory: number[];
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
  dailyChallengeDate: string;
  dailyChallengeCompleted: boolean;
  dailyChallengeStreak: number;
  dailyChallengeLastDate: string;
  prestige: number;
  // Wave 48: Factions
  faction: FactionId | null;
  factionContribution: number;
  // Wave 52: Learning Paths
  activeLearningPathId: string | null;
  learningPathProgress: Record<string, number>;
  // Wave 60: Narrative Layer
  seenNarrativeScenes: string[];
  markNarrativeSeen: (id: string) => void;
  setInventory: (val: string[] | ((prev: string[]) => string[])) => void;
  applyEvaluationResult: (payload: EvaluationResultPayload) => void;
  applyTrainingResult: (payload: TrainingResultPayload) => void;
  checkDailyReset: () => void;
  skipCurrentQuestion: () => void;
  toggleCategory: (category: string) => void;
  setSelectedCategories: (categories: string[]) => void;
  rollNextQuestion: () => void;
  completeDailyChallenge: (crystalReward: number) => void;
  checkDailyChallengeReset: () => void;
  performPrestige: () => void;
  setFaction: (f: FactionId) => void;
  addFactionContribution: (points: number) => void;
  setActiveLearningPath: (id: string | null) => void;
  advanceLearningPath: (pathId: string) => void;
}

export interface EconomySlice {
  crystals: number;
  focusHistory: number[];
  juniorLevel: number;
  lastClaimTimestamp: number;
  raidTickets: number;
  offers: Offer[];
  activeOffer: Offer | null;
  setCrystals: (val: number | ((prev: number) => number)) => void;
  setRaidTickets: (val: number | ((prev: number) => number)) => void;
  addCrystals: (amount: number) => void;
  deductCrystals: (amount: number) => void;
  claimIdleCrystals: () => void;
  upgradeJuniors: () => void;
  consumeFocus: () => void;
  resetFocus: (count: number) => void;
  equipOffer: (offerId: string) => void;
  addOffer: (offer: Offer) => void;
  removeOffer: (offerId: string) => void;
}

export interface SettingsSlice {
  providers: LLMProvider[];
  providerKeys: Record<string, string>;
  activeProviders: string[];
  targetRole: string;
  pressureModeEnabled: boolean;
  setActiveProviders: (providers: string[]) => void;
  setProviderKey: (providerId: string, key: string) => void;
  addProvider: (provider: LLMProvider) => void;
  updateProvider: (id: string, updatedFields: Partial<LLMProvider>) => void;
  deleteProvider: (id: string) => void;
  setTargetRole: (role: string) => void;
  setPressureModeEnabled: (v: boolean) => void;
}

export interface ArchiveSlice {
  archiveLogs: ArchiveEntry[];
  selectedLog: ArchiveEntry | null;
  telemetry: TelemetryState;
  setSelectedLog: (log: ArchiveEntry | null) => void;
  burnArchiveEntry: (id: string) => void;
  refactorArchiveEntry: (id: string) => void;
  forgiveTechDebt: () => void;
  recordTelemetry: (providerId: string | undefined, rawTokens: number | undefined, score: number) => void;
  applyRefactorResult: (logId: string, score: number, userAnswer: string, feedback: string) => void;
  scheduleReview: (logId: string, score: number) => void;
}

export interface RaidResultPayload {
  result: Evaluation;
  entry: ArchiveEntry;
  raidAnswers: string[];
  exp: number;
  level: number;
  crystals: number;
  offers: Offer[];
  rolledOffer: Offer | null;
}

export interface RaidSlice {
  raidState: RaidState;
  raidQuestions: Question[];
  raidAnswers: string[];
  raidCurrentIdx: number;
  raidResult: Evaluation | null;
  raidUserAnswer: string;
  targetCompanyId: string | null;
  rolledOffer: Offer | null;
  setRaidState: (state: RaidState) => void;
  setRaidUserAnswer: (ans: string | ((prev: string) => string)) => void;
  startRaid: () => void;
  startCompanyRaid: (companyId: string) => void;
  advanceRaid: (newAnswers: string[]) => void;
  beginRaidEvaluation: (newAnswers: string[]) => void;
  applyRaidResult: (payload: RaidResultPayload) => void;
}

export interface SkillsSlice {
  unlockedSkills: string[];
  unlockSkill: (skillId: string) => void;
}

export interface GameStoreActions {
  // app
  setCurrentView: AppSlice['setCurrentView'];
  // skills
  unlockSkill: SkillsSlice['unlockSkill'];
  // arena
  setUserAnswer: ArenaSlice['setUserAnswer'];
  setShowLevelUp: ArenaSlice['setShowLevelUp'];
  setMentorExplanation: ArenaSlice['setMentorExplanation'];
  // player
  setInventory: PlayerSlice['setInventory'];
  applyEvaluationResult: PlayerSlice['applyEvaluationResult'];
  applyTrainingResult: PlayerSlice['applyTrainingResult'];
  checkDailyReset: PlayerSlice['checkDailyReset'];
  skipCurrentQuestion: PlayerSlice['skipCurrentQuestion'];
  toggleCategory: PlayerSlice['toggleCategory'];
  rollNextQuestion: PlayerSlice['rollNextQuestion'];
  completeDailyChallenge: PlayerSlice['completeDailyChallenge'];
  checkDailyChallengeReset: PlayerSlice['checkDailyChallengeReset'];
  performPrestige: PlayerSlice['performPrestige'];
  setFaction: PlayerSlice['setFaction'];
  addFactionContribution: PlayerSlice['addFactionContribution'];
  setActiveLearningPath: PlayerSlice['setActiveLearningPath'];
  advanceLearningPath: PlayerSlice['advanceLearningPath'];
  markNarrativeSeen: PlayerSlice['markNarrativeSeen'];
  // economy
  setCrystals: EconomySlice['setCrystals'];
  setRaidTickets: EconomySlice['setRaidTickets'];
  addCrystals: EconomySlice['addCrystals'];
  deductCrystals: EconomySlice['deductCrystals'];
  claimIdleCrystals: EconomySlice['claimIdleCrystals'];
  upgradeJuniors: EconomySlice['upgradeJuniors'];
  consumeFocus: EconomySlice['consumeFocus'];
  resetFocus: EconomySlice['resetFocus'];
  equipOffer: EconomySlice['equipOffer'];
  addOffer: EconomySlice['addOffer'];
  removeOffer: EconomySlice['removeOffer'];
  setSelectedCategories: PlayerSlice['setSelectedCategories'];
  // settings
  setActiveProviders: SettingsSlice['setActiveProviders'];
  setProviderKey: SettingsSlice['setProviderKey'];
  addProvider: SettingsSlice['addProvider'];
  updateProvider: SettingsSlice['updateProvider'];
  deleteProvider: SettingsSlice['deleteProvider'];
  setTargetRole: SettingsSlice['setTargetRole'];
  setPressureModeEnabled: SettingsSlice['setPressureModeEnabled'];
  // archive
  setSelectedLog: ArchiveSlice['setSelectedLog'];
  burnArchiveEntry: ArchiveSlice['burnArchiveEntry'];
  refactorArchiveEntry: ArchiveSlice['refactorArchiveEntry'];
  forgiveTechDebt: ArchiveSlice['forgiveTechDebt'];
  recordTelemetry: ArchiveSlice['recordTelemetry'];
  applyRefactorResult: ArchiveSlice['applyRefactorResult'];
  scheduleReview: ArchiveSlice['scheduleReview'];
  // raid
  setRaidState: RaidSlice['setRaidState'];
  setRaidUserAnswer: RaidSlice['setRaidUserAnswer'];
  startRaid: RaidSlice['startRaid'];
  startCompanyRaid: RaidSlice['startCompanyRaid'];
  advanceRaid: RaidSlice['advanceRaid'];
  beginRaidEvaluation: RaidSlice['beginRaidEvaluation'];
  applyRaidResult: RaidSlice['applyRaidResult'];
}

export type BaseGameState = AppSlice & ArenaSlice & PlayerSlice & EconomySlice & SettingsSlice & ArchiveSlice & RaidSlice & SkillsSlice;

export type GameState = BaseGameState & {
  actions: GameStoreActions;
};
