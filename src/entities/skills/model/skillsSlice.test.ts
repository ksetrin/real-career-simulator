import { describe, it, expect } from 'vitest';
import { selectSkillEffects } from './skillsSlice';

describe('Skills Tree model logic', () => {
  it('should return default multipliers when no skills are unlocked', () => {
    const effects = selectSkillEffects([]);
    expect(effects.expBoost).toBe(1.0);
    expect(effects.crystalBoost).toBe(1.0);
    expect(effects.rarityBoost).toBe(0.0);
    expect(effects.techDebtReduction).toBe(0);
    expect(effects.leniencyBoost).toBe(0.0);
  });

  it('should accumulate multipliers correctly when skills are unlocked', () => {
    // ats_optimization (+10% rarity) and clean_architecture (+15% exp)
    const effects = selectSkillEffects(['ats_optimization', 'clean_architecture']);
    expect(effects.expBoost).toBe(1.15);
    expect(effects.crystalBoost).toBe(1.0);
    expect(effects.rarityBoost).toBe(0.10);
    expect(effects.techDebtReduction).toBe(0);
  });

  it('should apply tier 2 skills correctly', () => {
    // small_talk (+5% leniency) and stress_tolerance (-5 tech debt)
    const effects = selectSkillEffects(['small_talk', 'stress_tolerance']);
    expect(effects.leniencyBoost).toBe(0.05);
    expect(effects.techDebtReduction).toBe(5);
  });

  it('should handle system_design_mastery crystal yield boost correctly', () => {
    const effects = selectSkillEffects(['clean_architecture', 'system_design_mastery']);
    expect(effects.crystalBoost).toBe(1.20);
    expect(effects.expBoost).toBe(1.15);
  });
});
