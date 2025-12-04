import { useRef, useEffect } from 'react';
import { useSpeechToText } from '../shared/hooks/useSpeechToText';
import { COMPANIES } from '../shared/constants';
import { useGameStore } from '../shared/store/useGameStore';

export const RaidView = () => {
  // Subscribe to Zustand state
  const raidState = useGameStore(state => state.raidState);
  const raidQuestions = useGameStore(state => state.raidQuestions);
  const raidCurrentIdx = useGameStore(state => state.raidCurrentIdx);
  const raidUserAnswer = useGameStore(state => state.raidUserAnswer);
  const raidResult = useGameStore(state => state.raidResult);
  const targetCompanyId = useGameStore(state => state.targetCompanyId);

  // Store actions
  const setRaidUserAnswer = useGameStore(state => state.actions.setRaidUserAnswer);
  const submitRaidQuestion = useGameStore(state => state.actions.submitRaidQuestion);
  const setRaidState = useGameStore(state => state.actions.setRaidState);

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
    <div className="min-h-screen w-full flex flex-col items-center bg-slate-50 text-slate-800 font-sans p-4 md:p-6 overflow-x-hidden">
      <div className="w-full max-w-xl">
        <div className="flex justify-between items-center mb-6 md:mb-8">
          <span className="text-xl md:text-2xl font-black text-rose-600 tracking-tighter uppercase italic">BOSS RAID</span>
          <span className="text-[8px] md:text-[10px] font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
            {raidState === 'active' ? `Q ${raidCurrentIdx + 1} / ${raidQuestions.length}` : 'JUDGEMENT'}
          </span>
        </div>

        {raidState === 'active' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white border border-rose-200 rounded-2xl p-6 md:p-8 shadow-md relative">
              <span className="text-[10px] font-bold text-rose-600 uppercase tracking-widest block mb-2">
                {raidQuestions[raidCurrentIdx]?.topic}
              </span>
              <h2 className="text-lg md:text-xl font-bold leading-relaxed mb-6 text-slate-800">
                {raidQuestions[raidCurrentIdx]?.question}
              </h2>
              
              <div className="relative mb-6">
                <textarea
                  ref={textareaRef}
                  value={raidUserAnswer}
                  onChange={(e) => setRaidUserAnswer(e.target.value)}
                  placeholder="Ваш ответ техлиду..."
                  className="w-full h-40 md:h-48 bg-white border border-rose-200 rounded-xl p-4 text-sm text-slate-800 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100 transition-all resize-none shadow-sm"
                />
                {isSupported && (
                  <button
                    onClick={isListening ? stopListening : startListening}
                    className={`absolute bottom-4 right-4 p-3 rounded-full transition-all duration-350 cursor-pointer ${
                      isListening 
                        ? 'bg-rose-600 text-white shadow-sm animate-pulse' 
                        : 'bg-rose-50 border border-rose-200 text-rose-400 hover:bg-rose-100 hover:text-rose-700'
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
                className="w-full py-4 bg-rose-600 text-white font-bold rounded-xl hover:bg-rose-700 active:scale-95 transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm disabled:opacity-50"
              >
                {raidCurrentIdx < raidQuestions.length - 1 ? 'Next Question' : 'Submit Raid'}
              </button>
              
              {sttError && (
                <div className="mt-4 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl animate-in fade-in">
                  Voice Error: {sttError}
                </div>
              )}
            </div>
          </div>
        )}

        {raidState === 'evaluating' && (
          <div className="flex flex-col items-center justify-center py-20 md:py-24 animate-pulse text-center">
            <div className="text-5xl md:text-6xl mb-6">👁️</div>
            <p className="text-rose-600 text-xs md:text-sm font-black uppercase tracking-[0.3em] px-4">The Oracle is judging your soul...</p>
          </div>
        )}

        {raidState === 'result' && raidResult && (
          <div className="animate-in zoom-in-95 duration-500">
            <div className={`p-8 md:p-12 rounded-[2rem] border-2 text-center ${raidResult.score >= 80 ? (targetCompany ? 'bg-amber-50 border-amber-300' : 'bg-emerald-50 border-emerald-300') : 'bg-rose-50 border-rose-300'}`}>
              <div className="text-6xl md:text-7xl mb-6">{raidResult.score >= 80 ? (targetCompany ? targetCompany.icon : '👑') : '💀'}</div>
              <h2 className={`text-3xl md:text-5xl font-black mb-2 uppercase tracking-tighter ${raidResult.score >= 80 ? (targetCompany ? 'text-amber-700' : 'text-emerald-705') : 'text-rose-750'}`}>
                {raidResult.score >= 80 ? (targetCompany ? 'OFFER RECEIVED' : 'VICTORY') : 'DEFEAT'}
              </h2>
              <div className="text-2xl md:text-3xl font-mono mb-6 md:mb-8 opacity-65 italic text-slate-500 font-bold">{raidResult.score}/100</div>
              <p className="text-slate-650 mb-8 md:mb-12 text-sm md:text-lg italic leading-relaxed">"{raidResult.feedback}"</p>
              <div className="grid grid-cols-2 gap-3 md:gap-4 mb-8">
                 <div className="p-3 md:p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                   <span className="text-[8px] md:text-[10px] text-slate-450 uppercase block mb-1 font-bold">Experience</span>
                   <span className="text-lg md:text-xl font-bold text-slate-800">+{raidResult.score >= 80 ? 100 : 10}</span>
                 </div>
                 <div className="p-3 md:p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                   <span className="text-[8px] md:text-[10px] text-slate-450 uppercase block mb-1 font-bold">Crystals</span>
                   <span className="text-lg md:text-xl font-bold text-blue-650">+{raidResult.score >= 80 ? 5 : 0}</span>
                 </div>
              </div>
              <button 
                onClick={() => setRaidState('inactive')} 
                className="w-full py-4 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm"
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
