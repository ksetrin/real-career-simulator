# Idle Interview Defense — System Context Router & Project Root

## 1. Project Vector & Meta-Information
**Idle Interview Defense** is a zero-backend, browser-based gamified application for technical interview preparation. It combines the dopamine loop of an "Idle/Tower Defense" game (grinding EXP, leveling up, managing energy, buying artifacts) with real, hardcore technical interview questions evaluated by a local LLM (Oracle).

## 2. Absolute Priorities (Override Hierarchy)
1. **Zero Backend & Local Execution:** The application MUST run entirely in the browser. Persistence relies strictly on `localStorage`. External APIs are forbidden except for local LLM endpoints (e.g., `http://localhost:1234/v1/chat/completions`).
2. **LLM Resilience:** The application must never crash due to LLM hallucinations. All JSON parsing from the Oracle must be wrapped in `try/catch` blocks with robust fallback UI states.
3. **State Integrity:** The user's progress (`exp`, `inventory`, `archiveLogs`) is sacred. State mutations must be deterministic and safely merged with previous `localStorage` saves to prevent wiping user data upon schema updates.
4. **Architectural Modularity:** The project has exited the MVP phase. Code MUST follow simplified Feature-Sliced Design (FSD) principles. 

## 3. Global Rules & Constraints
- **Styling:** Tailwind CSS exclusively. The aesthetic is Dark, Neo-Brutalist, and Cyberpunk. Do not introduce component libraries (MUI, AntD) without explicit authorization.
- **State Management:** Native React Hooks (`useState`, `useEffect`, `useCallback`). No Redux, Zustand, or MobX.
- **Routing:** No external routing libraries (e.g., `react-router`). Navigation is handled via state-based view switching.
- **FSD Import Rules:** A layer can only import from layers below it. 
  - `app` -> `views` -> `widgets` -> `features` -> `entities` -> `shared`.
  - **NEVER** import upwards. Cross-imports within the same layer are generally discouraged outside of `shared`.

## 4. Documentation & Task Execution Rules (No-Duplication Contract)
- **Single Source of Truth:** Architectural decisions are documented in this `README.md`. Do not restate these rules in task files.
- **Task Scope:** Task files (e.g., `wave-9-tasks.md`) dictate *what* to build. This `README.md` dictates *how* to build it.
- **Verification:** No task is complete until it is manually verified for Type Safety (no implicit `any` types), State Persistence (reloading the page doesn't lose data), and FSD boundary compliance.

## 5. System Navigation (Target Architecture)
Use these entry points to navigate the project subsystems:

- `src/app/`: Application entry point, global providers, main layout wrapper.
- `src/views/`: Full-screen pages (Dashboard, Arena, Tavern, Archive, Talents).
- `src/widgets/`: Independent, composite UI blocks (e.g., `Header`, `ActiveRaidPanel`).
- `src/features/`: User interactions and business logic (e.g., `EvaluateAnswer`, `BuyArtifact`).
- `src/entities/`: Domain logic, types, and local stores (e.g., `Question`, `UserStats`, `Artifact`).
- `src/shared/`: Universal primitives, UI kit (`Button`, `Card`), API wrappers (LLM fetcher), hooks (`useLocalStorage`), and constants.

## 6. Session Start Protocol
**Every development session begins with:** 1. Reading `SYSTEM_PROTOCOL.md` and replying "ACCEPTED".
2. Reading this `README.md` to establish domain context and boundaries.
3. Executing the specific task from the provided task file.