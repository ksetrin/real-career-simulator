interface TechDebtWarningProps {
  techDebt: number;
  threshold: number;
}

export const TechDebtWarning = ({ techDebt, threshold }: TechDebtWarningProps) => (
  <div className="mb-4 p-3.5 bg-rose-50 border border-rose-250 rounded-lg text-[9px] md:text-[10px] font-bold text-rose-700 uppercase tracking-wider text-center leading-relaxed">
    ⚠️ [SYSTEM LOCK ACTIVE]<br/>
    Crystal earnings disabled due to critical Tech Debt ({techDebt}/{threshold}). Refactor or Burn rotting answers in the Archive.
  </div>
);
