import { useState } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import { getTargetGrade } from '../../../shared/constants/gradeSystem';
import { SCORE_ACCEPTABLE_THRESHOLD, REFACTOR_GOLD_REWARD } from '../../../shared/constants/economy';
import type { Evaluation, ArchiveEntry } from '../../../shared/types';

export const useRefactorArchive = () => {
  const [isRefactoringAnalyzing, setIsRefactoringAnalyzing] = useState(false);
  const [refactorEvaluation, setRefactorEvaluation] = useState<Evaluation | null>(null);
  const [refactorError, setRefactorError] = useState<string | null>(null);

  const archiveLogs = useGameStore(s => s.archiveLogs);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const currentGrade = useGameStore(s => s.currentGrade);

  const applyRefactorResult = useGameStore(s => s.actions.applyRefactorResult);
  const addGold = useGameStore(s => s.actions.addGold);
  const recordTelemetry = useGameStore(s => s.actions.recordTelemetry);

  const refactorEvaluate = async (logId: string, newAnswer: string) => {
    const log = archiveLogs.find((l: ArchiveEntry) => l.id === logId);
    if (!log || !log.details.question) return;

    setIsRefactoringAnalyzing(true);
    setRefactorError(null);
    setRefactorEvaluation(null);

    try {
      const result = await evaluateWithOracle(
        log.details.question,
        log.details.answer ?? '',
        newAnswer,
        activeProviders,
        providerKeys,
        providers,
        [],
        getTargetGrade(currentGrade),
      );
      setRefactorEvaluation(result);
      recordTelemetry(result.providerId, result.tokens, result.score);

      if (result.score >= SCORE_ACCEPTABLE_THRESHOLD) {
        applyRefactorResult(logId, result.score, newAnswer);
        addGold(REFACTOR_GOLD_REWARD);
      }
    } catch {
      setRefactorError('All Oracle connections failed. Configure a provider in Settings.');
    } finally {
      setIsRefactoringAnalyzing(false);
    }
  };

  return { isRefactoringAnalyzing, refactorEvaluation, refactorError, setRefactorEvaluation, refactorEvaluate };
};
