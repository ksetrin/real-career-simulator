import ReactMarkdown from 'react-markdown';
import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { useDailyChallenge } from '../features/daily-challenge/model/useDailyChallenge';

export const DailyChallengePage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    question,
    isCompleted,
    streak,
    isBonus,
    crystalReward,
    isAnalyzing,
    evaluation,
    error,
    userAnswer,
    setUserAnswer,
    handleEvaluate,
    handleClaim,
  } = useDailyChallenge();

  if (isCompleted) {
    return (
      <div className="w-full max-w-xl mt-12 flex flex-col items-center text-center px-4">
        <div className="text-6xl mb-4">📅</div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Challenge Complete!</h2>
        {streak > 0 && (
          <p className="text-orange-500 font-bold text-lg mb-2">🔥 {streak} day streak!</p>
        )}
        <p className="text-slate-500 mb-8 text-sm">Come back tomorrow for a new question. No Focus was consumed.</p>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-8 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all shadow-sm cursor-pointer uppercase tracking-wider text-sm"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
      <ViewHeader title="Daily Challenge" onBack={() => setCurrentView('dashboard')} />

      {isBonus && (
        <div className="w-full mb-4 p-3 bg-amber-50 border border-amber-200 rounded-2xl text-center">
          <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest">
            ⚡ Bonus Window Active — Answer now for +{crystalReward}💎!
          </span>
        </div>
      )}

      <div className="w-full mb-4 flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">
        <span className="bg-violet-50 text-violet-700 border border-violet-200 px-2.5 py-1 rounded-lg">
          {question.category}
        </span>
        <span className="text-violet-600 font-black">No Focus Cost</span>
      </div>

      <div className="w-full relative animate-in slide-in-from-bottom-4 duration-500">
        <div className="relative bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-md">
          <h2 className="text-lg md:text-xl font-bold leading-relaxed mb-6 text-slate-800">
            {question.question}
          </h2>

          {!evaluation ? (
            <div className="space-y-4">
              <textarea
                value={userAnswer}
                onChange={e => setUserAnswer(e.target.value)}
                placeholder="Your answer..."
                disabled={isAnalyzing}
                className="w-full h-32 md:h-40 bg-white border border-slate-300 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100 transition-all resize-none"
              />

              <button
                onClick={handleEvaluate}
                disabled={isAnalyzing || !userAnswer.trim()}
                className="w-full py-4 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm disabled:opacity-40 disabled:bg-slate-200"
              >
                {isAnalyzing ? 'Oracle is analyzing...' : 'Submit to Oracle'}
              </button>

              {error && (
                <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl">
                  {error}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-4 p-4 md:p-6 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="flex items-center gap-4 mb-4">
                <div className={`text-2xl md:text-3xl font-black ${evaluation.score >= 90 ? 'text-emerald-600' : evaluation.score >= 75 ? 'text-blue-600' : 'text-rose-500'}`}>
                  {evaluation.score}%
                </div>
                <div className="text-slate-600 text-[10px] md:text-sm italic leading-snug">
                  {evaluation.feedback}
                </div>
              </div>

              <div className={`mb-4 p-2.5 rounded-lg text-[9px] font-bold uppercase tracking-widest text-center border ${
                isBonus
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : 'bg-violet-50 border-violet-200 text-violet-700'
              }`}>
                {isBonus ? `⚡ Bonus: +${crystalReward}💎 Earned!` : `+${crystalReward}💎 Earned!`}
              </div>

              {evaluation.mentorExplanation && (
                <div className="mb-4 bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-400" />
                  <h4 className="font-semibold text-indigo-900 text-sm uppercase tracking-wider mb-3">Tech Lead's Note</h4>
                  <div className="text-slate-700 leading-relaxed text-sm [&>p]:mb-2 [&>strong]:font-semibold [&>strong]:text-indigo-950 [&_code]:bg-indigo-100/50 [&_code]:text-indigo-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:text-[0.85em] [&_code]:font-mono">
                    <ReactMarkdown>{evaluation.mentorExplanation}</ReactMarkdown>
                  </div>
                </div>
              )}

              <button
                onClick={handleClaim}
                className="w-full py-4 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm"
              >
                Claim Reward & Finish
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
