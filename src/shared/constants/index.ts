import type { Artifact, Skills, Company, LLMProvider } from '../types';

export const PROVIDERS: LLMProvider[] = [
  { id: 'groq', name: 'Groq', baseUrl: 'https://api.groq.com/openai/v1/chat/completions', defaultModel: 'llama3-8b-8192', requiresKey: true },
  { id: 'deepseek', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1/chat/completions', defaultModel: 'deepseek-chat', requiresKey: true },
  { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1/chat/completions', defaultModel: 'gpt-4o-mini', requiresKey: true },
  { id: 'local', name: 'Local (LM Studio)', baseUrl: 'http://localhost:1234/v1/chat/completions', defaultModel: 'local-model', requiresKey: false },
];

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

export const COMPANIES: Company[] = [
  { id: 'startup', name: 'Local Startup', cost: 10, difficulty: 2, questionsCount: 3, offerMultiplier: 1.2, icon: '🚀', description: 'Fast-paced, product-focused. Tests Middle-level React & JS.' },
  { id: 'fintech', name: 'FinTech Enterprise', cost: 20, difficulty: 3, questionsCount: 3, offerMultiplier: 1.5, icon: '🏦', description: 'Strict processes, high load. Tests Senior Architecture & Core.' },
  { id: 'bigtech', name: 'Global BigTech', cost: 50, difficulty: 4, questionsCount: 4, offerMultiplier: 2.0, icon: '🦄', description: 'The ultimate challenge. Tests deep architectural knowledge and scalability.' }
];
