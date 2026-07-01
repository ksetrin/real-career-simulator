import React from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { useSessionStore } from '../../../shared/store/useSessionStore';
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
 *
 * Uses project design-system CSS variables and .rail-card/.kv-grid classes.
 */
export const GradeProgressCard: React.FC = () => {
  const currentGrade               = useGameStore((s) => s.currentGrade);
  const targetRole                 = useGameStore((s) => s.targetRole);
  const clearedQuestions           = useGameStore((s) => s.clearedQuestions);
  const archiveLogs                = useGameStore((s) => s.archiveLogs);
  const problemEvaluations         = useSessionStore((s) => s.problemEvaluations);
  const behavioralSessionsCompleted = useGameStore((s) => s.behavioralSessionsCompleted);

  const readiness = selectGradeReadiness({
    currentGrade, targetRole, clearedQuestions,
    archiveLogs, problemEvaluations, behavioralSessionsCompleted,
  });

  const isMaxGrade     = currentGrade === 'techlead';
  const nextGradeLabel = GRADE_LABELS[readiness.targetGrade];

  // Three weakest core categories (most coverage gap first)
  const topGaps = [...readiness.coreCategories]
    .filter((c) => c.totalQuestions > 0)
    .sort((a, b) => a.coverage - b.coverage)
    .slice(0, 3);

  // Pill colour for overall %
  const overallPillMod = readiness.overall >= 80 ? 'teal'
    : readiness.overall >= 60 ? 'amber'
    : 'rust';

  return (
    <div className="rail-card">
      {/* ── Header row ─────────────────────────────────────────── */}
      <div className="rt">
        <span>Карьерный грейд</span>
        <span className="grow" />
        {!isMaxGrade && (
          <span className={`pill ${overallPillMod}`}>
            {readiness.overall}%
          </span>
        )}
      </div>

      {/* ── Grade badge + next target ──────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', marginBottom: 10,
      }}>
        <GradeBadge grade={currentGrade} roleId={targetRole} />
        {!isMaxGrade && (
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 9,
            color: 'var(--ink-05)', letterSpacing: '0.12em',
          }}>
            ДАЛЕЕ: {nextGradeLabel.toUpperCase()}
          </span>
        )}
      </div>

      {/* ── Readiness bar ──────────────────────────────────────── */}
      {!isMaxGrade && readiness.gateConfig && (
        <div style={{ marginBottom: 10 }}>
          <ReadinessBar value={readiness.overall} showLabel={false} />
        </div>
      )}

      {/* ── Coverage gaps ──────────────────────────────────────── */}
      {!isMaxGrade && topGaps.length > 0 && (
        <div style={{ marginBottom: 8 }}>
          <div style={{
            fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em',
            textTransform: 'uppercase', color: 'var(--ink-05)', marginBottom: 6,
          }}>
            Пробелы в покрытии · Уровень {readiness.gateConfig?.tier}
          </div>
          <div className="kv-grid" style={{ fontSize: 10 }}>
            {topGaps.map((cat) => (
              <React.Fragment key={cat.category}>
                <span className="k">
                  {CATEGORY_LABELS[cat.category] ?? cat.category}
                </span>
                <span className={`v${cat.coverageMet ? ' teal' : ''}`}>
                  {Math.round(cat.coverage * 100)}%
                  <span style={{ color: 'var(--ink-05)', marginLeft: 3, fontWeight: 400 }}>
                    / {Math.round((readiness.gateConfig?.coreCoverage ?? 0) * 100)}%
                  </span>
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* ── Footer hint ────────────────────────────────────────── */}
      {!isMaxGrade && (
        <div style={{
          paddingTop: 7,
          borderTop: '1px solid var(--line-soft)',
          fontFamily: 'var(--font-mono)', fontSize: 9,
          letterSpacing: '0.06em',
          color: readiness.allHardRequirementsMet ? 'var(--teal)' : 'var(--ink-05)',
        }}>
          {readiness.allHardRequirementsMet
            ? `✓ Готов — попробуй интервью на ${nextGradeLabel} в Career`
            : `Закрой пробелы выше, затем попробуй интервью на ${nextGradeLabel}`}
        </div>
      )}

      {isMaxGrade && (
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 10,
          color: 'var(--amber)', letterSpacing: '0.1em',
        }}>
          ✦ Достигнут максимальный грейд
        </div>
      )}
    </div>
  );
};
