import { useGameStore } from '../shared/store/useGameStore';
import { useMockInterview } from '../features/mock-interview/model/useMockInterview';
import type { SessionLevel } from '../features/mock-interview/model/useMockInterview';
import type { MockRound } from '../shared/store/types';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';

const LEVELS: { value: SessionLevel; label: string; desc: string; color: string }[] = [
  { value: 'junior', label: 'Junior',  desc: 'Уровень 1 — основы', color: 'var(--teal)' },
  { value: 'middle', label: 'Middle',  desc: 'Уровень 2 — применение',       color: 'var(--amber)' },
  { value: 'senior', label: 'Senior',  desc: 'Уровень 3 — экспертиза',        color: 'var(--orchid)' },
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
    <div className="mock-shell">

      {/* Header */}
      <div className="mock-header">
        <div className="title-block">
          <div className="tag">MOCK INTERVIEW</div>
          <div className="title">
            {phase === 'setup'
              ? activeMockSession ? 'Сессия на паузе' : 'Выбери уровень'
              : phase === 'active'
                ? `${currentRound ? ROUND_DISPLAY[currentRound.type] : '...'} · Q${currentQuestionIdx + 1}/${currentRound?.questions.length ?? '?'}`
                : 'Сессия завершена'}
          </div>
        </div>
        {phase === 'active' && (
          <span className="mock-timer" style={{ color: timerColor }}>{timeStr}</span>
        )}
        {phase === 'active' && (
          <button
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--rust)', borderColor: 'var(--rust-dim)' }}
            onClick={() => { abandonMockSession(); }}
          >
            Покинуть
          </button>
        )}
        <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')}>← Studio</button>
      </div>

      {/* Round progress bar */}
      {activeMockSession && (
        <div className="mock-round-bar">
          {activeMockSession.rounds.map((r, i) => {
            const isCurrent = i === currentRoundIdx && phase === 'active';
            const isDone = r.status === 'complete';
            const isPending = r.status === 'pending';
            const col = ROUND_COLORS[r.type];
            return (
              <div
                key={r.type}
                className="seg"
                style={{ background: isDone ? `${col}18` : isCurrent ? `${col}10` : 'transparent' }}
              >
                <div className="pip" style={{
                  background: isDone ? col : isCurrent ? col : 'var(--bg-deepwell)',
                  border: `1px solid ${isDone || isCurrent ? col : 'var(--line)'}`,
                  boxShadow: isCurrent ? `0 0 5px ${col}` : 'none',
                }} />
                <span className="seg-label" style={{ color: isDone ? col : isCurrent ? col : 'var(--ink-05)', fontWeight: isCurrent ? 700 : 400 }}>
                  {ROUND_DISPLAY[r.type]}
                </span>
                {isDone && r.score !== null && (
                  <span className="seg-score" style={{ color: r.score >= 80 ? 'var(--teal)' : r.score >= 65 ? 'var(--amber)' : 'var(--rust)' }}>
                    {r.score}%
                  </span>
                )}
                {isPending && (
                  <span className="seg-score" style={{ color: 'var(--ink-05)', fontSize: 8, letterSpacing: '0.1em' }}>PENDING</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mock-body">

        {/* SETUP */}
        {phase === 'setup' && (
          <>
            {/* Resume banner */}
            {activeMockSession && (
              <div style={{ background: 'var(--amber-bed)', border: '1px solid var(--amber-dim)', borderRadius: 'var(--r-md)', padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700, marginBottom: 4 }}>
                    ▶ СЕССИЯ В ПРОЦЕССЕ
                  </div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-01)', marginBottom: 4 }}>
                    Уровень {activeMockSession.level.charAt(0).toUpperCase() + activeMockSession.level.slice(1)} · отвечено {answeredCount}/{totalQuestions} вопросов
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
                  Продолжить <span className="arrow">›</span>
                </button>
              </div>
            )}

            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.08em', marginBottom: 20, textAlign: 'center' as const }}>
              3 раунда · HR → Технический → System Design · таймер 20 мин
            </div>

            {/* Level selector */}
            <div className="level-grid">
              {LEVELS.map(l => (
                <button
                  key={l.value}
                  className={`level-card${level === l.value ? ' active' : ''}`}
                  onClick={() => setLevel(l.value)}
                  style={{ '--accent-color': l.color } as React.CSSProperties}
                >
                  <div className="lname" style={{ color: level === l.value ? l.color : 'var(--ink-00)' }}>{l.label}</div>
                  <div className="ldesc">{l.desc}</div>
                </button>
              ))}
            </div>

            {/* Round preview */}
            <div className="round-preview">
              {(['hr', 'technical', 'system_design'] as MockRound['type'][]).map(type => (
                <div key={type} className="rp">
                  <div className="rp-tag" style={{ color: ROUND_COLORS[type] }}>{ROUND_DISPLAY[type]}</div>
                  <div className="rp-desc">
                    {type === 'hr' ? '2 behavioral вопроса' : type === 'technical' ? '3 технических вопроса' : '2 вопроса по системному дизайну'}
                  </div>
                </div>
              ))}
            </div>

            <button
              className="cta-jumbo"
              onClick={startSession}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {activeMockSession ? 'Начать новую сессию' : 'Начать Mock Interview'} <span className="arrow">›</span>
            </button>
          </>
        )}

        {/* INTERVIEW ACTIVE */}
        {phase === 'active' && !currentQuestion && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ink-04)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.1em', marginBottom: 8 }}>НЕТ ДОСТУПНЫХ ВОПРОСОВ</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink-03)' }}>
              Пул вопросов пуст для этого раунда. Попробуй другой уровень.
            </div>
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 16 }} onClick={() => abandonMockSession()}>← Назад</button>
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
              <span className="pill-tag">Уровень {currentQuestion.minLevel}</span>
              <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.1em' }}>
                ГОТОВО {answeredCount}/{totalQuestions}
              </span>
            </div>

            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 500, color: 'var(--ink-00)', lineHeight: 1.4 }}>
              {currentQuestion.question}
            </div>

            <VoiceTextarea
              className="q-answer"
              value={userAnswer}
              onChangeValue={setUserAnswer}
              placeholder="Твой ответ..."
              disabled={isAnalyzing}
            />

            {error && <div className="verdict-box crit"><div className="k">Ошибка</div><div className="v rust" style={{ fontSize: 12 }}>{error}</div></div>}

            <button
              className="cta-jumbo"
              onClick={handleSubmit}
              disabled={isAnalyzing || !userAnswer.trim()}
              style={{ justifyContent: 'center', opacity: (isAnalyzing || !userAnswer.trim()) ? 0.4 : 1 }}
            >
              {isAnalyzing ? 'Oracle анализирует...' : 'Отправить'} <span className="arrow">›</span>
            </button>
          </div>
        )}

        {/* RESULTS */}
        {phase === 'complete' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Overall score */}
            <div className={`verdict-box${avgScore >= 75 ? '' : ' crit'}`} style={{ textAlign: 'center' as const }}>
              <div className="pct" style={{ color: avgScore >= 75 ? 'var(--teal)' : 'var(--rust)', fontSize: 40, marginBottom: 6 }}>{avgScore}%</div>
              <div className="v" style={{ fontSize: 14 }}>{avgScore >= 75 ? 'ПОДХОДИТ ДЛЯ ОФФЕРА' : 'НУЖНО ДОРАБОТАТЬ'}</div>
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
              <button className="btn btn-ghost" onClick={() => { completeMockSession(); setCurrentView('studio'); }}>← Назад в Studio</button>
              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--amber)', borderColor: 'var(--amber-dim)', background: 'var(--amber-bed)' }} onClick={() => completeMockSession()}>
                Новая сессия
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
