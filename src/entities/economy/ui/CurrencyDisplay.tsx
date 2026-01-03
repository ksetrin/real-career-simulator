interface CurrencyDisplayProps {
  exp: number;
  gold: number;
  crypto: number;
}

export const CurrencyDisplay = ({ exp, gold, crypto }: CurrencyDisplayProps) => (
  <div className="flex gap-4">
    <div className="text-right">
      <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block">Experience</span>
      <span className="text-sm font-mono text-slate-900">{exp}/100</span>
    </div>
    <div className="text-right">
      <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block">Crypto</span>
      <span className="text-sm font-mono text-violet-600">₿ {crypto}</span>
    </div>
    <div className="text-right">
      <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block">Gold</span>
      <span className="text-sm font-mono text-amber-600">◈ {gold}</span>
    </div>
  </div>
);
