import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { askConceptFollowUpWithOracle } from '../../../shared/api/oracle';

export interface FollowUpMessage {
  question: string;
  answer: string;
}

export function useLabFollowUp() {
  const [messages, setMessages] = useState<FollowUpMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const providers       = useGameStore(s => s.providers);

  const ask = useCallback(async (
    conceptLabel: string,
    originalExplanation: string,
    question: string,
  ) => {
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const answer = await askConceptFollowUpWithOracle(
        conceptLabel,
        originalExplanation,
        question,
        activeProviders,
        providerKeys,
        providers,
      );
      setMessages(prev => [...prev, { question, answer }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Oracle connection failed');
    } finally {
      setLoading(false);
    }
  }, [activeProviders, providerKeys, providers]);

  const reset = useCallback(() => {
    setMessages([]);
    setInput('');
    setError(null);
  }, []);

  return { messages, input, setInput, loading, error, ask, reset };
}
