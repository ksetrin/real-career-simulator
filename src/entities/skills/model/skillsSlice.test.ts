import { describe, it, expect } from 'vitest';
import { selectSkillEffects, createSkillsSlice } from './skillsSlice';
import type { BaseGameState } from '../../../shared/store/types';

describe('Skills Tree model logic', () => {
  it('should return default multipliers when no skills are unlocked', () => {
    const effects = selectSkillEffects([]);
    expect(effects.expBoost).toBe(1.0);
    expect(effects.cryptoBoost).toBe(1.0);
    expect(effects.rarityBoost).toBe(0.0);
    expect(effects.techDebtReduction).toBe(0);
    expect(effects.leniencyBoost).toBe(0.0);
    expect(effects.goldBoost).toBe(1.0);
  });

  it('should accumulate multipliers correctly when skills are unlocked', () => {
    const effects = selectSkillEffects(['ats_optimization', 'clean_architecture']);
    expect(effects.expBoost).toBe(1.15);
    expect(effects.cryptoBoost).toBe(1.0);
    expect(effects.rarityBoost).toBe(0.10);
    expect(effects.techDebtReduction).toBe(0);
  });

  it('should apply tier 2 skills correctly', () => {
    const effects = selectSkillEffects(['small_talk', 'stress_tolerance']);
    expect(effects.leniencyBoost).toBe(0.05);
    expect(effects.techDebtReduction).toBe(5);
  });

  it('should handle system_design_mastery crypto yield boost correctly', () => {
    const effects = selectSkillEffects(['clean_architecture', 'system_design_mastery']);
    expect(effects.cryptoBoost).toBe(1.20);
    expect(effects.expBoost).toBe(1.15);
  });

  it('should enforce category level prerequisites during unlockSkill', () => {
    const mockState: Partial<BaseGameState> = {
      unlockedSkills: [],
      gold: 500,
      level: 10,
      exp: 0,
      skills: {
        javascript: { level: 1, exp: 0 } // Required level for ats_optimization is 2
      }
    };

    let updatedState: Partial<BaseGameState> = {};
    const setMock = (fn: (state: BaseGameState) => Partial<BaseGameState>) => {
      updatedState = fn(mockState as BaseGameState);
    };

    const slice = createSkillsSlice(
      setMock as unknown as Parameters<typeof createSkillsSlice>[0],
      (() => ({})) as unknown as Parameters<typeof createSkillsSlice>[1],
      {} as unknown as Parameters<typeof createSkillsSlice>[2]
    );
    
    // Unlock attempts should fail when category level is insufficient (level 1 < 2)
    slice.unlockSkill('ats_optimization');
    expect(updatedState).toEqual({});

    // Setting category level to 2 satisfies the prereq
    const mockStatePassed: Partial<BaseGameState> = {
      unlockedSkills: [],
      gold: 500,
      level: 10,
      exp: 0,
      skills: {
        javascript: { level: 2, exp: 0 }
      }
    };

    let passedState: Partial<BaseGameState> = {};
    const setMockPassed = (fn: (state: BaseGameState) => Partial<BaseGameState>) => {
      passedState = fn(mockStatePassed as BaseGameState);
    };

    const slicePassed = createSkillsSlice(
      setMockPassed as unknown as Parameters<typeof createSkillsSlice>[0],
      (() => ({})) as unknown as Parameters<typeof createSkillsSlice>[1],
      {} as unknown as Parameters<typeof createSkillsSlice>[2]
    );
    slicePassed.unlockSkill('ats_optimization');
    expect(passedState.unlockedSkills).toContain('ats_optimization');
  });
});
