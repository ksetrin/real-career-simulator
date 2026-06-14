import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateLabExamWithOracle } from '../../../shared/api/oracle';
import { getTargetGrade } from '../../../shared/constants/gradeSystem';

export function useLabExam() {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const providers       = useGameStore(s => s.providers);
  const currentGrade    = useGameStore(s => s.currentGrade);

  const setConceptExamResult = useGameStore(s => s.actions.setConceptExamResult);
  const resetConceptExamResult = useGameStore(s => s.actions.resetConceptExamResult);
  const addConceptExamHistoryEntry = useGameStore(s => s.actions.addConceptExamHistoryEntry);
  const addArchiveEntry = useGameStore(s => s.actions.addArchiveEntry);

  const evaluate = useCallback(async (
    conceptId: string,
    question: string,
    userAnswer: string,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const evaluation = await evaluateLabExamWithOracle(
        question,
        userAnswer,
        activeProviders,
        providerKeys,
        providers,
        getTargetGrade(currentGrade),
      );
      setConceptExamResult(conceptId, {
        userAnswer,
        score: evaluation.score,
        feedback: evaluation.feedback,
        mentorExplanation: evaluation.mentorExplanation ?? '',
        rubric: evaluation.rubric,
      });
      addConceptExamHistoryEntry(conceptId, {
        date: new Date().toISOString(),
        userAnswer,
        score: evaluation.score,
        feedback: evaluation.feedback,
      });
      addArchiveEntry({
        id: `cexam-${conceptId}-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'concept',
        title: question.length > 70 ? question.slice(0, 70) + '…' : question,
        category: conceptId,
        score: evaluation.score,
        ...(evaluation.demonstratedGrade && { demonstratedGrade: evaluation.demonstratedGrade }),
        details: {
          question,
          userAnswer,
          feedback: evaluation.feedback,
        },
      });
      return evaluation;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Oracle connection failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, [activeProviders, providerKeys, providers, currentGrade, setConceptExamResult, addConceptExamHistoryEntry, addArchiveEntry]);

  const reset = useCallback((conceptId: string) => {
    resetConceptExamResult(conceptId);
    setError(null);
  }, [resetConceptExamResult]);

  return { evaluate, loading, error, reset };
}
