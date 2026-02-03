import React from 'react';
import type { GradeId } from '../../../shared/types';
import { GRADE_LABELS } from '../../../shared/constants/gradeSystem';
import { ROLES } from '../../../shared/constants/roles';

// One colour token per grade — accent text + matching border
const GRADE_COLOR: Record<GradeId, string> = {
  ungraded: 'text-zinc-400 border-zinc-600',
  intern:   'text-emerald-400 border-emerald-700',
  junior:   'text-cyan-400 border-cyan-700',
  middle:   'text-blue-400 border-blue-700',
  senior:   'text-violet-400 border-violet-700',
  techlead: 'text-amber-400 border-amber-700',
};

interface GradeBadgeProps {
  grade: GradeId;
  /** Optional role ID — when provided, shows "GRADE · Role" */
  roleId?: string;
  /** Additional Tailwind classes */
  className?: string;
}

/**
 * Compact inline badge: `◆ JUNIOR · Frontend`
 * Rendered in header, player card, or anywhere a grade label is needed.
 */
export const GradeBadge: React.FC<GradeBadgeProps> = ({
  grade,
  roleId,
  className = '',
}) => {
  const role = ROLES.find((r) => r.id === roleId);
  const colorClass = GRADE_COLOR[grade];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-mono font-semibold border rounded ${colorClass} ${className}`}
    >
      <span aria-hidden>◆</span>
      <span>{GRADE_LABELS[grade].toUpperCase()}</span>
      {role && (
        <>
          <span className="opacity-30" aria-hidden>·</span>
          <span className="opacity-70">{role.label.split(' ')[0]}</span>
        </>
      )}
    </span>
  );
};
