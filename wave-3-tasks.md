# Wave 3: The Tavern & Habit Formation (Energy & Streaks)

## 📖 Context & Architecture
To prevent burnout and build a long-term habit, we are introducing an "Energy" system and "Streaks". This limits daily intake (5 questions/day) and rewards consistency.

**Strict Constraints:**
- Use `localStorage` to track `lastPlayedDate` and `streak`.
- The system must detect a new day to refill energy.
- No external libraries for date handling (use native `Date`).

## 🎯 Tasks

### Task 1: Energy & Streak State
Update the game state in `localStorage` to include:
- `energy` (number, max 5).
- `streak` (number, starting at 1).
- `lastPlayedDate` (string, ISO format YYYY-MM-DD).

### Task 2: Daily Reset Logic
Implement a logic on app initialization:
1. Get `today` (YYYY-MM-DD).
2. Compare with `lastPlayedDate`.
3. **New Day Case:** If `today > lastPlayedDate`:
   - Refill `energy` to 5.
   - If `today` is exactly 1 day after `lastPlayedDate`, increment `streak`.
   - If more than 1 day has passed, reset `streak` to 1.
   - Update `lastPlayedDate` to `today`.
4. **Same Day Case:** Keep current `energy` and `streak`.

### Task 3: Energy Consumption
- Every time the user clicks `[Claim EXP & Next Question]`, decrease `energy` by 1.
- Save the new `energy` value to `localStorage`.

### Task 4: The Tavern UI (Out of Energy)
- If `energy === 0`, hide the "Battle Arena" and show a "Tavern Screen".
- **Tavern Design:**
  - Message: "Вы истощены. Отдыхайте в таверне до завтра, чтобы восстановить силы."
  - Visual: A cozy, dark-themed illustration or icon (e.g., a mug or a bed).
  - Countdown (Optional/Mock): "Энергия восстановится через X часов" (simple calculation until midnight).
  - **Dev Cheat Button:** Add a small, discrete "Refill Energy (Debug)" button to allow testing multiple times today.

### Task 5: Header UI Update
- Add **Energy Counter:** `⚡️ Energy: 5/5` (using a yellow/cyan accent).
- Add **Streak Counter:** `🔥 Streak: 3 Days` (using an orange/red accent).

## 🧪 Validation & Self-Check Protocol
**CRITICAL INSTRUCTION:** Your output must include logic to verify:
1. **Persistence:** Does energy stay at 4 if I refresh the page after 1 question?
2. **Streak Logic:** Does the streak increment correctly if the `lastPlayedDate` is mocked to "yesterday"? (Implement a small mock-test function in console).
3. **Zero State:** Does the Tavern screen trigger immediately when `energy` reaches 0?
4. **Date Consistency:** Does the logic handle month/year rollovers correctly (using `Date` objects comparison instead of just string day comparison)?