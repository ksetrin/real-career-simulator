import React from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { selectTopicMastery } from '../lib/topicMastery';
import { GRADE_LABELS, GRADE_TIER, getTargetGrade } from '../../../shared/constants/gradeSystem';
import { ROLES } from '../../../shared/constants/roles';
import { CATEGORY_LABELS } from '../../../shared/constants';

/**
 * Recognition widget — shows the grade the player has PROVEN on each core topic.
 * Makes "I'm already above Intern on React" visible, and signals which topics are
 * done (don't grind them) vs still need proving toward the next rank.
 */
export const TopicMasteryCard: React.FC = () => {
  const currentGrade = useGameStore((s) => s.currentGrade);
  const targetRole   = useGameStore((s) => s.targetRole);
  const archiveLogs  = useGameStore((s) => s.archiveLogs);

  const role = ROLES.find((r) => r.id === targetRole);
  const coreCats = role?.coreCategories ?? [];
  if (coreCats.length === 0) return null;

  const targetGrade = getTargetGrade(currentGrade);
  const targetTier = GRADE_TIER[targetGrade];
  const mastery = selectTopicMastery(archiveLogs, coreCats);
  const provenForTarget = mastery.filter((m) => m.provenTier >= targetTier).length;

  return (
    <div className="rail-card">
      <div className="rt">
        <span>Доказанный уровень тем</span>
        <span className="grow" />
        <span className={`pill ${provenForTarget >= coreCats.length ? 'teal' : 'amber'}`}>
          {provenForTarget}/{coreCats.length} → {GRADE_LABELS[targetGrade]}
        </span>
      </div>

      <div className="kv-grid" style={{ fontSize: 10, marginTop: 6 }}>
        {mastery.map((m) => {
          const meetsTarget = m.provenTier >= targetTier;
          const aboveRank = m.provenTier > GRADE_TIER[currentGrade];
          const color = m.provenGrade
            ? (meetsTarget ? 'var(--teal)' : 'var(--amber)')
            : 'var(--ink-05)';
          return (
            <React.Fragment key={m.category}>
              <span className="k">{CATEGORY_LABELS[m.category] ?? m.category}</span>
              <span className="v" style={{ color }}>
                {m.provenGrade ? GRADE_LABELS[m.provenGrade] : '—'}
                {aboveRank && m.provenGrade && (
                  <span style={{ color: 'var(--amber)', marginLeft: 4 }} title="Выше твоего ранга">★</span>
                )}
                {meetsTarget && <span style={{ marginLeft: 4 }}>✓</span>}
              </span>
            </React.Fragment>
          );
        })}
      </div>

      <div style={{ paddingTop: 7, marginTop: 6, borderTop: '1px solid var(--line-soft)', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', lineHeight: 1.5 }}>
        Доказывай уровень на Арене (Concept Tree — с понижающим коэф.). Тема с ✓ закрыта для ранга — не задерживайся, бери следующую.
      </div>
    </div>
  );
};
