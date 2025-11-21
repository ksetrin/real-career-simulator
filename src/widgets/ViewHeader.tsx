interface ViewHeaderProps {
  title: string;
  onBack: () => void;
}

export const ViewHeader = ({ title, onBack }: ViewHeaderProps) => (
  <div className="w-full max-w-xl flex justify-between items-center mb-8 px-1">
    <button 
      onClick={onBack}
      className="px-4 py-2 bg-gray-900/50 border border-gray-800 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all flex items-center gap-2"
    >
      ← Dashboard
    </button>
    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">{title}</span>
  </div>
);
