import type { GradeId, ViewType } from '../../../shared/types';
import { GRADE_LABELS } from '../../../shared/constants/gradeSystem';
import { selectGradeReadiness, type GradeReadinessInput } from './gradeCalc';
import { selectTopicMastery, countProvenAtGrade } from './topicMastery';

// ─── A single ordered step on the road to the next rank ───────────────────────

export interface RoadStep {
  id: string;
  title: string;
  desc: string;
  /** Current progress value (display) */
  current: number;
  /** Target value that marks the step done */
  target: number;
  /** Unit suffix for display ('%', 'балл', 'вопр.', …) */
  unit: string;
  done: boolean;
  /** Where the "do it now" button takes the player; null = no nav */
  cta: { label: string; view: ViewType } | null;
}

export interface RankRoadmap {
  targetGrade: GradeId;
  targetLabel: string;
  /** Composite readiness 0–100 (mirrors GradeReadiness.overall) */
  overall: number;
  steps: RoadStep[];
  /** Index of the first not-done step — the ONE thing to do now. -1 when all done. */
  activeIdx: number;
  allDone: boolean;
}

export interface RankRoadmapInput extends GradeReadinessInput {
  faction: string | null;
  /** Number of Arena answers logged (type === 'legendary') — drives the warm-up step */
  legendaryAnswerCount: number;
}

/**
 * Turns the (tested) grade-readiness snapshot into an ordered, human, hand-holding
 * checklist toward the NEXT rank. Steps that are trivially satisfied for the current
 * target (e.g. 0 behavioral sessions required at Intern) are omitted.
 */
export function selectRankRoadmap(input: RankRoadmapInput): RankRoadmap {
  const r = selectGradeReadiness(input);
  const steps: RoadStep[] = [];
  const isIntern = r.targetGrade === 'intern';

  // ── Warm-up — only framed for the very first rank ──────────────────────────
  if (isIntern) {
    steps.push({
      id: 'warmup',
      title: 'Размяться на Арене',
      desc: 'Ответь на 3 любых вопроса на Арене — освоишься и откроешь базовые модули.',
      current: Math.min(3, input.legendaryAnswerCount),
      target: 3,
      unit: 'вопр.',
      done: input.legendaryAnswerCount >= 3,
      cta: { label: 'На Арену', view: 'arena' },
    });
  }

  // ── Prove your level on core topics (replaces raw coverage + quality) ──────
  // Anti-grind: a topic counts once you've DEMONSTRATED the target grade on it,
  // not once you've answered every question. Concept Tree counts at a discount.
  if (r.gateConfig && r.coreCategories.length > 0) {
    const coreCats = r.coreCategories.map((c) => c.category);
    const mastery = selectTopicMastery(input.archiveLogs, coreCats);
    const provenForTarget = countProvenAtGrade(mastery, r.targetGrade);
    const requiredProven = Math.max(1, Math.ceil(coreCats.length * r.gateConfig.coreCoverage));
    steps.push({
      id: 'mastery',
      title: `Докажи уровень ${GRADE_LABELS[r.targetGrade]} в основных темах`,
      desc: `Ответь на Арене так, чтобы показать уровень ${GRADE_LABELS[r.targetGrade]} в нужном числе core-тем. Доказал тему — двигайся к следующей, не долби одно и то же. Concept Tree засчитывается, но с понижающим коэффициентом.`,
      current: provenForTarget,
      target: requiredProven,
      unit: 'тем',
      done: provenForTarget >= requiredProven,
      cta: { label: 'На Арену', view: 'arena' },
    });
  }

  // ── Coding problems ────────────────────────────────────────────────────────
  if (r.requiredProblems > 0) {
    steps.push({
      id: 'problems',
      title: `Решить ${r.requiredProblems} ${r.requiredProblems === 1 ? 'задачу' : 'задач'} (балл ≥ 75)`,
      desc: 'Закрой практические задачи в Sim Lab / Problems.',
      current: r.currentProblems,
      target: r.requiredProblems,
      unit: 'зад.',
      done: r.problemsMet,
      cta: { label: 'К задачам', view: 'problems' },
    });
  }

  // ── Refactors (tech-debt cleanup) ──────────────────────────────────────────
  if (r.requiredRefactors > 0) {
    steps.push({
      id: 'refactors',
      title: `Зарефакторить ${r.requiredRefactors} ответа в Архиве`,
      desc: 'Перепройди слабые ответы из Архива и закрой техдолг.',
      current: r.currentRefactors,
      target: r.requiredRefactors,
      unit: 'шт.',
      done: r.refactorsMet,
      cta: { label: 'В Архив', view: 'archive' },
    });
  }

  // ── Behavioral (STAR) sessions ─────────────────────────────────────────────
  if (r.requiredBehavioral > 0) {
    steps.push({
      id: 'behavioral',
      title: `Пройти ${r.requiredBehavioral} behavioral-сессий`,
      desc: 'STAR-истории для софт-скиллов.',
      current: r.currentBehavioral,
      target: r.requiredBehavioral,
      unit: 'шт.',
      done: r.behavioralMet,
      cta: { label: 'Behavioral', view: 'behavioral' },
    });
  }

  // ── Final: pass the certification interview ────────────────────────────────
  steps.push({
    id: 'certify',
    title: `Пройти собеседование на ${GRADE_LABELS[r.targetGrade]}`,
    desc: r.allHardRequirementsMet
      ? 'Все требования выполнены — иди в Career и подтверди ранг!'
      : 'Выполни шаги выше, затем пройди сертификационное интервью в Career.',
    current: r.allHardRequirementsMet ? 1 : 0,
    target: 1,
    unit: '',
    // Never "done" inside a roadmap: once certified, the roadmap re-targets the next grade.
    done: false,
    cta: { label: 'В Career', view: 'career' },
  });

  const activeIdx = steps.findIndex((s) => !s.done);
  return {
    targetGrade: r.targetGrade,
    targetLabel: GRADE_LABELS[r.targetGrade],
    overall: r.overall,
    steps,
    activeIdx,
    allDone: activeIdx === -1,
  };
}
