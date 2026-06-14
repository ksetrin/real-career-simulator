import { useState, useEffect } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateWithOracle, generateDetailedExplanationWithOracle } from '../../../shared/api/oracle';
import { getTargetGrade } from '../../../shared/constants/gradeSystem';
import {
  getTodayDateStr,
  getQuestionOfTheDay,
  isWithinBonusWindow,
} from '../../../entities/player/lib/dailyChallenge';
import {
  DAILY_CHALLENGE_BONUS_GOLD,
  DAILY_CHALLENGE_STANDARD_GOLD,
} from '../../../shared/constants/economy';
import type { Evaluation } from '../../../shared/types';
import questionsData from '../../../data/questions/index';
import type { Question } from '../../../shared/types';
import { LEARNING_PATHS } from '../../../data/learningPaths';

export const useDailyChallenge = () => {
  const dailyChallengeDate = useGameStore(s => s.dailyChallengeDate);
  const dailyChallengeCompleted = useGameStore(s => s.dailyChallengeCompleted);
  const dailyChallengeStreak = useGameStore(s => s.dailyChallengeStreak);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);
  const currentGrade = useGameStore(s => s.currentGrade);
  const activeLearningPathId = useGameStore(s => s.activeLearningPathId);
  const learningPathProgress = useGameStore(s => s.learningPathProgress);

  const completeDailyChallenge = useGameStore(s => s.actions.completeDailyChallenge);
  const checkDailyChallengeReset = useGameStore(s => s.actions.checkDailyChallengeReset);
  const recordTelemetry = useGameStore(s => s.actions.recordTelemetry);
  const setDailyChallengeEvaluationAction = useGameStore(s => s.actions.setDailyChallengeEvaluation);
  const addArchiveEntry = useGameStore(s => s.actions.addArchiveEntry);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluationLocal, setEvaluationLocal] = useState<Evaluation | null>(() => {
    const state = useGameStore.getState();
    return state.dailyChallengeCompleted ? null : (state.dailyChallengeEvaluation ?? null);
  });
  const [error, setError] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState(() => {
    const state = useGameStore.getState();
    return state.dailyChallengeCompleted ? '' : state.dailyChallengeUserAnswer;
  });

  const evaluation = evaluationLocal;
  const setEvaluation = (e: Evaluation | null, answer: string = '') => {
    setEvaluationLocal(e);
    setDailyChallengeEvaluationAction(e, answer);
  };

  useEffect(() => {
    checkDailyChallengeReset();
  }, [checkDailyChallengeReset]);

  // Derive milestone categories from active learning path
  const activePath = activeLearningPathId
    ? LEARNING_PATHS.find(p => p.id === activeLearningPathId)
    : null;
  const milestoneIdx = activeLearningPathId
    ? (learningPathProgress[activeLearningPathId] ?? 0)
    : 0;
  const milestoneCategories = activePath?.milestones[milestoneIdx]?.categories ?? [];

  const today = getTodayDateStr();
  const allQuestions = questionsData as Question[];
  const question = getQuestionOfTheDay(today, allQuestions, milestoneCategories.length > 0 ? milestoneCategories : undefined);

  const isBonus = isWithinBonusWindow() && !dailyChallengeCompleted;
  const goldReward = isBonus ? DAILY_CHALLENGE_BONUS_GOLD : DAILY_CHALLENGE_STANDARD_GOLD;

  const handleEvaluate = async () => {
    if (!userAnswer.trim() || !question) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await evaluateWithOracle(
        question.question,
        question.answer,
        userAnswer,
        activeProviders,
        providerKeys,
        providers,
        unlockedSkills,
        getTargetGrade(currentGrade),
      );
      setEvaluation(result, userAnswer);
      recordTelemetry(result.providerId, result.tokens, result.score);
    } catch {
      setError('All Oracle connections failed. Configure a provider in Settings.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDontKnowChallenge = async () => {
    if (!question || evaluation || isAnalyzing) return;
    setIsAnalyzing(true);
    setError(null);
    setUserAnswer('Я не знаю');

    let explanation: string;
    try {
      explanation = await generateDetailedExplanationWithOracle(
        question.question,
        question.answer,
        activeProviders,
        providerKeys,
        providers
      );
    } catch (err) {
      console.warn('[useDailyChallenge] Failed to get explanation from Oracle:', err);
      explanation = `### Подробный разбор темы:\n\n${question.answer}\n\n*(Получено из локальной базы знаний из-за отсутствия подключения к Oracle)*`;
    }

    setEvaluation({
      score: 0,
      feedback: "Вы выбрали вариант 'Я не знаю'. Вопрос отправлен в ваш архив и добавлен в очередь интервального повторения (Tech Debt). Внимательно изучите разбор темы ниже, чтобы ответить правильно в следующий раз!",
      mentorExplanation: explanation,
    }, 'Я не знаю');
    
    setIsAnalyzing(false);
  };

  const handleClaim = () => {
    if (!evaluation) return;
    if (question && userAnswer.trim()) {
      addArchiveEntry({
        id: `daily-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'daily',
        title: question.question.length > 70 ? question.question.slice(0, 70) + '…' : question.question,
        category: question.category ?? 'Daily',
        score: evaluation.score,
        rubric: evaluation.rubric,
        details: {
          question: question.question,
          answer: question.answer,
          userAnswer,
          feedback: evaluation.feedback,
        },
      });
    }
    completeDailyChallenge(goldReward);
    setEvaluationLocal(null);
    setDailyChallengeEvaluationAction(null, '');
    setUserAnswer('');
  };

  return {
    question,
    milestoneCategories,
    isCompleted: dailyChallengeCompleted,
    challengeDate: dailyChallengeDate,
    streak: dailyChallengeStreak,
    isBonus,
    goldReward,
    isAnalyzing,
    evaluation,
    error,
    userAnswer,
    setUserAnswer,
    setEvaluation,
    handleEvaluate,
    handleClaim,
    handleDontKnowChallenge,
  };
};
