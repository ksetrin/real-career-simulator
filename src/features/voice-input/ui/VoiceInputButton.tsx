import type { VoiceState } from '../model/useVoiceInput';

const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

const MicIcon = () => (
  <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24" style={{ display: 'block' }}>
    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
  </svg>
);

const StopIcon = () => (
  <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24" style={{ display: 'block' }}>
    <rect x="6" y="6" width="12" height="12" rx="2"/>
  </svg>
);

interface VoiceInputButtonProps {
  voiceState:       VoiceState;
  isProcessingChunk: boolean;
  recordingSeconds: number;
  error:            string | null;
  onToggle:         () => void;
  voiceEngine:      'browser' | 'api' | 'transformers';
  className?:       string;
}

export const VoiceInputButton = ({
  voiceState, isProcessingChunk, recordingSeconds, error, onToggle, voiceEngine,
}: VoiceInputButtonProps) => {
  const unsupported =
    voiceEngine === 'browser' &&
    typeof window !== 'undefined' &&
    !(window.SpeechRecognition || (window as Window & { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);

  const isRecording = voiceState === 'recording';
  const isError     = voiceState === 'error';

  const getTitle = () => {
    if (unsupported) return 'Настройте голосовой движок в Settings';
    if (isError && error) return error;
    if (isRecording) return 'Остановить запись';
    return 'Голосовой ввод (mic)';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <div style={{ position: 'relative' }}>
        <button
          onClick={unsupported ? undefined : onToggle}
          disabled={unsupported}
          type="button"
          title={getTitle()}
          style={{
            width: 38, height: 38, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid',
            cursor: unsupported ? 'not-allowed' : 'pointer',
            transition: '120ms ease',
            ...(unsupported ? {
              background: 'var(--bg-02)', borderColor: 'var(--line)', color: 'var(--ink-05)', opacity: 0.5,
            } : isError ? {
              background: 'var(--rust-bed)', borderColor: 'var(--rust-dim)', color: 'var(--rust)',
            } : isRecording ? {
              background: 'var(--amber-bed)', borderColor: 'var(--amber-dim)', color: 'var(--amber)',
              boxShadow: '0 0 12px var(--amber-glow)',
              animation: 'pulse-soft 1.2s ease-in-out infinite',
            } : {
              background: 'var(--bg-03)', borderColor: 'var(--line-strong)', color: 'var(--ink-03)',
            }),
          }}
        >
          {isRecording ? <StopIcon /> : <MicIcon />}
        </button>
        {isRecording && isProcessingChunk && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            width: 6, height: 6, borderRadius: '50%',
            background: 'var(--amber)', boxShadow: '0 0 4px var(--amber-glow)',
            animation: 'pulse-soft 0.8s ease-in-out infinite',
          }} />
        )}
      </div>
      {isRecording && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--amber)', letterSpacing: '0.1em', fontWeight: 700 }}>
          {formatTime(recordingSeconds)}
        </span>
      )}
    </div>
  );
};
