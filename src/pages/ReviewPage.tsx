import { useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useGameStore } from '../shared/store/useGameStore';
import { useSpacedRepetition } from '../features/spaced-repetition/model/useSpacedRepetition';
import { LONG_TERM_STREAK } from '../entities/archive/lib/sm2';
import { SCORE_PERFECT_THRESHOLD } from '../shared/constants/economy';

export const ReviewPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    sessionQueue, currentEntry, currentIdx,
    isAnalyzing, evaluation, error,
    userAnswer, setUserAnswer,
    sessionComplete, sessionStarted,
    startSession, handleEvaluate, handleClaim,
  } = useSpacedRepetition();

  useEffect(() => {
    if (!sessionStarted) startSession();
  }, [sessionStarted, startSession]);

  const progressPct = sessionQueue.length > 0 ? Math.round((currentIdx / sessionQueue.length) * 100) : 0;
  const isLongTerm  = (currentEntry?.reviewStreak ?? 0) >= LONG_TERM_STREAK - 1;

  // Complete state
  if (sessionComplete) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 40, textAlign: 'center' as const, background: 'var(--bg-deepwell)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--amber)', letterSpacing: '0.14em' }}>
          SESSION COMPLETE
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 24, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em' }}>
          {sessionQueue.length} reviews done
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.1em', lineHeight: 1.6 }}>
          SM-2 intervals updated — next reviews scheduled automatically.
        </div>
        <button className="cta-jumbo" onClick={() => setCurrentView('dashboard')}>
          Return to Vault <span className="arrow">›</span>
        </button>
      </div>
    );
  }

  // Empty queue
  if (!currentEntry) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 40, textAlign: 'center' as const, background: 'var(--bg-deepwell)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, color: 'var(--ink-05)', letterSpacing: '0.14em' }}>NO REVIEWS DUE</div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 600, color: 'var(--ink-00)' }}>Queue is clear</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.06em' }}>
          Answers due for SRS review will appear here.
        </div>
        <button className="btn btn-ghost" onClick={() => setCurrentView('archive')}>View Archive ›</button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      {/* Progress bar */}
      <div style={{ padding: '10px 22px', borderBottom: '1px solid oklch(0.08 0.015 50)', background: 'var(--bg-01)', flexShrink: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.12em', textTransform: 'uppercase' as const }}>
          <span>SRS Review · {currentIdx + 1} / {sessionQueue.length}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {isLongTerm && <span className="pill-tag teal">Long-term memory</span>}
            <span className="pill-tag">{progressPct}%</span>
          </div>
        </div>
        <div className="track teal">
          <div className="fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Question */}
      <div style={{ padding: '16px 22px 12px', borderBottom: '1px solid oklch(0.08 0.015 50)', flexShrink: 0, background: 'linear-gradient(180deg, oklch(0.18 0.022 55), var(--bg-deepwell))' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <span className="pill-tag">{currentEntry.category ?? 'review'}</span>
          <span className="pill-tag amber">Score {currentEntry.score}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 500, color: 'var(--ink-00)', lineHeight: 1.4 }}>
          {currentEntry.details.question}
        </div>
      </div>

      {/* Answer area */}
      <div style={{ flex: 1, overflow: 'auto', padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {!evaluation ? (
          <>
            <textarea
              value={userAnswer}
              onChange={e => setUserAnswer(e.target.value)}
              placeholder="Your refined answer..."
              style={{
                flex: 1, minHeight: 120,
                background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                borderRadius: 'var(--r-md)', padding: '14px',
                fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.55,
                resize: 'vertical', outline: 'none',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--amber-dim)'; e.target.style.boxShadow = '0 0 0 2px var(--amber-bed)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none'; }}
            />
            {error && (
              <div className="verdict-box crit">
                <div className="k">Error</div>
                <div className="v rust" style={{ fontSize: 12 }}>{error}</div>
              </div>
            )}
            <button
              className="cta-jumbo"
              onClick={handleEvaluate}
              disabled={isAnalyzing || !userAnswer.trim()}
              style={{ justifyContent: 'center', opacity: (isAnalyzing || !userAnswer.trim()) ? 0.4 : 1 }}
            >
              {isAnalyzing ? 'Analyzing...' : 'Submit to Oracle'} <span className="arrow">›</span>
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
                <div className="lbl">Tech Lead's Note</div>
                <div className="body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{evaluation.mentorExplanation}</ReactMarkdown></div>
              </div>
            )}
            <button className="cta-jumbo" onClick={handleClaim} style={{ justifyContent: 'center' }}>
              Next Review <span className="arrow">›</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
