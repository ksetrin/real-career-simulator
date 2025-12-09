import { useGameStore, selectUnclaimedCrystals } from '../../../shared/store/useGameStore';

export const useClaimIdleRewards = () => {
  const unclaimedCrystals = useGameStore(selectUnclaimedCrystals);
  const claimIdleCrystals = useGameStore(s => s.actions.claimIdleCrystals);

  const claim = () => {
    if (unclaimedCrystals === 0) return;
    claimIdleCrystals();
  };

  return { unclaimedCrystals, claim };
};
