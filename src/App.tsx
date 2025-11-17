import { useState, useEffect } from 'react';
import questionsData from './data/questions.json';

interface Question {
  id: number;
  topic: string;
  question: string;
  answer: string;
}

const questions = questionsData as Question[];

export default function App() {
  // --- Game State ---
  const [exp, setExp] = useState(() => {
    const saved = localStorage.getItem('iid_exp');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [level, setLevel] = useState(() => {
    const saved = localStorage.getItem('iid_level');
    return saved ? parseInt(saved, 10) : 1;
  });

  const [currentIdx, setCurrentIdx] = useState(() => {
    const saved = localStorage.getItem('iid_idx');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [showAnswer, setShowAnswer] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem('iid_exp', exp.toString());
    localStorage.setItem('iid_level', level.toString());
    localStorage.setItem('iid_idx', currentIdx.toString());
  }, [exp, level, currentIdx]);

  // --- Actions ---
  const handleAttack = () => setShowAnswer(true);

  const handleResult = (success: boolean) => {
    if (success) {
      const newExp = exp + 20;
      if (newExp >= 100) {
        setExp(newExp - 100);
        setLevel(prev => prev + 1);
        setShowLevelUp(true);
      } else {
        setExp(newExp);
      }
    }

    setShowAnswer(false);
    setCurrentIdx((prev) => (prev + 1) % questions.length);
  };

  const currentQuestion = questions[currentIdx];

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#0a0a0a] text-gray-200 font-sans p-4">
      {/* Header */}
      <header className="w-full max-w-md mt-4 mb-12">
        <div className="flex justify-between items-end mb-2">
          <span className="text-2xl font-black text-white tracking-tighter">
            LVL <span className="text-yellow-500">{level}</span>
          </span>
          <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">
            Exp: {exp}/100
          </span>
        </div>
        <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden border border-gray-700/50">
          <div 
            className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-500 ease-out"
            style={{ width: `${exp}%` }}
          />
        </div>
      </header>

      {/* Battle Arena */}
      <main className="w-full max-w-md flex-1 flex flex-col justify-center">
        <div className="relative group">
          {/* Decorative glow */}
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          
          <div className="relative bg-[#111] border border-gray-800 rounded-2xl p-8 shadow-2xl min-h-[320px] flex flex-col">
            <div className="mb-4">
              <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">
                {currentQuestion.topic}
              </span>
            </div>
            
            <h2 className="text-xl font-medium leading-relaxed mb-6 text-white">
              {currentQuestion.question}
            </h2>

            {showAnswer && (
              <div className="mt-auto pt-6 border-t border-gray-800 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="text-gray-400 text-sm leading-relaxed italic">
                  {currentQuestion.answer}
                </p>
              </div>
            )}

            {!showAnswer && (
              <button
                onClick={handleAttack}
                className="mt-auto w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 active:scale-95 transition-all uppercase tracking-widest text-sm"
              >
                Атаковать / Показать ответ
              </button>
            )}
          </div>
        </div>

        {/* Results Controls */}
        <div className={`mt-8 grid grid-cols-2 gap-4 transition-all duration-300 ${showAnswer ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
          <button
            onClick={() => handleResult(true)}
            className="py-4 bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 font-bold rounded-xl hover:bg-emerald-600/30 active:scale-95 transition-all"
          >
            Победа: Я знал это
          </button>
          <button
            onClick={() => handleResult(false)}
            className="py-4 bg-rose-600/20 border border-rose-500/30 text-rose-400 font-bold rounded-xl hover:bg-rose-600/30 active:scale-95 transition-all"
          >
            Поражение: Учить
          </button>
        </div>
      </main>

      {/* Footer Meta */}
      <footer className="mt-12 mb-4 text-[10px] text-gray-600 uppercase tracking-[0.2em]">
        Wave 1: The Novice Arena • Build 0.1.0
      </footer>

      {/* Level Up Overlay */}
      {showLevelUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-[#111] border border-yellow-500/50 p-12 rounded-3xl shadow-[0_0_50px_rgba(234,179,8,0.2)] text-center max-w-sm mx-4 animate-in zoom-in-95 duration-300">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">Level Up!</h3>
            <p className="text-gray-400 mb-8">
              Достигнут Уровень <span className="text-yellow-500 font-bold">{level}</span>. <br/>
              Открыт новый тир врагов.
            </p>
            <button
              onClick={() => setShowLevelUp(false)}
              className="w-full py-4 bg-yellow-500 text-black font-black rounded-xl hover:bg-yellow-400 transition-colors uppercase tracking-widest"
            >
              В бой!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
