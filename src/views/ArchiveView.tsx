import type { GameState } from '../shared/hooks/useGameState';
import { ViewHeader } from '../widgets/ViewHeader';

export const ArchiveView = ({ gameState }: { gameState: GameState }) => {
  const { 
    archiveLogs, 
    selectedLog, 
    setSelectedLog, 
    setCurrentView,
    burnArchiveEntry,
    refactorArchiveEntry
  } = gameState;

  const isRotting = (log: typeof archiveLogs[0]) => {
    if (log.type === 'raid') return false;
    const now = Date.now();
    const ageMs = now - new Date(log.date).getTime();
    const isOld = ageMs > 24 * 60 * 60 * 1000;
    return isOld && log.score < 90 && !log.refactored;
  };

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <ViewHeader title="Knowledge Archive" onBack={() => setCurrentView('dashboard')} />
      
      {selectedLog ? (
        <div className="animate-in fade-in zoom-in-95 duration-500 bg-[#111] border border-gray-800 rounded-[2rem] p-6 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <button 
              onClick={() => setSelectedLog(null)} 
              className="text-[8px] md:text-[10px] font-black text-gray-500 uppercase tracking-widest"
            >
              ← Back to List
            </button>
            <div className="flex gap-2">
              {!selectedLog.refactored && selectedLog.score < 90 && selectedLog.type !== 'raid' && (
                <button
                  onClick={() => {
                    refactorArchiveEntry(selectedLog.id);
                    setSelectedLog(prev => prev ? { ...prev, refactored: true } : null);
                  }}
                  className="px-3 py-1 bg-purple-900/30 hover:bg-purple-900/60 border border-purple-500/40 text-purple-300 font-bold text-[8px] md:text-[10px] rounded uppercase transition-colors"
                >
                  🛠️ Refactor Answer
                </button>
              )}
              <button
                onClick={() => {
                  burnArchiveEntry(selectedLog.id);
                  setSelectedLog(null);
                }}
                className="px-3 py-1 bg-red-950/40 hover:bg-red-900/50 border border-red-500/40 text-red-400 font-bold text-[8px] md:text-[10px] rounded uppercase transition-colors"
              >
                🔥 Burn Data
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mb-8">
            <span className="text-3xl md:text-4xl">
              {selectedLog.refactored ? '⚙️' : selectedLog.type === 'legendary' ? '💎' : '☠️'}
            </span>
            <div className="min-w-0">
              <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter truncate">
                {selectedLog.title}
              </h3>
              <div className="flex gap-2 items-center mt-1">
                <span className="text-[8px] md:text-[10px] text-gray-500 uppercase font-mono">
                  {new Date(selectedLog.date).toLocaleString()}
                </span>
                {selectedLog.refactored && (
                  <span className="text-[7px] md:text-[8px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1 rounded uppercase font-black">
                    Refactored
                  </span>
                )}
              </div>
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
            archiveLogs.map(log => {
              const rotting = isRotting(log);
              return (
                <div 
                  key={log.id} 
                  className={`w-full p-5 md:p-6 bg-[#111] border rounded-2xl flex items-center justify-between hover:border-gray-600 transition-all ${rotting ? 'border-red-900/60 bg-red-950/5' : 'border-gray-800'}`}
                >
                  <div 
                    onClick={() => setSelectedLog(log)}
                    className="flex items-center gap-4 min-w-0 cursor-pointer flex-1 mr-4"
                  >
                    <span className="text-xl md:text-2xl shrink-0">
                      {log.refactored ? '⚙️' : log.type === 'legendary' ? '💎' : '☠️'}
                    </span>
                    <div className="min-w-0">
                      <div className="flex gap-2 items-center">
                        <span className="text-xs md:text-sm font-bold text-white block truncate">{log.title}</span>
                        {log.refactored && (
                          <span className="text-[6px] md:text-[8px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1 rounded uppercase font-black shrink-0">
                            Refactored
                          </span>
                        )}
                        {rotting && (
                          <span className="text-[6px] md:text-[8px] bg-red-500/10 text-red-400 border border-red-500/20 px-1 rounded uppercase font-black shrink-0 animate-pulse">
                            ⚠️ Tech Debt
                          </span>
                        )}
                      </div>
                      <span className="text-[7px] md:text-[8px] text-gray-500 uppercase font-mono">
                        {new Date(log.date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-[10px] md:text-xs font-black text-gray-400">{log.score}%</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        burnArchiveEntry(log.id);
                      }}
                      className="px-2 py-1 bg-red-950/20 border border-red-950/60 hover:border-red-600 text-red-500 text-[8px] font-bold rounded uppercase transition-all"
                      title="Burn permanently"
                    >
                      Burn
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
