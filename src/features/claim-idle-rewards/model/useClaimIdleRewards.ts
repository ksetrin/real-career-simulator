import { useGameStore } from '../../../shared/store/useGameStore';
import { selectUnclaimedGold } from '../../../entities/economy/model/economySlice';

export const useClaimIdleRewards = () => {
  const unclaimedGold = useGameStore(selectUnclaimedGold);
  const claimIdleGold = useGameStore(s => s.actions.claimIdleGold);

  const claim = () => {
    if (unclaimedGold === 0) return;
    claimIdleGold();
  };

  return { unclaimedGold, claim };
};
