import { useGameStore } from '../shared/store/useGameStore';
import { useSystemDesign } from '../features/system-design/model/useSystemDesign';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';

export const SystemDesignPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const { components, placed, toggleComponent, rationale, setRationale, phase, result, submit, error } = useSystemDesign();

  return (
    <div className="layout" style={{ overflow: 'hidden', gridTemplateColumns: '1fr' }}>
      <main className="panel center" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        <div className="panel-head">
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')} style={{ marginRight: 6 }}>← Studio</button>
          <span className="label">System Design</span>
          <span className="sub">· Архитектурный вызов</span>
          <span className="grow"></span>
          <span className="pill-tag">выбрано компонентов: {placed.length}</span>
        </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {phase === 'designing' && (
          <>
            <div className="instruction">
              <div className="lbl">Задание</div>
              <div className="body">Спроектируй <em>масштабируемую веб-систему</em>. Выбери компоненты и объясни архитектурные решения.</div>
            </div>

            {/* Component palette */}
            <div>
              <div className="t-eyebrow" style={{ marginBottom: 10 }}>Доступные компоненты</div>
              <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 8 }}>
                {components.map(comp => {
                  const isPlaced = placed.includes(comp);
                  return (
                    <button
                      key={comp}
                      onClick={() => toggleComponent(comp)}
                      style={{
                        appearance: 'none', cursor: 'pointer',
                        padding: '6px 14px',
                        background: isPlaced ? 'var(--amber-bed)' : 'var(--bg-00)',
                        border: `1px solid ${isPlaced ? 'var(--amber-dim)' : 'var(--line)'}`,
                        borderRadius: 'var(--r-sm)',
                        fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 600,
                        color: isPlaced ? 'var(--amber)' : 'var(--ink-03)',
                        letterSpacing: '0.08em', transition: '80ms ease',
                      }}
                    >
                      {isPlaced ? '◉' : '○'} {comp}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected */}
            {placed.length > 0 && (
              <div className="rail-card">
                <div className="rt"><span style={{ color: 'var(--amber)' }}>Твоя архитектура</span></div>
                <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 6 }}>
                  {placed.map(c => <span key={c} className="pill-tag amber">{c}</span>)}
                </div>
              </div>
            )}

            {/* Rationale */}
            <div>
              <div className="t-eyebrow" style={{ marginBottom: 8, color: 'var(--amber)' }}>Обоснование архитектуры</div>
              <VoiceTextarea
                value={rationale}
                onChangeValue={setRationale}
                placeholder="Объясни архитектурные решения, компромиссы, подход к масштабируемости..."
                style={{
                  width: '100%', minHeight: 120,
                  background: 'var(--bg-deepwell)', border: '1px solid var(--amber-faint)',
                  borderRadius: 'var(--r-sm)', padding: '12px 14px',
                  fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.5,
                  resize: 'vertical', outline: 'none', boxSizing: 'border-box' as const,
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--amber-dim)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--amber-faint)'; }}
              />
            </div>

            {error && <div className="verdict-box crit"><div className="k">Ошибка</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}
            <button className="cta-jumbo" onClick={submit} disabled={placed.length === 0 || !rationale.trim()} style={{ alignSelf: 'flex-start', opacity: (placed.length === 0 || !rationale.trim()) ? 0.4 : 1 }}>
              Отправить дизайн <span className="arrow">›</span>
            </button>
          </>
        )}

        {phase === 'evaluating' && (
          <div style={{ textAlign: 'center' as const, paddingTop: 60, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '0.14em', animation: 'blink 1.4s steps(2) infinite' }}>
            АРХИТЕКТОР ПРОВЕРЯЕТ ТВОЙ ДИЗАЙН...
          </div>
        )}

        {phase === 'result' && result && (
          <>
            <div className={`verdict-box${result.score >= 70 ? '' : ' crit'}`}>
              <div className="pct" style={{ color: result.score >= 70 ? 'var(--teal)' : 'var(--rust)' }}>{result.score}</div>
              <div className="v" style={{ fontSize: 12, lineHeight: 1.55 }}>{result.feedback}</div>
            </div>
            <button className="btn btn-ghost" onClick={() => setCurrentView('studio')}>← Назад в Studio</button>
          </>
        )}
      </div>
      </main>
    </div>
  );
};
