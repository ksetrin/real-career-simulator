import ReactMarkdown from 'react-markdown';
import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { useSolveProblem } from '../features/solve-problem/model/useSolveProblem';
import { FocusIndicator } from '../entities/economy/ui/FocusIndicator';

export const ProblemsPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    problem,
    userCode,
    setUserCode,
    isAnalyzing,
    evaluation,
    error,
    currentFocus,
    handleEvaluate,
    handleClaim,
    nextProblem,
    totalProblems,
  } = useSolveProblem();

  return (
    <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
      <ViewHeader title="Live Code Arena" onBack={() => setCurrentView('dashboard')} />

      <div className="w-full mb-4 flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">
        <div className="flex items-center gap-2">
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg">
            {problem.category}
          </span>
          <span className="bg-slate-50 text-slate-500 border border-slate-200 px-2.5 py-1 rounded-lg">
            Tier {problem.minLevel}
          </span>
        </div>
        <span className="text-slate-400">{totalProblems} problems available</span>
      </div>

      {currentFocus === 0 ? (
        <FocusIndicator
          description="No Focus left. Rest or visit the tavern to recover."
          onVisitTavern={() => setCurrentView('tavern')}
        />
      ) : (
        <div className="w-full animate-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-md">
            <div className="mb-4">
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest block mb-1">
                💻 {problem.topic}
              </span>
              <h2 className="text-base md:text-lg font-bold leading-relaxed text-slate-800">
                {problem.question}
              </h2>
            </div>

            {!evaluation ? (
              <div className="space-y-4">
                <div className="relative">
                  <textarea
                    value={userCode}
                    onChange={e => setUserCode(e.target.value)}
                    placeholder="// Write your implementation here..."
                    disabled={isAnalyzing}
                    className="w-full h-48 md:h-56 bg-slate-950 text-emerald-400 border border-slate-700 rounded-xl p-4 text-sm font-mono placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-900/30 transition-all resize-none"
                    spellCheck={false}
                    autoCorrect="off"
                    autoCapitalize="off"
                  />
                  <span className="absolute top-3 right-3 text-[9px] font-bold text-slate-600 uppercase tracking-wider">
                    JS / TS
                  </span>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleEvaluate}
                    disabled={isAnalyzing || !userCode.trim()}
                    className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs cursor-pointer shadow-sm disabled:opacity-40 disabled:bg-slate-200"
                  >
                    {isAnalyzing ? 'Evaluating...' : 'Submit Code'}
                  </button>
                  <button
                    onClick={nextProblem}
                    disabled={isAnalyzing}
                    className="px-5 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all text-xs cursor-pointer border border-slate-300 disabled:opacity-40 uppercase tracking-wide"
                  >
                    Skip
                  </button>
                </div>

                {error && (
                  <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl">
                    {error}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-2 p-4 md:p-6 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`text-2xl md:text-3xl font-black ${evaluation.score >= 90 ? 'text-emerald-600' : evaluation.score >= 75 ? 'text-blue-600' : 'text-rose-500'}`}>
                    {evaluation.score}%
                  </div>
                  <div className="text-slate-600 text-[10px] md:text-sm italic leading-snug">
                    {evaluation.feedback}
                  </div>
                </div>

                <div className={`mb-4 p-2.5 rounded-lg text-[9px] font-bold uppercase tracking-widest text-center border ${
                  evaluation.score >= 90 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                  evaluation.score >= 75 ? 'bg-blue-50 border-blue-200 text-blue-700' :
                  'bg-slate-100 border-slate-200 text-slate-500'
                }`}>
                  {evaluation.score >= 90 ? `+15💎 Perfect implementation!` :
                   evaluation.score >= 75 ? `+5💎 Acceptable solution` :
                   'No crystals — improve your implementation'}
                </div>

                {evaluation.mentorExplanation && (
                  <div className="mb-4 bg-emerald-50/50 border border-emerald-100 rounded-xl p-5 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-400" />
                    <h4 className="font-semibold text-emerald-900 text-sm uppercase tracking-wider mb-3">Code Review</h4>
                    <div className="text-slate-700 leading-relaxed text-sm [&>p]:mb-2 [&_code]:bg-emerald-100/50 [&_code]:text-emerald-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:text-[0.85em] [&_code]:font-mono">
                      <ReactMarkdown>{evaluation.mentorExplanation}</ReactMarkdown>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleClaim}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm"
                >
                  Claim & Next Problem →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
