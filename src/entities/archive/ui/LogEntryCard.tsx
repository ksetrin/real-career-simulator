import type { ArchiveEntry } from '../../../shared/types';

interface LogEntryCardProps {
  log: ArchiveEntry;
  rotting: boolean;
  onSelect: (log: ArchiveEntry) => void;
  onBurn: (e: React.MouseEvent, log: ArchiveEntry) => void;
}

export const LogEntryCard = ({ log, rotting, onSelect, onBurn }: LogEntryCardProps) => (
  <div
    className={`w-full p-5 md:p-6 bg-white border rounded-2xl flex flex-col hover:border-slate-300 transition-all shadow-sm ${rotting ? 'border-rose-300 bg-rose-50/15' : 'border-slate-200'}`}
  >
    <div className="flex items-center justify-between w-full">
      <div
        onClick={() => onSelect(log)}
        className="flex items-center gap-4 min-w-0 cursor-pointer flex-1 mr-4"
      >
        <span className="text-xl md:text-2xl shrink-0 text-slate-700">
          {log.refactored ? '⚙️' : log.type === 'legendary' ? '💎' : '☠️'}
        </span>
        <div className="min-w-0">
          <div className="flex gap-2 items-center">
            <span className="text-xs md:text-sm font-bold text-slate-900 block truncate">{log.title}</span>
            {log.refactored && (
              <span className="text-[6px] md:text-[8px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-1 rounded uppercase font-black shrink-0">
                Refactored
              </span>
            )}
            {rotting && (
              <span className="text-[6px] md:text-[8px] bg-rose-50 text-rose-700 border border-rose-200 px-1 rounded uppercase font-black shrink-0 animate-pulse">
                ⚠️ Tech Debt
              </span>
            )}
          </div>
          <span className="text-[7px] md:text-[8px] text-slate-400 uppercase font-mono font-bold">
            {new Date(log.date).toLocaleDateString()}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <span className="text-[10px] md:text-xs font-black text-slate-550">{log.score}%</span>
        <button
          onClick={(e) => onBurn(e, log)}
          className="px-2 py-1 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-705 text-[8px] font-bold rounded uppercase transition-all cursor-pointer"
          title="Burn permanently"
        >
          Burn
        </button>
      </div>
    </div>

    {log.details?.mentorExplanation && (
      <div className="mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-800">Tech Lead's Note Included</span>
        </div>
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
          {log.details.mentorExplanation}
        </p>
      </div>
    )}
  </div>
);
