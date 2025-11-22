# Wave 10: The Great Refactoring (Phase 2 - Views & Widgets)

## 📖 Context
We are continuing the migration from the monolithic `App.tsx` (which previously exceeded 500 lines) to a modular FSD-based architecture. Phase 1 (Data & Logic) is assumed to be complete, meaning all types, constants, and the `useGameState` hook are already available in `src/shared/`. 

This phase focuses entirely on the UI layer. We will extract the inline JSX from `App.tsx` into dedicated View and Widget components.

**Strict Constraints:**
- Rely strictly on `SYSTEM_PROTOCOL.md` and `README.md`.
- No new features or styling changes. Copy the exact Tailwind classes and HTML structure from the original `App.tsx`.
- Keep the components purely functional. State mutations should be handled by calling functions provided by `useGameState`.

## 🎯 Tasks

### Task 1: UI Widgets (`src/widgets/`)
Extract reusable UI blocks that are shared across multiple views.
1. **`src/widgets/ViewHeader.tsx`**: Extract the `ViewHeader` component (the back button and title).
2. **`src/widgets/LevelUpModal.tsx`**: Extract the Level Up overlay (the fixed modal that appears when `showLevelUp` is true).

### Task 2: High-Level Views (`src/views/`)
Extract the distinct screens into their own files. They should accept a unified `gameState` prop (or consume a GameState Context, depending on how Phase 1 was implemented) to access data and actions.
1. **`src/views/DashboardView.tsx`**: The `currentView === 'dashboard'` block. (Stats grid, workdesk buttons).
2. **`src/views/ArenaView.tsx`**: The `currentView === 'arena'` block. (Training UI, evaluating state, Oracle feedback).
3. **`src/views/TalentsView.tsx`**: The `currentView === 'talents'` block. (Skill progression bars).
4. **`src/views/TavernView.tsx`**: The `currentView === 'tavern'` block. (Consumables and Armory shop).
5. **`src/views/ArchiveView.tsx`**: The `currentView === 'archive'` block. (Logs list and detailed log view).
6. **`src/views/RaidView.tsx`**: The `raidState !== 'inactive'` block. (The Boss Raid screen).

### Task 3: Root Entry (`src/App.tsx`)
Rewrite `App.tsx` to act purely as the application shell and view router.
- Initialize the global state: `const gameState = useGameState();`
- Render the `LevelUpModal` conditionally.
- Render `RaidView` if `gameState.raidState !== 'inactive'`.
- Otherwise, use a `switch (gameState.currentView)` statement to render the appropriate View component (`DashboardView`, `ArenaView`, etc.), passing the `gameState` object to them.
- Keep the `Footer Meta` at the bottom.

## 🚀 Execution & Delivery Protocol
**CRITICAL INSTRUCTION FOR THE AI AGENT:** To prevent token truncation and context loss, do not attempt to output all 6 views in a single message. Follow this strict output sequence:
1. **Step 1:** Output the code for `src/widgets/ViewHeader.tsx`, `src/widgets/LevelUpModal.tsx`, and `src/App.tsx` (the router shell).
2. **Step 2:** Stop and wait.
3. Once the user confirms Step 1, output the code for `DashboardView.tsx`, `TavernView.tsx`, and `TalentsView.tsx`.
4. **Step 3:** Stop and wait.
5. Once the user confirms Step 2, output the code for the most complex views: `ArenaView.tsx`, `ArchiveView.tsx`, and `RaidView.tsx`.