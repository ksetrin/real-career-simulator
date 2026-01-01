import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { useMentor } from '../features/mentor/model/useMentor';

const CATEGORY_LABELS: Record<string, string> = {
  javascript: 'JavaScript',
  react: 'React',
  typescript: 'TypeScript',
  css: 'CSS',
  algorithms: 'Алгоритмы',
  patterns: 'Паттерны',
  backend: 'Backend',
};

export const MentorPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const level = useGameStore(s => s.level);

  const {
    phase,
    currentSubmission,
    mentorFeedback,
    setMentorFeedback,
    result,
    totalMentorXP,
    error,
    loadNext,
    submit,
    reset,
  } = useMentor();

  if (level < 10) {
    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <ViewHeader title="Mentor Mode" onBack={() => setCurrentView('mainframe')} />
        <div className="w-full p-8 bg-white border-2 border-slate-200 rounded-2xl text-center mt-4">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-2">
            Требуется уровень 10
          </h2>
          <p className="text-sm text-slate-500">
            Режим ментора открывается на уровне 10. Продолжай отвечать на вопросы в Arena, чтобы прокачаться.
          </p>
          <div className="mt-4 text-xs text-slate-400 font-bold uppercase tracking-wider">
            Твой уровень: {level} / 10
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'idle') {
    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <ViewHeader title="Mentor Mode" onBack={() => setCurrentView('mainframe')} />
        <div className="w-full space-y-4 mt-4">
          <div className="p-6 bg-white border-2 border-slate-200 rounded-2xl">
            <div className="text-4xl mb-3 text-center">🎓</div>
            <h2 className="text-center text-base font-black text-slate-800 uppercase tracking-tight mb-3">
              Режим ментора
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              Ты опытный разработчик. Твоя задача — оценить ответ студента-джуна и дать качественный фидбек.
              Oracle оценит твои менторские навыки: конструктивность, точность и поддерживающий тон.
            </p>
            <ul className="space-y-2 mb-4">
              <li className="flex items-start gap-2 text-xs text-slate-600">
                <span className="text-emerald-500 font-black mt-0.5">✓</span>
                За хороший фидбек (70+): +5 кристаллов
              </li>
              <li className="flex items-start gap-2 text-xs text-slate-600">
                <span className="text-emerald-500 font-black mt-0.5">✓</span>
                За отличный фидбек (85+): ещё +10 кристаллов
              </li>
              <li className="flex items-start gap-2 text-xs text-slate-600">
                <span className="text-indigo-500 font-black mt-0.5">★</span>
                Получай Mentor XP в навык Leadership
              </li>
            </ul>
            {totalMentorXP > 0 && (
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-center mb-4">
                <span className="text-xs font-black text-indigo-700 uppercase tracking-wider">
                  Накоплено Mentor XP: {totalMentorXP}
                </span>
              </div>
            )}
            <button
              onClick={loadNext}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest rounded-2xl transition-all cursor-pointer shadow-sm"
            >
              Начать сессию ментора →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'reviewing' || phase === 'evaluating') {
    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <div className="w-full flex items-center justify-between mb-4">
          <button
            onClick={reset}
            className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
          >
            ← Выйти
          </button>
          {totalMentorXP > 0 && (
            <span className="text-xs font-black text-indigo-600 uppercase tracking-wider">
              Mentor XP: {totalMentorXP}
            </span>
          )}
        </div>

        {currentSubmission && (
          <div className="w-full space-y-4 animate-in slide-in-from-bottom-4 duration-500">
            <div className="p-5 bg-white border-2 border-slate-200 rounded-2xl shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 rounded-full text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                  {CATEGORY_LABELS[currentSubmission.category] ?? currentSubmission.category}
                </span>
                <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-full text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  {currentSubmission.difficulty === 'junior' ? 'Junior' : 'Middle'}
                </span>
              </div>
              <h3 className="text-sm font-black text-slate-800 mb-1 uppercase tracking-tight">
                Вопрос интервью:
              </h3>
              <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                {currentSubmission.question}
              </p>
            </div>

            <div className="p-5 bg-slate-50 border-2 border-slate-200 rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">👤</span>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Ответ студента:
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed italic">
                "{currentSubmission.menteeAnswer}"
              </p>
            </div>

            <div className="p-5 bg-white border-2 border-indigo-200 rounded-2xl shadow-sm">
              <label className="block text-[10px] font-black text-indigo-700 uppercase tracking-widest mb-2">
                Твой фидбек как ментора:
              </label>
              <textarea
                value={mentorFeedback}
                onChange={e => setMentorFeedback(e.target.value)}
                placeholder="Что хорошо? Что улучшить? Какой правильный ответ?"
                disabled={phase === 'evaluating'}
                rows={5}
                className="w-full bg-white border border-slate-300 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all resize-none"
              />
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                {error}
              </div>
            )}

            <button
              onClick={submit}
              disabled={phase === 'evaluating' || !mentorFeedback.trim()}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest rounded-2xl transition-all cursor-pointer shadow-sm disabled:opacity-40"
            >
              {phase === 'evaluating' ? 'Oracle оценивает...' : 'Отправить фидбек →'}
            </button>
          </div>
        )}
      </div>
    );
  }

  // phase === 'result'
  if (phase === 'result' && result) {
    const scoreColor =
      result.score >= 85 ? 'text-emerald-600' :
      result.score >= 70 ? 'text-blue-600' :
      result.score >= 50 ? 'text-amber-600' : 'text-rose-600';

    const scoreBg =
      result.score >= 85 ? 'bg-emerald-50 border-emerald-300' :
      result.score >= 70 ? 'bg-blue-50 border-blue-300' :
      result.score >= 50 ? 'bg-amber-50 border-amber-300' : 'bg-rose-50 border-rose-300';

    const scoreLabel =
      result.score >= 85 ? 'Отличный фидбек!' :
      result.score >= 70 ? 'Хороший фидбек' :
      result.score >= 50 ? 'Средний фидбек' : 'Нужно работать';

    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <div className="w-full flex items-center justify-between mb-4">
          <button
            onClick={reset}
            className="text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
          >
            ← Выйти
          </button>
          <span className="text-xs font-black text-indigo-600 uppercase tracking-wider">
            Mentor XP: {totalMentorXP}
          </span>
        </div>

        <div className="w-full space-y-4 animate-in slide-in-from-bottom-4 duration-500">
          <div className={`p-6 rounded-2xl border-2 text-center ${scoreBg}`}>
            <div className="text-4xl mb-2">🎓</div>
            <h2 className={`text-xl font-black uppercase tracking-tight mb-1 ${scoreColor}`}>
              {scoreLabel}
            </h2>
            <div className={`text-4xl font-black mb-1 ${scoreColor}`}>
              {result.score}%
            </div>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="px-3 py-1 bg-indigo-100 border border-indigo-300 rounded-full text-xs font-black text-indigo-700">
                +{result.mentorXP} Mentor XP
              </span>
              {result.score >= 70 && (
                <span className="px-3 py-1 bg-amber-100 border border-amber-300 rounded-full text-xs font-black text-amber-700">
                  +{result.score >= 85 ? 15 : 5} 💎
                </span>
              )}
            </div>
          </div>

          <div className="p-5 bg-white border-2 border-slate-200 rounded-2xl shadow-sm">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
              Оценка Oracle:
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{result.feedback}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={loadNext}
              className="py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest rounded-xl cursor-pointer transition-all shadow-sm"
            >
              Следующий студент →
            </button>
            <button
              onClick={reset}
              className="py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-widest rounded-xl cursor-pointer transition-all"
            >
              Завершить сессию
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
