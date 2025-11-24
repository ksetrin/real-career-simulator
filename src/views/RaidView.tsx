import { useRef, useEffect } from 'react';
import type { GameState } from '../shared/hooks/useGameState';
import { useSpeechToText } from '../shared/hooks/useSpeechToText';
import { COMPANIES } from '../shared/constants';

export const RaidView = ({ gameState }: { gameState: GameState }) => {
  const { 
    raidState, 
    raidQuestions, 
    raidCurrentIdx, 
    raidUserAnswer, 
    setRaidUserAnswer, 
    submitRaidQuestion, 
    raidResult, 
    setRaidState,
    targetCompanyId
  } = gameState;

  const targetCompany = targetCompanyId ? COMPANIES.find(c => c.id === targetCompanyId) : null;

  const { isListening, isSupported, error: sttError, startListening, stopListening } = useSpeechToText((transcript) => {
    // State Appending: Preserves typed part and adds verbal part with a leading space if needed
    setRaidUserAnswer(prev => {
      const needsSpace = prev.length > 0 && !prev.endsWith(' ');
      return prev + (needsSpace ? ' ' : '') + transcript;
    });
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [raidUserAnswer]);

  if (raidState === 'inactive') return null;

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#0d0000] text-gray-200 font-sans p-4 md:p-6 overflow-x-hidden">
      <div className="w-full max-w-xl">
        <div className="flex justify-between items-center mb-6 md:mb-8">
          <span className="text-xl md:text-2xl font-black text-red-600 tracking-tighter uppercase italic">BOSS RAID</span>
          <span className="text-[8px] md:text-[10px] font-bold text-red-500 bg-red-900/20 px-3 py-1 rounded-full border border-red-900/50">
            {raidState === 'active' ? `Q ${raidCurrentIdx + 1} / 3` : 'JUDGEMENT'}
          </span>
        </div>

        {raidState === 'active' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-[#1a0505] border border-red-900/50 rounded-2xl p-6 md:p-8 shadow-[0_0_50px_rgba(220,38,38,0.1)] relative">
              <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest block mb-2">
                {raidQuestions[raidCurrentIdx]?.topic}
              </span>
              <h2 className="text-lg md:text-xl font-medium leading-relaxed mb-6 text-white">
                {raidQuestions[raidCurrentIdx]?.question}
              </h2>
              
              <div className="relative mb-6">
                <textarea
                  ref={textareaRef}
                  value={raidUserAnswer}
                  onChange={(e) => setRaidUserAnswer(e.target.value)}
                  placeholder="Ваш ответ техлиду..."
                  className="w-full h-40 md:h-48 bg-[#0a0000] border border-red-900/30 rounded-xl p-4 text-sm text-gray-300 focus:outline-none focus:border-red-600/50 transition-colors resize-none"
                />
                {isSupported && (
                  <button
                    onClick={isListening ? stopListening : startListening}
                    className={`absolute bottom-4 right-4 p-3 rounded-full transition-all duration-300 ${
                      isListening 
                        ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.6)] animate-pulse' 
                        : 'bg-gray-900 border border-red-900/20 text-red-900/50 hover:bg-red-900/10 hover:text-red-500'
                    }`}
                    title={isListening ? 'Stop Listening' : 'Voice Input'}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                  </button>
                )}
              </div>

              <button
                onClick={submitRaidQuestion}
                disabled={!raidUserAnswer.trim()}
                className="w-full py-4 bg-red-600 text-white font-black rounded-xl hover:bg-red-500 active:scale-95 transition-all uppercase tracking-widest text-xs md:text-sm disabled:opacity-50"
              >
                {raidCurrentIdx < 2 ? 'Next Question' : 'Submit Raid'}
              </button>
              
              {sttError && (
                <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-xl">
                  Voice Error: {sttError}
                </div>
              )}
            </div>
          </div>
        )}

        {raidState === 'evaluating' && (
          <div className="flex flex-col items-center justify-center py-20 md:py-24 animate-pulse text-center">
            <div className="text-5xl md:text-6xl mb-6">👁️</div>
            <p className="text-red-500 text-xs md:text-sm font-black uppercase tracking-[0.3em] px-4">The Oracle is judging your soul...</p>
          </div>
        )}

        {raidState === 'result' && raidResult && (
          <div className="animate-in zoom-in-95 duration-500">
            <div className={`p-8 md:p-12 rounded-[2rem] border-2 text-center ${raidResult.score >= 80 ? (targetCompany ? 'bg-amber-950/20 border-amber-500/50 shadow-[0_0_60px_rgba(245,158,11,0.1)]' : 'bg-emerald-950/20 border-emerald-500/50 shadow-[0_0_60px_rgba(16,185,129,0.1)]') : 'bg-red-950/20 border-red-500/50 shadow-[0_0_60px_rgba(239,68,68,0.1)]'}`}>
              <div className="text-6xl md:text-7xl mb-6">{raidResult.score >= 80 ? (targetCompany ? targetCompany.icon : '👑') : '💀'}</div>
              <h2 className={`text-3xl md:text-5xl font-black mb-2 uppercase tracking-tighter ${raidResult.score >= 80 ? (targetCompany ? 'text-amber-400' : 'text-emerald-400') : 'text-red-500'}`}>
                {raidResult.score >= 80 ? (targetCompany ? 'OFFER RECEIVED' : 'VICTORY') : 'DEFEAT'}
              </h2>
              <div className="text-2xl md:text-3xl font-mono mb-6 md:mb-8 opacity-60 italic">{raidResult.score}/100</div>
              <p className="text-gray-400 mb-8 md:mb-12 text-sm md:text-lg italic leading-relaxed">"{raidResult.feedback}"</p>
              <div className="grid grid-cols-2 gap-3 md:gap-4 mb-8">
                 <div className="p-3 md:p-4 bg-black/40 rounded-xl border border-white/5">
                   <span className="text-[8px] md:text-[10px] text-gray-500 uppercase block mb-1">Experience</span>
                   <span className="text-lg md:text-xl font-bold text-white">+{raidResult.score >= 80 ? 100 : 10}</span>
                 </div>
                 <div className="p-3 md:p-4 bg-black/40 rounded-xl border border-white/5">
                   <span className="text-[8px] md:text-[10px] text-gray-500 uppercase block mb-1">Crystals</span>
                   <span className="text-lg md:text-xl font-bold text-blue-400">+{raidResult.score >= 80 ? 5 : 0}</span>
                 </div>
              </div>
              <button 
                onClick={() => setRaidState('inactive')} 
                className="w-full py-4 bg-white text-black font-black rounded-xl hover:bg-gray-200 transition-all uppercase tracking-widest text-xs md:text-sm"
              >
                Return to Base
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
