import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useGameStore } from '../shared/store/useGameStore';
import { useSolveProblem } from '../features/solve-problem/model/useSolveProblem';
import { MAX_FOCUS_CAPACITY } from '../shared/constants/economy';

export const ProblemsPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    problem, userCode, setUserCode,
    isAnalyzing, evaluation, error,
    currentFocus, handleEvaluate, handleClaim, nextProblem, totalProblems,
  } = useSolveProblem();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      {/* Header / question bar */}
      <div style={{ padding: '14px 22px 12px', borderBottom: '1px solid oklch(0.08 0.015 50)', background: 'linear-gradient(180deg, oklch(0.18 0.022 55), var(--bg-deepwell))', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
          <span className="pill-tag teal">{problem.category}</span>
          <span className="pill-tag">Tier {problem.minLevel}</span>
          <span style={{ flex: 1 }} />
          <span className="pill-tag">{totalProblems} problems</span>
          <span className={`pill-tag${currentFocus < 5 ? ' rust' : ' amber'}`}>{currentFocus}/{MAX_FOCUS_CAPACITY} ep</span>
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('dashboard')}>← Vault</button>
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 500, color: 'var(--ink-00)', lineHeight: 1.4 }}>
          {problem.question}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Focus empty */}
        {currentFocus === 0 && (
          <div style={{ textAlign: 'center' as const, paddingTop: 40 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, color: 'var(--rust)', letterSpacing: '0.14em', marginBottom: 16 }}>FOCUS DEPLETED</div>
            <button className="cta-jumbo" onClick={() => setCurrentView('tavern')}>Visit Tavern <span className="arrow">›</span></button>
          </div>
        )}

        {currentFocus > 0 && (
          <>
            {/* Problem answer hints */}
            {problem.answer && (
              <div className="instruction">
                <div className="lbl">Expected Approach</div>
                <div className="body">{problem.answer}</div>
              </div>
            )}

            {/* Code textarea */}
            {!evaluation && (
              <>
                <div className="t-eyebrow" style={{ marginBottom: 6 }}>Your Implementation</div>
                <textarea
                  value={userCode}
                  onChange={e => setUserCode(e.target.value)}
                  placeholder="// Write your solution here..."
                  disabled={isAnalyzing}
                  style={{
                    minHeight: 200,
                    background: 'oklch(0.10 0.018 55)', border: '1px solid var(--line)',
                    borderRadius: 'var(--r-sm)', padding: '14px',
                    fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--teal)', lineHeight: 1.6,
                    resize: 'vertical', outline: 'none', tabSize: 2,
                  }}
                  onFocus={e => { e.target.style.borderColor = 'var(--teal-dim)'; e.target.style.boxShadow = '0 0 0 2px var(--teal-bed)'; }}
                  onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none'; }}
                />
                {error && <div className="verdict-box crit"><div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="cta-jumbo"
                    onClick={handleEvaluate}
                    disabled={isAnalyzing || !userCode.trim()}
                    style={{ opacity: (isAnalyzing || !userCode.trim()) ? 0.4 : 1 }}
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Submit to Oracle'} <span className="arrow">›</span>
                  </button>
                  <button className="btn btn-ghost" onClick={nextProblem}>Skip</button>
                </div>
              </>
            )}

            {/* Result */}
            {evaluation && (
              <>
                <div className={`verdict-box${evaluation.score >= 75 ? '' : ' crit'}`}>
                  <div className="pct" style={{ color: evaluation.score >= 75 ? 'var(--teal)' : 'var(--rust)' }}>{evaluation.score}</div>
                  <div className="v" style={{ fontSize: 12, lineHeight: 1.5 }}>{evaluation.feedback}</div>
                </div>
                {evaluation.mentorExplanation && (
                  <div className="instruction">
                    <div className="lbl">Oracle Analysis</div>
                    <div className="body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{evaluation.mentorExplanation}</ReactMarkdown></div>
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="cta-jumbo" onClick={handleClaim}>Claim EXP &amp; Next <span className="arrow">›</span></button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
