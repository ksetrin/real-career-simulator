import type { Artifact, Skills, Company } from '../types';


export const ARTIFACTS: Artifact[] = [
  { id: 'ring_of_wisdom', name: 'Ring of Wisdom', description: '+10% Global EXP', cost: 10, multiplier: 1.1, type: 'global', icon: '[RING]' },
  { id: 'js_scroll', name: 'Scroll of JS', description: '+20% JS EXP', cost: 5, multiplier: 1.2, type: 'specific', targetCategory: 'javascript', icon: '[SCROLL]' },
  { id: 'react_crown', name: 'Crown of React', description: '+20% React EXP', cost: 5, multiplier: 1.2, type: 'specific', targetCategory: 'react', icon: '[CROWN]' },
  // Season Victory Artifact — awarded to T1 players in the winning faction
  { id: 'concurrent_crown', name: 'Concurrent Crown', description: 'Season Victory: +10% Global EXP (permanent)', cost: 0, multiplier: 1.1, type: 'global', icon: '[★]' },
];

export const DEFAULT_SKILLS: Skills = {
  javascript: { level: 1, exp: 0 },
  react: { level: 1, exp: 0 },
  react_native: { level: 1, exp: 0 },
  architecture: { level: 1, exp: 0 },
  web_basics: { level: 1, exp: 0 },
  data_engineering: { level: 1, exp: 0 }
};

export const CATEGORY_LABELS: Record<string, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  react: 'React (основы)',
  react_native: 'React Native',
  css: 'CSS и стили',
  web_basics: 'Основы веба',
  architecture: 'Архитектура ПО',
  performance: 'Оптимизация производительности',
  testing: 'Тестирование и QA',
  soft_skills: 'Софт-скиллы',
  system_design: 'System Design',
  ai: 'ИИ и LLM',
  node: 'Node.js и бэкенд',
  databases: 'Базы данных и SQL',
  algorithms: 'Алгоритмы и структуры данных',
  devops: 'DevOps и CI/CD',
  vue: 'Vue.js',
  next: 'Next.js и SSR',
  security: 'Веб-безопасность',
  data_engineering: 'Data Engineering'
};

export const CATEGORY_GRADIENTS: Record<string, string> = {
  javascript: 'from-yellow-400 to-yellow-600',
  typescript: 'from-blue-400 to-blue-600',
  react: 'from-cyan-400 to-cyan-600',
  react_native: 'from-indigo-400 to-indigo-600',
  css: 'from-pink-400 to-pink-600',
  web_basics: 'from-emerald-400 to-emerald-600',
  architecture: 'from-purple-500 to-purple-700',
  performance: 'from-amber-500 to-amber-700',
  testing: 'from-rose-500 to-rose-700',
  soft_skills: 'from-teal-400 to-teal-600',
  system_design: 'from-violet-500 to-violet-700',
  ai: 'from-fuchsia-500 to-fuchsia-700',
  node: 'from-green-500 to-green-700',
  databases: 'from-cyan-500 to-cyan-700',
  algorithms: 'from-red-500 to-red-700',
  devops: 'from-slate-500 to-slate-700',
  vue: 'from-emerald-500 to-emerald-700',
  next: 'from-neutral-700 to-neutral-900',
  security: 'from-orange-500 to-orange-700',
  data_engineering: 'from-lime-500 to-lime-700'
};

export const COMPANIES: Company[] = [
  { id: 'tech_internship', name: 'Tech Internship Drive', cost: 0, difficulty: 1, questionsCount: 2, offerMultiplier: 0.8, icon: '[INTERN]', description: 'First step into the industry. Free entry — no financial barrier to starting your career.' },
  { id: 'startup', name: 'Local Startup', cost: 10, difficulty: 2, questionsCount: 3, offerMultiplier: 1.2, icon: '[STARTUP]', description: 'Fast-paced, product-focused. Junior certification: solid fundamentals and independence on small tasks.' },
  { id: 'fintech', name: 'FinTech Enterprise', cost: 20, difficulty: 3, questionsCount: 3, offerMultiplier: 1.5, icon: '[FINTECH]', description: 'Strict processes, high load. Middle certification: architectural trade-offs and feature ownership.' },
  { id: 'bigtech', name: 'Global BigTech', cost: 50, difficulty: 4, questionsCount: 4, offerMultiplier: 2.0, icon: '[BIGTECH]', systemDesignRequired: 2, description: 'Senior certification. Tests deep architectural knowledge, system design, and code review leadership.' },
  { id: 'lead_interview', name: 'Lead Interview', cost: 100, difficulty: 5, questionsCount: 5, offerMultiplier: 3.5, icon: '[LEAD]', description: 'Tech Lead certification. Cross-team impact, mentoring track, and engineering-wide standards.' },
  // Wave 9: BigTech Expansion
  { id: 'google', name: 'Google FAANG', cost: 80, difficulty: 5, questionsCount: 5, offerMultiplier: 2.5, icon: '[GOOG]', requiredLevel: 8, systemDesignRequired: 2, description: 'Algorithmic mastery and distributed systems at Google scale. Requires L8 and 2 system design sessions.' },
  { id: 'meta', name: 'Meta Senior+', cost: 200, difficulty: 5, questionsCount: 5, offerMultiplier: 2.1, icon: '[META]', requiredLevel: 16, systemDesignRequired: 2, description: 'The hardest interview in the game. Social-graph systems, news-feed ranking, and cross-functional eng leadership. Requires L16.' },
  { id: 'kaspersky', name: 'Kaspersky Security', cost: 60, difficulty: 4, questionsCount: 4, offerMultiplier: 1.8, icon: '[SEC]', requiredLevel: 11, description: 'Security specialization: XSS, CSRF, OWASP Top 10, network threats, and secure SDLC. Requires L11.' },
];
