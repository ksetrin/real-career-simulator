import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Evaluation } from '../../../shared/types';
import { VoiceTextarea } from '../../voice-input/ui/VoiceTextarea';

interface AnswerPanelProps {
  userAnswer: string;
  onAnswerChange: (v: string) => void;
  onSubmit: () => void;
  isAnalyzing: boolean;
  evaluation: Evaluation | null;
  error: string | null;
  onClaim: () => void;
  scoreThreshold?: number;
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
  scoreThreshold = 85,
  submitLabel = 'SUBMIT ANSWER ›',
  claimLabel = 'CLAIM REWARD ›',
}: AnswerPanelProps) => {
  if (!evaluation) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <VoiceTextarea
          value={userAnswer}
          onChangeValue={onAnswerChange}
          placeholder="Formulate your answer..."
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
            <div className="k">Error</div>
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
            {isAnalyzing ? 'ANALYZING...' : submitLabel}
          </button>
        </div>
      </div>
    );
  }

  const isPerfect = evaluation.score >= scoreThreshold;
  const isAcceptable = evaluation.score >= 75;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className={`verdict-box${isPerfect ? '' : ' crit'}`}>
        <div
          className="pct"
          style={{
            color: isPerfect
              ? 'var(--teal)'
              : isAcceptable
              ? 'var(--hazard)'
              : 'var(--rust)',
          }}
        >
          {evaluation.score}
        </div>
        <div className="v" style={{ fontSize: 12 }}>{evaluation.feedback}</div>
      </div>

      {evaluation.mentorExplanation && (
        <div className="instruction" style={{ margin: '10px 0' }}>
          <div className="lbl">Tech Lead's Note</div>
          <div className="body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {evaluation.mentorExplanation}
            </ReactMarkdown>
          </div>
        </div>
      )}

      <div className="q-footer" style={{ padding: '16px 0 0', borderTop: '1px solid var(--line-soft)' }}>
        <button className="btn btn-teal" onClick={onClaim} style={{ padding: '0 24px' }}>
          {claimLabel}
        </button>
      </div>
    </div>
  );
};
