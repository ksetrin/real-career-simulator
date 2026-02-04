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
