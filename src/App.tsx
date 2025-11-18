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

  // --- Filtering Logic ---
  const availableQuestions = useMemo(() => {
    return allQuestions.filter(q => q.minLevel <= level);
  }, [level]);

  // Adjust currentIdx if it goes out of bounds of available questions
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
  }, [exp, level, currentIdx]);

  // --- Oracle Integration ---
  const evaluateWithOracle = async () => {
    const currentQuestion = availableQuestions[currentIdx];
    if (!userAnswer.trim()) return;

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
      
      // Robust parsing: strip markdown and clean string
      const cleanJson = content.replace(/```json|```/g, '').trim();
      try {
        const result = JSON.parse(cleanJson);
        setEvaluation(result);
      } catch (e) {
        console.error('Failed to parse LLM response:', content);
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

    // Reset state for next question
    setUserAnswer('');
    setEvaluation(null);
    setCurrentIdx(prev => (prev + 1) % availableQuestions.length);
  };

  const currentQuestion = availableQuestions[currentIdx] || availableQuestions[0];

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#0a0a0a] text-gray-200 font-sans p-4">
      {/* Header */}
      <header className="w-full max-w-xl mt-4 mb-12">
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
      <main className="w-full max-w-xl flex-1 flex flex-col">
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
      </main>

      {/* Footer Meta */}
      <footer className="mt-12 mb-4 text-[10px] text-gray-600 uppercase tracking-[0.2em]">
        Wave 2: The Oracle of Knowledge • Build 0.2.0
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
        TESTING CHECKLIST (Wave 2):
        1. Filtering check: Level 3 questions are excluded if level < 3. 
           - Current Level: {level}
           - Total questions: {allQuestions.length}
           - Available: {availableQuestions.length}
        2. API check: fetch() uses http://localhost:1234/v1/chat/completions with OpenAI body format.
        3. JSON parsing check: Uses regex cleaner for markdown blocks and try/catch for robust parsing.
      */}
    </div>
  );
}
