```markdown
# Wave 4: The Talent Tree (Skill Mastery)

## 📖 Context & Architecture
We are introducing a "Talent Tree" (Skill Mastery) system. Previously, all EXP went into a single global pool. Now, questions belong to specific categories (e.g., JavaScript, React Native). When a user answers correctly, they gain Global EXP *and* Category-specific EXP. 

**Strict Constraints:**
- **Zero Backend.** Direct fetch to localhost LLM remains.
- **Single File Architecture (`App.tsx`).** Do NOT split into multiple files yet.
- **No Routing Libraries.** Do NOT use `react-router`. Handle navigation via a simple state string (e.g., `currentView: 'arena' | 'talents'`).
- **Speed > Perfection. KISS, YAGNI.** Keep the Talent UI simple (just lists of progress bars for now).

## 🎯 Tasks

### Task 1: Standardize Data (`src/data/questions.json`)
Update the JSON objects.
- Ensure every question has a strict `category` string property. Use exact keys: `"javascript"`, `"react"`, `"react_native"`, `"architecture"`, `"web_basics"`.
- Example: `{ "id": 1, "topic": "React Native", "category": "react_native", "minLevel": 1, "question": "...", "answer": "..." }`

### Task 2: State Expansion (Skill Tracking)
Add a new state to track skill mastery in `localStorage` (`iid_skills`).
- Structure: `Record<string, { level: number, exp: number }>`
- Example initialization: 
  ```typescript
  const defaultSkills = {
    javascript: { level: 1, exp: 0 },
    react: { level: 1, exp: 0 },
    react_native: { level: 1, exp: 0 },
    architecture: { level: 1, exp: 0 }
  };

```

* Ensure safe parsing from `localStorage` so the app doesn't crash on older saves. Merge existing data with the `defaultSkills` object.

### Task 3: Dual EXP Distribution Logic

Update the `handleClaim` function:

1. Calculate `gainedExp = Math.round(evaluation.score / 5)`.
2. Add `gainedExp` to the global `exp` (handling level-ups as before).
3. Add `gainedExp` to the specific `skills[currentQuestion.category].exp`.
4. If a specific skill's `exp >= 100`, increase that skill's `level` by 1 and subtract 100 from its `exp`.
5. Sync everything to `localStorage`.

### Task 4: View Navigation & The Talent UI

Introduce a `currentView` state: `'arena' | 'talents'`.

* **Header Update:** Add a toggle button in the header: `[View Talents]` (if in arena) or `[Back to Arena]` (if in talents).
* **Talents View (`currentView === 'talents'`):**
* Hide the Arena and Tavern when this view is active.
* Render a grid or list of cards for each tracked skill.
* Each card should display: Category Name, Current Level, and a progress bar showing `exp`/100.
* Use Tailwind gradients to make each skill look distinct (e.g., Yellow for JS, Cyan for React, Blue for React Native).



## 🧪 Validation & Self-Check Protocol

**CRITICAL INSTRUCTION FOR THE AI AGENT:** Before completing your output, you MUST provide a "Testing Checklist" in comments, ensuring:

1. **Safe Initialization:** If `localStorage.getItem('iid_skills')` is null, does the app initialize `defaultSkills` without throwing an undefined error?
2. **Navigation:** Can the user switch between the Arena and the Talent screen without losing the current question state or Oracle evaluation?
3. **Dual Leveling:** When gaining EXP, does the specific category progress bar update correctly alongside the global bar?
4. **No Router:** Ensure `react-router-dom` is absolutely NOT imported or used.
