import { useState, useEffect } from 'react';
import type { QuizQuestion } from '../shared/types';
import { ViewHeader } from '../widgets/ViewHeader';
import quizData from '../data/quiz';
import { useGameStore, selectCurrentFocus } from '../shared/store/useGameStore';

const allQuizzes = quizData as QuizQuestion[];

export const TrainingView = () => {
  // Subscribe to Zustand state
  const currentFocus = useGameStore(selectCurrentFocus);

  // Store actions
  const handleTrainingClaim = useGameStore(state => state.actions.handleTrainingClaim);
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);

  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion | null>(null);
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [isVerified, setIsVerified] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const loadRandomQuiz = () => {
    // Basic random logic, ignoring level unlocking for now as per instructions
    const randomIndex = Math.floor(Math.random() * allQuizzes.length);
    setCurrentQuiz(allQuizzes[randomIndex]);
    setSelectedOptionIds([]);
    setIsVerified(false);
    setIsCorrect(false);
  };

  useEffect(() => {
    loadRandomQuiz();
  }, []);

  const handleOptionToggle = (optionId: string) => {
    if (isVerified || !currentQuiz) return;
    
    if (currentQuiz.multiSelect) {
      setSelectedOptionIds(prev => 
        prev.includes(optionId) 
          ? prev.filter(id => id !== optionId)
          : [...prev, optionId]
      );
    } else {
      setSelectedOptionIds([optionId]);
    }
  };

  const verifyAnswer = () => {
    if (!currentQuiz || selectedOptionIds.length === 0) return;

    const correctOptionIds = currentQuiz.options
      .filter(o => o.isCorrect)
      .map(o => o.id);

    // Multi-select validation: must select ALL correct options and ZERO incorrect options
    const isAllCorrectSelected = correctOptionIds.every(id => selectedOptionIds.includes(id));
    const isNoIncorrectSelected = selectedOptionIds.every(id => correctOptionIds.includes(id));
    
    const correct = isAllCorrectSelected && isNoIncorrectSelected;
    
    setIsCorrect(correct);
    setIsVerified(true);
  };

  const handleNext = () => {
    if (!currentQuiz) return;
    handleTrainingClaim(isCorrect, currentQuiz.category);
    loadRandomQuiz();
  };

  if (currentFocus === 0) {
    return (
      <div className="w-full max-w-2xl mt-4 md:mt-12 flex flex-col items-center animate-in fade-in duration-700 bg-white border border-dashed border-slate-200 rounded-3xl p-8 shadow-sm">
        <div className="text-6xl mb-6">🍺</div>
        <h2 className="text-2xl font-black text-rose-600 uppercase tracking-widest mb-4">Out of Focus Capacity</h2>
        <p className="text-slate-550 font-medium text-center mb-8">You are too exhausted to train. Rest at the Tavern to restore your focus.</p>
        <div className="flex gap-4">
          <button onClick={() => setCurrentView('dashboard')} className="px-6 py-3 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all uppercase text-sm tracking-wider cursor-pointer">
            Back
          </button>
          <button onClick={() => setCurrentView('tavern')} className="px-6 py-3 bg-amber-600 text-white font-bold rounded-xl hover:bg-amber-700 transition-all uppercase text-sm tracking-wider cursor-pointer shadow-sm">
            Go to Tavern
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuiz) return null;

  return (
    <div className="w-full max-w-2xl mt-4 md:mt-8 animate-in fade-in duration-700 px-2 md:px-0">
      <ViewHeader 
        title="Training Grounds" 
        onBack={() => setCurrentView('dashboard')} 
      />

      <div className="mt-8 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 flex flex-col items-center shadow-sm">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4 border border-slate-200 bg-slate-50 px-3 py-1 rounded-full">
          {currentQuiz.category}
        </span>
        
        <h2 className="text-xl md:text-2xl font-bold text-center text-slate-805 mb-8 leading-relaxed">
          {currentQuiz.question}
        </h2>

        <div className="w-full flex flex-col gap-3">
          {currentQuiz.options.map(option => {
            const isSelected = selectedOptionIds.includes(option.id);
            let borderClass = isSelected ? 'border-blue-500 bg-blue-50/40 text-blue-800' : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/30';
            let icon = currentQuiz.multiSelect ? (isSelected ? '☑️' : '⬜️') : (isSelected ? '🔘' : '⚪️');

            if (isVerified) {
              if (option.isCorrect) {
                borderClass = 'border-emerald-250 bg-emerald-50 text-emerald-800';
                icon = '✅';
              } else if (isSelected && !option.isCorrect) {
                borderClass = 'border-rose-250 bg-rose-50 text-rose-800 opacity-85';
                icon = '❌';
              } else {
                borderClass = 'border-slate-200 bg-white opacity-40';
                icon = currentQuiz.multiSelect ? '⬜️' : '⚪️';
              }
            }

            return (
              <button
                key={option.id}
                onClick={() => handleOptionToggle(option.id)}
                disabled={isVerified}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left cursor-pointer ${borderClass} ${!isVerified && !isSelected ? 'hover:bg-slate-50/50' : ''}`}
              >
                <span className="text-xl w-6 text-center">{icon}</span>
                <span className={`text-sm md:text-base ${isVerified && option.isCorrect ? 'text-emerald-700 font-bold' : 'text-slate-700 font-medium'}`}>
                  {option.text}
                </span>
              </button>
            );
          })}
        </div>

        <div className="w-full mt-8 flex flex-col items-center min-h-[80px]">
          {!isVerified ? (
            <button
              onClick={verifyAnswer}
              disabled={selectedOptionIds.length === 0}
              className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 active:scale-95 transition-all uppercase tracking-widest text-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer shadow-sm"
            >
              Verify Answer
            </button>
          ) : (
            <div className="w-full flex flex-col items-center animate-in slide-in-from-bottom-2">
              <span className={`text-xl font-black uppercase tracking-widest mb-4 ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                {isCorrect ? 'SUCCESS! +5 EXP' : 'FAILED! -1 Focus'}
              </span>
              <button
                onClick={handleNext}
                className={`w-full py-4 text-white font-bold rounded-xl hover:opacity-90 active:scale-95 transition-all uppercase tracking-widest text-sm cursor-pointer shadow-sm ${isCorrect ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}
              >
                Claim & Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
