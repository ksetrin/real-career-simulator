import type { ArchiveEntry, Evaluation, GradeId } from '../../../shared/types';
import { ROLES } from '../../../shared/constants/roles';
import {
  GRADE_GATES,
  GRADE_ORDER,
  GRADE_TIER,
  type GradeGateConfig,
} from '../../../shared/constants/gradeSystem';
import { categoryProvenTier } from './topicMastery';
import { SCORE_ACCEPTABLE_THRESHOLD } from '../../../shared/constants/economy';
import questionsData from '../../../data/questions/index';
import type { Question } from '../../../shared/types';

const allQuestions = questionsData as Question[];

// ─── Per-category readiness snapshot ─────────────────────────────────────────

export interface CategoryGradeReadiness {
  category: string;
  /** Target tier from the gate config */
  tier: number;
  /** 0–1: proportion of tier questions in this category present in clearedQuestions */
  coverage: number;
  /** 0–100: average score of archiveLogs entries for this category */
  averageScore: number;
  /** Total questions in category at the required tier */
  totalQuestions: number;
  /** How many of those are in clearedQuestions */
  clearedCount: number;
  /** Whether coverage threshold is met */
  coverageMet: boolean;
  /** Whether average score threshold is met */
  avgScoreMet: boolean;
}

// ─── Full readiness snapshot ──────────────────────────────────────────────────

export interface GradeReadiness {
  /** The grade the player is working towards */
  targetGrade: GradeId;
  /** Composite readiness 0–100 */
  overall: number;
  /** Per-category readiness for core categories */
  coreCategories: CategoryGradeReadiness[];
  /** Per-category readiness for secondary categories */
  secondaryCategories: CategoryGradeReadiness[];
  // Individual gate checks
  coreCovMet: boolean;
  secondaryCovMet: boolean;
  /** Average score met for every secondary category (vacuously true when !enforceSecondary) */
  secondaryAvgMet: boolean;
  /** Combined secondary gate: true when !enforceSecondary OR (secondaryCovMet && secondaryAvgMet) */
  secondaryMet: boolean;
  avgScoreMet: boolean;
  techDebtMet: boolean;
  problemsMet: boolean;
  refactorsMet: boolean;
  behavioralMet: boolean;
  /** All hard requirements satisfied — player is "ready" to certify */
  allHardRequirementsMet: boolean;
  // Current values
  currentTechDebt: number;
  currentProblems: number;
  currentRefactors: number;
  currentBehavioral: number;
  // Required values (from gate config)
  requiredTechDebtMax: number;
  requiredProblems: number;
  requiredRefactors: number;
  requiredBehavioral: number;
  /** The gate config used for computation — null when at techlead (special path) */
  gateConfig: GradeGateConfig | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Compute coverage and average score for a single category at a specific tier.
 * Coverage = clearedQuestions that belong to this (category, tier) pair /
 *            total questions in (category, tier).
 * Average score uses ALL archiveLogs entries for the category (tier-agnostic
 * for backward compatibility with old entries that lack minLevel).
 */
function computeCategoryReadiness(
  category: string,
  tier: number,
  clearedQuestions: string[],
  archiveLogs: ArchiveEntry[],
  requiredCoverage: number,
  requiredAvgScore: number,
  targetTier: number,
): CategoryGradeReadiness {
  const tierQuestions = allQuestions.filter(
    (q) => q.category === category && (q.minLevel ?? q.tier ?? 1) === tier,
  );
  const totalQuestions = tierQuestions.length;
  const clearedCount =
    totalQuestions > 0
      ? tierQuestions.filter((q) => clearedQuestions.includes(String(q.id))).length
      : 0;
  const rawCoverage = totalQuestions > 0 ? clearedCount / totalQuestions : 0;

  const categoryLogs = archiveLogs.filter(
    (e) => e.category === category && e.type === 'legendary',
  );
  const averageScore =
    categoryLogs.length > 0
      ? Math.round(
          categoryLogs.reduce((sum, e) => sum + e.score, 0) / categoryLogs.length,
        )
      : 0;

  // Demonstrated-mastery shortcut: proving the target-grade level on a topic
  // satisfies its coverage AND quality gate — you don't have to grind every
  // question. Additive (only ever helps); no demonstratedGrade → no effect.
  const proven = categoryProvenTier(archiveLogs, category) >= targetTier;
  const coverage = proven ? Math.max(rawCoverage, requiredCoverage) : rawCoverage;

  return {
    category,
    tier,
    coverage,
    averageScore,
    totalQuestions,
    clearedCount,
    coverageMet: proven || coverage >= requiredCoverage,
    avgScoreMet: proven || totalQuestions === 0 || averageScore >= requiredAvgScore,
  };
}

// ─── Main selector ────────────────────────────────────────────────────────────

export interface GradeReadinessInput {
  currentGrade: GradeId;
  targetRole: string;
  clearedQuestions: string[];
  archiveLogs: ArchiveEntry[];
  problemEvaluations: Record<string, Evaluation | null>;
  behavioralSessionsCompleted: number;
}

export const selectGradeReadiness = (state: GradeReadinessInput): GradeReadiness => {
  // Determine the next grade in sequence
  const currentIdx = GRADE_ORDER.indexOf(state.currentGrade);
  const targetGrade: GradeId =
    currentIdx < GRADE_ORDER.length - 1
      ? GRADE_ORDER[currentIdx + 1]
      : 'techlead';

  const gateConfig = GRADE_GATES[targetGrade] ?? null;

  // Empty / special-path case (techlead uses Mentor Bootcamp, no standard gate)
  if (!gateConfig) {
    return {
      targetGrade,
      overall: 0,
      coreCategories: [],
      secondaryCategories: [],
      coreCovMet: false,
      secondaryCovMet: false,
      secondaryAvgMet: false,
      secondaryMet: false,
      avgScoreMet: false,
      techDebtMet: false,
      problemsMet: false,
      refactorsMet: false,
      behavioralMet: false,
      allHardRequirementsMet: false,
      currentTechDebt: 0,
      currentProblems: 0,
      currentRefactors: 0,
      currentBehavioral: state.behavioralSessionsCompleted,
      requiredTechDebtMax: 0,
      requiredProblems: 0,
      requiredRefactors: 0,
      requiredBehavioral: 0,
      gateConfig: null,
    };
  }

  // Resolve role categories
  const role = ROLES.find((r) => r.id === state.targetRole);
  const coreCategories = role?.coreCategories ?? [];
  const secondaryCategories = role?.secondaryCategories ?? [];

  const { tier } = gateConfig;
  const targetTier = GRADE_TIER[targetGrade];

  // Compute per-category readiness
  const coreReadiness = coreCategories.map((cat) =>
    computeCategoryReadiness(
      cat,
      tier,
      state.clearedQuestions,
      state.archiveLogs,
      gateConfig.coreCoverage,
      gateConfig.coreAvgScore,
      targetTier,
    ),
  );
  const secondaryReadiness = secondaryCategories.map((cat) =>
    computeCategoryReadiness(
      cat,
      tier,
      state.clearedQuestions,
      state.archiveLogs,
      gateConfig.secondaryCoverage,
      gateConfig.secondaryAvgScore,
      targetTier,
    ),
  );

  // ── Gate checks ──────────────────────────────────────────────────────────
  const coreCovMet =
    coreReadiness.length === 0 || coreReadiness.every((r) => r.coverageMet);
  const secondaryCovMet =
    secondaryReadiness.length === 0 || secondaryReadiness.every((r) => r.coverageMet);
  const avgScoreMet =
    coreReadiness.length === 0 || coreReadiness.every((r) => r.avgScoreMet);

  // Secondary avg score: each secondary category must meet secondaryAvgScore
  const secondaryAvgMet =
    !gateConfig.enforceSecondary ||
    secondaryReadiness.length === 0 ||
    secondaryReadiness.every((r) => r.avgScoreMet);

  // Secondary gate: enforced only for Middle+ (T-shaped requirement)
  const secondaryMet =
    !gateConfig.enforceSecondary || (secondaryCovMet && secondaryAvgMet);

  // Tech debt = legendary entries with score below acceptable threshold that have not been refactored
  const currentTechDebt = state.archiveLogs.filter(
    (e) =>
      e.type === 'legendary' &&
      e.score < SCORE_ACCEPTABLE_THRESHOLD &&
      !e.refactored,
  ).length;
  const techDebtMet = currentTechDebt <= gateConfig.techDebtMax;

  // Problems: code problems with evaluation score ≥ 75
  const currentProblems = Object.values(state.problemEvaluations).filter(
    (e): e is Evaluation => e !== null && e.score >= 75,
  ).length;
  const problemsMet = currentProblems >= gateConfig.problemsRequired;

  // Refactors: archive entries with refactored = true
  const currentRefactors = state.archiveLogs.filter((e) => e.refactored).length;
  const refactorsMet = currentRefactors >= gateConfig.refactorsRequired;

  // Behavioral sessions
  const currentBehavioral = state.behavioralSessionsCompleted;
  const behavioralMet = currentBehavioral >= gateConfig.behavioralRequired;

  const allHardRequirementsMet =
    coreCovMet &&
    avgScoreMet &&
    secondaryMet &&
    techDebtMet &&
    problemsMet &&
    refactorsMet &&
    behavioralMet;

  // ── Composite overall readiness (0–100) ──────────────────────────────────
  // Weights depend on enforceSecondary:
  //   intern/junior (enforceSecondary=false): core 40%, avgScore 25%, debt 10%, probs 10%, refactors 5%, behavioral 10%
  //   middle/senior (enforceSecondary=true):  core 35%, avgScore 25%, secondary 5%, debt 10%, probs 10%, refactors 5%, behavioral 10%
  const avgCoreCoverage =
    coreReadiness.length > 0
      ? coreReadiness.reduce((s, r) => s + r.coverage, 0) / coreReadiness.length
      : 0;
  const coverageProgress = Math.min(1, avgCoreCoverage / gateConfig.coreCoverage);

  const activeCoreWithQuestions = coreReadiness.filter((r) => r.totalQuestions > 0);
  const avgCoreScore =
    activeCoreWithQuestions.length > 0
      ? activeCoreWithQuestions.reduce((s, r) => s + r.averageScore, 0) /
        activeCoreWithQuestions.length
      : gateConfig.coreAvgScore; // assume met if no questions yet
  const avgScoreProgress = Math.min(1, avgCoreScore / gateConfig.coreAvgScore);

  const avgSecondaryCoverage =
    secondaryReadiness.length > 0
      ? secondaryReadiness.reduce((s, r) => s + r.coverage, 0) / secondaryReadiness.length
      : 0;
  const secondaryCoverageProgress = gateConfig.enforceSecondary
    ? Math.min(1, avgSecondaryCoverage / gateConfig.secondaryCoverage)
    : 0;

  const techDebtProgress =
    gateConfig.techDebtMax > 0
      ? Math.max(0, 1 - currentTechDebt / (gateConfig.techDebtMax + 1))
      : 1;

  const problemsProgress =
    gateConfig.problemsRequired > 0
      ? Math.min(1, currentProblems / gateConfig.problemsRequired)
      : 1;

  const behavioralProgress =
    gateConfig.behavioralRequired > 0
      ? Math.min(1, currentBehavioral / gateConfig.behavioralRequired)
      : 1;

  const refactorsProgress =
    gateConfig.refactorsRequired > 0
      ? Math.min(1, currentRefactors / gateConfig.refactorsRequired)
      : 1;

  const coreWeight      = gateConfig.enforceSecondary ? 35 : 40;
  const secondaryWeight = gateConfig.enforceSecondary ?  5 :  0;

  const overall = Math.round(
    coverageProgress           * coreWeight +
    avgScoreProgress           * 25 +
    secondaryCoverageProgress  * secondaryWeight +
    techDebtProgress           * 10 +
    problemsProgress           * 10 +
    refactorsProgress          *  5 +
    behavioralProgress         * 10,
  );

  return {
    targetGrade,
    overall,
    coreCategories: coreReadiness,
    secondaryCategories: secondaryReadiness,
    coreCovMet,
    secondaryCovMet,
    secondaryAvgMet,
    secondaryMet,
    avgScoreMet,
    techDebtMet,
    problemsMet,
    refactorsMet,
    behavioralMet,
    allHardRequirementsMet,
    currentTechDebt,
    currentProblems,
    currentRefactors,
    currentBehavioral,
    requiredTechDebtMax: gateConfig.techDebtMax,
    requiredProblems: gateConfig.problemsRequired,
    requiredRefactors: gateConfig.refactorsRequired,
    requiredBehavioral: gateConfig.behavioralRequired,
    gateConfig,
  };
};

/**
 * Compute the cost multiplier for a company interview based on current readiness.
 * Used in CareerPage to display adjusted entry cost.
 */
export const selectInterviewCostMultiplier = (overall: number): number => {
  if (overall >= 80) return 1.0;
  if (overall >= 60) return 1.5;
  return 2.0;
};
