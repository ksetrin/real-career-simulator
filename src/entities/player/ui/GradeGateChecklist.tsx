import React from 'react';
import type { GradeReadiness } from '../lib/gradeCalc';
import { CATEGORY_LABELS } from '../../../shared/constants';
import { ReadinessBar } from './ReadinessBar';

interface GradeGateChecklistProps {
  readiness: GradeReadiness;
}

// ─── Atomic check row ─────────────────────────────────────────────────────────
const CheckRow: React.FC<{
  met: boolean;
  label: string;
  detail?: string;
}> = ({ met, label, detail }) => (
  <div className="flex items-start gap-2 text-xs font-mono">
    <span
      className={`mt-px shrink-0 font-bold ${met ? 'text-emerald-400' : 'text-red-500'}`}
      aria-label={met ? 'Requirement met' : 'Requirement not met'}
    >
      {met ? '✓' : '✗'}
    </span>
    <span className={met ? 'text-zinc-300' : 'text-zinc-400'}>
      {label}
      {detail && (
        <span className="ml-1.5 text-zinc-600 tabular-nums">{detail}</span>
      )}
    </span>
  </div>
);

/**
 * Detailed gate-requirement checklist for the CareerPage sidebar.
 *
 * Displays:
 * - Overall readiness bar
 * - Per-category coverage mini-bars for core categories
 * - Individual gate checks (avg score, tech debt, problems, refactors, behavioral)
 */
export const GradeGateChecklist: React.FC<GradeGateChecklistProps> = ({
  readiness,
}) => {
  if (!readiness.gateConfig) return null;
  const { gateConfig } = readiness;

  const avgCoreScore =
    readiness.coreCategories.length > 0
      ? Math.round(
          readiness.coreCategories.reduce((s, c) => s + c.averageScore, 0) /
            readiness.coreCategories.length,
        )
      : 0;

  return (
    <div className="space-y-4 text-sm">
      {/* Overall readiness */}
      <div className="space-y-1">
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
          Overall Readiness
        </p>
        <ReadinessBar value={readiness.overall} />
      </div>

      {/* Core category coverage */}
      {readiness.coreCategories.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Core Coverage — Tier {gateConfig.tier}
          </p>
          {readiness.coreCategories.map((cat) => (
            <div key={cat.category} className="space-y-0.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className={cat.coverageMet ? 'text-zinc-300' : 'text-zinc-500'}>
                  {CATEGORY_LABELS[cat.category] ?? cat.category}
                </span>
                <span
                  className={`tabular-nums ${cat.coverageMet ? 'text-emerald-400' : 'text-zinc-500'}`}
                >
                  {cat.clearedCount}/{cat.totalQuestions}
                  <span className="text-zinc-600 ml-1">
                    ({Math.round(cat.coverage * 100)}%)
                  </span>
                </span>
              </div>
              {/* Mini progress bar scaled to the required coverage */}
              <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    cat.coverageMet ? 'bg-emerald-500' : 'bg-zinc-600'
                  }`}
                  style={{
                    width: `${Math.min(100, (cat.coverage / gateConfig.coreCoverage) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Gate requirement checklist */}
      <div className="space-y-2">
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
          Gate Requirements
        </p>

        <CheckRow
          met={readiness.coreCovMet}
          label={`Core coverage ≥ ${Math.round(gateConfig.coreCoverage * 100)}% per category`}
        />
        <CheckRow
          met={readiness.avgScoreMet}
          label={`Core avg score ≥ ${gateConfig.coreAvgScore}`}
          detail={`now: ${avgCoreScore}`}
        />
        <CheckRow
          met={readiness.techDebtMet}
          label={`Tech debt ≤ ${gateConfig.techDebtMax}`}
          detail={`now: ${readiness.currentTechDebt}`}
        />
        {gateConfig.problemsRequired > 0 && (
          <CheckRow
            met={readiness.problemsMet}
            label={`Code problems solved ≥ ${gateConfig.problemsRequired}`}
            detail={`now: ${readiness.currentProblems}`}
          />
        )}
        {gateConfig.refactorsRequired > 0 && (
          <CheckRow
            met={readiness.refactorsMet}
            label={`Refactors completed ≥ ${gateConfig.refactorsRequired}`}
            detail={`now: ${readiness.currentRefactors}`}
          />
        )}
        {gateConfig.behavioralRequired > 0 && (
          <CheckRow
            met={readiness.behavioralMet}
            label={`Behavioral sessions ≥ ${gateConfig.behavioralRequired}`}
            detail={`now: ${readiness.currentBehavioral}`}
          />
        )}
      </div>

      {/* Summary */}
      <div className={`pt-2 border-t border-zinc-800 text-xs font-mono ${
        readiness.allHardRequirementsMet ? 'text-emerald-400' : 'text-zinc-600'
      }`}>
        {readiness.allHardRequirementsMet
          ? '✓ All requirements met — good luck on the interview!'
          : 'Complete the requirements above to maximise your chances.'}
      </div>
    </div>
  );
};
