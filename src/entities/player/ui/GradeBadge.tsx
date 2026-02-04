import React from 'react';
import type { GradeId } from '../../../shared/types';
import { GRADE_LABELS } from '../../../shared/constants/gradeSystem';
import { ROLES } from '../../../shared/constants/roles';

// Maps each grade to the vault pill-tag colour modifier
const GRADE_PILL_MOD: Record<GradeId, string> = {
  ungraded: '',
  intern:   'teal',
  junior:   'teal',
  middle:   'amber',
  senior:   'orchid',
  techlead: 'hazard',
};

interface GradeBadgeProps {
  grade: GradeId;
  /** When provided shows "GRADE · RoleFirstWord" */
  roleId?: string;
  /** Extra className appended to pill-tag */
  className?: string;
}

/**
 * Compact inline badge: `◆ JUNIOR · Frontend`
 * Uses the project's `.pill-tag` CSS class + colour modifier.
 */
export const GradeBadge: React.FC<GradeBadgeProps> = ({ grade, roleId, className = '' }) => {
  const role = ROLES.find((r) => r.id === roleId);
  const mod  = GRADE_PILL_MOD[grade];
  const cls  = mod ? `pill-tag ${mod}` : 'pill-tag';

  return (
    <span
      className={`${cls} ${className}`.trim()}
      style={{
        fontSize: 10,
        letterSpacing: '0.12em',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
      }}
    >
      <span aria-hidden>◆</span>
      <span>{GRADE_LABELS[grade].toUpperCase()}</span>
      {role && (
        <>
          <span style={{ opacity: 0.35 }} aria-hidden>·</span>
          <span style={{ opacity: 0.65 }}>{role.label.split(' ')[0]}</span>
        </>
      )}
    </span>
  );
};
