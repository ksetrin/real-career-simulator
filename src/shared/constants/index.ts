import type { Artifact, Skills } from '../types';

export const ARTIFACTS: Artifact[] = [
  { id: 'ring_of_wisdom', name: 'Ring of Wisdom', description: '+10% Global EXP', cost: 10, multiplier: 1.1, type: 'global', icon: '💍' },
  { id: 'js_scroll', name: 'Scroll of JS', description: '+20% JS EXP', cost: 5, multiplier: 1.2, type: 'specific', targetCategory: 'javascript', icon: '📜' },
  { id: 'react_crown', name: 'Crown of React', description: '+20% React EXP', cost: 5, multiplier: 1.2, type: 'specific', targetCategory: 'react', icon: '👑' }
];

export const DEFAULT_SKILLS: Skills = {
  javascript: { level: 1, exp: 0 },
  react: { level: 1, exp: 0 },
  react_native: { level: 1, exp: 0 },
  architecture: { level: 1, exp: 0 },
  web_basics: { level: 1, exp: 0 }
};

export const CATEGORY_LABELS: Record<string, string> = {
  javascript: 'JavaScript',
  react: 'React Core',
  react_native: 'React Native',
  architecture: 'Architecture',
  web_basics: 'Web Basics'
};

export const CATEGORY_GRADIENTS: Record<string, string> = {
  javascript: 'from-yellow-400 to-yellow-600',
  react: 'from-cyan-400 to-cyan-600',
  react_native: 'from-blue-500 to-blue-700',
  architecture: 'from-purple-500 to-purple-700',
  web_basics: 'from-emerald-400 to-emerald-600'
};
