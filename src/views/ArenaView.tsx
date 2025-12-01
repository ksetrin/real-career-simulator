import { useRef, useEffect } from 'react';
import type { GameState } from '../shared/hooks/useGameState';
import { ViewHeader } from '../widgets/ViewHeader';
import { useSpeechToText } from '../shared/hooks/useSpeechToText';
import { TECH_DEBT_THRESHOLD, SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD } from '../shared/constants/economy';

export const ArenaView = ({ gameState }: { gameState: GameState }) => {
  const { 
    raidTickets, 
    currentFocus, 
    currentQuestion, 
    userAnswer, 
    setUserAnswer, 
    isAnalyzing, 
    evaluation, 
    error: oracleError, 
    handleEvaluate, 
    handleClaim, 
    startRaid, 
    setCurrentView,
    expInfo,
    techDebt,
    clearedQuestions
  } = gameState;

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
          className="w-full mb-6 md:mb-8 py-4 bg-gradient-to-r from-red-900 to-red-600 text-white font-black rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-[0.2em] text-[10px] md:text-xs flex items-center justify-center gap-3 border border-red-500/30"
        >
          ☠️ Start Boss Raid (Consumes 🎟️)
        </button>
      )}

      {currentFocus > 0 ? (
        <div className="w-full relative animate-in slide-in-from-bottom-4 duration-500">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25"></div>
          <div className="relative bg-[#111] border border-gray-800 rounded-2xl p-6 md:p-8 shadow-2xl">
            <div className="mb-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="bg-blue-500/10 text-blue-400 px-2 py-1 border border-blue-500/20 rounded truncate max-w-[120px]">
                {currentQuestion?.topic}
              </span>
              <div className="flex items-center gap-2">
                {currentQuestion && clearedQuestions.includes(currentQuestion.id.toString()) ? (
                  <span className="text-emerald-500/80 text-[8px] border border-emerald-500/20 bg-emerald-500/5 px-2 py-0.5 rounded-full whitespace-nowrap">
                    ✓ Cleared (+5 💎)
                  </span>
                ) : (
                  <span className="text-cyan-400 text-[8px] border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 rounded-full whitespace-nowrap animate-pulse">
                    ✨ First-Clear (+50 💎)
                  </span>
                )}
                <span className="text-gray-600 whitespace-nowrap">Tier {currentQuestion?.minLevel}</span>
              </div>
            </div>
            <h2 className="text-lg md:text-xl font-medium leading-relaxed mb-6 text-white">{currentQuestion?.question}</h2>
            
            {!evaluation ? (
              <div className="space-y-4 relative">
                <div className="relative">
                  <textarea 
                    ref={textareaRef}
                    value={userAnswer} 
                    onChange={(e) => setUserAnswer(e.target.value)} 
                    placeholder="Ваш ответ..." 
                    disabled={isAnalyzing} 
                    className="w-full h-32 md:h-40 bg-[#050505] border border-gray-800 rounded-xl p-4 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50 transition-colors resize-none" 
                  />
                  {isSupported && (
                    <button
                      onClick={isListening ? stopListening : startListening}
                      className={`absolute bottom-4 right-4 p-3 rounded-full transition-all duration-300 ${
                        isListening 
                          ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.6)] animate-pulse' 
                          : 'bg-gray-800 text-gray-500 hover:bg-gray-700 hover:text-gray-300'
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
                  className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all uppercase tracking-widest text-xs md:text-sm"
                >
                  {isAnalyzing ? "Oracle is analyzing..." : "Submit to Oracle"}
                </button>
                
                {(sttError || oracleError) && (
                  <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-xl animate-in fade-in">
                    {sttError ? `STT Error: ${sttError}` : oracleError}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 p-4 md:p-6 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-2xl md:text-3xl font-black text-blue-400">{evaluation.score}%</div>
                  <div className="text-gray-400 text-[10px] md:text-sm italic leading-snug">{evaluation.feedback}</div>
                </div>
                
                {techDebt >= TECH_DEBT_THRESHOLD ? (
                  <div className="mb-4 p-3 bg-red-950/20 border border-red-500/50 rounded-lg text-[9px] md:text-[10px] font-bold text-red-400 uppercase tracking-wider text-center leading-relaxed">
                    ⚠️ [SYSTEM LOCK ACTIVE]<br/>
                    Crystal earnings disabled due to critical Tech Debt ({techDebt}/{TECH_DEBT_THRESHOLD}). Refactor or Burn rotting answers in the Archive.
                  </div>
                ) : (
                  <>
                    {evaluation.score >= SCORE_PERFECT_THRESHOLD ? (
                      currentQuestion && clearedQuestions.includes(currentQuestion.id.toString()) ? (
                        <div className="mb-4 p-2 bg-emerald-400/10 border border-emerald-400/30 rounded-lg text-[8px] md:text-[10px] font-bold text-emerald-300 uppercase tracking-widest text-center animate-pulse">
                          💎 +5 Crystals Earned! (Perfect mastery)
                        </div>
                      ) : (
                        <div className="mb-4 p-2.5 bg-cyan-400/15 border border-cyan-400/35 rounded-lg text-[8px] md:text-[10px] font-bold text-cyan-300 uppercase tracking-widest text-center animate-bounce shadow-[0_0_15px_rgba(6,182,212,0.25)]">
                          ✨ +50 Crystals! First-Clear Seed Reward! ✨
                        </div>
                      )
                    ) : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? (
                      <div className="mb-4 p-2 bg-blue-400/10 border border-blue-400/30 rounded-lg text-[8px] md:text-[10px] font-bold text-blue-300 uppercase tracking-widest text-center animate-pulse">
                        💎 +2 Crystals Earned! (Acceptable mastery)
                      </div>
                    ) : (
                      <div className="mb-4 p-2 bg-yellow-400/10 border border-yellow-400/20 rounded-lg text-[8px] md:text-[10px] font-bold text-yellow-300 uppercase tracking-widest text-center">
                        ⚠️ +0 Crystals. Try harder for better rewards!
                      </div>
                    )}
                  </>
                )}
                
                {expInfo && expInfo.multiplier > 1 && (
                  <div className="mb-4 text-[8px] md:text-[10px] text-gray-500 uppercase tracking-widest flex justify-between px-1">
                    <span>Base: {expInfo.baseExp}</span>
                    <span>Buffs: x{expInfo.multiplier.toFixed(1)}</span>
                    <span className="text-blue-400 font-bold">Total: +{expInfo.finalExp}</span>
                  </div>
                )}
                
                <button 
                  onClick={handleClaim} 
                  className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-all uppercase tracking-widest text-xs md:text-sm"
                >
                  Claim EXP & Next
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-10 md:py-12 px-6 md:px-8 bg-gray-900/20 border border-dashed border-gray-800 rounded-3xl w-full">
          <div className="text-4xl mb-4">🪫</div>
          <h3 className="text-lg font-bold text-white mb-2">Out of Focus Capacity</h3>
          <p className="text-sm text-gray-500 mb-6">Your mind is exhausted (0/40 Focus). Rest or visit the tavern to recover.</p>
          <button 
            onClick={() => setCurrentView('tavern')} 
            className="px-6 py-3 bg-yellow-600 text-white font-bold rounded-xl uppercase text-[10px] tracking-widest"
          >
            Visit Tavern
          </button>
        </div>
      )}
    </div>
  );
};
