import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { useBehavioral } from '../features/behavioral/model/useBehavioral';

const STAR_LABELS = [
  { key: 'situation' as const, label: 'Situation', placeholder: 'Опишите контекст и ситуацию. Что происходило? Где? Когда?' },
  { key: 'task' as const, label: 'Task', placeholder: 'Какова была ваша задача или обязанность в этой ситуации?' },
  { key: 'action' as const, label: 'Action', placeholder: 'Какие конкретные действия вы предприняли? Что именно сделали лично вы?' },
  { key: 'result' as const, label: 'Result', placeholder: 'К какому результату это привело? В идеале — с измеримыми показателями.' },
];

export const BehavioralPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    currentQuestion,
    questionIdx,
    totalQuestions,
    situation, setSituation,
    task, setTask,
    action, setAction,
    resultText, setResultText,
    phase,
    evalResult,
    error,
    canSubmit,
    nextQuestion,
    submit,
    reset,
  } = useBehavioral();

  const fieldValues = { situation, task, action, result: resultText };
  const fieldSetters = {
    situation: setSituation,
    task: setTask,
    action: setAction,
    result: setResultText,
  };

  if (phase === 'evaluating') {
    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <ViewHeader title="Behavioral Track (STAR)" onBack={() => setCurrentView('arena')} />
        <div className="flex flex-col items-center justify-center gap-4 mt-16">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">HR Director is evaluating...</p>
        </div>
      </div>
    );
  }

  if (phase === 'result' && evalResult) {
    const passed = evalResult.score >= 70;
    const excellent = evalResult.score >= 85;
    const { starScores } = evalResult;
    const starKeys = ['situation', 'task', 'action', 'result'] as const;
    const starColors: Record<string, string> = {
      situation: 'bg-blue-500',
      task: 'bg-purple-500',
      action: 'bg-amber-500',
      result: 'bg-emerald-500',
    };

    return (
      <div className="w-full max-w-xl px-1 md:px-0">
        <ViewHeader title="Behavioral Track (STAR)" onBack={() => setCurrentView('arena')} />

        <div className={`p-6 rounded-2xl border-2 text-center mb-4 mt-4 ${excellent ? 'bg-emerald-50 border-emerald-300' : passed ? 'bg-blue-50 border-blue-300' : 'bg-rose-50 border-rose-300'}`}>
          <div className="text-5xl mb-3">{excellent ? '🌟' : passed ? '✅' : '📋'}</div>
          <div className="text-4xl font-black text-slate-800 mb-1">{evalResult.score}/100</div>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
            {excellent ? '+20 💎 · behavioral_expert skill unlocked' : passed ? '+10 💎' : 'Practice makes perfect'}
          </p>
        </div>

        {/* STAR Score Breakdown */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-4 shadow-sm">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4">STAR Score Breakdown</h3>
          <div className="space-y-3">
            {starKeys.map(key => {
              const score = starScores[key] ?? 0;
              return (
                <div key={key}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">{key}</span>
                    <span className="text-xs font-black text-slate-800">{score}/25</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${starColors[key]}`}
                      style={{ width: `${(score / 25) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-4 shadow-sm">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">HR Feedback</h3>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{evalResult.feedback}</p>
        </div>

        <div className="flex gap-3 mb-4">
          <button
            onClick={reset}
            className="flex-1 py-3 bg-white border-2 border-slate-200 hover:border-indigo-300 text-slate-700 font-bold text-xs uppercase tracking-widest rounded-xl cursor-pointer transition-all"
          >
            Try Again
          </button>
          <button
            onClick={nextQuestion}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl cursor-pointer transition-all shadow-sm"
          >
            Next Question →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <ViewHeader title="Behavioral Track (STAR)" onBack={() => setCurrentView('arena')} />

      <div className="mt-4 space-y-4 animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Question {questionIdx + 1} of {totalQuestions}
          </p>
          <button
            onClick={nextQuestion}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            Skip →
          </button>
        </div>

        {/* Question */}
        <div className="bg-white border-2 border-indigo-200 rounded-2xl p-5 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 block mb-2">Behavioral Question</span>
          <p className="text-sm font-bold text-slate-800 leading-relaxed">{currentQuestion}</p>
        </div>

        {/* STAR Fields */}
        {STAR_LABELS.map(({ key, label, placeholder }) => (
          <div key={key} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <label className="text-xs font-black uppercase tracking-widest text-slate-500 block mb-2">
              {label}
            </label>
            <textarea
              value={fieldValues[key]}
              onChange={e => fieldSetters[key](e.target.value)}
              placeholder={placeholder}
              className="w-full h-24 bg-white border border-slate-300 rounded-xl p-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all resize-none"
            />
          </div>
        ))}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">{error}</div>
        )}

        <button
          onClick={submit}
          disabled={!canSubmit}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl transition-all uppercase tracking-widest text-sm cursor-pointer shadow-sm disabled:opacity-40"
        >
          Evaluate STAR Answer →
        </button>
      </div>
    </div>
  );
};
