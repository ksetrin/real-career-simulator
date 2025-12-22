export type SkillEffectType =
  | 'EXP_BOOST'
  | 'CRYSTAL_BOOST'
  | 'OFFER_RARITY_BOOST'
  | 'TECH_DEBT_REDUCTION'
  | 'LLM_LENIENCY_BOOST';

export interface SkillEffect {
  type: SkillEffectType;
  value: number;
}

export interface SkillNode {
  id: string;
  name: string;
  description: string;
  branch: 'resume' | 'soft' | 'hard';
  tier: number;
  cost: { crystals: number; exp: number };
  dependencies: string[];
  effect: SkillEffect;
}

export const SKILLS_CONFIG: SkillNode[] = [
  // --- RESUME / HR BRANCH ---
  {
    id: 'ats_optimization',
    name: 'ATS Optimization',
    description: 'Fine-tune your CV keywords to bypass automated corporate filters. Artificially bumps offer drop rarity probability index by +10%.',
    branch: 'resume',
    tier: 1,
    cost: { crystals: 200, exp: 500 },
    dependencies: [],
    effect: { type: 'OFFER_RARITY_BOOST', value: 0.10 },
  },
  {
    id: 'headhunter_magnet',
    name: 'Headhunter Magnet',
    description: 'Establish premium LinkedIn standing. Bumps offer drop rarity probability index by an additional +25%.',
    branch: 'resume',
    tier: 2,
    cost: { crystals: 500, exp: 1200 },
    dependencies: ['ats_optimization'],
    effect: { type: 'OFFER_RARITY_BOOST', value: 0.25 },
  },

  // --- SOFT SKILLS BRANCH ---
  {
    id: 'small_talk',
    name: 'Small Talk',
    description: 'Charm the interviewers and break the ice. Instructs LLM Oracle to be more lenient on technical formatting or овеrall scoring.',
    branch: 'soft',
    tier: 1,
    cost: { crystals: 150, exp: 400 },
    dependencies: [],
    effect: { type: 'LLM_LENIENCY_BOOST', value: 0.05 },
  },
  {
    id: 'stress_tolerance',
    name: 'Stress Tolerance',
    description: 'Keep your composure under intense cross-examination. Reduces all dynamic Tech Debt penalties from logs by a flat 5.',
    branch: 'soft',
    tier: 2,
    cost: { crystals: 400, exp: 1000 },
    dependencies: ['small_talk'],
    effect: { type: 'TECH_DEBT_REDUCTION', value: 5 },
  },

  // --- HARD SKILLS BRANCH ---
  {
    id: 'clean_architecture',
    name: 'Clean Architecture',
    description: 'Decouple codebase layers properly. Permanent passive multiplier to all manual and automatic EXP payouts of +15%.',
    branch: 'hard',
    tier: 1,
    cost: { crystals: 300, exp: 800 },
    dependencies: [],
    effect: { type: 'EXP_BOOST', value: 0.15 },
  },
  {
    id: 'system_design_mastery',
    name: 'System Design Mastery',
    description: 'Design highly available distributed matrix architectures. Boosts all passive junior crystal production yields by +20%.',
    branch: 'hard',
    tier: 2,
    cost: { crystals: 600, exp: 1500 },
    dependencies: ['clean_architecture'],
    effect: { type: 'CRYSTAL_BOOST', value: 0.20 },
  },
];
