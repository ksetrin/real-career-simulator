import type { StateCreator } from 'zustand';
import type { BaseGameState, SkillsSlice } from '../../../shared/store/types';
import { SKILLS_CONFIG } from '../../../shared/constants/skillsConfig';
import { EXP_PER_LEVEL } from '../../../shared/constants/economy';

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

  unlockSkill: (skillId) =>
    set((state: BaseGameState) => {
      if (state.unlockedSkills.includes(skillId)) return {};

      const skill = SKILLS_CONFIG.find(s => s.id === skillId);
      if (!skill) return {};

      // Check dependencies
      const hasDeps = skill.dependencies.every(depId => state.unlockedSkills.includes(depId));
      if (!hasDeps) return {};

      // Check tech stack category level
      const userCategoryLevel = state.skills[skill.requiredCategory]?.level ?? 1;
      if (userCategoryLevel < skill.requiredCategoryLevel) return {};

      // Check funds
      if (state.gold < skill.cost.gold) return {};

      // Check player exp total vs cost exp total
      const totalExp = state.level * EXP_PER_LEVEL + state.exp;
      const costExp = skill.cost.exp;
      if (totalExp < costExp) return {};

      // Deduct funds
      const remainingTotalExp = totalExp - costExp;
      const newLevel = Math.max(1, Math.floor(remainingTotalExp / EXP_PER_LEVEL));
      const newExp = remainingTotalExp % EXP_PER_LEVEL;

      return {
        gold: state.gold - skill.cost.gold,
        level: newLevel,
        exp: newExp,
        unlockedSkills: [...state.unlockedSkills, skillId],
      };
    }),
});
