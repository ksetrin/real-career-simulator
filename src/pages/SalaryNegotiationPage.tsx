import { useGameStore } from '../shared/store/useGameStore';
import { useSalaryNegotiation } from '../features/salary-negotiation/model/useSalaryNegotiation';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';

export const SalaryNegotiationPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const {
    phase, initialOffer, currentOffer, finalOffer, round, history, userInput,
    isLoading, error, formatSalary, startNegotiation, setUserInput,
    submitArgument, acceptOffer, resetNegotiation, maxRounds,
  } = useSalaryNegotiation();

  return (
    <div className="layout" style={{ overflow: 'hidden', gridTemplateColumns: '1fr' }}>
      <main className="panel center" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        <div className="panel-head">
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')} style={{ marginRight: 6 }}>← Studio</button>
          <span className="label">Salary Negotiation</span>
          <span className="sub">· {phase === 'intro' ? 'Симулятор' : `Раунд ${round} / ${maxRounds}`}</span>
          <span className="grow"></span>
          {currentOffer != null && (
            <span className="pill-tag amber">Текущий: {formatSalary(currentOffer)}</span>
          )}
        </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {phase === 'intro' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, paddingTop: 40, textAlign: 'center' as const }}>
            <div className="instruction">
              <div className="lbl">Об этом режиме</div>
              <div className="body">Веди переговоры об оффере, используя аргументы на основе данных. Каждый раунд приводи доводы, а рекрутер отвечает. Максимизируй итоговый пакет.</div>
            </div>
            <button className="cta-jumbo" onClick={startNegotiation}>Начать переговоры <span className="arrow">›</span></button>
          </div>
        )}

        {phase === 'negotiating' && (
          <>
            {/* Offer display */}
            <div className="rail-card" style={{ borderLeft: '3px solid var(--amber)' }}>
              <div className="rt"><span>Текущий оффер</span><span className="grow" /></div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--amber)', fontVariantNumeric: 'tabular-nums', marginBottom: 4 }}>
                {currentOffer != null ? formatSalary(currentOffer) : '—'}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)' }}>
                Начальный: {initialOffer != null ? formatSalary(initialOffer) : '—'}
              </div>
            </div>

            {/* History */}
            {history.length > 0 && (
              <div>
                <div className="t-eyebrow" style={{ marginBottom: 8 }}>Лог переговоров</div>
                {history.map((h, i) => (
                  <div key={i} className={`log${h.role === 'hr' ? ' sys' : ' ok'}`} style={{ marginBottom: 6 }}>
                    <span className="ts">{i + 1}</span>
                    <span className="tag">{h.role === 'hr' ? 'РЕКР' : 'ТЫ'}</span>
                    <span className="msg">{h.text}</span>
                  </div>
                ))}
              </div>
            )}

            {isLoading && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', animation: 'blink 1.4s steps(2) infinite' }}>
                HR отвечает...
              </div>
            )}

            {phase === 'negotiating' && (
              <>
                <VoiceTextarea
                  value={userInput}
                  onChangeValue={setUserInput}
                  placeholder="Приведи аргумент..."
                  style={{
                    minHeight: 100,
                    background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                    borderRadius: 'var(--r-sm)', padding: '12px 14px',
                    fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.5,
                    resize: 'vertical', outline: 'none',
                  }}
                  onFocus={e => { e.target.style.borderColor = 'var(--amber-dim)'; }}
                  onBlur={e => { e.target.style.borderColor = 'var(--line)'; }}
                />
                {error && <div className="verdict-box crit"><div className="k">Ошибка</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="cta-jumbo" onClick={submitArgument} disabled={isLoading || !userInput.trim()} style={{ opacity: (!userInput.trim() || isLoading) ? 0.4 : 1 }}>
                    Аргументировать <span className="arrow">›</span>
                  </button>
                  <button className="btn btn-teal" onClick={acceptOffer}>Принять оффер</button>
                </div>
              </>
            )}
          </>
        )}

        {phase === 'result' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="verdict-box">
              <div className="k">Итоговый пакет</div>
              <div className="pct" style={{ color: 'var(--amber)' }}>{finalOffer != null ? formatSalary(finalOffer) : '—'}</div>
              {initialOffer != null && finalOffer != null && (
                <div className="v teal">+{formatSalary(finalOffer - initialOffer)} к начальному офферу</div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost" onClick={resetNegotiation}>Попробовать снова</button>
              <button className="btn btn-ghost" onClick={() => setCurrentView('studio')}>← Studio</button>
            </div>
          </div>
        )}
      </div>
      </main>
    </div>
  );
};
