import { useGameStore } from '../../../shared/store/useGameStore';
import { selectReviewsDueToday } from '../../../entities/archive/model/archiveSlice';
import { LONG_TERM_STREAK } from '../../../entities/archive/lib/sm2';

interface Props {
  onStart: () => void;
}

export const ReviewWidget = ({ onStart }: Props) => {
  const archiveLogs = useGameStore(s => s.archiveLogs);
  const due = selectReviewsDueToday(archiveLogs);
  const longTermCount = archiveLogs.filter(
    l => l.type !== 'raid' && (l.reviewStreak ?? 0) >= LONG_TERM_STREAK,
  ).length;

  if (due.length === 0) return null;

  return (
    <div className="bg-white border border-indigo-200 p-6 rounded-[2rem] mb-8 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 text-5xl opacity-10 pointer-events-none select-none">🧠</div>
      <div className="flex items-center justify-between gap-4 relative z-10">
        <div className="flex-1">
          <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block mb-1">
            Spaced Repetition
          </span>
          <h3 className="text-base font-bold text-slate-900 mb-1">
            {due.length} question{due.length !== 1 ? 's' : ''} due for review
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Reinforces long-term memory.{' '}
            <span className="font-semibold text-indigo-600">No Focus cost.</span>
            {longTermCount > 0 && (
              <span className="ml-2 text-emerald-600 font-semibold">
                🧬 {longTermCount} in long-term memory
              </span>
            )}
          </p>
        </div>
        <button
          onClick={onStart}
          className="shrink-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer"
        >
          Start Review →
        </button>
      </div>
    </div>
  );
};
