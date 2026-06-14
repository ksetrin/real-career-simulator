import React from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { useSessionStore } from '../../../shared/store/useSessionStore';
import { selectRankRoadmap } from '../lib/careerPath';
import { GRADE_REWARDS } from '../../../shared/constants/gradeSystem';
import type { ViewType } from '../../../shared/types';

/**
 * Dashboard hero — the hand-holding "what do I do next?" guide toward the next rank.
 *
 * Surfaces ONE active step at a time (big, with a CTA) plus a compact strip of the
 * remaining steps, so an UNGRADED player always knows the next concrete action.
 * Reuses the tested grade-readiness logic via selectRankRoadmap.
 */
export const RankRoadmap: React.FC<{ onNavigate: (view: ViewType) => void }> = ({ onNavigate }) => {
  const currentGrade                = useGameStore((s) => s.currentGrade);
  const targetRole                  = useGameStore((s) => s.targetRole);
  const clearedQuestions            = useGameStore((s) => s.clearedQuestions);
  const archiveLogs                 = useGameStore((s) => s.archiveLogs);
  const behavioralSessionsCompleted = useGameStore((s) => s.behavioralSessionsCompleted);
  const faction                     = useGameStore((s) => s.faction);
  const problemEvaluations          = useSessionStore((s) => s.problemEvaluations);

  const legendaryAnswerCount = archiveLogs.filter((e) => e.type === 'legendary').length;

  const roadmap = selectRankRoadmap({
    currentGrade, targetRole, clearedQuestions, archiveLogs,
    problemEvaluations, behavioralSessionsCompleted,
    faction, legendaryAnswerCount,
  });

  if (currentGrade === 'techlead') {
    return (
      <div className="rail-card" style={{ margin: '12px 22px 0', borderLeft: '3px solid var(--amber)' }}>
        <div className="rt"><span>Карьерный путь</span></div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--amber)', letterSpacing: '0.1em' }}>
          ✦ Достигнут максимальный ранг — Tech Lead
        </div>
      </div>
    );
  }

  const active = roadmap.activeIdx >= 0 ? roadmap.steps[roadmap.activeIdx] : null;
  const total = roadmap.steps.length;
  const pct = active && active.target > 0 ? Math.min(100, Math.round((active.current / active.target) * 100)) : 0;

  const overallMod = roadmap.overall >= 80 ? 'teal' : roadmap.overall >= 60 ? 'amber' : 'rust';
  const reward = GRADE_REWARDS[roadmap.targetGrade];

  return (
    <div
      style={{
        margin: '12px 22px 0',
        background: 'var(--bg-01)',
        border: '1px solid var(--line-soft)',
        borderLeft: '3px solid var(--amber)',
        borderRadius: 'var(--r-sm)',
        padding: '12px 16px',
        flexShrink: 0,
      }}
    >
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--ink-04)', fontWeight: 700 }}>
          ▸ Дорога к рангу · <span style={{ color: 'var(--amber)' }}>{roadmap.targetLabel}</span>
        </span>
        <span className="grow" style={{ flex: 1 }} />
        <span className={`pill ${overallMod}`}>готовность {roadmap.overall}%</span>
      </div>

      {/* ── Reward preview — the carrot: what this rank pays off ── */}
      {reward && (reward.certGold > 0 || reward.unlocks.length > 0) && (
        <div style={{
          display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8,
          marginBottom: 10, padding: '7px 10px',
          border: '1px dashed var(--line-soft)', borderRadius: 'var(--r-sm)',
          background: 'color-mix(in srgb, var(--teal) 5%, transparent)',
        }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-04)', fontWeight: 700 }}>
            🏆 Награда за {roadmap.targetLabel}:
          </span>
          {reward.certGold > 0 && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)', fontWeight: 700 }}>
              +{reward.certGold} gold
            </span>
          )}
          {reward.unlocks[0] && (
            <span style={{ fontSize: 11, color: 'var(--ink-03)' }}>
              · {reward.unlocks[0]}
            </span>
          )}
        </div>
      )}

      {active && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--amber)', fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--amber)', boxShadow: '0 0 6px var(--amber-glow)', animation: 'pulse-soft 1.6s ease-in-out infinite' }} />
              Шаг {roadmap.activeIdx + 1} из {total} · сейчас
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink-00)', fontWeight: 600, lineHeight: 1.3, marginBottom: 3 }}>
              {active.title}
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-04)', lineHeight: 1.4, marginBottom: 8 }}>
              {active.desc}
            </div>
            {active.target > 0 && active.id !== 'certify' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className={`track ${overallMod}`} style={{ flex: 1, maxWidth: 260 }}>
                  <div className="fill" style={{ width: `${pct}%` }} />
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-03)', fontWeight: 700 }}>
                  {active.current} / {active.target} {active.unit}
                </span>
              </div>
            )}
          </div>
          {active.cta && (
            <button className="cta-jumbo" onClick={() => onNavigate(active.cta!.view)}>
              {active.cta.label} <span className="arrow">›</span>
            </button>
          )}
        </div>
      )}

      {/* ── Compact step strip ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--line-soft)' }}>
        {roadmap.steps.map((s, i) => {
          const isActive = i === roadmap.activeIdx;
          const color = s.done ? 'var(--teal)' : isActive ? 'var(--amber)' : 'var(--ink-05)';
          return (
            <span
              key={s.id}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.04em',
                color,
                opacity: s.done || isActive ? 1 : 0.6,
                padding: '3px 8px',
                border: `1px solid ${isActive ? 'var(--amber-dim)' : 'var(--line-soft)'}`,
                borderRadius: 'var(--r-sm)',
                background: isActive ? 'var(--amber-bed)' : 'transparent',
              }}
            >
              <span style={{ fontWeight: 700 }}>{s.done ? '✓' : isActive ? '▶' : '○'}</span>
              {s.title}
            </span>
          );
        })}
      </div>
    </div>
  );
};
