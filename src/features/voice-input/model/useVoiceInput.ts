import { useState, useRef, useEffect, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { EnergyVad } from '../lib/energyVad';
import { transcribeWithApi } from '../lib/apiWhisper';
import { transcribeLocally, loadTransformersModel, isModelLoaded } from '../lib/transformersWhisper';

export type VoiceState = 'idle' | 'recording' | 'error';

const TIMER_INTERVAL_MS = 1000;

export const useVoiceInput = (onTranscript: (text: string) => void) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [isProcessingChunk, setIsProcessingChunk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const voiceEngine = useGameStore(s => s.voiceEngine);
  const voiceApiConfig = useGameStore(s => s.voiceApiConfig);
  const voiceLanguage = useGameStore(s => s.voiceLanguage);
  const transformersModelSize = useGameStore(s => s.transformersModelSize);
  const transformersModelDownloaded = useGameStore(s => s.transformersModelDownloaded);

  const vadRef = useRef<EnergyVad | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isManuallyStoppedRef = useRef(false);
  const interimTranscriptRef = useRef('');
  const soundDetectedRef = useRef(false);
  const stopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  // Auto-load transformers model on mount if previously downloaded
  useEffect(() => {
    if (voiceEngine === 'transformers' && transformersModelDownloaded && !isModelLoaded(transformersModelSize)) {
      loadTransformersModel(transformersModelSize).catch(() => {});
    }
  }, [voiceEngine, transformersModelSize, transformersModelDownloaded]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    setRecordingSeconds(0);
    timerRef.current = setInterval(() => {
      setRecordingSeconds(s => s + 1);
    }, TIMER_INTERVAL_MS);
  }, []);

  const processChunk = useCallback(async (blob: Blob) => {
    setIsProcessingChunk(true);
    try {
      let text = '';
      if (voiceEngine === 'api') {
        if (!voiceApiConfig?.baseUrl || !voiceApiConfig?.model) {
          throw new Error('Голосовой провайдер не настроен в Settings → Voice');
        }
        text = await transcribeWithApi(
          blob,
          voiceApiConfig.baseUrl,
          voiceApiConfig.apiKey,
          voiceApiConfig.model,
          voiceLanguage,
        );
      } else if (voiceEngine === 'transformers') {
        text = await transcribeLocally(blob, voiceLanguage, transformersModelSize);
      }
      if (text.trim()) {
        onTranscriptRef.current(text.trim());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsProcessingChunk(false);
    }
  }, [voiceEngine, voiceApiConfig, voiceLanguage, transformersModelSize]);

  const startBrowserRecording = useCallback(() => {
    const SpeechRecognitionCtor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setError('Web Speech API не поддерживается в этом браузере');
      setVoiceState('error');
      return;
    }

    interimTranscriptRef.current = '';
    soundDetectedRef.current = false;
    isManuallyStoppedRef.current = false;
    setError(null);

    const recognition = new SpeechRecognitionCtor();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = voiceLanguage === 'en' ? 'en-US' : 'ru-RU';

    recognition.onstart = () => { setVoiceState('recording'); setError(null); };
    recognition.onsoundstart = () => { soundDetectedRef.current = true; };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
        else interimTranscript += event.results[i][0].transcript;
      }
      if (finalTranscript) {
        onTranscriptRef.current(finalTranscript);
        interimTranscriptRef.current = '';
      } else if (interimTranscript) {
        interimTranscriptRef.current = interimTranscript;
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === 'not-allowed') {
        isManuallyStoppedRef.current = true;
        setError('Доступ к микрофону запрещен. Проверьте разрешения в браузере.');
        setVoiceState('error');
      } else if (event.error !== 'no-speech') {
        isManuallyStoppedRef.current = true;
        setError(`Ошибка: ${event.error}`);
        setVoiceState('error');
      }
    };

    recognition.onend = () => {
      const interim = interimTranscriptRef.current.trim();
      if (interim) { onTranscriptRef.current(interim); interimTranscriptRef.current = ''; }
      if (!isManuallyStoppedRef.current) {
        try { recognition.start(); } catch { setVoiceState('idle'); }
      } else {
        setVoiceState('idle');
        if (!soundDetectedRef.current) setError(prev => prev ?? 'Браузер не услышал звук. Проверьте микрофон.');
      }
    };

    try { recognition.start(); } catch {
      setError('Не удалось запустить распознавание речи.');
      setVoiceState('error');
    }
  }, [voiceLanguage]);

  const startVadRecording = useCallback(async () => {
    if (voiceEngine === 'transformers') {
      try {
        await loadTransformersModel(transformersModelSize);
      } catch (err) {
        setError(`Ошибка загрузки модели: ${err instanceof Error ? err.message : String(err)}`);
        setVoiceState('error');
        return;
      }
    }

    setError(null);
    const vad = new EnergyVad((blob) => { void processChunk(blob); });
    vadRef.current = vad;
    try {
      await vad.start();
      setVoiceState('recording');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setVoiceState('error');
    }
  }, [voiceEngine, transformersModelSize, processChunk]);

  const startRecording = useCallback(() => {
    if (voiceState === 'recording') return;
    startTimer();
    if (voiceEngine === 'browser') startBrowserRecording();
    else void startVadRecording();
  }, [voiceState, voiceEngine, startTimer, startBrowserRecording, startVadRecording]);

  const stopRecording = useCallback(() => {
    clearTimer();
    setRecordingSeconds(0);
    if (voiceEngine === 'browser') {
      isManuallyStoppedRef.current = true;
      setVoiceState('idle');
      if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = setTimeout(() => {
        try { recognitionRef.current?.stop(); } catch { /* ignore */ }
      }, 1000);
    } else {
      vadRef.current?.stop();
      vadRef.current = null;
      setVoiceState('idle');
    }
  }, [voiceEngine, clearTimer]);

  useEffect(() => {
    return () => {
      clearTimer();
      isManuallyStoppedRef.current = true;
      try { recognitionRef.current?.stop(); } catch { /* ignore */ }
      vadRef.current?.stop();
      vadRef.current = null;
      if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current);
    };
  }, [clearTimer]);

  return { voiceState, isProcessingChunk, error, recordingSeconds, startRecording, stopRecording, voiceEngine };
};
