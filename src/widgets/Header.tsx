import { useGameStore } from '../shared/store/useGameStore';
import { LevelBadge } from '../entities/player/ui/LevelBadge';
import { CurrencyDisplay } from '../entities/economy/ui/CurrencyDisplay';

export const Header = () => {
  const level = useGameStore(state => state.level);
  const exp = useGameStore(state => state.exp);
  const gold = useGameStore(state => state.gold);
  const crypto = useGameStore(state => state.crypto);

  return (
    <div className="w-full max-w-2xl flex justify-between items-end mb-12 px-2">
      <LevelBadge level={level} />
      <CurrencyDisplay exp={exp} gold={gold} crypto={crypto} />
    </div>
  );
};
