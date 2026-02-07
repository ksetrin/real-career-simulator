import type { Question, Skills } from '../../../shared/types';

const MAX_SKILL_WEIGHT = 5;
/** ELO window within which a question is considered "ideal" difficulty */
const ELO_PREFERRED_RANGE = 200;
/** ELO window within which a question is still "ok" difficulty */
const ELO_NEUTRAL_RANGE = 400;
/** Weight multiplier for questions the player has already mastered (≥2 good answers) */
const LEARNED_WEIGHT_FACTOR = 0.05;

const getCategoryWeight = (category: string, skills: Skills): number => {
  const level = skills[category]?.level ?? 1;
  // Lower skill → higher weight (prioritise weak areas)
  return Math.max(1, MAX_SKILL_WEIGHT + 1 - Math.min(level, MAX_SKILL_WEIGHT));
};

/** Returns a weight multiplier based on how close the question ELO is to the player ELO */
const getEloFactor = (questionElo: number, playerElo: number): number => {
  const diff = Math.abs(questionElo - playerElo);
  if (diff <= ELO_PREFERRED_RANGE) return 2.0; // sweet-spot: preferred
  if (diff <= ELO_NEUTRAL_RANGE)   return 1.0; // acceptable
  return 0.5;                                   // too easy or too hard
};

export const getWeightedQuestion = (
  pool: Question[],
  skills: Skills,
  playerElo: number = 1200,
  questionElos: Record<string, number> = {},
  learnedIds: Set<string> = new Set(),
  pathBias: Record<string, number> = {},
): Question => {
  if (pool.length === 0) throw new Error('Empty pool');

  const weights = pool.map(q => {
    const qId = String(q.id);
    const catWeight  = getCategoryWeight(q.category, skills);
    const qElo       = questionElos[qId] ?? 1200;
    const eloFactor  = getEloFactor(qElo, playerElo);
    const learnedFactor = learnedIds.has(qId) ? LEARNED_WEIGHT_FACTOR : 1.0;
    const pathFactor = pathBias[q.category] ?? 1.0;
    return catWeight * eloFactor * learnedFactor * pathFactor;
  });

  const total = weights.reduce((s, w) => s + w, 0);
  let rand = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    rand -= weights[i];
    if (rand <= 0) return pool[i];
  }
  return pool[pool.length - 1];
};
