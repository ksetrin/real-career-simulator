# Layer: pages

## Responsibility

Full-screen view components. Each file maps to one application state value in `ViewType`.
Pages are "thin orchestrators": they subscribe to store state and delegate rendering to widgets and entity UI components, and delegate business logic to feature hooks.

## Naming Contract

| File name | Export name | Route key in ViewType |
|---|---|---|
| `DashboardPage.tsx` | `DashboardPage` | `'dashboard'` |
| `ArenaPage.tsx` | `ArenaPage` | `'arena'` |
| `ArchivePage.tsx` | `ArchivePage` | `'archive'` |
| `TavernPage.tsx` | `TavernPage` | `'tavern'` |
| `CareerPage.tsx` | `CareerPage` | `'career'` |
| `TrainingPage.tsx` | `TrainingPage` | `'training'` |
| `TalentsPage.tsx` | `TalentsPage` | `'talents'` |
| `MainframePage.tsx` | `MainframePage` | `'mainframe'` |
| `RaidPage.tsx` | `RaidPage` | `'mainframe'` (overlay, not routed via ViewType) |

New pages follow the `<Name>Page.tsx` / `<Name>Page` pattern.

## Rules

- Pages may import from: `widgets`, `features`, `entities`, `shared`.
- Pages must not contain inline business logic (affordability checks, API calls, multi-step state mutations). Move that logic to a feature hook.
- Pages must not import from other pages.
- Each page is connected to `useGameStore` to read display state and call actions. Subscriptions should be limited to what the page renders directly; delegate deeper reads to child components or feature hooks.
- The `RaidPage` is rendered as a full-screen overlay when `raidState !== 'inactive'`. It bypasses the `ViewType` router and is mounted directly in `App.tsx`.

## What a Page Must NOT Do

- Call `fetch` or any async API directly.
- Perform mathematical transformations on store data (use selectors or feature hooks).
- Render domain-specific markup that belongs in an entity UI component.
