# Layer: widgets

## Responsibility

Independent, reusable UI blocks that compose entity components and/or feature hooks but are not tied to a single page.
A widget reads data from the store, maps it to props, and passes those props down to entity UI components or renders its own structural markup.

## Existing Widgets

| File | Description |
|---|---|
| `VaultShell/VaultShell.tsx` | Primary application shell. Wraps all page content; composes NavBar, TitleBar, StatusBar, SloganBand, PanelLayout, RCSLogo sub-components. Accepts `onHelpClick`. |
| `Header.tsx` | Global top bar. Reads `level`, `exp`, `crystals` from store; renders via `LevelBadge` and `CurrencyDisplay`. |
| `HelpDrawer.tsx` | Slide-in contextual help panel. Receives help content for the current view and renders it as an overlay. |
| `SettingsModal.tsx` | LLM provider configuration modal. Reads and writes settings slice state. |
| `LevelUpModal.tsx` | Level-up celebration overlay. Reads `showLevelUp` and `level` from store. |
| `ViewHeader.tsx` | Reusable in-page header with back button. Accepts `title` and `onBack` as props. Pure presentational. |

## Rules

- Widgets may import from: `features`, `entities`, `shared`.
- Widgets must not import from `pages` or `app`.
- Widgets must not import from other widgets (compose via the page layer if needed).
- A widget that requires business orchestration (async calls, multi-step mutations) must delegate that work to a feature hook imported inside the widget.
- If a widget renders domain-specific markup that could be reused, extract it to `src/entities/<domain>/ui/`.

## When to Create a Widget vs a Feature Hook

Create a widget when the code produces visible UI that appears in multiple pages or outside of any page.
Create a feature hook when the code orchestrates business logic (computations, API calls, state mutations) with no direct rendering responsibility.
