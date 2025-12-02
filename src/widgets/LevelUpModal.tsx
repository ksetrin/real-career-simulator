interface LevelUpModalProps {
  level: number;
  show: boolean;
  onClose: () => void;
}

export const LevelUpModal = ({ level, show, onClose }: LevelUpModalProps) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white border border-slate-200 p-12 rounded-3xl text-center max-w-sm mx-4 shadow-2xl animate-in zoom-in-95">
        <div className="text-6xl mb-4">🏆</div>
        <h3 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Level Up!</h3>
        <p className="text-slate-500 mb-8">
          Level <span className="text-blue-600 font-bold">{level}</span>.
        </p>
        <button 
          onClick={onClose} 
          className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl uppercase tracking-widest shadow-sm transition-colors"
        >
          В бой!
        </button>
      </div>
    </div>
  );
};
