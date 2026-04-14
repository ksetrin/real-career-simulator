# Layer: app

## Responsibility

Application initialization. Contains the root React component, the entry point script, and global styles.
This layer owns the top-level layout structure and the view router.

## Contents

```
src/app/
  App.tsx           Root component. Reads routing state, renders the active page, mounts global widgets.
  main.tsx          React DOM entry point. Mounts App into #root.
  styles/
    index.css       Global CSS entry point. Imports vault.css design system.
```

## Rules

- `App.tsx` is the only file that imports from `src/pages/`.
- `App.tsx` reads `currentView` from the store and uses a `switch` statement to render the active page. No routing library is used.
- `App.tsx` mounts global widgets: `VaultShell` (app frame), `HelpDrawer`, `LevelUpModal`, `SettingsModal`. These are the only widgets rendered outside of a page.
- `main.tsx` and `App.tsx` must not contain business logic. They are structural only.

## Adding a Route

1. Add a `case` in the `renderView` switch in `App.tsx` pointing to the new `<Name>Page` component.
2. Import the page component at the top of `App.tsx`.
3. See `src/pages/README.md` for page creation rules.

## Imports This Layer May Use

- `src/pages/*`
- `src/widgets/*`
- `src/shared/*`
