import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { teachConceptAltAngleWithOracle, type ExplanationAngle } from '../../../shared/api/oracle';
import type { ConceptNode } from '../../../data/conceptTree';
import type { Question } from '../../../shared/types';

export function useLabAltExplanation() {
  const [scenarioText, setScenarioText]       = useState<string | null>(null);
  const [contrastText, setContrastText]       = useState<string | null>(null);
  const [scenarioLoading, setScenarioLoading] = useState(false);
  const [contrastLoading, setContrastLoading] = useState(false);
  const [scenarioError, setScenarioError]     = useState<string | null>(null);
  const [contrastError, setContrastError]     = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const providers       = useGameStore(s => s.providers);

  const generateAngle = useCallback(async (
    angle: ExplanationAngle,
    concept: ConceptNode,
    question: Question | undefined,
    baseExplanation: string,
  ) => {
    const setLoading = angle === 'scenario' ? setScenarioLoading : setContrastLoading;
    const setError   = angle === 'scenario' ? setScenarioError   : setContrastError;
    const setText    = angle === 'scenario' ? setScenarioText    : setContrastText;

    setLoading(true);
    setError(null);
    try {
      const text = await teachConceptAltAngleWithOracle(
        concept.label,
        concept.description,
        question?.question ?? concept.description,
        question?.answer  ?? '',
        baseExplanation,
        angle,
        activeProviders,
        providerKeys,
        providers,
      );
      setText(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Oracle connection failed');
    } finally {
      setLoading(false);
    }
  }, [activeProviders, providerKeys, providers]);

  const resetAlt = useCallback(() => {
    setScenarioText(null);
    setContrastText(null);
    setScenarioError(null);
    setContrastError(null);
  }, []);

  return {
    generateAngle,
    scenarioText, contrastText,
    scenarioLoading, contrastLoading,
    scenarioError, contrastError,
    resetAlt,
  };
}
