import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Voice of the Oracle: Web Speech API Integration
 * 1. API Fallback: Checks for SpeechRecognition or webkitSpeechRecognition.
 * 2. Chrome Fix: Flushes interim results on stop to prevent text loss.
 * 3. Diagnostics: Detects silent microphones (wrong input device / OS block).
 * 4. Infinite Listen: Auto-restarts on natural pauses until manually stopped.
 */

export const useSpeechToText = (onTranscript: (text: string) => void) => {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isSupported = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  
  const onTranscriptRef = useRef(onTranscript);
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const interimTranscriptRef = useRef<string>('');
  const soundDetectedRef = useRef<boolean>(false);
  const isManuallyStoppedRef = useRef<boolean>(false);
  const stopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushInterim = useCallback(() => {
    const text = interimTranscriptRef.current.trim();
    if (text) {
      onTranscriptRef.current(text);
      interimTranscriptRef.current = '';
    }
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError('Голосовой ввод не поддерживается в этом браузере.');
      return;
    }
    
    if (stopTimeoutRef.current) {
      clearTimeout(stopTimeoutRef.current);
    }
    
    // Clean up previous instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* Ignore stop errors for clean disposal */
      }
    }
    
    interimTranscriptRef.current = '';
    soundDetectedRef.current = false;
    isManuallyStoppedRef.current = false;
    setError(null);
    
    const SpeechRecognitionCtor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) return;
    const recognition = new SpeechRecognitionCtor();
    recognitionRef.current = recognition;
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'ru-RU';

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onsoundstart = () => {
      soundDetectedRef.current = true;
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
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
        setError('Доступ к микрофону запрещен. Проверьте разрешения в браузере и настройках macOS.');
        setIsListening(false);
      } else if (event.error === 'no-speech') {
        // Это просто длинная пауза в речи. Игнорируем ошибку, onend сам перезапустит запись.
      } else {
        isManuallyStoppedRef.current = true;
        setError(`Ошибка распознавания: ${event.error}`);
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      flushInterim();
      
      if (!isManuallyStoppedRef.current) {
        // Браузер отключил микрофон сам (из-за паузы). Мы принудительно запускаем его снова!
        try {
          recognition.start();
        } catch {
          /* Ignore auto-restart start errors */
          setIsListening(false);
        }
      } else {
        // Пользователь нажал Стоп или произошла критическая ошибка
        setIsListening(false);
        if (!soundDetectedRef.current) {
          // prev => prev || ... позволяет не перезаписывать уже существующую ошибку (например, not-allowed)
          setError(prev => prev || 'Браузер не услышал звук. Проверьте, что выбран правильный микрофон (не виртуальный), и что macOS не блокирует звук.');
        }
      }
    };

    try {
      recognition.start();
    } catch {
      setError('Не удалось запустить распознавание речи.');
      setIsListening(false);
    }
  }, [isSupported, flushInterim]);

  const stopListening = useCallback(() => {
    isManuallyStoppedRef.current = true;
    setIsListening(false);
    
    if (stopTimeoutRef.current) {
      clearTimeout(stopTimeoutRef.current);
    }
    
    // Даем микрофону 1 секунду доработать в фоновом режиме, чтобы успел
    // прийти ответ от сервера Google с последними сказанными словами.
    stopTimeoutRef.current = setTimeout(() => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          /* Ignore post-timeout stop errors */
        }
      }
    }, 1000);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        isManuallyStoppedRef.current = true;
        try {
          recognitionRef.current.stop();
        } catch {
          /* Ignore unmount stop errors */
        }
      }
    };
  }, []);

  return {
    isListening,
    isSupported,
    error,
    startListening,
    stopListening
  };
};
