interface ViewHeaderProps {
  title: string;
  onBack: () => void;
}

export const ViewHeader = ({ title, onBack }: ViewHeaderProps) => (
  <div className="w-full max-w-xl flex justify-between items-center mb-8 px-1">
    <button 
      onClick={onBack}
      className="px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all flex items-center gap-2"
    >
      ← Dashboard
    </button>
    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{title}</span>
  </div>
);
