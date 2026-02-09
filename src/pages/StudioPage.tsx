import { Icons } from '../shared/ui/Icons';
/* eslint-disable react-hooks/purity */
import type { CSSProperties, ReactElement } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { computeReadiness, getTopWeaknesses } from '../entities/archive/lib/weaknessCalc';
import type { ViewType } from '../shared/types';
import type { ReactNode } from 'react';

const FACTION_STUDIO_BUFF: Record<string, { label: string; value: string }> = {
  frontend:  { label: 'Frontend Federation', value: '×1.10 PR Points в Live Code и Code Review' },
  backend:   { label: 'Backend Brotherhood',  value: '×1.10 Mock ₿ за Backend вопросы' },
  devops:    { label: 'DevOps Division',       value: '×1.15 reward · pressure mode active' },
  fullstack: { label: 'Fullstack Freelancers', value: 'balanced pool — все треки равны' },
};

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
  <div style={{ height: 64, background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 12, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 5, padding: '0 14px' }}>
    {['var(--teal)', 'var(--line)', 'var(--line)'].map((c, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 10, height: 10, borderRadius: 2, border: `1px solid ${c}`, background: c !== 'var(--line)' ? 'var(--teal-bed)' : 'transparent', flexShrink: 0 }} />
        <div style={{ height: 4, flex: 1, background: c !== 'var(--line)' ? 'var(--teal-bed)' : 'var(--line)', borderRadius: 2, opacity: c !== 'var(--line)' ? 1 : 0.5 }} />
        {i === 0 && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 7, color: 'var(--teal)', letterSpacing: '0.1em' }}>✓</span>}
      </div>
    ))}
  </div>
);

const PreviewLab = () => (
  <div style={{ height: 64, background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, padding: '0 14px', overflow: 'hidden' }}>
    {[
      { label: 'JSX',         color: 'var(--teal)',   done: true  },
      { label: 'useState',    color: 'var(--teal)',   done: true  },
      { label: 'useEffect',   color: 'var(--amber)',  done: false },
      { label: 'Fiber',       color: 'var(--orchid)', done: false },
      { label: 'useCallback', color: 'var(--hazard)', done: false },
    ].map((node, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
        <div style={{ padding: '2px 7px', border: `1px solid ${node.done ? node.color : 'var(--line)'}`, borderRadius: 3, fontFamily: 'var(--font-mono)', fontSize: 7, color: node.done ? node.color : 'var(--ink-05)', background: node.done ? `${node.color}15` : 'transparent', whiteSpace: 'nowrap', letterSpacing: '0.06em' }}>
          {node.done ? '✓ ' : ''}{node.label}
        </div>
        {i < 4 && <span style={{ color: 'var(--ink-05)', fontSize: 8 }}>→</span>}
      </div>
    ))}
  </div>
);

const PreviewProblems = () => (
  <div style={{ height: 64, background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 12, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 14px', gap: 6, overflow: 'hidden' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9 }}>
      <span style={{ color: 'var(--teal)' }}>✓ test_sum_positive</span>
      <span style={{ color: 'var(--ink-04)' }}>0.1ms</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9 }}>
      <span style={{ color: 'var(--teal)' }}>✓ test_sum_negative</span>
      <span style={{ color: 'var(--ink-04)' }}>0.2ms</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9 }}>
      <span style={{ color: 'var(--teal)' }}>✓ test_large_integers</span>
      <span style={{ color: 'var(--ink-04)' }}>0.3ms</span>
    </div>
  </div>
);

const TRACKS: Track[] = [
  {
    view:   'lab',
    label:  'Concept Lab',
    sub:    'concept tree · learn first',
    desc:   'Дерево зависимостей концептов. Изучи основы — разблокируй сложные темы. Объяснение Оракула + прогресс освоения.',
    icon:   <StudioIcons.Lab />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>0 <Icons.Energy /></>,
    cta:    'Open tree ›',
    requiredXp: 0,
  },
  {
    view:   'training',
    label:  'Quick Quiz',
    sub:    'multi-choice · fast',
    desc:   'Быстрые вопросы с множественным выбором. Тренируй знания без трат энергии — в любое время.',
    icon:   <StudioIcons.Quiz />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>0 <Icons.Energy /></>,
    cta:    'Quiz ›',
    requiredXp: 60,
  },
  {
    view:   'behavioral',
    label:  'Behavioral',
    sub:    'STAR method',
    desc:   'Ситуационные и поведенческие вопросы по методу STAR. Прокачай storytelling.',
    icon:   <StudioIcons.Behavioral />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>1 <Icons.Energy /></>,
    cta:    'Narrate ›',
    requiredXp: 80,
  },
  {
    view:   'code-review',
    label:  'Code Review',
    sub:    'live code · feedback',
    desc:   'Анализ и улучшение реального кода. Тренируй взгляд на баги, паттерны и лучшие практики.',
    icon:   <StudioIcons.CodeReview />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>2 <Icons.Energy /></>,
    cta:    'Review ›',
    requiredXp: 120,
  },
  {
    view:   'problems',
    label:  'Live Code',
    sub:    'coding sandbox · real tests',
    desc:   'Решай практические задачи на JS/TS. Напиши чистый код и отправь ИИ-Оракулу на детальный статический анализ и проверку.',
    icon:   <StudioIcons.Code />,
    color:  'var(--teal)',
    accent: 'var(--teal-bed)',
    cost:   <>2 <Icons.Energy /></>,
    cta:    'Solve code ›',
    requiredXp: 120,
  },
  {
    view:   'mock-interview',
    label:  'Mock Interview',
    sub:    '5 questions · 20 min timer',
    desc:   'Симуляция реального технического интервью с таймером. Полный транскрипт сохраняется в Архив.',
    icon:   <StudioIcons.MockInterview />,
    color:  'var(--amber)',
    accent: 'var(--amber-faint)',
    cost:   <>1 <Icons.Energy /></>,
    cta:    'Launch track ›',
    requiredXp: 160,
  },
  {
    view:   'system-design',
    label:  'System Design',
    sub:    'architecture track',
    desc:   'Проектирование систем с нуля. Кэширование, балансировка нагрузки, базы данных, очереди.',
    icon:   <StudioIcons.SystemDesign />,
    color:  'var(--orchid)',
    accent: 'var(--orchid-bed)',
    cost:   <>3 <Icons.Energy /></>,
    cta:    'Design ›',
    requiredXp: 200,
  },
  {
    view:   'salary-negotiation',
    label:  'Salary Negotiation',
    sub:    'offer strategy',
    desc:   'Переговоры об оффере с уверенностью. Anchoring, counter-offers, equity breakdown.',
    icon:   <StudioIcons.Salary />,
    color:  'var(--hazard)',
    accent: 'var(--hazard-bed)',
    cost:   <>1 <Icons.Energy /></>,
    cta:    'Negotiate ›',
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
    sub:           'navigator role · RARE',
    desc:          'Oracle acts as driver writing buggy/incomplete code. You navigate — write inline comments, code review suggestions. Scored on communication + correctness.',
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
    sub:           'minimum chars · UNCOMMON',
    desc:          'Solve a coding problem in minimum characters. Oracle scores on correctness + char count.',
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
    sub:           'architecture diagram · EPIC',
    desc:          'Draw architecture diagrams on HTML5 canvas. Oracle evaluates based on your diagram description + drawing clarity.',
    rarity:        'EPIC',
    rarityColor:   'var(--amber)',
    icon:          <StudioIcons.SystemDesign />,
    color:         'var(--amber)',
    reqLevel:      20,
    reqMockClears: 8,
  },
];

// ── Preview visualizations per track ────────────────────────────────────────

const PreviewMockInterview = ({ hasRuns }: { hasRuns: boolean }) => (
  <div style={{ height: 64, background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 12, display: 'flex', alignItems: 'center', padding: '0 14px', gap: 4 }}>
    {[
      { l: 'R1 · HR',   done: hasRuns, now: false },
      { l: 'R2 · TECH', done: false,   now: true  },
      { l: 'R3 · SD',   done: false,   now: false },
    ].map((seg, i) => (
      <div key={i} style={{ flex: 1, height: 20, borderRadius: 3, position: 'relative', background: seg.done ? 'var(--teal-bed)' : seg.now ? 'var(--amber-bed)' : 'var(--bg-01)', border: `1px solid ${seg.done ? 'var(--teal-dim)' : seg.now ? 'var(--amber-dim)' : 'var(--line)'}` }}>
        <div style={{ position: 'absolute', left: 4, top: 3, fontFamily: 'var(--font-mono)', fontSize: 8, color: seg.done ? 'var(--teal)' : seg.now ? 'var(--amber)' : 'var(--ink-05)', letterSpacing: '0.1em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{seg.l}</div>
      </div>
    ))}
  </div>
);

const PreviewCodeReview = () => (
  <div style={{ height: 64, background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 12, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 14px', gap: 3, overflow: 'hidden' }}>
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, lineHeight: 1.5 }}>
      <span style={{ color: 'var(--ink-05)', marginRight: 8 }}>01</span>
      <span style={{ color: 'var(--orchid)' }}>function</span>
      <span style={{ color: 'var(--teal)' }}> twoSum</span>
      <span style={{ color: 'var(--ink-02)' }}>(nums, target) {'{'}</span>
    </div>
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, lineHeight: 1.5 }}>
      <span style={{ color: 'var(--ink-05)', marginRight: 8 }}>02</span>
      <span style={{ color: 'var(--orchid)' }}>  const </span>
      <span style={{ color: 'var(--ink-02)' }}>seen = </span>
      <span style={{ color: 'var(--orchid)' }}>new </span>
      <span style={{ color: 'var(--amber)' }}>Map</span>
      <span style={{ color: 'var(--ink-02)' }}>();</span>
    </div>
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, lineHeight: 1.5 }}>
      <span style={{ color: 'var(--ink-05)', marginRight: 8 }}>03</span>
      <span style={{ color: 'var(--orchid)' }}>  for </span>
      <span style={{ color: 'var(--ink-02)' }}>(</span>
      <span style={{ color: 'var(--orchid)' }}>let </span>
      <span style={{ color: 'var(--teal)' }}>i</span>
      <span style={{ color: 'var(--ink-04)' }}> = 0; ...</span>
    </div>
  </div>
);

const PreviewSystemDesign = () => (
  <div style={{ height: 64, background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '0 14px' }}>
    {[
      { label: 'Client',  color: 'var(--amber-dim)' },
      { label: 'API GW',  color: 'var(--teal-dim)'  },
      { label: 'DB',      color: 'var(--orchid-dim)' },
    ].map((box, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ padding: '4px 8px', border: `1px solid ${box.color}`, borderRadius: 3, fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-03)', letterSpacing: '0.08em', background: 'var(--bg-00)', whiteSpace: 'nowrap' }}>{box.label}</div>
        {i < 2 && <span style={{ color: 'var(--ink-05)', fontSize: 10 }}>→</span>}
      </div>
    ))}
  </div>
);

const PreviewBehavioral = () => (
  <div style={{ height: 64, background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 3, padding: 8 }}>
    {[
      { k: 'S', v: 'Situation', color: 'var(--teal)'   },
      { k: 'T', v: 'Task',      color: 'var(--amber)'  },
      { k: 'A', v: 'Action',    color: 'var(--orchid)' },
      { k: 'R', v: 'Result',    color: 'var(--hazard)' },
    ].map(cell => (
      <div key={cell.k} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'var(--bg-00)', borderRadius: 2, padding: '2px 6px', border: '1px solid var(--line)' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, color: cell.color, letterSpacing: '0.1em' }}>{cell.k}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-04)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{cell.v}</span>
      </div>
    ))}
  </div>
);

const PreviewSalary = () => (
  <div style={{ height: 64, background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '0 14px' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>Their offer</div>
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--ink-03)', letterSpacing: '-0.02em' }}>$140k</div>
    </div>
    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--hazard)', fontWeight: 700 }}>→</div>
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>Your ask</div>
      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--hazard)', letterSpacing: '-0.02em' }}>$175k</div>
    </div>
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
            Resume Session ›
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
          <div style={{ fontSize: 12, color: 'var(--ink-02)', marginBottom: 8 }}>Career interview in progress</div>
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
              <span style={{ color: 'var(--orchid)' }}>STUDIO · EARNINGS</span>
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
              1 PR = {PR_TO_CRYPTO_RATE} ₿ · earned from Studio sessions
            </div>

            {/* 7-day breakdown */}
            {Object.keys(bySource).length > 0 && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.12em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 4 }}>7D BREAKDOWN</div>
                <div className="kv-grid">
                  {Object.entries(bySource).map(([src, amt]) => (
                    <>
                      <span key={src + 'k'} className="k">{src}</span>
                      <span key={src + 'v'} className="v" style={{ color: 'var(--orchid)' }}>+{amt} PR</span>
                    </>
                  ))}
                  <span className="k">Total 7d</span>
                  <span className="v" style={{ color: 'var(--orchid)', fontWeight: 700 }}>+{earned7d} PR</span>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' as const }}>
              {/* Claim session bonus */}
              <button
                className="btn btn-sm"
                style={{ color: 'var(--orchid)', borderColor: 'var(--orchid-dim)', background: 'var(--orchid-bed)' }}
                onClick={() => addPrPoints(10, 'Studio Session')}
              >
                + Claim 10 PR
              </button>
              {/* Convert to Crypto */}
              {prPoints > 0 && (
                <button
                  className="btn btn-sm"
                  style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}
                  onClick={() => convertPrToCrypto(prPoints)}
                >
                  Convert → {prPoints * PR_TO_CRYPTO_RATE} ₿
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Studio stats */}
      <div className="rail-card">
        <div className="rt">
          <span>STUDIO · STATS</span>
          <span className="grow" />
          <span className="pill">7d</span>
        </div>
        <div className="kv-grid">
          <span className="k">Tracks available</span>
          <span className="v amber">{TRACKS.length}</span>
          <span className="k">Mock runs total</span>
          <span className="v">{mockRuns.length}</span>
          <span className="k">Avg mock score</span>
          <span className={`v ${avgMockScore >= 80 ? 'teal' : avgMockScore >= 60 ? 'amber' : avgMockScore > 0 ? 'rust' : ''}`}>
            {avgMockScore > 0 ? avgMockScore : '—'}
          </span>
          <span className="k">Sessions (7d)</span>
          <span className="v">{last7Days.length}</span>
        </div>
      </div>

      {/* Unlock progress */}
      <div className="rail-card">
        <div className="rt">
          <span>UNLOCK · PROGRESS</span>
          <span className="grow" />
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-00)', marginBottom: 4 }}>
          {unlockedCount === totalCount ? '▣ All tracks active' : `▣ ${unlockedCount} / ${totalCount} tracks active`}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.06em', color: 'var(--ink-04)', marginBottom: 8, textTransform: 'uppercase' }}>
          More tracks coming in future updates
        </div>
        <div className="track orchid">
          <div className="fill" style={{ width: `${(unlockedCount / totalCount) * 100}%` }} />
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', marginTop: 4 }}>
          {unlockedCount} / {totalCount} tracks
        </div>
      </div>

      {/* Next locked track unlock goal */}
      {nextLockedTrack && (
        <div className="rail-card" style={{ borderLeft: `3px solid ${nextLockedTrack.color}` }}>
          <div className="rt">
            <span style={{ color: nextLockedTrack.color }}>UNLOCK · NEXT TRACK</span>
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
                <span>Level {level >= nextLockedTrack.reqLevel ? '✓' : `${level} / ${nextLockedTrack.reqLevel}`}</span>
                <span style={{ color: 'var(--ink-05)' }}>requires L{nextLockedTrack.reqLevel}</span>
              </div>
              <div style={{ height: 3, background: 'var(--bg-deepwell)', borderRadius: 99, overflow: 'hidden', border: '1px solid var(--line)' }}>
                <div style={{ height: '100%', width: `${Math.min(100, (level / nextLockedTrack.reqLevel) * 100)}%`, background: level >= nextLockedTrack.reqLevel ? 'var(--teal)' : nextLockedTrack.color, transition: '300ms ease' }} />
              </div>
            </div>
            {/* Mock clears requirement */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: mockClearsCount >= nextLockedTrack.reqMockClears ? 'var(--teal)' : 'var(--ink-04)', marginBottom: 3 }}>
                <span>Mock clears {mockClearsCount >= nextLockedTrack.reqMockClears ? '✓' : `${mockClearsCount} / ${nextLockedTrack.reqMockClears}`}</span>
                <span style={{ color: 'var(--ink-05)' }}>{nextLockedTrack.reqMockClears} clears</span>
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

      <div className="instruction">
        <div className="lbl">▸ How to use Studio</div>
        <div className="body">
          Studio — это <em>симуляции</em>, не Арена. Они <b>не сжигают</b> SRS-очередь и <b>не пишут</b> в Архив. Ошибся в Mock — Tech Debt не растёт.
        </div>
      </div>

      {/* Faction Buff */}
      {factionBuff && (
        <div className="rail-card" style={{ marginTop: 14 }}>
          <div className="rt">
            <span>FACTION BUFF</span>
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
          <div className="rt"><span style={{ color: 'var(--teal)' }}>▸ ORACLE RECOMMENDS</span></div>
          <div style={{ fontSize: 12, color: 'var(--ink-01)', lineHeight: 1.45, marginBottom: 8 }}>
            Слабая зона <b style={{ color: 'var(--rust)' }}>{topWeak.label}</b> ({Math.round(topWeak.readiness * 100)}%).{' '}
            Используй <b>System Design Canvas</b> или <b>Mock Interview</b> для закрепления.
          </div>
          <div className="track rust" style={{ marginBottom: 6 }}>
            <div className="fill" style={{ width: `${Math.round(topWeak.readiness * 100)}%` }} />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
            readiness {Math.round(topWeak.readiness * 100)}% · focus here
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
          Studio runs respect Pressure mode:{' '}
          {pressureModeEnabled
            ? <><b style={{ color: 'var(--rust)' }}>таймер активен</b> · ×1.5 reward.</>
            : <>включи в Арене для ×<b>1.5</b> reward во всех Studio треках.</>
          }
        </div>
      </div>

    </div>
  );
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

  return (
    <PanelLayout leftLabel="Studio · Session" left={<StudioLeft />} rightLabel="Studio · Notes" rightSub="tips" right={<StudioRight />}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>

        {/* Page header */}
        <div style={{
          padding: '14px 22px',
          borderBottom: '1px solid var(--line)',
          background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--amber)', fontWeight: 700 }}>
              03 · SIM LAB
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--orchid)', fontWeight: 700, letterSpacing: '0.08em' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              {prPoints} PR pts
            </div>
          </div>
        </div>

        {/* Track grid */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 22px 22px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {TRACKS.map(track => {
              const trackRuns = track.view === 'mock-interview' ? mockRuns : [];
              const trackAvg  = trackRuns.length
                ? Math.round(trackRuns.reduce((a, b) => a + b.score, 0) / trackRuns.length)
                : 0;

              const isUnlocked = totalExp >= track.requiredXp;

              return (
                <button
                  key={track.view}
                  disabled={!isUnlocked}
                  onClick={() => setCurrentView(track.view)}
                  style={{
                    appearance: 'none', cursor: isUnlocked ? 'pointer' : 'not-allowed', textAlign: 'left',
                    background: 'linear-gradient(180deg, var(--bg-02) 0%, var(--bg-01) 100%)',
                    border: `1px solid ${isUnlocked ? 'var(--line)' : 'var(--bg-deepwell)'}`,
                    borderRadius: 'var(--r-md)',
                    padding: 20,
                    display: 'flex', flexDirection: 'column',
                    boxShadow: isUnlocked ? 'inset 0 1px 0 var(--bg-04), 0 2px 8px rgba(0,0,0,0.35)' : 'none',
                    transition: '140ms ease',
                    position: 'relative', overflow: 'hidden',
                    opacity: isUnlocked ? 1 : 0.6,
                  }}
                  onMouseEnter={e => {
                    if (!isUnlocked) return;
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = track.color;
                    el.style.transform = 'translateY(-2px)';
                    el.style.boxShadow = `inset 0 1px 0 var(--bg-04), 0 0 0 1px ${track.color}40, 0 8px 22px rgba(0,0,0,0.4)`;
                  }}
                  onMouseLeave={e => {
                    if (!isUnlocked) return;
                    const el = e.currentTarget as HTMLElement;
                    el.style.borderColor = 'var(--line)';
                    el.style.transform = 'translateY(0)';
                    el.style.boxShadow = 'inset 0 1px 0 var(--bg-04), 0 2px 8px rgba(0,0,0,0.35)';
                  }}
                >
                  {/* Preview visualization */}
                  {track.view === 'lab'               && <PreviewLab />}
                  {track.view === 'mock-interview'    && <PreviewMockInterview hasRuns={mockRuns.length > 0} />}
                  {track.view === 'code-review'       && <PreviewCodeReview />}
                  {track.view === 'problems'          && <PreviewProblems />}
                  {track.view === 'system-design'     && <PreviewSystemDesign />}
                  {track.view === 'behavioral'        && <PreviewBehavioral />}
                  {track.view === 'salary-negotiation' && <PreviewSalary />}
                  {track.view === 'training'          && <PreviewQuiz />}

                  {/* Track header: glyph + title + badge */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
                    <div style={{
                      width: 52, height: 52, borderRadius: 'var(--r-md)',
                      background: track.accent,
                      border: `1px solid ${track.color}60`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: track.color, flexShrink: 0,
                      boxShadow: `inset 0 1px 0 ${track.color}30`,
                    }}>
                      {track.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 600, color: 'var(--ink-00)', letterSpacing: '-0.015em', lineHeight: 1.2, marginBottom: 6 }}>
                        {track.label}
                      </div>
                      <span className="pill-tag" style={{ color: track.color, borderColor: `${track.color}60`, background: track.accent }}>
                        {track.sub}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div style={{ flex: 1, fontSize: 12, color: 'var(--ink-03)', lineHeight: 1.55, marginBottom: 12 }}>
                    {track.desc}
                  </div>

                  {/* Stats row */}
                  <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-05)' }}>runs</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: 'var(--ink-02)' }}>
                        {trackRuns.length > 0 ? trackRuns.length : '0'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-05)' }}>avg score</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: trackAvg >= 80 ? 'var(--teal)' : trackAvg >= 60 ? 'var(--amber)' : trackAvg > 0 ? 'var(--rust)' : 'var(--ink-05)' }}>
                        {trackAvg > 0 ? trackAvg : '—'}
                      </span>
                    </div>
                    {trackRuns.length === 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, justifyContent: 'flex-end' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)', letterSpacing: '0.06em' }}>no data yet</span>
                      </div>
                    )}
                  </div>

                  {/* Footer: cost + CTA */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.08em' }}>
                      {isUnlocked ? <>cost: <strong style={{ color: 'var(--ink-03)' }}>{track.cost}</strong></> : <>req: <strong style={{ color: 'var(--rust)' }}>{track.requiredXp} XP</strong></>}
                    </div>
                    <div className={`btn btn-sm ${isUnlocked ? 'btn-ghost' : ''}`} style={{ color: isUnlocked ? track.color : 'var(--ink-05)', borderColor: isUnlocked ? undefined : 'transparent' }}>
                      {isUnlocked ? track.cta : 'Locked'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Locked tracks — future goals */}
          <div style={{ marginTop: 24 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--ink-05)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>COMING SOON · LOCKED</span>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {LOCKED_TRACKS.map(lt => {
                const metLevel    = level >= lt.reqLevel;
                const metClears   = mockClearsCount >= lt.reqMockClears;
                const isFullyMet  = metLevel && metClears;
                return (
                  <div
                    key={lt.id}
                    style={{
                      background: isFullyMet
                        ? `linear-gradient(180deg, ${lt.color}18 0%, var(--bg-01) 100%)`
                        : 'linear-gradient(180deg, var(--bg-02) 0%, var(--bg-01) 100%)',
                      border: `1px solid ${isFullyMet ? lt.color + '60' : 'var(--bg-deepwell)'}`,
                      borderRadius: 'var(--r-md)',
                      padding: 20,
                      opacity: isFullyMet ? 1 : 0.65,
                      position: 'relative',
                    }}
                  >
                    {/* Lock / unlock badge */}
                    <div style={{ position: 'absolute', top: 12, right: 12, fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase', color: isFullyMet ? lt.color : 'var(--ink-05)', background: isFullyMet ? `${lt.color}20` : 'var(--bg-00)', border: `1px solid ${isFullyMet ? lt.color + '50' : 'var(--line)'}`, borderRadius: 'var(--r-sm)', padding: '2px 6px' }}>
                      {isFullyMet ? '▣ READY' : '🔒 LOCKED'}
                    </div>

                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 12 }}>
                      <div style={{ width: 52, height: 52, borderRadius: 'var(--r-md)', background: 'var(--bg-00)', border: `1px solid ${isFullyMet ? lt.color + '60' : 'var(--line)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: isFullyMet ? lt.color : 'var(--ink-05)', flexShrink: 0 }}>
                        {lt.icon}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 600, color: isFullyMet ? 'var(--ink-00)' : 'var(--ink-04)', letterSpacing: '-0.015em', lineHeight: 1.2, marginBottom: 6 }}>
                          {lt.label}
                        </div>
                        <span className="pill-tag" style={{ color: lt.rarityColor, borderColor: `${lt.rarityColor}50`, background: `${lt.rarityColor}12`, fontSize: 8 }}>
                          {lt.sub}
                        </span>
                      </div>
                    </div>

                    <div style={{ fontSize: 11.5, color: 'var(--ink-04)', lineHeight: 1.5, marginBottom: 12 }}>
                      {lt.desc}
                    </div>

                    {/* Requirements */}
                    <div style={{ borderTop: '1px solid var(--line)', paddingTop: 12, display: 'flex', flexDirection: 'column' as const, gap: 6 }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-05)', marginBottom: 2 }}>REQUIREMENTS</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2px 10px', fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                        <span style={{ color: metLevel ? 'var(--teal)' : 'var(--ink-04)' }}>Level {metLevel ? '✓' : `${level} / ${lt.reqLevel}`}</span>
                        <span style={{ color: metLevel ? 'var(--teal)' : 'var(--rust)', fontWeight: 700 }}>L{lt.reqLevel}</span>
                        <span style={{ color: metClears ? 'var(--teal)' : 'var(--ink-04)' }}>Mock clears {metClears ? '✓' : `${mockClearsCount} / ${lt.reqMockClears}`}</span>
                        <span style={{ color: metClears ? 'var(--teal)' : 'var(--rust)', fontWeight: 700 }}>{lt.reqMockClears}×</span>
                      </div>
                      {isFullyMet && (
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: lt.color, letterSpacing: '0.08em', marginTop: 4 }}>
                          ▸ Requirements met — track coming in a future update
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </PanelLayout>
  );
};
