import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useGameStore } from '../shared/store/useGameStore';
import { useDailyChallenge } from '../features/daily-challenge/model/useDailyChallenge';
import { SCORE_PERFECT_THRESHOLD } from '../shared/constants/economy';

export const DailyChallengePage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    question, isCompleted, streak, isBonus, goldReward,
    isAnalyzing, evaluation, error,
    userAnswer, setUserAnswer, handleEvaluate, handleClaim,
  } = useDailyChallenge();

  if (isCompleted) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 40, textAlign: 'center' as const, background: 'var(--bg-deepwell)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--amber)', letterSpacing: '0.14em' }}>DAILY CHALLENGE</div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 22, fontWeight: 700, color: 'var(--ink-00)' }}>Challenge Complete!</div>
        {streak > 0 && <span className="pill-tag amber">{streak} day streak</span>}
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)' }}>Come back tomorrow · No Focus consumed.</div>
        <button className="btn btn-ghost" onClick={() => setCurrentView('dashboard')}>← Back to Vault</button>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      {/* Header */}
      <div style={{ padding: '14px 22px 12px', borderBottom: '1px solid oklch(0.08 0.015 50)', background: 'linear-gradient(180deg, oklch(0.18 0.022 55), var(--bg-deepwell))', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <span className="pill-tag orchid">Daily Challenge</span>
          <span className="pill-tag">{question.category}</span>
          {isBonus && <span className="pill-tag amber">Bonus +{goldReward} ◈</span>}
          {streak > 0 && <span className="pill-tag">{streak}d streak</span>}
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 500, color: 'var(--ink-00)', lineHeight: 1.4 }}>
          {question.question}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {!evaluation ? (
          <>
            <textarea
              value={userAnswer}
              onChange={e => setUserAnswer(e.target.value)}
              placeholder="Your answer..."
              style={{
                flex: 1, minHeight: 160,
                background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                borderRadius: 'var(--r-md)', padding: 14,
                fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.55,
                resize: 'vertical', outline: 'none',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--orchid-dim)'; e.target.style.boxShadow = '0 0 0 2px var(--orchid-bed)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none'; }}
            />
            {error && <div className="verdict-box crit"><div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}
            <button
              className="cta-jumbo"
              onClick={handleEvaluate}
              disabled={isAnalyzing || !userAnswer.trim()}
              style={{ justifyContent: 'center', opacity: (isAnalyzing || !userAnswer.trim()) ? 0.4 : 1 }}
            >
              {isAnalyzing ? 'Oracle analyzing...' : 'Submit Answer'} <span className="arrow">›</span>
            </button>
          </>
        ) : (
          <>
            <div className={`verdict-box${evaluation.score >= SCORE_PERFECT_THRESHOLD ? '' : ' crit'}`}>
              <div className="pct" style={{ color: evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal)' : evaluation.score >= 75 ? 'var(--hazard)' : 'var(--rust)' }}>
                {evaluation.score}
              </div>
              <div className="v" style={{ fontSize: 12 }}>{evaluation.feedback}</div>
            </div>
            {evaluation.mentorExplanation && (
              <div className="instruction">
                <div className="lbl">Explanation</div>
                <div className="body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{evaluation.mentorExplanation}</ReactMarkdown></div>
              </div>
            )}
            <button className="cta-jumbo" onClick={handleClaim} style={{ justifyContent: 'center' }}>
              Claim Reward <span className="arrow">›</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
