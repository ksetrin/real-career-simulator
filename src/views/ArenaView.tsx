import { useRef, useEffect } from 'react';
import { ViewHeader } from '../widgets/ViewHeader';
import { useSpeechToText } from '../shared/hooks/useSpeechToText';
import { TECH_DEBT_THRESHOLD, SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD } from '../shared/constants/economy';
import { 
  useGameStore, 
  selectCurrentFocus, 
  selectCurrentQuestion, 
  selectExpInfo, 
  selectTechDebt 
} from '../shared/store/useGameStore';

export const ArenaView = () => {
  // Subscribe to Zustand state and selectors
  const raidTickets = useGameStore(state => state.raidTickets);
  const currentFocus = useGameStore(selectCurrentFocus);
  const currentQuestion = useGameStore(selectCurrentQuestion);
  const userAnswer = useGameStore(state => state.userAnswer);
  const isAnalyzing = useGameStore(state => state.isAnalyzing);
  const evaluation = useGameStore(state => state.evaluation);
  const oracleError = useGameStore(state => state.error);
  const inventory = useGameStore(state => state.inventory);
  const offers = useGameStore(state => state.offers);
  const currentIdx = useGameStore(state => state.currentIdx);
  const level = useGameStore(state => state.level);
  const techDebt = useGameStore(selectTechDebt);
  const clearedQuestions = useGameStore(state => state.clearedQuestions);

  const expInfo = selectExpInfo({ evaluation, inventory, offers, currentIdx, level } as any);

  // Store Actions
  const setUserAnswer = useGameStore(state => state.actions.setUserAnswer);
  const handleEvaluate = useGameStore(state => state.actions.handleEvaluate);
  const handleClaim = useGameStore(state => state.actions.handleClaim);
  const startRaid = useGameStore(state => state.actions.startRaid);
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);

  const { isListening, isSupported, error: sttError, startListening, stopListening } = useSpeechToText((transcript) => {
    // State Appending: Preserves typed part and adds verbal part with a leading space if needed
    setUserAnswer(prev => {
      const needsSpace = prev.length > 0 && !prev.endsWith(' ');
      return prev + (needsSpace ? ' ' : '') + transcript;
    });
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [userAnswer]);

  return (
    <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
      <ViewHeader title="The Arena" onBack={() => setCurrentView('dashboard')} />
      
      {raidTickets > 0 && (
        <button 
          onClick={startRaid} 
          className="w-full mb-6 md:mb-8 py-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl shadow-sm transition-colors uppercase tracking-[0.2em] text-[10px] md:text-xs flex items-center justify-center gap-3 border border-rose-250/20 cursor-pointer"
        >
          ☠️ Start Boss Raid (Consumes 🎟️)
        </button>
      )}

      {currentFocus > 0 ? (
        <div className="w-full relative animate-in slide-in-from-bottom-4 duration-500">
          <div className="relative bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-md">
            <div className="mb-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="bg-blue-50 text-blue-700 px-2.5 py-1 border border-blue-200/60 rounded truncate max-w-[120px]">
                {currentQuestion?.topic}
              </span>
              <div className="flex items-center gap-2">
                {currentQuestion && clearedQuestions.includes(currentQuestion.id.toString()) ? (
                  <span className="text-emerald-700 text-[8px] border border-emerald-250 bg-emerald-50 px-2 py-0.5 rounded-full whitespace-nowrap">
                    ✓ Cleared (+5 💎)
                  </span>
                ) : (
                  <span className="text-cyan-700 text-[8px] border border-cyan-250 bg-cyan-50 px-2 py-0.5 rounded-full whitespace-nowrap animate-pulse">
                    ✨ First-Clear (+50 💎)
                  </span>
                )}
                <span className="text-slate-400 whitespace-nowrap font-bold">Tier {currentQuestion?.minLevel}</span>
              </div>
            </div>
            <h2 className="text-lg md:text-xl font-bold leading-relaxed mb-6 text-slate-800">{currentQuestion?.question}</h2>
            
            {!evaluation ? (
              <div className="space-y-4 relative">
                <div className="relative">
                  <textarea 
                    ref={textareaRef}
                    value={userAnswer} 
                    onChange={(e) => setUserAnswer(e.target.value)} 
                    placeholder="Ваш ответ..." 
                    disabled={isAnalyzing} 
                    className="w-full h-32 md:h-40 bg-white border border-slate-300 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all resize-none" 
                  />
                  {isSupported && (
                    <button
                      onClick={isListening ? stopListening : startListening}
                      className={`absolute bottom-4 right-4 p-3 rounded-full transition-all duration-350 cursor-pointer ${
                        isListening 
                          ? 'bg-blue-600 text-white shadow-sm animate-pulse' 
                          : 'bg-slate-105 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
                      }`}
                      title={isListening ? 'Stop Listening' : 'Voice Input'}
                    >
                      {isListening ? (
                        <span className="flex items-center justify-center">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                        </span>
                      ) : (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                      )}
                    </button>
                  )}
                </div>
                
                <button 
                  onClick={handleEvaluate} 
                  disabled={isAnalyzing || !userAnswer.trim()} 
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm disabled:opacity-40 disabled:bg-slate-200"
                >
                  {isAnalyzing ? "Oracle is analyzing..." : "Submit to Oracle"}
                </button>
                
                {(sttError || oracleError) && (
                  <div className="mt-4 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl animate-in fade-in">
                    {sttError ? `STT Error: ${sttError}` : oracleError}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 p-4 md:p-6 bg-slate-55 border border-slate-200 rounded-xl">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-2xl md:text-3xl font-black text-blue-600">{evaluation.score}%</div>
                  <div className="text-slate-600 text-[10px] md:text-sm italic leading-snug">{evaluation.feedback}</div>
                </div>
                
                {techDebt >= TECH_DEBT_THRESHOLD ? (
                  <div className="mb-4 p-3.5 bg-rose-50 border border-rose-250 rounded-lg text-[9px] md:text-[10px] font-bold text-rose-700 uppercase tracking-wider text-center leading-relaxed">
                    ⚠️ [SYSTEM LOCK ACTIVE]<br/>
                    Crystal earnings disabled due to critical Tech Debt ({techDebt}/{TECH_DEBT_THRESHOLD}). Refactor or Burn rotting answers in the Archive.
                  </div>
                ) : (
                  <>
                    {evaluation.score >= SCORE_PERFECT_THRESHOLD ? (
                      currentQuestion && clearedQuestions.includes(currentQuestion.id.toString()) ? (
                        <div className="mb-4 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-[8px] md:text-[10px] font-bold text-emerald-700 uppercase tracking-widest text-center animate-pulse">
                          💎 +5 Crystals Earned! (Perfect mastery)
                        </div>
                      ) : (
                        <div className="mb-4 p-2.5 bg-cyan-50 border border-cyan-200 rounded-lg text-[8px] md:text-[10px] font-bold text-cyan-700 uppercase tracking-widest text-center animate-bounce shadow-sm">
                          ✨ +50 Crystals! First-Clear Seed Reward! ✨
                        </div>
                      )
                    ) : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? (
                      <div className="mb-4 p-2 bg-blue-50 border border-blue-200 rounded-lg text-[8px] md:text-[10px] font-bold text-blue-700 uppercase tracking-widest text-center animate-pulse">
                        💎 +2 Crystals Earned! (Acceptable mastery)
                      </div>
                    ) : (
                      <div className="mb-4 p-2 bg-slate-105 border border-slate-200 rounded-lg text-[8px] md:text-[10px] font-bold text-slate-600 uppercase tracking-widest text-center">
                        ⚠️ +0 Crystals. Try harder for better rewards!
                      </div>
                    )}
                  </>
                )}
                
                {expInfo && expInfo.multiplier > 1 && (
                  <div className="mb-4 text-[8px] md:text-[10px] text-slate-400 uppercase tracking-widest flex justify-between px-1 font-bold">
                    <span>Base: {expInfo.baseExp}</span>
                    <span>Buffs: x{expInfo.multiplier.toFixed(1)}</span>
                    <span className="text-blue-600 font-black">Total: +{expInfo.finalExp}</span>
                  </div>
                )}
                
                <button 
                  onClick={handleClaim} 
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm"
                >
                  Claim EXP & Next
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-10 md:py-12 px-6 md:px-8 bg-white border border-dashed border-slate-200 rounded-3xl w-full shadow-sm">
          <div className="text-4xl mb-4">🪫</div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Out of Focus Capacity</h3>
          <p className="text-sm text-slate-500 mb-6 font-medium">Your mind is exhausted (0/40 Focus). Rest or visit the tavern to recover.</p>
          <button 
            onClick={() => setCurrentView('tavern')} 
            className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl uppercase text-[10px] tracking-widest cursor-pointer transition-colors shadow-sm"
          >
            Visit Tavern
          </button>
        </div>
      )}
    </div>
  );
};
