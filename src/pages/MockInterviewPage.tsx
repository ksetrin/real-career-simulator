import { useGameStore } from '../shared/store/useGameStore';
import { useMockInterview } from '../features/mock-interview/model/useMockInterview';
import type { SessionLevel } from '../features/mock-interview/model/useMockInterview';
import type { MockRound } from '../shared/store/types';

const LEVELS: { value: SessionLevel; label: string; desc: string; color: string }[] = [
  { value: 'junior', label: 'Junior',  desc: 'Tier 1 — fundamentals', color: 'var(--teal)' },
  { value: 'middle', label: 'Middle',  desc: 'Tier 2 — applied',       color: 'var(--amber)' },
  { value: 'senior', label: 'Senior',  desc: 'Tier 3 — expert',        color: 'var(--orchid)' },
];

const ROUND_COLORS: Record<MockRound['type'], string> = {
  hr: 'var(--teal)',
  technical: 'var(--amber)',
  system_design: 'var(--orchid)',
};

const ROUND_DISPLAY: Record<MockRound['type'], string> = {
  hr: 'R1 · HR',
  technical: 'R2 · TECHNICAL',
  system_design: 'R3 · SYSTEM DESIGN',
};

export const MockInterviewPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    level, setLevel, phase,
    startSession, resumeSession,
    activeMockSession,
    currentRound, currentRoundIdx, currentQuestionIdx,
    currentQuestion, totalQuestions, answeredCount,
    userAnswer, setUserAnswer,
    isAnalyzing, error,
    results, avgScore,
    timeLeft, timeStr,
    handleSubmit,
    completeMockSession,
    abandonMockSession,
  } = useMockInterview();

  const timerColor = timeLeft < 300 ? 'var(--rust)' : timeLeft < 600 ? 'var(--hazard)' : 'var(--ink-04)';
  const currentRoundColor = currentRound ? ROUND_COLORS[currentRound.type] : 'var(--amber)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>

      {/* Header */}
      <div style={{ padding: '14px 22px', borderBottom: '1px solid var(--bg-00)', background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', marginBottom: 4, fontWeight: 700 }}>
            MOCK INTERVIEW
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 600, color: 'var(--ink-00)' }}>
            {phase === 'setup'
              ? activeMockSession ? 'Session paused' : 'Select level'
              : phase === 'active'
                ? `${currentRound ? ROUND_DISPLAY[currentRound.type] : '...'} · Q${currentQuestionIdx + 1}/${currentRound?.questions.length ?? '?'}`
                : 'Session Complete'}
          </div>
        </div>
        {phase === 'active' && (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700, color: timerColor, letterSpacing: '0.1em' }}>
            {timeStr}
          </span>
        )}
        {phase === 'active' && (
          <button
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--rust)', borderColor: 'var(--rust-dim)' }}
            onClick={() => { abandonMockSession(); }}
          >
            Abandon
          </button>
        )}
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')}>← Studio</button>
      </div>

      {/* Round progress bar (shown when active or complete) */}
      {activeMockSession && (
        <div style={{ display: 'flex', gap: 0, flexShrink: 0, borderBottom: '1px solid var(--bg-00)' }}>
          {activeMockSession.rounds.map((r, i) => {
            const isCurrent = i === currentRoundIdx && phase === 'active';
            const isDone = r.status === 'complete';
            const isPending = r.status === 'pending';
            const col = ROUND_COLORS[r.type];
            return (
              <div
                key={r.type}
                style={{
                  flex: r.questions.length,
                  padding: '7px 12px',
                  background: isDone ? `${col}18` : isCurrent ? `${col}10` : 'transparent',
                  borderRight: i < activeMockSession.rounds.length - 1 ? '1px solid var(--bg-00)' : undefined,
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
              >
                <div style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: isDone ? col : isCurrent ? col : 'var(--bg-deepwell)',
                  border: `1px solid ${isDone || isCurrent ? col : 'var(--line)'}`,
                  boxShadow: isCurrent ? `0 0 5px ${col}` : 'none',
                  flexShrink: 0,
                }} />
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase' as const,
                  color: isDone ? col : isCurrent ? col : 'var(--ink-05)',
                  fontWeight: isCurrent ? 700 : 400,
                }}>
                  {ROUND_DISPLAY[r.type]}
                </span>
                {isDone && r.score !== null && (
                  <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, color: r.score >= 80 ? 'var(--teal)' : r.score >= 65 ? 'var(--amber)' : 'var(--rust)' }}>
                    {r.score}%
                  </span>
                )}
                {isPending && (
                  <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)', letterSpacing: '0.1em' }}>
                    PENDING
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>

        {/* SETUP */}
        {phase === 'setup' && (
          <>
            {/* Resume banner */}
            {activeMockSession && (
              <div style={{ background: 'var(--amber-bed)', border: '1px solid var(--amber-dim)', borderRadius: 'var(--r-md)', padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700, marginBottom: 4 }}>
                    ▶ SESSION IN PROGRESS
                  </div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', marginBottom: 4 }}>
                    {activeMockSession.level.charAt(0).toUpperCase() + activeMockSession.level.slice(1)} level · {answeredCount}/{totalQuestions} questions answered
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {activeMockSession.rounds.map(r => (
                      <span
                        key={r.type}
                        className="pill-tag"
                        style={{
                          color: r.status === 'complete' ? 'var(--teal)' : r.status === 'active' ? 'var(--amber)' : 'var(--ink-05)',
                          borderColor: r.status === 'complete' ? 'var(--teal-dim)' : r.status === 'active' ? 'var(--amber-dim)' : 'var(--line)',
                          background: r.status === 'complete' ? 'var(--teal-bed)' : r.status === 'active' ? 'var(--amber-bed)' : 'transparent',
                        }}
                      >
                        {r.status === 'complete' ? '✓ ' : r.status === 'active' ? '▶ ' : '— '}{ROUND_DISPLAY[r.type]}
                        {r.score !== null ? ` · ${r.score}%` : ''}
                      </span>
                    ))}
                  </div>
                </div>
                <button className="cta-jumbo" onClick={resumeSession} style={{ flexShrink: 0 }}>
                  Resume <span className="arrow">›</span>
                </button>
              </div>
            )}

            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.08em', marginBottom: 20, textAlign: 'center' as const }}>
              3 rounds · HR → Technical → System Design · 20 min timer
            </div>

            {/* Level selector */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
              {LEVELS.map(l => (
                <button
                  key={l.value}
                  onClick={() => setLevel(l.value)}
                  style={{
                    appearance: 'none', cursor: 'pointer', textAlign: 'left' as const,
                    padding: '16px', borderRadius: 'var(--r-md)',
                    background: level === l.value ? `${l.color}15` : 'var(--bg-00)',
                    border: `1px solid ${level === l.value ? l.color : 'var(--line)'}`,
                    transition: '100ms ease',
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 600, color: level === l.value ? l.color : 'var(--ink-00)', marginBottom: 4 }}>{l.label}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)' }}>{l.desc}</div>
                </button>
              ))}
            </div>

            {/* Round preview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 20 }}>
              {(['hr', 'technical', 'system_design'] as MockRound['type'][]).map(type => (
                <div key={type} style={{ background: 'var(--bg-00)', border: `1px solid var(--line)`, borderRadius: 'var(--r-sm)', padding: '10px 12px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.16em', color: ROUND_COLORS[type], fontWeight: 700, textTransform: 'uppercase' as const, marginBottom: 4 }}>
                    {ROUND_DISPLAY[type]}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)' }}>
                    {type === 'hr' ? '2 behavioral q' : type === 'technical' ? '3 technical q' : '2 system design q'}
                  </div>
                </div>
              ))}
            </div>

            <button
              className="cta-jumbo"
              onClick={startSession}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {activeMockSession ? 'Start New Session' : 'Start Mock Interview'} <span className="arrow">›</span>
            </button>
          </>
        )}

        {/* INTERVIEW ACTIVE */}
        {phase === 'active' && !currentQuestion && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ink-04)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.1em', marginBottom: 8 }}>NO QUESTIONS AVAILABLE</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-03)' }}>
              Пул вопросов пуст для этого раунда. Попробуй другой уровень.
            </div>
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 16 }} onClick={() => abandonMockSession()}>← Back</button>
          </div>
        )}

        {phase === 'active' && currentQuestion && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Round + question header */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' as const }}>
              <span className="pill-tag" style={{ color: currentRoundColor, borderColor: `${currentRoundColor}60`, background: `${currentRoundColor}12`, fontWeight: 700 }}>
                {currentRound ? ROUND_DISPLAY[currentRound.type] : ''}
              </span>
              <span className="pill-tag">{currentQuestion.topic}</span>
              <span className="pill-tag">Tier {currentQuestion.minLevel}</span>
              <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.1em' }}>
                {answeredCount}/{totalQuestions} DONE
              </span>
            </div>

            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 500, color: 'var(--ink-00)', lineHeight: 1.4 }}>
              {currentQuestion.question}
            </div>

            <textarea
              value={userAnswer}
              onChange={e => setUserAnswer(e.target.value)}
              placeholder="Your answer..."
              disabled={isAnalyzing}
              style={{
                minHeight: 140,
                background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                borderRadius: 'var(--r-md)', padding: 14,
                fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.55,
                resize: 'vertical', outline: 'none',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--amber-dim)'; e.target.style.boxShadow = '0 0 0 2px var(--amber-bed)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none'; }}
            />

            {error && <div className="verdict-box crit"><div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}

            <button
              className="cta-jumbo"
              onClick={handleSubmit}
              disabled={isAnalyzing || !userAnswer.trim()}
              style={{ justifyContent: 'center', opacity: (isAnalyzing || !userAnswer.trim()) ? 0.4 : 1 }}
            >
              {isAnalyzing ? 'Oracle analyzing...' : 'Submit'} <span className="arrow">›</span>
            </button>
          </div>
        )}

        {/* RESULTS */}
        {phase === 'complete' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Overall score */}
            <div className={`verdict-box${avgScore >= 75 ? '' : ' crit'}`} style={{ textAlign: 'center' as const }}>
              <div className="pct" style={{ color: avgScore >= 75 ? 'var(--teal)' : 'var(--rust)', fontSize: 40, marginBottom: 6 }}>{avgScore}%</div>
              <div className="v" style={{ fontSize: 14 }}>{avgScore >= 75 ? 'OFFER ELIGIBLE' : 'NEEDS WORK'}</div>
              {avgScore >= 75 && (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--teal)', marginTop: 6, letterSpacing: '0.1em' }}>
                  +{avgScore >= 80 ? 50 : 15} ◈ · +{avgScore >= 80 ? 20 : 10} PR pts
                </div>
              )}
            </div>

            {/* Per-round summaries */}
            {activeMockSession?.rounds.map(r => (
              <div key={r.type} style={{ background: 'var(--bg-00)', border: `1px solid ${r.score !== null && r.score >= 75 ? ROUND_COLORS[r.type] + '50' : 'var(--line)'}`, borderRadius: 'var(--r-sm)', overflow: 'hidden' }}>
                <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', fontWeight: 700, color: ROUND_COLORS[r.type], textTransform: 'uppercase' as const }}>
                    {ROUND_DISPLAY[r.type]}
                  </span>
                  <span style={{ flex: 1 }} />
                  {r.score !== null && (
                    <span className={`score${r.score >= 90 ? ' ok' : r.score >= 75 ? ' warn' : ' crit'}`}>{r.score}%</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '8px 14px' }}>
                  {r.questions.map((q, qi) => {
                    const found = results.find(res => String(res.question).slice(0, 30) === String(q.questionId) || res.roundType === r.type);
                    return (
                      <div key={qi} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: qi < r.questions.length - 1 ? '1px solid var(--bg-00)' : 'none' }}>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)' }}>Q{qi + 1} · {found?.topic ?? '—'}</div>
                        {q.score !== null ? (
                          <span className={`score${q.score >= 90 ? ' ok' : q.score >= 75 ? ' warn' : ' crit'}`} style={{ fontSize: 11 }}>{q.score}</span>
                        ) : (
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)' }}>—</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost" onClick={() => { completeMockSession(); setCurrentView('studio'); }}>← Back to Studio</button>
              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--amber)', borderColor: 'var(--amber-dim)', background: 'var(--amber-bed)' }} onClick={() => completeMockSession()}>
                New Session
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
