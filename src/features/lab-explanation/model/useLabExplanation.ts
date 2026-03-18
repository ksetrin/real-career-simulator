import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { useSessionStore } from '../../../shared/store/useSessionStore';
import { teachConceptWithOracle } from '../../../shared/api/oracle';
import type { ConceptNode } from '../../../data/conceptTree';
import type { Question } from '../../../shared/types';

export function useLabExplanation() {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const activeProviders       = useGameStore(s => s.activeProviders);
  const providerKeys          = useGameStore(s => s.providerKeys);
  const providers             = useGameStore(s => s.providers);
  const setConceptExplanation = useSessionStore(s => s.setConceptExplanation);

  const generate = useCallback(async (
    concept: ConceptNode,
    question: Question | undefined,
    userInput: string,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const text = await teachConceptWithOracle(
        concept.label,
        concept.description,
        question?.question ?? concept.description,
        question?.answer  ?? '',
        userInput,
        activeProviders,
        providerKeys,
        providers,
      );
      setConceptExplanation(concept.id, text);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Oracle connection failed');
    } finally {
      setLoading(false);
    }
  }, [activeProviders, providerKeys, providers, setConceptExplanation]);

  return { generate, loading, error };
}
