# Wave 12: The Voice of the Oracle (Speech-to-Text)

## 📖 Context
The application is now highly mobile-capable. However, typing long technical answers on a mobile keyboard degrades the user experience. We are introducing Speech-to-Text (STT) capabilities using the native browser Web Speech API, transforming the app into a true verbal interview simulator.

**Strict Constraints:**
- Zero Backend. Do NOT use external APIs (like OpenAI Whisper API). You MUST use the native `window.SpeechRecognition` or `window.webkitSpeechRecognition` API.
- Maintain existing FSD-lite boundaries.

## 🎯 Tasks

### Task 1: Speech Recognition Hook (`src/shared/hooks/useSpeechToText.ts`)
Create a custom hook to encapsulate the Web Speech API logic.
- **State:** `isListening` (boolean), `transcript` (string), `error` (string | null).
- **Functions:** `startListening()`, `stopListening()`.
- **Language configuration:** Set `recognition.lang = 'ru-RU'` (or detect browser preference, but default to Russian as Oracle operates in it).
- **Graceful degradation:** If the browser (e.g., Firefox or older iOS Safari) does not support the API, expose a `isSupported` boolean so the UI can hide the microphone button.

### Task 2: Arena UI Integration (`src/views/ArenaView.tsx`)
- Add a Microphone IconButton next to or inside the Answer `<textarea>`.
- **Visual Feedback:** When `isListening` is true, the button should pulse (e.g., red or blue neon glow) and change its icon.
- **Behavior:** As the user speaks, append the real-time `transcript` to the existing `userAnswer` state.

### Task 3: Raid UI Integration (`src/views/RaidView.tsx`)
- Implement the exact same microphone button and logic in the Boss Raid view.
- This is critical because Boss Raids require the longest and most complex answers.

## 🧪 Validation & Self-Check Protocol
**CRITICAL INSTRUCTION FOR THE AI AGENT:** Include a comment block verifying:
1. **API Fallback:** Does the code safely check `if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)` before initializing?
2. **State Appending:** If a user types "React is ", then uses voice to say "a library", does the textarea correctly show "React is a library" without overwriting the typed part?
3. **Permissions:** Does the app handle microphone permission denials gracefully without crashing?