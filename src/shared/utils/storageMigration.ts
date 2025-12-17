import { z } from 'zod';
import type { Skills, TelemetryState, LLMProvider, ArchiveEntry } from '../types';
import { DEFAULT_SKILLS } from '../constants';

// Zod schemas for validation
export const SkillDataSchema = z.object({
  level: z.number().int().min(1),
  exp: z.number().min(0),
});

export const SkillsSchema = z.record(z.string(), SkillDataSchema);

export const LLMProviderSchema = z.object({
  id: z.string(),
  name: z.string(),
  baseUrl: z.string().url().or(z.string().length(0)),
  defaultModel: z.string(),
  requiresKey: z.boolean(),
});

export const TelemetryStateSchema = z.object({
  totalEffectiveTokens: z.number().nonnegative(),
  providerTokens: z.record(z.string(), z.number().nonnegative()),
  milestones: z.array(z.string()),
  affinities: z.array(z.string()),
});

export const QuestionSchema = z.object({
  id: z.union([z.number(), z.string()]),
  topic: z.string(),
  category: z.string(),
  minLevel: z.number().int().nonnegative(),
  question: z.string(),
  answer: z.string(),
  tier: z.number().int().nonnegative().optional(),
});

export const ArchiveEntrySchema = z.object({
  id: z.string(),
  date: z.string(),
  type: z.enum(['legendary', 'raid']),
  title: z.string(),
  score: z.number(),
  refactored: z.boolean().optional(),
  details: z.object({
    question: z.string().optional(),
    answer: z.string().optional(),
    userAnswer: z.string().optional(),
    feedback: z.string().optional(),
    mentorExplanation: z.string().optional(),
    questions: z.array(QuestionSchema).optional(),
    answers: z.array(z.string()).optional(),
  }),
});

// Default States
export const EMPTY_TELEMETRY: TelemetryState = {
  totalEffectiveTokens: 0,
  providerTokens: {},
  milestones: [],
  affinities: [],
};

const DEFAULT_PROVIDER: LLMProvider = {
  id: 'groq',
  name: 'Groq',
  baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
  defaultModel: 'qwen/qwen3-32b',
  requiresKey: true,
};

/**
 * Safely parses and validates JSON from localStorage.
 * If parsing or schema validation fails, it falls back to the default state
 * and cleans up the corrupted key in localStorage to prevent future failure loops.
 */
export function safeParseStorage<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  const stored = localStorage.getItem(key);
  if (!stored) {
    return fallback;
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    const result = schema.safeParse(parsed);
    if (result.success) {
      return result.data;
    }
    // Schema mismatch - log details and clear key
    console.warn(`[Storage Migration] Validation failed for key "${key}". Reverting to fallback.`, result.error.format());
    localStorage.removeItem(key);
  } catch (e) {
    // JSON syntax error - log and clear key
    console.error(`[Storage Migration] JSON parse error for key "${key}". Reverting to fallback.`, e);
    localStorage.removeItem(key);
  }

  return fallback;
}

/**
 * Safely retrieves and parses numeric/string storage keys with strict bounds.
 */
function safeParseInt(key: string, fallback: number, min = 0): number {
  const val = localStorage.getItem(key);
  if (!val) return fallback;
  const parsed = parseInt(val, 10);
  if (isNaN(parsed) || parsed < min) {
    console.warn(`[Storage Migration] Invalid number for key "${key}": "${val}". Reverting to fallback.`);
    localStorage.removeItem(key);
    return fallback;
  }
  return parsed;
}

interface LegacyState {
  exp: number;
  level: number;
  currentIdx: number;
  skills: Skills;
  focusHistory: number[];
  streak: number;
  lastPlayedDate: string;
  crystals: number;
  raidTickets: number;
  clearedQuestions: string[];
  juniorLevel: number;
  lastClaimTimestamp: number;
  inventory: string[];
  archiveLogs: ArchiveEntry[];
  offers: string[];
  providerKeys: Record<string, string>;
  activeProviders: string[];
  providers: LLMProvider[];
  telemetry: TelemetryState;
}

/**
 * Orchestrates safe migrations from individual legacy localStorage keys.
 */
export function getInitialStateFromOldKeys(): LegacyState {
  const exp = safeParseInt('iid_exp', 0, 0);
  const level = safeParseInt('iid_level', 1, 1);
  const currentIdx = safeParseInt('iid_idx', 0, 0);
  const streak = safeParseInt('iid_streak', 1, 1);
  const crystals = safeParseInt('iid_crystals', 0, 0);
  const raidTickets = safeParseInt('iid_raid_tickets', 0, 0);
  const juniorLevel = safeParseInt('iid_junior_level', 1, 1);
  const lastClaimTimestamp = safeParseInt('iid_last_claim_timestamp', Date.now(), 0);

  const lastPlayedDate = localStorage.getItem('iid_last_date') || '';

  const skills = safeParseStorage<Skills>('iid_skills', SkillsSchema, DEFAULT_SKILLS);
  const focusHistory = safeParseStorage<number[]>('iid_focus_history', z.array(z.number()), []);
  const clearedQuestions = safeParseStorage<string[]>('iid_cleared_questions', z.array(z.string()), []);
  const inventory = safeParseStorage<string[]>('iid_inventory', z.array(z.string()), []);
  const archiveLogs = safeParseStorage<ArchiveEntry[]>('iid_archive', z.array(ArchiveEntrySchema), []);
  const offers = safeParseStorage<string[]>('iid_offers', z.array(z.string()), []);
  const providerKeys = safeParseStorage<Record<string, string>>('iid_provider_keys', z.record(z.string(), z.string()), {});
  const activeProviders = safeParseStorage<string[]>('iid_active_providers', z.array(z.string()), ['groq']);
  const providers = safeParseStorage<LLMProvider[]>('iid_dynamic_providers', z.array(LLMProviderSchema), [DEFAULT_PROVIDER]);
  const telemetry = safeParseStorage<TelemetryState>('iid_telemetry', TelemetryStateSchema, EMPTY_TELEMETRY);

  return {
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
    offers,
    providerKeys,
    activeProviders,
    providers,
    telemetry,
  };
}
