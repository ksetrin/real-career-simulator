import { useGameStore } from '../../../shared/store/useGameStore';
import { DAILY_CHALLENGE_BONUS_CRYSTALS, DAILY_CHALLENGE_STANDARD_CRYSTALS } from '../../../shared/constants/economy';
import { isWithinBonusWindow } from '../../../entities/player/lib/dailyChallenge';

interface Props {
  onStart: () => void;
}

export const DailyChallengeWidget = ({ onStart }: Props) => {
  const isCompleted = useGameStore(s => s.dailyChallengeCompleted);
  const streak = useGameStore(s => s.dailyChallengeStreak);
  const inBonus = isWithinBonusWindow();

  return (
    <div className={`bg-white border p-6 rounded-[2rem] mb-8 shadow-sm relative overflow-hidden transition-all ${
      isCompleted ? 'border-emerald-200 opacity-75' : inBonus ? 'border-amber-300' : 'border-violet-200'
    }`}>
      <div className="absolute top-0 right-0 p-4 text-5xl opacity-10 pointer-events-none select-none">
        {isCompleted ? '✓' : '📅'}
      </div>
      <div className="flex items-center justify-between gap-4 relative z-10">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[10px] font-black uppercase tracking-widest ${
              isCompleted ? 'text-emerald-600' : inBonus ? 'text-amber-600' : 'text-violet-600'
            }`}>
              Daily Challenge
            </span>
            {streak > 0 && (
              <span className="text-[8px] font-bold bg-orange-50 text-orange-600 border border-orange-200 px-1.5 py-0.5 rounded-full">
                🔥 {streak}d streak
              </span>
            )}
          </div>
          {isCompleted ? (
            <h3 className="text-base font-bold text-slate-900 mb-1">Completed today!</h3>
          ) : (
            <h3 className="text-base font-bold text-slate-900 mb-1">Question of the Day</h3>
          )}
          <p className="text-xs text-slate-500 leading-relaxed">
            {isCompleted
              ? 'Come back tomorrow for a new challenge.'
              : inBonus
                ? <><span className="font-bold text-amber-600">⚡ Bonus active: +{DAILY_CHALLENGE_BONUS_CRYSTALS}💎</span> — first 2 hours of the day!</>
                : <>Answer today's question for <span className="font-semibold text-violet-600">+{DAILY_CHALLENGE_STANDARD_CRYSTALS}💎</span>. No Focus cost.</>
            }
          </p>
        </div>
        {!isCompleted && (
          <button
            onClick={onStart}
            className={`shrink-0 px-5 py-2.5 text-white font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer ${
              inBonus
                ? 'bg-amber-500 hover:bg-amber-600'
                : 'bg-violet-600 hover:bg-violet-700'
            }`}
          >
            Start →
          </button>
        )}
      </div>
    </div>
  );
};
