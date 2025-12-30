import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { useCodeReview } from '../features/code-review/model/useCodeReview';

export const CodeReviewPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    currentPR,
    userReview,
    setUserReview,
    phase,
    result,
    error,
    nextPR,
    submit,
    reset,
    prCount,
    prIndex,
  } = useCodeReview();

  if (phase === 'evaluating') {
    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <ViewHeader title="Code Review Arena" onBack={() => setCurrentView('mainframe')} />
        <div className="flex flex-col items-center justify-center gap-4 mt-16">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Tech Lead is reviewing...</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && result) {
    const passed = result.score >= 70;
    const excellent = result.score >= 85;
    return (
      <div className="w-full max-w-xl px-1 md:px-0">
        <ViewHeader title="Code Review Arena" onBack={() => setCurrentView('mainframe')} />

        <div className={`p-6 rounded-2xl border-2 text-center mb-4 mt-4 ${excellent ? 'bg-emerald-50 border-emerald-300' : passed ? 'bg-blue-50 border-blue-300' : 'bg-rose-50 border-rose-300'}`}>
          <div className="text-5xl mb-3">{excellent ? '🔍' : passed ? '✅' : '📋'}</div>
          <div className="text-4xl font-black text-slate-800 mb-1">{result.score}/100</div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
            {excellent ? '+10 💎 · code_reviewer skill unlocked' : passed ? '+10 💎' : 'Keep practising'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-4 shadow-sm">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Tech Lead Feedback</h3>
          <p className="text-sm text-slate-700 leading-relaxed">{result.feedback}</p>
        </div>

        {result.foundIssues.length > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 mb-4 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-widest text-emerald-700 mb-2">Issues Found</h3>
            <ul className="space-y-1">
              {result.foundIssues.map((issue, i) => (
                <li key={i} className="text-xs text-emerald-700 flex gap-2">
                  <span className="font-bold">✓</span>
                  <span>{issue}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.missedIssues.length > 0 && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 mb-4 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-widest text-rose-700 mb-2">Issues Missed</h3>
            <ul className="space-y-1">
              {result.missedIssues.map((issue, i) => (
                <li key={i} className="text-xs text-rose-700 flex gap-2">
                  <span className="font-bold">✗</span>
                  <span>{issue}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-3 mb-4">
          <button
            onClick={reset}
            className="flex-1 py-3 bg-white border-2 border-slate-200 hover:border-indigo-300 text-slate-700 font-bold text-xs uppercase tracking-widest rounded-xl cursor-pointer transition-all"
          >
            Review Again
          </button>
          <button
            onClick={nextPR}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl cursor-pointer transition-all shadow-sm"
          >
            Next PR →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <ViewHeader title="Code Review Arena" onBack={() => setCurrentView('mainframe')} />

      <div className="mt-4 space-y-4 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">
            PR {prIndex + 1} of {prCount} · Find all the bugs and issues
          </p>
          <button
            onClick={nextPR}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            Next PR →
          </button>
        </div>

        {/* PR Code */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-slate-700">{currentPR.title}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-2 py-0.5 rounded">{currentPR.language}</span>
          </div>
          <pre className="p-5 text-xs text-slate-800 font-mono overflow-x-auto whitespace-pre leading-relaxed bg-slate-50">
            {currentPR.code}
          </pre>
        </div>

        {/* Review Input */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Your Review Comments</h3>
          <textarea
            value={userReview}
            onChange={e => setUserReview(e.target.value)}
            placeholder="Describe issues you found: bugs, security vulnerabilities, performance problems, code smells, missing error handling..."
            className="w-full h-36 bg-white border border-slate-300 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all resize-none"
          />
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">{error}</div>
        )}

        <button
          onClick={submit}
          disabled={!userReview.trim()}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl transition-all uppercase tracking-widest text-sm cursor-pointer shadow-sm disabled:opacity-40"
        >
          Submit Review →
        </button>
      </div>
    </div>
  );
};
