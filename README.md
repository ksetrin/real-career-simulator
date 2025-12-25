# Idle Interview Defense — Architecture Reference

## Project Identity

Zero-backend, browser-only gamified interview preparation application.
Persistence: `localStorage` exclusively. External network: LLM endpoints only.
Stack: Vite, React 18, TypeScript (strict), Zustand, Tailwind CSS.

## Layer Map

```
src/
  app/         Entry point, root component, global CSS.
  pages/       Full-screen route components (one per application view).
  widgets/     Composite UI blocks composed from entities and features.
  features/    Business logic hooks (async orchestration, API calls).
  entities/    Domain slices: model (Zustand state), lib (pure functions), ui (dumb components).
  shared/      Cross-layer primitives: types, constants, store facade, API, hooks.
  data/        Static JSON question and quiz databases.
```

## Import Direction (Strict)

```
app -> pages -> widgets -> features -> entities -> shared
```

Each layer may import from any layer below it. Importing upward is forbidden.
Cross-imports between features (feature A importing from feature B) are forbidden.
`shared` may be imported from any layer.

## Decision Guide: Where to Put New Code

| What you are adding | Where it goes |
|---|---|
| New application view (full screen) | `src/pages/<Name>Page.tsx` |
| Reusable layout block with store access | `src/widgets/` |
| Business logic hook (async, orchestration) | `src/features/<feature-name>/model/use<FeatureName>.ts` |
| Zustand domain slice (state + atomic setters) | `src/entities/<domain>/model/<domain>Slice.ts` |
| Pure math or calculation function | `src/entities/<domain>/lib/<name>.ts` |
| Presentational component for a domain entity | `src/entities/<domain>/ui/<ComponentName>.tsx` |
| Global type, constant, utility, or API wrapper | `src/shared/` |
| New domain (entirely new data category) | New directory under `src/entities/<domain>/` |

## Adding a Feature: Checklist

1. Identify which domain(s) the feature affects.
2. If new persistent state is needed: add atomic setters to the relevant slice in `src/entities/<domain>/model/`, register them in `src/shared/store/useGameStore.ts` (`GameStoreActions` + `actions` object).
3. Create the feature hook at `src/features/<feature-name>/model/use<FeatureName>.ts`. The hook reads from `useGameStore` and calls store atomic actions. All async API calls and business rule computation live here.
4. If new presentational components are needed: create them in `src/entities/<domain>/ui/`. They must receive all data via props. No store imports allowed inside these components.
5. Import the feature hook in the relevant page or widget. Pages do not contain business logic.
6. Run `npx tsc --noEmit`. Zero errors required.

## Removing a Feature: Checklist

1. Remove the hook file from `src/features/<feature-name>/model/`.
2. Remove the feature directory if empty.
3. Remove the hook import and call site from the page or widget.
4. Remove any store actions that were exclusively added for this feature from the slice and from `useGameStore.ts`.
5. Remove entity UI components that are no longer referenced anywhere.
6. Run `npx tsc --noEmit`. Zero errors required.

## Adding a New Page

1. Create `src/pages/<Name>Page.tsx`. Export `export const <Name>Page`.
2. Add `'<routeKey>'` to `ViewType` in `src/shared/types/index.ts`.
3. Add `case '<routeKey>': return <<Name>Page />;` in the switch inside `src/app/App.tsx`.
4. Add navigation trigger in the relevant page or widget (call `setCurrentView('<routeKey>')`).

## Removing a Page

1. Delete `src/pages/<Name>Page.tsx`.
2. Remove the `case` from `src/app/App.tsx`.
3. Remove `'<routeKey>'` from `ViewType`.
4. Remove any navigation buttons that targeted this view.
5. Remove feature hooks that were only used by this page.

## Adding a New Entity Domain

1. Create `src/entities/<domain>/model/<domain>Slice.ts`. Export `<Domain>Slice` interface and `create<Domain>Slice` function.
2. Import the slice in `src/shared/store/useGameStore.ts`. Add to `GameState` type, spread in the store factory, and add actions to `GameStoreActions`.
3. Create `src/entities/<domain>/lib/` for pure functions if needed.
4. Create `src/entities/<domain>/ui/` for presentational components if needed.

## TypeScript Requirements

Every file in this codebase must satisfy strict TypeScript. `npx tsc --noEmit` must always exit with zero errors.

### Prohibited

- `any` type annotation in any form (`: any`, `as any`, `<any>`, implicit `any`). Zero tolerance.
- Untyped function parameters or return values.
- Untyped component props (all props must have an explicit interface or inline type).

### Required

- All function parameters and return types must be explicitly annotated when TypeScript cannot infer them unambiguously.
- All React component prop types must be defined as a local interface in the same file.
- Cross-slice `set` callbacks in Zustand slices must use `BaseGameState` (from `src/shared/store/storeState.ts`) as the parameter type, not `any`.
- Slice creators must be typed as `StateCreator<BaseGameState, [], [], SliceType>`.
- Browser APIs without TypeScript lib coverage must have a type declaration file under `src/shared/types/*.d.ts`.
- Dynamic JSON responses (e.g., from LLM) must be typed as `Record<string, unknown>` at the parse boundary, then narrowed or cast explicitly at the consumer.

### Allowed Exceptions (must be commented)

- `as unknown as T` at explicit parse/cast boundaries (e.g., `extractJSONFromLLMResponse` consumer in `oracle.ts`).
- `import type { BaseGameState }` in entity slice files creates circular type-only imports. This is safe in TypeScript because type imports are erased at compile time. Do not convert these to value imports.

## Hard Constraints

- No backend. No external databases. No server-side code.
- No routing libraries (`react-router`, `tanstack-router`).
- No component libraries (`@mui`, `antd`, `shadcn`).
- No additional state managers (`redux`, `mobx`, `jotai`).
- Zustand store slices: synchronous and atomic only. No `fetch`, no `await` inside slices.
- All async logic and API calls are in `src/features/`.
- `src/entities/*/ui/` components: no `useGameStore` imports. Props only.
- Tailwind CSS only for styling. No inline `style` beyond dynamic values (widths, progress bars).

## Layer Detail Files

- `src/app/README.md` — app layer rules
- `src/pages/README.md` — page naming and routing contract
- `src/widgets/README.md` — widget composition rules
- `src/features/README.md` — feature hook contract
- `src/entities/README.md` — domain model, slice and UI component rules
- `src/shared/README.md` — shared layer contents and access rules

## Game Design & Encyclopedia Reference

- [docs/GAME_ENCYCLOPEDIA.md](docs/GAME_ENCYCLOPEDIA.md) — **Player Guide**: User-friendly guide to all views, resources, tips and strategies.
- [docs/AGENT_CONTEXT.md](docs/AGENT_CONTEXT.md) — **Agent Context Map**: Change Impact Map, Feature Hook Registry, and full State Shape — read before coding.
- [docs/SYSTEM_FLOWS.md](docs/SYSTEM_FLOWS.md) — **Data Flow Diagrams**: Mermaid diagrams for all 6 core game loops.
- [docs/MECHANICS_REGISTRY.md](docs/MECHANICS_REGISTRY.md) — **Mechanics Registry**: Catalog of all 19 game mechanics with files, dependencies, and edge cases.

