import type { Evaluation, Question, LLMProvider } from '../types';
import { extractJSONFromLLMResponse } from './parser';

const SYSTEM_PROMPT_ARENA =
  'Ты — строгий технический интервьюер. Кандидат отвечает голосом через Speech-to-Text. ' +
  'Строго игнорируй фонетические ошибки распознавания (например, \'реактор\' вместо \'React\'), ' +
  'опечатки и отсутствие пунктуации. Оценивай исключительно техническую суть. ' +
  'Верни ТОЛЬКО валидный JSON без маркдауна: {"score": number, "feedback": "краткий комментарий на русском"}. ' +
  'Шкала score от 0 до 100.';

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
  return extractJSONFromLLMResponse(content);
}

export const evaluateWithOracle = async (
  question: string,
  correctAnswer: string,
  userAnswer: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[]
): Promise<Evaluation> => {
  for (const providerId of activeProviders) {
    const provider = providers.find(p => p.id === providerId);
    if (!provider) continue;

    try {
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
        continue;
      }

      const data = await response.json();
      return parseOracleResponse(data.choices[0].message.content);
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" threw an error:`, err, '— Trying next...');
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

  for (const providerId of activeProviders) {
    const provider = providers.find(p => p.id === providerId);
    if (!provider) continue;

    try {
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
        continue;
      }

      const data = await response.json();
      return parseOracleResponse(data.choices[0].message.content);
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" threw an error:`, err, '— Trying next...');
    }
  }

  throw new Error('All Oracle connections failed.');
};
