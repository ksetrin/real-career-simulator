interface LevelUpModalProps {
  level: number;
  show: boolean;
  onClose: () => void;
}

export const LevelUpModal = ({ level, show, onClose }: LevelUpModalProps) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#111] border border-yellow-500/50 p-12 rounded-3xl text-center max-w-sm mx-4 animate-in zoom-in-95">
        <div className="text-6xl mb-4">🏆</div>
        <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">Level Up!</h3>
        <p className="text-gray-400 mb-8">
          Level <span className="text-yellow-500 font-bold">{level}</span>.
        </p>
        <button 
          onClick={onClose} 
          className="w-full py-4 bg-yellow-500 text-black font-black rounded-xl uppercase tracking-widest"
        >
          В бой!
        </button>
      </div>
    </div>
  );
};
