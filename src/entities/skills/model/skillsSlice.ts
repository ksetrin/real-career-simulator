import type { StateCreator } from 'zustand';
import type { BaseGameState, SkillsSlice } from '../../../shared/store/types';
import { SKILLS_CONFIG } from '../../../shared/constants/skillsConfig';

export const selectSkillEffects = (unlockedSkills: string[]) => {
  let expBoost = 1.0;
  let cryptoBoost = 1.0;
  let rarityBoost = 0.0;
  let techDebtReduction = 0;
  let leniencyBoost = 0.0;
  let goldBoost = 1.0;

  (unlockedSkills || []).forEach(skillId => {
    const config = SKILLS_CONFIG.find(s => s.id === skillId);
    if (config) {
      if (config.effect.type === 'EXP_BOOST') {
        expBoost += config.effect.value;
      } else if (config.effect.type === 'CRYPTO_BOOST') {
        cryptoBoost += config.effect.value;
      } else if (config.effect.type === 'OFFER_RARITY_BOOST') {
        rarityBoost += config.effect.value;
      } else if (config.effect.type === 'TECH_DEBT_REDUCTION') {
        techDebtReduction += config.effect.value;
      } else if (config.effect.type === 'LLM_LENIENCY_BOOST') {
        leniencyBoost += config.effect.value;
      } else if (config.effect.type === 'GOLD_BOOST') {
        goldBoost += config.effect.value;
      }
    }
  });

  return { expBoost, cryptoBoost, rarityBoost, techDebtReduction, leniencyBoost, goldBoost };
};

export const createSkillsSlice: StateCreator<BaseGameState, [], [], SkillsSlice> = (set) => ({
  unlockedSkills: [],
  skillProgress: {},

  unlockSkill: (skillId) =>
    set((state: BaseGameState) => {
      if (state.unlockedSkills.includes(skillId)) return {};

      const skill = SKILLS_CONFIG.find(s => s.id === skillId);
      if (!skill) return {};

      // Check dependencies
      const hasDeps = skill.dependencies.every(depId => state.unlockedSkills.includes(depId));
      if (!hasDeps) return {};

      // Check category level (or player level for soft skills)
      const userCategoryLevel = skill.requiredCategory === 'player_level'
        ? state.level
        : (state.skills[skill.requiredCategory]?.level ?? 1);
      if (userCategoryLevel < skill.requiredCategoryLevel) return {};

      // Check funds
      if (state.gold < skill.cost.gold) return {};

      const newProgress = { ...(state.skillProgress as Record<string, number>) };
      delete newProgress[skillId]; // clear partial progress on full unlock

      return {
        gold: state.gold - skill.cost.gold,
        unlockedSkills: [...state.unlockedSkills, skillId],
        skillProgress: newProgress,
      };
    }),

  contributeToSkill: (skillId, amount) =>
    set((state: BaseGameState) => {
      if (state.unlockedSkills.includes(skillId)) return {};

      const skill = SKILLS_CONFIG.find(s => s.id === skillId);
      if (!skill) return {};

      // Must satisfy prereqs to contribute
      const hasDeps = skill.dependencies.every(depId => state.unlockedSkills.includes(depId));
      if (!hasDeps) return {};
      const userCategoryLevel = skill.requiredCategory === 'player_level'
        ? state.level
        : (state.skills[skill.requiredCategory]?.level ?? 1);
      if (userCategoryLevel < skill.requiredCategoryLevel) return {};

      // Clamp contribution to available gold and remaining cost
      const currentProgress = (state.skillProgress as Record<string, number>)[skillId] ?? 0;
      const remaining = skill.cost.gold - currentProgress;
      const actual = Math.min(amount, remaining, state.gold);
      if (actual <= 0) return {};

      const newProgress = currentProgress + actual;
      const newSkillProgress = {
        ...(state.skillProgress as Record<string, number>),
        [skillId]: newProgress,
      };

      // Auto-unlock if fully funded
      if (newProgress >= skill.cost.gold) {
        delete newSkillProgress[skillId];
        return {
          gold: state.gold - actual,
          skillProgress: newSkillProgress,
          unlockedSkills: [...state.unlockedSkills, skillId],
        };
      }

      return {
        gold: state.gold - actual,
        skillProgress: newSkillProgress,
      };
    }),
});
