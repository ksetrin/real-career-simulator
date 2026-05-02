import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { askConceptFollowUpWithOracle } from '../../../shared/api/oracle';

export function useLabFollowUp() {
  const [input, setInput]   = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeProviders        = useGameStore(s => s.activeProviders);
  const providerKeys           = useGameStore(s => s.providerKeys);
  const providers              = useGameStore(s => s.providers);
  const setConceptSelfAssessment = useGameStore(s => s.actions.setConceptSelfAssessment);

  const ask = useCallback(async (
    conceptId: string,
    conceptLabel: string,
    originalExplanation: string,
    question: string,
    currentSelfAssessment: string,
  ) => {
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const oracleAnswer = await askConceptFollowUpWithOracle(
        conceptLabel,
        originalExplanation,
        question,
        activeProviders,
        providerKeys,
        providers,
      );
      const appended = currentSelfAssessment.trim()
        ? `${currentSelfAssessment}\n\n— ${question}`
        : `— ${question}`;
      setConceptSelfAssessment(conceptId, appended);
      setAnswer(oracleAnswer);
      setInput('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Oracle connection failed');
    } finally {
      setLoading(false);
    }
  }, [activeProviders, providerKeys, providers, setConceptSelfAssessment]);

  const reset = useCallback(() => {
    setInput('');
    setAnswer('');
    setError(null);
  }, []);

  return { input, setInput, answer, loading, error, ask, reset };
}
