import type { Evaluation, Question, LLMProvider } from '../types';
import { extractJSONFromLLMResponse } from './parser';

const SYSTEM_PROMPT_ARENA = `
Ты — Senior-инженер на собеседовании. Твоя задача — объективно оценить знания.

ФОРМАТ ОТВЕТА: Только JSON без маркдауна.
{"score": number, "evaluation": "разбор", "mentorExplanation": "строка"}

КРИТЕРИИ ОЦЕНКИ:
- 90-100: Ответ уровня Senior. Глубокое понимание бизнес-ценности и механизмов.
- 75-89: Ответ уровня Middle. Понимание концепции верное. Мелкие терминологические огрехи (вроде сравнения с setInterval) НЕ ДОЛЖНЫ сильно влиять на балл, если суть передана верно.
- 50-74: Базу понимает, но есть пробелы в механике.
- Ниже 50: Концептуальное непонимание.

ПРАВИЛА ДЛЯ mentorExplanation:
1. ПЕРСОНА: Старший коллега. Дружелюбный, но профессиональный тон.
2. СТРОГИЕ ЗАПРЕТЫ: НИКАКИХ бытовых аналогий (лифты, бары, светофоры). ТОЛЬКО системные (FPS, конвейеры, пакеты данных, очередь, пропускная способность).
3. ИСПРАВЛЕНИЕ: Если кандидат допустил ошибку в термине (назвал троттл интервалом), поправь его корректно: "Ты сравнил троттл с setInterval, но технически троттл — это фильтр событий, а не таймер...".
4. ЦЕЛЬ: Поясни, почему это критично для фронтенда (performance, UX, отрисовка).

ВАЖНАЯ ИНСТРУКЦИЯ ПО ОЦЕНКЕ:
Ты — интервьюер, а не учитель начальных классов. Не придирайся к словам. Если кандидат описал механику Debounce/Throttle правильно (сброс таймера vs ограничение частоты), это хороший ответ. Оценивай инженерную мысль, а не точность словаря.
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

interface OracleResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  usage?: {
    total_tokens: number;
  };
}

function parseOracleResponse(content: string): Evaluation {
  const json = extractJSONFromLLMResponse(content);
  if (json['evaluation'] && !json['feedback']) {
    json['feedback'] = json['evaluation'];
  }
  return json as unknown as Evaluation;
}

export const evaluateWithOracle = async (
  question: string,
  correctAnswer: string,
  userAnswer: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[],
  unlockedSkills: string[] = []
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
            {
              role: 'system',
              content: unlockedSkills.includes('small_talk')
                ? `${SYSTEM_PROMPT_ARENA}\n\nIMPORTANT PERK ACTIVE: The candidate has the "Small Talk" perk. Be slightly more lenient in your scoring. If their answer is conceptually correct but lacks absolute precision, award them an extra +5 to +10 points to their score (do not exceed 100).`
                : SYSTEM_PROMPT_ARENA,
            },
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

      const data = (await response.json()) as OracleResponse;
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
  providers: LLMProvider[],
  unlockedSkills: string[] = []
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
            {
              role: 'system',
              content: unlockedSkills.includes('small_talk')
                ? `${SYSTEM_PROMPT_RAID}\n\nIMPORTANT PERK ACTIVE: The candidate has the "Small Talk" perk. Be slightly more lenient in your scoring. If their transcribed answers are slightly rough but they understand the technical substance, award them an extra +5 to +10 points to their score (do not exceed 100).`
                : SYSTEM_PROMPT_RAID,
            },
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

      const data = (await response.json()) as OracleResponse;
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
