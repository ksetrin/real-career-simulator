# Wave 6: The Armory (Artifacts & Passive Buffs)

## 📖 Context & Architecture

We are expanding the "Tavern Shop" to include an "Armory". Players can spend their premium currency (Crystals) to buy permanent Artifacts that provide passive EXP multipliers. This introduces long-term progression goals.

**Strict Constraints:**

* Single File Architecture (`App.tsx`).
* Zero Backend.
* Ensure backwards compatibility when parsing `localStorage` for the new inventory state.

## 🎯 Tasks

### Task 1: Artifact Dictionary & State

* Define a constant array of available artifacts outside the component. Example structure:
1. `id: 'ring_of_wisdom'`, `name: 'Ring of Wisdom'`, `description: '+10% Global EXP'`, `cost: 10`, `multiplier: 1.1`, `type: 'global'`
2. `id: 'js_scroll'`, `name: 'Scroll of JS'`, `description: '+20% JS EXP'`, `cost: 5`, `multiplier: 1.2`, `targetCategory: 'javascript'`, `type: 'specific'`
3. `id: 'react_crown'`, `name: 'Crown of React'`, `description: '+20% React EXP'`, `cost: 5`, `multiplier: 1.2`, `targetCategory: 'react'`, `type: 'specific'`


* Add a new state `inventory` (an array of string IDs representing owned artifacts), initialized from `localStorage` (`iid_inventory`), default `[]`. Wrap `JSON.parse` in a try/catch.
* Sync `inventory` to `localStorage` in the existing persistence `useEffect`.

### Task 2: Multiplier Logic in `handleClaim`

Update the EXP calculation in `handleClaim`:

1. Calculate base EXP: `let baseExp = Math.round(evaluation.score / 5)`.
2. Calculate multiplier: Start with `let multiplier = 1`.
3. Check `inventory`. If user owns `ring_of_wisdom`, `multiplier *= 1.1`.
4. Check specific artifacts: If the current question's category matches an owned specific artifact (e.g., `js_scroll` and category is `javascript`), multiply by its specific multiplier (e.g., `1.2`).
5. Apply multiplier: `const finalExp = Math.round(baseExp * multiplier)`.
6. Use `finalExp` for BOTH global EXP and specific skill EXP additions.

### Task 3: The Armory UI (Tavern Expansion)

Expand the Tavern view (`energy === 0`).

* Create a new section below the "Energy Potion" called "Armory (Passive Buffs)".
* Render a list/grid of the artifacts.
* Each artifact card should show: Name, Description, Cost (💎).
* **Button states:** - If `inventory.includes(artifact.id)`: Button says "Owned" and is disabled (style it distinctly, e.g., grayed out).
* If `crystals < artifact.cost`: Button is disabled.
* Otherwise: Button says "Buy for X 💎".


* **Action:** On buy, `setCrystals(prev => prev - artifact.cost)` and `setInventory(prev => [...prev, artifact.id])`.

### Task 4: Visual Feedback (Dopamine UI)

When showing the Oracle evaluation result (before clicking Claim), display the EXP breakdown if any multipliers apply.

* Example UI addition near the Claim button: `<div className="text-xs text-gray-500">Base: 18 EXP | Buffs: x1.2 | Total: +22 EXP</div>`
* This ensures the user physically sees the value of their purchased artifacts.

## 🧪 Validation & Self-Check Protocol

**CRITICAL INSTRUCTION FOR THE AI AGENT:** Include a comment block at the end of the file verifying:

1. **Math Check:** If I have the JS Scroll (1.2x) and get 20 base EXP on a JS question, do I correctly receive 24 EXP?
2. **Double Buying:** Can a user accidentally buy the same artifact twice? (The UI and logic must strictly prevent this).
3. **Save State:** If the app reloads, do the purchased artifacts remain in the inventory?