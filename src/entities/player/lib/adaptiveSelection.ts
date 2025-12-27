import type { Question, Skills } from '../../../shared/types';

const MAX_SKILL_WEIGHT = 5;

const getCategoryWeight = (category: string, skills: Skills): number => {
  const level = skills[category]?.level ?? 1;
  // Lower skill → higher weight (prioritise weak areas)
  return Math.max(1, MAX_SKILL_WEIGHT + 1 - Math.min(level, MAX_SKILL_WEIGHT));
};

export const getWeightedQuestion = (pool: Question[], skills: Skills): Question => {
  if (pool.length === 0) throw new Error('Empty pool');

  const weights = pool.map(q => getCategoryWeight(q.category, skills));
  const total = weights.reduce((s, w) => s + w, 0);

  let rand = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    rand -= weights[i];
    if (rand <= 0) return pool[i];
  }
  return pool[pool.length - 1];
};
