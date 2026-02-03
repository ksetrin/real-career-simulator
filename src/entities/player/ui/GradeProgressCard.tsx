import React from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { selectGradeReadiness } from '../lib/gradeCalc';
import { GRADE_LABELS } from '../../../shared/constants/gradeSystem';
import { CATEGORY_LABELS } from '../../../shared/constants';
import { GradeBadge } from './GradeBadge';
import { ReadinessBar } from './ReadinessBar';

/**
 * Dashboard widget — primary career-progress indicator.
 *
 * Shows:
 * - Current grade badge (grade + specialisation)
 * - Readiness bar towards next grade certification
 * - Top-3 coverage gaps in core categories
 * - Hint about what to do next
 */
export const GradeProgressCard: React.FC = () => {
  const currentGrade = useGameStore((s) => s.currentGrade);
  const targetRole = useGameStore((s) => s.targetRole);
  const clearedQuestions = useGameStore((s) => s.clearedQuestions);
  const archiveLogs = useGameStore((s) => s.archiveLogs);
  const problemEvaluations = useGameStore((s) => s.problemEvaluations);
  const behavioralSessionsCompleted = useGameStore((s) => s.behavioralSessionsCompleted);

  const readiness = selectGradeReadiness({
    currentGrade,
    targetRole,
    clearedQuestions,
    archiveLogs,
    problemEvaluations,
    behavioralSessionsCompleted,
  });

  const isMaxGrade = currentGrade === 'techlead';
  const nextGradeLabel = GRADE_LABELS[readiness.targetGrade];

  // Three weakest core categories sorted by coverage ascending
  const topGaps = [...readiness.coreCategories]
    .filter((c) => c.totalQuestions > 0)
    .sort((a, b) => a.coverage - b.coverage)
    .slice(0, 3);

  return (
    <div className="rounded-lg border border-zinc-700/60 bg-zinc-900 p-4 space-y-3">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Career Grade
          </p>
          <GradeBadge grade={currentGrade} roleId={targetRole} />
        </div>

        {!isMaxGrade && (
          <div className="text-right shrink-0">
            <p className="text-[10px] font-mono text-zinc-500">
              Next: {nextGradeLabel}
            </p>
            <p className="text-sm font-bold font-mono text-zinc-100">
              {readiness.overall}%
            </p>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {!isMaxGrade && readiness.gateConfig && (
        <ReadinessBar value={readiness.overall} showLabel={false} />
      )}

      {/* Coverage gaps */}
      {!isMaxGrade && topGaps.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Coverage gaps (Tier {readiness.gateConfig?.tier})
          </p>
          {topGaps.map((cat) => (
            <div
              key={cat.category}
              className="flex items-center justify-between text-xs font-mono"
            >
              <span className="text-zinc-400">
                {CATEGORY_LABELS[cat.category] ?? cat.category}
              </span>
              <span className={cat.coverageMet ? 'text-emerald-400' : 'text-zinc-500'}>
                {Math.round(cat.coverage * 100)}%
                <span className="text-zinc-700">
                  {' '}/ {Math.round((readiness.gateConfig?.coreCoverage ?? 0) * 100)}%
                </span>
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Footer hint */}
      {!isMaxGrade && (
        <div className="pt-1 border-t border-zinc-800">
          <p className="text-[10px] font-mono text-zinc-600">
            {readiness.allHardRequirementsMet
              ? `✓ Ready — attempt ${nextGradeLabel} interview in Career`
              : `Complete gaps above, then attempt ${nextGradeLabel} interview`}
          </p>
        </div>
      )}

      {isMaxGrade && (
        <p className="text-xs font-mono text-amber-400">✦ Maximum grade achieved</p>
      )}
    </div>
  );
};
