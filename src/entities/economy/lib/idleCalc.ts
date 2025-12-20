import { JUNIOR_BASE_PRODUCTION_RATE } from '../../../shared/constants/economy';

export const calcUnclaimedCrystals = (
  lastClaimTimestamp: number,
  juniorLevel: number,
  crystalMultiplier = 1.0
): number => {
  const hoursPassed = Math.min(12, (Date.now() - lastClaimTimestamp) / 3600000);
  return Math.floor(hoursPassed * JUNIOR_BASE_PRODUCTION_RATE * juniorLevel * crystalMultiplier);
};

export const calcElapsedHours = (lastClaimTimestamp: number): number =>
  Math.min(12, (Date.now() - lastClaimTimestamp) / 3600000);

