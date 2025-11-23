import type { GameState } from '../shared/hooks/useGameState';
import { ViewHeader } from '../widgets/ViewHeader';

export const ArchiveView = ({ gameState }: { gameState: GameState }) => {
  const { 
    archiveLogs, 
    selectedLog, 
    setSelectedLog, 
    setCurrentView 
  } = gameState;

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <ViewHeader title="Knowledge Archive" onBack={() => setCurrentView('dashboard')} />
      
      {selectedLog ? (
        <div className="animate-in fade-in zoom-in-95 duration-500 bg-[#111] border border-gray-800 rounded-[2rem] p-6 md:p-8">
          <button 
            onClick={() => setSelectedLog(null)} 
            className="text-[8px] md:text-[10px] font-black text-gray-500 uppercase tracking-widest mb-6"
          >
            ← Back to List
          </button>
          
          <div className="flex items-center gap-4 mb-8">
            <span className="text-3xl md:text-4xl">{selectedLog.type === 'legendary' ? '💎' : '☠️'}</span>
            <div className="min-w-0">
              <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter truncate">{selectedLog.title}</h3>
              <span className="text-[8px] md:text-[10px] text-gray-500 uppercase font-mono">
                {new Date(selectedLog.date).toLocaleString()}
              </span>
            </div>
          </div>
          
          <div className="space-y-6 md:space-y-8">
            {selectedLog.type === 'legendary' ? (
              <>
                <div>
                  <span className="text-[8px] md:text-[10px] font-bold text-blue-400 uppercase tracking-widest block mb-2">The Question</span>
                  <p className="text-sm md:text-base text-white leading-relaxed">{selectedLog.details.question}</p>
                </div>
                <div>
                  <span className="text-[8px] md:text-[10px] font-bold text-emerald-400 uppercase tracking-widest block mb-2">Your Answer</span>
                  <p className="text-xs md:text-sm text-gray-400 italic bg-black/40 p-4 rounded-xl border border-white/5">
                    {selectedLog.details.userAnswer}
                  </p>
                </div>
                <div>
                  <span className="text-[8px] md:text-[10px] font-bold text-yellow-500 uppercase tracking-widest block mb-2">Oracle Feedback</span>
                  <p className="text-xs md:text-sm text-gray-400">{selectedLog.details.feedback}</p>
                </div>
              </>
            ) : (
              <>
                {selectedLog.details.questions?.map((q, i) => (
                  <div key={i} className="border-l-2 border-red-900/30 pl-4 md:pl-6 mb-6">
                    <span className="text-[8px] md:text-[10px] font-bold text-red-500 uppercase tracking-widest block mb-1">Raid Q{i+1}</span>
                    <p className="text-white text-xs md:text-sm mb-2">{q.question}</p>
                    <p className="text-gray-500 text-[10px] md:text-xs italic">{selectedLog.details.answers?.[i]}</p>
                  </div>
                ))}
                <div className="mt-6 md:mt-8 p-4 md:p-6 bg-red-900/10 border border-red-900/30 rounded-2xl">
                  <span className="text-[8px] md:text-[10px] font-bold text-red-400 uppercase tracking-widest block mb-2">
                    Final Verdict ({selectedLog.score}%)
                  </span>
                  <p className="text-xs md:text-sm text-gray-300 italic">{selectedLog.details.feedback}</p>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-3 animate-in slide-in-from-left-4 duration-500">
          {archiveLogs.length === 0 ? (
            <div className="text-center py-20 md:py-24 text-gray-600 font-black uppercase tracking-[0.3em] opacity-20">
              The Archive is Empty
            </div>
          ) : (
            archiveLogs.map(log => (
              <button 
                key={log.id} 
                onClick={() => setSelectedLog(log)}
                className="w-full p-5 md:p-6 bg-[#111] border border-gray-800 rounded-2xl flex items-center justify-between hover:border-gray-600 transition-all text-left"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="text-xl md:text-2xl shrink-0">{log.type === 'legendary' ? '💎' : '☠️'}</span>
                  <div className="min-w-0">
                    <span className="text-xs md:text-sm font-bold text-white block truncate">{log.title}</span>
                    <span className="text-[7px] md:text-[8px] text-gray-500 uppercase font-mono">
                      {new Date(log.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <span className="text-[10px] md:text-xs font-black text-gray-400">{log.score}%</span>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
