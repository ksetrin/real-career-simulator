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

const stepIndex = (step: OnboardingStep): number => STEP_ORDER.indexOf(step);

/**
 * Maps each view to the minimum onboarding step required to access it.
 * Views not listed here are always accessible.
 */
const UNLOCK_AT: Partial<Record<ViewType, OnboardingStep>> = {
  // Always open: dashboard, factions, mainframe (settings)
  arena:              'arena-trial',
  training:           'arena-trial',
  studio:             'base-unlocked',
  'mock-interview':   'base-unlocked',
  'code-review':      'base-unlocked',
  'system-design':    'base-unlocked',
  behavioral:         'base-unlocked',
  'salary-negotiation': 'base-unlocked',
  matrix:             'base-unlocked',
  career:             'expanding',
  'learning-paths':   'expanding',
  archive:            'expanding',
  mentor:             'expanding',
  review:             'expanding',
  tavern:             'expanding',
  'daily-challenge':  'expanding',
  problems:           'expanding',
};

export const XP_UNLOCKS: Record<ViewType, number> = {
  arena: 0,
  dashboard: 0,
  archive: 10,
  review: 10,
  tavern: 30,
  training: 60,
  studio: 50,
  mentor: 50,
  matrix: 100,
  factions: 150,
  career: 200,
  mainframe: 250,
  'learning-paths': 300,
};

/**
 * Returns true if the given view is accessible based on total EXP.
 */
export function isFeatureUnlocked(view: ViewType, currentStep: OnboardingStep, totalExp: number = 0): boolean {
  return totalExp >= (XP_UNLOCKS[view] ?? 0);
}

/**
 * Returns the minimum onboarding step required to unlock a view, or null if always open.
 */
export function getRequiredStep(view: ViewType): OnboardingStep | null {
  return UNLOCK_AT[view] ?? null;
}
