import { useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { useSpacedRepetition } from '../features/spaced-repetition/model/useSpacedRepetition';
import { LONG_TERM_STREAK } from '../entities/archive/lib/sm2';

export const ReviewPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    sessionQueue,
    currentEntry,
    currentIdx,
    isAnalyzing,
    evaluation,
    error,
    userAnswer,
    setUserAnswer,
    sessionComplete,
    sessionStarted,
    startSession,
    handleEvaluate,
    handleClaim,
  } = useSpacedRepetition();

  useEffect(() => {
    if (!sessionStarted) startSession();
  }, [sessionStarted, startSession]);

  const progressPct = sessionQueue.length > 0
    ? Math.round((currentIdx / sessionQueue.length) * 100)
    : 0;

  const isLongTerm = (currentEntry?.reviewStreak ?? 0) >= LONG_TERM_STREAK - 1;

  if (sessionComplete) {
    return (
      <div className="w-full max-w-xl mt-12 flex flex-col items-center text-center px-4">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Review Complete!</h2>
        <p className="text-slate-500 mb-2">
          You reviewed <span className="font-bold text-indigo-600">{sessionQueue.length}</span> question{sessionQueue.length !== 1 ? 's' : ''}.
        </p>
        <p className="text-xs text-slate-400 mb-8">
          SM-2 intervals updated — next reviews scheduled automatically.
        </p>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-sm cursor-pointer uppercase tracking-wider text-sm"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!currentEntry || !sessionStarted) return null;

  const prevReviewDate = currentEntry.nextReviewDate
    ? new Date(currentEntry.nextReviewDate).toLocaleDateString()
    : null;

  return (
    <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
      <ViewHeader
        title="Review Session"
        onBack={() => setCurrentView('dashboard')}
      />

      {/* Progress bar */}
      <div className="w-full mb-6">
        <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
          <span>{currentIdx + 1} / {sessionQueue.length}</span>
          <span className="text-indigo-600">No Focus Cost</span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="w-full relative animate-in slide-in-from-bottom-4 duration-500">
        <div className="relative bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-md">
          {/* Header */}
          <div className="mb-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
            <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 border border-indigo-200/60 rounded truncate max-w-[160px]">
              {currentEntry.title}
            </span>
            <div className="flex items-center gap-2">
              {isLongTerm && (
                <span className="text-emerald-700 text-[8px] border border-emerald-200 bg-emerald-50 px-2 py-0.5 rounded-full">
                  🧬 Long-term
                </span>
              )}
              {currentEntry.reviewStreak !== undefined && (
                <span className="text-slate-400 text-[8px]">
                  Streak: {currentEntry.reviewStreak}
                </span>
              )}
            </div>
          </div>

          <h2 className="text-lg md:text-xl font-bold leading-relaxed mb-6 text-slate-800">
            {currentEntry.details.question}
          </h2>

          {/* Previous answer hint */}
          {currentEntry.details.userAnswer && !evaluation && (
            <details className="mb-4 group">
              <summary className="text-[10px] font-bold text-slate-400 uppercase tracking-widest cursor-pointer hover:text-slate-600 transition-colors select-none">
                Your previous answer ▾
              </summary>
              <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 leading-relaxed">
                {currentEntry.details.userAnswer}
              </div>
            </details>
          )}

          {!evaluation ? (
            <div className="space-y-4">
              <textarea
                value={userAnswer}
                onChange={e => setUserAnswer(e.target.value)}
                placeholder="Your answer..."
                disabled={isAnalyzing}
                className="w-full h-32 md:h-40 bg-white border border-slate-300 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all resize-none"
              />

              <button
                onClick={handleEvaluate}
                disabled={isAnalyzing || !userAnswer.trim()}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm disabled:opacity-40 disabled:bg-slate-200"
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

              {/* SM-2 feedback */}
              <div className="mb-4 p-2.5 rounded-lg text-[9px] font-bold uppercase tracking-widest text-center border">
                {evaluation.score >= 75 ? (
                  <span className="text-indigo-600 border-indigo-200 bg-indigo-50">
                    🧠 Interval extended — next review scheduled
                    {prevReviewDate && ` (was ${prevReviewDate})`}
                  </span>
                ) : (
                  <span className="text-rose-600">
                    📌 Needs work — review again tomorrow
                  </span>
                )}
              </div>

              {evaluation.mentorExplanation && (
                <div className="mb-4 bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-400" />
                  <div className="flex items-center gap-2 mb-3">
                    <h4 className="font-semibold text-indigo-900 text-sm uppercase tracking-wider">Tech Lead's Note</h4>
                  </div>
                  <div className="text-slate-700 leading-relaxed text-sm [&>p]:mb-2 [&>strong]:font-semibold [&>strong]:text-indigo-950 [&_code]:bg-indigo-100/50 [&_code]:text-indigo-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:text-[0.85em] [&_code]:font-mono">
                    <ReactMarkdown>{evaluation.mentorExplanation}</ReactMarkdown>
                  </div>
                </div>
              )}

              <button
                onClick={handleClaim}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm"
              >
                {currentIdx + 1 >= sessionQueue.length ? 'Finish Session' : 'Next Review →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
