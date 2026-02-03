import { useGameStore } from '../shared/store/useGameStore';
import { useBehavioral } from '../features/behavioral/model/useBehavioral';

const STAR_FIELDS = [
  { key: 'situation' as const, label: 'Situation',  placeholder: 'Опишите контекст и ситуацию. Что происходило? Где? Когда?', color: 'var(--teal)' },
  { key: 'task'      as const, label: 'Task',       placeholder: 'Какова была ваша задача или обязанность в этой ситуации?',    color: 'var(--orchid)' },
  { key: 'action'   as const, label: 'Action',     placeholder: 'Какие конкретные действия вы предприняли?',                  color: 'var(--amber)' },
  { key: 'result'   as const, label: 'Result',     placeholder: 'К какому результату это привело? Измеримые показатели.',      color: 'var(--hazard)' },
];

export const BehavioralPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const incrementBehavioralSessions = useGameStore(s => s.actions.incrementBehavioralSessions);

  const {
    currentQuestion, questionIdx, totalQuestions,
    situation, setSituation, task, setTask, action, setAction, resultText, setResultText,
    phase, evalResult, error, canSubmit, nextQuestion, submit, reset,
  } = useBehavioral();

  const fieldValues   = { situation, task, action, result: resultText };
  const fieldSetters  = { situation: setSituation, task: setTask, action: setAction, result: setResultText };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>
      {/* Header */}
      <div style={{ padding: '14px 22px', borderBottom: '1px solid var(--bg-00)', background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', marginBottom: 4, fontWeight: 700 }}>
            BEHAVIORAL · STAR
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 600, color: 'var(--ink-00)' }}>
            Behavioral Interview (STAR)
          </div>
        </div>
        <span style={{ flex: 1 }} />
        <span className="pill-tag">{questionIdx + 1} / {totalQuestions}</span>
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')}>← Studio</button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px' }}>

        {phase === 'answering' && currentQuestion && (
          <>
            {/* Scenario */}
            <div className="instruction" style={{ marginBottom: 20 }}>
              <div className="lbl">Scenario</div>
              <div className="body">{currentQuestion as unknown as string}</div>
            </div>

            {/* STAR fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {STAR_FIELDS.map(f => (
                <div key={f.key}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: f.color, letterSpacing: '0.14em', textTransform: 'uppercase' as const, fontWeight: 700, marginBottom: 6 }}>
                    {f.label}
                  </div>
                  <textarea
                    value={fieldValues[f.key]}
                    onChange={e => fieldSetters[f.key](e.target.value)}
                    placeholder={f.placeholder}
                    style={{
                      width: '100%', minHeight: 80,
                      background: 'var(--bg-deepwell)', border: `1px solid ${f.color}40`,
                      borderRadius: 'var(--r-sm)', padding: '10px 12px',
                      fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.5,
                      resize: 'vertical', outline: 'none', boxSizing: 'border-box' as const,
                    }}
                    onFocus={e => { e.target.style.borderColor = f.color; }}
                    onBlur={e => { e.target.style.borderColor = `${f.color}40`; }}
                  />
                </div>
              ))}
            </div>

            {error && (
              <div className="verdict-box crit" style={{ marginTop: 14 }}>
                <div className="k">Error</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div>
              </div>
            )}

            <button
              className="cta-jumbo"
              onClick={submit}
              disabled={!canSubmit}
              style={{ marginTop: 20, opacity: canSubmit ? 1 : 0.4 }}
            >
              Submit STAR Answer <span className="arrow">›</span>
            </button>
          </>
        )}

        {phase === 'evaluating' && (
          <div style={{ textAlign: 'center' as const, paddingTop: 60, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '0.14em', animation: 'blink 1.4s steps(2) infinite' }}>
            HR DIRECTOR IS EVALUATING...
          </div>
        )}

        {phase === 'result' && evalResult && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className={`verdict-box${evalResult.score >= 70 ? '' : ' crit'}`}>
              <div className="pct" style={{ color: evalResult.score >= 70 ? 'var(--teal)' : 'var(--rust)' }}>{evalResult.score}</div>
              <div className="v" style={{ fontSize: 12, lineHeight: 1.5 }}>{evalResult.feedback}</div>
            </div>
            {evalResult.starScores && (
              <div className="rail-card">
                <div className="rt"><span>STAR Scores</span></div>
                <div className="kv-grid">
                  {Object.entries(evalResult.starScores).map(([k, v]) => (
                    <><span key={k+'k'} className="k">{k}</span><span key={k+'v'} className="v">{v}/10</span></>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              {questionIdx + 1 < totalQuestions
                ? <button className="cta-jumbo" onClick={nextQuestion}>Next Question <span className="arrow">›</span></button>
                : <button className="cta-jumbo" onClick={() => { incrementBehavioralSessions(); setCurrentView('studio'); }}>Complete Session <span className="arrow">›</span></button>
              }
              <button className="btn btn-ghost" onClick={reset}>Reset</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
