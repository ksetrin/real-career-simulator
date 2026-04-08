# Layer: entities

## Responsibility

Domain model layer. Each entity domain owns its Zustand slice (state + atomic setters), pure calculation functions, and presentational UI components.

## Directory Structure per Domain

```
src/entities/<domain>/
  model/
    <domain>Slice.ts     Zustand slice: state interface, initial state, atomic setters. No async.
  lib/
    <name>.ts            Pure functions: math, calculations, transformations.
  ui/
    <ComponentName>.tsx  Presentational React components. Props only. No store imports.
```

Not every domain requires all three subdirectories. Create only what is needed.

## Existing Domains

| Domain | Slice contents | Lib contents | UI components |
|---|---|---|---|
| `player` | `level`, `exp`, `skills`, `currentIdx`, `streak`, `lastPlayedDate`, `clearedQuestions`, `inventory` | — | `LevelBadge`, `StatCard` |
| `economy` | `crystals`, `focusHistory`, `juniorLevel`, `lastClaimTimestamp`, `raidTickets`, `offers` | `idleCalc`, `focusCalc`, `costCalc` | `CurrencyDisplay`, `FocusIndicator`, `TechDebtWarning` |
| `archive` | `archiveLogs`, `selectedLog`, `telemetry` | `telemetryCalc` | `LogEntryCard` |
| `settings` | `providers`, `providerKeys`, `activeProviders` | — | `ProviderBadge` |
| `raid` | `raidState`, `raidQuestions`, `raidAnswers`, `raidCurrentIdx`, `raidResult`, `raidUserAnswer`, `targetCompanyId` | — | — |
| `arena` | `userAnswer`, `showLevelUp`, `mentorExplanation` | — | — |
| `app` | `currentView` | — | — |
| `quiz` | — (no slice) | `checkQuizCorrectness` | `QuizCard` |
| `evaluation` | — (no slice) | — | `EvaluationResult` — canonical score/feedback/claim display |

## TypeScript Requirements for Slices

- Slice creator type: `StateCreator<BaseGameState, [], [], SliceType>`. Import `BaseGameState` with `import type { BaseGameState } from '../../../shared/store/storeState'`.
- `set` callbacks that access only the slice's own state may annotate the parameter as `SliceType`. Callbacks that access cross-slice state must annotate the parameter as `BaseGameState`.
- `get()` returns `BaseGameState` — no cast required for cross-slice field access.
- The `import type { BaseGameState }` creates a circular type-only import. This is intentional and safe. Do not remove it or convert it to a value import.
- Payload interfaces for batch setters (e.g., `EvaluationResultPayload`) are exported from the slice file and imported with `import type` by feature hooks.

## Slice Rules

- Slice actions are synchronous and atomic. They call `set()` exactly once per action.
- Slice actions must not call `fetch`, `await`, or any other async operation.
- Slice actions must not call other slice actions directly. Cross-domain coordination belongs in a feature hook.
- Each slice exports: `interface <Domain>Slice`, `create<Domain>Slice` function. Payload types for batch setters are also exported if referenced from feature hooks.
- All slices are composed in `src/shared/store/useGameStore.ts`. Adding a new slice requires updating `GameState`, the store factory, and `GameStoreActions` in that file.

## Entity UI Rules

- Components in `ui/` receive all data via React props.
- Components in `ui/` must not import `useGameStore` or any feature hook.
- Components in `ui/` must not perform business logic computations. They render what they are given.
- Prop types are defined inline in the same file. No shared prop type files.

## Lib Rules

- Functions in `lib/` are pure: same input always produces same output, no side effects.
- Lib functions may import from `src/shared/constants` only. They must not import from `model/` or `ui/`.
- Feature hooks and slice actions import lib functions to avoid duplicating calculations.

## Adding a New Domain

1. Create `src/entities/<domain>/model/<domain>Slice.ts`.
2. Register the slice in `src/shared/store/useGameStore.ts`: add to `GameState`, spread in the factory, add actions to `GameStoreActions`.
3. Add `lib/` and `ui/` subdirectories only when they have content.

## Removing a Domain

1. Verify no feature hook or page imports from this domain.
2. Remove the slice from `src/shared/store/useGameStore.ts` (`GameState`, factory spread, `GameStoreActions`).
3. Delete `src/entities/<domain>/`.
