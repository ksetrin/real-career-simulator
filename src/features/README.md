# Layer: features

## Responsibility

Business logic hooks. Each feature encapsulates a discrete user workflow: reads data from the store, performs computations and async API calls, and writes results back to the store via atomic actions.

## Directory Structure

```
src/features/
  <feature-name>/
    model/
      use<FeatureName>.ts    The feature hook. Single export.
    ui/                      Optional. UI components owned by this feature (not reusable across domains).
```

## Existing Features

| Directory | Hook | Consuming layer |
|---|---|---|
| `evaluate-answer` | `useEvaluateAnswer` | `ArenaPage` |
| `refactor-archive` | `useRefactorArchive` | `ArchivePage` |
| `tavern-transaction` | `useTavernTransaction` | `TavernPage` |
| `claim-idle-rewards` | `useClaimIdleRewards` | `DashboardPage` |
| `submit-raid` | `useSubmitRaid` | `RaidPage` |
| `training-claim` | `useTrainingClaim` | `TrainingPage` |
| `toggle-category` | (CategorySelector UI) | `TrainingPage` |
| `skill-challenge` | `useSkillChallenge` | `TalentsPage` (MatrixRight) |

## TypeScript Requirements

- All hook return types must be explicitly annotated or unambiguously inferrable.
- All parameters of returned functions must be typed.
- No `any`. If a function receives data from a dynamic source (e.g., an API response), accept it as `unknown` and narrow before use.
- Payload types for store actions (e.g., `EvaluationResultPayload`) are imported with `import type` from the entity slice that defines them.

## Feature Hook Contract

A feature hook must:
- Import store state via `useGameStore` subscriptions.
- Import store actions via `useGameStore(s => s.actions.<action>)`.
- Contain all async logic (Oracle API calls, multi-step computations).
- Call atomic store actions to write results (never write directly to Zustand outside of slices).
- Return only the data and callbacks the consuming component needs.

A feature hook must not:
- Render JSX.
- Import from other feature hooks.
- Import from `pages` or `widgets`.
- Contain side effects beyond the feature's declared scope.

## Adding a Feature

1. Create `src/features/<feature-name>/model/use<FeatureName>.ts`.
2. If the feature requires new store state, add atomic setters to the relevant entity slice first (`src/entities/<domain>/model/`), then register them in `src/shared/store/useGameStore.ts`.
3. Import and call the hook in the relevant page or widget. Do not call the hook from another feature hook.

## Removing a Feature

1. Delete `src/features/<feature-name>/`.
2. Remove the hook import from its consuming page or widget.
3. Remove any store actions that only served this feature from the slice and from `useGameStore.ts`.
4. Remove entity UI components that only served this feature.
