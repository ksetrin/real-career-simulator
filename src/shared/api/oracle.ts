import type { Evaluation, Question, LLMProvider } from '../types';
import { extractJSONFromLLMResponse } from './parser';

const SYSTEM_PROMPT_ARENA = `
Ты — Senior-инженер, проводящий собеседование. Твоя задача — объективно оценить знания кандидата.

ФОРМАТ ОТВЕТА: Только JSON без маркдауна.
{"score": number, "evaluation": "разбор", "mentorExplanation": "строка"}

КРИТЕРИИ ОЦЕНКИ:
- Оценивай суть, а не слова. Если кандидат понимает концепцию, но назвал паттерн не тем термином — не занижай оценку катастрофически.
- 90-100: Ответ уровня Senior. Понимает не только как, но и зачем.
- 70-89: Ответ уровня Middle. Понимает концепцию, но допустил мелкую неточность.
- 50-69: Понимает базу, но плавает в деталях (как в твоем примере с поллингом).
- Ниже 50: Не понимает сути.

ПРАВИЛА ДЛЯ mentorExplanation:
1. ПЕРСОНА: Старший коллега. Никакого сюсюканья.
2. СТРОГИЕ ЗАПРЕТЫ: НИКАКИХ бытовых аналогий (лифты, бары). ТОЛЬКО системные (FPS, конвейеры, пакеты данных).
3. ИСПРАВЛЕНИЕ: Если кандидат ошибся (например, назвал троттл интервалом), вежливо поправь: "Ты описал механизм как setInterval, но это не совсем так, потому что троттл зависит от событий...".
4. ЦЕЛЬ: Поясни, почему это критично для фронтенда (performance, UX, отрисовка).
`;

const SYSTEM_PROMPT_RAID =
  'Ты — Техлид. Оцени мок-интервью кандидата. Кандидат отвечает голосом через Speech-to-Text. ' +
  'Строго игнорируй фонетические ошибки распознавания (например, \'реактор\' вместо \'React\'), ' +
  'опечатки и отсутствие пунктуации. Оценивай исключительно техническую суть. ' +
  'Кандидат ответил на несколько вопросов. Оцени его общие знания от 0 до 100 и дай один общий жесткий фидбек. ' +
  'Верни ТОЛЬКО JSON: {"score": number, "feedback": "текст"}.';

function buildHeaders(provider: LLMProvider, providerKeys: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (provider.requiresKey && providerKeys[provider.id]) {
    headers['Authorization'] = `Bearer ${providerKeys[provider.id]}`;
  }
  return headers;
}

function parseOracleResponse(content: string): Evaluation {
  const json = extractJSONFromLLMResponse(content);
  if (json.evaluation && !json.feedback) {
    json.feedback = json.evaluation;
  }
  return json;
}

export const evaluateWithOracle = async (
  question: string,
  correctAnswer: string,
  userAnswer: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[]
): Promise<Evaluation> => {
  for (let i = 0; i < activeProviders.length; i++) {
    const providerId = activeProviders[i];
    const provider = providers.find(p => p.id === providerId);
    if (!provider) continue;

    try {
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'loading', provider: provider.name } }));
      const response = await fetch(provider.baseUrl, {
        method: 'POST',
        headers: buildHeaders(provider, providerKeys),
        body: JSON.stringify({
          model: provider.defaultModel,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT_ARENA },
            { role: 'user', content: `Вопрос: ${question}\nЭталон: ${correctAnswer}\nОтвет кандидата: ${userAnswer}` }
          ],
          temperature: 0.3
        })
      });

      if (!response.ok) {
        console.warn(`[Oracle] Provider "${provider.name}" failed — HTTP ${response.status}. Trying next...`);
        const nextProviderId = activeProviders[i + 1];
        const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
        window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
        continue;
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      const rawTokens = data.usage?.total_tokens || Math.floor(content.length / 4);
      const evaluation = parseOracleResponse(content);

      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'idle' } }));
      return { ...evaluation, providerId: provider.id, tokens: rawTokens };
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" threw an error:`, err, '— Trying next...');
      const nextProviderId = activeProviders[i + 1];
      const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
    }
  }

  throw new Error('All Oracle connections failed.');
};

export const evaluateRaidWithOracle = async (
  questions: Question[],
  answers: string[],
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[]
): Promise<Evaluation> => {
  const batchPrompt = questions
    .map((q, i) => `Q${i + 1}: ${q.question}\nAns${i + 1}: ${answers[i]}`)
    .join('\n\n');

  for (let i = 0; i < activeProviders.length; i++) {
    const providerId = activeProviders[i];
    const provider = providers.find(p => p.id === providerId);
    if (!provider) continue;

    try {
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'loading', provider: provider.name } }));
      const response = await fetch(provider.baseUrl, {
        method: 'POST',
        headers: buildHeaders(provider, providerKeys),
        body: JSON.stringify({
          model: provider.defaultModel,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT_RAID },
            { role: 'user', content: batchPrompt }
          ],
          temperature: 0.5
        })
      });

      if (!response.ok) {
        console.warn(`[Oracle] Provider "${provider.name}" failed — HTTP ${response.status}. Trying next...`);
        const nextProviderId = activeProviders[i + 1];
        const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
        window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
        continue;
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      const rawTokens = data.usage?.total_tokens || Math.floor(content.length / 4);
      const evaluation = parseOracleResponse(content);

      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'idle' } }));
      return { ...evaluation, providerId: provider.id, tokens: rawTokens };
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" threw an error:`, err, '— Trying next...');
      const nextProviderId = activeProviders[i + 1];
      const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
    }
  }

  throw new Error('All Oracle connections failed.');
};
