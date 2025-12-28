export interface GameEvent {
  id: string;
  name: string;
  description: string;
  icon: string;
  effect: string;
  crystalMultiplier: number;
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
    effect: 'x1.5 Arena crystal rewards',
    crystalMultiplier: 1.5,
    color: 'bg-blue-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-700',
  },
  {
    id: 'hackathon',
    name: 'Weekend Hackathon',
    description: 'Non-stop coding marathon. Double rewards for the brave.',
    icon: '⚡',
    effect: 'x2 Arena crystal rewards',
    crystalMultiplier: 2.0,
    color: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-700',
  },
  {
    id: 'code_freeze',
    name: 'Code Freeze',
    description: 'No new features — only knowledge consolidation.',
    icon: '❄️',
    effect: 'Standard rewards (consolidation week)',
    crystalMultiplier: 1.0,
    color: 'bg-sky-50',
    borderColor: 'border-sky-200',
    textColor: 'text-sky-700',
  },
  {
    id: 'talent_hunt',
    name: 'Talent Hunt',
    description: 'Recruiters are watching. Stand out from the crowd.',
    icon: '🔍',
    effect: 'x1.75 Arena crystal rewards',
    crystalMultiplier: 1.75,
    color: 'bg-violet-50',
    borderColor: 'border-violet-200',
    textColor: 'text-violet-700',
  },
];
