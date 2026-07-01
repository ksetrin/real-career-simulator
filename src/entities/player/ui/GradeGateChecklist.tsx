import React from 'react';
import type { GradeReadiness } from '../lib/gradeCalc';
import { CATEGORY_LABELS } from '../../../shared/constants';
import { ReadinessBar } from './ReadinessBar';

interface GradeGateChecklistProps {
  readiness: GradeReadiness;
  variant?: 'sidebar' | 'hero';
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

// ─── Hero variant atoms ───────────────────────────────────────────────────────
const HeroGateRow: React.FC<{
  met: boolean;
  label: React.ReactNode;
  progress: number;
  threshold: number;
  valueDisplay: React.ReactNode;
  state?: 'met' | 'miss' | 'soft' | 'gate';
}> = ({ met, label, progress, threshold, valueDisplay, state }) => {
  const s = state || (met ? 'met' : 'miss');
  return (
    <div className={`gate-row ${s}`}>
      <span className="ic"></span>
      <span className="gnm">{label}</span>
      <div className="gtrack">
        <div className={`gfill${s === 'miss' ? ' rust' : ''}`} style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
        {threshold > 0 && threshold < 100 && (
          <div className="threshold" style={{ left: `${threshold}%` }} />
        )}
      </div>
      <span className="gv">{valueDisplay}</span>
    </div>
  );
};


// ─── Main component ───────────────────────────────────────────────────────────

export const GradeGateChecklist: React.FC<GradeGateChecklistProps> = ({ readiness, variant = 'sidebar' }) => {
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

  // ────────────────────────────────────────────────────────────────────────────
  // HERO VARIANT (CareerPage Center Panel - Boss Raid checklist)
  // ────────────────────────────────────────────────────────────────────────────
  if (variant === 'hero') {
    return (
      <div className="ch-checklist">
        <div className="h">
          ▸ ЧЕК-ЛИСТ ГРЕЙД-ГЕЙТА ·
          <b style={{ marginLeft: 4, color: readiness.allHardRequirementsMet ? 'var(--teal)' : 'var(--rust)' }}>
            {readiness.allHardRequirementsMet ? 'ВСЁ ВЫПОЛНЕНО' : 'НЕ ХВАТАЕТ ТРЕБОВАНИЙ'}
          </b>
        </div>

        {/* Core Coverage */}
        <HeroGateRow
          met={readiness.coreCovMet}
          label={<>Покрытие основных категорий T{gateConfig.tier} <b>HARD</b></>}
          progress={readiness.coreCategories.length > 0 ? (readiness.coreCategories.reduce((min, c) => Math.min(min, c.coverage), 1) * 100) : 0}
          threshold={gateConfig.coreCoverage * 100}
          valueDisplay={<>{Math.round(readiness.coreCategories.length > 0 ? readiness.coreCategories.reduce((min, c) => Math.min(min, c.coverage), 1) * 100 : 0)}<span className="req"> / {Math.round(gateConfig.coreCoverage * 100)}%</span></>}
        />

        {/* Secondary Coverage */}
        {gateConfig.enforceSecondary && (
          <HeroGateRow 
            met={readiness.secondaryCovMet}
            label={<>Покрытие второстепенных категорий <b>{gateConfig.enforceSecondary ? 'HARD' : 'SOFT'} · T-SHAPED</b></>}
            progress={activeSecondary.length > 0 ? (activeSecondary.reduce((min, c) => Math.min(min, c.coverage), 1) * 100) : 0}
            threshold={gateConfig.secondaryCoverage * 100}
            state={readiness.secondaryCovMet ? 'met' : (gateConfig.enforceSecondary ? 'miss' : 'soft')}
            valueDisplay={<>{Math.round(activeSecondary.length > 0 ? activeSecondary.reduce((min, c) => Math.min(min, c.coverage), 1) * 100 : 0)}<span className="req"> / {Math.round(gateConfig.secondaryCoverage * 100)}%</span></>}
          />
        )}

        {/* Core Avg Score */}
        <HeroGateRow 
          met={readiness.avgScoreMet}
          label={<>Средний балл · основные <b>HARD</b></>}
          progress={avgCoreScore}
          threshold={gateConfig.coreAvgScore}
          valueDisplay={<>{avgCoreScore}<span className="req"> / {gateConfig.coreAvgScore}</span></>}
        />

        {/* Secondary Avg Score */}
        {gateConfig.enforceSecondary && (
          <HeroGateRow 
            met={readiness.secondaryAvgMet}
            label={<>Средний балл · второстепенные <b>{gateConfig.enforceSecondary ? 'HARD' : 'SOFT'}</b></>}
            progress={avgSecondaryScore}
            threshold={gateConfig.secondaryAvgScore}
            state={readiness.secondaryAvgMet ? 'met' : (gateConfig.enforceSecondary ? 'miss' : 'soft')}
            valueDisplay={<>{avgSecondaryScore}<span className="req"> / {gateConfig.secondaryAvgScore}</span></>}
          />
        )}

        {/* Problems Required */}
        {gateConfig.problemsRequired > 0 && (
          <HeroGateRow 
            met={readiness.problemsMet}
            label={<>Задачи по коду · T{Math.max(1, gateConfig.tier - 1)}-T{gateConfig.tier}</>}
            progress={(readiness.currentProblems / gateConfig.problemsRequired) * 100}
            threshold={100}
            valueDisplay={<>{readiness.currentProblems}<span className="req"> / {gateConfig.problemsRequired}</span></>}
          />
        )}

        {/* Refactors Required */}
        {gateConfig.refactorsRequired > 0 && (
          <HeroGateRow 
            met={readiness.refactorsMet}
            label={<>Рефакторов выполнено</>}
            progress={(readiness.currentRefactors / gateConfig.refactorsRequired) * 100}
            threshold={100}
            valueDisplay={<>{readiness.currentRefactors}<span className="req"> / {gateConfig.refactorsRequired}</span></>}
          />
        )}

        {/* Behavioral Required */}
        {gateConfig.behavioralRequired > 0 && (
          <HeroGateRow 
            met={readiness.behavioralMet}
            label={<>STAR-сессии (Behavioral)</>}
            progress={(readiness.currentBehavioral / gateConfig.behavioralRequired) * 100}
            threshold={100}
            valueDisplay={<>{readiness.currentBehavioral}<span className="req"> / {gateConfig.behavioralRequired}</span></>}
          />
        )}

        {/* Tech Debt */}
        <HeroGateRow 
          met={readiness.techDebtMet}
          label={<>Tech debt</>}
          progress={gateConfig.techDebtMax > 0 ? (readiness.currentTechDebt / gateConfig.techDebtMax) * 100 : (readiness.currentTechDebt > 0 ? 100 : 0)}
          threshold={gateConfig.techDebtMax > 0 ? 100 : 0}
          valueDisplay={<>{readiness.currentTechDebt}<span className="req"> / &lt;{gateConfig.techDebtMax + 1}</span></>}
        />
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────────────────────
  // SIDEBAR VARIANT (Current .rail-card design)
  // ────────────────────────────────────────────────────────────────────────────
  return (
    <div className="rail-card">
      <div className="rt"><span>Чек-лист гейта</span></div>

      {/* ── 1. Overall readiness bar ────────────────────────────── */}
      <SectionLabel>Общая готовность</SectionLabel>
      <ReadinessBar value={readiness.overall} />

      {/* ── 2. Core category coverage ───────────────────────────── */}
      {readiness.coreCategories.length > 0 && (
        <>
          <Divider />
          <SectionLabel>Покрытие основных категорий · Tier {gateConfig.tier}</SectionLabel>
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
          <SectionLabel>Покрытие второстепенных категорий</SectionLabel>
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
      <SectionLabel>Требования гейта</SectionLabel>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        <CheckRow
          met={readiness.coreCovMet}
          label={`Покрытие основных категорий ≥ ${Math.round(gateConfig.coreCoverage * 100)}% на категорию`}
        />
        <CheckRow
          met={readiness.avgScoreMet}
          label={`Средний балл (core) ≥ ${gateConfig.coreAvgScore}`}
          detail={`сейчас: ${avgCoreScore}`}
        />
        {gateConfig.enforceSecondary && (
          <>
            <CheckRow
              met={readiness.secondaryCovMet}
              label={`Покрытие второстепенных категорий ≥ ${Math.round(gateConfig.secondaryCoverage * 100)}% на категорию`}
            />
            <CheckRow
              met={readiness.secondaryAvgMet}
              label={`Средний балл (secondary) ≥ ${gateConfig.secondaryAvgScore}`}
              detail={`сейчас: ${avgSecondaryScore}`}
            />
          </>
        )}
        <CheckRow
          met={readiness.techDebtMet}
          label={`Tech debt ≤ ${gateConfig.techDebtMax}`}
          detail={`сейчас: ${readiness.currentTechDebt}`}
        />
        {gateConfig.problemsRequired > 0 && (
          <CheckRow
            met={readiness.problemsMet}
            label={`Решено задач по коду ≥ ${gateConfig.problemsRequired}`}
            detail={`сейчас: ${readiness.currentProblems}`}
          />
        )}
        {gateConfig.refactorsRequired > 0 && (
          <CheckRow
            met={readiness.refactorsMet}
            label={`Рефакторов выполнено ≥ ${gateConfig.refactorsRequired}`}
            detail={`сейчас: ${readiness.currentRefactors}`}
          />
        )}
        {gateConfig.behavioralRequired > 0 && (
          <CheckRow
            met={readiness.behavioralMet}
            label={`Behavioral-сессий ≥ ${gateConfig.behavioralRequired}`}
            detail={`сейчас: ${readiness.currentBehavioral}`}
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
          ? '✓ Все требования выполнены — удачи на собеседовании!'
          : 'Выполни требования выше, чтобы повысить шансы.'}
      </div>
    </div>
  );
};
