import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { generateQuizExplanationWithOracle } from '../../../shared/api/oracle';

export function useQuizExplanation() {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const providers       = useGameStore(s => s.providers);

  const explain = useCallback(async (
    question: string,
    userAnswer: string,
    correctAnswer: string,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const text = await generateQuizExplanationWithOracle(
        question, userAnswer, correctAnswer,
        activeProviders, providerKeys, providers,
      );
      setExplanation(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Oracle connection failed');
    } finally {
      setLoading(false);
    }
  }, [activeProviders, providerKeys, providers]);

  const reset = useCallback(() => {
    setExplanation(null);
    setError(null);
  }, []);

  return { explain, explanation, loading, error, reset };
}
