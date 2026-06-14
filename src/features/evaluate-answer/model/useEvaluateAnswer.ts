import { useState, useEffect } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { useSessionStore } from '../../../shared/store/useSessionStore';
import { selectCurrentQuestion, selectExpInfo } from '../../../entities/player/model/playerSlice';
import { selectSkillEffects } from '../../../entities/skills';
import { selectCurrentFocus } from '../../../entities/economy/model/economySlice';
import { selectTechDebt } from '../../../entities/archive/model/archiveSlice';
import { evaluateWithOracle, generateHintWithOracle, generateDetailedExplanationWithOracle } from '../../../shared/api/oracle';
import { filterRecentFocus } from '../../../entities/economy/lib/focusCalc';
import {
  SCORE_PERFECT_THRESHOLD,
  SCORE_ACCEPTABLE_THRESHOLD,
  TECH_DEBT_THRESHOLD,
  FIRST_CLEAR_GOLD_BONUS,
  GOLD_REWARD_PERFECT,
  GOLD_REWARD_ACCEPTABLE,
  MAX_FOCUS_CAPACITY,
  EXP_PER_LEVEL,
  SKILL_EXP_PER_LEVEL,
  PRESTIGE_EXP_BONUS_PER_LEVEL,
  CRYPTO_REWARD_PERFECT,
  CRYPTO_REWARD_ACCEPTABLE,
  CRYPTO_REWARD_FAILURE,
  CRYPTO_REWARD_LEVEL_UP,
  CRYPTO_BOOTCAMP_MULTIPLIER,
  CRYPTO_BOOTCAMP_THRESHOLD,
  EXP_MULTIPLIER_FIRST_ANSWER,
  EXP_MULTIPLIER_REPEATED,
  EXP_MULTIPLIER_ABOVE_GRADE,
  EXP_MULTIPLIER_AT_GRADE,
  EXP_MULTIPLIER_BELOW_GRADE,
} from '../../../shared/constants/economy';
import { GRADE_TIER, getTargetGrade } from '../../../shared/constants/gradeSystem';
import type { Evaluation, ArchiveEntry } from '../../../shared/types';
import { getInitialSM2 } from '../../../entities/archive/lib/sm2';
import { getCurrentEvent } from '../../../entities/player/lib/weeklyEvent';

export const useEvaluateAnswer = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [hintText, setHintText] = useState<string | null>(null);
  const [hintError, setHintError] = useState<string | null>(null);

  const userAnswer = useGameStore(s => s.userAnswer);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const setPendingArenaEvaluation = useGameStore(s => s.actions.setPendingArenaEvaluation);
  const exp = useGameStore(s => s.exp);
  const level = useGameStore(s => s.level);
  const skills = useGameStore(s => s.skills);
  const clearedQuestions = useGameStore(s => s.clearedQuestions);
  const focusHistory = useGameStore(s => s.focusHistory);
  const currentQuestionId = useGameStore(s => s.currentQuestionId);

  const [evaluation, setEvaluationLocal] = useState<Evaluation | null>(() => {
    // Direct state read bypasses React render cycle — store is always hydrated at this point
    const state = useGameStore.getState();
    const pending = state.pendingArenaEvaluation;
    const qId = state.currentQuestionId;
    return (pending?.questionId === qId && qId !== null) ? pending.evaluation : null;
  });

  const setEvaluation = (e: Evaluation | null) => {
    setEvaluationLocal(e);
    if (e === null) {
      setPendingArenaEvaluation(null);
    }
  };
  const inventory = useGameStore(s => s.inventory);
  const activeOffer = useGameStore(s => s.activeOffer);
  const archiveLogs = useGameStore(s => s.archiveLogs);
  const showLevelUp = useGameStore(s => s.showLevelUp);
  const currentFocus = useGameStore(selectCurrentFocus);
  const currentQuestion = useGameStore(selectCurrentQuestion);
  const selectedCategories = useGameStore(s => s.selectedCategories);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);
  const prestige = useGameStore(s => s.prestige);
  const currentGrade = useGameStore(s => s.currentGrade);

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
        unlockedSkills,
        getTargetGrade(currentGrade)
      );
      setEvaluationLocal(result);
      if (currentQuestionId) setPendingArenaEvaluation({ questionId: currentQuestionId, evaluation: result });
      const setMentorExplanation = useSessionStore.getState().setMentorExplanation;
      setMentorExplanation(result.mentorExplanation || null);
      recordTelemetry(result.providerId, result.tokens, result.score);

      import('../../../shared/utils/soundEffects').then(({ sound }) => {
        if (result.score >= SCORE_ACCEPTABLE_THRESHOLD) {
          sound.playSuccess();
        } else {
          sound.playFailure();
        }
      });
    } catch {
      setError('All Oracle connections failed. Configure a provider in Settings.');
      import('../../../shared/utils/soundEffects').then(({ sound }) => sound.playFailure());
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClaim = () => {
    if (!evaluation || !currentQuestion) return;
    const info = selectExpInfo({ evaluation, inventory, activeOffer, currentQuestionId, level, selectedCategories, unlockedSkills });
    if (!info) return;

    const { finalExp: baseExp } = info;

    // ── EXP diminishing-return multipliers (grade system) ─────────────────
    // History: penalise answering the same question repeatedly
    const isRepeated = archiveLogs.some(
      (e) =>
        e.type === 'legendary' &&
        (e.questionId !== undefined
          ? String(e.questionId) === String(currentQuestion.id)
          : e.details.question === currentQuestion.question),
    );
    const historyMult = isRepeated ? EXP_MULTIPLIER_REPEATED : EXP_MULTIPLIER_FIRST_ANSWER;

    // Tier vs grade: reward tackling harder material, penalise farming easy questions
    const questionTier = currentQuestion.minLevel ?? 1;
    const gradeTier = GRADE_TIER[currentGrade];
    const tierMult =
      questionTier < gradeTier
        ? EXP_MULTIPLIER_BELOW_GRADE
        : questionTier > gradeTier
        ? EXP_MULTIPLIER_ABOVE_GRADE
        : EXP_MULTIPLIER_AT_GRADE;

    const finalExp = Math.round(
      baseExp * historyMult * tierMult * (1 + prestige * PRESTIGE_EXP_BONUS_PER_LEVEL),
    );
    const category = currentQuestion.category;

    const initialSM2 = evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD
      ? getInitialSM2(evaluation.score)
      : null;

    const entry: ArchiveEntry = {
      id: crypto.randomUUID(),
      questionId: currentQuestion.id,
      minLevel: currentQuestion.minLevel ?? 1,
      date: new Date().toISOString(),
      type: 'legendary',
      title: currentQuestion.topic,
      category: currentQuestion.category,
      score: evaluation.score,
      ...(evaluation.rubric && { rubric: evaluation.rubric }),
      ...(evaluation.demonstratedGrade && { demonstratedGrade: evaluation.demonstratedGrade }),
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
    if (expAfter >= EXP_PER_LEVEL) { expAfter -= EXP_PER_LEVEL; levelAfter += 1; levelUpState = true; }

    const newSkills = { ...skills };
    const sk = newSkills[category] || { level: 1, exp: 0 };
    let nExp = sk.exp + finalExp;
    let nLvl = sk.level;
    if (nExp >= SKILL_EXP_PER_LEVEL) { nLvl += 1; nExp -= SKILL_EXP_PER_LEVEL; }
    newSkills[category] = { level: nLvl, exp: nExp };

    // ─── Gold reward ──────────────────────────────────────────────────────────
    let goldReward = 0;
    const newClearedQuestions = [...clearedQuestions];

    if (selectTechDebt({ archiveLogs: newArchiveLogs }) < TECH_DEBT_THRESHOLD) {
      if (evaluation.score >= SCORE_PERFECT_THRESHOLD) {
        const qIdStr = currentQuestion.id.toString();
        if (!newClearedQuestions.includes(qIdStr)) {
          goldReward = FIRST_CLEAR_GOLD_BONUS;
          newClearedQuestions.push(qIdStr);
        } else {
          goldReward = GOLD_REWARD_PERFECT;
        }
      } else if (evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD) {
        goldReward = GOLD_REWARD_ACCEPTABLE;
      }
    }

    const eventMultiplier = getCurrentEvent().cryptoMultiplier;
    const { goldBoost } = selectSkillEffects(unlockedSkills);
    const finalGoldReward = goldReward > 0 ? Math.round(goldReward * eventMultiplier * goldBoost) : 0;

    // ─── Crypto reward ────────────────────────────────────────────────────────
    let baseCrypto: number;
    if (evaluation.score >= SCORE_PERFECT_THRESHOLD) baseCrypto = CRYPTO_REWARD_PERFECT;
    else if (evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD) baseCrypto = CRYPTO_REWARD_ACCEPTABLE;
    else baseCrypto = CRYPTO_REWARD_FAILURE;

    const isBootcamp = archiveLogs.length < CRYPTO_BOOTCAMP_THRESHOLD;
    let finalCryptoReward = isBootcamp ? baseCrypto * CRYPTO_BOOTCAMP_MULTIPLIER : baseCrypto;
    if (levelUpState && !showLevelUp) finalCryptoReward += CRYPTO_REWARD_LEVEL_UP;

    const newFocusHistory = [...filterRecentFocus(focusHistory), Date.now()].slice(-MAX_FOCUS_CAPACITY);

    applyEvaluationResult({
      entry,
      expAfter,
      levelAfter,
      showLevelUp: levelUpState,
      skills: newSkills,
      goldReward: finalGoldReward,
      cryptoReward: finalCryptoReward,
      clearedQuestions: newClearedQuestions,
      focusHistory: newFocusHistory,
    });

    setEvaluationLocal(null);
    setPendingArenaEvaluation(null);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHintText(null);
    setHintError(null);
  }, [currentQuestionId]);

  const handleGetHint = async () => {
    if (!currentQuestion) return;
    setIsHintLoading(true);
    setHintError(null);
    setHintText(null);
    try {
      const hint = await generateHintWithOracle(
        currentQuestion.question,
        currentQuestion.answer,
        activeProviders,
        providerKeys,
        providers
      );
      setHintText(hint);
    } catch (err) {
      console.warn('[useEvaluateAnswer] Failed to get hint from Oracle:', err);
      setHintText(
        `<Icons.Brain /> Наводящий ориентир: тема "${currentQuestion.topic}". Попробуйте сфокусироваться на ключевых терминах и механике работы под капотом, описывающих "${currentQuestion.question}".`
      );
    } finally {
      setIsHintLoading(false);
    }
  };

  const handleIDontKnow = async () => {
    if (currentFocus === 0 || !currentQuestion) return;
    setIsAnalyzing(true);
    setError(null);
    setEvaluation(null);
    
    let explanation: string;
    try {
      explanation = await generateDetailedExplanationWithOracle(
        currentQuestion.question,
        currentQuestion.answer,
        activeProviders,
        providerKeys,
        providers
      );
    } catch (err) {
      console.warn('[useEvaluateAnswer] Failed to get explanation from Oracle:', err);
      explanation = `### Подробный разбор темы:\n\n${currentQuestion.answer}\n\n*(Получено из локальной базы знаний из-за отсутствия подключения к Oracle)*`;
    }

    const mockEval: Evaluation = {
      score: 0,
      feedback: "Вы выбрали вариант 'Я не знаю'. Вопрос отправлен в ваш архив и добавлен в очередь интервального повторения (Tech Debt). Внимательно изучите разбор темы ниже, чтобы ответить правильно в следующий раз!",
      mentorExplanation: explanation,
      providerId: 'local/oracle'
    };

    setEvaluationLocal(mockEval);
    if (currentQuestionId) setPendingArenaEvaluation({ questionId: currentQuestionId, evaluation: mockEval });
    const setMentorExplanation = useSessionStore.getState().setMentorExplanation;
    setMentorExplanation(explanation);
    setIsAnalyzing(false);
  };

  return {
    isAnalyzing,
    evaluation,
    error,
    expInfo,
    handleEvaluate,
    handleClaim,
    setEvaluation,
    isHintLoading,
    hintText,
    hintError,
    handleGetHint,
    handleIDontKnow
  };
};
