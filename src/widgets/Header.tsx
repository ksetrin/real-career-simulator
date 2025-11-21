import { useGameState } from '../shared/hooks/useGameState';

export const Header = () => {
  const { level, exp, crystals } = useGameState();

  return (
    <div className="w-full max-w-2xl flex justify-between items-end mb-12 px-2">
      <div>
        <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] block mb-2">Central Command</span>
        <h1 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">
          LVL <span className="text-yellow-500">{level}</span>
        </h1>
      </div>
      <div className="flex gap-4">
        <div className="text-right">
          <span className="text-[8px] font-bold text-gray-600 uppercase tracking-widest block">Experience</span>
          <span className="text-sm font-mono text-white">{exp}/100</span>
        </div>
        <div className="text-right">
          <span className="text-[8px] font-bold text-gray-600 uppercase tracking-widest block">Crystals</span>
          <span className="text-sm font-mono text-blue-400">💎 {crystals}</span>
        </div>
      </div>
    </div>
  );
};
