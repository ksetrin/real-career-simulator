import { useState, useEffect } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import {
  getTodayDateStr,
  getQuestionOfTheDay,
  isWithinBonusWindow,
} from '../../../entities/player/lib/dailyChallenge';
import {
  DAILY_CHALLENGE_BONUS_CRYSTALS,
  DAILY_CHALLENGE_STANDARD_CRYSTALS,
} from '../../../shared/constants/economy';
import type { Evaluation } from '../../../shared/types';
import questionsData from '../../../data/questions';
import type { Question } from '../../../shared/types';

export const useDailyChallenge = () => {
  const dailyChallengeDate = useGameStore(s => s.dailyChallengeDate);
  const dailyChallengeCompleted = useGameStore(s => s.dailyChallengeCompleted);
  const dailyChallengeStreak = useGameStore(s => s.dailyChallengeStreak);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);

  const completeDailyChallenge = useGameStore(s => s.actions.completeDailyChallenge);
  const checkDailyChallengeReset = useGameStore(s => s.actions.checkDailyChallengeReset);
  const recordTelemetry = useGameStore(s => s.actions.recordTelemetry);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState('');

  useEffect(() => {
    checkDailyChallengeReset();
  }, [checkDailyChallengeReset]);

  const today = getTodayDateStr();
  const allQuestions = questionsData as Question[];
  const question = getQuestionOfTheDay(today, allQuestions);

  const isBonus = isWithinBonusWindow() && !dailyChallengeCompleted;
  const crystalReward = isBonus ? DAILY_CHALLENGE_BONUS_CRYSTALS : DAILY_CHALLENGE_STANDARD_CRYSTALS;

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
      );
      setEvaluation(result);
      recordTelemetry(result.providerId, result.tokens, result.score);
    } catch {
      setError('All Oracle connections failed. Configure a provider in Settings.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClaim = () => {
    if (!evaluation) return;
    completeDailyChallenge(crystalReward);
    setEvaluation(null);
    setUserAnswer('');
  };

  return {
    question,
    isCompleted: dailyChallengeCompleted,
    challengeDate: dailyChallengeDate,
    streak: dailyChallengeStreak,
    isBonus,
    crystalReward,
    isAnalyzing,
    evaluation,
    error,
    userAnswer,
    setUserAnswer,
    handleEvaluate,
    handleClaim,
  };
};
