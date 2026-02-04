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
  /** Show percentage label and status hint below the bar (default true) */
  showLabel?: boolean;
}

const barColor = (v: number): string => {
  if (v >= READINESS_THRESHOLD_HIGH) return 'var(--teal)';
  if (v >= READINESS_THRESHOLD_MID)  return 'var(--amber)';
  return 'var(--rust)';
};

const statusHint = (v: number): { label: string; color: string } => {
  if (v >= READINESS_THRESHOLD_HIGH)
    return { label: 'Ready — normal cost', color: 'var(--teal)' };
  if (v >= READINESS_THRESHOLD_MID)
    return { label: `Risk premium ×${READINESS_COST_MULTIPLIER_MID}`, color: 'var(--amber)' };
  return {
    label: `⚠ Low readiness — cost ×${READINESS_COST_MULTIPLIER_LOW}`,
    color: 'var(--rust)',
  };
};

/**
 * Thin progress bar with optional status label.
 * Colour-codes by readiness threshold matching the soft-gate cost tiers.
 * Uses project design-system CSS variables exclusively — no Tailwind.
 */
export const ReadinessBar: React.FC<ReadinessBarProps> = ({ value, showLabel = true }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const hint    = statusHint(clamped);

  return (
    <div style={{ width: '100%' }}>
      {/* Track */}
      <div style={{
        position: 'relative',
        height: 4,
        background: 'var(--bg-03)',
        borderRadius: 'var(--r-sm)',
        overflow: 'hidden',
      }}>
        {/* Fill */}
        <div style={{
          position: 'absolute',
          top: 0, bottom: 0, left: 0,
          width: `${clamped}%`,
          background: barColor(clamped),
          borderRadius: 'var(--r-sm)',
          transition: 'width 400ms ease',
        }} />
      </div>

      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 9,
            color: 'var(--ink-04)', letterSpacing: '0.06em',
          }}>
            {clamped}%
          </span>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 9,
            color: hint.color, letterSpacing: '0.04em',
          }}>
            {hint.label}
          </span>
        </div>
      )}
    </div>
  );
};
