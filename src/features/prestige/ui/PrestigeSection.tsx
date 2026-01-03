import { useState } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { PRESTIGE_EXP_BONUS_PER_LEVEL } from '../../../shared/constants/economy';

const PRESTIGE_THRESHOLD = 20;
const MAX_PRESTIGE = 5;

const PRESTIGE_THEMES = ['⭐', '🌟', '💫', '✨', '🌠'];

export const PrestigeSection = () => {
  const level = useGameStore(s => s.level);
  const prestige = useGameStore(s => s.prestige);
  const performPrestige = useGameStore(s => s.actions.performPrestige);
  const [confirming, setConfirming] = useState(false);

  const canPrestige = level >= PRESTIGE_THRESHOLD && prestige < MAX_PRESTIGE;
  const expBonus = Math.round(prestige * PRESTIGE_EXP_BONUS_PER_LEVEL * 100);
  const nextBonus = Math.round((prestige + 1) * PRESTIGE_EXP_BONUS_PER_LEVEL * 100);

  return (
    <div className={`p-6 border rounded-2xl shadow-sm ${
      canPrestige ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200' : 'bg-white border-slate-200'
    }`}>
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
        <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
          {PRESTIGE_THEMES[prestige] ?? '⭐'} Second Career
        </h2>
        {prestige > 0 && (
          <span className="text-[9px] font-black text-amber-700 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
            Prestige {prestige} / {MAX_PRESTIGE}
          </span>
        )}
      </div>

      {prestige > 0 && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-100 rounded-xl text-center">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">Active Bonus</span>
          <div className="text-2xl font-black text-amber-600">+{expBonus}% EXP</div>
        </div>
      )}

      {canPrestige ? (
        <div>
          <p className="text-xs text-slate-600 mb-4 leading-relaxed">
            You've reached <span className="font-bold">Level {PRESTIGE_THRESHOLD}</span>! Start a new career for a permanent{' '}
            <span className="font-bold text-amber-600">+{nextBonus}% EXP bonus</span>.
            <br /><span className="text-slate-400 mt-1 block">Resets: level, skills, archive. Keeps: crystals, artifacts, offers.</span>
          </p>

          {!confirming ? (
            <button
              onClick={() => setConfirming(true)}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-sm"
            >
              {PRESTIGE_THEMES[prestige + 1] ?? '⭐'} Start Second Career (Prestige {prestige + 1})
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-rose-600 text-center uppercase tracking-widest">
                This will reset your level, skills and archive. Are you sure?
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => { performPrestige(); setConfirming(false); }}
                  className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white font-black text-[9px] uppercase tracking-widest rounded-xl cursor-pointer"
                >
                  Yes, Prestige Now
                </button>
                <button
                  onClick={() => setConfirming(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[9px] uppercase tracking-widest rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-2">
          {prestige < MAX_PRESTIGE ? (
            <>
              <p className="text-xs text-slate-500">Reach Level {PRESTIGE_THRESHOLD} to unlock the next prestige.</p>
              <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (level / PRESTIGE_THRESHOLD) * 100)}%` }}
                />
              </div>
              <p className="text-[9px] text-slate-400 mt-1">{level} / {PRESTIGE_THRESHOLD}</p>
            </>
          ) : (
            <p className="text-xs text-slate-500">Maximum prestige reached. You are a legend.</p>
          )}
        </div>
      )}
    </div>
  );
};
