import React from 'react';
import type { GradeReadiness } from '../lib/gradeCalc';
import { CATEGORY_LABELS } from '../../../shared/constants';
import { ReadinessBar } from './ReadinessBar';

interface GradeGateChecklistProps {
  readiness: GradeReadiness;
}

// ─── Internal atoms ───────────────────────────────────────────────────────────

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{
    fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em',
    textTransform: 'uppercase', color: 'var(--ink-05)', marginBottom: 7,
  }}>
    {children}
  </div>
);

const Divider: React.FC = () => (
  <div style={{ borderTop: '1px solid var(--line-soft)', margin: '10px 0' }} />
);

const CheckRow: React.FC<{ met: boolean; label: string; detail?: string }> = ({
  met, label, detail,
}) => (
  <div style={{
    display: 'flex', alignItems: 'flex-start', gap: 7,
    fontFamily: 'var(--font-mono)', fontSize: 10,
  }}>
    <span style={{
      flexShrink: 0, fontWeight: 700, marginTop: 1,
      color: met ? 'var(--teal)' : 'var(--rust)',
    }}>
      {met ? '✓' : '✗'}
    </span>
    <span style={{ color: met ? 'var(--ink-02)' : 'var(--ink-04)' }}>
      {label}
      {detail && (
        <span style={{ marginLeft: 6, color: 'var(--ink-05)' }}>{detail}</span>
      )}
    </span>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * Detailed gate-requirement checklist for the CareerPage sidebar.
 *
 * Single .rail-card containing:
 *   1. Overall readiness bar
 *   2. Per-category coverage mini-bars for core categories
 *   3. Individual gate requirement checks
 *
 * Uses project design-system CSS variables and .rail-card class — no Tailwind.
 */
export const GradeGateChecklist: React.FC<GradeGateChecklistProps> = ({ readiness }) => {
  if (!readiness.gateConfig) return null;
  const { gateConfig } = readiness;

  const avgCoreScore =
    readiness.coreCategories.length > 0
      ? Math.round(
          readiness.coreCategories.reduce((s, c) => s + c.averageScore, 0) /
            readiness.coreCategories.length,
        )
      : 0;

  const activeSecondary = readiness.secondaryCategories.filter((c) => c.totalQuestions > 0);
  const avgSecondaryScore =
    activeSecondary.length > 0
      ? Math.round(activeSecondary.reduce((s, c) => s + c.averageScore, 0) / activeSecondary.length)
      : 0;

  return (
    <div className="rail-card">
      <div className="rt"><span>Gate Checklist</span></div>

      {/* ── 1. Overall readiness bar ────────────────────────────── */}
      <SectionLabel>Overall Readiness</SectionLabel>
      <ReadinessBar value={readiness.overall} />

      {/* ── 2. Core category coverage ───────────────────────────── */}
      {readiness.coreCategories.length > 0 && (
        <>
          <Divider />
          <SectionLabel>Core Coverage · Tier {gateConfig.tier}</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {readiness.coreCategories.map((cat) => (
              <div key={cat.category}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: 10,
                    color: cat.coverageMet ? 'var(--ink-02)' : 'var(--ink-04)',
                  }}>
                    {CATEGORY_LABELS[cat.category] ?? cat.category}
                  </span>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: 10,
                    fontVariantNumeric: 'tabular-nums',
                    color: cat.coverageMet ? 'var(--teal)' : 'var(--ink-05)',
                  }}>
                    {cat.clearedCount}/{cat.totalQuestions}
                    <span style={{ color: 'var(--ink-05)', marginLeft: 4 }}>
                      ({Math.round(cat.coverage * 100)}%)
                    </span>
                  </span>
                </div>
                {/* Mini bar — scaled to the required coverage, not 100% */}
                <div style={{
                  height: 3,
                  background: 'var(--bg-03)',
                  borderRadius: 'var(--r-sm)',
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${Math.min(100, (cat.coverage / gateConfig.coreCoverage) * 100)}%`,
                    background: cat.coverageMet ? 'var(--teal)' : 'var(--amber-dim)',
                    borderRadius: 'var(--r-sm)',
                    transition: 'width 400ms ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── 2b. Secondary category coverage (Middle/Senior only) ── */}
      {gateConfig.enforceSecondary && activeSecondary.length > 0 && (
        <>
          <Divider />
          <SectionLabel>Secondary Coverage</SectionLabel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {activeSecondary.map((cat) => (
              <div key={cat.category}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: 10,
                    color: cat.coverageMet ? 'var(--ink-02)' : 'var(--ink-04)',
                  }}>
                    {CATEGORY_LABELS[cat.category] ?? cat.category}
                  </span>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: 10,
                    fontVariantNumeric: 'tabular-nums',
                    color: cat.coverageMet ? 'var(--teal)' : 'var(--ink-05)',
                  }}>
                    {cat.clearedCount}/{cat.totalQuestions}
                    <span style={{ color: 'var(--ink-05)', marginLeft: 4 }}>
                      ({Math.round(cat.coverage * 100)}%)
                    </span>
                  </span>
                </div>
                <div style={{
                  height: 3, background: 'var(--bg-03)',
                  borderRadius: 'var(--r-sm)', overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${Math.min(100, (cat.coverage / gateConfig.secondaryCoverage) * 100)}%`,
                    background: cat.coverageMet ? 'var(--teal)' : 'var(--amber-dim)',
                    borderRadius: 'var(--r-sm)',
                    transition: 'width 400ms ease',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── 3. Gate requirement checklist ───────────────────────── */}
      <Divider />
      <SectionLabel>Gate Requirements</SectionLabel>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <CheckRow
          met={readiness.coreCovMet}
          label={`Core coverage ≥ ${Math.round(gateConfig.coreCoverage * 100)}% per category`}
        />
        <CheckRow
          met={readiness.avgScoreMet}
          label={`Core avg score ≥ ${gateConfig.coreAvgScore}`}
          detail={`now: ${avgCoreScore}`}
        />
        {gateConfig.enforceSecondary && (
          <>
            <CheckRow
              met={readiness.secondaryCovMet}
              label={`Secondary coverage ≥ ${Math.round(gateConfig.secondaryCoverage * 100)}% per category`}
            />
            <CheckRow
              met={readiness.secondaryAvgMet}
              label={`Secondary avg score ≥ ${gateConfig.secondaryAvgScore}`}
              detail={`now: ${avgSecondaryScore}`}
            />
          </>
        )}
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

      {/* ── Summary ─────────────────────────────────────────────── */}
      <div style={{
        marginTop: 10, paddingTop: 8,
        borderTop: '1px solid var(--line-soft)',
        fontFamily: 'var(--font-mono)', fontSize: 9.5,
        letterSpacing: '0.06em',
        color: readiness.allHardRequirementsMet ? 'var(--teal)' : 'var(--ink-05)',
      }}>
        {readiness.allHardRequirementsMet
          ? '✓ All requirements met — good luck on the interview!'
          : 'Complete the requirements above to maximise your chances.'}
      </div>
    </div>
  );
};
