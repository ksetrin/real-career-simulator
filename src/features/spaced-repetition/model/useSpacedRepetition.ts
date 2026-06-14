import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { selectReviewsDueToday } from '../../../entities/archive/model/archiveSlice';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import { getTargetGrade } from '../../../shared/constants/gradeSystem';
import type { ArchiveEntry, Evaluation } from '../../../shared/types';

export const useSpacedRepetition = () => {
  const archiveLogs = useGameStore(s => s.archiveLogs);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);
  const currentGrade = useGameStore(s => s.currentGrade);
  const scheduleReview = useGameStore(s => s.actions.scheduleReview);
  const recordTelemetry = useGameStore(s => s.actions.recordTelemetry);

  const reviewsDueToday = selectReviewsDueToday(archiveLogs);

  const [sessionQueue, setSessionQueue] = useState<ArchiveEntry[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [sessionComplete, setSessionComplete] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);

  const startSession = useCallback(() => {
    setSessionQueue([...reviewsDueToday]);
    setCurrentIdx(0);
    setEvaluation(null);
    setError(null);
    setUserAnswer('');
    setSessionComplete(false);
    setSessionStarted(true);
  }, [reviewsDueToday]);

  const currentEntry = sessionQueue[currentIdx] ?? null;

  const handleEvaluate = async () => {
    if (!userAnswer.trim() || !currentEntry?.details?.question) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await evaluateWithOracle(
        currentEntry.details.question,
        currentEntry.details.answer ?? '',
        userAnswer,
        activeProviders,
        providerKeys,
        providers,
        unlockedSkills,
        getTargetGrade(currentGrade),
      );
      setEvaluation(result);
      recordTelemetry(result.providerId, result.tokens, result.score);
    } catch {
      setError('All Oracle connections failed. Configure a provider in Settings.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClaim = useCallback(() => {
    if (!evaluation || !currentEntry) return;
    scheduleReview(currentEntry.id, evaluation.score);
    setEvaluation(null);
    setUserAnswer('');
    setError(null);
    if (currentIdx + 1 >= sessionQueue.length) {
      setSessionComplete(true);
    } else {
      setCurrentIdx(i => i + 1);
    }
  }, [evaluation, currentEntry, currentIdx, sessionQueue.length, scheduleReview]);

  return {
    reviewsDueCount: reviewsDueToday.length,
    sessionQueue,
    currentEntry,
    currentIdx,
    isAnalyzing,
    evaluation,
    error,
    userAnswer,
    setUserAnswer,
    sessionComplete,
    sessionStarted,
    startSession,
    handleEvaluate,
    handleClaim,
  };
};
