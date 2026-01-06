import { useGameStore } from '../shared/store/useGameStore';
import { useMockInterview } from '../features/mock-interview/model/useMockInterview';
import type { SessionLevel } from '../features/mock-interview/model/useMockInterview';

const LEVELS: { value: SessionLevel; label: string; desc: string; color: string }[] = [
  { value: 'junior', label: 'Junior',  desc: 'Tier 1 — fundamentals', color: 'var(--teal)' },
  { value: 'middle', label: 'Middle',  desc: 'Tier 2 — applied',       color: 'var(--amber)' },
  { value: 'senior', label: 'Senior',  desc: 'Tier 3 — expert',        color: 'var(--orchid)' },
];

export const MockInterviewPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);

  const {
    level, setLevel, phase, startSession,
    currentQuestion, currentIdx, totalQuestions,
    userAnswer, setUserAnswer,
    isAnalyzing, error, results, avgScore,
    timeLeft, timeStr, handleSubmit,
  } = useMockInterview();

  const timerColor = timeLeft < 300 ? 'var(--rust)' : timeLeft < 600 ? 'var(--hazard)' : 'var(--ink-04)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      {/* Header */}
      <div style={{ padding: '14px 22px', borderBottom: '1px solid oklch(0.08 0.015 50)', background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', marginBottom: 4, fontWeight: 700 }}>
            MOCK INTERVIEW
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 600, color: 'var(--ink-00)' }}>
            {phase === 'setup' ? 'Select level' : phase === 'active' ? `Q${currentIdx + 1} / ${totalQuestions}` : 'Session Complete'}
          </div>
        </div>
        <span style={{ flex: 1 }} />
        {phase === 'active' && (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700, color: timerColor, letterSpacing: '0.1em', animation: timeLeft < 300 ? 'blink 0.8s steps(2) infinite' : undefined }}>
            {timeStr}
          </span>
        )}
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')}>← Studio</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>

        {/* SETUP */}
        {phase === 'setup' && (
          <>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.08em', marginBottom: 20, textAlign: 'center' as const }}>
              5 questions · 20 minute timer · Oracle evaluates each answer
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
              {LEVELS.map(l => (
                <button
                  key={l.value}
                  onClick={() => setLevel(l.value)}
                  style={{
                    appearance: 'none', cursor: 'pointer', textAlign: 'left' as const,
                    padding: '16px', borderRadius: 'var(--r-md)',
                    background: level === l.value ? `${l.color}15` : 'oklch(0.13 0.018 55)',
                    border: `1px solid ${level === l.value ? l.color : 'var(--line)'}`,
                    transition: '100ms ease',
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 600, color: level === l.value ? l.color : 'var(--ink-00)', marginBottom: 4 }}>{l.label}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)' }}>{l.desc}</div>
                </button>
              ))}
            </div>
            <button className="cta-jumbo" onClick={startSession} style={{ width: '100%', justifyContent: 'center' }}>
              Start Mock Interview <span className="arrow">›</span>
            </button>
          </>
        )}

        {/* INTERVIEW */}
        {phase === 'active' && !currentQuestion && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ink-04)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.1em', marginBottom: 8 }}>NO QUESTIONS AVAILABLE</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-03)' }}>
              Пул вопросов пуст для выбранного уровня. Попробуй другой уровень.
            </div>
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 16 }} onClick={() => setCurrentView('studio')}>← Back to Studio</button>
          </div>
        )}
        {phase === 'active' && currentQuestion && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="pill-tag">{currentQuestion.topic}</span>
              <span className="pill-tag">Tier {currentQuestion.minLevel}</span>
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
              {isAnalyzing ? 'Oracle analyzing...' : currentIdx + 1 < totalQuestions ? 'Submit & Next' : 'Submit & Finish'} <span className="arrow">›</span>
            </button>
          </div>
        )}

        {/* RESULTS */}
        {phase === 'complete' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className={`verdict-box${avgScore >= 75 ? '' : ' crit'}`} style={{ textAlign: 'center' as const }}>
              <div className="pct" style={{ color: avgScore >= 75 ? 'var(--teal)' : 'var(--rust)', fontSize: 40, marginBottom: 6 }}>{avgScore}%</div>
              <div className="v" style={{ fontSize: 14 }}>{avgScore >= 75 ? 'PASSED' : 'NEEDS WORK'}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {results.map((r, i) => (
                <div key={i} style={{ padding: '10px 14px', background: 'oklch(0.13 0.018 55)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)' }}>Q{i + 1} · {r.category}</div>
                  <span className={`score${r.score >= 90 ? ' ok' : r.score >= 75 ? ' warn' : ' crit'}`}>{r.score}</span>
                </div>
              ))}
            </div>
            <button className="btn btn-ghost" onClick={() => setCurrentView('studio')}>← Back to Studio</button>
          </div>
        )}
      </div>
    </div>
  );
};
