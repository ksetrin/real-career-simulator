import { describe, it, expect } from 'vitest';
import {
  GRADE_ORDER,
  GRADE_TIER,
  GRADE_LABELS,
  COMPANY_CERTIFIES_GRADE,
  GRADE_GATES,
  READINESS_THRESHOLD_HIGH,
  READINESS_THRESHOLD_MID,
  READINESS_COST_MULTIPLIER_MID,
  READINESS_COST_MULTIPLIER_LOW,
} from './gradeSystem';

// ─── GRADE_ORDER ──────────────────────────────────────────────────────────────

describe('GRADE_ORDER', () => {
  it('has exactly 6 grades in the correct sequence', () => {
    expect(GRADE_ORDER).toEqual([
      'ungraded', 'intern', 'junior', 'middle', 'senior', 'techlead',
    ]);
  });

  it('starts with ungraded', () => {
    expect(GRADE_ORDER[0]).toBe('ungraded');
  });

  it('ends with techlead', () => {
    expect(GRADE_ORDER[GRADE_ORDER.length - 1]).toBe('techlead');
  });

  it('contains no duplicates', () => {
    expect(new Set(GRADE_ORDER).size).toBe(GRADE_ORDER.length);
  });
});

// ─── GRADE_TIER ──────────────────────────────────────────────────────────────

describe('GRADE_TIER', () => {
  it('ungraded is tier 0', () => {
    expect(GRADE_TIER.ungraded).toBe(0);
  });

  it('techlead is tier 5', () => {
    expect(GRADE_TIER.techlead).toBe(5);
  });

  it('tier numbers are monotonically increasing along GRADE_ORDER', () => {
    for (let i = 0; i < GRADE_ORDER.length - 1; i++) {
      const current = GRADE_TIER[GRADE_ORDER[i]];
      const next    = GRADE_TIER[GRADE_ORDER[i + 1]];
      expect(current).toBeLessThan(next);
    }
  });

  it('every grade in GRADE_ORDER has a tier entry', () => {
    GRADE_ORDER.forEach(grade => {
      expect(typeof GRADE_TIER[grade]).toBe('number');
    });
  });
});

// ─── GRADE_LABELS ─────────────────────────────────────────────────────────────

describe('GRADE_LABELS', () => {
  it('has a non-empty string label for every grade', () => {
    GRADE_ORDER.forEach(grade => {
      expect(typeof GRADE_LABELS[grade]).toBe('string');
      expect(GRADE_LABELS[grade].length).toBeGreaterThan(0);
    });
  });
});

// ─── COMPANY_CERTIFIES_GRADE ──────────────────────────────────────────────────

describe('COMPANY_CERTIFIES_GRADE', () => {
  it('maps each certifying company to the correct grade', () => {
    expect(COMPANY_CERTIFIES_GRADE['tech_internship']).toBe('intern');
    expect(COMPANY_CERTIFIES_GRADE['startup']).toBe('junior');
    expect(COMPANY_CERTIFIES_GRADE['fintech']).toBe('middle');
    expect(COMPANY_CERTIFIES_GRADE['bigtech']).toBe('senior');
    expect(COMPANY_CERTIFIES_GRADE['lead_interview']).toBe('techlead');
  });

  it('covers every grade except ungraded (cannot be certified back to ungraded)', () => {
    const certifiedGrades = Object.values(COMPANY_CERTIFIES_GRADE);
    expect(certifiedGrades).not.toContain('ungraded');
    expect(certifiedGrades).toContain('intern');
    expect(certifiedGrades).toContain('junior');
    expect(certifiedGrades).toContain('middle');
    expect(certifiedGrades).toContain('senior');
    expect(certifiedGrades).toContain('techlead');
  });

  it('each grade is certified by exactly one company (no ambiguity)', () => {
    const certifiedGrades = Object.values(COMPANY_CERTIFIES_GRADE);
    expect(new Set(certifiedGrades).size).toBe(certifiedGrades.length);
  });

  it('every mapped grade exists in GRADE_ORDER', () => {
    Object.values(COMPANY_CERTIFIES_GRADE).forEach(grade => {
      expect(GRADE_ORDER).toContain(grade);
    });
  });
});

// ─── GRADE_GATES ─────────────────────────────────────────────────────────────

describe('GRADE_GATES', () => {
  it('has configs for intern, junior, middle, senior', () => {
    expect(GRADE_GATES.intern).toBeDefined();
    expect(GRADE_GATES.junior).toBeDefined();
    expect(GRADE_GATES.middle).toBeDefined();
    expect(GRADE_GATES.senior).toBeDefined();
  });

  it('has NO standard gate for techlead (uses Mentor Bootcamp path instead)', () => {
    expect(GRADE_GATES.techlead).toBeUndefined();
  });

  it('has NO gate for ungraded (base state, no certification required)', () => {
    expect(GRADE_GATES.ungraded).toBeUndefined();
  });

  it('tier numbers match grade level (intern=1, junior=2, middle=3, senior=4)', () => {
    expect(GRADE_GATES.intern!.tier).toBe(1);
    expect(GRADE_GATES.junior!.tier).toBe(2);
    expect(GRADE_GATES.middle!.tier).toBe(3);
    expect(GRADE_GATES.senior!.tier).toBe(4);
  });

  it('core coverage requirements are in 0–1 range', () => {
    (['intern', 'junior', 'middle', 'senior'] as const).forEach(grade => {
      const gate = GRADE_GATES[grade]!;
      expect(gate.coreCoverage).toBeGreaterThan(0);
      expect(gate.coreCoverage).toBeLessThanOrEqual(1);
      expect(gate.secondaryCoverage).toBeGreaterThan(0);
      expect(gate.secondaryCoverage).toBeLessThanOrEqual(1);
    });
  });

  it('avg score requirements are positive and within 0–100', () => {
    (['intern', 'junior', 'middle', 'senior'] as const).forEach(grade => {
      const gate = GRADE_GATES[grade]!;
      expect(gate.coreAvgScore).toBeGreaterThan(0);
      expect(gate.coreAvgScore).toBeLessThanOrEqual(100);
      expect(gate.secondaryAvgScore).toBeGreaterThan(0);
      expect(gate.secondaryAvgScore).toBeLessThanOrEqual(100);
    });
  });

  it('avg score requirements increase with grade progression', () => {
    expect(GRADE_GATES.intern!.coreAvgScore).toBeLessThan(GRADE_GATES.junior!.coreAvgScore);
    expect(GRADE_GATES.junior!.coreAvgScore).toBeLessThan(GRADE_GATES.middle!.coreAvgScore);
    expect(GRADE_GATES.middle!.coreAvgScore).toBeLessThan(GRADE_GATES.senior!.coreAvgScore);
  });

  it('tech debt allowance decreases with grade progression (stricter at higher grades)', () => {
    expect(GRADE_GATES.intern!.techDebtMax).toBeGreaterThan(GRADE_GATES.junior!.techDebtMax);
    expect(GRADE_GATES.junior!.techDebtMax).toBeGreaterThan(GRADE_GATES.middle!.techDebtMax);
    expect(GRADE_GATES.middle!.techDebtMax).toBeGreaterThan(GRADE_GATES.senior!.techDebtMax);
  });

  it('problem requirements increase with grade progression', () => {
    expect(GRADE_GATES.intern!.problemsRequired).toBeLessThan(GRADE_GATES.junior!.problemsRequired);
    expect(GRADE_GATES.junior!.problemsRequired).toBeLessThan(GRADE_GATES.middle!.problemsRequired);
    expect(GRADE_GATES.middle!.problemsRequired).toBeLessThan(GRADE_GATES.senior!.problemsRequired);
  });

  it('behavioral sessions are not required for intern or junior', () => {
    expect(GRADE_GATES.intern!.behavioralRequired).toBe(0);
    expect(GRADE_GATES.junior!.behavioralRequired).toBe(0);
  });

  it('behavioral sessions are required starting from middle', () => {
    expect(GRADE_GATES.middle!.behavioralRequired).toBeGreaterThanOrEqual(1);
    expect(GRADE_GATES.senior!.behavioralRequired).toBeGreaterThan(GRADE_GATES.middle!.behavioralRequired);
  });

  it('refactors are not required for intern', () => {
    expect(GRADE_GATES.intern!.refactorsRequired).toBe(0);
  });

  it('refactor requirements increase with grade progression', () => {
    expect(GRADE_GATES.junior!.refactorsRequired).toBeGreaterThanOrEqual(1);
    expect(GRADE_GATES.middle!.refactorsRequired).toBeGreaterThanOrEqual(GRADE_GATES.junior!.refactorsRequired);
  });
});

// ─── Readiness cost thresholds ────────────────────────────────────────────────

describe('Readiness cost-multiplier thresholds', () => {
  it('READINESS_THRESHOLD_HIGH > READINESS_THRESHOLD_MID', () => {
    expect(READINESS_THRESHOLD_HIGH).toBeGreaterThan(READINESS_THRESHOLD_MID);
  });

  it('thresholds are within valid percentage range (0–100)', () => {
    expect(READINESS_THRESHOLD_HIGH).toBeGreaterThan(0);
    expect(READINESS_THRESHOLD_HIGH).toBeLessThanOrEqual(100);
    expect(READINESS_THRESHOLD_MID).toBeGreaterThan(0);
    expect(READINESS_THRESHOLD_MID).toBeLessThan(READINESS_THRESHOLD_HIGH);
  });

  it('cost multipliers increase as readiness decreases (MID < LOW)', () => {
    expect(READINESS_COST_MULTIPLIER_MID).toBeGreaterThan(1.0);
    expect(READINESS_COST_MULTIPLIER_LOW).toBeGreaterThan(READINESS_COST_MULTIPLIER_MID);
  });
});
