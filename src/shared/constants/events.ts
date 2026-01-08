export interface GameEvent {
  id: string;
  name: string;
  description: string;
  icon: string;
  effect: string;
  cryptoMultiplier: number;
  color: string;
  borderColor: string;
  textColor: string;
}

export const GAME_EVENTS: GameEvent[] = [
  {
    id: 'sprint_review',
    name: 'Sprint Review',
    description: 'The team presents results. Every correct answer brings extra reward.',
    icon: '🚀',
    effect: 'x1.5 Arena crypto rewards',
    cryptoMultiplier: 1.5,
    color: 'var(--bg-02)',
    borderColor: 'var(--blue-dim)',
    textColor: 'var(--blue)',
  },
  {
    id: 'hackathon',
    name: 'Weekend Hackathon',
    description: 'Non-stop coding marathon. Double rewards for the brave.',
    icon: '⚡',
    effect: 'x2 Arena crypto rewards',
    cryptoMultiplier: 2.0,
    color: 'var(--amber-bed)',
    borderColor: 'var(--amber-dim)',
    textColor: 'var(--amber)',
  },
  {
    id: 'code_freeze',
    name: 'Code Freeze',
    description: 'No new features — only knowledge consolidation.',
    icon: '❄️',
    effect: 'Standard rewards (consolidation week)',
    cryptoMultiplier: 1.0,
    color: 'var(--teal-bed)',
    borderColor: 'var(--teal-dim)',
    textColor: 'var(--teal)',
  },
  {
    id: 'talent_hunt',
    name: 'Talent Hunt',
    description: 'Recruiters are watching. Stand out from the crowd.',
    icon: '🔍',
    effect: 'x1.75 Arena crypto rewards',
    cryptoMultiplier: 1.75,
    color: 'var(--rust-bed)',
    borderColor: 'var(--rust-dim)',
    textColor: 'var(--rust)',
  },
];
