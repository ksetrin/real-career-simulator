import React, { useRef, useEffect } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { useVoiceInput } from '../model/useVoiceInput';
import { VoiceInputButton } from './VoiceInputButton';

interface VoiceTextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> {
  value: string;
  onChangeValue: (value: string) => void;
  containerStyle?: React.CSSProperties;
}

export const VoiceTextarea = ({
  value,
  onChangeValue,
  containerStyle,
  style,
  className,
  disabled,
  ...props
}: VoiceTextareaProps) => {
  const {
    voiceState,
    isProcessingChunk,
    error: voiceError,
    recordingSeconds,
    startRecording,
    stopRecording,
    voiceEngine,
  } = useVoiceInput((transcript) => {
    onChangeValue(value + (value.length > 0 && !value.endsWith(' ') ? ' ' : '') + transcript);
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when new content is appended (e.g. from voice)
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [value]);

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', ...containerStyle }}>
      <div style={{ position: 'relative', flex: 1, display: 'flex' }}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChangeValue(e.target.value)}
          disabled={disabled}
          className={className}
          style={{
            width: '100%',
            height: '100%',
            boxSizing: 'border-box',
            padding: '14px 50px 14px 14px',
            resize: 'none',
            outline: 'none',
            ...style, // allow overriding styles from parent
          }}
          {...props}
        />
        <div style={{ position: 'absolute', bottom: 12, right: 12 }}>
          <VoiceInputButton
            voiceState={voiceState}
            isProcessingChunk={isProcessingChunk}
            recordingSeconds={recordingSeconds}
            error={voiceError}
            onToggle={voiceState === 'recording' ? stopRecording : startRecording}
            voiceEngine={voiceEngine}
          />
        </div>
      </div>
      
      {voiceError && (
        <div className="verdict-box crit" style={{ flexShrink: 0, marginTop: 8 }}>
          <div className="k">Ошибка</div>
          <div className="v" style={{ color: 'var(--rust)', fontSize: 12 }}>
            Голос: {voiceError}
          </div>
        </div>
      )}
    </div>
  );
};
