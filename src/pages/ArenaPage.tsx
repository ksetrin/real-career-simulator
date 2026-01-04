import { useRef, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ViewHeader } from '../widgets/ViewHeader';
import { HelpDrawer } from '../widgets/HelpDrawer';
import type { HelpSection } from '../widgets/HelpDrawer';
import { useVoiceInput } from '../features/voice-input/model/useVoiceInput';
import { VoiceInputButton } from '../features/voice-input/ui/VoiceInputButton';
import { TECH_DEBT_THRESHOLD, SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD } from '../shared/constants/economy';
import { ROLES } from '../shared/constants/roles';
import { useGameStore } from '../shared/store/useGameStore';
import { selectCurrentFocus } from '../entities/economy/model/economySlice';
import { selectCurrentQuestion } from '../entities/player/model/playerSlice';
import { selectTechDebt } from '../entities/archive/model/archiveSlice';
import { useEvaluateAnswer } from '../features/evaluate-answer/model/useEvaluateAnswer';
import { TechDebtWarning } from '../entities/economy/ui/TechDebtWarning';
import { FocusIndicator } from '../entities/economy/ui/FocusIndicator';

const ARENA_HELP: HelpSection[] = [
  {
    icon: '⚔️',
    title: 'Как это работает',
    content: 'Тебе показывается реальный технический вопрос из собеседований. Ты пишешь развёрнутый ответ своими словами — ИИ-Оракул оценивает его от 0 до 100.',
  },
  {
    icon: '🏆',
    title: 'Система оценок',
    content: 'Оракул оценивает глубину и полноту ответа по трём уровням:',
    tips: [
      'Score ≥ 90 (Отлично!) — максимум кристаллов. Первый идеальный ответ на вопрос = бонус +50 💎!',
      'Score 75–89 (Зачёт) — стандартная награда +2 💎 и опыт.',
      'Score < 75 (Провал) — 0 💎. Запись уходит в архив и через 24 ч станет Техдолгом.',
    ],
  },
  {
    icon: '⚡',
    title: 'Фокус (энергия)',
    content: 'Каждый ответ стоит 1 единицу Фокуса. Максимум 40 зарядов. Один заряд восстанавливается каждые 4 часа. Если фокус на нуле — подожди или купи восстановление в Таверне.',
  },
  {
    icon: '⚠️',
    title: 'Технический долг',
    content: 'Если у тебя накопится 20+ единиц техдолга (плохих ответов старше 24 часов) — кристаллы на Арене перестанут начисляться. Иди в Архив и сделай Рефакторинг!',
  },
  {
    icon: '🎤',
    title: 'Голосовой ввод',
    content: 'Нажми иконку микрофона и говори ответ вслух. Тренирует устную речь — как на реальном техническом интервью. Работает только в Chrome.',
  },
  {
    icon: '💡',
    title: 'Советы',
    content: 'Не копируй готовые ответы — Оракул это распознаёт. Пиши своими словами, даже если ответ неполный.',
    tips: [
      'Выбирай знакомые категории в фильтре вопросов для начала.',
      'Читай фидбек Оракула — там конкретные подсказки что улучшить.',
      'Ответы ≥ 90 баллов не создают техдолг никогда.',
    ],
  },
];

export const ArenaPage = () => {
  const [showHelp, setShowHelp] = useState(false);
  const { isAnalyzing, evaluation, error: oracleError, expInfo, handleEvaluate, handleClaim } = useEvaluateAnswer();

  const raidTickets = useGameStore(state => state.raidTickets);
  const currentFocus = useGameStore(selectCurrentFocus);
  const currentQuestion = useGameStore(selectCurrentQuestion);
  const userAnswer = useGameStore(state => state.userAnswer);
  const techDebt = useGameStore(selectTechDebt);
  const clearedQuestions = useGameStore(state => state.clearedQuestions);
  const selectedCategories = useGameStore(state => state.selectedCategories);
  const currentQuestionId = useGameStore(state => state.currentQuestionId);
  const mentorExplanation = useGameStore(state => state.mentorExplanation);

  const targetRole = useGameStore(state => state.targetRole);
  const pressureModeEnabled = useGameStore(state => state.pressureModeEnabled);

  const setUserAnswer = useGameStore(state => state.actions.setUserAnswer);
  const setPressureModeEnabled = useGameStore(state => state.actions.setPressureModeEnabled);
  const startRaid = useGameStore(state => state.actions.startRaid);
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);
  const skipCurrentQuestion = useGameStore(state => state.actions.skipCurrentQuestion);
  const rollNextQuestion = useGameStore(state => state.actions.rollNextQuestion);
  const setSelectedCategories = useGameStore(state => state.actions.setSelectedCategories);

  const { voiceState, isProcessingChunk, error: voiceError, recordingSeconds, startRecording, stopRecording, voiceEngine } = useVoiceInput((transcript) => {
    setUserAnswer(prev => {
      const needsSpace = prev.length > 0 && !prev.endsWith(' ');
      return prev + (needsSpace ? ' ' : '') + transcript;
    });
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(() => {
    return !pressureModeEnabled || evaluation ? null : 60;
  });

  const [prevCountdownTrigger, setPrevCountdownTrigger] = useState(() => ({
    currentQuestionId,
    pressureModeEnabled,
    hasEvaluation: !!evaluation,
  }));

  const currentTrigger = {
    currentQuestionId,
    pressureModeEnabled,
    hasEvaluation: !!evaluation,
  };

  if (
    currentTrigger.currentQuestionId !== prevCountdownTrigger.currentQuestionId ||
    currentTrigger.pressureModeEnabled !== prevCountdownTrigger.pressureModeEnabled ||
    currentTrigger.hasEvaluation !== prevCountdownTrigger.hasEvaluation
  ) {
    setPrevCountdownTrigger(currentTrigger);
    setTimeLeft(!currentTrigger.pressureModeEnabled || currentTrigger.hasEvaluation ? null : 60);
  }

  // Pressure mode countdown — reset on new question or evaluation received
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!pressureModeEnabled || evaluation) {
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [currentQuestionId, pressureModeEnabled, evaluation]);

  useEffect(() => {
    if (currentQuestionId === null) {
      rollNextQuestion();
    }
  }, [currentQuestionId, rollNextQuestion]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [userAnswer]);

  return (
    <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
      <HelpDrawer isOpen={showHelp} onClose={() => setShowHelp(false)} pageTitle="The Arena" sections={ARENA_HELP} />
      <ViewHeader title="The Arena" onBack={() => setCurrentView('dashboard')} onHelp={() => setShowHelp(true)} />

      <button
        onClick={() => setCurrentView('behavioral')}
        className="w-full mb-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] uppercase tracking-widest rounded-2xl transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2"
      >
        🌟 Behavioral Interview Track (STAR)
      </button>

      {raidTickets > 0 && (
        <button
          onClick={startRaid}
          className="w-full mb-6 md:mb-8 py-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl shadow-sm transition-colors uppercase tracking-[0.2em] text-[10px] md:text-xs flex items-center justify-center gap-3 border border-rose-250/20 cursor-pointer"
        >
          ☠️ Start Boss Raid (Consumes 🎟️)
        </button>
      )}

      {currentFocus > 0 ? (
        <div className="w-full relative animate-in slide-in-from-bottom-4 duration-500">
          {/* Pressure Mode toggle */}
          <button
            onClick={() => setPressureModeEnabled(!pressureModeEnabled)}
            className={`w-full mb-2 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-xl border transition-all cursor-pointer ${
              pressureModeEnabled
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200'
            }`}
          >
            {pressureModeEnabled ? '🔥 Pressure Mode ON — 60s Timer Active' : '⚡ Enable Pressure Mode (+stress training)'}
          </button>

          {/* Target Mode button */}
          {targetRole && (() => {
            const role = ROLES.find(r => r.id === targetRole);
            if (!role) return null;
            const isActive = role.categories.every(c => selectedCategories.includes(c)) && selectedCategories.length === role.categories.length;
            return (
              <button
                onClick={() => setSelectedCategories(isActive ? [] : role.categories)}
                className={`w-full mb-2 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                🎯 {isActive ? '✓ Target Mode Active' : `Activate Target Mode: ${role.label}`}
              </button>
            );
          })()}

          {/* Active Disciplines Indicator */}
          <div className="w-full mb-3.5 px-1 flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-slate-400">
            <span>Disciplines:</span>
            {selectedCategories.length === 0 ? (
              <span className="bg-slate-50 text-slate-500 px-2.5 py-0.5 border border-slate-200 rounded-lg">
                All
              </span>
            ) : (
              selectedCategories.map(cat => (
                <span key={cat} className="bg-blue-50 text-blue-600 px-2.5 py-0.5 border border-blue-200/60 rounded-lg">
                  {cat}
                </span>
              ))
            )}
          </div>

          <div className="relative bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-md">
            <div className="mb-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="bg-blue-50 text-blue-700 px-2.5 py-1 border border-blue-200/60 rounded truncate max-w-[120px]">
                {currentQuestion?.topic}
              </span>
              <div className="flex items-center gap-2">
                {currentQuestion && clearedQuestions.includes(currentQuestion.id.toString()) ? (
                  <span className="text-emerald-700 text-[8px] border border-emerald-250 bg-emerald-50 px-2 py-0.5 rounded-full whitespace-nowrap">
                    ✓ Cleared (+5 💎)
                  </span>
                ) : (
                  <span className="text-cyan-700 text-[8px] border border-cyan-250 bg-cyan-50 px-2 py-0.5 rounded-full whitespace-nowrap animate-pulse">
                    ✨ First-Clear (+50 💎)
                  </span>
                )}
                <span className="text-slate-400 whitespace-nowrap font-bold">Tier {currentQuestion?.minLevel}</span>
              </div>
            </div>
            <h2 className="text-lg md:text-xl font-bold leading-relaxed mb-6 text-slate-800">{currentQuestion?.question}</h2>

            {!evaluation ? (
              <div className="space-y-4 relative">
                <div className="relative">
                  <textarea
                    ref={textareaRef}
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Ваш ответ..."
                    disabled={isAnalyzing}
                    className="w-full h-32 md:h-40 bg-white border border-slate-300 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all resize-none"
                  />
                  <VoiceInputButton
                    voiceState={voiceState}
                    isProcessingChunk={isProcessingChunk}
                    recordingSeconds={recordingSeconds}
                    error={voiceError}
                    onToggle={voiceState === 'recording' ? stopRecording : startRecording}
                    voiceEngine={voiceEngine}
                    className="absolute bottom-4 right-4"
                  />
                </div>

                {pressureModeEnabled && timeLeft !== null && (
                  <div className={`text-center text-[10px] font-black uppercase tracking-widest py-1.5 rounded-lg transition-all ${
                    timeLeft === 0 ? 'bg-rose-50 text-rose-600 animate-pulse border border-rose-200' :
                    timeLeft <= 15 ? 'bg-amber-50 text-amber-600 animate-pulse border border-amber-200' :
                    'bg-slate-50 text-slate-500 border border-slate-200'
                  }`}>
                    {timeLeft === 0 ? "⏰ Time's up! Submit your answer" : `⏱ ${timeLeft}s remaining`}
                  </div>
                )}

                <button
                  onClick={handleEvaluate}
                  disabled={isAnalyzing || !userAnswer.trim()}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm disabled:opacity-40 disabled:bg-slate-200"
                >
                  {isAnalyzing ? "Oracle is analyzing..." : "Submit to Oracle"}
                </button>

                <button
                  onClick={skipCurrentQuestion}
                  disabled={isAnalyzing}
                  className="w-full mt-3 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl transition-all uppercase tracking-widest text-xs cursor-pointer border border-slate-300 disabled:opacity-40"
                >
                  Skip Question
                </button>

                {(voiceError || oracleError) && (
                  <div className="mt-4 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl animate-in fade-in">
                    {voiceError ? `Voice Error: ${voiceError}` : oracleError}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 p-4 md:p-6 bg-slate-55 border border-slate-200 rounded-xl">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-2xl md:text-3xl font-black text-blue-600">{evaluation.score}%</div>
                  <div className="text-slate-600 text-[10px] md:text-sm italic leading-snug">{evaluation.feedback}</div>
                </div>

                {techDebt >= TECH_DEBT_THRESHOLD ? (
                  <TechDebtWarning techDebt={techDebt} threshold={TECH_DEBT_THRESHOLD} />
                ) : (
                  <>
                    {evaluation.score >= SCORE_PERFECT_THRESHOLD ? (
                      currentQuestion && clearedQuestions.includes(currentQuestion.id.toString()) ? (
                        <div className="mb-4 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-[8px] md:text-[10px] font-bold text-emerald-700 uppercase tracking-widest text-center animate-pulse">
                          💎 +5 Crystals Earned! (Perfect mastery)
                        </div>
                      ) : (
                        <div className="mb-4 p-2.5 bg-cyan-50 border border-cyan-200 rounded-lg text-[8px] md:text-[10px] font-bold text-cyan-700 uppercase tracking-widest text-center animate-bounce shadow-sm">
                          ✨ +50 Crystals! First-Clear Seed Reward! ✨
                        </div>
                      )
                    ) : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? (
                      <div className="mb-4 p-2 bg-blue-50 border border-blue-200 rounded-lg text-[8px] md:text-[10px] font-bold text-blue-700 uppercase tracking-widest text-center animate-pulse">
                        💎 +2 Crystals Earned! (Acceptable mastery)
                      </div>
                    ) : (
                      <div className="mb-4 p-2 bg-slate-105 border border-slate-200 rounded-lg text-[8px] md:text-[10px] font-bold text-slate-600 uppercase tracking-widest text-center">
                        ⚠️ +0 Crystals. Try harder for better rewards!
                      </div>
                    )}
                  </>
                )}

                {mentorExplanation && (
                  <div className="mb-4 bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-400"></div>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <h4 className="font-semibold text-indigo-900 text-sm uppercase tracking-wider">Tech Lead's Note</h4>
                    </div>
                    
                    <div className="text-slate-700 leading-relaxed text-sm [&>p]:mb-2 [&>strong]:font-semibold [&>strong]:text-indigo-950 [&_code]:bg-indigo-100/50 [&_code]:text-indigo-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:text-[0.85em] [&_code]:font-mono">
                      <ReactMarkdown>{mentorExplanation}</ReactMarkdown>
                    </div>
                  </div>
                )}

                {expInfo && expInfo.multiplier > 1 && (
                  <div className="mb-4 text-[8px] md:text-[10px] text-slate-400 uppercase tracking-widest flex justify-between px-1 font-bold">
                    <span>Base: {expInfo.baseExp}</span>
                    <span>Buffs: x{expInfo.multiplier.toFixed(1)}</span>
                    <span className="text-blue-600 font-black">Total: +{expInfo.finalExp}</span>
                  </div>
                )}

                <button
                  onClick={handleClaim}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs md:text-sm cursor-pointer shadow-sm"
                >
                  Claim EXP & Next
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <FocusIndicator
          description="Your mind is exhausted (0/40 Focus). Rest or visit the tavern to recover."
          onVisitTavern={() => setCurrentView('tavern')}
        />
      )}
    </div>
  );
};
