import { Icons } from '../shared/ui/Icons';
/* eslint-disable react-hooks/purity */
import { useState, useMemo } from 'react';

import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { useMentor } from '../features/mentor/model/useMentor';
import { MENTEE_ANSWERS } from '../features/mentor/data/menteeAnswers';
import type { MenteeSubmission } from '../features/mentor/data/menteeAnswers';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';

type QueueType = 'normal' | 'fresh' | 'rare';

interface QueueItem {
  submission: MenteeSubmission;
  name:       string;
  level:      number;
  type:       QueueType;
  status:     'waiting' | 'reviewing' | 'done';
}

const PERSONAS = [
  { name: 'Mark Petrov',    level: 2, type: 'normal' as QueueType },
  { name: 'Anna Lebedeva',  level: 1, type: 'fresh'  as QueueType },
  { name: 'Pavel Sokolov',  level: 3, type: 'normal' as QueueType },
  { name: 'Diana ★',        level: 4, type: 'rare'   as QueueType },
  { name: 'Igor Kozlov',    level: 2, type: 'normal' as QueueType },
  { name: 'Sveta Morozova', level: 3, type: 'normal' as QueueType },
  { name: 'Timur Aliev',    level: 1, type: 'normal' as QueueType },
  { name: 'Kira Fedorova',  level: 4, type: 'normal' as QueueType },
];

function getMentorLevel(xp: number): { lv: number; xpInLevel: number; xpToNext: number } {
  if (xp < 200)  return { lv: 1, xpInLevel: xp,        xpToNext: 200 };
  if (xp < 800)  return { lv: 2, xpInLevel: xp - 200,  xpToNext: 600 };
  if (xp < 2000) return { lv: 3, xpInLevel: xp - 800,  xpToNext: 1200 };
  return           { lv: 4, xpInLevel: xp - 2000, xpToNext: 2000 };
}

type ToneChoice = 'SUPPORTIVE' | 'CONSTRUCTIVE' | 'DIRECT' | 'CHALLENGING';

const TONES: ToneChoice[] = ['SUPPORTIVE', 'CONSTRUCTIVE', 'DIRECT', 'CHALLENGING'];

const TONE_LABELS: Record<ToneChoice, string> = {
  SUPPORTIVE: 'ПОДДЕРЖКА', CONSTRUCTIVE: 'КОНСТРУКТИВ', DIRECT: 'ПРЯМО', CHALLENGING: 'ТРЕБОВАТЕЛЬНО',
};

// ─────────────────────────────────────────────
// Left — Student Queue
// ─────────────────────────────────────────────
const MentorLeft = ({
  queue, activeIdx, totalMentorXP, reviewCount,
  onSelect,
}: {
  queue: QueueItem[];
  activeIdx: number | null;
  totalMentorXP: number;
  reviewCount: number;
  onSelect: (idx: number) => void;
}) => {
  const { lv, xpInLevel, xpToNext } = getMentorLevel(totalMentorXP);
  const avgQuality = reviewCount > 0 ? Math.min(99, Math.round((totalMentorXP / reviewCount) * 4)) : '—';

  const avatarColor = (type: QueueType) => {
    if (type === 'fresh') return { bg: 'var(--amber-faint)',  border: 'var(--rust-dim)',  color: 'var(--ink-00)' };
    if (type === 'rare')  return { bg: 'var(--amber-faint)', border: 'var(--orchid-dim)',    color: 'var(--ink-00)' };
    return { bg: 'var(--bg-02)', border: 'var(--teal-dim)', color: 'var(--ink-00)' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column' as const, height: '100%', overflow: 'hidden' }}>

      {/* Queue list */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {queue.map((item, idx) => {
          const isActive = activeIdx === idx;
          const av = avatarColor(item.type);
          const topicShort = item.submission.question.slice(0, 32) + (item.submission.question.length > 32 ? '…' : '');
          const metaColor = item.type === 'fresh' ? 'var(--hazard)' : item.type === 'rare' ? 'var(--orchid)' : 'var(--ink-04)';
          const metaLabel = item.type === 'fresh' ? <><Icons.Energy /> СВЕЖИЙ</> : item.type === 'rare' ? '★ RARE · вопрос Tech Lead' : `L ${item.level} · ${item.submission.category}`;

          return (
            <button
              key={item.submission.id + idx}
              onClick={() => item.status !== 'done' && onSelect(idx)}
              disabled={item.status === 'done'}
              style={{
                display: 'grid', gridTemplateColumns: '38px 1fr', gap: 10,
                alignItems: 'center', padding: '10px 14px',
                width: '100%', textAlign: 'left' as const, appearance: 'none',
                borderBottom: '1px solid var(--line-soft)',
                borderLeft: isActive ? '3px solid var(--teal)' : '3px solid transparent',
                paddingLeft: isActive ? 11 : 14,
                background: isActive ? 'var(--teal-bed)' : item.status === 'done' ? 'transparent' : 'transparent',
                cursor: item.status === 'done' ? 'default' : 'pointer',
                opacity: item.status === 'done' ? 0.4 : 1,
                transition: '80ms ease',
              }}
            >
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: av.bg, border: `1px solid ${av.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: 13, color: av.color, flexShrink: 0 }}>
                {item.status === 'done' ? '✓' : item.name[0]}
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--ink-01)', fontWeight: 500, lineHeight: 1.2 }}>{item.name}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.08em', color: metaColor, textTransform: 'uppercase' as const, marginTop: 2 }}>
                  {item.status === 'done' ? 'ПРОВЕРЕНО ✓' : metaLabel}
                </div>
                {isActive && (
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', marginTop: 1, letterSpacing: '0.04em' }}>{topicShort}</div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mentor stats */}
      <div style={{ padding: 14, borderTop: '1px solid var(--bg-00)', flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 8 }}>
          MENTOR · СТАТИСТИКА
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 10px', fontFamily: 'var(--font-mono)', fontSize: 10.5 }}>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Mentor LV</span>
          <span style={{ color: 'var(--teal)', fontWeight: 700 }}>
            {lv} · {xpInLevel} / {xpToNext} xp
          </span>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Проверки · сессия</span>
          <span style={{ color: 'var(--ink-01)', fontWeight: 700 }}>{reviewCount}</span>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Средн. качество</span>
          <span style={{ color: 'var(--ink-01)', fontWeight: 700 }}>{avgQuality}</span>
        </div>
        {totalMentorXP > 0 && (
          <div style={{ marginTop: 8 }}>
            <div className="track teal" style={{ height: 3 }}>
              <div className="fill" style={{ width: `${Math.min(100, (xpInLevel / xpToNext) * 100)}%` }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Right — Reward Forecast
// ─────────────────────────────────────────────
const MentorRight = ({
  totalMentorXP, reviewCount, phase,
}: {
  totalMentorXP: number;
  reviewCount: number;
  phase: string;
}) => {
  const { lv, xpInLevel, xpToNext } = getMentorLevel(totalMentorXP);
  const projectedScore = 85;

  return (
    <div className="scroll">

      {/* Projected reward card */}
      <div style={{ background: 'linear-gradient(180deg, var(--teal-bed), var(--bg-00))', border: '1px solid var(--teal-dim)', borderRadius: 'var(--r-md)', padding: 14, textAlign: 'center' as const }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--teal)', fontWeight: 700 }}>
          ▲ Прогноз · этот раунд
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--teal)', lineHeight: 1, textShadow: '0 0 12px color-mix(in srgb, var(--amber-mid) 50%, transparent)', margin: '2px 0 4px', letterSpacing: '-0.02em' }}>
          {phase === 'reviewing' ? projectedScore : '—'}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', color: 'var(--teal)', textTransform: 'uppercase' as const, fontWeight: 700 }}>
          КАЧЕСТВО ≥ 85 · ОТКРЫВАЕТ +10 ◈
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 10, paddingTop: 10, borderTop: '1px dashed var(--teal-dim)', fontFamily: 'var(--font-mono)', fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
          <span>+<b style={{ color: 'var(--ink-00)' }}>10 ◈</b></span>
          <span>+<b style={{ color: 'var(--ink-00)' }}>24 xp</b></span>
          <span>+<b style={{ color: 'var(--ink-00)' }}>120 ₿</b></span>
        </div>
      </div>

      {/* Oracle Rubric */}
      <div className="instruction" style={{ marginTop: 14, borderColor: 'var(--teal-dim)', borderLeftColor: 'var(--teal)' }}>
        <div className="lbl" style={{ color: 'var(--teal)' }}>▸ РУБРИКА ORACLE</div>
        <div className="body">
          Оценка <em>не</em> по тому, что ты сказал — а по <em>как</em>. Конструктивный · точный · поддерживающий тон. Сухие «неправильно, переделай» → штраф −20.
        </div>
      </div>

      {/* Session total */}
      {reviewCount > 0 && (
        <div className="rail-card" style={{ marginTop: 14 }}>
          <div className="rt">
            <span>СЕССИЯ · ИТОГО</span>
            <span className="grow" />
            <span className="pill teal" style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}>+{totalMentorXP} xp</span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.06em' }}>
            Проверок за сессию: {reviewCount}
          </div>
        </div>
      )}

      {/* Mentor LV progress */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt">
          <span>MENTOR · УРОВЕНЬ</span>
          <span className="grow" />
          <span className="pill">L {lv}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.06em', marginBottom: 6, textTransform: 'uppercase' as const }}>
          {xpInLevel} / {xpToNext} mentor xp · ещё {xpToNext - xpInLevel} до L {lv + 1}
        </div>
        <div className="track teal"><div className="fill" style={{ width: `${Math.min(100, (xpInLevel / xpToNext) * 100)}%` }} /></div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 6, letterSpacing: '0.06em' }}>
          открывает навык «Leadership Aura»
        </div>
      </div>

      {/* Rare student teaser */}
      <div className="rail-card" style={{ marginTop: 14, borderLeft: '3px solid var(--orchid)' }}>
        <div className="rt"><span style={{ color: 'var(--orchid)' }}>★ RARE · DIANA</span></div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-02)', lineHeight: 1.45 }}>
          Рецензируй на <b style={{ color: 'var(--orchid)' }}>≥ 80</b> — откроется rare студент с Tech Lead-вопросом. +50 ◈ + 1 бросок артефакта.
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────
export const MentorPage = () => {

  const { phase, currentSubmission, mentorFeedback, setMentorFeedback, result, totalMentorXP, reviewCount, error, loadSpecific, submit, reset } = useMentor();

  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [tone, setTone] = useState<ToneChoice>('SUPPORTIVE');
  const [doneSet, setDoneSet] = useState<Set<number>>(new Set());

  // Pre-generate queue once on mount
  const queue = useMemo((): QueueItem[] => {
    const shuffled = [...MENTEE_ANSWERS].sort(() => Math.random() - 0.5);
    return PERSONAS.map((p, i) => ({
      submission: shuffled[i % shuffled.length],
      name:       p.name,
      level:      p.level,
      type:       p.type,
      status:     'waiting' as const,
    }));
  }, []);

  // Merge done set into queue items
  const queueWithStatus = queue.map((item, idx) => ({
    ...item,
    status: (doneSet.has(idx) ? 'done' : activeIdx === idx ? 'reviewing' : 'waiting') as QueueItem['status'],
  }));

  const handleSelect = (idx: number) => {
    setActiveIdx(idx);
    loadSpecific(queue[idx].submission);
  };

  const handleSubmit = async () => {
    await submit();
  };

  const handleNext = () => {
    if (activeIdx !== null) setDoneSet(prev => new Set([...prev, activeIdx]));
    setActiveIdx(null);
    reset();
  };

  // Level gate removed. Access is now governed strictly by XP_UNLOCKS (via isFeatureUnlocked).

  const activeItem = activeIdx !== null ? queue[activeIdx] : null;
  const waitingCount = queueWithStatus.filter(q => q.status === 'waiting').length;

  return (
    <PanelLayout
      leftLabel="Студент · Очередь"
      left={
        <MentorLeft
          queue={queueWithStatus}
          activeIdx={activeIdx}
          totalMentorXP={totalMentorXP}
          reviewCount={reviewCount}
          onSelect={handleSelect}
        />
      }
      rightLabel="Награда · Прогноз"
      right={<MentorRight totalMentorXP={totalMentorXP} reviewCount={reviewCount} phase={phase} />}
    >
      <div style={{ display: 'flex', flexDirection: 'column' as const, height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>

        {/* Session head — only when reviewing */}
        {(phase === 'reviewing' || phase === 'evaluating') && activeItem && currentSubmission && (
          <div className="session-head">
            <div className="av">{activeItem.name[0]}</div>
            <div className="info">
              <div className="kicker">▼ ПРОВЕРКА ИДЁТ · СТУДЕНТ</div>
              <h1>{activeItem.name} · {activeItem.submission.category.charAt(0).toUpperCase() + activeItem.submission.category.slice(1)} · L {activeItem.level}</h1>
              <div className="meta">СЕССИЯ {reviewCount + 1} · {phase === 'evaluating' ? 'Оценка...' : 'В процессе'}</div>
            </div>
            <div className="meta-right">
              <div><b>Раунд</b> <span style={{ color: 'var(--amber)' }}>{reviewCount + 1}</span></div>
              <div>Mentor xp · <b style={{ color: 'var(--amber)' }}>+{totalMentorXP}</b></div>
            </div>
          </div>
        )}

        {/* Idle state */}
        {phase === 'idle' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 40, textAlign: 'center' as const }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.1em', lineHeight: 1.6 }}>
              {waitingCount > 0
                ? <>Выбери студента из очереди, чтобы начать проверку.<br/>Ожидает студентов: {waitingCount}.</>
                : <>Все студенты проверены за эту сессию!<br/>Отличная работа.</>
              }
            </div>
            {waitingCount > 0 && (
              <button className="cta-jumbo" onClick={() => handleSelect(queueWithStatus.findIndex(q => q.status === 'waiting'))}>
                Начать следующую проверку <span className="arrow">›</span>
              </button>
            )}
            {waitingCount === 0 && reviewCount > 0 && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)' }}>+{totalMentorXP} mentor xp заработано</div>
            )}
          </div>
        )}

        {/* Reviewing — split layout */}
        {(phase === 'reviewing' || phase === 'evaluating') && currentSubmission && (
          <div className="session-body">

            {/* Left: question + student answer */}
            <div className="junior-answer">

              {/* Question prompt */}
              <div className="qprompt">
                <div className="lbl">▸ СТУДЕНТУ ЗАДАЛИ</div>
                <div className="q">{currentSubmission.question}</div>
                <div className="meta">{currentSubmission.category.toUpperCase()} · {currentSubmission.difficulty.toUpperCase()}</div>
              </div>

              {/* Student answer */}
              <div className="student-pane">
                <div className="who">
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--amber-faint)', color: 'var(--ink-00)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, flexShrink: 0 }}>
                    {activeItem?.name[0]}
                  </div>
                  СТУДЕНТ · {activeItem?.name.toUpperCase()} · {currentSubmission.menteeAnswer.length} СИМВ.
                </div>
                {currentSubmission.menteeAnswer}
              </div>

              {/* Self-rating row */}
              <div style={{ display: 'flex', alignItems: 'center', padding: '10px 0', fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' as const, borderTop: '1px dashed var(--line)' }}>
                <span>САМООЦЕНКА · СТУДЕНТ</span>
                <div style={{ flex: 1 }} />
                <span style={{ color: 'var(--hazard)' }}>«ХОЧУ ПОНЯТЬ ЛУЧШЕ»</span>
                <span style={{ color: 'var(--ink-05)', margin: '0 8px' }}>·</span>
                <span>3 / 5 ★</span>
              </div>
            </div>

            {/* Right: composer */}
            <div className="composer">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 8, fontWeight: 700 }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--amber)', boxShadow: '0 0 4px var(--amber-glow)', animation: 'pulse-soft 1.6s ease-in-out infinite', flexShrink: 0 }} />
                ТВОЯ РЕЦЕНЗИЯ
                <span style={{ flex: 1 }} />
                <span>{mentorFeedback.length} симв.</span>
              </div>

              <VoiceTextarea
                value={mentorFeedback}
                onChangeValue={setMentorFeedback}
                placeholder="Дай конструктивную обратную связь…"
                disabled={phase === 'evaluating'}
                containerStyle={{ flex: 1, minHeight: 160 }}
                style={{
                  background: 'var(--bg-deepwell)',
                  border: '1px solid var(--line)', borderRadius: 'var(--r-sm)',
                  padding: 14,
                  fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-02)', lineHeight: 1.6,
                  resize: 'none', outline: 'none', boxSizing: 'border-box' as const,
                  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.4)',
                }}
                onFocus={e => { e.target.style.borderColor = 'var(--teal-dim)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--line)'; }}
              />

              {/* Tone bar */}
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginTop: 12, marginBottom: 6, fontWeight: 700 }}>
                ТОН · ЦЕЛЬ
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {TONES.map(t => (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    style={{
                      flex: 1, padding: '6px 4px',
                      background: tone === t ? 'var(--teal-bed)' : 'var(--bg-00)',
                      border: `1px solid ${tone === t ? 'var(--teal-dim)' : 'var(--line)'}`,
                      borderRadius: 'var(--r-sm)',
                      fontFamily: 'var(--font-mono)', fontSize: 7.5, letterSpacing: '0.1em', textTransform: 'uppercase' as const,
                      color: tone === t ? 'var(--teal)' : 'var(--ink-04)',
                      cursor: 'pointer', textAlign: 'center' as const,
                      whiteSpace: 'nowrap' as const,
                    }}
                  >
                    {t === 'SUPPORTIVE' ? '▣ ' : ''}{TONE_LABELS[t]}
                  </button>
                ))}
              </div>

              {/* Dimensions covered */}
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginTop: 12 }}>
                ИЗМЕРЕНИЯ ·{' '}
                <span style={{ color: tone === 'CONSTRUCTIVE' || mentorFeedback.length > 50 ? 'var(--teal)' : 'var(--hazard)' }}>
                  КОНСТРУКТИВНО {mentorFeedback.length > 50 ? '✓' : '?'}
                </span>
                {' · '}
                <span style={{ color: mentorFeedback.length > 100 ? 'var(--teal)' : 'var(--hazard)' }}>
                  ТОЧНО {mentorFeedback.length > 100 ? '✓' : '?'}
                </span>
                {' · '}
                <span style={{ color: tone === 'SUPPORTIVE' ? 'var(--teal)' : 'var(--hazard)' }}>
                  ПОДДЕРЖИВАЮЩЕ {tone === 'SUPPORTIVE' ? '✓' : '?'}
                </span>
              </div>

              {error && (
                <div className="verdict-box crit" style={{ marginTop: 10 }}>
                  <div className="k">Ошибка</div>
                  <div className="v rust" style={{ fontSize: 12 }}>{error}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Result */}
        {phase === 'result' && result && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' as const, gap: 16, padding: '20px 22px', overflowY: 'auto' }}>
            <div className="verdict-box">
              <div className="k">Рецензия отправлена</div>
              <div className="v teal">+{result.mentorXP} Mentor XP · Балл {result.score}</div>
            </div>
            {result.feedback && (
              <div className="rail-card">
                <div className="rt"><span>Оценка Oracle</span></div>
                <div style={{ fontSize: 12, color: 'var(--ink-02)', lineHeight: 1.55 }}>{result.feedback}</div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="cta-jumbo" onClick={handleNext}>
                Следующий студент <span className="arrow">›</span>
              </button>
              <button className="btn btn-ghost" onClick={() => { handleNext(); }}>Готово</button>
            </div>
          </div>
        )}

        {/* Bottom action bar — only in reviewing */}
        {phase === 'reviewing' && currentSubmission && (
          <div style={{ background: 'var(--bg-01)', padding: '14px 22px', display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 14, alignItems: 'center', borderTop: '1px solid var(--bg-00)', boxShadow: 'inset 0 1px 0 var(--line-soft)', flexShrink: 0 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.08em' }} />
            <button className="btn btn-ghost btn-tall" disabled>сохранить черновик</button>
            <button
              className="cta-jumbo"
              onClick={handleSubmit}
              disabled={!mentorFeedback.trim()}
            >
              Отправить рецензию <span className="arrow">›</span>
            </button>
          </div>
        )}

      </div>
    </PanelLayout>
  );
};
