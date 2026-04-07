import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Evaluation } from '../../../shared/types';
import { SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD } from '../../../shared/constants/economy';

interface EvaluationResultProps {
  evaluation: Evaluation;
  onClaim: () => void;
  claimLabel?: string;
}

export const EvaluationResult = ({
  evaluation,
  onClaim,
  claimLabel = 'CLAIM REWARD ›',
}: EvaluationResultProps) => {
  const isPerfect    = evaluation.score >= SCORE_PERFECT_THRESHOLD;
  const isAcceptable = evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD;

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
