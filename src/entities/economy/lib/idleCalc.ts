import { JUNIOR_BASE_PRODUCTION_RATE } from '../../../shared/constants/economy';

export const calcUnclaimedGold = (
  lastClaimTimestamp: number,
  juniorLevel: number,
  goldMultiplier = 1.0
): number => {
  const hoursPassed = Math.min(12, (Date.now() - lastClaimTimestamp) / 3600000);
  return Math.floor(hoursPassed * JUNIOR_BASE_PRODUCTION_RATE * juniorLevel * goldMultiplier);
};

export const calcElapsedHours = (lastClaimTimestamp: number): number =>
  Math.min(12, (Date.now() - lastClaimTimestamp) / 3600000);

