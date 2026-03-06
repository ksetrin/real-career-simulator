import { useState, useCallback, useRef, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';

// ── Voice selection ───────────────────────────────────────────────────────────
// Edit PREFERRED_VOICE_NAMES to try different voices.
// Run in browser console to list available Russian voices:
//   window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('ru')).map(v => v.name)
//
// Known Russian voice names by platform:
//  macOS: 'Milena', 'Yelena', 'Katya', 'Aleksandr'
//  Chrome/Windows/Android: 'Google русский', 'Google Russian Female'
//  Edge/Windows: 'Microsoft Irina Online (Natural) - Russian (Russia)'
//                'Microsoft Dmitry Online (Natural) - Russian (Russia)'
// ─────────────────────────────────────────────────────────────────────────────

const PREFERRED_VOICE_NAMES = [
  'Microsoft Irina Online (Natural) - Russian (Russia)',
  'Google русский',
  'Google Russian Female',
  'Milena',
  'Yelena',
  'Katya',
  'Aleksandr',
];

function getPreferredRussianVoice(selectedVoiceName?: string): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (selectedVoiceName) {
    const chosen = voices.find(v => v.name === selectedVoiceName);
    if (chosen) return chosen;
  }
  for (const name of PREFERRED_VOICE_NAMES) {
    const v = voices.find(v => v.name.includes(name));
    if (v) return v;
  }
  return voices.find(v => v.lang.startsWith('ru')) ?? null;
}

export function stripCodeForSpeech(text: string): string {
  let s = text;
  s = s.replace(/```[\s\S]*?```/g, ', пример кода,');
  s = s.replace(/^(?: {4}|\t).+$/gm, '');
  // HTTP request lines (GET / POST / etc.)
  s = s.replace(/^(GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS)\s+[^\n]+$/gm, '');
  // HTTP response status lines
  s = s.replace(/^HTTP\/[\d.]+\s+\d+[^\n]*$/gm, '');
  // HTTP header lines
  s = s.replace(/^(Host|Content-Type|Content-Length|Authorization|Accept|Cache-Control|User-Agent|Location|Set-Cookie):[^\n]*$/gm, '');
  s = s.replace(/<[^>]+>/g, '');
  s = s.replace(/\n{3,}/g, '\n\n');
  return s.trim();
}

function splitIntoChunks(text: string, maxLen = 220): string[] {
  const sentences = text.split(/(?<=[.!?…])\s+/u);
  const chunks: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length > maxLen && current.length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = candidate;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.filter(c => c.length > 0);
}

export type TtsStatus = 'idle' | 'playing' | 'paused' | 'error';

export interface UseTtsReturn {
  status: TtsStatus;
  error: string | null;
  rate: number;
  speak: (text: string) => void;
  stop: () => void;
  togglePause: () => void;
  setRate: (r: number) => void;
}

export function useTts(): UseTtsReturn {
  const [status, setStatus] = useState<TtsStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [rate, setRateState] = useState(1.0);

  const ttsVoice = useGameStore(s => s.ttsVoice);

  const chunksRef = useRef<string[]>([]);
  const rateRef = useRef(1.0);
  const currentIdxRef = useRef(0);
  const pausedIdxRef = useRef(0);
  // statusRef: source of truth for callbacks to avoid stale closures
  const statusRef = useRef<TtsStatus>('idle');

  const setStatusSync = useCallback((s: TtsStatus) => {
    statusRef.current = s;
    setStatus(s);
  }, []);

  const speakChunkRef = useRef<(idx: number) => void>(() => undefined);

  useEffect(() => {
    speakChunkRef.current = (idx: number) => {
      currentIdxRef.current = idx;
      if (statusRef.current !== 'playing' || idx >= chunksRef.current.length) {
        if (statusRef.current === 'playing') setStatusSync('idle');
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunksRef.current[idx]);
      utterance.lang = 'ru-RU';
      utterance.rate = rateRef.current;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      const voice = getPreferredRussianVoice(ttsVoice);
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        if (statusRef.current === 'playing') speakChunkRef.current(idx + 1);
      };
      utterance.onerror = (e: SpeechSynthesisErrorEvent) => {
        if (e.error === 'interrupted' || e.error === 'canceled') return;
        setError(`Speech error: ${e.error}`);
        setStatusSync('error');
      };

      window.speechSynthesis.speak(utterance);
    };
  }, [setStatusSync, ttsVoice]);

  useEffect(() => () => { window.speechSynthesis.cancel(); }, []);

  // Pause/resume via cancel+restart — browser speechSynthesis.pause() is broken in Chrome
  const togglePause = useCallback(() => {
    if (statusRef.current === 'paused') {
      setStatusSync('playing');
      speakChunkRef.current(pausedIdxRef.current);
    } else if (statusRef.current === 'playing') {
      pausedIdxRef.current = currentIdxRef.current;
      window.speechSynthesis.cancel();
      setStatusSync('paused');
    }
  }, [setStatusSync]);

  // Rate: cancel + restart from current chunk with new rate
  const setRate = useCallback((r: number) => {
    rateRef.current = r;
    setRateState(r);
    if (statusRef.current === 'playing') {
      const idx = currentIdxRef.current;
      window.speechSynthesis.cancel();
      setTimeout(() => {
        if (statusRef.current === 'playing') speakChunkRef.current(idx);
      }, 50);
    }
  }, [setStatusSync]); // eslint-disable-line react-hooks/exhaustive-deps

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setStatusSync('idle');
    chunksRef.current = [];
    currentIdxRef.current = 0;
    pausedIdxRef.current = 0;
  }, [setStatusSync]);

  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) {
      setError('Speech synthesis not supported');
      setStatusSync('error');
      return;
    }
    window.speechSynthesis.cancel();
    setError(null);
    setStatusSync('playing');
    chunksRef.current = splitIntoChunks(stripCodeForSpeech(text));
    currentIdxRef.current = 0;
    pausedIdxRef.current = 0;

    const startSpeaking = () => speakChunkRef.current(0);
    if (window.speechSynthesis.getVoices().length === 0) {
      const handler = () => {
        window.speechSynthesis.removeEventListener('voiceschanged', handler);
        startSpeaking();
      };
      window.speechSynthesis.addEventListener('voiceschanged', handler);
    } else {
      startSpeaking();
    }
  }, [setStatusSync]);

  return { status, error, rate, speak, stop, togglePause, setRate };
}
