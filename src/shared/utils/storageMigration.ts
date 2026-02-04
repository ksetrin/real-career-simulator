import { z } from 'zod';
import type { TelemetryState } from '../types';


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


