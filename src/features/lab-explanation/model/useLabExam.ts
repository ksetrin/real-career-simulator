import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateLabExamWithOracle } from '../../../shared/api/oracle';
import type { Evaluation } from '../../../shared/types';

export function useLabExam() {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [result, setResult]   = useState<Evaluation | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const providers       = useGameStore(s => s.providers);

  const evaluate = useCallback(async (
    question: string,
    correctAnswer: string,
    userAnswer: string,
  ) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const evaluation = await evaluateLabExamWithOracle(
        question,
        correctAnswer,
        userAnswer,
        activeProviders,
        providerKeys,
        providers,
      );
      setResult(evaluation);
      return evaluation;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Oracle connection failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, [activeProviders, providerKeys, providers]);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { evaluate, loading, error, result, reset };
}
