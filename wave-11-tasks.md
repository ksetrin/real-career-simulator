# Wave 11: The Nomad Protocol (Mobile Resilience & Save Sync)

## 📖 Context
The application has successfully migrated to an FSD architecture. The next strategic goal is to prepare the application for mobile browser deployment and cross-device play. 
Since we operate under a Strict Zero-Backend constraint, user data is trapped in the local browser. We must implement a Base64 Save/Load system and ensure all views are strictly mobile-responsive.

**Strict Constraints:**
- Adhere to the established FSD boundaries (`src/shared/`, `src/views/`, `src/widgets/`).
- Do not introduce external state libraries. Use the existing `useGameState` engine.
- Ensure the UI looks impeccable on screens as narrow as 375px (iPhone SE).

## 🎯 Tasks

### Task 1: The Save Manager Utility (`src/shared/utils/saveManager.ts`)
Create a utility service to handle import/export of the user's `localStorage` data.
- **`exportSave()`**: Gathers all `iid_*` keys from `localStorage`, bundles them into a single JSON object, converts it to a Base64 string using `btoa()`, and returns it.
- **`importSave(base64String)`**: Decodes the Base64 string using `atob()`, parses the JSON, validates that it contains expected keys (e.g., `iid_exp`, `iid_level`), applies them to `localStorage`, and forces a page reload (`window.location.reload()`) to re-initialize the `useGameState` hook.

### Task 2: Settings & Sync UI (`src/widgets/SettingsModal.tsx`)
Create a new reusable widget for data management.
- Add a small "⚙️ Settings" button in the `DashboardView` header.
- Clicking it opens a modal overlay (`SettingsModal`).
- **Modal Content:**
  - A read-only `<textarea>` displaying the current Base64 save string (generated via `exportSave()`).
  - A button `[Copy to Clipboard]`.
  - An empty `<textarea>` for pasting a save string from another device.
  - A critical, red button `[Import & Overwrite Save]`. Ask for confirmation (`window.confirm`) before executing `importSave`.

### Task 3: Mobile-First Responsive Audit
Update the Tailwind classes across all views to ensure mobile compatibility. Use a mobile-first approach (default classes apply to mobile, `md:` classes apply to desktop).
- **`DashboardView`**: Ensure the Stats Grid uses `grid-cols-2` on mobile and `md:grid-cols-4` on desktop. Ensure the Navigation Workdesk uses `grid-cols-1` on mobile and `md:grid-cols-2` on desktop.
- **`ArenaView` / `RaidView`**: Ensure `<textarea>` elements fit within the screen width. Adjust padding (`p-4` instead of `p-8`) on smaller screens.
- **`TavernView` / `ArchiveView`**: Ensure lists and artifact cards do not overflow the viewport. Stack elements vertically where necessary.
- **Global Layout**: Ensure the root wrapper has `min-h-screen`, `w-full`, and `overflow-x-hidden` to prevent horizontal scrolling on mobile devices.

## 🧪 Validation & Self-Check Protocol
**CRITICAL INSTRUCTION FOR THE AI AGENT:** Include comments verifying:
1. **Base64 Safety:** Is the JSON payload properly stringified and encoded to avoid character set errors with `btoa`? (Consider `encodeURIComponent` if necessary for Unicode support).
2. **Import Safety:** Does the `importSave` function use a `try/catch` block to alert the user if the pasted string is corrupted or invalid, preventing a complete wipe of their current state?
3. **Responsive Grid:** Are the Tailwind breakpoints applied correctly (e.g., `grid-cols-2 md:grid-cols-4`)?