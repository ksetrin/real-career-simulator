import { useState, useEffect, useMemo } from 'react';
import questionsData from './data/questions.json';

interface Question {
  id: number;
  topic: string;
  minLevel: number;
  question: string;
  answer: string;
}

interface Evaluation {
  score: number;
  feedback: string;
}

const allQuestions = questionsData as Question[];

export default function App() {
  // --- Game State ---
  const [exp, setExp] = useState(() => parseInt(localStorage.getItem('iid_exp') || '0', 10));
  const [level, setLevel] = useState(() => parseInt(localStorage.getItem('iid_level') || '1', 10));
  const [currentIdx, setCurrentIdx] = useState(() => parseInt(localStorage.getItem('iid_idx') || '0', 10));
  
  // --- Wave 2 State ---
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);

  // --- Wave 3 State ---
  const [energy, setEnergy] = useState(() => parseInt(localStorage.getItem('iid_energy') || '5', 10));
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('iid_streak') || '1', 10));
  const [lastPlayedDate, setLastPlayedDate] = useState(() => localStorage.getItem('iid_last_date') || '');

  // --- Initialization & Daily Reset ---
  useEffect(() => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
    
    if (lastPlayedDate !== todayStr) {
      // New Day Logic
      setEnergy(5);
      
      if (lastPlayedDate) {
        const lastDate = new Date(lastPlayedDate);
        const diffTime = Math.abs(today.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          setStreak(prev => prev + 1);
        } else if (diffDays > 1) {
          setStreak(1);
        }
      }
      
      setLastPlayedDate(todayStr);
    }
  }, [lastPlayedDate]);

  // --- Filtering Logic ---
  const availableQuestions = useMemo(() => {
    return allQuestions.filter(q => q.minLevel <= level);
  }, [level]);

  // Adjust currentIdx if it goes out of bounds
  useEffect(() => {
    if (currentIdx >= availableQuestions.length) {
      setCurrentIdx(0);
    }
  }, [availableQuestions, currentIdx]);

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem('iid_exp', exp.toString());
    localStorage.setItem('iid_level', level.toString());
    localStorage.setItem('iid_idx', currentIdx.toString());
    localStorage.setItem('iid_energy', energy.toString());
    localStorage.setItem('iid_streak', streak.toString());
    localStorage.setItem('iid_last_date', lastPlayedDate);
  }, [exp, level, currentIdx, energy, streak, lastPlayedDate]);

  // --- Oracle Integration ---
  const evaluateWithOracle = async () => {
    const currentQuestion = availableQuestions[currentIdx];
    if (!userAnswer.trim() || energy === 0) return;

    setIsAnalyzing(true);
    setError(null);
    setEvaluation(null);

    try {
      const response = await fetch('http://localhost:1234/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'local-model',
          messages: [
            {
              role: 'system',
              content: 'Ты — строгий технический интервьюер. Оцени ответ кандидата на основе эталонного ответа. Верни ТОЛЬКО валидный JSON без маркдауна: {"score": number, "feedback": "краткий комментарий на русском"}. Шкала score от 0 до 100.'
            },
            {
              role: 'user',
              content: `Вопрос: ${currentQuestion.question}\nЭталон: ${currentQuestion.answer}\nОтвет кандидата: ${userAnswer}`
            }
          ],
          temperature: 0.3
        })
      });

      if (!response.ok) throw new Error('Offline');

      const data = await response.json();
      const content = data.choices[0].message.content;
      
      const cleanJson = content.replace(/```json|```/g, '').trim();
      try {
        const result = JSON.parse(cleanJson);
        setEvaluation(result);
      } catch (e) {
        throw new Error('Invalid JSON from Oracle');
      }
    } catch (err) {
      setError('Oracle is offline. Is LM Studio running on port 1234?');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClaim = () => {
    if (!evaluation) return;

    const gainedExp = Math.round(evaluation.score / 5);
    const newExp = exp + gainedExp;

    if (newExp >= 100) {
      setExp(newExp - 100);
      setLevel(prev => prev + 1);
      setShowLevelUp(true);
    } else {
      setExp(newExp);
    }

    setEnergy(prev => Math.max(0, prev - 1));
    setUserAnswer('');
    setEvaluation(null);
    setCurrentIdx(prev => (prev + 1) % availableQuestions.length);
  };

  const currentQuestion = availableQuestions[currentIdx] || availableQuestions[0];

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#0a0a0a] text-gray-200 font-sans p-4">
      {/* Header */}
      <header className="w-full max-w-xl mt-4 mb-8">
        <div className="flex justify-between items-center mb-6 px-1">
          <div className="flex flex-col">
            <span className="text-3xl font-black text-white tracking-tighter uppercase leading-none">
              LVL <span className="text-yellow-500">{level}</span>
            </span>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-[10px] font-bold text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded border border-cyan-400/20 flex items-center gap-1">
                ⚡️ {energy}/5
              </span>
              <span className="text-[10px] font-bold text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20 flex items-center gap-1">
                🔥 {streak} DAYS
              </span>
            </div>
          </div>
          <span className="text-[10px] font-mono text-gray-600 uppercase tracking-widest bg-gray-900/50 px-3 py-1.5 rounded-lg border border-gray-800">
            Progress: {exp}/100 EXP
          </span>
        </div>
        <div className="h-1.5 w-full bg-gray-900 rounded-full overflow-hidden border border-gray-800/50 shadow-inner">
          <div 
            className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(234,179,8,0.3)]"
            style={{ width: `${exp}%` }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-xl flex-1 flex flex-col">
        {energy > 0 ? (
          <div className="relative group mb-6">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
            
            <div className="relative bg-[#111] border border-gray-800 rounded-2xl p-8 shadow-2xl">
              <div className="mb-4 flex justify-between items-center">
                <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">
                  {currentQuestion?.topic}
                </span>
                <span className="text-[10px] text-gray-600 uppercase font-bold">Tier {currentQuestion?.minLevel}</span>
              </div>
              
              <h2 className="text-xl font-medium leading-relaxed mb-6 text-white">
                {currentQuestion?.question}
              </h2>

              {!evaluation ? (
                <div className="space-y-4">
                  <textarea
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Введите ваш ответ здесь..."
                    disabled={isAnalyzing}
                    className="w-full h-32 bg-[#050505] border border-gray-800 rounded-xl p-4 text-gray-300 focus:outline-none focus:border-blue-500/50 transition-colors resize-none placeholder:text-gray-700"
                  />
                  
                  <button
                    onClick={evaluateWithOracle}
                    disabled={isAnalyzing || !userAnswer.trim()}
                    className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all uppercase tracking-widest text-sm"
                  >
                    {isAnalyzing ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></span>
                        Oracle is analyzing...
                      </span>
                    ) : "Submit to Oracle"}
                  </button>
                </div>
              ) : (
                <div className="mt-4 p-6 bg-blue-500/5 border border-blue-500/20 rounded-xl animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-3xl font-black text-blue-400">{evaluation.score}%</div>
                    <div className="h-8 w-[1px] bg-gray-800"></div>
                    <div className="text-gray-400 text-sm italic leading-snug">{evaluation.feedback}</div>
                  </div>
                  <button
                    onClick={handleClaim}
                    className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 active:scale-95 transition-all uppercase tracking-widest text-sm"
                  >
                    Claim +{Math.round(evaluation.score / 5)} EXP & Next
                  </button>
                </div>
              )}

              {error && (
                <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-bold rounded-xl animate-in shake-1">
                  {error}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Tavern Screen */
          <div className="relative animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col items-center justify-center py-12 px-6 bg-[#0a0a0a] border border-gray-800/50 rounded-[2rem] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-orange-500/5 to-transparent pointer-events-none"></div>
            
            <div className="text-8xl mb-8 relative">
              🏠
              <span className="absolute -top-2 -right-2 text-3xl animate-bounce">💤</span>
            </div>
            
            <h2 className="text-3xl font-black text-white mb-4 uppercase tracking-tighter text-center">
              Вы истощены
            </h2>
            <p className="text-gray-500 text-center max-w-sm mb-12 leading-relaxed">
              Отдыхайте в таверне до завтра, чтобы восстановить силы. Лимит обучения на сегодня исчерпан.
            </p>
            
            <div className="w-full max-w-xs space-y-4">
              <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-2xl text-center">
                <span className="text-[10px] text-gray-600 uppercase font-bold block mb-1">Восстановление через</span>
                <span className="text-xl font-mono text-gray-400">
                  {Math.max(0, 23 - new Date().getHours())}ч {60 - new Date().getMinutes()}м
                </span>
              </div>
              
              <button
                onClick={() => setEnergy(5)}
                className="w-full py-3 bg-gray-900 border border-gray-800 text-gray-500 text-[10px] font-bold rounded-xl hover:text-gray-300 transition-colors uppercase tracking-[0.2em]"
              >
                Refill Energy (Debug)
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer Meta */}
      <footer className="mt-12 mb-4 text-[10px] text-gray-600 uppercase tracking-[0.2em]">
        Wave 3: The Tavern • Build 0.3.0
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

      {/* 
        TESTING CHECKLIST (Wave 3):
        1. Persistence Check: Energy is saved to localStorage.
        2. Streak Logic: 
           console.log('Testing Streak Logic...');
           const testStreak = () => {
             localStorage.setItem('iid_last_date', '2024-01-01'); // Force "yesterday" (or long ago)
             window.location.reload();
           };
        3. Zero State: Tavern screen displays immediately when energy === 0.
        4. Date Consistency: Using native Date objects for ISO string comparison and difference calculation.
      */}
    </div>
  );
}
