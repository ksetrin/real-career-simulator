import { useGameStore } from '../../../shared/store/useGameStore';

export const useToggleCategory = () => {
  const selectedCategories = useGameStore(s => s.selectedCategories);
  const selectedTiers      = useGameStore(s => s.selectedTiers);
  const toggleCategory     = useGameStore(s => s.actions.toggleCategory);
  const setSelectedTiers   = useGameStore(s => s.actions.setSelectedTiers);

  const toggleTier = (tier: number) => {
    if (selectedTiers.includes(tier)) {
      setSelectedTiers(selectedTiers.filter(t => t !== tier));
    } else {
      setSelectedTiers([...selectedTiers, tier]);
    }
  };

  return {
    selectedCategories,
    selectedTiers,
    toggleCategory,
    toggleTier,
  };
};
