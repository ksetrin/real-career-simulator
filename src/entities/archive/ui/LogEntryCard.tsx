import type { ArchiveEntry } from '../../../shared/types';

interface LogEntryCardProps {
  log: ArchiveEntry;
  rotting: boolean;
  onSelect: (log: ArchiveEntry) => void;
  onBurn: (e: React.MouseEvent, log: ArchiveEntry) => void;
}

export const LogEntryCard = ({ log, rotting, onSelect, onBurn }: LogEntryCardProps) => (
  <div
    className={`w-full p-5 md:p-6 bg-white border rounded-2xl flex items-center justify-between hover:border-slate-300 transition-all shadow-sm ${rotting ? 'border-rose-300 bg-rose-50/15' : 'border-slate-200'}`}
  >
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
);
