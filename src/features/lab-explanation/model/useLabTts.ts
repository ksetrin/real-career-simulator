import { useState, useCallback, useRef } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { prepareTtsTextWithOracle } from '../../../shared/api/oracle';
import { useTts } from '../../../shared/hooks/useTts';

export function useLabTts() {
  const [preparing, setPreparing] = useState(false);
  const [prepError, setPrepError] = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const providers       = useGameStore(s => s.providers);

  const { status, error: ttsError, rate, speak, stop, togglePause, setRate } = useTts();

  // Cache: avoid re-fetching the preprocessed text if source markdown hasn't changed
  const cachedMarkdownRef = useRef<string>('');
  const cachedCleanRef    = useRef<string>('');

  const speakText = useCallback(async (markdownText: string) => {
    // Toggle stop when active
    if (status === 'playing' || status === 'paused') {
      stop();
      return;
    }

    if (!markdownText.trim()) return;

    // Cache hit: reuse preprocessed text without another LLM call
    if (markdownText === cachedMarkdownRef.current && cachedCleanRef.current) {
      speak(cachedCleanRef.current);
      return;
    }

    setPreparing(true);
    setPrepError(null);
    try {
      const clean = await prepareTtsTextWithOracle(
        markdownText,
        activeProviders,
        providerKeys,
        providers,
      );
      cachedMarkdownRef.current = markdownText;
      cachedCleanRef.current    = clean;
      speak(clean);
    } catch (e) {
      setPrepError(e instanceof Error ? e.message : 'TTS preparation failed');
    } finally {
      setPreparing(false);
    }
  }, [status, stop, activeProviders, providerKeys, providers, speak]);

  const isLoading = preparing;
  const isPlaying = status === 'playing';
  const isPaused  = status === 'paused';
  const isActive  = isPlaying || isPaused;
  const error     = prepError ?? ttsError;

  return { speakText, isLoading, isPlaying, isPaused, isActive, error, stop, togglePause, rate, setRate };
}
