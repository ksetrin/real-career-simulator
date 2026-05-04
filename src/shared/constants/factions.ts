import type { FactionId } from '../types';

/**
 * Maps each faction to its preferred question categories.
 * Used by selectAvailableQuestions and setFaction for auto-selecting categories.
 */
export const FACTION_CATS: Record<FactionId, string[]> = {
  frontend:  ['javascript', 'react', 'css', 'web_basics', 'typescript'],
  backend:   ['node', 'databases', 'algorithms', 'architecture'],
  devops:    ['devops', 'security', 'databases'],
  data_engineering: ['data_engineering', 'databases', 'algorithms', 'architecture'],
  fullstack: ['javascript', 'react', 'node', 'architecture'],
  demo:      ['javascript', 'react', 'css', 'web_basics', 'typescript', 'node', 'databases', 'algorithms', 'architecture', 'devops', 'security', 'data_engineering'],
};

/**
 * Studio simulation buff descriptions per faction.
 */
export const FACTION_STUDIO_BUFF: Record<FactionId, { label: string; value: string }> = {
  frontend:  { label: 'Frontend Federation', value: '×1.10 PR Points в Live Code и Code Review' },
  backend:   { label: 'Backend Brotherhood',  value: '×1.10 Mock ₿ за Backend вопросы' },
  devops:    { label: 'DevOps Division',       value: '×1.15 reward · pressure mode active' },
  data_engineering: { label: 'Data Engineering (DE)', value: '×1.15 Crystals за Architecture и DB' },
  fullstack: { label: 'Fullstack Freelancers', value: 'balanced pool — все треки равны' },
  demo:      { label: 'Senior Developer',      value: 'все треки разблокированы и пройдены' },
};

/**
 * Color tokens per faction (CSS custom property names).
 */
export const FACTION_COLOR: Record<FactionId, string> = {
  frontend: 'var(--amber)',
  backend:  'var(--teal)',
  devops:   'var(--rust)',
  data_engineering: 'var(--emerald)',
  fullstack: 'var(--orchid)',
  demo:      'var(--amber)',
};

/**
 * Short abbreviation labels per faction.
 */
export const FACTION_INITIAL: Record<FactionId, string> = {
  frontend: 'FE',
  backend:  'BE',
  devops:   'OPS',
  data_engineering: 'DE',
  fullstack: 'FS',
  demo:      'DEMO',
};
