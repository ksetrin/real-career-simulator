import { useGameStore } from '../../../shared/store/useGameStore';
import { ARTIFACTS } from '../../../shared/constants';
import { calcFocusResetCost, calcTechDebtForgivenessCost, calcJuniorUpgradeCost } from '../../../entities/economy/lib/costCalc';

export const useTavernTransaction = () => {
  const gold = useGameStore(s => s.gold);
  const level = useGameStore(s => s.level);
  const juniorLevel = useGameStore(s => s.juniorLevel);
  const inventory = useGameStore(s => s.inventory);

  const deductGold = useGameStore(s => s.actions.deductGold);
  const deductCrypto = useGameStore(s => s.actions.deductCrypto);
  const crypto = useGameStore(s => s.crypto);
  const resetFocus = useGameStore(s => s.actions.resetFocus);
  const forgiveTechDebt = useGameStore(s => s.actions.forgiveTechDebt);
  const setRaidTickets = useGameStore(s => s.actions.setRaidTickets);
  const setInventory = useGameStore(s => s.actions.setInventory);
  const upgradeJuniors = useGameStore(s => s.actions.upgradeJuniors);

  const focusResetCost = calcFocusResetCost(level);
  const forgivenessCost = calcTechDebtForgivenessCost(level);
  const juniorUpgradeCost = calcJuniorUpgradeCost(juniorLevel);
  const raidTicketCost = 5;

  const purchaseItem = (itemId: string) => {
    switch (itemId) {
      case 'focus_reset':
        if (crypto >= focusResetCost) {
          deductCrypto(focusResetCost);
          resetFocus(10);
        }
        break;
      case 'forgiveness':
        if (crypto >= forgivenessCost) {
          deductCrypto(forgivenessCost);
          forgiveTechDebt();
        }
        break;
      case 'raid_ticket':
        if (gold >= raidTicketCost) {
          deductGold(raidTicketCost);
          setRaidTickets(t => t + 1);
        }
        break;
      case 'junior_upgrade':
        upgradeJuniors();
        break;
      default: {
        const art = ARTIFACTS.find(a => a.id === itemId);
        if (art && !inventory.includes(art.id) && gold >= art.cost) {
          deductGold(art.cost);
          setInventory(i => [...i, art.id]);
        }
        break;
      }
    }
  };

  return { gold, crypto, inventory, juniorLevel, focusResetCost, forgivenessCost, juniorUpgradeCost, purchaseItem };
};
