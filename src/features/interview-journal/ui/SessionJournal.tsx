import { useGameStore } from '../../../shared/store/useGameStore';
import { computeSessionReport } from '../../../entities/archive/lib/sessionReport';
import { CATEGORY_LABELS } from '../../portfolio-export/lib/categoryLabels';

export const SessionJournal = () => {
  const archiveLogs = useGameStore(s => s.archiveLogs);
  const report = computeSessionReport(archiveLogs);

  if (report.totalAnswered === 0) {
    return (
      <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <h2 className="text-sm font-black uppercase tracking-wider text-slate-800 pb-3 border-b border-slate-100">
          📓 Interview Journal — Today
        </h2>
        <p className="text-xs text-slate-400 mt-4 text-center py-4">
          No answers yet today. Head to the Arena to start your session.
        </p>
      </div>
    );
  }

  const improvementColor = report.improvement === null ? 'text-slate-400'
    : report.improvement > 0 ? 'text-emerald-600'
    : report.improvement < 0 ? 'text-rose-500'
    : 'text-slate-500';

  const improvementText = report.improvement === null ? '—'
    : report.improvement > 0 ? `+${report.improvement} vs yesterday`
    : report.improvement < 0 ? `${report.improvement} vs yesterday`
    : '= same as yesterday';

  return (
    <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
          📓 Interview Journal — Today
        </h2>
        <span className={`text-[10px] font-bold ${improvementColor}`}>{improvementText}</span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-3">
        {[
          { label: 'Answered', value: report.totalAnswered, color: 'text-slate-800' },
          { label: 'Avg Score', value: `${report.avgScore}%`, color: report.avgScore >= 80 ? 'text-emerald-600' : report.avgScore >= 60 ? 'text-blue-600' : 'text-rose-500' },
          { label: '✓ Perfect', value: report.perfectCount, color: 'text-emerald-600' },
          { label: '✗ Failed', value: report.failCount, color: report.failCount > 0 ? 'text-rose-500' : 'text-slate-400' },
        ].map(stat => (
          <div key={stat.label} className="text-center p-3 bg-slate-50 border border-slate-100 rounded-xl">
            <div className={`text-xl font-black ${stat.color}`}>{stat.value}</div>
            <div className="text-[8px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {report.topCategory && (
        <div className="mt-4 flex items-center justify-between">
          <div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Top Focus</span>
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full">
              {CATEGORY_LABELS[report.topCategory] ?? report.topCategory}
            </span>
          </div>
          {report.categoriesPracticed.length > 1 && (
            <div className="text-right">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Also practiced</span>
              <div className="flex flex-wrap gap-1 justify-end max-w-[160px]">
                {report.categoriesPracticed.filter(c => c !== report.topCategory).slice(0, 3).map(c => (
                  <span key={c} className="text-[8px] font-bold bg-slate-50 border border-slate-200 text-slate-500 px-1.5 py-0.5 rounded-full">
                    {CATEGORY_LABELS[c] ?? c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
