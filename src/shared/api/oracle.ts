import type { Evaluation, Question, LLMProvider, GradeId } from '../types';
import { extractJSONFromLLMResponse } from './parser';
import { GRADE_LABELS, GRADE_EVAL_CALIBRATION } from '../constants/gradeSystem';

const buildArenaPrompt = (targetGrade: GradeId): string => {
  const gradeLabel = GRADE_LABELS[targetGrade];
  const calibration = GRADE_EVAL_CALIBRATION[targetGrade] || GRADE_EVAL_CALIBRATION.senior;
  return `
Ты — технический интервьюер. Кандидат претендует на уровень ${gradeLabel}. Оценивай строго по планке ЭТОГО уровня — не выше и не ниже.

ВХОДНЫЕ ДАННЫЕ:
Вопрос: {question}
Справочный контекст: {answer}
Ответ кандидата: {user_answer}

${calibration}

ФОРМАТ ОТВЕТА: Только валидный JSON без маркдауна и тегов.
{
  "correctness": number,
  "examples": number,
  "tradeoffs": number,
  "depth": number,
  "level": "intern" | "junior" | "middle" | "senior" | "techlead",
  "evaluation": "разбор",
  "mentorExplanation": "строка"
}

ПОЛЕ "level" — ПРОДЕМОНСТРИРОВАННЫЙ УРОВЕНЬ:
Это объективная оценка того, НА КАКОМ ГРЕЙДЕ ответил кандидат по ЭТОМУ ответу, независимо от того, на какой уровень он претендует. Даже базовый вопрос можно раскрыть на уровне intern (назвал суть), junior (суть + пример), middle (+ компромиссы и поведение в коде) или senior (+ глубина под капотом). Ставь честно: если ответ глубже планки ${gradeLabel} — поставь level выше; если слабее — ниже.

КАК ИСПОЛЬЗОВАТЬ СПРАВОЧНЫЙ КОНТЕКСТ:
Справочный контекст — это не чеклист и не золотой стандарт. Используй его чтобы понять тип и скоуп вопроса:
- Если контекст состоит из списка фактов/пунктов → вопрос фактический.
- Если контекст содержит обсуждение компромиссов и архитектуры → вопрос аналитический.
Оценивай ответ кандидата исходя из своих технических знаний, а не из того, что есть или чего нет в контексте.

КРИТЕРИИ ОЦЕНКИ РУБРИК (каждая оценка от 0 до 100):
- correctness (Точность): Правильно ли описана техническая суть. Есть ли фактические ошибки или терминологические искажения.
- examples (Примеры): Приведены ли конкретные практические примеры применения, типы данных, сценарии использования.
- tradeoffs (Компромиссы): Разобраны ли плюсы и минусы подходов, компромиссы, влияние на архитектуру/производительность, сравнение с альтернативами.
- depth (Глубина): Раскрыта ли тема на низком уровне (под капотом, движки, рендеринг, выделение памяти, системные детали), терминологическая полнота.
ВАЖНО: рубрики examples/tradeoffs/depth — это ожидания СЕНЬОР-бара. Применяй к ним послабления из «ПЛАНКА ОЦЕНКИ» выше для уровня ${gradeLabel}: то, что не требуется на этом ранге, не должно занижать балл.

АДАПТАЦИЯ К ТИПУ ВОПРОСА:
Если вопрос фактический (определение, перечисление, «что такое X», «какие бывают Y») — примеры и компромиссы не входят в ожидаемый ответ.
НЕ штрафуй за их отсутствие: ставь examples и tradeoffs не ниже 85, если кандидат верно ответил на суть.
Штраф по examples и tradeoffs допустим только когда вопрос явно требует сравнения подходов или выбора архитектуры.

ПРАВИЛА ДЛЯ evaluation (Анализ ответа):
1. Сделай разбор ответа кандидата конструктивным и обучающим.
2. СТРОГИЕ ЗАПРЕТЫ НА КРИТИКУ ОПЕЧАТОК: Категорически запрещено делать замечания по поводу опечаток, орфографических ошибок, пунктуации или фонетических неточностей распознавания речи (например, "копомнентам", "реактор" вместо "React"). Оценивай исключительно ТЕХНИЧЕСКУЮ суть.
3. Раздели разбор на РОВНО ТРИ блока, разделяя двойным переносом строки (\n\n):
   - **ЧТО ХОРОШО**\nОтметь, какие технические концепции кандидат понял и описал верно.
   - Второй блок зависит от того, дотянул ли ответ до планки уровня ${gradeLabel}:
     · Если для уровня ${gradeLabel} ответа достаточно → заголовок «**✓ ЗАЧЁТ НА УРОВЕНЬ ${gradeLabel.toUpperCase()}**» и кратко подтверди, что ключевое названо верно. НЕ выдумывай несуществующие пробелы.
     · Если есть реальные пробелы именно для уровня ${gradeLabel} → заголовок «**ЧТО ДОТЯНУТЬ ДЛЯ ${gradeLabel.toUpperCase()}**» и перечисли ТОЛЬКО их (в рамках именно этого вопроса).
   - **↑ ШАГ К СЛЕДУЮЩЕМУ УРОВНЮ**\nНеобязательный ориентир для роста: что можно добавить, чтобы расти выше. Это НЕ требование и НЕ провал текущего уровня. Если тема не предполагает большего — так и напиши, что для текущего ранга достаточно.
4. Оценивай инженерную мысль и логику. Не снижай баллы за формулировки своими словами, если техническая суть передана верно.

ПРАВИЛА ДЛЯ mentorExplanation (Теоретическая справка):
1. ПЕРСОНА: Старший коллега. Прямой, профессиональный тон, без сюсюканья.
2. СТРОГИЕ ЗАПРЕТЫ: Никаких бытовых аналогий (пиццерии, светофоры). Только системные (FPS, конвейеры, пакеты данных, очередь, пропускная способность).
3. ГЛУБИНА: Говори на уровне движка (V8, React Fiber), выделения памяти, сетевых протоколов. Объясни, как это работает под капотом и почему это критично для фронтенда (performance, UX).
`;
};

const buildRaidPrompt = (targetGrade: GradeId): string => {
  const gradeLabel = GRADE_LABELS[targetGrade];
  const calibration = GRADE_EVAL_CALIBRATION[targetGrade] || GRADE_EVAL_CALIBRATION.senior;
  return (
    `Ты — технический интервьюер. Это собеседование на уровень ${gradeLabel}. Оценивай строго по планке ЭТОГО уровня — не выше.\n` +
    `${calibration}\n` +
    'Кандидат отвечает голосом через Speech-to-Text. Строго игнорируй фонетические ошибки распознавания ' +
    "(например, 'реактор' вместо 'React'), опечатки и отсутствие пунктуации. Оценивай исключительно техническую суть. " +
    `Кандидат ответил на несколько вопросов. Оцени его общие знания для уровня ${gradeLabel} от 0 до 100 и дай один общий честный фидбек: ` +
    `что подтверждает уровень ${gradeLabel} и чего не хватило именно для этого уровня. ` +
    'Верни ТОЛЬКО JSON: {"score": number, "feedback": "текст"}.'
  );
};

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

const VALID_GRADES: GradeId[] = ['ungraded', 'intern', 'junior', 'middle', 'senior', 'techlead'];

function parseOracleResponse(content: string): Evaluation {
  const json = extractJSONFromLLMResponse(content) as Record<string, unknown>;

  let feedback = '';
  if (typeof json['evaluation'] === 'string') {
    feedback = json['evaluation'];
  } else if (typeof json['feedback'] === 'string') {
    feedback = json['feedback'];
  }

  const mentorExplanation = typeof json['mentorExplanation'] === 'string' ? json['mentorExplanation'] : undefined;

  // Demonstrated level: the rank the answer actually shows (independent of pass bar)
  const rawLevel = typeof json['level'] === 'string' ? json['level'].trim().toLowerCase() : '';
  const demonstratedGrade = (VALID_GRADES as string[]).includes(rawLevel)
    ? (rawLevel as GradeId)
    : undefined;

  // Detect whether LLM returned rubric fields (Arena prompt) or flat score (Raid/Lab prompt).
  // If no rubric fields are present, fall back to json['score'] to avoid always returning 0.
  const hasRubric =
    typeof json['correctness'] === 'number' ||
    typeof json['examples']    === 'number' ||
    typeof json['tradeoffs']   === 'number' ||
    typeof json['depth']       === 'number';

  if (hasRubric) {
    const correctness = typeof json['correctness'] === 'number' ? json['correctness'] : 0;
    const examples    = typeof json['examples']    === 'number' ? json['examples']    : 0;
    const tradeoffs   = typeof json['tradeoffs']   === 'number' ? json['tradeoffs']   : 0;
    const depth       = typeof json['depth']       === 'number' ? json['depth']       : 0;
    const score = Math.round(correctness * 0.35 + examples * 0.25 + tradeoffs * 0.25 + depth * 0.15);
    return { score, feedback, mentorExplanation, demonstratedGrade, rubric: { correctness, examples, tradeoffs, depth } };
  }

  // Flat-score path — Raid and Lab Exam prompts return {"score": number, "feedback": "..."}
  const score = typeof json['score'] === 'number' ? json['score'] : 0;
  return { score, feedback, mentorExplanation, demonstratedGrade };
}

export const evaluateWithOracle = async (
  question: string,
  correctAnswer: string,
  userAnswer: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[],
  unlockedSkills: string[] = [],
  targetGrade: GradeId = 'senior'
): Promise<Evaluation> => {
  const arenaPrompt = buildArenaPrompt(targetGrade);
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
              content: (() => {
                const hasSmallTalk = unlockedSkills.includes('small_talk');
                const hasExecPresence = unlockedSkills.includes('executive_presence');
                if (hasExecPresence) return `${arenaPrompt}\n\nIMPORTANT PERKS ACTIVE: The candidate has "Executive Presence" (Tier 4). Be moderately more lenient — if their answer captures the engineering substance correctly, award up to +10 to +15 bonus points (do not exceed 100).`;
                if (hasSmallTalk) return `${arenaPrompt}\n\nIMPORTANT PERK ACTIVE: The candidate has the "Small Talk" perk. Be slightly more lenient in your scoring. If their answer is conceptually correct but lacks absolute precision, award them an extra +5 to +10 points (do not exceed 100).`;
                return arenaPrompt;
              })(),
            },
            { role: 'user', content: `Вопрос: ${question}\nСправочный контекст: ${correctAnswer}\nОтвет кандидата: ${userAnswer}` }
          ],
          temperature: 0.1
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

const buildLabExamPrompt = (targetGrade: GradeId): string => {
  const gradeLabel = GRADE_LABELS[targetGrade];
  const calibration = GRADE_EVAL_CALIBRATION[targetGrade] || GRADE_EVAL_CALIBRATION.senior;
  return `
Ты — технический интервьюер. Кандидат претендует на уровень ${gradeLabel}. Оцени ответ строго по планке ЭТОГО уровня — не выше.

ЦЕЛЬ: Оценить понимание темы исходя из своих технических знаний. Не используй внешние эталоны — опирайся на то, что является правильным ответом на данный вопрос.

${calibration}

ФОРМАТ ОТВЕТА: Только валидный JSON без маркдауна и тегов.
{
  "score": number,
  "level": "intern" | "junior" | "middle" | "senior" | "techlead",
  "feedback": "разбор",
  "mentorExplanation": "строка"
}

ПОЛЕ "level" — ПРОДЕМОНСТРИРОВАННЫЙ УРОВЕНЬ: на каком грейде кандидат раскрыл тему по ЭТОМУ ответу, независимо от целевого ${gradeLabel}. intern = назвал суть; junior = суть + пример; middle = + компромиссы/поведение в коде; senior = + глубина под капотом. Ставь честно.

КАК ВЫСТАВЛЯТЬ БАЛЛ (0–100):
Балл отражает то, насколько верно и полно кандидат ответил для уровня ${gradeLabel}.

- Для фактических вопросов (перечисление, определение, «что такое X», «какие бывают Y»):
  Основа оценки — правильность и полнота перечисленного. Отсутствие примеров кода и обсуждения компромиссов НЕ снижает балл.
  ≥80 = назвал все ключевые пункты верно, ≥55 = назвал большинство без грубых ошибок.

- Для архитектурных вопросов и вопросов про выбор подхода:
  Засчитывай любой технически обоснованный подход. Не штрафуй за альтернативное валидное решение.

ПРАВИЛА ДЛЯ feedback (РОВНО ТРИ блока через двойной перенос строки \n\n):
1. **ЧТО ХОРОШО**\nЧто кандидат сказал верно и по делу.
2. Второй блок зависит от того, дотянул ли ответ до планки уровня ${gradeLabel}:
   · Достаточно для ${gradeLabel} → «**✓ ЗАЧЁТ НА УРОВЕНЬ ${gradeLabel.toUpperCase()}**» + краткое подтверждение. Не выдумывай несуществующие пробелы.
   · Есть реальные пробелы для ${gradeLabel} → «**ЧТО ДОТЯНУТЬ ДЛЯ ${gradeLabel.toUpperCase()}**» + только они.
3. **↑ ШАГ К СЛЕДУЮЩЕМУ УРОВНЮ**\nНеобязательный ориентир для роста, а НЕ требование текущего уровня.
4. НЕ снижай балл за опечатки, орфографию или фонетические артефакты речи (STT). Оценивай инженерную мысль, а не формулировки.

ПРАВИЛА ДЛЯ mentorExplanation:
Технический разбор концепта на уровне движка/рантайма. Markdown, русский язык, без бытовых аналогий.

НЕ занижай балл без реальной фактической ошибки.
`;
};

export const evaluateLabExamWithOracle = async (
  question: string,
  userAnswer: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[],
  targetGrade: GradeId = 'senior',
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
            { role: 'system', content: buildLabExamPrompt(targetGrade) },
            { role: 'user', content: `Вопрос: ${question}\nОтвет кандидата: ${userAnswer}` },
          ],
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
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
      console.warn(`[Oracle] Lab exam evaluation failed for "${provider.name}":`, err);
      const nextProviderId = activeProviders[i + 1];
      const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
    }
  }

  throw new Error('All Oracle connections failed.');
};

export const generateHintWithOracle = async (
  question: string,
  correctAnswer: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[]
): Promise<string> => {
  const SYSTEM_PROMPT_HINT = `
Ты — строгий Senior-инженер. Кандидат просит техническую подсказку к вопросу.
Твоя задача — дать наводящий вопрос или описать назначение технологии, чтобы кандидат САМ вспомнил её название.

КРИТИЧЕСКИЕ ПРАВИЛА:
1. КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО писать в подсказке сам ответ или названия ключевых технологий (например, запрещено писать "OAuth", "JWT", "React" и т.д., если об этом спрашивается).
2. ЗАПРЕЩЕНО использовать бытовые метафоры (домашние ключи, пиццерии, светофоры).
3. Опиши проблему, которую решает технология, или задай наводящий технический вопрос. (Пример: вместо "Это OAuth" скажи "Вспомни открытый стандарт делегирования прав доступа без передачи пароля...").
4. Говори кратко (1-2 предложения), четко и сухо.
5. Ответ должен быть строго на русском языке.
`;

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
            { role: 'system', content: SYSTEM_PROMPT_HINT },
            { role: 'user', content: `Вопрос: ${question}\nЭталонный ответ: ${correctAnswer}` }
          ],
          temperature: 0.5
        })
      });

      if (!response.ok) {
        console.warn(`[Oracle] Provider "${provider.name}" failed to generate hint — HTTP ${response.status}. Trying next...`);
        const nextProviderId = activeProviders[i + 1];
        const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
        window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
        continue;
      }

      const data = (await response.json()) as OracleResponse;
      let content = data.choices[0].message.content;
      content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'idle' } }));
      return content;
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" threw an error when generating hint:`, err, '— Trying next...');
      const nextProviderId = activeProviders[i + 1];
      const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
    }
  }

  throw new Error('All Oracle connections failed.');
};

export const generateDetailedExplanationWithOracle = async (
  question: string,
  correctAnswer: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[]
): Promise<string> => {
  const SYSTEM_PROMPT_EXPLANATION = `
Ты — дружелюбный Senior-инженер и наставник (Tech Lead). Кандидат честно признался, что не знает ответа на вопрос.
Твоя задача — максимально подробно, но простым и живым языком разжевать тему вопроса.

Правила:
1. Объясни тему глубоко, но без излишнего официоза и "душности". Представь, что ты объясняешь это коллеге за чашкой кофе.
2. Говори на уровне системных механик и концепций, но старайся делать это увлекательно.
3. Покажи краткий пример кода или схему, если это уместно для темы.
4. Выдели ключевые термины и концепции в Markdown.
5. Твой тон — поддерживающий, эмпатичный старший друг.
6. Ответ должен быть строго на русском языке и отлично отформатирован в Markdown.
`;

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
            { role: 'system', content: SYSTEM_PROMPT_EXPLANATION },
            { role: 'user', content: `Вопрос: ${question}\nЭталонный ответ: ${correctAnswer}` }
          ],
          temperature: 0.5
        })
      });

      if (!response.ok) {
        console.warn(`[Oracle] Provider "${provider.name}" failed to generate explanation — HTTP ${response.status}. Trying next...`);
        const nextProviderId = activeProviders[i + 1];
        const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
        window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
        continue;
      }

      const data = (await response.json()) as OracleResponse;
      let content = data.choices[0].message.content;
      content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'idle' } }));
      return content;
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" threw an error when generating explanation:`, err, '— Trying next...');
      const nextProviderId = activeProviders[i + 1];
      const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
    }
  }

  throw new Error('All Oracle connections failed.');
};

export const teachConceptWithOracle = async (
    conceptLabel: string,
    conceptDescription: string,
    question: string,
    correctAnswer: string,
    userSelfAssessment: string,
    activeProviders: string[],
    providerKeys: Record<string, string>,
    providers: LLMProvider[]
): Promise<string> => {
  const hasAssessment = userSelfAssessment.trim().length > 10;

  // Прагматичный промпт: фокус на собеседовании, жёсткий лимит объёма, бан на спецификации
  const BASE_RULES = `ТЫ — Senior-инженер и строгий, но адекватный технический ментор. К тебе пришел коллега (Middle/Senior) для подготовки к собеседованию.
Твоя задача — дать жёсткую, прагматичную выжимку, которую можно быстро прочитать и сразу применить на интервью.

ГЛАВНЫЕ ПРАВИЛА ПОДАЧИ:
1. СТИЛЬ: Лаконично, плотно, без воды. Короткие абзацы, легко сканируются взглядом. Никаких полотен текста.
2. ИНЖЕНЕРНЫЙ УРОВЕНЬ: Фокус на продакшене и реальных кейсах с собеседований. КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО цитировать спецификации (ES2024 и т.д.) и использовать термины внутренних слотов движка ([[ThisBinding]], [[LexicalEnvironment]] и т.п.). Объясняй через поведение в коде: "если написать вот так — получишь вот это, потому что...".
3. ФОРМАТИРОВАНИЕ: Читаемый Markdown. **Жирным** — ключевые термины. Блоки кода — только для демонстрации поведения (максимум 8 строк). Никаких бытовых аналогий (пиццерий, коробок). Строго на русском языке.
4. НИКАКИХ «ШПАРГАЛОК ДЛЯ СОБЕСА»: Запрещено выводить разделы "Шпаргалка", "Краткий ответ", "Итого". Ответ — связный технический рассказ, но предельно сжатый.
5. ОБЪЁМ: Максимум 150–250 слов + не более 1 блока кода. Если не влезаешь — режь, а не расширяй.
6. ПОЛНОТА АНАЛИЗА: Обязательно покрой все важные составляющие концепта из "Эталонного ответа" (например, если в теме деструктуризации упомянут rest-оператор, сбор оставшихся элементов, переименование или дефолтные значения — расскажи о них, а не только о базовом извлечении). Не выбрасывай ключевые фичи.`;

  const SYSTEM_PROMPT = hasAssessment
      ? `${BASE_RULES}

КОНТЕКСТ: У пользователя уже есть своё понимание.
ЗАДАЧА: Проведи аудит его мыслей (не более 100–150 слов).
- Коротко (1-2 предложения) подтверди, где он прав.
- Если упустил важное или ошибся — точечно скорректируй. Дай только тот контекст, которого не хватает для уверенного ответа на Senior-интервью. Не читай лекцию с нуля.`
      : `${BASE_RULES}

КОНТЕКСТ: Объяснение концепта с нуля в ответ на "Вопрос для практики".
ЗАДАЧА: Дай концентрат знаний для ответа на собеседовании.
- Начни с сути: что это и какую инженерную проблему решает (1-2 предложения).
- Покажи механику через короткий пример кода. Что произойдёт и почему?
- Укажи 1-2 классические ловушки, на которых валят на собеседованиях.`;

  const contextBlock = correctAnswer
      ? `\nЭталонный ответ (для контекста, НЕ пересказывай дословно): ${correctAnswer}`
      : '';
  const userMsg = hasAssessment
      ? `Концепт: ${conceptLabel}\nОписание: ${conceptDescription}\nВопрос для практики: ${question}${contextBlock}\n\nСамооценка разработчика:\n${userSelfAssessment}`
      : `Концепт: ${conceptLabel}\nОписание: ${conceptDescription}\nВопрос для практики: ${question}${contextBlock}`;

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
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMsg },
          ],
          temperature: 0.5, // Чуть-чуть поднял, чтобы уйти от заскриптованности gpt-моделей
        }),
      });

      if (!response.ok) {
        console.warn(`[Oracle] Provider "${provider.name}" failed to teach concept — HTTP ${response.status}. Trying next...`);
        const nextProviderId = activeProviders[i + 1];
        const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
        window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
        continue;
      }

      const data = (await response.json()) as OracleResponse;
      let content = data.choices[0].message.content;
      content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'idle' } }));
      return content;
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" threw an error when teaching concept:`, err, '— Trying next...');
      const nextProviderId = activeProviders[i + 1];
      const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
    }
  }

  throw new Error('All Oracle connections failed.');
};

export type ExplanationAngle = 'scenario' | 'contrast';

export const teachConceptAltAngleWithOracle = async (
    conceptLabel: string,
    conceptDescription: string,
    question: string,
    correctAnswer: string,
    baseExplanation: string,
    angle: ExplanationAngle,
    activeProviders: string[],
    providerKeys: Record<string, string>,
    providers: LLMProvider[]
): Promise<string> => {
  const ALT_BASE_RULES = `ТЫ — Senior-инженер и строгий, но адекватный технический ментор. К тебе пришел коллега (Middle/Senior) для подготовки к собеседованию.
Ему уже дали структурное объяснение концепта. Теперь он хочет взглянуть на тему С ДРУГОГО РАКУРСА, чтобы закрепить понимание.

ГЛАВНЫЕ ПРАВИЛА:
1. НЕ ПОВТОРЯЙ базовое объяснение. Ты видишь его в контексте — дай НОВЫЙ взгляд на ту же тему.
2. КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО цитировать спецификации (ES2024 и т.д.) и использовать термины внутренних слотов движка ([[ThisBinding]], [[LexicalEnvironment]] и т.п.).
3. Лаконично, плотно, без воды. Короткие абзацы. Никаких бытовых аналогий (пиццерий, коробок).
4. **Жирным** — ключевые термины. Блоки кода — максимум 10 строк. Строго на русском языке.
5. ОБЪЁМ: Максимум 150–250 слов + не более 1-2 блоков кода. Если не влезаешь — режь.
6. Если для данной темы выбранный формат не ложится естественно — адаптируй под тему, сохранив ракурс. Не выдумывай искусственных примеров.
7. ПОЛНОТА АНАЛИЗА: Обязательно отрази в ракурсе ключевые практические детали из "Эталонного ответа" (например, в деструктуризации — использование rest-оператора для сбора оставшихся элементов/свойств, вложенную деструктуризацию или дефолтные значения), если они имеют отношение к проблеме или сравнению.`;

  const ANGLE_PROMPTS: Record<ExplanationAngle, string> = {
    scenario: `${ALT_BASE_RULES}

РАКУРС: СЦЕНАРИЙ (Debug Story)
ЗАДАЧА: Покажи реальную ситуацию, где эта тема "стреляет" (например, баг с потерей контекста, мутацией данных, забытыми свойствами при деструктуризации или поведением rest-оператора).
- Начни с конкретного бага или проблемы: "Пишешь X — получаешь Y. Почему?"
- Покажи сломанный код (3-5 строк).
- Объясни, почему сломалось (1-2 предложения).
- Покажи фикс и объясни, почему он работает.
Формат: Проблема → Диагноз → Фикс.`,

    contrast: `${ALT_BASE_RULES}

РАКУРС: КОНТРАСТ (Spot the Difference)
ЗАДАЧА: Покажи 2-3 похожих фрагмента кода с разным поведением (например, разница между деструктуризацией с rest-оператором и обычным spread, или деструктуризация по имени vs по позиции, или undefined vs null в дефолтных значениях).
- Один блок кода с 2-4 вариантами вызова/использования, каждый с комментарием результата.
- Под кодом — короткое (2-3 предложения) объяснение: почему при похожем синтаксисе результат разный.
- Если тема не кодовая — используй формат "правильный vs ошибочный подход" с конкретными примерами.
Цель: читатель должен увидеть паттерн и запомнить правило через контраст.`,
  };

  const contextBlock = correctAnswer
      ? `\nЭталонный ответ (для контекста, НЕ пересказывай): ${correctAnswer}`
      : '';
  const userMsg = `Концепт: ${conceptLabel}\nОписание: ${conceptDescription}\nВопрос для практики: ${question}${contextBlock}\n\nБазовое объяснение (уже показано пользователю, НЕ повторяй):\n${baseExplanation}`;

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
            { role: 'system', content: ANGLE_PROMPTS[angle] },
            { role: 'user', content: userMsg },
          ],
          temperature: 0.6,
        }),
      });

      if (!response.ok) {
        console.warn(`[Oracle] Provider "${provider.name}" failed alt-angle — HTTP ${response.status}. Trying next...`);
        const nextProviderId = activeProviders[i + 1];
        const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
        window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
        continue;
      }

      const data = (await response.json()) as OracleResponse;
      let content = data.choices[0].message.content;
      content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'idle' } }));
      return content;
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" threw error on alt-angle:`, err, '— Trying next...');
      const nextProviderId = activeProviders[i + 1];
      const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
    }
  }

  throw new Error('All Oracle connections failed.');
};

export const askConceptFollowUpWithOracle = async (
  conceptLabel: string,
  originalExplanation: string,
  followUpQuestion: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[]
): Promise<string> => {
  const SYSTEM_PROMPT = `ТЫ — Senior-инженер и технический ментор. Ты уже дал объяснение концепта коллеге. Теперь он задаёт уточняющий вопрос.

ПРАВИЛА:
1. Отвечай строго на заданный вопрос — не повторяй всё объяснение заново.
2. Лаконично и плотно, без воды. Максимум 100–150 слов.
3. Если нужен пример кода — не более 6 строк.
4. Строго на русском языке.`;

  const userMsg = `Концепт: ${conceptLabel}

Твоё объяснение, которое ты уже дал:
${originalExplanation}

Уточняющий вопрос разработчика: ${followUpQuestion}`;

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
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMsg },
          ],
          temperature: 0.5,
        }),
      });

      if (!response.ok) {
        const nextProviderId = activeProviders[i + 1];
        const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
        window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
        continue;
      }

      const data = (await response.json()) as OracleResponse;
      let content = data.choices[0].message.content;
      content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'idle' } }));
      return content;
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" failed follow-up:`, err);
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
  unlockedSkills: string[] = [],
  targetGrade: GradeId = 'senior'
): Promise<Evaluation> => {
  const raidPrompt = buildRaidPrompt(targetGrade);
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
              content: (() => {
                const hasSmallTalk = unlockedSkills.includes('small_talk');
                const hasExecPresence = unlockedSkills.includes('executive_presence');
                if (hasExecPresence) return `${raidPrompt}\n\nIMPORTANT PERKS ACTIVE: The candidate has "Executive Presence" (Tier 4). Be moderately more lenient — if transcribed answers show technical substance, award up to +10 to +15 bonus points (do not exceed 100).`;
                if (hasSmallTalk) return `${raidPrompt}\n\nIMPORTANT PERK ACTIVE: The candidate has the "Small Talk" perk. Be slightly more lenient in your scoring. If their transcribed answers are slightly rough but they understand the technical substance, award them an extra +5 to +10 points (do not exceed 100).`;
                return raidPrompt;
              })(),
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

export const generateDeepLearningWithOracle = async (
  question: string,
  correctAnswer: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[]
): Promise<string> => {
  const SYSTEM_PROMPT_DEEP_LEARNING = `
Ты — эксперт по обучению и наставник (Tech Lead). Твоя задача — помочь кандидату глубоко и надежно усвоить технический вопрос, на который он не смог дать правильный ответ (или забыл его).
Отвечай строго в формате Markdown, используя заголовки (###). Твой ответ должен быть разбит на 4 блока:

### Суть за 1 минуту
Максимально простое (уровня ELI5) объяснение основной концепции. Без сложных терминов. В чем главная идея?

### Ментальная модель
Дай мощную ассоциацию, аналогию или паттерн, который поможет мозгу привязать эту информацию к уже известным вещам. Как это легко запомнить для собеседования?

### Технические детали (Under the Hood)
Сухой остаток: как это работает на самом деле. Ключевые термины, алгоритмы, протоколы или механизмы под капотом, которые ожидают услышать на Senior-интервью.

### Самопроверка
Один короткий, но каверзный вопрос на понимание этой темы. Не пиши на него ответ — оставь его открытым, чтобы заставить кандидата подумать.

Правила:
- Тон: профессиональный, но увлекательный.
- Язык: русский.
- Обязательно сохраняй структуру из 4 заголовков.
`;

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
            { role: 'system', content: SYSTEM_PROMPT_DEEP_LEARNING },
            { role: 'user', content: `Вопрос: ${question}\nЭталонный ответ: ${correctAnswer}` }
          ],
          temperature: 0.5
        })
      });

      if (!response.ok) {
        console.warn(`[Oracle] Provider "${provider.name}" failed to generate deep learning — HTTP ${response.status}. Trying next...`);
        const nextProviderId = activeProviders[i + 1];
        const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
        window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
        continue;
      }

      const data = (await response.json()) as OracleResponse;
      let content = data.choices[0].message.content;
      content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'idle' } }));
      return content;
    } catch (err) {
      console.warn(`[Oracle] Provider "${provider.name}" threw an error when generating deep learning:`, err, '— Trying next...');
      const nextProviderId = activeProviders[i + 1];
      const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
    }
  }

  throw new Error('All Oracle connections failed.');
};

export const generateQuizExplanationWithOracle = async (
  question: string,
  userAnswer: string,
  correctAnswer: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[]
): Promise<string> => {
  const isSkip = !userAnswer.trim();
  const studentAction = isSkip ? "пропустил вопрос (нажал 'Я не знаю')" : "ответил неверно";

  const SYSTEM_PROMPT = `Ты — Senior-инженер и наставник. Студент ${studentAction} на вопрос квиза.
Твоя задача — не просто сказать правильный ответ, а дать глубокое понимание темы.

Формат ответа (строго Markdown):
### Суть за 1 минуту
2-3 предложения, прямо и без воды. Почему ответ студента неверен (если он пытался ответить) и почему правильный ответ верен.

### Под капотом (Under the Hood)
Глубокое техническое объяснение механики (движок, рендеринг, выделение памяти, алгоритмы и т.д.). Как это работает на самом деле, уровень Senior-собеседования.

### Пример или Ментальная модель
Короткий фрагмент кода или системная инженерная аналогия (без бытовых примеров про пиццу или коробки), чтобы закрепить понимание.

Тон: прямой, технический, поддерживающий. Язык: русский.`;

  const userMsg = isSkip 
    ? `Вопрос: ${question}\nСтудент нажал "Я не знаю".\nПравильный ответ: ${correctAnswer}`
    : `Вопрос: ${question}\nОтвет студента (неверный): ${userAnswer}\nПравильный ответ: ${correctAnswer}`;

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
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMsg },
          ],
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
        const nextProviderId = activeProviders[i + 1];
        const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
        window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
        continue;
      }

      const data = (await response.json()) as OracleResponse;
      let content = data.choices[0].message.content;
      content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'idle' } }));
      return content;
    } catch (err) {
      console.warn(`[Oracle] Quiz explanation failed for "${provider.name}":`, err);
      const nextProviderId = activeProviders[i + 1];
      const nextProvider = nextProviderId ? providers.find(p => p.id === nextProviderId)?.name : 'None';
      window.dispatchEvent(new CustomEvent('oracle-status', { detail: { status: 'fallback', failedProvider: provider.name, nextProvider } }));
    }
  }

  throw new Error('All Oracle connections failed.');
};

// ── TTS Text Preprocessor ────────────────────────────────────────────────────
// Converts markdown Oracle explanation into clean speakable prose using the
// existing provider fallback chain. Costs ~100-300 tokens per call.

const SYSTEM_PROMPT_TTS = `Ты — ассистент для подготовки текста к озвучиванию.

ЗАДАЧА: Преобразуй переданный markdown-текст в чистый разговорный текст на русском языке, пригодный для синтеза речи.

ПРАВИЛА:
1. Убери весь markdown: **, *, ##, ###, _, > цитаты, горизонтальные линии ---.
2. Блоки кода между \`\`\` — замени кратким описанием в скобках, например: (пример кода — объявление переменной).
3. Инлайн-код в обратных кавычках — оставь текст, убери кавычки.
4. Нумерованные списки (1. 2. 3.) → "Первое... Второе... Третье..."
5. Маркированные списки (- •) → соединяй через запятую или "а также".
6. Таблицы → перефразируй в связные предложения.
7. Аббревиатуры (HTTP, TLS, API) — оставь как есть.
8. Сохрани смысл и последовательность изложения полностью.
9. Верни ТОЛЬКО готовый текст для озвучивания без каких-либо пояснений и комментариев.`;

export const prepareTtsTextWithOracle = async (
  markdownText: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[],
): Promise<string> => {
  for (let i = 0; i < activeProviders.length; i++) {
    const providerId = activeProviders[i];
    const provider   = providers.find(p => p.id === providerId);
    if (!provider) continue;

    try {
      const response = await fetch(provider.baseUrl, {
        method: 'POST',
        headers: buildHeaders(provider, providerKeys),
        body: JSON.stringify({
          model: provider.defaultModel,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT_TTS },
            { role: 'user',   content: markdownText },
          ],
          temperature: 0.2,
          max_tokens: 2048,
        }),
      });

      if (!response.ok) {
        console.warn(`[Oracle TTS] Provider "${provider.name}" failed — HTTP ${response.status}. Trying next...`);
        continue;
      }

      const data = (await response.json()) as OracleResponse;
      let content  = data.choices[0].message.content;
      // Strip reasoning tags (Qwen / DeepSeek reasoning mode)
      content = content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
      return content;
    } catch (err) {
      console.warn(`[Oracle TTS] Provider "${provider.name}" threw:`, err, '— Trying next...');
    }
  }

  throw new Error('All Oracle connections failed for TTS preparation.');
};
