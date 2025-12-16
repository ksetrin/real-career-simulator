# Layer: shared

## Responsibility

Universal primitives used across all layers. Contains no business logic and no domain-specific knowledge.

## Directory Structure

```
src/shared/
  store/
    useGameStore.ts      Zustand store facade. Composes all entity slices. Single source of truth.
  types/
    index.ts             All TypeScript interfaces and type aliases used across layers.
  constants/
    index.ts             Domain-agnostic constants (ARTIFACTS, COMPANIES, DEFAULT_SKILLS, labels).
    economy.ts           Numeric tuning constants (rates, thresholds, costs).
  api/
    oracle.ts            LLM provider HTTP client. Handles provider fallback chain.
    parser.ts            JSON response parser with fallback handling.
  hooks/
    useSpeechToText.ts   Browser Speech Recognition wrapper hook.
  utils/
    saveManager.ts       localStorage utilities.
```

## TypeScript Requirements

- No `any` is permitted anywhere in this layer.
- Dynamic JSON parsing returns `Record<string, unknown>`. Callers narrow or cast with `as unknown as T` and must have a comment explaining the boundary.
- Browser APIs without standard TypeScript lib coverage (e.g., Web Speech API) must have a declaration file in `src/shared/types/*.d.ts`. Use interface augmentation to extend the global `Window` type.

## Store State Type (`storeState.ts`)

Defines `BaseGameState` as the intersection of all entity slice interfaces:
```
BaseGameState = AppSlice & ArenaSlice & PlayerSlice & EconomySlice & SettingsSlice & ArchiveSlice & RaidSlice
```
This file is imported with `import type` only by entity slice files. The circular type dependency is intentional and resolved safely by TypeScript's type erasure. When a new slice is added, add it to `BaseGameState` here AND to `GameState` in `useGameStore.ts`.

## Store Facade (`useGameStore.ts`)

This file is the only place that calls `create()` and `persist()`. It:
- Imports all slice creators from `src/entities/*/model/`.
- Defines `GameState` as the intersection of all slice interfaces plus `{ actions: GameStoreActions }`.
- Exports `GameStoreActions` interface listing every action callable via `state.actions.*`.
- Exports the `useGameStore` hook.
- Re-exports all selectors from their source entity slice files.
- Contains `getInitialStateFromOldKeys()` for legacy `localStorage` key migration.

When a new slice is added, this file requires three changes:
1. Import the slice type and creator.
2. Add the slice type to `GameState`.
3. Spread the slice in the store factory and add its actions to the `actions` object and `GameStoreActions` interface.

## Types (`types/index.ts`)

All interfaces used across layers live here: `Question`, `Evaluation`, `ArchiveEntry`, `LLMProvider`, `Skills`, `TelemetryState`, `ViewType`, `RaidState`, etc.

Adding a new cross-layer type: add it to `types/index.ts`. Domain-internal types stay in the entity slice file.

## Rules

- `shared` may be imported from any layer.
- `shared` must not import from `entities`, `features`, `widgets`, `pages`, or `app`.
- `useGameStore.ts` is the only file that instantiates Zustand state. Feature hooks and components access state exclusively through this hook.
- Constants in `economy.ts` are tuning values only. Business rules that use those constants belong in feature hooks or lib functions, not in `shared` directly.

## Oracle API (`api/oracle.ts`)

The Oracle client sends evaluation requests to whichever LLM provider is currently active. It implements a fallback chain: if provider N fails, it attempts provider N+1. It emits `oracle-status` browser custom events consumed by `NetworkMonitor`.
Feature hooks call `evaluateWithOracle` or `evaluateRaidWithOracle` directly. No other layer calls Oracle functions.
