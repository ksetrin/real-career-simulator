import { useState } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { selectCurrentQuestion, selectExpInfo } from '../../../entities/player/model/playerSlice';
import { selectCurrentFocus } from '../../../entities/economy/model/economySlice';
import { selectTechDebt } from '../../../entities/archive/model/archiveSlice';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import { filterRecentFocus } from '../../../entities/economy/lib/focusCalc';
import {
  SCORE_PERFECT_THRESHOLD,
  SCORE_ACCEPTABLE_THRESHOLD,
  CRYSTAL_REWARD_PERFECT,
  CRYSTAL_REWARD_ACCEPTABLE,
  TECH_DEBT_THRESHOLD,
  FIRST_CLEAR_CRYSTAL_BONUS,
  MAX_FOCUS_CAPACITY,
} from '../../../shared/constants/economy';
import type { Evaluation, ArchiveEntry } from '../../../shared/types';
import { getInitialSM2 } from '../../../entities/archive/lib/sm2';
import { getCurrentEvent } from '../../../entities/player/lib/weeklyEvent';

export const useEvaluateAnswer = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const userAnswer = useGameStore(s => s.userAnswer);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const exp = useGameStore(s => s.exp);
  const level = useGameStore(s => s.level);
  const skills = useGameStore(s => s.skills);
  const clearedQuestions = useGameStore(s => s.clearedQuestions);
  const focusHistory = useGameStore(s => s.focusHistory);
  const currentQuestionId = useGameStore(s => s.currentQuestionId);
  const inventory = useGameStore(s => s.inventory);
  const activeOffer = useGameStore(s => s.activeOffer);
  const archiveLogs = useGameStore(s => s.archiveLogs);
  const showLevelUp = useGameStore(s => s.showLevelUp);
  const currentFocus = useGameStore(selectCurrentFocus);
  const currentQuestion = useGameStore(selectCurrentQuestion);
  const selectedCategories = useGameStore(s => s.selectedCategories);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);

  const prestige = useGameStore(s => s.prestige);
  const applyEvaluationResult = useGameStore(s => s.actions.applyEvaluationResult);
  const recordTelemetry = useGameStore(s => s.actions.recordTelemetry);

  const expInfo = selectExpInfo({ evaluation, inventory, activeOffer, currentQuestionId, level, selectedCategories, unlockedSkills });

  const handleEvaluate = async () => {
    if (!userAnswer.trim() || currentFocus === 0) return;
    setIsAnalyzing(true);
    setError(null);
    setEvaluation(null);
    try {
      const result = await evaluateWithOracle(
        currentQuestion.question,
        currentQuestion.answer,
        userAnswer,
        activeProviders,
        providerKeys,
        providers,
        unlockedSkills
      );
      setEvaluation(result);
      const setMentorExplanation = useGameStore.getState().actions.setMentorExplanation;
      setMentorExplanation(result.mentorExplanation || null);
      recordTelemetry(result.providerId, result.tokens, result.score);
    } catch {
      setError('All Oracle connections failed. Configure a provider in Settings.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClaim = () => {
    if (!evaluation || !currentQuestion) return;
    const info = selectExpInfo({ evaluation, inventory, activeOffer, currentQuestionId, level, selectedCategories, unlockedSkills });
    if (!info) return;

    const { finalExp: baseExp } = info;
    const finalExp = Math.round(baseExp * (1 + prestige * 0.1));
    const category = currentQuestion.category;

    const initialSM2 = evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD
      ? getInitialSM2(evaluation.score)
      : null;

    const entry: ArchiveEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      type: 'legendary',
      title: currentQuestion.topic,
      category: currentQuestion.category,
      score: evaluation.score,
      ...(initialSM2 && {
        nextReviewDate: initialSM2.nextReviewDate,
        reviewInterval: initialSM2.interval,
        reviewEaseFactor: initialSM2.easeFactor,
        reviewStreak: initialSM2.reviewStreak,
      }),
      details: {
        question: currentQuestion.question,
        answer: currentQuestion.answer,
        userAnswer,
        feedback: evaluation.feedback,
        mentorExplanation: evaluation.mentorExplanation,
      },
    };

    const newArchiveLogs = [entry, ...archiveLogs];

    let expAfter = exp + finalExp;
    let levelAfter = level;
    let levelUpState = showLevelUp;
    if (expAfter >= 100) { expAfter -= 100; levelAfter += 1; levelUpState = true; }

    const newSkills = { ...skills };
    const sk = newSkills[category] || { level: 1, exp: 0 };
    let nExp = sk.exp + finalExp;
    let nLvl = sk.level;
    if (nExp >= 100) { nLvl += 1; nExp -= 100; }
    newSkills[category] = { level: nLvl, exp: nExp };

    let crystalReward = 0;
    const newClearedQuestions = [...clearedQuestions];

    if (selectTechDebt({ archiveLogs: newArchiveLogs }) < TECH_DEBT_THRESHOLD) {
      if (evaluation.score >= SCORE_PERFECT_THRESHOLD) {
        const qIdStr = currentQuestion.id.toString();
        if (!newClearedQuestions.includes(qIdStr)) {
          crystalReward = FIRST_CLEAR_CRYSTAL_BONUS;
          newClearedQuestions.push(qIdStr);
        } else {
          crystalReward = CRYSTAL_REWARD_PERFECT;
        }
      } else if (evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD) {
        crystalReward = CRYSTAL_REWARD_ACCEPTABLE;
      }
    }

    const newFocusHistory = [...filterRecentFocus(focusHistory), Date.now()].slice(-MAX_FOCUS_CAPACITY);

    const eventMultiplier = getCurrentEvent().crystalMultiplier;
    const finalCrystalReward = crystalReward > 0 ? Math.round(crystalReward * eventMultiplier) : 0;

    applyEvaluationResult({
      entry,
      expAfter,
      levelAfter,
      showLevelUp: levelUpState,
      skills: newSkills,
      crystalReward: finalCrystalReward,
      clearedQuestions: newClearedQuestions,
      focusHistory: newFocusHistory,
    });

    setEvaluation(null);
  };

  return { isAnalyzing, evaluation, error, expInfo, handleEvaluate, handleClaim, setEvaluation };
};
