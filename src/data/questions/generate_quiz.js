import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// === НАСТРОЙКИ ===
const API_URL = 'http://localhost:1234/v1/chat/completions';
const MODEL = ''; // Имя модели в LM Studio (пусто = берёт загруженную)
const INPUT_DIR = __dirname;                            // src/data/questions/
const OUTPUT_DIR = path.join(__dirname, '..', 'quiz'); // src/data/quiz/
const LOG_FILE = path.join(__dirname, 'error_log.txt');
const BATCH_SIZE = 2;
const REQUEST_DELAY_MS = 500;
const MAX_RETRIES = 2;

// node generate_quiz.js --test  — 1 вопрос из javascript.json, вывод в консоль
// node generate_quiz.js         — обрабатывает все файлы
const TEST_MODE = process.argv.includes('--test');

const SKIP_FILES = new Set(['x_javascript.json', 'generate_quiz.js', 'index.ts']);

// === ПРОМПТ ===
const MAX_QUIZZES_PER_QUESTION = 10;

const SYSTEM_PROMPT = `Ты — Lead Software Engineer и технический интервьюер с глубоким опытом в Fullstack-разработке, Backend, DevOps, Архитектуре, Базах данных, Безопасности и AI.
Твоя задача: преобразовать предоставленные исходные данные (вопрос + ответ) в серию узких, конкретных квиз-вопросов.

ИНСТРУКЦИИ:
1. Проанализируй исходный вопрос и ответ. Выдели из них ключевые концепции, ловушки и частые ошибки.
2. Сгенерируй от 1 до ${MAX_QUIZZES_PER_QUESTION} отдельных квиз-вопросов на основе этих концепций.
   - Количество определяется богатством исходного ответа: простой ответ → 1-2 квиза, детальный ответ с несколькими аспектами → 5-10 квизов.
   - Пример: если вопрос про "var vs let vs const", создай отдельные вопросы про "hoisting", "TDZ", "переобъявление", "область видимости", "const и объекты".
   - НЕ делай один общий вопрос — это бесполезно для подготовки к собеседованию.
3. Для каждого квиз-вопроса:
   - Сформулируй вопрос кратко и конкретно.
   - Создай ровно 4 варианта ответа (options).
   - Один вариант должен быть правильным ("isCorrect": true).
   - Три варианта должны быть неправильными ("isCorrect": false).
   - ВАЖНО: неправильные варианты должны быть реалистичными (common pitfalls junior/middle разработчиков), а не абсурдными.
   - Правильный ответ должен стоять на разных позициях (не всегда o1).
   - Установи "multiSelect": true если вопрос предполагает несколько правильных ответов одновременно.
     Примеры когда multiSelect: true уместен:
     * "Какие из перечисленных методов создают микрозадачи?" → Promise.then И queueMicrotask оба верны
     * "Какие операторы вернут true при сравнении null == undefined?" → нестрогое == верно
     * "Какие из перечисленных способов позволяют привязать контекст this?" → bind, call, apply — все три верны
     При multiSelect: true обязательно пометь ВСЕ правильные варианты isCorrect: true (их должно быть 2-3).
     В остальных случаях multiSelect: false и ровно 1 правильный ответ.
4. Правило ID: бери оригинальный ID исходного вопроса и добавляй порядковый номер квиза.
   Формат: "{original_id}_quiz_{n}". Пример: "js_001" → "js_001_quiz_1", "js_001_quiz_2".
5. Поле "category" должно строго соответствовать категории исходного вопроса.
   Допустимые значения: "ai", "algorithms", "architecture", "css", "databases", "devops", "javascript", "next", "node", "performance", "react_native", "react", "security", "soft_skills", "system_design", "testing", "typescript", "vue", "web_basics".
6. Все вопросы и варианты ответов — на русском языке.

ФОРМАТ ВЫВОДА — только чистый JSON-массив без markdown-кавычек и без какого-либо текста вне JSON:
[
  {
    "id": "{original_id}_quiz_1",
    "category": "javascript",
    "question": "Текст вопроса",
    "options": [
      {"id": "o1", "text": "Вариант A", "isCorrect": false},
      {"id": "o2", "text": "Правильный ответ", "isCorrect": true},
      {"id": "o3", "text": "Вариант C", "isCorrect": false},
      {"id": "o4", "text": "Вариант D", "isCorrect": false}
    ],
    "multiSelect": false
  }
]`;

// === ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ===

// Убирает trailing commas: [1,2,] → [1,2]
function parseJSON(text) {
    return JSON.parse(text.replace(/,(\s*[}\]])/g, '$1'));
}

function logError(msg) {
    const line = `[${new Date().toISOString()}] ${msg}\n`;
    console.error(msg);
    fs.appendFileSync(LOG_FILE, line);
}

function extractJSON(text) {
    let s = text.trim();

    // Убираем <think>...</think> (режим reasoning у Qwen/DeepSeek)
    s = s.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

    // Убираем markdown ```json ... ```
    const mdMatch = s.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (mdMatch) s = mdMatch[1].trim();

    // Ищем первый [ или {
    const arrIdx = s.indexOf('[');
    const objIdx = s.indexOf('{');

    if (arrIdx !== -1 && (objIdx === -1 || arrIdx < objIdx)) {
        return s.slice(arrIdx, s.lastIndexOf(']') + 1);
    } else if (objIdx !== -1) {
        return s.slice(objIdx, s.lastIndexOf('}') + 1);
    }
    return s;
}

function parseModelOutput(text) {
    try {
        const extracted = extractJSON(text);
        const parsed = JSON.parse(extracted);
        if (Array.isArray(parsed)) return parsed;
        const wrapped = Object.values(parsed).find(v => Array.isArray(v));
        return wrapped || null;
    } catch {
        return null;
    }
}

function validateQuiz(item) {
    return (
        item &&
        typeof item.id === 'string' &&
        typeof item.category === 'string' &&
        typeof item.question === 'string' &&
        Array.isArray(item.options) &&
        item.options.length === 4 &&
        item.options.filter(o => o.isCorrect === true).length >= 1 &&
        (item.multiSelect === true || item.options.filter(o => o.isCorrect === true).length === 1) &&
        typeof item.multiSelect === 'boolean'
    );
}

// === API ===

async function callAPI(batch) {
    const userContent = batch.map(q =>
        `--- QUESTION ---\nID: ${q.id}\nCategory: ${q.category}\nQuestion: ${q.question}\nAnswer: ${q.answer}\n--- END ---`
    ).join('\n\n');

    const body = {
        messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userContent }
        ],
        temperature: 0.3,
        max_tokens: -1,
    };
    if (MODEL) body.model = MODEL;

    const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const err = await response.text().catch(() => '');
        throw new Error(`HTTP ${response.status}: ${err.slice(0, 200)}`);
    }

    const data = await response.json();
    if (!data.choices?.[0]?.message?.content) {
        throw new Error('Пустой ответ от API');
    }
    return data.choices[0].message.content;
}

// === ТЕСТ — 1 ВОПРОС ===

async function runTest() {
    console.log('=== ТЕСТ: 1 вопрос из javascript.json ===\n');

    const jsFile = path.join(INPUT_DIR, 'javascript.json');
    const rawData = parseJSON(fs.readFileSync(jsFile, 'utf8'));
    const question = rawData.find(q => q?.id && q.question && q.answer);

    if (!question) {
        console.error('Нет подходящего вопроса в javascript.json');
        return;
    }

    console.log('Входной вопрос:');
    console.log(JSON.stringify(question, null, 2));
    console.log('\nОтправляю запрос к модели...\n');

    try {
        const rawText = await callAPI([question]);
        console.log('Сырой ответ модели:');
        console.log(rawText);
        console.log('\n---\n');

        const parsed = parseModelOutput(rawText);
        if (!parsed) {
            console.error('Не удалось распарсить JSON из ответа');
            return;
        }

        console.log(`Распарсено квизов: ${parsed.length}`);
        parsed.forEach((q, i) => {
            const valid = validateQuiz(q);
            console.log(`\n[${i + 1}] ${valid ? 'OK' : 'НЕВАЛИДНЫЙ'} — ${q.id}`);
            if (valid) {
                console.log(`  Вопрос: ${q.question}`);
                q.options.forEach(o => console.log(`  ${o.isCorrect ? '✓' : '✗'} ${o.text}`));
            } else {
                console.log('  Содержимое:', JSON.stringify(q, null, 2));
            }
        });
    } catch (e) {
        console.error('Ошибка запроса:', e.message);
    }
}

// === ПОЛНАЯ ОБРАБОТКА ===

// Дописывает квизы в файл сразу после каждого батча.
// totalWritten — сколько уже записано (нужно для запятых между элементами).
function appendQuizzesToFile(outputPath, quizzes, totalWritten) {
    for (const quiz of quizzes) {
        const separator = totalWritten > 0 ? ',\n' : '';
        const jsonStr = JSON.stringify(quiz, null, 2)
            .split('\n')
            .map(line => '  ' + line)
            .join('\n');
        fs.appendFileSync(outputPath, separator + jsonStr, 'utf8');
        totalWritten++;
    }
    return totalWritten;
}

async function processFile(fileName) {
    const inputPath = path.join(INPUT_DIR, fileName);
    const baseName = path.parse(fileName).name;
    const outputPath = path.join(OUTPUT_DIR, `${baseName}.json`);

    // 1. Пропускаем файл если квиз уже сгенерирован
    if (fs.existsSync(outputPath)) {
        console.log(`\n--- Пропуск: ${fileName} (уже есть ${outputPath}) ---`);
        return;
    }

    console.log(`\n--- Обработка: ${fileName} ---`);

    let rawData;
    try {
        rawData = parseJSON(fs.readFileSync(inputPath, 'utf8'));
    } catch (e) {
        logError(`ПРОПУСК ${fileName}: ${e.message}`);
        return;
    }

    if (!Array.isArray(rawData)) {
        logError(`ПРОПУСК ${fileName}: ожидался массив`);
        return;
    }

    const questions = rawData.filter(q =>
        q?.id && typeof q.question === 'string' && typeof q.answer === 'string' && q.category
    );

    if (questions.length === 0) {
        logError(`ПРОПУСК ${fileName}: нет валидных вопросов`);
        return;
    }

    console.log(`Найдено вопросов: ${questions.length}`);

    // 2. Создаём файл заранее и открываем JSON-массив
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    fs.writeFileSync(outputPath, '[\n', 'utf8');
    let totalWritten = 0;

    const totalBatches = Math.ceil(questions.length / BATCH_SIZE);

    for (let i = 0; i < questions.length; i += BATCH_SIZE) {
        const batch = questions.slice(i, i + BATCH_SIZE);
        const batchNum = Math.floor(i / BATCH_SIZE) + 1;
        console.log(`  Батч ${batchNum}/${totalBatches} (вопросы ${i + 1}-${Math.min(i + BATCH_SIZE, questions.length)})...`);

        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                const rawText = await callAPI(batch);
                const parsed = parseModelOutput(rawText);

                if (!parsed) {
                    if (attempt < MAX_RETRIES) { console.log(`    Попытка ${attempt}: невалидный JSON, повтор...`); continue; }
                    logError(`  ОШИБКА батча ${batchNum}: невалидный JSON после ${MAX_RETRIES} попыток`);
                    break;
                }

                const valid = parsed.filter(item => {
                    if (validateQuiz(item)) return true;
                    logError(`  Пропуск невалидного элемента: ${JSON.stringify(item).slice(0, 100)}`);
                    return false;
                });

                // 3. Пишем сразу в файл, не копим в памяти
                totalWritten = appendQuizzesToFile(outputPath, valid, totalWritten);
                console.log(`    OK: ${valid.length} квизов (итого: ${totalWritten})`);
                break;
            } catch (e) {
                if (attempt < MAX_RETRIES) { console.log(`    Попытка ${attempt}: ${e.message}, повтор...`); }
                else logError(`  ОШИБКА батча ${batchNum}: ${e.message}`);
            }
        }

        if (i + BATCH_SIZE < questions.length) {
            await new Promise(r => setTimeout(r, REQUEST_DELAY_MS));
        }
    }

    // 4. Закрываем JSON-массив
    if (totalWritten === 0) {
        fs.unlinkSync(outputPath); // удаляем пустой файл
        logError(`${fileName}: квизов не сгенерировано`);
        return;
    }

    fs.appendFileSync(outputPath, '\n]\n', 'utf8');
    console.log(`ГОТОВО: ${totalWritten} квизов -> ${baseName}.json`);
}

async function main() {
    console.log('=== ГЕНЕРАТОР КВИЗОВ ===\n');

    const files = fs.readdirSync(INPUT_DIR).filter(f => {
        if (!f.endsWith('.json')) return false;
        if (SKIP_FILES.has(f)) return false;
        return fs.statSync(path.join(INPUT_DIR, f)).isFile();
    });

    if (files.length === 0) { console.log('Нет JSON файлов для обработки.'); return; }

    console.log(`Файлов: ${files.length}, вывод в: ${OUTPUT_DIR}\n`);

    for (const file of files) {
        await processFile(file);
    }

    console.log('\n=== ЗАВЕРШЕНО ===');
}

if (TEST_MODE) {
    runTest();
} else {
    main();
}
