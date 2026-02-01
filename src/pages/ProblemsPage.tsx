import { useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useGameStore } from '../shared/store/useGameStore';
import { useSolveProblem } from '../features/solve-problem/model/useSolveProblem';
import { MAX_FOCUS_CAPACITY } from '../shared/constants/economy';

const highlightCode = (code: string) => {
  if (!code) return '';
  
  // Escape HTML characters safely
  let html = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Highlight comments (green / muted ink)
  html = html.replace(/(\/\/.*)/g, '<span style="color: var(--ink-04); font-style: italic;">$1</span>');

  // Highlight string literals (amber / yellow)
  html = html.replace(/(['"`])(.*?)\1/g, '<span style="color: var(--amber);">$1$2$1</span>');

  // Highlight javascript reserved keywords (orange / neon gold)
  const keywords = [
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 
    'for', 'while', 'do', 'switch', 'case', 'break', 'continue',
    'true', 'false', 'null', 'undefined', 'class', 'new', 'async', 'await', 'try', 'catch'
  ];
  const keywordRegex = new RegExp(`\\b(${keywords.join('|')})\\b`, 'g');
  html = html.replace(keywordRegex, '<span style="color: var(--orange-dim); font-weight: 600;">$1</span>');

  // Highlight numbers (teal / cyan)
  html = html.replace(/\b(\d+)\b/g, '<span style="color: var(--teal); font-weight: 600;">$1</span>');

  return html;
};

export const ProblemsPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const problemEvaluations = useGameStore(s => s.problemEvaluations);

  const {
    problem, setProblem, availableProblems, userCode, setUserCode,
    isAnalyzing, evaluation, error,
    currentFocus, handleEvaluate, handleClaim, nextProblem, totalProblems,
    selectedTier, changeTier,
    consoleOutput, setConsoleOutput, handleRunCode,
    testResults, activeTab, setActiveTab,
  } = useSolveProblem();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (textareaRef.current && preRef.current && gutterRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // 1. Support Tab key indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const val = e.currentTarget.value;
      const newValue = val.substring(0, start) + '  ' + val.substring(end);
      setUserCode(newValue);
      
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }

    // 2. Keyboard shortcuts
    // Ctrl + Enter to run local test suite
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault();
      handleRunCode();
    }
    // Cmd + Enter (Mac) or Ctrl + Shift + Enter (non-Mac) to submit to Oracle
    if (e.key === 'Enter' && (e.metaKey || (e.ctrlKey && e.shiftKey))) {
      e.preventDefault();
      handleEvaluate();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      {/* Self-contained styling for holographic CRT scanner animation */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes holographic-scan {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
      `}} />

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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div className="t-eyebrow" style={{ margin: 0 }}>Your Implementation</div>
                <button
                  onClick={() => {
                    if (window.confirm('Reset code to template? Your progress on this problem will be cleared.')) {
                      setUserCode('');
                    }
                  }}
                  style={{
                    appearance: 'none',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--ink-04)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    transition: 'color 100ms ease',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--rust)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--ink-04)'}
                >
                  ⟲ Reset Code
                </button>
              </div>

              {/* micro-IDE code container */}
              <div style={{
                position: 'relative',
                background: 'var(--bg-deepwell)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--r-sm)',
                height: 280,
                display: 'flex',
                overflow: 'hidden',
                marginBottom: 10,
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              }}>
                {/* Line Numbers Gutter */}
                <div
                  ref={gutterRef}
                  style={{
                    width: 42,
                    background: 'var(--bg-00)',
                    borderRight: '1px solid var(--line)',
                    color: 'var(--ink-05)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12.5,
                    lineHeight: '20px',
                    padding: '14px 0',
                    textAlign: 'center',
                    userSelect: 'none',
                    overflow: 'hidden',
                  }}
                >
                  {Array.from({ length: Math.max(userCode.split('\n').length, 1) }, (_, idx) => (
                    <div key={idx} style={{ height: 20 }}>
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                  ))}
                </div>

                {/* Code Area Wrapper */}
                <div style={{ position: 'relative', flex: 1, height: '100%' }}>
                  {/* Syntax Highlight Overlay */}
                  <pre
                    ref={preRef}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      margin: 0,
                      padding: 14,
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12.5,
                      lineHeight: '20px',
                      color: 'var(--teal)',
                      whiteSpace: 'pre',
                      overflow: 'hidden',
                      pointerEvents: 'none',
                      background: 'transparent',
                    }}
                  >
                    <code dangerouslySetInnerHTML={{ __html: highlightCode(userCode) + '\n' }} />
                  </pre>

                  {/* Transparent Interactive Textarea */}
                  <textarea
                    ref={textareaRef}
                    value={userCode}
                    onChange={e => setUserCode(e.target.value)}
                    onScroll={handleScroll}
                    onKeyDown={handleKeyDown}
                    placeholder="// Write your solution here...&#10;// Add your test calls at the bottom, e.g. console.log(yourFunction()) and click 'Run Code' to execute!"
                    disabled={isAnalyzing}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      width: '100%',
                      height: '100%',
                      margin: 0,
                      padding: 14,
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12.5,
                      lineHeight: '20px',
                      color: 'transparent',
                      caretColor: 'var(--teal)',
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      resize: 'none',
                      whiteSpace: 'pre',
                      overflow: 'auto',
                      tabSize: 2,
                    }}
                  />
                </div>
              </div>

              {error && <div className="verdict-box crit"><div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}

              {/* Console & Test Cases Panel */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                background: 'var(--bg-00)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--r-sm)',
                overflow: 'hidden',
                marginBottom: 12,
                boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)'
              }}>
                {/* Tab Header */}
                <div style={{ display: 'flex', background: 'var(--bg-01)', borderBottom: '1px solid var(--line)', padding: '0 6px' }}>
                  <button
                    onClick={() => setActiveTab('tests')}
                    style={{
                      appearance: 'none', background: 'transparent', border: 'none', cursor: 'pointer',
                      padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
                      color: activeTab === 'tests' ? 'var(--teal)' : 'var(--ink-04)',
                      borderBottom: activeTab === 'tests' ? '2px solid var(--teal)' : '2px solid transparent',
                      transition: 'color 100ms ease',
                    }}
                  >
                    TEST CASES {testResults && `(${testResults.filter(t => t.passed).length}/${testResults.length})`}
                  </button>
                  <button
                    onClick={() => setActiveTab('console')}
                    style={{
                      appearance: 'none', background: 'transparent', border: 'none', cursor: 'pointer',
                      padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
                      color: activeTab === 'console' ? 'var(--teal)' : 'var(--ink-04)',
                      borderBottom: activeTab === 'console' ? '2px solid var(--teal)' : '2px solid transparent',
                      transition: 'color 100ms ease',
                    }}
                  >
                    CONSOLE OUTPUT
                  </button>
                  <span style={{ flex: 1 }} />
                  {consoleOutput && (
                    <button
                      onClick={() => setConsoleOutput(null)}
                      style={{ appearance: 'none', background: 'transparent', border: 'none', color: 'var(--ink-05)', cursor: 'pointer', fontSize: 9, fontFamily: 'var(--font-mono)', padding: '0 8px' }}
                    >
                      Clear Log
                    </button>
                  )}
                </div>

                {/* Tab Body */}
                <div style={{ padding: '12px 14px', maxHeight: 180, overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                  {activeTab === 'tests' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {!testResults && (
                        <div style={{ color: 'var(--ink-04)', fontSize: 11, fontStyle: 'italic', textAlign: 'center', padding: '10px 0' }}>
                          No test run executed yet. Click 'Run Code' or press Ctrl+Enter to execute test suite.
                        </div>
                      )}
                      {testResults && testResults.map((tr, i: number) => (
                        <div key={i} style={{ borderBottom: i < testResults.length - 1 ? '1px dashed var(--bg-01)' : 'none', paddingBottom: i < testResults.length - 1 ? 8 : 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ color: 'var(--ink-02)', fontWeight: 600 }}>{tr.description}</span>
                            <span style={{
                              color: tr.passed ? 'var(--teal)' : 'var(--rust)',
                              fontSize: 9, fontWeight: 700,
                              background: tr.passed ? 'var(--teal-bed)' : 'var(--rust-bed)',
                              padding: '2px 6px', borderRadius: 3, border: `1px solid ${tr.passed ? 'var(--teal)' : 'var(--rust)'}`
                            }}>
                              {tr.passed ? '✓ PASS' : '✗ FAIL'}
                            </span>
                          </div>
                          <div style={{ color: 'var(--ink-04)', fontSize: 9, marginBottom: 2 }}>
                            Expression: <code style={{ color: 'var(--ink-03)' }}>{tr.expression}</code>
                          </div>
                          {!tr.passed && (
                            <div style={{ background: 'rgba(255, 0, 0, 0.05)', padding: '4px 6px', borderRadius: 3, marginTop: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <div style={{ color: 'var(--rust)', fontSize: 9 }}>Expected: {JSON.stringify(tr.expected)}</div>
                              <div style={{ color: 'var(--rust)', fontSize: 9 }}>Got: {JSON.stringify(tr.got)}</div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'console' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, whiteSpace: 'pre-wrap' }}>
                      {!consoleOutput && (
                        <div style={{ color: 'var(--ink-04)', fontSize: 11, fontStyle: 'italic', textAlign: 'center', padding: '10px 0' }}>
                          Console log is empty. Use console.log() to output debugging values.
                        </div>
                      )}
                      {consoleOutput && consoleOutput.map((line, i) => {
                        let color = 'var(--teal)';
                        if (line.startsWith('[ERR]')) color = 'var(--rust)';
                        else if (line.startsWith('[WARN]')) color = 'var(--amber)';
                        return (
                          <div key={i} style={{ color, lineHeight: 1.4 }}>
                            {line}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, borderTop: '1px solid var(--line)', paddingTop: 20, marginTop: 8 }}>
                <div
                  className={`verdict-box${evaluation.score >= 75 ? '' : ' crit'}`}
                  style={{
                    position: 'relative',
                    boxShadow: evaluation.score >= 75
                      ? '0 0 12px var(--teal-bed), inset 0 0 4px var(--teal-bed)'
                      : '0 0 12px var(--rust-bed), inset 0 0 4px var(--rust-bed)',
                    border: `1px solid ${evaluation.score >= 75 ? 'var(--teal)' : 'var(--rust)'}`,
                    overflow: 'hidden',
                  }}
                >
                  {/* Holographic Scanline Effect */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: evaluation.score >= 75 ? 'var(--teal)' : 'var(--rust)',
                    opacity: 0.15,
                    animation: 'holographic-scan 4s linear infinite',
                  }} />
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
