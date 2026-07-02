import type { Evaluation } from '../../../shared/types';
import { VoiceTextarea } from '../../voice-input/ui/VoiceTextarea';
import { EvaluationResult } from '../../../entities/evaluation';

interface AnswerPanelProps {
  userAnswer: string;
  onAnswerChange: (v: string) => void;
  onSubmit: () => void;
  isAnalyzing: boolean;
  evaluation: Evaluation | null;
  error: string | null;
  onClaim: () => void;
  submitLabel?: string;
  claimLabel?: string;
}

export const AnswerPanel = ({
  userAnswer,
  onAnswerChange,
  onSubmit,
  isAnalyzing,
  evaluation,
  error,
  onClaim,
  submitLabel = 'ОТПРАВИТЬ ОТВЕТ ›',
  claimLabel = 'ЗАБРАТЬ НАГРАДУ ›',
}: AnswerPanelProps) => {
  if (evaluation) {
    return <EvaluationResult evaluation={evaluation} onClaim={onClaim} claimLabel={claimLabel} userAnswer={userAnswer} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <VoiceTextarea
        value={userAnswer}
        onChangeValue={onAnswerChange}
        placeholder="Сформулируй свой ответ..."
        className="vault-input"
        disabled={isAnalyzing}
        style={{
          width: '100%',
          minHeight: 180,
          background: 'var(--bg-deepwell)',
          border: '1px solid var(--line)',
          borderRadius: 'var(--r-md)',
          padding: 14,
          fontFamily: 'var(--font-sans)',
          fontSize: 13,
          color: 'var(--ink-01)',
          lineHeight: 1.55,
          resize: 'vertical',
          outline: 'none',
          transition: 'all 200ms ease',
        }}
      />
      {error && (
        <div className="verdict-box crit">
          <div className="k">Ошибка</div>
          <div className="v rust" style={{ fontSize: 12 }}>{error}</div>
        </div>
      )}
      <div className="q-footer" style={{ padding: '16px 0 0', borderTop: '1px solid var(--line-soft)' }}>
        <button
          className="btn btn-orchid"
          onClick={onSubmit}
          disabled={isAnalyzing || !userAnswer.trim()}
          style={{ padding: '0 24px', opacity: (isAnalyzing || !userAnswer.trim()) ? 0.4 : 1 }}
        >
          {isAnalyzing ? 'АНАЛИЗ...' : submitLabel}
        </button>
      </div>
    </div>
  );
};
