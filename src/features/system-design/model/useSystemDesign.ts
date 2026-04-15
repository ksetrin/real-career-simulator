import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { extractJSONFromLLMResponse } from '../../../shared/api/parser';
import type { LLMProvider } from '../../../shared/types';

const COMPONENTS = [
  'Load Balancer',
  'CDN',
  'API Gateway',
  'Redis Cache',
  'PostgreSQL DB',
  'Kafka Queue',
  'Microservice',
  'Frontend App',
];

const SYSTEM_PROMPT = `Ты — Solution Architect. Оцени дизайн системы от 0 до 100.
Кандидат выбрал компоненты и написал обоснование.
Оценивай: наличие SPOF, масштабируемость, обоснование выбора компонентов.
Верни JSON: {"score": number, "feedback": "подробный разбор на русском"}`;

type Phase = 'designing' | 'evaluating' | 'result';

interface DesignResult {
  score: number;
  feedback: string;
}

async function callOracle(
  userContent: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[],
): Promise<DesignResult> {
  for (const providerId of activeProviders) {
    const provider = providers.find(p => p.id === providerId);
    if (!provider) continue;
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (provider.requiresKey && providerKeys[provider.id]) {
        headers['Authorization'] = `Bearer ${providerKeys[provider.id]}`;
      }
      const response = await fetch(provider.baseUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: provider.defaultModel,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userContent },
          ],
          temperature: 0.3,
        }),
      });
      if (!response.ok) continue;
      const data = await response.json() as { choices: Array<{ message: { content: string } }> };
      const content = data.choices[0].message.content;
      const json = extractJSONFromLLMResponse(content) as unknown as { score: number; feedback: string };
      return { score: json.score ?? 0, feedback: json.feedback ?? '' };
    } catch {
      // try next provider
    }
  }
  throw new Error('All Oracle connections failed.');
}

export const useSystemDesign = () => {
  const [placed, setPlaced] = useState<string[]>([]);
  const [rationale, setRationale] = useState('');
  const [phase, setPhase] = useState<Phase>('designing');
  const [result, setResult] = useState<DesignResult | null>(null);
  const [architectureTokens, setArchitectureTokens] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const addGold = useGameStore(s => s.actions.addGold);
  const addArchiveEntry = useGameStore(s => s.actions.addArchiveEntry);

  const toggleComponent = useCallback((id: string) => {
    setPlaced(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id],
    );
  }, []);

  const submit = useCallback(async () => {
    if (placed.length < 3 || rationale.length < 50) return;
    setPhase('evaluating');
    setError(null);
    try {
      const userContent = `Компоненты системы: ${placed.join(', ')}\n\nОбоснование (CAP, bottlenecks, SPOF): ${rationale}`;
      const res = await callOracle(userContent, activeProviders, providerKeys, providers);
      setResult(res);
      const componentSummary = placed.slice(0, 4).join(', ') + (placed.length > 4 ? '…' : '');
      addArchiveEntry({
        id: `sysdesign-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'system-design',
        title: `System Design — ${componentSummary}`,
        category: 'System Design',
        score: res.score,
        details: {
          userAnswer: `Components: ${placed.join(', ')}\n\nRationale: ${rationale}`,
          feedback: res.feedback,
        },
      });
      if (res.score >= 85) {
        addGold(30);
        setArchitectureTokens(prev => prev + 20);
      } else if (res.score >= 70) {
        addGold(15);
        setArchitectureTokens(prev => prev + 10);
      }
      setPhase('result');
    } catch {
      setError('Oracle connection failed.');
      setPhase('designing');
    }
  }, [placed, rationale, activeProviders, providerKeys, providers, addGold, addArchiveEntry]);

  const reset = useCallback(() => {
    setPlaced([]);
    setRationale('');
    setResult(null);
    setError(null);
    setPhase('designing');
  }, []);

  return {
    components: COMPONENTS,
    placed,
    toggleComponent,
    rationale,
    setRationale,
    phase,
    result,
    architectureTokens,
    error,
    submit,
    reset,
  };
};
