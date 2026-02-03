import React from 'react';
import {
  READINESS_THRESHOLD_HIGH,
  READINESS_THRESHOLD_MID,
  READINESS_COST_MULTIPLIER_MID,
  READINESS_COST_MULTIPLIER_LOW,
} from '../../../shared/constants/gradeSystem';

interface ReadinessBarProps {
  /** Readiness 0–100 */
  value: number;
  /** Show the percentage label and status hint below the bar (default true) */
  showLabel?: boolean;
  /** Additional Tailwind classes on the wrapper */
  className?: string;
}

const barColor = (v: number): string => {
  if (v >= READINESS_THRESHOLD_HIGH) return 'bg-emerald-500';
  if (v >= READINESS_THRESHOLD_MID)  return 'bg-amber-500';
  return 'bg-red-500';
};

const statusHint = (v: number): { label: string; cls: string } => {
  if (v >= READINESS_THRESHOLD_HIGH)
    return { label: 'Ready — normal cost', cls: 'text-emerald-400' };
  if (v >= READINESS_THRESHOLD_MID)
    return { label: `Risk premium ×${READINESS_COST_MULTIPLIER_MID}`, cls: 'text-amber-400' };
  return {
    label: `⚠ Low readiness — cost ×${READINESS_COST_MULTIPLIER_LOW}`,
    cls: 'text-red-400',
  };
};

/**
 * Thin progress bar with optional status label.
 * Colour-codes by readiness threshold matching the soft-gate cost tiers.
 */
export const ReadinessBar: React.FC<ReadinessBarProps> = ({
  value,
  showLabel = true,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const hint = statusHint(clamped);

  return (
    <div className={`w-full ${className}`}>
      <div className="relative h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`absolute inset-y-0 left-0 ${barColor(clamped)} transition-all duration-500 ease-out rounded-full`}
          style={{ width: `${clamped}%` }}
        />
      </div>

      {showLabel && (
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs font-mono text-zinc-500">{clamped}%</span>
          <span className={`text-xs font-mono ${hint.cls}`}>{hint.label}</span>
        </div>
      )}
    </div>
  );
};
