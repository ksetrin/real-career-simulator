import type { ArchiveEntry, GradeId } from '../../../shared/types';
import {
  GRADE_TIER,
  gradeFromTier,
  CONCEPT_MASTERY_COEFFICIENT,
} from '../../../shared/constants/gradeSystem';
import { SCORE_ACCEPTABLE_THRESHOLD } from '../../../shared/constants/economy';

// Closed-book sources count at full weight; open-book Concept Tree is discounted.
const CONCEPT_TYPES: ReadonlySet<ArchiveEntry['type']> = new Set(['concept']);

function sourceWeight(type: ArchiveEntry['type']): number {
  return CONCEPT_TYPES.has(type) ? CONCEPT_MASTERY_COEFFICIENT : 1.0;
}

/**
 * The highest grade tier a player has *proven* on a category, derived from the
 * `demonstratedGrade` of passing archive entries. Concept-Tree evidence is
 * discounted (self-study). Returns 0 when nothing is proven yet.
 */
export function categoryProvenTier(archiveLogs: ArchiveEntry[], category: string): number {
  let best = 0;
  for (const e of archiveLogs) {
    if (e.category !== category) continue;
    if (!e.demonstratedGrade) continue;
    if (e.score < SCORE_ACCEPTABLE_THRESHOLD) continue;
    const points = GRADE_TIER[e.demonstratedGrade] * sourceWeight(e.type);
    if (points > best) best = points;
  }
  return Math.floor(best);
}

export interface CategoryMastery {
  category: string;
  /** Proven (discount-adjusted) tier, 0–5 */
  provenTier: number;
  /** Proven grade for display, or null when nothing proven */
  provenGrade: GradeId | null;
  /** Best demonstrated grade ignoring discount — used to recognise "above your rank" */
  bestRawGrade: GradeId | null;
  /** How many passing, level-tagged answers back this category */
  evidenceCount: number;
}

/** Per-category mastery snapshot for the given categories. */
export function selectTopicMastery(
  archiveLogs: ArchiveEntry[],
  categories: string[],
): CategoryMastery[] {
  return categories.map((category) => {
    let bestRaw = 0;
    let evidenceCount = 0;
    for (const e of archiveLogs) {
      if (e.category !== category || !e.demonstratedGrade) continue;
      if (e.score < SCORE_ACCEPTABLE_THRESHOLD) continue;
      evidenceCount += 1;
      const raw = GRADE_TIER[e.demonstratedGrade];
      if (raw > bestRaw) bestRaw = raw;
    }
    const provenTier = categoryProvenTier(archiveLogs, category);
    return {
      category,
      provenTier,
      provenGrade: gradeFromTier(provenTier),
      bestRawGrade: gradeFromTier(bestRaw),
      evidenceCount,
    };
  });
}

/** Count of categories proven at or above a target grade. */
export function countProvenAtGrade(
  mastery: CategoryMastery[],
  targetGrade: GradeId,
): number {
  const targetTier = GRADE_TIER[targetGrade];
  return mastery.filter((m) => m.provenTier >= targetTier).length;
}
