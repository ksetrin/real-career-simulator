import type { ArchiveEntry, Offer } from '../shared/types';

export type AchievementStatus = 'earned' | 'earned-rare' | 'in-progress' | 'locked';

export interface AchievementState {
  level: number;
  streak: number;
  prestige: number;
  totalEffectiveTokens: number;
  clearedQuestions: string[];
  archiveLogs: ArchiveEntry[];
  offers: Offer[];
  activeOffer: Offer | null;
  unlockedSkills: string[];
  selectedCategories: string[];
}

export interface Achievement {
  id: string;
  name: string;
  iconPath: string;
  check: (s: AchievementState) => AchievementStatus;
  progress: (s: AchievementState) => string;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-perfect',
    name: 'First Perfect',
    iconPath: 'M12 2 L14 9 L21 9 L15 13 L17 21 L12 17 L7 21 L9 13 L3 9 L10 9 Z',
    check: (s) => s.archiveLogs.some(l => l.score >= 90) ? 'earned' : 'locked',
    progress: (s) => s.archiveLogs.some(l => l.score >= 90) ? 'UNLOCKED' : 'Score ≥ 90 in Arena',
  },
  {
    id: 'streak-10',
    name: '10-day Streak',
    iconPath: 'M12 2 C6 2 2 6 2 12 S6 22 12 22 22 18 22 12 18 2 12 2 Z M12 7 V13 L16 15',
    check: (s) => s.streak >= 10 ? 'earned' : 'in-progress',
    progress: (s) => s.streak >= 10 ? 'UNLOCKED' : `${s.streak} / 10 days`,
  },
  {
    id: 'groq-whisperer',
    name: 'Groq Whisperer',
    iconPath: 'M3 17 L8 12 L12 16 L21 7',
    check: (s) => s.totalEffectiveTokens >= 50000 ? 'earned' : 'in-progress',
    progress: (s) => s.totalEffectiveTokens >= 50000
      ? 'UNLOCKED'
      : `${Math.floor(s.totalEffectiveTokens / 1000)}k / 50k tokens`,
  },
  {
    id: 'first-rare-offer',
    name: 'First Rare Offer',
    iconPath: 'M12 2 L14 9 L21 9 L15 13 L17 21 L12 17 L7 21 L9 13 L3 9 L10 9 Z',
    check: (s) => {
      const hasRare = s.offers.some(o => o.rarity !== 'Common') ||
        (s.activeOffer != null && s.activeOffer.rarity !== 'Common');
      return hasRare ? 'earned-rare' : 'locked';
    },
    progress: (s) => {
      const hasRare = s.offers.some(o => o.rarity !== 'Common') ||
        (s.activeOffer != null && s.activeOffer.rarity !== 'Common');
      return hasRare ? '★ RARE UNLOCKED' : 'Complete a Company Raid';
    },
  },
  {
    id: 'first-mentee',
    name: 'First Mentee',
    iconPath: 'M12 8 C12 5.8 10.2 4 8 4 S4 5.8 4 8 5.8 12 8 12 12 10.2 12 8Z M5 21 C5 16 8 14 12 14 C16 14 19 16 19 21',
    check: (s) => s.unlockedSkills.includes('mentor_level_1') ? 'earned' : 'locked',
    progress: (s) => s.unlockedSkills.includes('mentor_level_1') ? 'UNLOCKED' : 'Score ≥ 70 in Mentor Mode',
  },
  {
    id: 'refactors-42',
    name: '42 Refactors',
    iconPath: 'M3 12 A 9 9 0 0 1 21 12 M16 7 H21 V12',
    check: (s) => {
      const count = s.archiveLogs.filter(l => l.refactored).length;
      return count >= 42 ? 'earned' : 'in-progress';
    },
    progress: (s) => {
      const count = s.archiveLogs.filter(l => l.refactored).length;
      return count >= 42 ? 'UNLOCKED' : `${count} / 42 refactors`;
    },
  },
  {
    id: 'all-categories',
    name: 'All Categories',
    iconPath: 'M3 3 H21 V21 H3 Z M9 3 V21 M3 9 H21 M3 15 H21',
    check: (s) => {
      const cats = new Set(s.archiveLogs.map(l => l.category).filter(Boolean));
      return cats.size >= 9 ? 'earned' : 'in-progress';
    },
    progress: (s) => {
      const cats = new Set(s.archiveLogs.map(l => l.category).filter(Boolean));
      return cats.size >= 9 ? 'UNLOCKED' : `${cats.size} / 9 categories`;
    },
  },
  {
    id: 'full-mock-clear',
    name: 'Full Mock Clear',
    iconPath: 'M3 3 H21 V21 H3 Z M9 3 V21 M3 9 H21',
    check: (s) => {
      const raids = s.archiveLogs.filter(l => l.type === 'raid').length;
      return raids >= 5 ? 'earned' : 'in-progress';
    },
    progress: (s) => {
      const raids = s.archiveLogs.filter(l => l.type === 'raid').length;
      return raids >= 5 ? 'UNLOCKED' : `${raids} / 5 raids`;
    },
  },
  {
    id: 'level-25',
    name: 'L 25 · «READY»',
    iconPath: 'M12 2 L2 7 L12 12 L22 7 Z M2 17 L12 22 L22 17 M2 12 L12 17 L22 12',
    check: (s) => s.level >= 25 ? 'earned' : 'locked',
    progress: (s) => s.level >= 25 ? 'UNLOCKED' : `LOCKED · ${s.level} / 25`,
  },
  {
    id: 'meta-offer',
    name: 'Meta Offer',
    iconPath: 'M6 11 H18 M6 6 H18 M6 16 H14',
    check: () => 'locked',
    progress: () => 'LOCKED · requires Meta company',
  },
  {
    id: 'hundred-perfect',
    name: '100 ≥ 90',
    iconPath: 'M12 2 L14 9 L21 9 L15 13 L17 21 L12 17 L7 21 L9 13 L3 9 L10 9 Z',
    check: (s) => {
      const count = s.archiveLogs.filter(l => l.score >= 90).length;
      return count >= 100 ? 'earned' : 'in-progress';
    },
    progress: (s) => {
      const count = s.archiveLogs.filter(l => l.score >= 90).length;
      return count >= 100 ? 'UNLOCKED' : `${count} / 100 perfect answers`;
    },
  },
  {
    id: 'prestige-5',
    name: 'Prestige V',
    iconPath: 'M12 2 L14 9 L21 9 L15 13 L17 21 L12 17 L7 21 L9 13 L3 9 L10 9 Z',
    check: (s) => s.prestige >= 5 ? 'earned-rare' : 'locked',
    progress: (s) => s.prestige >= 5 ? '★ UNLOCKED' : `LOCKED · ★ ${s.prestige} / 5`,
  },
];
