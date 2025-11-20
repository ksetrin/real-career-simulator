# Wave 7: Boss Raids (The Mock Interview)

## 📖 Context & Architecture
We are introducing a high-stakes "Boss Raid" mode. This represents a full mock interview. Instead of immediate feedback per question, the user must answer 3 high-tier questions sequentially. The LLM evaluates the entire session at the end. 

**Strict Constraints:**
- Single File Architecture (`App.tsx`). Do NOT split into multiple files yet.
- Zero Backend. 

## 🎯 Tasks

### Task 1: Raid State & Economy
- Add a new consumable to the Tavern Shop: `Raid Ticket`. Cost: 5 Crystals. 
- Add state: `raidTickets` (number, default 0, sync to `localStorage`).
- Add state for the active raid: 
  - `raidState: 'inactive' | 'active' | 'evaluating' | 'result'`
  - `raidQuestions: Question[]` (Array of 3 random questions where `minLevel >= 3`)
  - `raidAnswers: string[]` (User's answers)
  - `raidResult: { score: number, feedback: string } | null`

### Task 2: Entering the Raid
- In the Header or main Arena view, if `raidTickets > 0`, show a prominent, aggressive button: `[☠️ START BOSS RAID (Consumes 1 Ticket)]`.
- Clicking it sets `raidState` to `'active'`, deducts 1 ticket, selects 3 hard questions, and hides the normal Arena/Tavern/Talents views.

### Task 3: The Raid UI (Active Mode)
- Design a distinct, intimidating UI (e.g., red accents instead of blue/purple).
- Show progress: "Question X of 3".
- Display the current Raid Question and a `<textarea>`.
- Button: `[Next Question]` (or `[Submit Raid]` on the final question).
- The user cannot see answers or feedback during this phase.

### Task 4: The Final Judgement (Oracle Batch Evaluation)
- When the 3rd answer is submitted, set `raidState` to `'evaluating'`.
- Combine the 3 QA pairs into a single prompt for the LLM. 
- **System Prompt tweak:** "Ты — Техлид. Оцени мок-интервью кандидата. Кандидат ответил на 3 вопроса. Оцени его общие знания от 0 до 100 и дай один общий жесткий фидбек. Верни ТОЛЬКО JSON: {\"score\": number, \"feedback\": \"текст\"}."
- **User Message:** "Q1: [q] / A1: [ans] / User1: [userAns] \n Q2... etc."

### Task 5: Raid Loot
- If the Oracle returns a `score >= 80`:
  - Show "VICTORY" screen.
  - Reward: +100 Global EXP, +5 Crystals.
- If `score < 80`:
  - Show "DEFEAT" screen.
  - Reward: +10 Global EXP (consolation prize), 0 Crystals.
- Include a `[Return to Base]` button that resets the raid state.

## 🧪 Validation & Self-Check Protocol
**CRITICAL INSTRUCTION:** Ensure that:
1. The Raid UI properly prevents the user from cheating (no "Show Answer" buttons).
2. The payload to the local LLM correctly formats all 3 questions and answers into a single string to avoid multiple fetch calls.
3. The JSON parser is robust enough to handle the larger response from the LLM.