```markdown
# Wave 2: The Oracle of Knowledge (Integration Phase)

## 📖 Context & Architecture
We are transitioning the MVP from simple "Show Answer / Self-Assess" buttons to an AI-driven Oracle system. The user will type their answer into a textarea, and a local LLM (running via LM Studio at `http://localhost:1234/v1/chat/completions`) will evaluate it.

**Strict Constraints:**
- Zero Backend. Direct fetch from Vite (React) to localhost.
- No new complex state libraries. Use native React hooks.
- Code must be robust against JSON parsing errors from the LLM.
- **Speed > Perfection. Clarity > Completeness. Simplicity (KISS, YAGNI) is the highest priority.**

## 🎯 Tasks

### Task 1: Update Data Source (`src/data/questions.json`)
Modify the existing JSON array.
- Add a `minLevel` (number) property to all objects.
- Ensure complex questions (e.g., React Native architecture, Fiber) have `minLevel: 3` or higher.
- Add 3-5 basic questions (e.g., "Difference between let and const", "What is JSX?") with `minLevel: 1`.

### Task 2: Game State & Filtering
- Implement filtering logic: The game loop must ONLY pick questions where `question.minLevel <= user.level`.
- If the user levels up, instantly include the new tier of questions in the available pool.

### Task 3: Local LLM Integration (The Oracle)
Create an async evaluation function.
- **Endpoint:** `POST http://localhost:1234/v1/chat/completions`
- **Payload Structure (OpenAI format):**
  ```json
  {
    "model": "local-model",
    "messages": [
      {
        "role": "system",
        "content": "Ты — строгий технический интервьюер. Оцени ответ кандидата на основе эталонного ответа. Верни ТОЛЬКО валидный JSON без маркдауна: {\"score\": number, \"feedback\": \"краткий комментарий на русском\"}. Шкала score от 0 до 100."
      },
      {
        "role": "user",
        "content": "Вопрос: {question}\nЭталон: {correctAnswer}\nОтвет кандидата: {userAnswer}"
      }
    ],
    "temperature": 0.3
  }

```

### Task 4: Arena UI Update (Textarea & Feedback)

* Replace the "Show Answer" button with a `<textarea>` and a "Submit to Oracle" button.
* **Loading State:** Disable input/button and show a clear "Oracle is analyzing..." indicator during the fetch.
* **Result UI:** After fetching, display:
* The `score` (e.g., 85%).
* The `feedback` string.
* An updated button: `[Claim EXP & Next Question]` which adds `Math.round(score / 5)` to total EXP.


* **Error UI:** If fetch fails, show a bold error: "Oracle is offline. Is LM Studio running on port 1234?"

## 🧪 Validation & Self-Check Protocol

**CRITICAL INSTRUCTION FOR THE AI AGENT:** Before completing your output, you MUST provide a "Testing Checklist" formatted as a comment block or console logs within the code, and ensure your implementation handles the following:

1. **Filtering check:** Are level 3 questions hidden when `level` is 1?
2. **API check:** Is the `fetch` properly formatting the payload for the OpenAI completions standard?
3. **JSON parsing check:** Did you wrap the `JSON.parse(llm_response)` in a `try/catch` block? Implement a regex cleaner to strip markdown ticks (e.g., `json ... `) from the LLM response before parsing, as local LLMs often hallucinate formatting.
