import type {
  Question,
  Evaluation,
  Skills,
  ArchiveEntry,
  LLMProvider,
  VoiceApiConfig,
  TelemetryState,
  RaidState,
  ViewType,
  Offer,
  FactionId,
  GradeId,
} from '../types';

export type OnboardingStep =
  | 'faction-select'
  | 'arena-trial'
  | 'base-unlocked'
  | 'expanding'
  | 'advanced'
  | 'graduated';

export interface OnboardingSlice {
  onboardingStep: OnboardingStep;
  setOnboardingStep: (step: OnboardingStep) => void;
}

export interface AppSlice {
  currentView: ViewType;
  pendingLabCategory: string | null;
  setCurrentView: (view: ViewType) => void;
  setPendingLabCategory: (cat: string | null) => void;
}

export interface ArenaSlice {
  userAnswer: string;
  showLevelUp: boolean;
  /** Grade just certified — drives the rank-up celebration overlay. null = hidden. */
  rankUpGrade: GradeId | null;
  setUserAnswer: (ans: string | ((prev: string) => string)) => void;
  setShowLevelUp: (show: boolean) => void;
  setRankUpGrade: (grade: GradeId | null) => void;
}

export interface EvaluationResultPayload {
  entry: ArchiveEntry;
  expAfter: number;
  levelAfter: number;
  showLevelUp: boolean;
  skills: Skills;
  goldReward: number;
  cryptoReward: number;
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

export interface SeasonHistoryEntry {
  seasonId: number;
  winnerFaction: string | null;
  winnerFactionName: string;
  playerTier: number;
  goldAwarded: number;
  artifactAwarded: boolean;
  endDate: string;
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
  selectedTiers: number[];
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
  // Wave 8: Season System
  currentSeasonId: number;
  seasonStartDate: string;
  seasonRewardClaimed: boolean;
  seasonHistory: SeasonHistoryEntry[];
  // Wave 52: Learning Paths
  activeLearningPathId: string | null;
  learningPathProgress: Record<string, number>;
  pathStreaks: Record<string, number>;
  lastPathActivityDates: Record<string, string>;
  dailyPathCheckIn: boolean;
  dailyPathCheckInDate: string;
  // Wave 60: Narrative Layer
  seenNarrativeScenes: string[];
  lastPlayedAt: number;
  markNarrativeSeen: (id: string) => void;
  setInventory: (val: string[] | ((prev: string[]) => string[])) => void;
  applyEvaluationResult: (payload: EvaluationResultPayload) => void;
  applyTrainingResult: (payload: TrainingResultPayload) => void;
  checkDailyReset: () => void;
  skipCurrentQuestion: () => void;
  toggleCategory: (category: string) => void;
  setSelectedCategories: (categories: string[]) => void;
  setSelectedTiers: (tiers: number[]) => void;
  rollNextQuestion: () => void;
  completeDailyChallenge: (goldReward: number) => void;
  checkDailyChallengeReset: () => void;
  performPrestige: () => void;
  setFaction: (f: FactionId) => void;
  addFactionContribution: (points: number) => void;
  setActiveLearningPath: (id: string | null) => void;
  advanceLearningPath: (pathId: string, isCapstone?: boolean) => void;
  // Concept Lab
  conceptMastery: Record<string, number>;
  conceptSelfAssessments: Record<string, string>;
  conceptQuizStates: Record<string, {
    questionIds: string[];
    quizIdx: number;
    results: boolean[];
    selectedOpts: string[];
    showAnswer: boolean;
    answersHistory?: string[][];
  }>;
  conceptExamResults: Record<string, {
    userAnswer: string;
    score: number;
    feedback: string;
    mentorExplanation: string;
    rubric?: { correctness: number; examples: number; tradeoffs: number; depth: number };
  }>;
  conceptExamHistory: Record<string, Array<{
    date: string;
    userAnswer: string;
    score: number;
    feedback: string;
  }>>;
  setConceptMastery: (conceptId: string, score: number) => void;
  setConceptSelfAssessment: (conceptId: string, text: string) => void;
  setConceptQuizState: (conceptId: string, state: {
    questionIds: string[];
    quizIdx: number;
    results: boolean[];
    selectedOpts: string[];
    showAnswer: boolean;
    answersHistory?: string[][];
  }) => void;
  setConceptExamResult: (conceptId: string, result: {
    userAnswer: string;
    score: number;
    feedback: string;
    mentorExplanation: string;
    rubric?: { correctness: number; examples: number; tradeoffs: number; depth: number };
  }) => void;
  resetConceptExamResult: (conceptId: string) => void;
  addConceptExamHistoryEntry: (conceptId: string, entry: {
    date: string;
    userAnswer: string;
    score: number;
    feedback: string;
  }) => void;
  conceptSelfAssessmentHistory: Record<string, Array<{ date: string; text: string }>>;
  addConceptSelfAssessmentHistoryEntry: (conceptId: string, entry: { date: string; text: string }) => void;
  setCurrentQuestionId: (id: string | null) => void;
  dailyConceptsStudied: number;
  dailyConceptsDate: string;
  incrementDailyConcepts: () => void;
  addExp: (amount: number) => void;
  // Sim Lab persistent problems
  problemCodes: Record<string, string>;
  setProblemCode: (problemId: string, code: string) => void;
  // ── Adaptive ELO ──────────────────────────────────────────────────────────
  /** Player's personal ELO rating (starts at 1200). Used for adaptive question selection. */
  playerElo: number;
  /** Per-question ELO ratings. Keys are question IDs (strings). Defaults to 1200 if absent. */
  questionElos: Record<string, number>;
  /** Date (YYYY-MM-DD) when a question was last answered. Used for 3-day cooldown. */
  questionLastAnswered: Record<string, string>;
  // ── Grade System ──────────────────────────────────────────────────────────
  /** Current certified grade — advances only via certifyGrade after passing a company interview */
  currentGrade: GradeId;
  /** IDs of company interviews that have been passed (e.g. 'startup', 'fintech') */
  certifiedGrades: string[];
  /** Map of grade → Unix timestamp of certification */
  gradeUnlockedAt: Record<string, number>;
  /** Number of completed behavioral (STAR) sessions */
  behavioralSessionsCompleted: number;
  /** Number of completed system-design sessions (used for BigTech certification gate) */
  systemDesignSessionsCompleted: number;
  /** Unix timestamp of last specialisation change — null if never changed */
  roleLastChangedAt: number | null;
  /** Total number of play sessions (incremented on app close/visibility change) */
  sessionCount: number;
  /** Total accumulated playtime in milliseconds */
  totalPlaytimeMs: number;
  certifyGrade: (companyId: string) => void;
  setCurrentGrade: (grade: GradeId) => void;
  claimSeasonReward: () => void;
  incrementBehavioralSessions: () => void;
  incrementSystemDesignSessions: () => void;
  /** Called on session end — increments sessionCount and accumulates playtime */
  incrementSession: (durationMs: number) => void;
  // ── Mock Session Persistence ─────────────────────────────────────────────
  /** Currently active mock session (null if no session in progress) */
  activeMockSession: MockSession | null;
  /** Start a new mock session — caller supplies pre-built session object */
  startMockSession: (session: MockSession) => void;
  /** Record answer + score for one question inside a round */
  submitMockAnswer: (roundIdx: number, qIdx: number, answer: string, score: number, feedback: string) => void;
  /** Clear the active session after report is viewed */
  completeMockSession: () => void;
  /** Clear the active session (abandon mid-run) */
  abandonMockSession: () => void;
  // Anti-cheat: persist in-progress evaluation/quiz state across refresh
  dailyQuizProgress: {
    date: string;
    answers: Array<{ selectedIds: string[]; isCorrect: boolean } | null>;
    phase: 'quiz' | 'open';
  } | null;
  pendingArenaEvaluation: { questionId: string; evaluation: Evaluation } | null;
  dailyChallengeEvaluation: Evaluation | null;
  dailyChallengeUserAnswer: string;
  saveDailyQuizAnswer: (index: number, selectedIds: string[], isCorrect: boolean) => void;
  setDailyChallengePhase: (phase: 'quiz' | 'open') => void;
  setPendingArenaEvaluation: (data: { questionId: string; evaluation: Evaluation } | null) => void;
  setDailyChallengeEvaluation: (evaluation: Evaluation | null, userAnswer?: string) => void;
}

export type MockRoundType = 'hr' | 'technical' | 'system_design';

export interface MockSessionQuestion {
  questionId: string | number;
  answer: string | null;
  score: number | null;
  feedback: string | null;
}

export interface MockRound {
  type: MockRoundType;
  status: 'pending' | 'active' | 'complete';
  score: number | null;
  questions: MockSessionQuestion[];
}

export interface MockSession {
  id: string;
  level: 'junior' | 'middle' | 'senior';
  rounds: MockRound[];
  startedAt: number;
  currentRoundIdx: number;
  currentQuestionIdx: number;
}

export interface PrPointsHistoryEntry { date: string; source: string; amount: number; }

export interface EconomySlice {
  gold: number;
  crypto: number;
  focusHistory: number[];
  juniorLevel: number;
  lastClaimTimestamp: number;
  raidTickets: number;
  offers: Offer[];
  activeOffer: Offer | null;
  prPoints: number;
  prPointsHistory: PrPointsHistoryEntry[];
  setGold: (val: number | ((prev: number) => number)) => void;
  setCrypto: (val: number | ((prev: number) => number)) => void;
  setRaidTickets: (val: number | ((prev: number) => number)) => void;
  addGold: (amount: number) => void;
  deductGold: (amount: number) => void;
  addCrypto: (amount: number) => void;
  deductCrypto: (amount: number) => void;
  claimIdleGold: () => void;
  upgradeJuniors: () => void;
  consumeFocus: () => void;
  resetFocus: (count: number) => void;
  buyFocus: (amount: number, cost: number) => void;
  equipOffer: (offerId: string) => void;
  addOffer: (offer: Offer) => void;
  removeOffer: (offerId: string) => void;
  addPrPoints: (amount: number, source: string) => void;
  convertPrToCrypto: (prAmount: number) => void;
}

export interface SettingsSlice {
  providers: LLMProvider[];
  providerKeys: Record<string, string>;
  activeProviders: string[];
  targetRole: string;
  theme: string;
  pressureModeEnabled: boolean;
  voiceEngine: 'browser' | 'api' | 'transformers';
  voiceApiConfig: VoiceApiConfig | null;
  voiceLanguage: 'auto' | 'ru' | 'en';
  transformersModelSize: 'tiny' | 'small';
  transformersModelDownloaded: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  keyboardSoundEnabled: boolean;
  fontScale: 'normal' | 'large';
  defaultSessionRounds: 4 | 8 | 16;
  ttsVoice: string;
  setActiveProviders: (providers: string[]) => void;
  setProviderKey: (providerId: string, key: string) => void;
  addProvider: (provider: LLMProvider) => void;
  updateProvider: (id: string, updatedFields: Partial<LLMProvider>) => void;
  deleteProvider: (id: string) => void;
  setTargetRole: (role: string) => void;
  setTheme: (t: string) => void;
  setPressureModeEnabled: (v: boolean) => void;
  setVoiceEngine: (engine: 'browser' | 'api' | 'transformers') => void;
  setVoiceApiConfig: (config: VoiceApiConfig | null) => void;
  setVoiceLanguage: (lang: 'auto' | 'ru' | 'en') => void;
  setTransformersModelSize: (size: 'tiny' | 'small') => void;
  setTransformersModelDownloaded: (downloaded: boolean) => void;
  setSoundEnabled: (v: boolean) => void;
  setSoundVolume: (v: number) => void;
  setKeyboardSoundEnabled: (v: boolean) => void;
  setFontScale: (scale: 'normal' | 'large') => void;
  setDefaultSessionRounds: (v: 4 | 8 | 16) => void;
  setTtsVoice: (voice: string) => void;
}

export interface ArchiveSlice {
  archiveLogs: ArchiveEntry[];
  selectedLog: ArchiveEntry | null;
  telemetry: TelemetryState;
  setSelectedLog: (log: ArchiveEntry | null) => void;
  addArchiveEntry: (entry: ArchiveEntry) => void;
  burnArchiveEntry: (id: string) => void;
  refactorArchiveEntry: (id: string) => void;
  forgiveTechDebt: () => void;
  recordTelemetry: (providerId: string | undefined, rawTokens: number | undefined, score: number) => void;
  applyRefactorResult: (logId: string, score: number, userAnswer: string) => void;
  scheduleReview: (logId: string, score: number) => void;
  setMentorExplanationForArchive: (id: string, explanation: string) => void;
  /** Schedule re-drill: push nextReviewDate 30 days out (for mastered entries ≥90) */
  redrill: (logId: string) => void;
  /** Mark entry as permanently mastered — excluded from SRS queue forever */
  permanentlyMaster: (logId: string) => void;
}

export interface RaidResultPayload {
  result: Evaluation;
  entry: ArchiveEntry;
  raidAnswers: string[];
  exp: number;
  level: number;
  gold: number;
  offers: Offer[];
  rolledOffer: Offer | null;
}

export interface RejectedInterview {
  companyId: string;
  companyName: string;
  score: number;
  weakestCategory: string;
  entryCost: number;
  /** IDs of 3 targeted recovery questions */
  recoveryQuestionIds: string[];
  refundClaimed: boolean;
  rejectedAt: number;
}

export interface RaidSlice {
  raidState: RaidState;
  raidQuestions: Question[];
  raidAnswers: string[];
  raidCurrentIdx: number;
  raidUserAnswer: string;
  targetCompanyId: string | null;
  rolledOffer: Offer | null;
  /** Active rejections pending recovery */
  rejectedInterviews: RejectedInterview[];
  setRaidState: (state: RaidState) => void;
  setRaidUserAnswer: (ans: string | ((prev: string) => string)) => void;
  startRaid: () => void;
  /** @param overrideCost — adjusted entry fee (soft-gate multiplier); defaults to company.cost */
  startCompanyRaid: (companyId: string, overrideCost?: number) => void;
  advanceRaid: (newAnswers: string[]) => void;
  beginRaidEvaluation: (newAnswers: string[]) => void;
  applyRaidResult: (payload: RaidResultPayload) => void;
  /** Award 50% entry-fee refund when all recovery questions have been passed */
  claimRecoveryRefund: (companyId: string) => void;
  /** Whether questions have already been re-rolled for the current raid attempt */
  raidRerolled: boolean;
  /** Re-pick questions for the current company raid — costs 250 ◈, one-time per attempt */
  rerollRaid: () => void;
}

export interface SkillsSlice {
  unlockedSkills: string[];
  skillProgress: Record<string, number>;
  unlockSkill: (skillId: string) => void;
  contributeToSkill: (skillId: string, amount: number) => void;
}

export interface GameStoreActions {
  // app
  setCurrentView: AppSlice['setCurrentView'];
  setPendingLabCategory: AppSlice['setPendingLabCategory'];
  // skills
  unlockSkill: SkillsSlice['unlockSkill'];
  contributeToSkill: SkillsSlice['contributeToSkill'];
  // arena
  setUserAnswer: ArenaSlice['setUserAnswer'];
  setShowLevelUp: ArenaSlice['setShowLevelUp'];
  setRankUpGrade: ArenaSlice['setRankUpGrade'];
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
  setConceptMastery: PlayerSlice['setConceptMastery'];
  setConceptSelfAssessment: PlayerSlice['setConceptSelfAssessment'];
  setConceptQuizState: PlayerSlice['setConceptQuizState'];
  setConceptExamResult: PlayerSlice['setConceptExamResult'];
  resetConceptExamResult: PlayerSlice['resetConceptExamResult'];
  setCurrentQuestionId: PlayerSlice['setCurrentQuestionId'];
  incrementDailyConcepts: PlayerSlice['incrementDailyConcepts'];
  addExp: PlayerSlice['addExp'];
  setProblemCode: PlayerSlice['setProblemCode'];
  certifyGrade: PlayerSlice['certifyGrade'];
  setCurrentGrade: PlayerSlice['setCurrentGrade'];
  claimSeasonReward: PlayerSlice['claimSeasonReward'];
  incrementBehavioralSessions: PlayerSlice['incrementBehavioralSessions'];
  incrementSystemDesignSessions: PlayerSlice['incrementSystemDesignSessions'];
  incrementSession: PlayerSlice['incrementSession'];
  startMockSession: PlayerSlice['startMockSession'];
  submitMockAnswer: PlayerSlice['submitMockAnswer'];
  completeMockSession: PlayerSlice['completeMockSession'];
  abandonMockSession: PlayerSlice['abandonMockSession'];
  // economy
  setGold: EconomySlice['setGold'];
  setCrypto: EconomySlice['setCrypto'];
  setRaidTickets: EconomySlice['setRaidTickets'];
  addGold: EconomySlice['addGold'];
  deductGold: EconomySlice['deductGold'];
  addCrypto: EconomySlice['addCrypto'];
  deductCrypto: EconomySlice['deductCrypto'];
  claimIdleGold: EconomySlice['claimIdleGold'];
  upgradeJuniors: EconomySlice['upgradeJuniors'];
  consumeFocus: EconomySlice['consumeFocus'];
  resetFocus: EconomySlice['resetFocus'];
  buyFocus: EconomySlice['buyFocus'];
  equipOffer: EconomySlice['equipOffer'];
  addOffer: EconomySlice['addOffer'];
  removeOffer: EconomySlice['removeOffer'];
  addPrPoints: EconomySlice['addPrPoints'];
  convertPrToCrypto: EconomySlice['convertPrToCrypto'];
  setSelectedCategories: PlayerSlice['setSelectedCategories'];
  setSelectedTiers: PlayerSlice['setSelectedTiers'];
  // settings
  setActiveProviders: SettingsSlice['setActiveProviders'];
  setProviderKey: SettingsSlice['setProviderKey'];
  addProvider: SettingsSlice['addProvider'];
  updateProvider: SettingsSlice['updateProvider'];
  deleteProvider: SettingsSlice['deleteProvider'];
  setTargetRole: SettingsSlice['setTargetRole'];
  setTheme: SettingsSlice['setTheme'];
  setPressureModeEnabled: SettingsSlice['setPressureModeEnabled'];
  setVoiceEngine: SettingsSlice['setVoiceEngine'];
  setVoiceApiConfig: SettingsSlice['setVoiceApiConfig'];
  setVoiceLanguage: SettingsSlice['setVoiceLanguage'];
  setTransformersModelSize: SettingsSlice['setTransformersModelSize'];
  setTransformersModelDownloaded: SettingsSlice['setTransformersModelDownloaded'];
  setSoundEnabled: SettingsSlice['setSoundEnabled'];
  setSoundVolume: SettingsSlice['setSoundVolume'];
  setKeyboardSoundEnabled: SettingsSlice['setKeyboardSoundEnabled'];
  setFontScale: SettingsSlice['setFontScale'];
  setDefaultSessionRounds: SettingsSlice['setDefaultSessionRounds'];
  setTtsVoice: SettingsSlice['setTtsVoice'];
  // archive
  setSelectedLog: ArchiveSlice['setSelectedLog'];
  addArchiveEntry: ArchiveSlice['addArchiveEntry'];
  burnArchiveEntry: ArchiveSlice['burnArchiveEntry'];
  refactorArchiveEntry: ArchiveSlice['refactorArchiveEntry'];
  forgiveTechDebt: ArchiveSlice['forgiveTechDebt'];
  recordTelemetry: ArchiveSlice['recordTelemetry'];
  applyRefactorResult: ArchiveSlice['applyRefactorResult'];
  scheduleReview: ArchiveSlice['scheduleReview'];
  setMentorExplanationForArchive: ArchiveSlice['setMentorExplanationForArchive'];
  redrill: ArchiveSlice['redrill'];
  permanentlyMaster: ArchiveSlice['permanentlyMaster'];
  // raid
  setRaidState: RaidSlice['setRaidState'];
  setRaidUserAnswer: RaidSlice['setRaidUserAnswer'];
  startRaid: RaidSlice['startRaid'];
  startCompanyRaid: RaidSlice['startCompanyRaid'];
  advanceRaid: RaidSlice['advanceRaid'];
  beginRaidEvaluation: RaidSlice['beginRaidEvaluation'];
  applyRaidResult: RaidSlice['applyRaidResult'];
  claimRecoveryRefund: RaidSlice['claimRecoveryRefund'];
  rerollRaid: RaidSlice['rerollRaid'];
  // onboarding
  setOnboardingStep: OnboardingSlice['setOnboardingStep'];
  addConceptExamHistoryEntry: PlayerSlice['addConceptExamHistoryEntry'];
  addConceptSelfAssessmentHistoryEntry: PlayerSlice['addConceptSelfAssessmentHistoryEntry'];
  // anti-cheat
  saveDailyQuizAnswer: PlayerSlice['saveDailyQuizAnswer'];
  setDailyChallengePhase: PlayerSlice['setDailyChallengePhase'];
  setPendingArenaEvaluation: PlayerSlice['setPendingArenaEvaluation'];
  setDailyChallengeEvaluation: PlayerSlice['setDailyChallengeEvaluation'];
}

export type BaseGameState = AppSlice & ArenaSlice & PlayerSlice & EconomySlice & SettingsSlice & ArchiveSlice & RaidSlice & SkillsSlice & OnboardingSlice;

export type GameState = BaseGameState & {
  actions: GameStoreActions;
};
