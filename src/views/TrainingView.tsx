import { useState, useEffect } from 'react';
import type { GameState } from '../shared/hooks/useGameState';
import type { QuizQuestion } from '../shared/types';
import { ViewHeader } from '../widgets/ViewHeader';
import quizData from '../data/quiz.json';

const allQuizzes = quizData as QuizQuestion[];

export const TrainingView = ({ gameState }: { gameState: GameState }) => {
  const { 
    currentFocus, 
    handleTrainingClaim,
    setCurrentView
  } = gameState;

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
      <div className="w-full max-w-2xl mt-4 md:mt-12 flex flex-col items-center animate-in fade-in duration-700">
        <div className="text-6xl mb-6">🍺</div>
        <h2 className="text-2xl font-black text-red-500 uppercase tracking-widest mb-4">Out of Focus Capacity</h2>
        <p className="text-gray-400 text-center mb-8">You are too exhausted to train. Rest at the Tavern to restore your focus.</p>
        <div className="flex gap-4">
          <button onClick={() => setCurrentView('dashboard')} className="px-6 py-3 bg-gray-900 border border-gray-700 text-white font-bold rounded-xl hover:bg-gray-800 transition-all uppercase text-sm tracking-wider">
            Back
          </button>
          <button onClick={() => setCurrentView('tavern')} className="px-6 py-3 bg-yellow-600 text-black font-black rounded-xl hover:bg-yellow-500 transition-all uppercase text-sm tracking-wider">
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

      <div className="mt-8 bg-[#111] border border-gray-800 rounded-3xl p-6 md:p-8 flex flex-col items-center">
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-4 border border-gray-700 px-3 py-1 rounded-full">
          {currentQuiz.category}
        </span>
        
        <h2 className="text-xl md:text-2xl font-medium text-center text-white mb-8">
          {currentQuiz.question}
        </h2>

        <div className="w-full flex flex-col gap-3">
          {currentQuiz.options.map(option => {
            const isSelected = selectedOptionIds.includes(option.id);
            let borderClass = isSelected ? 'border-blue-500 bg-blue-500/10' : 'border-gray-800 bg-black hover:border-gray-600';
            let icon = currentQuiz.multiSelect ? (isSelected ? '☑️' : '⬜️') : (isSelected ? '🔘' : '⚪️');

            if (isVerified) {
              if (option.isCorrect) {
                borderClass = 'border-emerald-500 bg-emerald-500/10';
                icon = '✅';
              } else if (isSelected && !option.isCorrect) {
                borderClass = 'border-red-500 bg-red-500/10 opacity-70';
                icon = '❌';
              } else {
                borderClass = 'border-gray-800 bg-black opacity-50';
                icon = currentQuiz.multiSelect ? '⬜️' : '⚪️';
              }
            }

            return (
              <button
                key={option.id}
                onClick={() => handleOptionToggle(option.id)}
                disabled={isVerified}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${borderClass} ${!isVerified && !isSelected ? 'hover:bg-gray-900/50' : ''}`}
              >
                <span className="text-xl w-6 text-center">{icon}</span>
                <span className={`text-sm md:text-base ${isVerified && option.isCorrect ? 'text-emerald-400 font-bold' : 'text-gray-300'}`}>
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
              className="w-full py-4 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-500 active:scale-95 transition-all uppercase tracking-widest text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Verify Answer
            </button>
          ) : (
            <div className="w-full flex flex-col items-center animate-in slide-in-from-bottom-2">
              <span className={`text-xl font-black uppercase tracking-widest mb-4 ${isCorrect ? 'text-emerald-400' : 'text-red-500'}`}>
                {isCorrect ? 'SUCCESS! +5 EXP' : 'FAILED! -1 Focus'}
              </span>
              <button
                onClick={handleNext}
                className={`w-full py-4 text-black font-black rounded-xl hover:opacity-90 active:scale-95 transition-all uppercase tracking-widest text-sm ${isCorrect ? 'bg-emerald-500' : 'bg-red-500'}`}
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
