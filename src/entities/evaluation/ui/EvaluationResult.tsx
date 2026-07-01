import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Evaluation } from '../../../shared/types';
import { SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD } from '../../../shared/constants/economy';

interface EvaluationResultProps {
  evaluation: Evaluation;
  onClaim: () => void;
  claimLabel?: string;
  userAnswer?: string;
}

export const EvaluationResult = ({
  evaluation,
  onClaim,
  claimLabel = 'ЗАБРАТЬ НАГРАДУ ›',
  userAnswer,
}: EvaluationResultProps) => {
  const isPerfect    = evaluation.score >= SCORE_PERFECT_THRESHOLD;
  const isAcceptable = evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {userAnswer && (
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 6 }}>ВАШ ОТВЕТ</div>
          <div style={{ fontSize: 13, color: 'var(--ink-02)', lineHeight: 1.65, padding: '10px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', whiteSpace: 'pre-wrap' }}>
            {userAnswer}
          </div>
        </div>
      )}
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
        <div className="v" style={{ fontSize: 13, lineHeight: 1.6, padding: '12px 16px' }}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {evaluation.feedback}
          </ReactMarkdown>
        </div>
      </div>

      {evaluation.mentorExplanation && (
        <div className="instruction" style={{ margin: '10px 0' }}>
          <div className="lbl">Заметка Tech Lead</div>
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
