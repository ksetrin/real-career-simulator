import { useGameStore } from '../shared/store/useGameStore';
import { useBehavioral } from '../features/behavioral/model/useBehavioral';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';

const STAR_FIELDS = [
  { key: 'situation' as const, label: 'Situation', hint: 'Context · когда и где это произошло?', placeholder: 'Опишите контекст и ситуацию. Что происходило? Где? Когда?', color: 'var(--teal)',   letter: 'S' },
  { key: 'task'      as const, label: 'Task',      hint: 'Задача · что конкретно нужно было сделать?', placeholder: 'Какова была ваша задача или обязанность в этой ситуации?',    color: 'var(--amber)', letter: 'T' },
  { key: 'action'   as const, label: 'Action',    hint: 'Действие · что именно ты предпринял?', placeholder: 'Какие конкретные действия вы предприняли?',                  color: 'var(--orchid)', letter: 'A' },
  { key: 'result'   as const, label: 'Result',    hint: 'Результат · что произошло? Метрики?', placeholder: 'К какому результату это привело? Измеримые показатели.',      color: 'var(--rust)',   letter: 'R' },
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
    <div className="layout" style={{ overflow: 'hidden', gridTemplateColumns: '1fr' }}>
      <main className="panel center" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>

        <div className="panel-head">
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')} style={{ marginRight: 6 }}>← Studio</button>
          <span className="label">Behavioral · STAR Framework</span>
          <span className="sub">· situation · task · action · result</span>
          <span className="grow"></span>
          <span className="pill-tag" style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}>
            Soft XP: 0
          </span>
        </div>

        <div className="star-layout">
          {/* Sidebar */}
          <div className="star-sidebar">
            <div className="sh">
              <div className="lbl">Прогресс</div>
              <div className="val">{questionIdx} <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--ink-04)' }}>/ {totalQuestions}</span></div>
              <div className="sub">отвечено · освоение софт-скиллов</div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px' }}>
              <div className="cat-label">ТЕКУЩИЙ ВОПРОС</div>
              <div className="q-item active">
                <div className="q-num">{questionIdx + 1}.</div>
                <div className="q-preview" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {currentQuestion as unknown as string}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            {phase === 'answering' && currentQuestion && (
              <div className="star-main" style={{ flex: 1 }}>
                {/* Question */}
                <div className="q-head">
                  <div className="cat">BEHAVIORAL · Q {questionIdx + 1}</div>
                  <div className="q">{currentQuestion as unknown as string}</div>
                </div>

          {/* 2×2 STAR grid */}
          <div className="star-grid">
            {STAR_FIELDS.map(f => (
              <div key={f.key} className="star-box">
                <div className="star-box-head">
                  <div className="star-letter" style={{ background: `color-mix(in srgb, ${f.color} 15%, transparent)`, color: f.color }}>
                    {f.letter}
                  </div>
                  <div>
                    <div className="title">{f.label}</div>
                    <div className="hint">{f.hint}</div>
                  </div>
                </div>
                <VoiceTextarea
                  className="star-textarea"
                  value={fieldValues[f.key]}
                  onChangeValue={(v) => fieldSetters[f.key](v)}
                  placeholder={f.placeholder}
                />
                <div className="star-char-count">{fieldValues[f.key].length} / 300</div>
              </div>
            ))}
          </div>

          {error && (
            <div className="verdict-box crit" style={{ marginBottom: 14 }}>
              <div className="k">Ошибка</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div>
            </div>
          )}

          <button
            className="cta-jumbo"
            onClick={submit}
            disabled={!canSubmit}
            style={{ opacity: canSubmit ? 1 : 0.4 }}
          >
            Отправить Oracle <span className="arrow">›</span>
          </button>
        </div>
      )}

            {phase === 'evaluating' && (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-deepwell)' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', letterSpacing: '0.14em' }}>
                  HR-ДИРЕКТОР ОЦЕНИВАЕТ...
                </div>
              </div>
            )}

            {phase === 'result' && evalResult && (
              <div className="star-main score-view" style={{ display: 'block', flex: 1 }}>
                <div className="score-header">
                  <div className="score-num" style={{ color: evalResult.score >= 70 ? 'var(--teal)' : 'var(--rust)' }}>{evalResult.score}</div>
                  <div className="score-tag" style={{ color: evalResult.score >= 70 ? 'var(--teal)' : 'var(--rust)' }}>{evalResult.score >= 70 ? 'СИЛЬНЫЙ ОТВЕТ' : 'НУЖНО ДОРАБОТАТЬ'}</div>
                  <div className="score-xp">+{Math.floor(evalResult.score / 10)} SOFT XP</div>
                </div>

                {evalResult.starScores && (
                  <div className="dimension-score">
                    {Object.entries(evalResult.starScores).map(([k, v]) => (
                      <div key={k} className="dim-row">
                        <div className="dim-label">{k.toUpperCase()}</div>
                        <div className="dim-track">
                          <div className="dim-fill" style={{ width: `${v * 10}%`, background: 'var(--amber)' }} />
                        </div>
                        <div className="dim-val">{v}/10</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="feedback-block" style={{ marginBottom: 14 }}>
                  <div className="fb-tag">ОТЗЫВ ORACLE</div>
                  <div className="fb-text">{evalResult.feedback}</div>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                  <button className="btn btn-ghost btn-sm" onClick={reset}>Изменить ответ</button>
                  {questionIdx + 1 < totalQuestions
                    ? <button className="btn btn-rust btn-sm" onClick={nextQuestion}>Следующий вопрос →</button>
                    : <button className="btn btn-rust btn-sm" onClick={() => { incrementBehavioralSessions(); setCurrentView('studio'); }}>Завершить сессию →</button>
                  }
                </div>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
};
