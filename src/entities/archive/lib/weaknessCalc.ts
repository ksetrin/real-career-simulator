import type { Skills } from '../../../shared/types';
import { SKILL_EXP_PER_LEVEL } from '../../../shared/constants/economy';

const CATEGORY_LABELS: Record<string, string> = {
  javascript: 'JS',
  typescript: 'TS',
  react: 'React',
  react_native: 'RN',
  css: 'CSS',
  web_basics: 'Web',
  node: 'Node',
  databases: 'DB',
  devops: 'DevOps',
  vue: 'Vue',
  next: 'Next.js',
  algorithms: 'Algo',
  architecture: 'Arch',
  performance: 'Perf',
  testing: 'Tests',
  system_design: 'SysDesign',
  soft_skills: 'Soft',
  ai: 'AI',
  security: 'Security',
};

const READINESS_MAX_LEVEL = 5;

export interface CategoryReadiness {
  category: string;
  label: string;
  level: number;
  readiness: number; // 0–1
}

export const computeReadiness = (skills: Skills): CategoryReadiness[] =>
  Object.entries(skills)
    .map(([cat, data]) => ({
      category: cat,
      label: CATEGORY_LABELS[cat] ?? cat,
      level: data.level,
      readiness: Math.min(1, (data.level + data.exp / SKILL_EXP_PER_LEVEL) / READINESS_MAX_LEVEL),
    }))
    .sort((a, b) => b.readiness - a.readiness);

export const getTopWeaknesses = (readiness: CategoryReadiness[], count = 3): CategoryReadiness[] =>
  [...readiness].sort((a, b) => a.readiness - b.readiness).slice(0, count);

export const getOverallReadiness = (readiness: CategoryReadiness[]): number => {
  if (readiness.length === 0) return 0;
  return Math.round(readiness.reduce((s, r) => s + r.readiness, 0) / readiness.length * 100);
};
