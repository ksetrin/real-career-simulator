import type { VoiceState } from '../model/useVoiceInput';

const MicIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
  </svg>
);

const StopIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);

const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

interface VoiceInputButtonProps {
  voiceState: VoiceState;
  isProcessingChunk: boolean;
  recordingSeconds: number;
  error: string | null;
  onToggle: () => void;
  voiceEngine: 'browser' | 'api' | 'transformers';
  className?: string;
}

export const VoiceInputButton = ({
  voiceState,
  isProcessingChunk,
  recordingSeconds,
  error,
  onToggle,
  voiceEngine,
  className = '',
}: VoiceInputButtonProps) => {
  const browserUnsupported =
    voiceEngine === 'browser' &&
    typeof window !== 'undefined' &&
    !(window.SpeechRecognition || window.webkitSpeechRecognition);

  const isRecording = voiceState === 'recording';
  const isError = voiceState === 'error';

  const getTitle = (): string => {
    if (browserUnsupported) return 'Настройте голосовой движок в Settings → Voice';
    if (isError && error) return error;
    if (isRecording) return 'Остановить запись';
    return 'Голосовой ввод';
  };

  const getButtonClass = (): string => {
    if (browserUnsupported) return 'bg-slate-100 text-slate-300 cursor-not-allowed';
    if (isError) return 'bg-rose-50 text-rose-400 hover:bg-rose-100';
    if (isRecording) return 'bg-blue-600 text-white shadow-sm animate-pulse';
    return 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700';
  };

  return (
    <div className={`flex flex-col items-center gap-0.5 ${className}`}>
      <div className="relative">
        <button
          onClick={browserUnsupported ? undefined : onToggle}
          disabled={browserUnsupported}
          className={`p-3 rounded-full transition-all duration-350 cursor-pointer ${getButtonClass()}`}
          title={getTitle()}
          type="button"
        >
          {isRecording ? <StopIcon /> : <MicIcon />}
        </button>
        {isRecording && isProcessingChunk && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
        )}
      </div>
      {isRecording && (
        <span className="text-[9px] font-mono font-bold text-blue-600 leading-none">
          {formatTime(recordingSeconds)}
        </span>
      )}
    </div>
  );
};
