import { useSpeechToText } from '../shared/hooks/useSpeechToText';
import { useState, useEffect } from 'react';
import { SCORE_PERFECT_THRESHOLD } from '../shared/constants/economy';
import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';

export const ArchiveView = () => {
  // Subscribe to Zustand state
  const archiveLogs = useGameStore(state => state.archiveLogs);
  const selectedLog = useGameStore(state => state.selectedLog);
  const refactorEvaluation = useGameStore(state => state.refactorEvaluation);
  const isRefactoringAnalyzing = useGameStore(state => state.isRefactoringAnalyzing);
  const refactorError = useGameStore(state => state.refactorError);

  // Store actions
  const setSelectedLog = useGameStore(state => state.actions.setSelectedLog);
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);
  const burnArchiveEntry = useGameStore(state => state.actions.burnArchiveEntry);
  const refactorEvaluate = useGameStore(state => state.actions.refactorEvaluate);
  const setRefactorEvaluation = useGameStore(state => state.actions.setRefactorEvaluation);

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
          <div className="animate-in fade-in zoom-in-95 duration-500 bg-white border border-indigo-200 rounded-[2rem] p-6 md:p-8 shadow-md">
            <div className="flex justify-between items-center mb-6">
              <span className="text-[10px] md:text-xs font-black text-indigo-650 uppercase tracking-widest">
                ⚙️ Refactoring Forge Terminal
              </span>
              <button 
                onClick={() => {
                  setIsEditing(false);
                  setRefactorEvaluation(null);
                }} 
                className="text-[8px] md:text-[10px] font-bold text-slate-450 uppercase tracking-widest cursor-pointer bg-transparent border-none"
              >
                Cancel Forge
              </button>
            </div>

            <div className="mb-6">
              <span className="text-[8px] md:text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-2">The Question</span>
              <p className="text-sm md:text-base text-slate-800 leading-relaxed font-mono bg-slate-55 p-4 rounded-xl border border-indigo-100/60 shadow-sm">
                {selectedLog.details.question}
              </p>
            </div>

            {refactorEvaluation ? (
              <div className="space-y-6">
                <div className={`p-5 rounded-2xl border text-center shadow-sm ${
                  refactorEvaluation.score >= SCORE_PERFECT_THRESHOLD 
                    ? 'bg-indigo-50 border-indigo-250 text-indigo-750' 
                    : 'bg-rose-50 border-rose-200 text-rose-750'
                }`}>
                  <div className="text-xl md:text-2xl font-black mb-2">
                    {refactorEvaluation.score >= SCORE_PERFECT_THRESHOLD ? '🔮 PERFECT REFACTOR!' : '⚠️ REFACTOR ROT DETECTED'}
                  </div>
                  <div className="text-2xl font-black mb-1 font-mono">
                    Score: {refactorEvaluation.score}%
                  </div>
                  <div className="text-xs uppercase tracking-wider font-bold">
                    {refactorEvaluation.score >= SCORE_PERFECT_THRESHOLD 
                      ? '💎 +10 Crystals earned! Tech Debt resolved.' 
                      : `Requires >=${SCORE_PERFECT_THRESHOLD}% to resolve Tech Debt.`
                    }
                  </div>
                </div>

                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[8px] md:text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-2">Oracle Feedback</span>
                  <p className="text-xs md:text-sm text-slate-700 leading-relaxed font-mono">{refactorEvaluation.feedback}</p>
                </div>

                <div className="flex gap-3 justify-end">
                  {refactorEvaluation.score >= SCORE_PERFECT_THRESHOLD ? (
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setRefactorEvaluation(null);
                        setSelectedLog(selectedLog ? { ...selectedLog, refactored: true, score: refactorEvaluation.score } : null);
                      }}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl uppercase text-xs tracking-wider cursor-pointer"
                    >
                      Close Forge
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setRefactorEvaluation(null);
                        }}
                        className="px-6 py-3 bg-slate-105 border border-slate-250 hover:bg-slate-200 text-slate-700 font-bold rounded-xl uppercase text-xs tracking-wider cursor-pointer"
                      >
                        Try Again
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setRefactorEvaluation(null);
                        }}
                        className="px-6 py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl uppercase text-xs tracking-wider cursor-pointer"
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
                    <span className="text-[8px] md:text-[10px] font-bold text-indigo-600 uppercase tracking-widest">
                      Your Refactored Code/Answer
                    </span>
                    <span className="text-[8px] font-bold text-slate-450 uppercase">
                      Min score required: {SCORE_PERFECT_THRESHOLD}%
                    </span>
                  </div>
                  
                  <textarea
                    value={editedAnswer}
                    onChange={(e) => setEditedAnswer(e.target.value)}
                    disabled={isRefactoringAnalyzing}
                    placeholder="Refactor your technical explanation here..."
                    className="w-full h-32 bg-white border border-slate-300 rounded-xl p-4 text-xs md:text-sm font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 leading-relaxed resize-none shadow-sm"
                  />

                  {sttError && (
                    <div className="text-[9px] text-rose-600 mt-1 uppercase font-black font-mono">
                      🎙️ Voice Error: {sttError}
                    </div>
                  )}

                  <div className="flex justify-between items-center mt-3">
                    <div className="flex gap-2">
                      {isSupported && (
                        <button
                          type="button"
                          onClick={isListening ? stopListening : startListening}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all border text-[9px] md:text-[10px] font-bold uppercase cursor-pointer ${
                            isListening 
                              ? 'bg-rose-50 border-rose-350 text-rose-605 animate-pulse' 
                              : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-850'
                          }`}
                        >
                          <span>{isListening ? '🔴 Rec...' : '🎙️ Voice Input'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {refactorError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-mono">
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
                    className="px-4 py-2 border border-slate-300 text-slate-500 hover:bg-slate-50 font-bold rounded-lg uppercase text-[10px] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => refactorEvaluate(selectedLog.id, editedAnswer)}
                    disabled={isRefactoringAnalyzing || !editedAnswer.trim()}
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white disabled:text-slate-450 font-bold rounded-lg uppercase text-[10px] tracking-wider flex items-center gap-2 cursor-pointer shadow-sm"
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
          <div className="animate-in fade-in zoom-in-95 duration-500 bg-white border border-slate-200 rounded-[2rem] p-6 md:p-8 shadow-md">
            <div className="flex justify-between items-center mb-6">
              <button 
                onClick={() => setSelectedLog(null)} 
                className="text-[8px] md:text-[10px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest cursor-pointer bg-transparent border-none"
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
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold text-[8px] md:text-[10px] rounded uppercase transition-colors cursor-pointer"
                  >
                    🛠️ Refactor Answer
                  </button>
                )}
                <button
                  onClick={() => {
                    setLogToDelete(selectedLog);
                  }}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-705 font-bold text-[8px] md:text-[10px] rounded uppercase transition-colors cursor-pointer"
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
                <h3 className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tighter truncate">
                  {selectedLog.title}
                </h3>
                <div className="flex gap-2 items-center mt-1">
                  <span className="text-[8px] md:text-[10px] text-slate-400 uppercase font-mono font-bold">
                    {new Date(selectedLog.date).toLocaleString()}
                  </span>
                  {selectedLog.refactored && (
                    <span className="text-[7px] md:text-[8px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-1 rounded uppercase font-black">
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
                    <span className="text-[8px] md:text-[10px] font-bold text-blue-600 uppercase tracking-widest block mb-2">The Question</span>
                    <p className="text-sm md:text-base text-slate-800 leading-relaxed font-sans font-medium">{selectedLog.details.question}</p>
                  </div>
                  <div>
                    <span className="text-[8px] md:text-[10px] font-bold text-emerald-600 uppercase tracking-widest block mb-2">Your Answer</span>
                    <p className="text-xs md:text-sm text-slate-700 italic bg-slate-55 p-4 rounded-xl border border-slate-200 leading-relaxed">
                      {selectedLog.details.userAnswer}
                    </p>
                  </div>
                  <div>
                    <span className="text-[8px] md:text-[10px] font-bold text-amber-600 uppercase tracking-widest block mb-2">Oracle Feedback</span>
                    <p className="text-xs md:text-sm text-slate-650 leading-relaxed">{selectedLog.details.feedback}</p>
                  </div>
                </>
              ) : (
                <>
                  {selectedLog.details.questions?.map((q, i) => (
                    <div key={i} className="border-l-2 border-rose-200 pl-4 md:pl-6 mb-6">
                      <span className="text-[8px] md:text-[10px] font-bold text-rose-600 uppercase tracking-widest block mb-1">Raid Q{i+1}</span>
                      <p className="text-slate-800 font-bold text-xs md:text-sm mb-2">{q.question}</p>
                      <p className="text-slate-500 text-[10px] md:text-xs italic leading-relaxed">{selectedLog.details.answers?.[i]}</p>
                    </div>
                  ))}
                  <div className="mt-6 md:mt-8 p-4 md:p-6 bg-rose-50 border border-rose-200 rounded-2xl shadow-sm">
                    <span className="text-[8px] md:text-[10px] font-bold text-rose-700 uppercase tracking-widest block mb-2">
                      Final Verdict ({selectedLog.score}%)
                    </span>
                    <p className="text-xs md:text-sm text-slate-650 italic leading-relaxed">{selectedLog.details.feedback}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        )
      ) : (
        <div className="grid gap-3 animate-in slide-in-from-left-4 duration-500">
          {archiveLogs.length === 0 ? (
            <div className="text-center py-20 md:py-24 text-slate-350 font-black uppercase tracking-[0.3em] opacity-40">
              The Archive is Empty
            </div>
          ) : (
            archiveLogs.map(log => {
              const rotting = isRotting(log);
              return (
                <div 
                  key={log.id} 
                  className={`w-full p-5 md:p-6 bg-white border rounded-2xl flex items-center justify-between hover:border-slate-300 transition-all shadow-sm ${rotting ? 'border-rose-300 bg-rose-50/15' : 'border-slate-200'}`}
                >
                  <div 
                    onClick={() => setSelectedLog(log)}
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
                      onClick={(e) => {
                        e.stopPropagation();
                        setLogToDelete(log);
                      }}
                      className="px-2 py-1 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-705 text-[8px] font-bold rounded uppercase transition-all cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-white border border-rose-200 rounded-[2rem] p-6 md:p-8 shadow-2xl relative animate-in zoom-in-95 duration-300">
            <div className="absolute inset-0 bg-gradient-to-b from-rose-50/10 to-transparent pointer-events-none rounded-[2rem]"></div>
            
            <div className="text-center">
              <div className="text-5xl mb-4">🔥</div>
              <h3 className="text-lg md:text-xl font-black text-rose-605 uppercase tracking-tighter mb-3">
                Подтверждение Сжигания
              </h3>
              <p className="text-xs md:text-sm text-slate-700 leading-relaxed mb-2">
                Вы собираетесь навсегда уничтожить запись:
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs md:text-sm font-bold text-slate-800 font-mono mb-4 truncate shadow-sm">
                {logToDelete.title}
              </div>
              <p className="text-[10px] md:text-xs text-slate-500 leading-relaxed mb-6 font-medium">
                Это действие безвозвратно удалит все ответы, вопросы и отзывы Оракула из базы знаний вашего нейроинтерфейса. Уровень техдолга снизится (если запись считалась устаревшей), но восстановить данные будет невозможно.
              </p>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setLogToDelete(null)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold rounded-xl uppercase text-[10px] tracking-wider transition-all cursor-pointer"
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
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl uppercase text-[10px] tracking-wider transition-all cursor-pointer shadow-sm"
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
