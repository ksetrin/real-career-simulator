import { useGameStore } from '../../../shared/store/useGameStore';
import { computeReadiness, getTopWeaknesses, getOverallReadiness } from '../../../entities/archive/lib/weaknessCalc';
import { RadarChart } from '../../../shared/ui/RadarChart';

export const WeaknessRadar = () => {
  const skills = useGameStore(s => s.skills);
  const readiness = computeReadiness(skills);

  const chartPoints = readiness.map(r => ({ label: r.label, value: r.readiness }));
  const weaknesses = getTopWeaknesses(readiness, 3);
  const overall = getOverallReadiness(readiness);

  const readinessColor =
    overall >= 70 ? 'text-emerald-600' :
    overall >= 40 ? 'text-amber-600' :
    'text-rose-600';

  return (
    <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
      <h2 className="text-sm md:text-base font-black uppercase tracking-wider pb-3 border-b border-slate-100 flex items-center gap-2 text-slate-800">
        🎯 Interview Readiness Report
      </h2>

      {readiness.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-slate-400">Answer questions on the Arena to build your skill radar.</p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col md:flex-row gap-6 items-center">
          {/* Radar chart */}
          <div className="flex-shrink-0 flex flex-col items-center">
            <RadarChart points={chartPoints} size={240} />
            <div className="mt-2 text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Overall Readiness</span>
              <div className={`text-2xl font-black ${readinessColor}`}>{overall}%</div>
            </div>
          </div>

          {/* Weakness breakdown */}
          <div className="flex-1 w-full">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
              Top Weaknesses
            </h3>
            {weaknesses.length === 0 ? (
              <p className="text-xs text-slate-400">No weak spots detected yet.</p>
            ) : (
              <div className="space-y-3">
                {weaknesses.map((w, idx) => (
                  <div key={w.category} className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-300 w-4">#{idx + 1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs font-bold text-slate-700">{w.label}</span>
                        <span className="text-[10px] font-bold text-rose-500">Lvl {w.level}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-rose-400 rounded-full transition-all"
                          style={{ width: `${Math.round(w.readiness * 100)}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 w-8 text-right">
                      {Math.round(w.readiness * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* All categories mini list */}
            {readiness.length > 3 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                  All Categories ({readiness.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {readiness.map(r => (
                    <span
                      key={r.category}
                      className={`text-[8px] font-bold px-2 py-0.5 rounded-full border ${
                        r.readiness >= 0.75 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                        r.readiness >= 0.5  ? 'bg-blue-50 border-blue-200 text-blue-700' :
                        r.readiness >= 0.25 ? 'bg-amber-50 border-amber-200 text-amber-700' :
                                              'bg-rose-50 border-rose-200 text-rose-700'
                      }`}
                    >
                      {r.label} {Math.round(r.readiness * 100)}%
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
