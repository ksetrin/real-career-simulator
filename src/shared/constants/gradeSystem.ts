import type { GradeId } from '../types';

// ─── Grade → numeric tier mapping ────────────────────────────────────────────
export const GRADE_TIER: Record<GradeId, number> = {
  ungraded: 0,
  intern:   1,
  junior:   2,
  middle:   3,
  senior:   4,
  techlead: 5,
};

// ─── Display labels ───────────────────────────────────────────────────────────
export const GRADE_LABELS: Record<GradeId, string> = {
  ungraded: 'Ungraded',
  intern:   'Intern',
  junior:   'Junior',
  middle:   'Middle',
  senior:   'Senior',
  techlead: 'Tech Lead',
};

// ─── Sequential grade order ───────────────────────────────────────────────────
export const GRADE_ORDER: GradeId[] = [
  'ungraded', 'intern', 'junior', 'middle', 'senior', 'techlead',
];

/**
 * The next grade in the ladder — the bar a player is currently working toward.
 * UNGRADED → Intern. Caps at Tech Lead.
 * Used to calibrate Oracle evaluation so a candidate is judged against the rank
 * they are earning, not always against Senior.
 */
export function getTargetGrade(currentGrade: GradeId): GradeId {
  const idx = GRADE_ORDER.indexOf(currentGrade);
  return idx >= 0 && idx < GRADE_ORDER.length - 1 ? GRADE_ORDER[idx + 1] : 'techlead';
}

// ─── Per-grade evaluation calibration ─────────────────────────────────────────
// Injected into Oracle evaluation prompts so the candidate is graded against the
// bar of the grade they are TARGETING — not always Senior. Keyed by target grade.
// 'ungraded' is never a target, so its calibration is empty.
export const GRADE_EVAL_CALIBRATION: Record<GradeId, string> = {
  ungraded: '',
  intern: `ПЛАНКА ОЦЕНКИ: INTERN (стажёр) — первый ранг.
Что ДОЛЖЕН показать кандидат: понимание базовой сути концепта и корректную терминологию, умение объяснить идею своими словами.
Что НЕ требуется на этом уровне и НЕ снижает балл: практические примеры, анализ компромиссов, сравнение альтернатив, детали под капотом (движок, память, протоколы, рендеринг).
Правило баллов: если суть передана верно — correctness ≥ 80, а examples/tradeoffs/depth ставь ≥ 80 по умолчанию. Снижай их ТОЛЬКО при прямой фактической ошибке, а не за отсутствие или неполноту.`,
  junior: `ПЛАНКА ОЦЕНКИ: JUNIOR.
Что должен показать: уверенное знание базы + хотя бы один простой практический пример применения.
Желательно, но не обязательно: лёгкое сравнение с альтернативой.
Что НЕ требуется: глубина под капотом, системные компромиссы — не снижай depth/tradeoffs за их отсутствие (ставь ≥ 75 при верной сути).`,
  middle: `ПЛАНКА ОЦЕНКИ: MIDDLE.
Что должен показать: верную суть + конкретные практические примеры + базовый анализ компромиссов и альтернатив.
Желательно: понимание поведения в реальном коде.
Глубокие внутренности движка желательны, но их отсутствие — не провал (depth ≥ 65 при добротном ответе).`,
  senior: `ПЛАНКА ОЦЕНКИ: SENIOR.
Полный бар: верная суть, конкретные примеры, разбор компромиссов и альтернатив, глубина под капотом (движок, рендеринг, выделение памяти, протоколы).`,
  techlead: `ПЛАНКА ОЦЕНКИ: TECH LEAD.
Бар Senior + системное и архитектурное мышление: влияние решения на команду, масштаб, эксплуатацию и долгосрочную поддержку. Кандидат должен рассуждать на уровне дизайна систем и компромиссов между командами.`,
};

/**
 * Self-study discount. A demonstrated level shown in the Concept Tree (open-book)
 * counts for less toward proven topic mastery than a closed-book Arena answer.
 */
export const CONCEPT_MASTERY_COEFFICIENT = 0.6;

/** Map a numeric tier (1–5) back to its grade. Tier ≤ 0 → null (nothing proven). */
export function gradeFromTier(tier: number): GradeId | null {
  if (tier <= 0) return null;
  const clamped = Math.min(5, Math.max(1, Math.round(tier)));
  return (Object.keys(GRADE_TIER) as GradeId[]).find((g) => GRADE_TIER[g] === clamped) ?? null;
}

// ─── Per-grade rewards (the carrot / story spine) ─────────────────────────────
// Makes the PAYOFF of each rank visible: what you become, the gold you're handed
// on certification, and the concrete things the rank unlocks. Surfaced in the
// RankRoadmap (preview) and in the rank-up celebration. `certGold` is a REAL
// reward — granted in playerSlice.certifyGrade.
export interface GradeReward {
  /** "What you become" headline shown in the celebration. */
  headline: string;
  /** Gold handed to the player the moment this grade is certified. */
  certGold: number;
  /** Concrete things this rank unlocks — shown as carrots while climbing. */
  unlocks: string[];
}

export const GRADE_REWARDS: Record<GradeId, GradeReward> = {
  ungraded: {
    headline: 'Путь только начинается',
    certGold: 0,
    unlocks: [],
  },
  intern: {
    headline: 'Ты в игре — первый ранг взят',
    certGold: 50,
    unlocks: [
      'Собеседование на Junior (Startup)',
      'Вопросы Tier 2 — сложнее и дороже',
      '+50 gold — стартовый бонус',
    ],
  },
  junior: {
    headline: 'Ты — Junior, тебе доверяют задачи',
    certGold: 120,
    unlocks: [
      'Собеседование на Middle (Fintech)',
      'Вопросы Tier 3',
      'Офферы выше уровнем — больше зарплата',
    ],
  },
  middle: {
    headline: 'Ты — Middle, крепкий инженер',
    certGold: 250,
    unlocks: [
      'Собеседование на Senior (BigTech)',
      'Вопросы Tier 4 — глубина под капотом',
      'T-shaped: ценится широта знаний',
    ],
  },
  senior: {
    headline: 'Ты — Senior, на тебя равняются',
    certGold: 500,
    unlocks: [
      'Путь Tech Lead — Mentor Bootcamp',
      'Архитектурные и системные задачи',
      'Максимальные награды за ответы',
    ],
  },
  techlead: {
    headline: 'Tech Lead — вершина карьерной лестницы',
    certGold: 1000,
    unlocks: [
      'Все режимы открыты',
      'Наставничество и системный дизайн',
      'Максимальный престиж',
    ],
  },
};

/** Per-answer "passed for this grade" threshold — used only for feedback framing, not gates. */
export const GRADE_PASS_THRESHOLD: Record<GradeId, number> = {
  ungraded: 55,
  intern: 55,
  junior: 60,
  middle: 65,
  senior: 72,
  techlead: 78,
};

// ─── Company interview → Grade certification ──────────────────────────────────
// Each company certifies exactly one grade (sequential, no skipping)
export const COMPANY_CERTIFIES_GRADE: Record<string, GradeId> = {
  tech_internship: 'intern',
  startup:         'junior',
  fintech:         'middle',
  bigtech:         'senior',
  lead_interview:  'techlead',
};

// ─── Soft gate: cost multipliers by readiness percentage ─────────────────────
export const READINESS_THRESHOLD_HIGH = 80;  // ≥80 % → normal cost ×1.0
export const READINESS_THRESHOLD_MID  = 60;  // 60–79 % → cost ×1.5
export const READINESS_COST_MULTIPLIER_MID = 1.5;
export const READINESS_COST_MULTIPLIER_LOW = 2.0; // <60 % → cost ×2.0

// ─── Gate configuration per grade ────────────────────────────────────────────
export interface GradeGateConfig {
  /** Required question tier for coverage tracking */
  tier: number;
  /** Fraction of tier questions in core categories that must be in clearedQuestions (0–1) */
  coreCoverage: number;
  /** Fraction of tier questions in secondary categories (0–1) */
  secondaryCoverage: number;
  /** Minimum average score in archiveLogs for core categories (0–100) */
  coreAvgScore: number;
  /** Minimum average score in archiveLogs for secondary categories (0–100) */
  secondaryAvgScore: number;
  /** Maximum allowed tech-debt entries (legendary + score < 75 + not refactored) */
  techDebtMax: number;
  /** Minimum code problems solved with score ≥ 75 */
  problemsRequired: number;
  /** Minimum archive refactors completed */
  refactorsRequired: number;
  /** Minimum behavioral (STAR) sessions completed */
  behavioralRequired: number;
  /**
   * When true, secondary coverage AND secondary avg score become hard requirements
   * (included in allHardRequirementsMet) and contribute 5% to the composite score.
   * False for Intern/Junior (advisory only), true for Middle/Senior (T-shaped enforcement).
   */
  enforceSecondary: boolean;
}

export const GRADE_GATES: Partial<Record<GradeId, GradeGateConfig>> = {
  intern: {
    tier:               1,
    coreCoverage:       0.40,
    secondaryCoverage:  0.20,
    coreAvgScore:       65,
    secondaryAvgScore:  55,
    techDebtMax:        10,
    problemsRequired:   1,
    refactorsRequired:  0,
    behavioralRequired: 0,
    enforceSecondary:   false,
  },
  junior: {
    tier:               2,
    coreCoverage:       0.50,
    secondaryCoverage:  0.25,
    coreAvgScore:       72,
    secondaryAvgScore:  62,
    techDebtMax:        8,
    problemsRequired:   4,
    refactorsRequired:  1,
    behavioralRequired: 0,
    enforceSecondary:   false,
  },
  middle: {
    tier:               3,
    coreCoverage:       0.55,
    secondaryCoverage:  0.30,
    coreAvgScore:       76,
    secondaryAvgScore:  67,
    techDebtMax:        5,
    problemsRequired:   7,
    refactorsRequired:  3,
    behavioralRequired: 1,
    enforceSecondary:   true,   // T-shaped: secondary knowledge becomes a hard gate
  },
  senior: {
    tier:               4,
    coreCoverage:       0.65,   // raised from 0.55 — Senior must cover more breadth at Tier 4
    secondaryCoverage:  0.30,
    coreAvgScore:       80,
    secondaryAvgScore:  72,
    techDebtMax:        3,
    problemsRequired:   10,
    refactorsRequired:  3,
    behavioralRequired: 3,
    enforceSecondary:   true,   // T-shaped: secondary knowledge becomes a hard gate
  },
  // techlead uses a special Mentor Bootcamp Path — no standard gate config
};
