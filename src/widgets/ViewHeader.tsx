interface ViewHeaderProps {
  title: string;
  onBack: () => void;
  onHelp?: () => void;
}

export const ViewHeader = ({ title, onBack, onHelp }: ViewHeaderProps) => (
  <div className="w-full max-w-xl flex justify-between items-center mb-8 px-1">
    <button
      onClick={onBack}
      className="px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all flex items-center gap-2"
    >
      ← Dashboard
    </button>

    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{title}</span>

    {onHelp ? (
      <button
        onClick={onHelp}
        title="Справка"
        className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white shadow-sm text-slate-500 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 transition-all text-sm font-black"
      >
        ?
      </button>
    ) : (
      <div className="w-8" />
    )}
  </div>
);
