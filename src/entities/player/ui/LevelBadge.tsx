interface LevelBadgeProps {
  level: number;
}

export const LevelBadge = ({ level }: LevelBadgeProps) => (
  <div>
    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] block mb-2">Central Command</span>
    <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">
      LVL <span className="text-blue-600">{level}</span>
    </h1>
  </div>
);
