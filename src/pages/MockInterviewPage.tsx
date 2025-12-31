import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { useMockInterview } from '../features/mock-interview/model/useMockInterview';
import type { SessionLevel } from '../features/mock-interview/model/useMockInterview';

const LEVELS: { value: SessionLevel; label: string; desc: string; icon: string }[] = [
  { value: 'junior', label: 'Junior', desc: 'Tier 1 — fundamentals & basics', icon: '🌱' },
  { value: 'middle', label: 'Middle', desc: 'Tier 2 — applied knowledge', icon: '🔧' },
  { value: 'senior', label: 'Senior', desc: 'Tier 3 — deep expertise', icon: '🏆' },
];

export const MockInterviewPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    level, setLevel, phase, startSession,
    currentQuestion, currentIdx, totalQuestions,
    userAnswer, setUserAnswer,
    isAnalyzing, error, results, avgScore,
    timeLeft, timeStr, handleSubmit,
  } = useMockInterview();

  const timerColor = timeLeft < 300 ? 'text-rose-600 animate-pulse' : timeLeft < 600 ? 'text-amber-600' : 'text-slate-500';

  if (phase === 'setup') {
    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <ViewHeader title="Mock Interview" onBack={() => setCurrentView('dashboard')} />
        <div className="w-full space-y-4">
          <p className="text-xs text-slate-500 text-center">
            5 questions · 20 minute timer · Oracle evaluates each answer
          </p>
          <div className="grid grid-cols-3 gap-3">
            {LEVELS.map(l => (
              <button
                key={l.value}
                onClick={() => setLevel(l.value)}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  level === l.value ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white hover:border-indigo-200'
                }`}
              >
                <div className="text-2xl mb-2">{l.icon}</div>
                <div className="text-sm font-black text-slate-900">{l.label}</div>
                <div className="text-[9px] text-slate-500 mt-0.5">{l.desc}</div>
              </button>
            ))}
          </div>
          <button
            onClick={startSession}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest rounded-2xl transition-all cursor-pointer shadow-sm"
          >
            Start Mock Interview →
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'complete') {
    const passed = avgScore >= 75;
    return (
      <div className="w-full max-w-xl px-1 md:px-0">
        <ViewHeader title="Interview Complete" onBack={() => setCurrentView('dashboard')} />
        <div className={`p-6 rounded-2xl border-2 text-center mb-6 ${passed ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'}`}>
          <div className="text-5xl mb-3">{passed ? '🎉' : '📋'}</div>
          <h2 className={`text-2xl font-black uppercase tracking-tight mb-1 ${passed ? 'text-emerald-700' : 'text-rose-700'}`}>
            {passed ? 'PASSED' : 'NEEDS WORK'}
          </h2>
          <div className="text-4xl font-black text-slate-800 mb-1">{avgScore}%</div>
          <p className="text-xs text-slate-500">
            {passed ? `+${avgScore >= 80 ? 30 : 10}💎 Crystals earned!` : 'Study weak areas and retry.'}
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {results.map((r, i) => (
            <div key={i} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Q{i + 1} · {r.category}
                </span>
                <span className={`text-sm font-black ${r.score >= 90 ? 'text-emerald-600' : r.score >= 75 ? 'text-blue-600' : 'text-rose-500'}`}>
                  {r.score}%
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-700 mb-1">{r.topic}</p>
              <p className="text-[10px] text-slate-500 italic">{r.feedback}</p>
            </div>
          ))}
        </div>

        {passed && (
          <button
            onClick={() => setCurrentView('salary-negotiation')}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-widest text-xs rounded-xl cursor-pointer mb-2 transition-all shadow-sm"
          >
            Negotiate Salary 💰
          </button>
        )}
        <button
          onClick={() => setCurrentView('dashboard')}
          className="w-full py-3 bg-slate-900 text-white font-bold uppercase tracking-widest text-xs rounded-xl cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
      <div className="w-full flex items-center justify-between mb-4">
        <button onClick={() => setCurrentView('dashboard')} className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer">
          ← Exit
        </button>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            {currentIdx + 1} / {totalQuestions}
          </span>
          <span className={`text-sm font-black font-mono ${timerColor}`}>{timeStr}</span>
        </div>
      </div>

      <div className="w-full mb-2">
        <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all"
            style={{ width: `${(currentIdx / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {currentQuestion && (
        <div className="w-full bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-md mt-4 animate-in slide-in-from-bottom-4 duration-500">
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-2">
            {currentQuestion.topic}
          </span>
          <h2 className="text-lg font-bold leading-relaxed mb-6 text-slate-800">
            {currentQuestion.question}
          </h2>
          <textarea
            value={userAnswer}
            onChange={e => setUserAnswer(e.target.value)}
            placeholder="Your answer..."
            disabled={isAnalyzing}
            className="w-full h-36 bg-white border border-slate-300 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all resize-none mb-4"
          />
          <button
            onClick={handleSubmit}
            disabled={isAnalyzing || !userAnswer.trim()}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-sm cursor-pointer shadow-sm disabled:opacity-40"
          >
            {isAnalyzing ? 'Evaluating...' : currentIdx + 1 < totalQuestions ? 'Submit & Next' : 'Submit & Finish'}
          </button>
          {error && <div className="mt-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">{error}</div>}
        </div>
      )}
    </div>
  );
};
