interface CurrencyDisplayProps {
  exp: number;
  crystals: number;
}

export const CurrencyDisplay = ({ exp, crystals }: CurrencyDisplayProps) => (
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
);
