import { useGameStore } from '../shared/store/useGameStore';

export const Header = () => {
  const level = useGameStore(state => state.level);
  const exp = useGameStore(state => state.exp);
  const crystals = useGameStore(state => state.crystals);

  return (
    <div className="w-full max-w-2xl flex justify-between items-end mb-12 px-2">
      <div>
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] block mb-2">Central Command</span>
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">
          LVL <span className="text-blue-600">{level}</span>
        </h1>
      </div>
      <div className="flex gap-4">
        <div className="text-right">
          <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block">Experience</span>
          <span className="text-sm font-mono text-slate-900">{exp}/100</span>
        </div>
        <div className="text-right">
          <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block">Crystals</span>
          <span className="text-sm font-mono text-blue-600">💎 {crystals}</span>
        </div>
      </div>
    </div>
  );
};
