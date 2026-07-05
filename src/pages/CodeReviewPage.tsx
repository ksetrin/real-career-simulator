import { useGameStore } from '../shared/store/useGameStore';
import { useCodeReview } from '../features/code-review/model/useCodeReview';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';

export const CodeReviewPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const { currentPR, userReview, setUserReview, phase, result, error, nextPR, submit, reset, prCount, prIndex } = useCodeReview();

  return (
    <div className="layout" style={{ overflow: 'hidden', gridTemplateColumns: '1fr' }}>
      <main className="panel center" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        <div className="panel-head">
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')} style={{ marginRight: 6 }}>← Studio</button>
          <span className="label">Code Review Arena</span>
          <span className="sub">· {currentPR?.title ?? 'ожидание...'}</span>
          <span className="grow"></span>
          <span className="pill-tag">PR {prIndex + 1} / {prCount}</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {phase === 'evaluating' && (
          <div style={{ textAlign: 'center' as const, paddingTop: 60, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '0.14em', animation: 'blink 1.4s steps(2) infinite' }}>
            ПРОВЕРКА ТВОЕГО ОТЗЫВА...
          </div>
        )}

        {phase === 'reviewing' && currentPR && (
          <>
            <div className="rail-card">
              <div className="rt"><span>Описание PR</span></div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--ink-03)', lineHeight: 1.5 }}>
                Проблемы: {currentPR.knownIssues?.join(' · ') ?? 'Проверь код ниже'}
              </div>
            </div>
            {currentPR.code && (
              <div>
                <div className="t-eyebrow" style={{ marginBottom: 8 }}>Изменения в коде</div>
                <pre style={{ background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '12px 14px', fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-02)', lineHeight: 1.6, overflowX: 'auto' }}>
                  {currentPR.code}
                </pre>
              </div>
            )}
            <div>
              <div className="t-eyebrow" style={{ marginBottom: 8, color: 'var(--amber)' }}>Твоя рецензия</div>
              <VoiceTextarea
                value={userReview}
                onChangeValue={setUserReview}
                placeholder="Дай отзыв по код-ревью..."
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
            <button className="cta-jumbo" onClick={submit} disabled={!userReview.trim()} style={{ alignSelf: 'flex-start', opacity: userReview.trim() ? 1 : 0.4 }}>
              Отправить рецензию <span className="arrow">›</span>
            </button>
          </>
        )}

        {phase === 'result' && result && (
          <>
            <div className={`verdict-box${result.score >= 70 ? '' : ' crit'}`}>
              <div className="pct" style={{ color: result.score >= 70 ? 'var(--teal)' : 'var(--rust)' }}>{result.score}</div>
              <div className="v" style={{ fontSize: 12 }}>{result.feedback}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="cta-jumbo" onClick={nextPR}>Следующий PR <span className="arrow">›</span></button>
              <button className="btn btn-ghost" onClick={reset}>Сброс</button>
            </div>
          </>
        )}
      </div>

      </main>
    </div>
  );
};
