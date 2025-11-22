import { GameState } from '../shared/hooks/useGameState';
import { ViewHeader } from '../widgets/ViewHeader';

export const ArenaView = ({ gameState }: { gameState: GameState }) => {
  const { 
    raidTickets, 
    energy, 
    currentQuestion, 
    userAnswer, 
    setUserAnswer, 
    isAnalyzing, 
    evaluation, 
    error, 
    handleEvaluate, 
    handleClaim, 
    startRaid, 
    setCurrentView,
    expInfo
  } = gameState;

  return (
    <div className="w-full max-w-xl flex flex-col items-center">
      <ViewHeader title="The Arena" onBack={() => setCurrentView('dashboard')} />
      
      {raidTickets > 0 && (
        <button 
          onClick={startRaid} 
          className="w-full mb-8 py-4 bg-gradient-to-r from-red-900 to-red-600 text-white font-black rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 border border-red-500/30"
        >
          ☠️ Start Boss Raid (Consumes 🎟️)
        </button>
      )}

      {energy > 0 ? (
        <div className="w-full relative animate-in slide-in-from-bottom-4 duration-500">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25"></div>
          <div className="relative bg-[#111] border border-gray-800 rounded-2xl p-8 shadow-2xl">
            <div className="mb-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="bg-blue-500/10 text-blue-400 px-2 py-1 border border-blue-500/20 rounded">
                {currentQuestion?.topic}
              </span>
              <span className="text-gray-600">Tier {currentQuestion?.minLevel}</span>
            </div>
            <h2 className="text-xl font-medium leading-relaxed mb-6 text-white">{currentQuestion?.question}</h2>
            
            {!evaluation ? (
              <div className="space-y-4">
                <textarea 
                  value={userAnswer} 
                  onChange={(e) => setUserAnswer(e.target.value)} 
                  placeholder="Ваш ответ..." 
                  disabled={isAnalyzing} 
                  className="w-full h-32 bg-[#050505] border border-gray-800 rounded-xl p-4 text-gray-300 focus:outline-none focus:border-blue-500/50 transition-colors resize-none" 
                />
                <button 
                  onClick={handleEvaluate} 
                  disabled={isAnalyzing || !userAnswer.trim()} 
                  className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all uppercase tracking-widest text-sm"
                >
                  {isAnalyzing ? "Oracle is analyzing..." : "Submit to Oracle"}
                </button>
              </div>
            ) : (
              <div className="mt-4 p-6 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-3xl font-black text-blue-400">{evaluation.score}%</div>
                  <div className="text-gray-400 text-sm italic leading-snug">{evaluation.feedback}</div>
                </div>
                
                {evaluation.score >= 90 && (
                  <div className="mb-4 p-2 bg-blue-400/10 border border-blue-400/30 rounded-lg text-[10px] font-bold text-blue-300 uppercase tracking-widest text-center animate-pulse">
                    💎 Legendary Answer! Logged to Archive.
                  </div>
                )}
                
                {expInfo && expInfo.multiplier > 1 && (
                  <div className="mb-4 text-[10px] text-gray-500 uppercase tracking-widest flex justify-between px-1">
                    <span>Base: {expInfo.baseExp}</span>
                    <span>Buffs: x{expInfo.multiplier.toFixed(1)}</span>
                    <span className="text-blue-400 font-bold">Total: +{expInfo.finalExp}</span>
                  </div>
                )}
                
                <button 
                  onClick={handleClaim} 
                  className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-all uppercase tracking-widest text-sm"
                >
                  Claim EXP & Next
                </button>
              </div>
            )}
            
            {error && (
              <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-bold rounded-xl">
                {error}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 px-8 bg-gray-900/20 border border-dashed border-gray-800 rounded-3xl">
          <div className="text-4xl mb-4">🪫</div>
          <h3 className="text-lg font-bold text-white mb-2">Out of Energy</h3>
          <p className="text-sm text-gray-500 mb-6">You need to rest or visit the tavern to continue training.</p>
          <button 
            onClick={() => setCurrentView('tavern')} 
            className="px-6 py-3 bg-yellow-600 text-white font-bold rounded-xl uppercase text-xs tracking-widest"
          >
            Visit Tavern
          </button>
        </div>
      )}
    </div>
  );
};
