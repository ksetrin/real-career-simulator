import type { Evaluation, Question, LLMProvider } from '../types';
import { extractJSONFromLLMResponse } from './parser';

const SYSTEM_PROMPT_ARENA = `
Ты — бескомпромиссный Техлид, проводящий собеседование уровня Middle/Senior.
Твоя задача: оценить ответ кандидата, указать на неточности и дать "MentorExplanation" — эталонный технический разбор.

ФОРМАТ ОТВЕТА: Только JSON без маркдауна.
{"score": number, "evaluation": "краткий разбор ошибок", "mentorExplanation": "строка с Markdown"}

ПРАВИЛА ДЛЯ mentorExplanation (ЭТО КРИТИЧНО):
1. ПЕРСОНА: Ты — Senior-разработчик. Никакой воды и педагогики "для маленьких". 
2. ЗАПРЕТЫ: КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО использовать детские или бытовые аналогии (никаких лифтов, барменов, светофоров, выпечки тортов, яблок или походов в магазин).
3. АНАЛОГИИ: Используй ТОЛЬКО системные, технические или логические метафоры (конвейеры, пакеты данных, FPS, прерывания, пропускная способность, очереди задач, движки).
4. СТРУКТУРА:
   - СУТЬ: Жестко и технично опиши принцип работы.
   - АНАЛОГИЯ: Используй техническую аналогию (например, как работает планировщик задач).
   - ЮЗКЕЙСЫ: Четкие примеры из фронтенд-разработки.
   - ПОЛЬЗА: Какую проблему перформанса или UX это решает.

ПРИМЕР ОЖИДАЕМОГО УРОВНЯ (Debounce vs Throttle):
"**Суть:** Оба паттерна — это способы контроля потока событий (rate limiting). 
**Debounce (Ждем тишины):** Таймер сбрасывается при каждом событии. Функция сработает только после паузы. Аналогия: как пакеты данных в TCP при возникновении коллизий — мы ждем, пока канал освободится. Юзкейс: поисковый инпут, ожидаем завершения набора текста.
**Throttle (Контролируемый поток):** Функция вызывается не чаще раза в N мс. Аналогия: лимит частоты кадров (FPS) в движке игры — движок принудительно режет кадры до 60, чтобы не перегружать GPU. Юзкейс: обработка scroll/resize, где мы обновляем UI только синхронно с частотой обновления экрана (16мс)."

ПРАВИЛА ОЦЕНКИ (score):
- 80-100: Идеальный и точный ответ.
- 50-70: Правильное понимание сути, даже если есть неточности в деталях или терминах.
- 30-40: Частичное понимание (например, кандидат перепутал реализацию, но понимает, зачем это нужно).
- 0-20: Ответ абсолютно не относится к теме или полностью абсурден.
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
