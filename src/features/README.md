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
    lib/                     Optional. Pure utility functions scoped to this feature.
    data/                    Optional. Static reference data owned by this feature.
```

## Existing Features

| Directory | Hook | Consuming layer |
|---|---|---|
| `answer-session` | — (AnswerPanel UI) | ArenaPage, ReviewPage, ProblemsPage |
| `behavioral` | `useBehavioral` | BehavioralPage |
| `claim-idle-rewards` | `useClaimIdleRewards` | DashboardPage |
| `cloud-sync` | `useCloudSync` | App (global, mounted unconditionally) |
| `code-review` | `useCodeReview` | CodeReviewPage |
| `daily-challenge` | `useDailyChallenge` | DailyChallengePage |
| `evaluate-answer` | `useEvaluateAnswer` | ArenaPage |
| `interview-journal` | — (SessionJournal UI) | MockInterviewPage |
| `lab-explanation` | `useLabExplanation` | LabPage |
| `learning-paths` | — (data re-export shim for `LEARNING_PATHS`) | LearningPathsPage |
| `mentor` | `useMentor` | MentorPage |
| `mock-interview` | `useMockInterview` | MockInterviewPage |
| `narrative` | `useNarrative` | App (global, drives story events) |
| `portfolio-export` | — (lib + PortfolioModal UI) | ArchivePage |
| `prestige` | — (PrestigeSection UI) | MainframePage |
| `refactor-archive` | `useRefactorArchive` | ArchivePage |
| `salary-negotiation` | `useSalaryNegotiation` | SalaryNegotiationPage |
| `skill-challenge` | `useSkillChallenge` | TalentsPage (MatrixRight) |
| `solve-problem` | `useSolveProblem` | ProblemsPage |
| `spaced-repetition` | `useSpacedRepetition` | ReviewPage |
| `submit-raid` | `useSubmitRaid` | RaidPage |
| `system-design` | `useSystemDesign` | SystemDesignPage |
| `tavern-transaction` | `useTavernTransaction` | TavernPage |
| `toggle-category` | `useToggleCategory` | TrainingPage |
| `training-claim` | `useTrainingClaim` | TrainingPage |
| `voice-input` | `useVoiceInput` | VoiceTextarea (answer-session) |
| `weakness-radar` | — (WeaknessRadar UI) | not yet integrated |
| `weekly-event` | — (EventBanner UI) | not yet integrated |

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
