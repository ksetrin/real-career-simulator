import type { GameState } from '../shared/hooks/useGameState';
import { ViewHeader } from '../widgets/ViewHeader';
import { useSpeechToText } from '../shared/hooks/useSpeechToText';
import { useState, useEffect } from 'react';
import { SCORE_PERFECT_THRESHOLD } from '../shared/constants/economy';

export const ArchiveView = ({ gameState }: { gameState: GameState }) => {
  const { 
    archiveLogs, 
    selectedLog, 
    setSelectedLog, 
    setCurrentView,
    burnArchiveEntry,
    refactorEvaluate,
    refactorEvaluation,
    isRefactoringAnalyzing,
    refactorError,
    setRefactorEvaluation
  } = gameState;

  const [isEditing, setIsEditing] = useState(false);
  const [editedAnswer, setEditedAnswer] = useState('');
  const [logToDelete, setLogToDelete] = useState<typeof archiveLogs[0] | null>(null);

  // Handle Speech-to-Text callback
  const { isListening, isSupported, error: sttError, startListening, stopListening } = useSpeechToText((transcript) => {
    setEditedAnswer(transcript);
  });

  // When selected log changes or is closed
  useEffect(() => {
    setIsEditing(false);
    setEditedAnswer('');
    setRefactorEvaluation(null);
  }, [selectedLog, setRefactorEvaluation]);

  const isRotting = (log: typeof archiveLogs[0]) => {
    if (log.type === 'raid') return false;
    const now = Date.now();
    const ageMs = now - new Date(log.date).getTime();
    const isOld = ageMs > 24 * 60 * 60 * 1000;
    return isOld && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored;
  };

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <ViewHeader title="Knowledge Archive" onBack={() => setCurrentView('dashboard')} />
      
      {selectedLog ? (
        isEditing ? (
          <div className="animate-in fade-in zoom-in-95 duration-500 bg-[#0c0512] border border-purple-500/50 rounded-[2rem] p-6 md:p-8">
            <div className="flex justify-between items-center mb-6">
              <span className="text-[10px] md:text-xs font-black text-purple-400 uppercase tracking-widest">
                ⚙️ Refactoring Forge Terminal
              </span>
              <button 
                onClick={() => {
                  setIsEditing(false);
                  setRefactorEvaluation(null);
                }} 
                className="text-[8px] md:text-[10px] font-black text-gray-500 uppercase tracking-widest"
              >
                Cancel Forge
              </button>
            </div>

            <div className="mb-6">
              <span className="text-[8px] md:text-[10px] font-bold text-purple-300 uppercase tracking-widest block mb-2">The Question</span>
              <p className="text-sm md:text-base text-gray-200 leading-relaxed font-mono bg-black/30 p-4 rounded-xl border border-purple-900/30">
                {selectedLog.details.question}
              </p>
            </div>

            {refactorEvaluation ? (
              <div className="space-y-6">
                <div className={`p-5 rounded-2xl border text-center ${
                  refactorEvaluation.score >= SCORE_PERFECT_THRESHOLD 
                    ? 'bg-purple-950/20 border-purple-500 text-purple-300' 
                    : 'bg-red-950/20 border-red-500/50 text-red-300'
                }`}>
                  <div className="text-xl md:text-2xl font-black mb-2">
                    {refactorEvaluation.score >= SCORE_PERFECT_THRESHOLD ? '🔮 PERFECT REFACTOR!' : '⚠️ REFACTOR ROT DETECTED'}
                  </div>
                  <div className="text-2xl font-black mb-1 font-mono">
                    Score: {refactorEvaluation.score}%
                  </div>
                  <div className="text-xs uppercase tracking-wider opacity-85">
                    {refactorEvaluation.score >= SCORE_PERFECT_THRESHOLD 
                      ? '💎 +10 Crystals earned! Tech Debt resolved.' 
                      : `Requires >=${SCORE_PERFECT_THRESHOLD}% to resolve Tech Debt.`
                    }
                  </div>
                </div>

                <div className="bg-black/30 p-5 rounded-xl border border-white/5">
                  <span className="text-[8px] md:text-[10px] font-bold text-yellow-500 uppercase tracking-widest block mb-2">Oracle Feedback</span>
                  <p className="text-xs md:text-sm text-gray-300 leading-relaxed font-mono">{refactorEvaluation.feedback}</p>
                </div>

                <div className="flex gap-3 justify-end">
                  {refactorEvaluation.score >= SCORE_PERFECT_THRESHOLD ? (
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setRefactorEvaluation(null);
                        setSelectedLog(prev => prev ? { ...prev, refactored: true, score: refactorEvaluation.score } : null);
                      }}
                      className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl uppercase text-xs tracking-wider"
                    >
                      Close Forge
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setRefactorEvaluation(null);
                        }}
                        className="px-6 py-3 bg-gray-900 border border-gray-700 hover:bg-gray-800 text-white font-bold rounded-xl uppercase text-xs tracking-wider"
                      >
                        Try Again
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setRefactorEvaluation(null);
                        }}
                        className="px-6 py-3 bg-red-950/40 hover:bg-red-900/50 text-red-400 border border-red-500/30 font-bold rounded-xl uppercase text-xs tracking-wider"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[8px] md:text-[10px] font-bold text-purple-300 uppercase tracking-widest">
                      Your Refactored Code/Answer
                    </span>
                    <span className="text-[8px] font-bold text-gray-500 uppercase">
                      Min score required: {SCORE_PERFECT_THRESHOLD}%
                    </span>
                  </div>
                  
                  <textarea
                    value={editedAnswer}
                    onChange={(e) => setEditedAnswer(e.target.value)}
                    disabled={isRefactoringAnalyzing}
                    placeholder="Refactor your technical explanation here..."
                    className="w-full h-32 bg-black/40 border border-purple-900/50 rounded-xl p-4 text-xs md:text-sm font-mono text-gray-100 placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 leading-relaxed resize-none"
                  />

                  {sttError && (
                    <div className="text-[9px] text-red-400 mt-1 uppercase font-black font-mono">
                      🎙️ Voice Error: {sttError}
                    </div>
                  )}

                  <div className="flex justify-between items-center mt-3">
                    <div className="flex gap-2">
                      {isSupported && (
                        <button
                          type="button"
                          onClick={isListening ? stopListening : startListening}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all border text-[9px] md:text-[10px] font-bold uppercase ${
                            isListening 
                              ? 'bg-red-500/20 border-red-500 text-red-500 animate-pulse' 
                              : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-purple-500/40'
                          }`}
                        >
                          <span>{isListening ? '🔴 Rec...' : '🎙️ Voice Input'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {refactorError && (
                  <div className="p-3 bg-red-950/20 border border-red-500/50 rounded-xl text-red-400 text-xs font-mono">
                    ⚠️ {refactorError}
                  </div>
                )}

                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setRefactorEvaluation(null);
                    }}
                    disabled={isRefactoringAnalyzing}
                    className="px-4 py-2 border border-gray-800 text-gray-400 font-bold rounded-lg uppercase text-[10px]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => refactorEvaluate(selectedLog.id, editedAnswer)}
                    disabled={isRefactoringAnalyzing || !editedAnswer.trim()}
                    className="px-6 py-2 bg-purple-600 disabled:bg-gray-800 text-white disabled:text-gray-500 font-bold rounded-lg uppercase text-[10px] tracking-wider flex items-center gap-2"
                  >
                    {isRefactoringAnalyzing ? (
                      <>
                        <span className="w-2.5 h-2.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        Analyzing...
                      </>
                    ) : (
                      'Submit Refactoring 🔮'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in zoom-in-95 duration-500 bg-[#111] border border-gray-800 rounded-[2rem] p-6 md:p-8">
            <div className="flex justify-between items-center mb-6">
              <button 
                onClick={() => setSelectedLog(null)} 
                className="text-[8px] md:text-[10px] font-black text-gray-500 uppercase tracking-widest"
              >
                ← Back to List
              </button>
              <div className="flex gap-2">
                {!selectedLog.refactored && selectedLog.score < SCORE_PERFECT_THRESHOLD && selectedLog.type !== 'raid' && (
                  <button
                    onClick={() => {
                      setEditedAnswer(selectedLog.details.userAnswer || '');
                      setIsEditing(true);
                    }}
                    className="px-3 py-1 bg-purple-900/30 hover:bg-purple-900/60 border border-purple-500/40 text-purple-300 font-bold text-[8px] md:text-[10px] rounded uppercase transition-colors"
                  >
                    🛠️ Refactor Answer
                  </button>
                )}
                <button
                  onClick={() => {
                    setLogToDelete(selectedLog);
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
        )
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
                        setLogToDelete(log);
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

      {/* Sleek, High-Premium Burn Confirmation Modal */}
      {logToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-[#111] border border-red-500/30 rounded-[2rem] p-6 md:p-8 shadow-2xl relative animate-in zoom-in-95 duration-300">
            <div className="absolute inset-0 bg-gradient-to-b from-red-500/5 to-transparent pointer-events-none rounded-[2rem]"></div>
            
            <div className="text-center">
              <div className="text-5xl mb-4">🔥</div>
              <h3 className="text-lg md:text-xl font-black text-red-500 uppercase tracking-tighter mb-3">
                Подтверждение Сжигания
              </h3>
              <p className="text-xs md:text-sm text-gray-300 leading-relaxed mb-2">
                Вы собираетесь навсегда уничтожить запись:
              </p>
              <div className="bg-black/40 border border-gray-800 rounded-xl p-3 text-xs md:text-sm font-bold text-white font-mono mb-4 truncate">
                {logToDelete.title}
              </div>
              <p className="text-[10px] md:text-xs text-gray-500 leading-relaxed mb-6">
                Это действие безвозвратно удалит все ответы, вопросы и отзывы Оракула из базы знаний вашего нейроинтерфейса. Уровень техдолга снизится (если запись считалась устаревшей), но восстановить данные будет невозможно.
              </p>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setLogToDelete(null)}
                  className="px-5 py-2.5 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 text-white font-bold rounded-xl uppercase text-[10px] tracking-wider transition-all"
                >
                  Отмена
                </button>
                <button
                  onClick={() => {
                    burnArchiveEntry(logToDelete.id);
                    if (selectedLog?.id === logToDelete.id) {
                      setSelectedLog(null);
                    }
                    setLogToDelete(null);
                  }}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl uppercase text-[10px] tracking-wider transition-all shadow-[0_0_15px_rgba(220,38,38,0.3)]"
                >
                  Да, Сжечь! 🔥
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
