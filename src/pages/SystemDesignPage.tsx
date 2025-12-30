import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { useSystemDesign } from '../features/system-design/model/useSystemDesign';

export const SystemDesignPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    components,
    placed,
    toggleComponent,
    rationale,
    setRationale,
    phase,
    result,
    architectureTokens,
    error,
    submit,
    reset,
  } = useSystemDesign();

  const canSubmit = placed.length >= 3 && rationale.length >= 50;

  if (phase === 'evaluating') {
    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <ViewHeader title="System Design Canvas" onBack={() => setCurrentView('mainframe')} />
        <div className="flex flex-col items-center justify-center gap-4 mt-16">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Architect is evaluating...</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) {
    const passed = result.score >= 70;
    const excellent = result.score >= 85;
    return (
      <div className="w-full max-w-xl px-1 md:px-0">
        <ViewHeader title="System Design Canvas" onBack={() => setCurrentView('mainframe')} />
        <div className={`p-6 rounded-2xl border-2 text-center mb-6 mt-4 ${excellent ? 'bg-emerald-50 border-emerald-300' : passed ? 'bg-blue-50 border-blue-300' : 'bg-rose-50 border-rose-300'}`}>
          <div className="text-5xl mb-3">{excellent ? '🏗️' : passed ? '✅' : '📋'}</div>
          <div className="text-4xl font-black text-slate-800 mb-1">{result.score}/100</div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">
            {excellent ? `+30 💎 · +20 Architecture Tokens` : passed ? `+15 💎 · +10 Architecture Tokens` : 'Keep practising'}
          </p>
          <p className="text-[10px] text-slate-500 mt-1">
            Total Architecture Tokens: <strong>{architectureTokens}</strong>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-sm">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3">Architect Feedback</h3>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{result.feedback}</p>
        </div>

        <button
          onClick={reset}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-xs rounded-xl cursor-pointer transition-all shadow-sm"
        >
          Design Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <ViewHeader title="System Design Canvas" onBack={() => setCurrentView('mainframe')} />

      <div className="mt-4 space-y-5 animate-in slide-in-from-bottom-4 duration-500">
        <p className="text-xs text-slate-500 text-center">
          Select at least 3 components · Write rationale (50+ chars) · Evaluate
        </p>

        {/* Component Palette */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3">Component Palette</h3>
          <div className="grid grid-cols-2 gap-2">
            {components.map(comp => {
              const isPlaced = placed.includes(comp);
              return (
                <button
                  key={comp}
                  onClick={() => toggleComponent(comp)}
                  className={`p-3 rounded-xl border-2 text-left text-xs font-bold transition-all cursor-pointer ${
                    isPlaced
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-200'
                  }`}
                >
                  {isPlaced ? '✓ ' : ''}{comp}
                </button>
              );
            })}
          </div>
        </div>

        {/* Canvas */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-3">
            Your Canvas {placed.length > 0 && <span className="text-indigo-600">({placed.length} components)</span>}
          </h3>
          {placed.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No components placed yet. Click to add from palette above.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {placed.map(comp => (
                <span
                  key={comp}
                  className="bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-lg text-xs font-bold"
                >
                  {comp}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Rationale */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">
            Rationale
            <span className="ml-2 text-slate-400 font-normal normal-case">({rationale.length}/50+ chars)</span>
          </h3>
          <textarea
            value={rationale}
            onChange={e => setRationale(e.target.value)}
            placeholder="Explain your choices: CAP theorem tradeoffs, bottlenecks, SPOF concerns, scalability approach..."
            className="w-full h-32 bg-white border border-slate-300 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all resize-none"
          />
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">{error}</div>
        )}

        <button
          onClick={submit}
          disabled={!canSubmit}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl transition-all uppercase tracking-widest text-sm cursor-pointer shadow-sm disabled:opacity-40"
        >
          Evaluate Design →
        </button>
      </div>
    </div>
  );
};
