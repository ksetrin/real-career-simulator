export interface Question {
  id: number | string;
  topic: string;
  category: string;
  minLevel: number;
  question: string;
  answer: string;
  tier?: number;
}

export interface Evaluation {
  score: number;
  feedback: string;
  mentorExplanation?: string;
  providerId?: string;
  tokens?: number;
  rubric?: {
    correctness: number;
    examples: number;
    tradeoffs: number;
    depth: number;
  };
  /** The rank level this answer actually demonstrates — independent of the pass bar. */
  demonstratedGrade?: GradeId;
}

export interface SkillData {
  level: number;
  exp: number;
}

export type Skills = Record<string, SkillData>;

export interface Artifact {
  id: string;
  name: string;
  description: string;
  cost: number;
  multiplier: number;
  type: 'global' | 'specific';
  targetCategory?: string;
  icon: string;
}

export type GradeId = 'ungraded' | 'intern' | 'junior' | 'middle' | 'senior' | 'techlead';

export interface ArchiveEntry {
  id: string;
  /** Source question ID — used for grade coverage tracking */
  questionId?: string | number;
  /** Tier of the question at time of answer — used for grade coverage tracking */
  minLevel?: number;
  date: string;
  type: 'legendary' | 'raid' | 'concept' | 'behavioral' | 'system-design' | 'code-review' | 'daily' | 'training' | 'salary-negotiation' | 'mock-interview' | 'mentor';
  title: string;
  category?: string;
  score: number;
  refactored?: boolean;
  rubric?: {
    correctness: number;
    examples: number;
    tradeoffs: number;
    depth: number;
  };
  /** The rank level this answer demonstrated, as judged by the Oracle. */
  demonstratedGrade?: GradeId;
  nextReviewDate?: string;
  reviewInterval?: number;
  reviewEaseFactor?: number;
  reviewStreak?: number;
  /** If true, excluded from SRS queue — player has permanently mastered this topic */
  permanentlyMastered?: boolean;
  details: {
    question?: string;
    answer?: string;
    userAnswer?: string;
    feedback?: string;
    mentorExplanation?: string;
    questions?: Question[];
    answers?: string[];
  };
}

export interface Company {
  id: string;
  name: string;
  cost: number;
  difficulty: number;
  questionsCount: number;
  offerMultiplier: number;
  icon: string;
  description: string;
  /** Optional: minimum system-design sessions required before this company certifies the grade.
   *  Enforcement UI is shown; actual blocking will activate once the SD mini-game is built. */
  systemDesignRequired?: number;
  /** Optional: minimum player level required to enter this company interview. */
  requiredLevel?: number;
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  options: QuizOption[];
  multiSelect: boolean;
  minLevel?: number;
}

export type RaidState = 'inactive' | 'active' | 'evaluating' | 'result';
export type ViewType =
  | 'dashboard'
  | 'arena'
  | 'studio'
  | 'lab'
  | 'matrix'
  | 'talents'      // legacy alias → matrix
  | 'career'
  | 'archive'
  | 'learning-paths'
  | 'mentor'
  | 'factions'
  | 'mainframe'
  | 'tavern'
  | 'review'
  | 'training'
  | 'daily-challenge'
  | 'problems'
  | 'mock-interview'
  | 'system-design'
  | 'code-review'
  | 'behavioral'
  | 'salary-negotiation'
  | 'settings';

export interface NarrativeMessage {
  role: 'mentor' | 'player';
  text: string; // может содержать {level}, {streak}, {crypto}
}

export interface NarrativeScene {
  level: number; // триггер на уровне 5, 10, 15, 20, 25
  id: string;
  messages: NarrativeMessage[];
}

export type FactionId = 'frontend' | 'backend' | 'devops' | 'data_engineering' | 'fullstack' | 'demo';

export interface FactionSeason {
  month: string;
  factionScores: Record<FactionId, number>;
  playerContribution: number;
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  duration: string;
  factionId?: string;
  icon: import('react').ReactNode;
  milestones: LearningMilestone[];
}

export interface LearningMilestone {
  id: string;
  title: string;
  description: string;
  categories: string[];
  tier?: number;
  requiredScore: number;
  reward: number;
  capstone?: boolean;
}

export interface TelemetryState {
  totalEffectiveTokens: number;
  providerTokens: Record<string, number>;
  milestones: string[];
  affinities: string[];
}

export interface LLMProvider {
  id: string;
  name: string;
  baseUrl: string;
  defaultModel: string;
  requiresKey: boolean;
}

export interface VoiceApiConfig {
  name: string;
  baseUrl: string;
  model: string;
  apiKey: string;
}

export type OfferRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface Offer {
  id: string;
  companyName: string;
  rarity: OfferRarity;
  multipliers: {
    exp: number;
    gold: number;
  };
  techDebtPenalty: number;
}

