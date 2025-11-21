# Wave 9: The Great Refactoring (Phase 1 - Foundations & State)

## 📖 Context
We are migrating from a monolithic `App.tsx` (~500 lines) to a modular architecture based on simplified Feature-Sliced Design (FSD). This is a pure refactoring wave; **NO new features** are to be added. 

This chat session operates with a clean context. You must rely strictly on `SYSTEM_PROTOCOL.md` and `README.md` for architectural rules and constraints.

## 🎯 Tasks

### Task 1: Scaffolding the `shared` Layer
Extract all hardcoded data, types, and external communications into isolated modules.
1. **`src/shared/types/index.ts`**: Define and export all interfaces (`Question`, `Evaluation`, `SkillData`, `ArchiveEntry`, `Artifact`, `RaidState`).
2. **`src/shared/constants/index.ts`**: Move `DEFAULT_SKILLS`, `CATEGORY_LABELS`, `CATEGORY_GRADIENTS`, and the `ARTIFACTS` array here.
3. **`src/shared/api/oracle.ts`**: Extract the LLM `fetch` logic into a reusable async function `evaluateWithOracle(question, correctAnswer, userAnswer)`. It must return a structured response and handle network/CORS errors gracefully.

### Task 2: Centralizing Business Logic (The Engine)
Create **`src/shared/hooks/useGameState.ts`**.
- Extract ALL React state (`useState`) and `localStorage` synchronization (`useEffect`) from `App.tsx` into this custom hook.
- Move the core business logic functions here:
  - Daily Reset Engine (checks `lastPlayedDate`, refills energy, updates streak).
  - `handleClaim` (calculates base EXP, applies Artifact multipliers from inventory, checks for 90+ legendary drops, updates global and category EXP, handles level-ups, and pushes to `archiveLogs`).
- Return a structured object containing state values and mutator functions.

### Task 3: Extracting Views
Create the presentation layer in `src/views/`. These components will consume props or use the `useGameState` hook directly.
1. **`src/views/DashboardView.tsx`**: The central hub (stats, navigation buttons).
2. **`src/views/ArenaView.tsx`**: The standard single-question training mode.
3. **`src/views/TavernView.tsx`**: The shop for Energy, Raid Tickets, and Armory Artifacts.
4. **`src/views/TalentsView.tsx`**: The skill mastery progression bars.
5. **`src/views/ArchiveView.tsx`**: The historical log of legendary answers and Boss Raids.
6. **`src/views/RaidView.tsx`**: The hardcore 3-question Boss Raid mode.

### Task 4: `App.tsx` Cleanup (The Entry Point)
Refactor `src/App.tsx` to act strictly as the root layout wrapper and view router.
- It must initialize `useGameState()`.
- It must render a shared `Header` component (extract the top bar into `src/widgets/Header.tsx`).
- It must use a standard `switch (currentView)` or conditional rendering to display the correct View component from Task 3.

## 🚀 Execution & Delivery Protocol
**CRITICAL INSTRUCTION FOR THE AI AGENT:** Generating all files at once will cause context truncation. You must execute this refactoring iteratively:
1. **Step 1:** Output the code for `src/shared/types/index.ts`, `src/shared/constants/index.ts`, and `src/shared/api/oracle.ts`.
2. **Step 2:** Output the complete code for `src/shared/hooks/useGameState.ts`.
3. Stop and wait for the user to confirm successful implementation of the shared layer before generating the UI Views and `App.tsx`.