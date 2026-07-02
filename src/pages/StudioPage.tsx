import { Icons } from '../shared/ui/Icons';
/* eslint-disable react-hooks/purity */
import type { CSSProperties, ReactElement } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { computeReadiness, getTopWeaknesses } from '../entities/archive/lib/weaknessCalc';
import type { ViewType } from '../shared/types';
import type { ReactNode } from 'react';

import { FACTION_STUDIO_BUFF } from '../shared/constants/factions';

const s: CSSProperties = { display: 'block' };

const StudioIcons = {
  Lab: () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={s}>
      <circle cx="12" cy="5" r="2"/>
      <path d="M12 7v4M8 11H6a2 2 0 0 0-2 2v1a4 4 0 0 0 8 0v-1a2 2 0 0 0-2-2h-2"/>
      <path d="M16 11h2a2 2 0 0 1 2 2v1a4 4 0 0 1-8 0v-1a2 2 0 0 1 2-2h2"/>
      <line x1="12" y1="11" x2="12" y2="15"/>
    </svg>
  ),
  Quiz: () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={s}>
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <path d="M9 9L15 12L9 15V9Z" fill="currentColor" stroke="none"/>
    </svg>
  ),
  MockInterview: () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={s}>
      <circle cx="12" cy="8" r="3"/><path d="M5 21C5 16 8 14 12 14C16 14 19 16 19 21"/>
      <path d="M17 6l1.5 1.5M7 6L5.5 7.5"/>
    </svg>
  ),
  CodeReview: () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={s}>
      <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      <line x1="14" y1="4" x2="10" y2="20"/>
    </svg>
  ),
  SystemDesign: () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" style={s}>
      <rect x="2" y="3" width="6" height="5" rx="1"/><rect x="16" y="3" width="6" height="5" rx="1"/>
      <rect x="9" y="16" width="6" height="5" rx="1"/>
      <path d="M5 8v3h14V8M12 11v5"/>
    </svg>
  ),
  Behavioral: () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" style={s}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  Salary: () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" style={s}>
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 1 0 0 7h5a3.5 3.5 0 1 1 0 7H6"/>
    </svg>
  ),
  Code: () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={s}>
      <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
    </svg>
  ),
};

interface Track {
  view:    ViewType;
  label:   string;
  sub:     string;
  desc:    string;
  icon:    ReactElement;
  color:   string;
  accent:  string;
  cost:    ReactNode;
  cta:     string;
  requiredXp: number;
}

const PreviewQuiz = () => (
  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4, padding: '0 11px', width: '100%' }}>
    <div className="mc-bar"><div className="mc-box chk">✓</div><div className="mc-line on" /><span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--teal)', whiteSpace: 'nowrap' }}>ВЕРНО</span></div>
    <div className="mc-bar"><div className="mc-box" /><div className="mc-line off" /><span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', whiteSpace: 'nowrap' }}>ПРОПУСК</span></div>
    <div className="mc-bar"><div className="mc-box" /><div className="mc-line off" /><span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', whiteSpace: 'nowrap' }}>ПРОПУСК</span></div>
  </div>
);

const PreviewLab = () => (
  <>
    <span className="tree-node m">PROTO</span>
    <span className="tree-arrow">→</span>
    <span className="tree-node m">SCOPE</span>
    <span className="tree-arrow">→</span>
    <span className="tree-node l">CLOSURE</span>
    <span className="tree-arrow">→</span>
    <span className="tree-node locked">FIBER</span>
  </>
);

const PreviewProblems = () => (
  <div style={{ padding: '0 11px', width: '100%' }}>
    <div className="lc-prev">
      <div><span className="fn">flatDeep</span>(arr, depth) {'{'}</div>
      <div className="ok">  ✓ test_nested_3 — 0.02s</div>
      <div className="ok">  ✓ test_empty — 0.00s</div>
    </div>
  </div>
);

const TRACKS: Track[] = [
  {
    view:   'lab',
    label:  'Concept Lab',
    sub:    'дерево концептов · начни отсюда',
    desc:   'Дерево зависимостей концептов. Изучи основы — разблокируй сложные темы. Объяснение Оракула + прогресс освоения.',
    icon:   <StudioIcons.Lab />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>0 <Icons.Energy /></>,
    cta:    'Открыть дерево ›',
    requiredXp: 0,
  },
  {
    view:   'training',
    label:  'Quick Quiz',
    sub:    'множественный выбор · быстро',
    desc:   'Быстрые вопросы с множественным выбором. Тренируй знания без трат энергии — в любое время.',
    icon:   <StudioIcons.Quiz />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>0 <Icons.Energy /></>,
    cta:    'Квиз ›',
    requiredXp: 60,
  },
  {
    view:   'behavioral',
    label:  'Behavioral',
    sub:    'метод STAR',
    desc:   'Ситуационные и поведенческие вопросы по методу STAR. Прокачай storytelling.',
    icon:   <StudioIcons.Behavioral />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>1 <Icons.Energy /></>,
    cta:    'Рассказать ›',
    requiredXp: 80,
  },
  {
    view:   'code-review',
    label:  'Code Review',
    sub:    'реальный код · обратная связь',
    desc:   'Анализ и улучшение реального кода. Тренируй взгляд на баги, паттерны и лучшие практики.',
    icon:   <StudioIcons.CodeReview />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>2 <Icons.Energy /></>,
    cta:    'Проверить ›',
    requiredXp: 120,
  },
  {
    view:   'problems',
    label:  'Live Code',
    sub:    'песочница кода · реальные тесты',
    desc:   'Решай практические задачи на JS/TS. Напиши чистый код и отправь ИИ-Оракулу на детальный статический анализ и проверку.',
    icon:   <StudioIcons.Code />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>2 <Icons.Energy /></>,
    cta:    'Решить задачу ›',
    requiredXp: 120,
  },
  {
    view:   'mock-interview',
    label:  'Mock Interview',
    sub:    '5 вопросов · таймер 20 мин',
    desc:   'Симуляция реального технического интервью с таймером. Полный транскрипт сохраняется в Архив.',
    icon:   <StudioIcons.MockInterview />,
    color:  'var(--amber)',
    accent: 'var(--amber-faint)',
    cost:   <>1 <Icons.Energy /></>,
    cta:    'Запустить трек ›',
    requiredXp: 160,
  },
  {
    view:   'system-design',
    label:  'System Design',
    sub:    'архитектурный трек',
    desc:   'Проектирование систем с нуля. Кэширование, балансировка нагрузки, базы данных, очереди.',
    icon:   <StudioIcons.SystemDesign />,
    color:  'var(--orchid)',
    accent: 'var(--orchid-bed)',
    cost:   <>3 <Icons.Energy /></>,
    cta:    'Спроектировать ›',
    requiredXp: 200,
  },
  {
    view:   'salary-negotiation',
    label:  'Salary Negotiation',
    sub:    'стратегия оффера',
    desc:   'Переговоры об оффере с уверенностью. Anchoring, counter-offers, equity breakdown.',
    icon:   <StudioIcons.Salary />,
    color:  'var(--hazard)',
    accent: 'var(--hazard-bed)',
    cost:   <>1 <Icons.Energy /></>,
    cta:    'Договориться ›',
    requiredXp: 250,
  },
];

// ── Locked tracks — future tracks with explicit unlock requirements ──────────

interface LockedTrack {
  id:            string;
  label:         string;
  sub:           string;
  desc:          string;
  rarity:        string;
  rarityColor:   string;
  icon:          ReactElement;
  color:         string;
  reqLevel:      number;
  reqMockClears: number;
}

const LOCKED_TRACKS: LockedTrack[] = [
  {
    id:            'pair-programming',
    label:         'Live Pair Programming',
    sub:           'роль навигатора · RARE',
    desc:          'Оракул выступает драйвером, который пишет код с багами/недочётами. Ты навигируешь — оставляешь inline-комментарии и замечания code review. Оценка по коммуникации и точности.',
    rarity:        'RARE',
    rarityColor:   'var(--orchid)',
    icon:          <StudioIcons.Code />,
    color:         'var(--orchid)',
    reqLevel:      18,
    reqMockClears: 5,
  },
  {
    id:            'code-golf',
    label:         'Code Golf',
    sub:           'минимум символов · UNCOMMON',
    desc:          'Реши задачу по программированию за минимальное число символов. Оракул оценивает точность и длину кода.',
    rarity:        'UNCOMMON',
    rarityColor:   'var(--teal)',
    icon:          <StudioIcons.Code />,
    color:         'var(--teal)',
    reqLevel:      12,
    reqMockClears: 3,
  },
  {
    id:            'live-whiteboard',
    label:         'Live Whiteboard',
    sub:           'архитектурная диаграмма · EPIC',
    desc:          'Рисуй архитектурные диаграммы на HTML5-канвасе. Оракул оценивает по описанию диаграммы и ясности рисунка.',
    rarity:        'EPIC',
    rarityColor:   'var(--amber)',
    icon:          <StudioIcons.SystemDesign />,
    color:         'var(--amber)',
    reqLevel:      20,
    reqMockClears: 8,
  },
];

// ── Preview visualizations per track ────────────────────────────────────────

const PreviewMockInterview = () => (
  <>
    <span className="rnd-chip r1">R1 · HR</span>
    <span style={{ fontSize: 11, color: 'var(--ink-05)' }}>→</span>
    <span className="rnd-chip r2">R2 · TECHNICAL</span>
    <span style={{ fontSize: 11, color: 'var(--ink-05)' }}>→</span>
    <span className="rnd-chip r3">R3 · SYS DESIGN</span>
  </>
);

const PreviewCodeReview = () => (
  <div style={{ padding: '0 11px', width: '100%' }}>
    <div className="diff-prev">
      <div className="del">- const x = data.filter(i =&gt; i)</div>
      <div className="ins">+ const x = data.filter(Boolean)</div>
      <div className="warn">⚠ нет проверки на null в результате</div>
    </div>
  </div>
);

const PreviewSystemDesign = () => (
  <>
    <span className="arch-chip">Клиент</span>
    <span style={{ color: 'var(--ink-05)', fontSize: 10 }}>→</span>
    <span className="arch-chip">API-шлюз</span>
    <span style={{ color: 'var(--ink-05)', fontSize: 10 }}>→</span>
    <span className="arch-chip">Сервис</span>
    <span style={{ color: 'var(--ink-05)', fontSize: 10 }}>→</span>
    <span className="arch-chip">БД</span>
  </>
);

const PreviewBehavioral = () => (
  <div style={{ padding: '6px 10px', width: '100%' }}>
    <div className="star-prev">
      <div className="star-cell"><div className="k">S</div><div className="v">SITUATION</div></div>
      <div className="star-cell"><div className="k">T</div><div className="v">TASK</div></div>
      <div className="star-cell"><div className="k">A</div><div className="v">ACTION</div></div>
      <div className="star-cell"><div className="k">R</div><div className="v">RESULT</div></div>
    </div>
  </div>
);

const PreviewSalary = () => (
  <div className="offer-strip">
    <div className="offer-block theirs">
      <span className="ob-lbl">Их оффер</span>
      <span className="ob-val">$140k</span>
    </div>
    <span style={{ fontSize: 14, color: 'var(--hazard)', fontWeight: 700 }}>→</span>
    <div className="offer-block yours">
      <span className="ob-lbl">Твой запрос</span>
      <span className="ob-val">$175k</span>
    </div>
    <span className="offer-delta">+$35k</span>
  </div>
);

// ── Left panel ───────────────────────────────────────────────────────────────

const PR_TO_CRYPTO_RATE = 4;

const STUDIO_ROUND_LABELS: Record<string, string> = {
  hr: 'R1 · HR',
  technical: 'R2 · TECHNICAL',
  system_design: 'R3 · SYSTEM DESIGN',
};

const StudioLeft = () => {
  const archiveLogs      = useGameStore(s => s.archiveLogs);
  const raidState        = useGameStore(s => s.raidState);
  const raidCurrentIdx   = useGameStore(s => s.raidCurrentIdx);
  const raidQuestions    = useGameStore(s => s.raidQuestions);
  const level            = useGameStore(s => s.level);
  const exp              = useGameStore(s => s.exp);
  const prPoints         = useGameStore(s => s.prPoints);
  const prPointsHistory  = useGameStore(s => s.prPointsHistory);
  const activeMockSession = useGameStore(s => s.activeMockSession);
  const addPrPoints      = useGameStore(s => s.actions.addPrPoints);
  const convertPrToCrypto = useGameStore(s => s.actions.convertPrToCrypto);
  const setCurrentView   = useGameStore(s => s.actions.setCurrentView);

  const mockRuns   = archiveLogs.filter(l => l.type === 'raid');
  const mockScores = mockRuns.map(l => l.score);
  const avgMockScore = mockScores.length > 0
    ? Math.round(mockScores.reduce((a, b) => a + b, 0) / mockScores.length)
    : 0;
  const last7Days = archiveLogs.filter(
    l => Date.now() - new Date(l.date).getTime() < 7 * 86400000
  );

  const totalExp      = (level - 1) * 100 + exp;
  const unlockedCount = TRACKS.filter(t => totalExp >= t.requiredXp).length;
  const totalCount    = TRACKS.length;
  const mockClearsCount = mockRuns.length;

  // Find the next locked track the player can work toward
  const nextLockedTrack = LOCKED_TRACKS
    .filter(lt => !(level >= lt.reqLevel && mockClearsCount >= lt.reqMockClears))
    .sort((a, b) => (a.reqLevel + a.reqMockClears) - (b.reqLevel + b.reqMockClears))[0] ?? null;

  return (
    <div className="scroll">
      {/* Active Studio Mock session — resume banner */}
      {activeMockSession && (
        <div className="rail-card" style={{ borderLeft: '3px solid var(--amber)' }}>
          <div className="rt">
            <span style={{ color: 'var(--amber)' }}>▶ MOCK · PAUSED</span>
            <span className="grow" />
            <span className="pill amber">
              {activeMockSession.level.toUpperCase()}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
            {activeMockSession.rounds.map(r => (
              <div
                key={r.type}
                style={{
                  display: 'grid', gridTemplateColumns: '1fr auto', gap: 8,
                  alignItems: 'center', padding: '5px 10px',
                  background: r.status === 'complete' ? 'var(--teal-bed)' : r.status === 'active' ? 'var(--amber-bed)' : 'var(--bg-00)',
                  border: `1px solid ${r.status === 'complete' ? 'var(--teal-dim)' : r.status === 'active' ? 'var(--amber-dim)' : 'var(--line)'}`,
                  borderRadius: 'var(--r-sm)',
                  fontFamily: 'var(--font-mono)', fontSize: 9.5,
                }}
              >
                <span style={{ color: r.status === 'complete' ? 'var(--teal)' : r.status === 'active' ? 'var(--amber)' : 'var(--ink-05)', letterSpacing: '0.08em' }}>
                  {STUDIO_ROUND_LABELS[r.type] ?? r.type}
                </span>
                <span style={{ color: r.status === 'complete' ? 'var(--teal)' : r.status === 'active' ? 'var(--amber)' : 'var(--ink-05)', fontWeight: 700 }}>
                  {r.status === 'complete' ? `✓ ${r.score}%` : r.status === 'active' ? '▶' : '—'}
                </span>
              </div>
            ))}
          </div>
          <button
            className="btn btn-sm"
            style={{ color: 'var(--amber)', borderColor: 'var(--amber-dim)', background: 'var(--amber-bed)', width: '100%', justifyContent: 'center' }}
            onClick={() => setCurrentView('mock-interview')}
          >
            Продолжить сессию ›
          </button>
        </div>
      )}

      {/* Active career interview (raid) session */}
      {(raidState === 'active' || raidState === 'evaluating') && (
        <div className="rail-card" style={{ borderLeft: '3px solid var(--amber)' }}>
          <div className="rt">
            <span style={{ color: 'var(--amber)' }}>MOCK · IN SESSION</span>
            <span className="grow" />
            <span className="pill amber">
              {raidState === 'evaluating' ? 'GRADING' : `Q ${raidCurrentIdx + 1}/${raidQuestions.length}`}
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-02)', marginBottom: 8 }}>Карьерное интервью в процессе</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {raidQuestions.map((q, i) => (
              <div
                key={i}
                style={{
                  display: 'grid', gridTemplateColumns: '36px 1fr auto', gap: 8,
                  alignItems: 'center', padding: '6px 10px',
                  background: i < raidCurrentIdx ? 'var(--teal-bed)' : i === raidCurrentIdx ? 'var(--amber-bed)' : 'var(--bg-00)',
                  border: `1px solid ${i < raidCurrentIdx ? 'var(--teal-dim)' : i === raidCurrentIdx ? 'var(--amber-dim)' : 'var(--line)'}`,
                  borderRadius: 'var(--r-sm)',
                  fontFamily: 'var(--font-mono)', fontSize: 10,
                }}
              >
                <span style={{ color: i < raidCurrentIdx ? 'var(--teal)' : i === raidCurrentIdx ? 'var(--amber)' : 'var(--ink-05)', fontWeight: 700, letterSpacing: '0.1em' }}>
                  Q{i + 1}
                </span>
                <span style={{ color: i === raidCurrentIdx ? 'var(--ink-00)' : 'var(--ink-03)', fontWeight: i === raidCurrentIdx ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {q.topic}
                </span>
                <span style={{ color: i < raidCurrentIdx ? 'var(--teal)' : i === raidCurrentIdx ? 'var(--amber)' : 'var(--ink-05)' }}>
                  {i < raidCurrentIdx ? '✓' : i === raidCurrentIdx ? '▶' : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PR Points Earnings */}
      {(() => {
        const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
        const recentHistory = (prPointsHistory as { date: string; source: string; amount: number }[]).filter(h => h.date >= sevenDaysAgo);
        const earned7d = recentHistory.reduce((s, h) => s + h.amount, 0);
        // Group by source for 7-day breakdown
        const bySource = recentHistory.reduce<Record<string, number>>((acc, h) => {
          acc[h.source] = (acc[h.source] ?? 0) + h.amount;
          return acc;
        }, {});
        return (
          <div className="rail-card" style={{ borderLeft: '3px solid var(--orchid)' }}>
            <div className="rt">
              <span style={{ color: 'var(--orchid)' }}>STUDIO · ЗАРАБОТОК</span>
              <span className="grow" />
              <span className="pill-tag" style={{ color: 'var(--orchid)', borderColor: 'var(--orchid-dim)', background: 'var(--orchid-bed)', fontWeight: 700 }}>
                {prPoints} PR
              </span>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--orchid)', textShadow: '0 0 10px var(--orchid-bed)', lineHeight: 1, marginBottom: 6 }}>
              {prPoints}
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-04)', marginLeft: 6 }}>PR pts</span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.08em', color: 'var(--ink-05)', marginBottom: 8 }}>
              1 PR = {PR_TO_CRYPTO_RATE} ₿ · заработано за сессии Studio
            </div>

            {/* 7-day breakdown */}
            {Object.keys(bySource).length > 0 && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.12em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 4 }}>РАЗБИВКА ЗА 7Д</div>
                <div className="kv-grid">
                  {Object.entries(bySource).map(([src, amt]) => (
                    <>
                      <span key={src + 'k'} className="k">{src}</span>
                      <span key={src + 'v'} className="v" style={{ color: 'var(--orchid)' }}>+{amt} PR</span>
                    </>
                  ))}
                  <span className="k">Итого за 7д</span>
                  <span className="v" style={{ color: 'var(--orchid)', fontWeight: 700 }}>+{earned7d} PR</span>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' as const }}>
              {/* Claim session bonus */}
              <button
                className="btn btn-sm"
                style={{ color: 'var(--orchid)', borderColor: 'var(--orchid-dim)', background: 'var(--orchid-bed)' }}
                onClick={() => addPrPoints(10, 'Сессия Studio')}
              >
                + Забрать 10 PR
              </button>
              {/* Convert to Crypto */}
              {prPoints > 0 && (
                <button
                  className="btn btn-sm"
                  style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}
                  onClick={() => convertPrToCrypto(prPoints)}
                >
                  Обменять → {prPoints * PR_TO_CRYPTO_RATE} ₿
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Studio stats */}
      <div className="rail-card">
        <div className="rt">
          <span>STUDIO · СТАТИСТИКА</span>
          <span className="grow" />
          <span className="pill">7d</span>
        </div>
        <div className="kv-grid">
          <span className="k">Доступно треков</span>
          <span className="v amber">{TRACKS.length}</span>
          <span className="k">Всего mock-прогонов</span>
          <span className="v">{mockRuns.length}</span>
          <span className="k">Средний балл mock</span>
          <span className={`v ${avgMockScore >= 80 ? 'teal' : avgMockScore >= 60 ? 'amber' : avgMockScore > 0 ? 'rust' : ''}`}>
            {avgMockScore > 0 ? avgMockScore : '—'}
          </span>
          <span className="k">Сессий (7д)</span>
          <span className="v">{last7Days.length}</span>
        </div>
      </div>

      {/* Unlock progress */}
      <div className="rail-card">
        <div className="rt">
          <span>РАЗБЛОКИРОВКА · ПРОГРЕСС</span>
          <span className="grow" />
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-00)', marginBottom: 4 }}>
          {unlockedCount === totalCount ? '▣ Все треки открыты' : `▣ ${unlockedCount} / ${totalCount} треков открыто`}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.06em', color: 'var(--ink-04)', marginBottom: 8, textTransform: 'uppercase' }}>
          Новые треки появятся в будущих обновлениях
        </div>
        <div className="track orchid">
          <div className="fill" style={{ width: `${(unlockedCount / totalCount) * 100}%` }} />
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', marginTop: 4 }}>
          {unlockedCount} / {totalCount} треков
        </div>
      </div>

      {/* Next locked track unlock goal */}
      {nextLockedTrack && (
        <div className="rail-card" style={{ borderLeft: `3px solid ${nextLockedTrack.color}` }}>
          <div className="rt">
            <span style={{ color: nextLockedTrack.color }}>СЛЕДУЮЩИЙ ТРЕК · РАЗБЛОКИРОВКА</span>
            <span className="grow" />
            <span className="pill-tag" style={{ color: nextLockedTrack.rarityColor, borderColor: `${nextLockedTrack.rarityColor}50`, background: `${nextLockedTrack.rarityColor}15`, fontSize: 8 }}>
              {nextLockedTrack.rarity}
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 600, color: 'var(--ink-00)', marginBottom: 4 }}>
            ▣ {nextLockedTrack.label}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 6, fontFamily: 'var(--font-mono)', fontSize: 10 }}>
            {/* Level requirement */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: level >= nextLockedTrack.reqLevel ? 'var(--teal)' : 'var(--ink-04)', marginBottom: 3 }}>
                <span>Уровень {level >= nextLockedTrack.reqLevel ? '✓' : `${level} / ${nextLockedTrack.reqLevel}`}</span>
                <span style={{ color: 'var(--ink-05)' }}>требуется L{nextLockedTrack.reqLevel}</span>
              </div>
              <div style={{ height: 3, background: 'var(--bg-deepwell)', borderRadius: 99, overflow: 'hidden', border: '1px solid var(--line)' }}>
                <div style={{ height: '100%', width: `${Math.min(100, (level / nextLockedTrack.reqLevel) * 100)}%`, background: level >= nextLockedTrack.reqLevel ? 'var(--teal)' : nextLockedTrack.color, transition: '300ms ease' }} />
              </div>
            </div>
            {/* Mock clears requirement */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: mockClearsCount >= nextLockedTrack.reqMockClears ? 'var(--teal)' : 'var(--ink-04)', marginBottom: 3 }}>
                <span>Mock-прогоны {mockClearsCount >= nextLockedTrack.reqMockClears ? '✓' : `${mockClearsCount} / ${nextLockedTrack.reqMockClears}`}</span>
                <span style={{ color: 'var(--ink-05)' }}>{nextLockedTrack.reqMockClears} прогонов</span>
              </div>
              <div style={{ height: 3, background: 'var(--bg-deepwell)', borderRadius: 99, overflow: 'hidden', border: '1px solid var(--line)' }}>
                <div style={{ height: '100%', width: `${Math.min(100, (mockClearsCount / nextLockedTrack.reqMockClears) * 100)}%`, background: mockClearsCount >= nextLockedTrack.reqMockClears ? 'var(--teal)' : nextLockedTrack.color, transition: '300ms ease' }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Right panel ──────────────────────────────────────────────────────────────

const StudioRight = () => {
  const faction             = useGameStore(s => s.faction);
  const pressureModeEnabled = useGameStore(s => s.pressureModeEnabled);
  const skills              = useGameStore(s => s.skills);

  const readiness  = computeReadiness(skills);
  const weaknesses = getTopWeaknesses(readiness, 1);
  const topWeak    = weaknesses[0];
  const factionBuff = faction ? FACTION_STUDIO_BUFF[faction] : null;

  return (
    <div className="scroll">

      {/* Faction Buff */}
      {factionBuff && (
        <div className="rail-card" style={{ marginTop: 14 }}>
          <div className="rt">
            <span>БОНУС ФРАКЦИИ</span>
            <span className="grow" />
            <span className="pill amber">×1.10</span>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.45 }}>
            <b style={{ color: 'var(--amber)' }}>{factionBuff.label}</b>: {factionBuff.value}.
          </div>
        </div>
      )}

      {/* Oracle Recommends */}
      {topWeak && (
        <div className="rail-card" style={{ marginTop: 14, borderLeft: '3px solid var(--teal)' }}>
          <div className="rt"><span style={{ color: 'var(--teal)' }}>▸ ORACLE РЕКОМЕНДУЕТ</span></div>
          <div style={{ fontSize: 12, color: 'var(--ink-01)', lineHeight: 1.45, marginBottom: 8 }}>
            Слабая зона <b style={{ color: 'var(--rust)' }}>{topWeak.label}</b> ({Math.round(topWeak.readiness * 100)}%).{' '}
            Используй <b>System Design Canvas</b> или <b>Mock Interview</b> для закрепления.
          </div>
          <div className="track rust" style={{ marginBottom: 6 }}>
            <div className="fill" style={{ width: `${Math.round(topWeak.readiness * 100)}%` }} />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
            готовность {Math.round(topWeak.readiness * 100)}% · сфокусируйся здесь
          </div>
        </div>
      )}

      {/* Pressure Mode */}
      <div className="rail-card" style={{ marginTop: 14, borderLeft: `3px solid ${pressureModeEnabled ? 'var(--rust)' : 'var(--line)'}` }}>
        <div className="rt">
          <span style={{ color: pressureModeEnabled ? 'var(--rust)' : 'var(--ink-04)' }}><Icons.Energy /> PRESSURE</span>
          <span className="grow" />
          <span className="pill" style={{ color: pressureModeEnabled ? 'var(--rust)' : 'var(--ink-05)', borderColor: pressureModeEnabled ? 'var(--rust-dim)' : 'var(--line)', background: pressureModeEnabled ? 'var(--rust-bed)' : 'transparent' }}>
            {pressureModeEnabled ? 'ARMED' : 'OFF'}
          </span>
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.45 }}>
          Прогоны Studio учитывают Pressure mode:{' '}
          {pressureModeEnabled
            ? <><b style={{ color: 'var(--rust)' }}>таймер активен</b> · ×1.5 к награде.</>
            : <>включи в Арене для ×<b>1.5</b> к награде во всех треках Studio.</>
          }
        </div>
      </div>

    </div>
  );
};

// ── Design metadata per track ─────────────────────────────────────────────────

const TRACK_DESIGN: Record<string, {
  cardColor: string; iconColor: string; btnClass: string; diffBadge: string; tagLabel: string;
}> = {
  'lab':                { cardColor: 'c-teal',   iconColor: 'teal',   btnClass: 'btn-teal-sm',   diffBadge: 'easy',   tagLabel: 'ДЕРЕВО ЗАВИСИМОСТЕЙ' },
  'training':           { cardColor: 'c-teal',   iconColor: 'teal',   btnClass: 'btn-teal-sm',   diffBadge: 'easy',   tagLabel: 'МНОЖЕСТВЕННЫЙ ВЫБОР' },
  'behavioral':         { cardColor: 'c-rust',   iconColor: 'rust',   btnClass: 'btn-rust-sm',   diffBadge: 'med',    tagLabel: 'МЕТОД STAR' },
  'code-review':        { cardColor: 'c-teal',   iconColor: 'teal',   btnClass: 'btn-teal-sm',   diffBadge: 'med',    tagLabel: 'АНАЛИЗ ДИФФА' },
  'problems':           { cardColor: 'c-teal',   iconColor: 'teal',   btnClass: 'btn-teal-sm',   diffBadge: 'hard',   tagLabel: 'ПЕСОЧНИЦА JS / TS' },
  'mock-interview':     { cardColor: 'c-amber',  iconColor: 'amber',  btnClass: 'btn-amber-sm',  diffBadge: 'hard',   tagLabel: '6 ВОПРОСОВ · ТАЙМЕР' },
  'system-design':      { cardColor: 'c-orchid', iconColor: 'orchid', btnClass: 'btn-orchid-sm', diffBadge: 'expert', tagLabel: 'АРХИТЕКТУРА' },
  'salary-negotiation': { cardColor: 'c-gold',   iconColor: 'gold',   btnClass: 'btn-gold-sm',   diffBadge: 'expert', tagLabel: 'СТРАТЕГИЯ ОФФЕРА' },
};

const DIFF_LABELS: Record<string, string> = {
  easy: 'ЛЕГКО', med: 'СРЕДНЕ', hard: 'СЛОЖНО', expert: 'ЭКСПЕРТ',
};

const renderPreview = (view: string) => {
  switch (view) {
    case 'lab':                return <PreviewLab />;
    case 'training':           return <PreviewQuiz />;
    case 'behavioral':         return <PreviewBehavioral />;
    case 'code-review':        return <PreviewCodeReview />;
    case 'problems':           return <PreviewProblems />;
    case 'mock-interview':     return <PreviewMockInterview />;
    case 'system-design':      return <PreviewSystemDesign />;
    case 'salary-negotiation': return <PreviewSalary />;
    default:                   return null;
  }
};

// ── Main page ─────────────────────────────────────────────────────────────────

export const StudioPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const archiveLogs    = useGameStore(s => s.archiveLogs);
  const level          = useGameStore(s => s.level);
  const exp            = useGameStore(s => s.exp);
  const prPoints       = useGameStore(s => s.prPoints);
  const totalExp       = (level - 1) * 100 + exp;

  const mockRuns        = archiveLogs.filter(l => l.type === 'raid');
  const mockClearsCount = mockRuns.length;
  const mockAvg         = mockRuns.length ? Math.round(mockRuns.reduce((a, b) => a + b.score, 0) / mockRuns.length) : 0;
  const mockBest        = mockRuns.length ? Math.max(...mockRuns.map(r => r.score)) : 0;

  const freeTracks    = TRACKS.slice(0, 5);
  const premiumTracks = TRACKS.slice(5);

  const renderCard = (track: Track, isMed = false) => {
    const d = TRACK_DESIGN[track.view];
    if (!d) return null;
    const isUnlocked = totalExp >= track.requiredXp;
    const isFree     = track.view === 'lab' || track.view === 'training';
    const runs = track.view === 'mock-interview' ? mockRuns.length : 0;
    const avg  = track.view === 'mock-interview' ? mockAvg : 0;
    const best = track.view === 'mock-interview' ? mockBest : 0;

    return (
      <article
        key={track.view}
        className={`sl-card ${d.cardColor}${isMed ? ' med' : ''}${!isUnlocked ? ' locked' : ''}`}
        onClick={isUnlocked ? () => setCurrentView(track.view) : undefined}
      >
        {!isUnlocked && (
          <div className="lock-badge">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            {track.requiredXp} XP
          </div>
        )}
        <div className="sl-prev">
          {renderPreview(track.view)}
        </div>
        <div className="sl-body">
          <div className="sl-head">
            <div className={`sl-icon ${d.iconColor}`}>{track.icon}</div>
            <div className="sl-title-block">
              <div className="sl-title">{track.label}</div>
              <div className="sl-tags"><span className={`sl-tag ${d.iconColor}`}>{d.tagLabel}</span></div>
            </div>
          </div>
          <div className="sl-desc">{track.desc}</div>
          <div className="sl-stats">
            <div className="sl-stat"><span className="k">ПРОГОНЫ</span><span className="v">{runs}</span></div>
            {isMed ? (
              <>
                <div className="sl-stat"><span className="k">ЛУЧШИЙ</span><span className="v">{best > 0 ? best : '—'}</span></div>
                <div className="sl-stat"><span className="k">СРЕДНИЙ</span><span className="v">{avg > 0 ? avg : '—'}</span></div>
              </>
            ) : (
              <div className="sl-stat"><span className="k">СРЕДНИЙ</span><span className="v">{avg > 0 ? avg : '—'}</span></div>
            )}
            <div className="sl-stat"><span className="nd">{runs === 0 ? (isMed ? 'НАЧНИ ПЕРВЫЙ' : 'ПОКА НЕТ ДАННЫХ') : ''}</span></div>
          </div>
          <div className="sl-foot">
            <div className="sl-cost">
              {isFree ? <>ЦЕНА <span className="free">БЕСПЛАТНО</span></> : <>ЦЕНА {track.cost}</>}
            </div>
            <span className={`diff-badge ${d.diffBadge}`}>{DIFF_LABELS[d.diffBadge]}</span>
            {isUnlocked
              ? <button className={d.btnClass} onClick={e => { e.stopPropagation(); setCurrentView(track.view); }}>{track.cta.toUpperCase()}</button>
              : <div className="btn-dim-sm">ЗАБЛОКИРОВАНО</div>
            }
          </div>
        </div>
      </article>
    );
  };

  return (
    <PanelLayout leftLabel="Studio · Сессия" left={<StudioLeft />} rightLabel="Studio · Заметки" rightSub="советы" right={<StudioRight />}>
      <div className="sl-center">

        {/* Header */}
        <div style={{
          padding: '14px 22px',
          borderBottom: '1px solid var(--seam)',
          background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700 }}>
            03 · SIM LAB
          </span>
          <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', letterSpacing: '0.1em' }}>
            {TRACKS.filter(t => totalExp >= t.requiredXp).length} ТРЕКОВ АКТИВНО
          </span>
          <div style={{ width: 1, height: 14, background: 'var(--line)', margin: '0 4px' }} />
          <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--orchid)', fontWeight: 700, letterSpacing: '0.08em' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            {prPoints} PR pts
          </span>
        </div>

        <div className="sl-scroll">

          {/* Free tracks */}
          <div className="sl-section-head">БЕСПЛАТНО · БЕЗ ЗАТРАТ ФОКУСА</div>
          <div className="sl-row-5">
            {freeTracks.map(track => renderCard(track, false))}
          </div>

          {/* Premium tracks */}
          <div className="sl-section-head">ПРЕМИУМ · ПОЛНАЯ СИМУЛЯЦИЯ</div>
          <div className="sl-row-3">
            {premiumTracks.map(track => renderCard(track, true))}
          </div>

          {/* Coming soon / locked tracks */}
          <div className="sl-locked-bar">
            <div className="sl-locked-label">СКОРО · ЗАБЛОКИРОВАНО</div>
          </div>
          <div className="sl-row-3">
            {LOCKED_TRACKS.map(lt => {
              const metLevel  = level >= lt.reqLevel;
              const metClears = mockClearsCount >= lt.reqMockClears;
              const isReady   = metLevel && metClears;
              const cc = lt.color === 'var(--orchid)' ? 'c-orchid' : lt.color === 'var(--teal)' ? 'c-teal' : 'c-amber';
              const ic = lt.color === 'var(--orchid)' ? 'orchid' : lt.color === 'var(--teal)' ? 'teal' : 'amber';
              return (
                <article key={lt.id} className={`sl-card ${cc} locked`}>
                  <div className="lock-badge">
                    {isReady ? '▣ ГОТОВО' : (
                      <><svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> ЗАБЛОКИРОВАНО</>
                    )}
                  </div>
                  <div className="sl-prev">
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.14em' }}>
                      {lt.rarity}
                    </span>
                  </div>
                  <div className="sl-body">
                    <div className="sl-head">
                      <div className={`sl-icon ${ic}`}>{lt.icon}</div>
                      <div className="sl-title-block">
                        <div className="sl-title">{lt.label}</div>
                        <div className="sl-tags">
                          <span className={`sl-tag ${ic}`}>{lt.rarity}</span>
                        </div>
                      </div>
                    </div>
                    <div className="sl-desc">{lt.desc}</div>
                    <div className="sl-reqs">
                      <div className="sl-req">
                        <span className="rk">УРОВЕНЬ</span>
                        <span className={metLevel ? 'rv' : 'rf'}>{metLevel ? `L${lt.reqLevel} ✓` : `L${level} / L${lt.reqLevel}`}</span>
                      </div>
                      <div className="sl-req">
                        <span className="rk">MOCK-ПРОГОНЫ</span>
                        <span className={metClears ? 'rv' : 'rf'}>{metClears ? `${lt.reqMockClears}× ✓` : `${mockClearsCount} / ${lt.reqMockClears}×`}</span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

        </div>
      </div>
    </PanelLayout>
  );
};
