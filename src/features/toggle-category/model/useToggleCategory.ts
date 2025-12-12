import { useGameStore } from '../../../shared/store/useGameStore';

export const useToggleCategory = () => {
  const selectedCategories = useGameStore(s => s.selectedCategories);
  const toggleCategory = useGameStore(s => s.actions.toggleCategory);

  return {
    selectedCategories,
    toggleCategory,
  };
};
