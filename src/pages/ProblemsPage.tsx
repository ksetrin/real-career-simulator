import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useGameStore } from '../shared/store/useGameStore';
import { useSolveProblem } from '../features/solve-problem/model/useSolveProblem';
import { MAX_FOCUS_CAPACITY } from '../shared/constants/economy';

export const ProblemsPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const problemEvaluations = useGameStore(s => s.problemEvaluations);

  const {
    problem, setProblem, availableProblems, userCode, setUserCode,
    isAnalyzing, evaluation, error,
    currentFocus, handleEvaluate, handleClaim, nextProblem, totalProblems,
    selectedTier, changeTier,
    consoleOutput, setConsoleOutput, handleRunCode,
  } = useSolveProblem();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      {/* Header / question bar */}
      <div style={{ padding: '14px 22px 12px', borderBottom: '1px solid var(--bg-00)', background: 'linear-gradient(180deg, var(--bg-01), var(--bg-deepwell))', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
          <span className="pill-tag teal">{problem.category}</span>
          <span className="pill-tag">Tier {problem.minLevel}</span>

          {/* Difficulty selector tabs */}
          <div style={{ display: 'flex', background: 'var(--bg-00)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: 2, gap: 2, marginLeft: 4 }}>
            {(['all', 1, 2, 3, 4] as const).map(tier => (
              <button
                key={tier}
                onClick={() => changeTier(tier)}
                disabled={isAnalyzing}
                style={{
                  appearance: 'none', border: 'none', cursor: isAnalyzing ? 'not-allowed' : 'pointer',
                  padding: '2px 8px', borderRadius: 3,
                  fontFamily: 'var(--font-mono)', fontSize: 10,
                  background: selectedTier === tier ? 'var(--teal-bed)' : 'transparent',
                  color: selectedTier === tier ? 'var(--teal)' : 'var(--ink-04)',
                  fontWeight: selectedTier === tier ? 'bold' : 'normal',
                  transition: '100ms ease',
                }}
              >
                {tier === 'all' ? 'ALL' : `T${tier}`}
              </button>
            ))}
          </div>

          {/* Problem Selector Dropdown */}
          <select
            value={problem.id}
            onChange={e => {
              const selected = availableProblems.find(p => String(p.id) === e.target.value);
              if (selected) {
                setProblem(selected);
              }
            }}
            disabled={isAnalyzing}
            style={{
              appearance: 'none',
              background: 'var(--bg-00)',
              color: 'var(--ink-01)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--r-sm)',
              padding: '4px 28px 4px 12px',
              fontFamily: 'var(--font-sans)',
              fontSize: 12,
              fontWeight: 500,
              cursor: isAnalyzing ? 'not-allowed' : 'pointer',
              outline: 'none',
              marginLeft: 8,
              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'8\' height=\'8\' viewBox=\'0 0 8 8\'%3E%3Cpath fill=\'%23a0a0a0\' d=\'M0 2l4 4 4-4z\'/%3E%3C/svg%3E")',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 10px center',
            }}
          >
            {availableProblems.map(p => {
              const savedEval = problemEvaluations?.[p.id];
              let statusLabel = '';
              if (savedEval) {
                statusLabel = savedEval.score >= 75 ? ` (✓ ${savedEval.score}%)` : ` (✗ ${savedEval.score}%)`;
              }
              return (
                <option key={p.id} value={p.id} style={{ background: 'var(--bg-deepwell)', color: 'var(--ink-01)' }}>
                  {p.topic || p.question.substring(0, 30) + '...'}{statusLabel}
                </option>
              );
            })}
          </select>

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

            {/* Code textarea and buttons - ALWAYS VISIBLE */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="t-eyebrow" style={{ marginBottom: 6 }}>Your Implementation</div>
              <textarea
                value={userCode}
                onChange={e => setUserCode(e.target.value)}
                placeholder="// Write your solution here...&#10;// Add your test calls at the bottom, e.g. console.log(yourFunction()) and click 'Run Code' to execute!"
                disabled={isAnalyzing}
                style={{
                  minHeight: 200,
                  background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                  borderRadius: 'var(--r-sm)', padding: '14px',
                  fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--teal)', lineHeight: 1.6,
                  resize: 'vertical', outline: 'none', tabSize: 2,
                  marginBottom: 10,
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--teal-dim)'; e.target.style.boxShadow = '0 0 0 2px var(--teal-bed)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none'; }}
              />
              {error && <div className="verdict-box crit"><div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}

              {/* Console Output Terminal */}
              {consoleOutput && (
                <div style={{
                  background: 'var(--bg-00)',
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--r-sm)',
                  padding: '12px 14px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: 'var(--ink-03)',
                  maxHeight: 180,
                  overflowY: 'auto',
                  marginBottom: 12,
                  boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, borderBottom: '1px solid var(--line)', paddingBottom: 4 }}>
                    <span style={{ color: 'var(--ink-05)', fontSize: 9, fontWeight: 700, letterSpacing: '0.08em' }}>CONSOLE OUTPUT</span>
                    <button
                      onClick={() => setConsoleOutput(null)}
                      style={{ appearance: 'none', background: 'transparent', border: 'none', color: 'var(--ink-04)', cursor: 'pointer', fontSize: 9 }}
                    >
                      Clear
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, whiteSpace: 'pre-wrap' }}>
                    {consoleOutput.map((line, i) => {
                      let color = 'var(--teal)';
                      if (line.startsWith('❌')) color = 'var(--rust)';
                      else if (line.startsWith('⚠️')) color = 'var(--amber)';
                      return (
                        <div key={i} style={{ color, lineHeight: 1.4 }}>
                          {line}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: evaluation ? 16 : 0 }}>
                <button
                  onClick={handleRunCode}
                  disabled={!userCode.trim() || isAnalyzing}
                  style={{
                    appearance: 'none',
                    background: 'var(--bg-01)',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--r-sm)',
                    padding: '0 18px',
                    color: 'var(--ink-02)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: (!userCode.trim() || isAnalyzing) ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    height: 48,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.25)',
                    transition: '120ms ease',
                    opacity: (!userCode.trim() || isAnalyzing) ? 0.4 : 1,
                  }}
                  onMouseEnter={e => {
                    if (userCode.trim() && !isAnalyzing) {
                      e.currentTarget.style.borderColor = 'var(--teal)';
                      e.currentTarget.style.background = 'var(--bg-00)';
                    }
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--line)';
                    e.currentTarget.style.background = 'var(--bg-01)';
                  }}
                >
                  ▶ Run Code
                </button>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <button
                    className="btn btn-ghost"
                    onClick={nextProblem}
                    style={{
                      height: 48,
                      padding: '0 20px',
                      display: 'flex',
                      alignItems: 'center',
                      fontFamily: 'var(--font-sans)',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    Skip
                  </button>
                  <button
                    className="cta-jumbo"
                    onClick={handleEvaluate}
                    disabled={isAnalyzing || !userCode.trim()}
                    style={{ opacity: (isAnalyzing || !userCode.trim()) ? 0.4 : 1 }}
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Submit to Oracle'} <span className="arrow">›</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Oracle Review Results - DISPLAYED BELOW EDITOR */}
            {evaluation && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, borderTop: '1px solid var(--line)', paddingTop: 16 }}>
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
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

