# Wave 5: The Premium Economy & Tavern Shop

## 📖 Context & Architecture
We are introducing a premium currency ("Crystals") to reward highly accurate answers, and transforming the "Out of Energy" screen into an interactive "Tavern Shop".

**Strict Constraints:**
- Single File Architecture (`App.tsx`). Do NOT split into multiple files.
- Zero Backend. 
- Use native browser capabilities and `localStorage`.

## 🎯 Tasks

### Task 1: Crystal Economy State
- Add `crystals` state, initialized from `localStorage` (`iid_crystals`), default `0`.
- Update `localStorage` sync effect to include `crystals`.
- **Header Update:** Add a Crystal counter next to Energy and Streak: `💎 {crystals}` (use a light blue/cyan accent for the crystal).

### Task 2: Legendary Drop Logic (Perfect Answers)
Update the `handleClaim` function:
- **Condition:** If `evaluation.score >= 90`, the user earns `+1` Crystal.
- **Result UI Update:** When displaying the evaluation result (before claiming), add a visual indicator if the score is >= 90: *"💎 Legendary Answer! +1 Crystal will be awarded."*
- Apply the crystal addition to the state when the user clicks the "Claim" button.

### Task 3: The Tavern Shop
Modify the existing Tavern view (which shows when `energy === 0`).
- Change the concept from a simple "You are exhausted" screen to an interactive shop.
- **UI Elements:**
  - Keep the exhaust message but add Shop items below it.
  - **Item 1: Energy Potion.** - Cost: 3 Crystals.
    - Effect: Restores Energy to 5.
    - Button state: Disabled if `crystals < 3`.
    - Action: `setCrystals(prev => prev - 3); setEnergy(5);`
  - Ensure the design matches the dark, premium neo-brutalist/cyberpunk style of the app.

## 🧪 Validation & Self-Check Protocol
**CRITICAL INSTRUCTION FOR THE AI AGENT:** Include a comment block verifying:
1. **Drop Rate:** Is the crystal ONLY awarded if the score is exactly 90 or above?
2. **Shop Logic:** Can the user buy the potion only if they have sufficient crystals? Does buying it properly deduct the crystals and restore energy?
3. **Persistence:** Are crystals saved across reloads?