/* eslint-disable react-hooks/purity */
import { useState, useMemo } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { useMentor } from '../features/mentor/model/useMentor';
import { MENTEE_ANSWERS } from '../features/mentor/data/menteeAnswers';
import type { MenteeSubmission } from '../features/mentor/data/menteeAnswers';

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
    if (type === 'fresh') return { bg: 'oklch(0.30 0.06 90)',  border: 'oklch(0.45 0.10 90)',  color: 'oklch(0.96 0.10 90)' };
    if (type === 'rare')  return { bg: 'oklch(0.30 0.06 320)', border: 'var(--orchid-dim)',    color: 'oklch(0.96 0.06 320)' };
    return { bg: 'oklch(0.22 0.03 192)', border: 'var(--teal-dim)', color: 'oklch(0.96 0.05 192)' };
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
          const metaLabel = item.type === 'fresh' ? '⚡ FRESH' : item.type === 'rare' ? '★ RARE · Tech Lead Q' : `L ${item.level} · ${item.submission.category}`;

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
                  {item.status === 'done' ? 'REVIEWED ✓' : metaLabel}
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
      <div style={{ padding: 14, borderTop: '1px solid oklch(0.08 0.015 50)', flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 8 }}>
          MENTOR · STATS
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 10px', fontFamily: 'var(--font-mono)', fontSize: 10.5 }}>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Mentor LV</span>
          <span style={{ color: 'var(--teal)', fontWeight: 700 }}>
            {lv} · {xpInLevel} / {xpToNext} xp
          </span>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Reviews · sess</span>
          <span style={{ color: 'var(--ink-01)', fontWeight: 700 }}>{reviewCount}</span>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Avg quality</span>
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
      <div style={{ background: 'linear-gradient(180deg, var(--teal-bed), oklch(0.13 0.018 55))', border: '1px solid var(--teal-dim)', borderRadius: 'var(--r-md)', padding: 14, textAlign: 'center' as const }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--teal)', fontWeight: 700 }}>
          ▲ Projected · this round
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--teal)', lineHeight: 1, textShadow: '0 0 12px oklch(0.75 0.10 192 / 0.5)', margin: '2px 0 4px', letterSpacing: '-0.02em' }}>
          {phase === 'reviewing' ? projectedScore : '—'}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', color: 'var(--teal)', textTransform: 'uppercase' as const, fontWeight: 700 }}>
          QUALITY ≥ 85 · UNLOCKS +10 ◈
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 10, paddingTop: 10, borderTop: '1px dashed var(--teal-dim)', fontFamily: 'var(--font-mono)', fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
          <span>+<b style={{ color: 'var(--ink-00)' }}>10 ◈</b></span>
          <span>+<b style={{ color: 'var(--ink-00)' }}>24 xp</b></span>
          <span>+<b style={{ color: 'var(--ink-00)' }}>120 ₿</b></span>
        </div>
      </div>

      {/* Oracle Rubric */}
      <div className="instruction" style={{ marginTop: 14, borderColor: 'var(--teal-dim)', borderLeftColor: 'var(--teal)' }}>
        <div className="lbl" style={{ color: 'var(--teal)' }}>▸ ORACLE RUBRIC</div>
        <div className="body">
          Оценка <em>не</em> по тому, что ты сказал — а по <em>как</em>. Constructive · precise · supportive tone. Сухие «неправильно, переделай» → штраф −20.
        </div>
      </div>

      {/* Session total */}
      {reviewCount > 0 && (
        <div className="rail-card" style={{ marginTop: 14 }}>
          <div className="rt">
            <span>SESSION · TOTAL</span>
            <span className="grow" />
            <span className="pill teal" style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}>+{totalMentorXP} xp</span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.06em' }}>
            {reviewCount} review{reviewCount !== 1 ? 's' : ''} completed this session
          </div>
        </div>
      )}

      {/* Mentor LV progress */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt">
          <span>MENTOR · LEVEL</span>
          <span className="grow" />
          <span className="pill">L {lv}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.06em', marginBottom: 6, textTransform: 'uppercase' as const }}>
          {xpInLevel} / {xpToNext} mentor xp · {xpToNext - xpInLevel} to L {lv + 1}
        </div>
        <div className="track teal"><div className="fill" style={{ width: `${Math.min(100, (xpInLevel / xpToNext) * 100)}%` }} /></div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', marginTop: 6, letterSpacing: '0.06em' }}>
          unlocks · «Leadership Aura» skill
        </div>
      </div>

      {/* Rare student teaser */}
      <div className="rail-card" style={{ marginTop: 14, borderLeft: '3px solid var(--orchid)' }}>
        <div className="rt"><span style={{ color: 'var(--orchid)' }}>★ RARE · DIANA</span></div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-02)', lineHeight: 1.45 }}>
          Рецензируй на <b style={{ color: 'var(--orchid)' }}>≥ 80</b> — откроется rare студент с Tech Lead-вопросом. +50 ◈ + 1 artifact roll.
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────
export const MentorPage = () => {
  const level           = useGameStore(s => s.level);
  const setCurrentView  = useGameStore(s => s.actions.setCurrentView);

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

  // Level gate
  if (level < 10) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 40, textAlign: 'center' as const, background: 'var(--bg-deepwell)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: 'var(--rust)', letterSpacing: '0.14em' }}>ACCESS DENIED</div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)' }}>Requires Level 10</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.08em', lineHeight: 1.6 }}>
          You are L{level}. Mentor mode unlocks at L10.
        </div>
        <button className="btn btn-ghost" onClick={() => setCurrentView('arena')}>Train in Arena →</button>
      </div>
    );
  }

  const activeItem = activeIdx !== null ? queue[activeIdx] : null;
  const waitingCount = queueWithStatus.filter(q => q.status === 'waiting').length;

  return (
    <PanelLayout
      leftLabel="Student · Queue"
      left={
        <MentorLeft
          queue={queueWithStatus}
          activeIdx={activeIdx}
          totalMentorXP={totalMentorXP}
          reviewCount={reviewCount}
          onSelect={handleSelect}
        />
      }
      rightLabel="Reward · Forecast"
      right={<MentorRight totalMentorXP={totalMentorXP} reviewCount={reviewCount} phase={phase} />}
    >
      <div style={{ display: 'flex', flexDirection: 'column' as const, height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>

        {/* Session head — only when reviewing */}
        {(phase === 'reviewing' || phase === 'evaluating') && activeItem && currentSubmission && (
          <div style={{
            padding: '16px 22px', borderBottom: '1px solid oklch(0.08 0.015 50)',
            boxShadow: 'inset 0 -1px 0 var(--line-soft)',
            background: 'linear-gradient(180deg, oklch(0.18 0.03 192 / 0.35), var(--bg-deepwell))',
            display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 16, alignItems: 'center',
            flexShrink: 0,
          }}>
            <div style={{ width: 52, height: 52, background: 'radial-gradient(circle at 30% 30%, oklch(0.40 0.06 192), oklch(0.20 0.04 192))', border: '1px solid var(--teal-dim)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: 22, color: 'oklch(0.96 0.05 192)', boxShadow: 'inset 0 1px 0 oklch(0.48 0.07 192), 0 0 12px oklch(0.75 0.10 192 / 0.4)', flexShrink: 0 }}>
              {activeItem.name[0]}
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--teal)', fontWeight: 700, marginBottom: 4 }}>
                ▼ REVIEW IN PROGRESS · STUDENT
              </div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 600, color: 'var(--ink-00)', letterSpacing: '-0.015em' }}>
                {activeItem.name} · {activeItem.submission.category.charAt(0).toUpperCase() + activeItem.submission.category.slice(1)} · L {activeItem.level}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginTop: 4 }}>
                SESSION {reviewCount + 1} · {phase === 'evaluating' ? 'Evaluating...' : 'In progress'}
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.1em', textAlign: 'right' as const }}>
              <div><b style={{ color: 'var(--ink-01)' }}>Round</b> <span style={{ color: 'var(--amber)' }}>{reviewCount + 1}</span></div>
              <div>Mentor xp · <b style={{ color: 'var(--amber)' }}>+{totalMentorXP}</b></div>
            </div>
          </div>
        )}

        {/* Idle state */}
        {phase === 'idle' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 40, textAlign: 'center' as const }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.1em', lineHeight: 1.6 }}>
              {waitingCount > 0
                ? <>Select a student from the queue to start reviewing.<br/>{waitingCount} students waiting.</>
                : <>All students reviewed this session!<br/>Great work.</>
              }
            </div>
            {waitingCount > 0 && (
              <button className="cta-jumbo" onClick={() => handleSelect(queueWithStatus.findIndex(q => q.status === 'waiting'))}>
                Start next review <span className="arrow">›</span>
              </button>
            )}
            {waitingCount === 0 && reviewCount > 0 && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--teal)' }}>+{totalMentorXP} mentor xp earned</div>
            )}
          </div>
        )}

        {/* Reviewing — split layout */}
        {(phase === 'reviewing' || phase === 'evaluating') && currentSubmission && (
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 340px', overflow: 'hidden', minHeight: 0 }}>

            {/* Left: question + student answer */}
            <div style={{ padding: '18px 22px', overflowY: 'auto', borderRight: '1px solid oklch(0.08 0.015 50)', boxShadow: '1px 0 0 var(--line-soft)' }}>

              {/* Question prompt */}
              <div style={{ background: 'oklch(0.13 0.018 55)', border: '1px solid var(--line)', borderLeft: '3px solid var(--amber)', borderRadius: 'var(--r-sm)', padding: '12px 14px', marginBottom: 14 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700, marginBottom: 6 }}>▸ STUDENT WAS ASKED</div>
                <div style={{ fontSize: 13.5, color: 'var(--ink-00)', lineHeight: 1.45 }}>{currentSubmission.question}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--line)' }}>
                  {currentSubmission.category.toUpperCase()} · {currentSubmission.difficulty.toUpperCase()}
                </div>
              </div>

              {/* Student answer */}
              <div style={{ padding: '14px 16px', background: 'oklch(0.10 0.015 55)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', fontFamily: 'var(--font-mono)', fontSize: 12, lineHeight: 1.7, color: 'var(--ink-03)', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 9.5, letterSpacing: '0.16em', textTransform: 'uppercase' as const, color: 'var(--teal)', fontWeight: 700, marginBottom: 10, paddingBottom: 8, borderBottom: '1px dashed var(--line)' }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'oklch(0.30 0.06 192)', color: 'oklch(0.96 0.05 192)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, flexShrink: 0 }}>
                    {activeItem?.name[0]}
                  </div>
                  STUDENT · {activeItem?.name.toUpperCase()} · {currentSubmission.menteeAnswer.length} CHARS
                </div>
                {currentSubmission.menteeAnswer}
              </div>

              {/* Self-rating row */}
              <div style={{ display: 'flex', alignItems: 'center', padding: '10px 0', fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' as const, borderTop: '1px dashed var(--line)' }}>
                <span>SELF-RATING · STUDENT</span>
                <div style={{ flex: 1 }} />
                <span style={{ color: 'var(--hazard)' }}>«ХОЧУ ПОНЯТЬ ЛУЧШЕ»</span>
                <span style={{ color: 'var(--ink-05)', margin: '0 8px' }}>·</span>
                <span>3 / 5 ★</span>
              </div>
            </div>

            {/* Right: composer */}
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column' as const, background: 'var(--bg-01)', minHeight: 0, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 8, fontWeight: 700 }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--amber)', boxShadow: '0 0 4px var(--amber-glow)', animation: 'pulse-soft 1.6s ease-in-out infinite', flexShrink: 0 }} />
                YOUR REVIEW
                <span style={{ flex: 1 }} />
                <span>{mentorFeedback.length} ch</span>
              </div>

              <textarea
                value={mentorFeedback}
                onChange={e => setMentorFeedback(e.target.value)}
                placeholder="Give constructive feedback…"
                disabled={phase === 'evaluating'}
                style={{
                  flex: 1, minHeight: 160,
                  background: 'oklch(0.10 0.015 55)',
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
                TONE · TARGET
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {TONES.map(t => (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    style={{
                      flex: 1, padding: '6px 4px',
                      background: tone === t ? 'var(--teal-bed)' : 'oklch(0.13 0.018 55)',
                      border: `1px solid ${tone === t ? 'var(--teal-dim)' : 'var(--line)'}`,
                      borderRadius: 'var(--r-sm)',
                      fontFamily: 'var(--font-mono)', fontSize: 7.5, letterSpacing: '0.1em', textTransform: 'uppercase' as const,
                      color: tone === t ? 'var(--teal)' : 'var(--ink-04)',
                      cursor: 'pointer', textAlign: 'center' as const,
                      whiteSpace: 'nowrap' as const,
                    }}
                  >
                    {t === 'SUPPORTIVE' ? '▣ ' : ''}{t}
                  </button>
                ))}
              </div>

              {/* Dimensions covered */}
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginTop: 12 }}>
                DIMENSIONS ·{' '}
                <span style={{ color: tone === 'CONSTRUCTIVE' || mentorFeedback.length > 50 ? 'var(--teal)' : 'var(--hazard)' }}>
                  CONSTRUCTIVE {mentorFeedback.length > 50 ? '✓' : '?'}
                </span>
                {' · '}
                <span style={{ color: mentorFeedback.length > 100 ? 'var(--teal)' : 'var(--hazard)' }}>
                  PRECISE {mentorFeedback.length > 100 ? '✓' : '?'}
                </span>
                {' · '}
                <span style={{ color: tone === 'SUPPORTIVE' ? 'var(--teal)' : 'var(--hazard)' }}>
                  SUPPORTIVE {tone === 'SUPPORTIVE' ? '✓' : '?'}
                </span>
              </div>

              {error && (
                <div className="verdict-box crit" style={{ marginTop: 10 }}>
                  <div className="k">Error</div>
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
              <div className="k">Review Submitted</div>
              <div className="v teal">+{result.mentorXP} Mentor XP · Score {result.score}</div>
            </div>
            {result.feedback && (
              <div className="rail-card">
                <div className="rt"><span>Oracle Assessment</span></div>
                <div style={{ fontSize: 12, color: 'var(--ink-02)', lineHeight: 1.55 }}>{result.feedback}</div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="cta-jumbo" onClick={handleNext}>
                Next student <span className="arrow">›</span>
              </button>
              <button className="btn btn-ghost" onClick={() => { handleNext(); }}>Done</button>
            </div>
          </div>
        )}

        {/* Bottom action bar — only in reviewing */}
        {phase === 'reviewing' && currentSubmission && (
          <div style={{ background: 'var(--bg-01)', padding: '14px 22px', display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 14, alignItems: 'center', borderTop: '1px solid oklch(0.08 0.015 50)', boxShadow: 'inset 0 1px 0 var(--line-soft)', flexShrink: 0 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.08em' }} />
            <button className="btn btn-ghost btn-tall" disabled>save draft</button>
            <button
              className="cta-jumbo"
              onClick={handleSubmit}
              disabled={!mentorFeedback.trim()}
            >
              Submit review <span className="arrow">›</span>
            </button>
          </div>
        )}

      </div>
    </PanelLayout>
  );
};
