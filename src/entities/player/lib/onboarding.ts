import type { OnboardingStep } from '../../../shared/store/types';
import type { ViewType } from '../../../shared/types';

/**
 * Ordered progression steps. Earlier index = earlier in the onboarding flow.
 */
export const STEP_ORDER: OnboardingStep[] = [
  'faction-select',
  'arena-trial',
  'base-unlocked',
  'expanding',
  'advanced',
  'graduated',
];

/**
 * Maps each view to the minimum onboarding step required to access it.
 * Views not listed here are always accessible.
 */
export const UNLOCK_AT: Record<ViewType, OnboardingStep> = {
  dashboard:          'arena-trial',
  settings:           'arena-trial',

  // arena-trial: first steps after faction select
  arena:              'arena-trial',
  'daily-challenge':  'arena-trial',
  'learning-paths':   'arena-trial',
  training:           'arena-trial',

  // base-unlocked: 3+ questions answered
  archive:            'base-unlocked',
  studio:             'arena-trial',
  // Required to earn the first rank (Intern) — must be reachable before Level 5
  career:             'base-unlocked',
  problems:           'base-unlocked',

  // expanding: Level 5+
  mentor:             'expanding',
  review:             'expanding',
  tavern:             'expanding',
  mainframe:          'expanding',
  factions:           'expanding',
  matrix:             'expanding',
  talents:            'expanding',

  // advanced: Level 10+
  'mock-interview':   'advanced',
  'code-review':      'advanced',
  behavioral:         'advanced',

  // graduated: Level 15+
  'system-design':    'graduated',
  'salary-negotiation': 'graduated',
  lab:                'graduated',
};

export const XP_UNLOCKS: Partial<Record<ViewType, number>> = {
  arena: 0,
  dashboard: 0,
  archive: 10,
  review: 10,
  tavern: 30,
  training: 60,
  studio: 0,
  lab: 0,
  problems: 120,
  mentor: 50,
  matrix: 100,
  factions: 150,
  career: 200,
  mainframe: 250,
  'learning-paths': 300,
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function isFeatureUnlocked(view: ViewType, currentStep: OnboardingStep, _totalExp?: number): boolean {
  if (currentStep === 'faction-select') {
    return false;
  }
  const req = UNLOCK_AT[view];
  if (!req) return true;
  return STEP_ORDER.indexOf(currentStep) >= STEP_ORDER.indexOf(req);
}

/**
 * Returns the minimum onboarding step required to unlock a view, or null if always open.
 */
export function getRequiredStep(view: ViewType): OnboardingStep | null {
  return UNLOCK_AT[view] ?? null;
}

/**
 * Returns the localized Russian requirement text for a view.
 */
export function getUnlockRequirementText(view: ViewType): string {
  const req = UNLOCK_AT[view];
  if (!req) return '';
  switch (req) {
    case 'arena-trial':
      return 'Требуется выбрать фракцию';
    case 'base-unlocked':
      return 'Требуется ответить на 3+ вопроса на Арене';
    case 'expanding':
      return 'Требуется Уровень 5 (Expanding)';
    case 'advanced':
      return 'Требуется Уровень 10 (Advanced)';
    case 'graduated':
      return 'Требуется Уровень 15 (Graduated)';
    default:
      return '';
  }
}
