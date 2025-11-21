# Wave 8: The Grand Hub & The Archive

## 📖 Context & Architecture

We are shifting the application's root from the Arena to a **Dashboard (The Hub)**. This screen acts as the main menu and progress overview, similar to a strategic command center. We are also implementing the **Archive of Knowledge** to store valuable experience (Legendary answers and Boss Raids).

**Strict Constraints:**

* **Initial View:** The app must now start on the `dashboard` view.
* **Single File Architecture (`App.tsx`).**
* **Zero Backend.** Use `localStorage` for all persistence.
* **NO Markdown Export.** (Removed per user request).

## 🎯 Tasks

### Task 1: The Archive State & Logic

* Add state `archiveLogs` (array of objects), initialized from `localStorage` (`iid_archive`), default `[]`.
* **Archive Entry Schema:**
```typescript
{
  id: string; // crypto.randomUUID()
  date: string; // ISO timestamp
  type: 'legendary' | 'raid';
  title: string; // Question topic or "Boss Raid Result"
  score: number;
  details: any; // For 'legendary': { question, answer, feedback }. For 'raid': { questions[], answers[], feedback }
}

```


* **Logging Triggers:**
* When `handleClaim` is called and `score >= 90`, save a `'legendary'` entry.
* When a Boss Raid ends, save a `'raid'` entry with all 3 QA pairs and the final Tech Lead verdict.



### Task 2: The Grand Hub (Dashboard)

* Create a `dashboard` view as the default `currentView`.
* **Layout:**
* **Stat Overview:** Large, high-contrast display of `Level`, `Total EXP`, `Crystals`, `Energy`, and `Streak`.
* **Navigation Grid (The "Workdesk"):** Large interactive cards/buttons to navigate to:
1. **[Enter Arena]** -> Focus on training.
2. **[Skill Mastery]** -> View talent trees.
3. **[Knowledge Archive]** -> Review past logs.
4. **[Visit Tavern]** -> Shop for items.


* **Progress Visuals:** A summary chart or progress bars showing how close the user is to the next global level.



### Task 3: The Knowledge Archive UI

* Create the `archive` view.
* **List View:** A chronological list of logs. Use icons to distinguish between a perfect single answer (💎) and a full raid (☠️).
* **Detail View:** When a log is clicked, show a modal or expanded area with the full "Baggage of Experience": exactly what was asked, what the user wrote, and the Oracle's critical feedback.
* **Purpose:** This is the user's personal "textbook" generated from their own performance.

### Task 4: Navigation Refactor

* Navigation flow: `Dashboard` -> (Arena | Talents | Archive | Tavern).
* Every sub-view must have a prominent `[Back to Dashboard]` button in the header.

## 🧪 Validation & Self-Check Protocol

**CRITICAL INSTRUCTION:** The implementation must ensure:

1. **Startup:** Does the app correctly open the Dashboard first on a fresh reload?
2. **Persistence:** Are Archive logs saved immediately after a claim or raid?
3. **UX Flow:** Is it easy to jump from the Dashboard to a Raid and back?
4. **Data Integrity:** Does the Archive correctly store the *Oracle's Feedback* text so it can be read later?