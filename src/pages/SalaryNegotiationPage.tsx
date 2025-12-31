import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { useSalaryNegotiation } from '../features/salary-negotiation/model/useSalaryNegotiation';

export const SalaryNegotiationPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    phase,
    initialOffer,
    currentOffer,
    finalOffer,
    round,
    history,
    userInput,
    isLoading,
    error,
    formatSalary,
    startNegotiation,
    setUserInput,
    submitArgument,
    acceptOffer,
    resetNegotiation,
    maxRounds,
  } = useSalaryNegotiation();

  if (phase === 'intro') {
    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <ViewHeader title="Salary Negotiation" onBack={() => setCurrentView('mock-interview')} />
        <div className="w-full space-y-4">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm text-center">
            <div className="text-5xl mb-4">💰</div>
            <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-2">
              Salary Negotiation Simulator
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              You've passed the technical round. Now it's time to negotiate your salary.
              Use BATNA strategies, competing offers, and unique skills arguments to maximize your offer.
            </p>
            <div className="grid grid-cols-3 gap-3 mb-6 text-center">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="text-lg mb-1">🎯</div>
                <div className="text-[9px] font-black text-slate-500 uppercase tracking-wider">3 Rounds</div>
                <div className="text-[9px] text-slate-400">Max negotiation</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="text-lg mb-1">📈</div>
                <div className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Up to +35%</div>
                <div className="text-[9px] text-slate-400">Offer increase</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="text-lg mb-1">💎</div>
                <div className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Up to 50</div>
                <div className="text-[9px] text-slate-400">Crystal bonus</div>
              </div>
            </div>
            <button
              onClick={startNegotiation}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest rounded-2xl transition-all cursor-pointer shadow-sm"
            >
              Start Negotiation →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const increase = finalOffer - initialOffer;
    const increasePercent = Math.round((increase / initialOffer) * 100);
    const crystalBonus = Math.min(50, Math.floor(increase / 10_000));
    return (
      <div className="w-full max-w-xl px-1 md:px-0">
        <ViewHeader title="Negotiation Result" onBack={() => setCurrentView('mock-interview')} />
        <div className={`p-6 rounded-2xl border-2 text-center mb-6 ${increase > 0 ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-5xl mb-3">{increase > 0 ? '🎉' : '🤝'}</div>
          <h2 className={`text-xl font-black uppercase tracking-tight mb-2 ${increase > 0 ? 'text-emerald-700' : 'text-slate-700'}`}>
            {increase > 0 ? 'Great Negotiation!' : 'Offer Accepted'}
          </h2>
          <div className="flex justify-center gap-6 mt-4">
            <div className="text-center">
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Initial Offer</div>
              <div className="text-base font-black text-slate-500 font-mono">{formatSalary(initialOffer)}</div>
            </div>
            <div className="text-center flex items-center">
              <span className="text-slate-300 text-xl">→</span>
            </div>
            <div className="text-center">
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Final Offer</div>
              <div className="text-base font-black text-emerald-700 font-mono">{formatSalary(finalOffer)}</div>
            </div>
          </div>
          {increase > 0 && (
            <div className="mt-4 flex justify-center gap-4">
              <span className="bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-black">
                +{increasePercent}% raise
              </span>
              {crystalBonus > 0 && (
                <span className="bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full text-xs font-black">
                  +{crystalBonus} 💎 bonus
                </span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2 mb-6">
          {history.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'player' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-xs leading-relaxed ${
                msg.role === 'hr'
                  ? 'bg-slate-100 text-slate-700 rounded-tl-none'
                  : 'bg-indigo-600 text-white rounded-tr-none'
              }`}>
                {msg.role === 'hr' && <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">HR</span>}
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={resetNegotiation}
          className="w-full py-3 bg-slate-900 text-white font-bold uppercase tracking-widest text-xs rounded-xl cursor-pointer"
        >
          Try Again
        </button>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="w-full mt-2 py-3 bg-white border border-slate-200 text-slate-700 font-bold uppercase tracking-widest text-xs rounded-xl cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
      <ViewHeader title="Salary Negotiation" onBack={() => setCurrentView('mock-interview')} />

      {/* Current offer + round */}
      <div className="w-full bg-white border-2 border-indigo-200 rounded-2xl p-5 shadow-sm mb-4 text-center">
        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Offer</div>
        <div className="text-3xl font-black text-indigo-700 font-mono mb-1">{formatSalary(currentOffer)}</div>
        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
          Round {round} / {maxRounds}
        </div>
        <div className="flex justify-center gap-1 mt-2">
          {Array.from({ length: maxRounds }).map((_, i) => (
            <div key={i} className={`w-6 h-1 rounded-full ${i < round - 1 ? 'bg-indigo-400' : i === round - 1 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
          ))}
        </div>
      </div>

      {/* Chat history */}
      <div className="w-full space-y-2 mb-4 max-h-64 overflow-y-auto">
        {history.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'player' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-xs leading-relaxed ${
              msg.role === 'hr'
                ? 'bg-slate-100 text-slate-700 rounded-tl-none'
                : 'bg-indigo-600 text-white rounded-tr-none'
            }`}>
              {msg.role === 'hr' && <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">HR</span>}
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Input area */}
      <div className="w-full bg-white border-2 border-slate-200 rounded-2xl p-4 shadow-sm">
        <textarea
          value={userInput}
          onChange={e => setUserInput(e.target.value)}
          placeholder="State your argument... (BATNA, competing offer, unique skills)"
          disabled={isLoading}
          className="w-full h-28 bg-white border border-slate-300 rounded-xl p-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all resize-none mb-3"
        />
        <div className="flex gap-2">
          <button
            onClick={submitArgument}
            disabled={isLoading || !userInput.trim()}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs cursor-pointer shadow-sm disabled:opacity-40"
          >
            {isLoading ? 'HR is thinking...' : 'Submit Argument'}
          </button>
          <button
            onClick={acceptOffer}
            disabled={isLoading}
            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs cursor-pointer shadow-sm disabled:opacity-40"
          >
            Accept Offer
          </button>
        </div>
        {error && <div className="mt-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">{error}</div>}
      </div>
    </div>
  );
};
