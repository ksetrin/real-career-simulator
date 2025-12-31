import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { extractJSONFromLLMResponse } from '../../../shared/api/parser';

interface NegotiationState {
  phase: 'intro' | 'negotiating' | 'result';
  initialOffer: number;
  currentOffer: number;
  finalOffer: number;
  round: number;
  history: Array<{ role: 'hr' | 'player'; text: string }>;
  userInput: string;
  isLoading: boolean;
  error: string | null;
}

const MAX_ROUNDS = 3;

function randomOffer(): number {
  return Math.floor(Math.random() * (250_000 - 150_000 + 1)) + 150_000;
}

function formatSalary(n: number): string {
  return n.toLocaleString('ru-RU') + ' ₽/мес';
}

export function useSalaryNegotiation() {
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const addCrystals = useGameStore(s => s.actions.addCrystals);

  const [state, setState] = useState<NegotiationState>({
    phase: 'intro',
    initialOffer: 0,
    currentOffer: 0,
    finalOffer: 0,
    round: 1,
    history: [],
    userInput: '',
    isLoading: false,
    error: null,
  });

  const startNegotiation = useCallback(() => {
    const initial = randomOffer();
    setState({
      phase: 'negotiating',
      initialOffer: initial,
      currentOffer: initial,
      finalOffer: 0,
      round: 1,
      history: [
        {
          role: 'hr',
          text: `Добро пожаловать! Мы рады сделать вам оффер. Наша позиция: ${formatSalary(initial)}. Это конкурентная ставка для вашего уровня. Что думаете?`,
        },
      ],
      userInput: '',
      isLoading: false,
      error: null,
    });
  }, []);

  const setUserInput = useCallback((val: string) => {
    setState(s => ({ ...s, userInput: val }));
  }, []);

  const submitArgument = useCallback(async () => {
    setState(s => {
      if (!s.userInput.trim() || s.isLoading) return s;
      return { ...s, isLoading: true, error: null };
    });

    const snap = state;
    if (!snap.userInput.trim() || snap.isLoading) return;

    const currentOffer = snap.currentOffer;
    const maxOffer = Math.floor(snap.initialOffer * 1.35);
    const userText = snap.userInput.trim();

    const systemPrompt = `Ты — HR менеджер BigTech компании. Ведёшь переговоры о зарплате с кандидатом.
Текущий оффер: ${currentOffer} руб/мес. Максимум что можешь предложить: ${maxOffer} руб/мес.
Реагируй на аргументы кандидата реалистично. Если аргументы сильные (BATNA, competing offer, уникальные навыки) — повышай оффер на 10-20%.
Если аргументы слабые — держи или повышай минимально (5%).
Верни JSON: {"response": "твой ответ как HR", "newOffer": число, "accepted": false}
Если кандидат говорит "accept" или "принимаю" — верни "accepted": true.`;

    const updatedHistory: Array<{ role: 'hr' | 'player'; text: string }> = [
      ...snap.history,
      { role: 'player', text: userText },
    ];

    for (let i = 0; i < activeProviders.length; i++) {
      const providerId = activeProviders[i];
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
              { role: 'system', content: systemPrompt },
              { role: 'user', content: `Кандидат: ${userText}` },
            ],
            temperature: 0.4,
          }),
        });

        if (!response.ok) continue;

        const data = (await response.json()) as { choices: Array<{ message: { content: string } }> };
        const content = data.choices[0].message.content;
        const parsed = extractJSONFromLLMResponse(content) as {
          response: string;
          newOffer: number;
          accepted: boolean;
        };

        const hrResponse = parsed.response || 'Мы рассмотрим ваш запрос.';
        const newOffer = Math.min(
          typeof parsed.newOffer === 'number' ? parsed.newOffer : currentOffer,
          maxOffer,
        );
        const accepted = parsed.accepted === true || userText.toLowerCase().includes('accept') || userText.toLowerCase().includes('принимаю');

        const nextHistory: Array<{ role: 'hr' | 'player'; text: string }> = [
          ...updatedHistory,
          { role: 'hr', text: hrResponse },
        ];

        const nextRound = snap.round + 1;
        const isLast = accepted || nextRound > MAX_ROUNDS;

        if (isLast) {
          const bonus = Math.min(50, Math.floor((newOffer - snap.initialOffer) / 10_000));
          if (bonus > 0) addCrystals(bonus);
          setState(s => ({
            ...s,
            phase: 'result',
            currentOffer: newOffer,
            finalOffer: newOffer,
            history: nextHistory,
            userInput: '',
            isLoading: false,
            error: null,
            round: nextRound,
          }));
        } else {
          setState(s => ({
            ...s,
            currentOffer: newOffer,
            round: nextRound,
            history: nextHistory,
            userInput: '',
            isLoading: false,
            error: null,
          }));
        }
        return;
      } catch {
        // try next provider
      }
    }

    setState(s => ({
      ...s,
      isLoading: false,
      error: 'Oracle connection failed. Try again.',
    }));
  }, [state, activeProviders, providerKeys, providers, addCrystals]);

  const acceptOffer = useCallback(() => {
    setState(s => {
      const bonus = Math.min(50, Math.floor((s.currentOffer - s.initialOffer) / 10_000));
      if (bonus > 0) addCrystals(bonus);
      return {
        ...s,
        phase: 'result',
        finalOffer: s.currentOffer,
        history: [...s.history, { role: 'player', text: 'Принимаю оффер!' }],
      };
    });
  }, [addCrystals]);

  const resetNegotiation = useCallback(() => {
    setState({
      phase: 'intro',
      initialOffer: 0,
      currentOffer: 0,
      finalOffer: 0,
      round: 1,
      history: [],
      userInput: '',
      isLoading: false,
      error: null,
    });
  }, []);

  return {
    ...state,
    formatSalary,
    startNegotiation,
    setUserInput,
    submitArgument,
    acceptOffer,
    resetNegotiation,
    maxRounds: MAX_ROUNDS,
  };
}
