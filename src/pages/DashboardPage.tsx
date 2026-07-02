/* eslint-disable react-hooks/purity */
import { useState, type ReactNode, type CSSProperties } from 'react';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { useGameStore } from '../shared/store/useGameStore';
import { selectCurrentFocus } from '../entities/economy/model/economySlice';
import { selectTechDebt } from '../entities/archive/model/archiveSlice';
import { computeReadiness, getTopWeaknesses } from '../entities/archive/lib/weaknessCalc';
import { MAX_FOCUS_CAPACITY, TECH_DEBT_THRESHOLD } from '../shared/constants/economy';
import { getCurrentEvent, getDaysUntilNextEvent } from '../entities/player/lib/weeklyEvent';
import { LEARNING_PATHS } from '../features/learning-paths/data/paths';
import type { ViewType, ArchiveEntry } from '../shared/types';
import { isFeatureUnlocked, getUnlockRequirementText } from '../entities/player/lib/onboarding';
import { LevelBadge } from '../entities/player/ui/LevelBadge';
import { GradeProgressCard } from '../entities/player/ui/GradeProgressCard';
import { TopicMasteryCard } from '../entities/player/ui/TopicMasteryCard';
import { RankRoadmap } from '../entities/player/ui/RankRoadmap';

// ─────────────────────────────────────────────
// Directive logic — smart "what to do now"
// ─────────────────────────────────────────────
interface Directive {
  text:   ReactNode;
  view:   ViewType;
  reward: string;
}

const useDirective = (): Directive => {
  const archiveLogs  = useGameStore(s => s.archiveLogs);
  const currentFocus = useGameStore(selectCurrentFocus);
  const techDebt     = useGameStore(selectTechDebt);

  const now = new Date();
  const overdue = archiveLogs.filter(
    (e: ArchiveEntry) => e.nextReviewDate && new Date(e.nextReviewDate) <= now,
  );

  if (overdue.length >= 3) {
    const cat = overdue[0].category ?? 'материал';
    return {
      text:   <><em>{cat}</em> — {overdue.length} SRS-ноды overdue. Закрепить знания.</>,
      view:   'review',
      reward: `~${overdue.length * 40} ◈ xp`,
    };
  }
  if (techDebt >= TECH_DEBT_THRESHOLD * 0.8) {
    return {
      text:   <>Устранить <em>Технический Долг</em> — {techDebt}/{TECH_DEBT_THRESHOLD}. Арена заблокирована.</>,
      view:   'archive',
      reward: 'Разблокировать Арену',
    };
  }
  if (currentFocus > 0) {
    return {
      text:   <>Deploy сессию в <em>Арене</em> — получи опыт и кристаллы.</>,
      view:   'arena',
      reward: '~300 ₿ · 30 ◈',
    };
  }
  return {
    text:   <>Фокус истощён. Восстанови в <em>Таверне</em>.</>,
    view:   'tavern',
    reward: 'Восстановить Фокус',
  };
};

// ─────────────────────────────────────────────
// Icons
// ─────────────────────────────────────────────
const s: CSSProperties = { display: 'block' };

const Icons = {
  Arena: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={s}>
      <path d="M3 17L8 12L12 16L21 7"/><path d="M15 7H21V13"/>
    </svg>
  ),
  Studio: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" style={s}>
      <circle cx="12" cy="12" r="3"/><path d="M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5"/>
    </svg>
  ),
  Career: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={s}>
      <rect x="3" y="7" width="18" height="13" rx="1"/><path d="M8 7V4H16V7"/><path d="M3 13H21"/>
    </svg>
  ),
  Mainframe: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={s}>
      <rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 9H21M7 13H11M7 16H9"/>
    </svg>
  ),
  Factions: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" style={s}>
      <path d="M4 5L12 3L20 5V13Q20 18 12 21Q4 18 4 13Z"/><path d="M9 12L11 14L15 10"/>
    </svg>
  ),
  Mentor: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={s}>
      <circle cx="12" cy="8" r="3"/><path d="M5 21C5 16 8 14 12 14C16 14 19 16 19 21"/><path d="M3 6L5 8M21 6L19 8"/>
    </svg>
  ),
  Archive: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={s}>
      <rect x="3" y="4" width="18" height="5" rx="1"/><rect x="4" y="9" width="16" height="11" rx="1"/><path d="M10 13H14"/>
    </svg>
  ),
  Paths: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" style={s}>
      <path d="M4 20L4 12L9 8L9 4L20 4L20 20"/><path d="M4 12L9 12M9 8L20 8M9 16L20 16"/>
    </svg>
  ),
  Matrix: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={s}>
      <circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/>
      <circle cx="18" cy="18" r="2"/><circle cx="12" cy="12" r="2"/>
      <path d="M8 6H10M14 6H16M12 8V10M6 8V10M6 14V16M12 14V16M18 8V10M14 12H16M8 12H10"/>
    </svg>
  ),
  Review: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" style={s}>
      <path d="M9 8V16M12 5V19M15 9V15"/>
    </svg>
  ),
  Training: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" style={s}>
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <path d="M9 9L15 12L9 15V9Z" fill="currentColor" stroke="none"/>
    </svg>
  ),
  Tavern: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" style={s}>
      <path d="M5 8H19L17 20H7L5 8Z"/><path d="M5 8L4 4H20L19 8"/><path d="M10 12V16M14 12V16"/>
    </svg>
  ),
  Flame: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={s}>
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 17h2a2.5 2.5 0 0 0 2.5-2.5c0-1.5-.5-4-2.5-6C12.5 10 12 11 11 11c-1 0-1.5-1-1.5-1S8.5 13 8.5 14.5z"/>
      <path d="M12 2C8.5 8 8 10 8 14a4 4 0 0 0 8 0c0-4-.5-6-4-12z"/>
    </svg>
  ),
};

// ─────────────────────────────────────────────
// Module node
// ─────────────────────────────────────────────
const COLOR_MAP: Record<string, { disc: string; border: string; glow: string; text: string }> = {
  amber:  { disc: 'radial-gradient(circle at 30% 30%, var(--rust-dim), var(--bg-02))',  border: 'var(--amber-dim)', glow: 'var(--amber-glow)', text: 'var(--amber)' },
  teal:   { disc: 'radial-gradient(circle at 30% 30%, var(--amber-faint), var(--bg-01))', border: 'var(--teal-dim)',  glow: 'color-mix(in srgb, var(--amber-mid) 40%, transparent)', text: 'var(--teal)' },
  rust:   { disc: 'radial-gradient(circle at 30% 30%, var(--amber-faint), var(--bg-01))',   border: 'var(--rust-dim)',  glow: 'color-mix(in srgb, var(--rust) 40%, transparent)', text: 'var(--rust)' },
  orchid: { disc: 'radial-gradient(circle at 30% 30%, var(--amber-faint), var(--bg-01))', border: 'var(--orchid-dim)',glow: 'color-mix(in srgb, var(--amber-mid) 40%, transparent)', text: 'var(--orchid)' },
  '':     { disc: 'radial-gradient(circle at 30% 30%, var(--bg-04), var(--bg-01))',  border: 'var(--line-strong)', glow: 'transparent', text: 'var(--ink-02)' },
};

interface ModNodeProps {
  label:         string;
  sub:           string;
  color:         string;
  icon:          ReactNode;
  badge?:        string | number;
  top:           string;
  left:          string;
  size?:         number;
  onClick:       () => void;
  onHoverStart?: () => void;
  onHoverEnd?:   () => void;
  locked?:       boolean;
  lockText?:     string;
}

const ModNode = ({ label, sub, color, icon, badge, top, left, size = 56, onClick, onHoverStart, onHoverEnd, locked, lockText }: ModNodeProps) => {
  const c = COLOR_MAP[color] ?? COLOR_MAP[''];
  const isSmall = size < 50;

  return (
    <button
      onClick={locked ? undefined : onClick}
      title={locked ? lockText : undefined}
      style={{
        position: 'absolute', top, left,
        transform: 'translate(-50%, -50%)',
        appearance: 'none', background: 'none', border: 'none', cursor: locked ? 'not-allowed' : 'pointer',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        width: isSmall ? 70 : 88, padding: 0,
        transition: 'filter 140ms ease, transform 140ms ease',
        filter: locked ? 'grayscale(1) opacity(0.35)' : 'none',
      }}
      onMouseEnter={e => {
        if (locked) return;
        const el = e.currentTarget as HTMLElement;
        el.style.filter = 'brightness(1.18)';
        el.style.transform = `translate(-50%, -50%) scale(${isSmall ? 1.08 : 1.06})`;
        onHoverStart?.();
      }}
      onMouseLeave={e => {
        if (locked) return;
        const el = e.currentTarget as HTMLElement;
        el.style.filter = 'none';
        el.style.transform = 'translate(-50%, -50%) scale(1)';
        onHoverEnd?.();
      }}
    >
      <div style={{
        width: size, height: size,
        background: locked ? 'var(--bg-01)' : c.disc,
        border: `1px solid ${locked ? 'var(--line-strong)' : c.border}`,
        borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: locked ? 'var(--ink-05)' : c.text, position: 'relative',
        boxShadow: locked ? 'none' : `inset 0 1px 0 var(--line-strong), 0 0 ${color ? '16px' : '6px'} ${c.glow}, 0 2px 6px rgba(0,0,0,0.5)`,
      }}>
        <div style={{ position: 'absolute', inset: -5, borderRadius: '50%', border: '1px solid var(--line)', opacity: 0.6, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: -2, left: '50%', width: 4, height: 4, background: 'var(--rivet)', borderRadius: '50%', transform: 'translateX(-50%)' }} />
        {locked ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--rust)', opacity: 0.8 }}>
            <svg width={isSmall ? 14 : 18} height={isSmall ? 14 : 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
        ) : (
          icon
        )}
        {!locked && badge !== undefined && (
          <div style={{
            position: 'absolute', top: -2, right: 6,
            minWidth: 15, height: 15, padding: '0 3px',
            background: badge === '!' ? 'var(--amber)' : 'var(--rust)',
            color: badge === '!' ? 'var(--bg-01)' : 'var(--ink-00)',
            border: '1.5px solid var(--bg-deepwell)', borderRadius: 99,
            fontFamily: 'var(--font-mono)', fontSize: 8, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2,
          }}>
            {badge}
          </div>
        )}
      </div>
      <div style={{
        marginTop: isSmall ? 5 : 8,
        fontFamily: 'var(--font-mono)', fontSize: isSmall ? 8.5 : 9.5, fontWeight: 700,
        letterSpacing: '0.16em', textTransform: 'uppercase' as const,
        color: locked ? 'var(--ink-04)' : c.text, textAlign: 'center' as const, lineHeight: 1.2,
        textShadow: !locked && color ? `0 0 4px ${c.glow}` : 'none',
      }}>
        {label}
      </div>
      <div style={{
        marginTop: 2,
        fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.08em',
        color: locked ? 'var(--ink-05)' : 'var(--ink-05)', textAlign: 'center' as const,
      }}>
        {locked ? 'ЗАБЛОКИРОВАНО' : sub}
      </div>
    </button>
  );
};

// ─────────────────────────────────────────────
// Left panel
// ─────────────────────────────────────────────
const DashboardLeft = () => {
  const directive         = useDirective();
  const streak            = useGameStore(s => s.streak);
  const lastClaimTimestamp = useGameStore(s => s.lastClaimTimestamp);
  const juniorLevel       = useGameStore(s => s.juniorLevel);
  const raidTickets       = useGameStore(s => s.raidTickets);
  const level             = useGameStore(s => s.level);
  const setView           = useGameStore(s => s.actions.setCurrentView);
  const claimIdleGold     = useGameStore(s => s.actions.claimIdleGold);
  const event             = getCurrentEvent();
  const daysLeft          = getDaysUntilNextEvent();

  const hoursPassed       = Math.min(12, (Date.now() - lastClaimTimestamp) / 3_600_000);
  const idleAccumulated   = Math.floor(hoursPassed * juniorLevel * 0.5);
  const bufferPct         = (hoursPassed / 12) * 100;

  return (
    <div className="scroll">

      {/* Operator Level Badge */}
      <div style={{ marginBottom: 8 }}>
        <LevelBadge level={level} />
      </div>

      {/* Career Grade Progress */}
      <div style={{ marginBottom: 16 }}>
        <GradeProgressCard />
      </div>

      {/* Proven topic mastery */}
      <div style={{ marginBottom: 16 }}>
        <TopicMasteryCard />
      </div>

      {/* Directive */}
      <div className="rail-card" style={{ borderLeft: '3px solid var(--amber)' }}>
        <div className="rt">
          <span style={{ color: 'var(--amber)' }}>▸ Директива · сегодня</span>
          <span className="grow" />
          <span className="pill amber">П 1</span>
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, color: 'var(--ink-00)', lineHeight: 1.45, marginBottom: 10 }}>
          {directive.text}
        </div>
        <button className="btn btn-amber btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setView(directive.view)}>
          запустить ›
        </button>
      </div>

      {/* Streak */}
      <div className="rail-card">
        <div className="rt">
          <span>СЕРИЯ · ЕЖЕДНЕВНЫЙ ВХОД</span>
          <span className="grow" />
          <span className="pill">Д {streak}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 46, height: 46, borderRadius: '50%', flexShrink: 0,
            background: 'radial-gradient(circle at 50% 65%, color-mix(in srgb, var(--amber-mid) 40%, transparent), transparent 70%), var(--bg-01)',
            border: '1px solid var(--rust-dim)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--amber)',
          }}>
            <Icons.Flame />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 22, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.02em', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
              {streak}
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', fontWeight: 400, marginLeft: 4, letterSpacing: '0.1em' }}>дней</span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', textTransform: 'uppercase' as const, marginTop: 4 }}>
              {streak > 0 ? 'продолжай в том же духе!' : 'начни сегодня!'}
            </div>
          </div>
        </div>
      </div>

      {/* Idle income */}
      <div className="rail-card">
        <div className="rt">
          <span>ПАССИВНЫЙ ДОХОД</span>
          <span className="grow" />
          <span className="pill">{hoursPassed.toFixed(1)}h</span>
        </div>
        <div className="kv-grid" style={{ marginBottom: 8 }}>
          <span className="k">Накоплено</span>
          <span className="v amber">+{idleAccumulated} ◈</span>
          <span className="k">Стажёров</span>
          <span className="v">{juniorLevel} ур.</span>
          <span className="k">Рейд-билеты</span>
          <span className="v">{raidTickets} тик.</span>
        </div>
        <div className="track teal" style={{ marginTop: 4 }}>
          <div className="fill" style={{ width: `${bufferPct}%` }} />
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', marginTop: 4, letterSpacing: '0.08em' }}>
          буфер {hoursPassed.toFixed(1)} / 12 ч
        </div>
        {idleAccumulated > 0 && (
          <button
            className="btn btn-teal btn-sm"
            style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
            onClick={() => claimIdleGold()}
          >
            Собрать +{idleAccumulated} ◈
          </button>
        )}
      </div>

      {/* Weekly event */}
      <div className="rail-card" style={{
        paddingLeft: 22, position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(180deg, var(--bg-01) 0%, var(--bg-02) 100%)',
        border: '1px solid var(--rust-dim)',
      }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 8, backgroundImage: 'repeating-linear-gradient(-45deg, var(--hazard) 0 4px, var(--bg-01) 4px 8px)', opacity: 0.6 }} />
        <div className="rt">
          <span style={{ color: 'var(--hazard)' }}>СОБЫТИЕ · НЕДЕЛИ</span><span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)', marginLeft: 8, letterSpacing: '0.1em' }}>автосмена каждый пн</span>
          <span className="grow" />
          <span className="pill" style={{ color: 'var(--hazard)', borderColor: 'var(--rust-dim)', background: 'var(--hazard-bed)' }}>LIVE</span>
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--hazard)', letterSpacing: '0.04em', marginBottom: 4, textShadow: '0 0 6px color-mix(in srgb, var(--amber) 40%, transparent)' }}>
          {event.name}
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-03)', marginBottom: 6, lineHeight: 1.4 }}>{event.effect}</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.12em', color: 'var(--ink-04)', textTransform: 'uppercase' as const, display: 'flex', alignItems: 'center', gap: 6 }}>
          КОНЕЦ ЧЕРЕЗ <span style={{ color: 'var(--hazard)', fontWeight: 600 }}>{daysLeft} д</span> · x{event.cryptoMultiplier.toFixed(1)} ₿
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Constellation (center)
// ─────────────────────────────────────────────
const Constellation = () => {
  const setView      = useGameStore(s => s.actions.setCurrentView);
  const techDebt     = useGameStore(selectTechDebt);
  const archiveLogs  = useGameStore(s => s.archiveLogs);
  const onboardingStep = useGameStore(s => s.onboardingStep);
  const level        = useGameStore(s => s.level);
  const exp          = useGameStore(s => s.exp);
  const totalExp     = (level - 1) * 100 + exp;
  const now          = new Date();
  const overdueCount = archiveLogs.filter(
    (e: ArchiveEntry) => e.nextReviewDate && new Date(e.nextReviewDate) <= now,
  ).length;

  const [hoveredView, setHoveredView] = useState<string | null>(null);

  const primaryNodes: (Omit<ModNodeProps, 'onClick'> & { view: ViewType })[] = [
    { view: 'arena',          label: 'Arena',     sub: 'live · адаптивно', color: 'amber',  icon: <Icons.Arena />,    badge: '!', top: '21%', left: '50%' },
    { view: 'studio',         label: 'Sim Lab',   sub: '5 режимов',     color: '',       icon: <Icons.Studio />,              top: '28%', left: '68%' },
    { view: 'career',         label: 'Career',    sub: '4 трека',        color: '',       icon: <Icons.Career />,              top: '48%', left: '80%' },
    { view: 'mainframe',      label: 'Mainframe', sub: 'телеметрия',       color: '',       icon: <Icons.Mainframe />,           top: '72%', left: '78%' },
    { view: 'factions',       label: 'Factions',  sub: 'сезон 03',       color: 'amber',  icon: <Icons.Factions />,            top: '83%', left: '62%' },
    { view: 'mentor',         label: 'Mentor',    sub: 'обучение',        color: 'teal',   icon: <Icons.Mentor />,              top: '83%', left: '38%' },
    { view: 'archive',        label: 'Archive',   sub: 'долг · SRS',      color: 'rust',   icon: <Icons.Archive />, badge: overdueCount > 0 ? overdueCount : undefined, top: '72%', left: '22%' },
    { view: 'learning-paths', label: 'Paths',     sub: 'трекер дней',     color: 'teal',   icon: <Icons.Paths />,               top: '48%', left: '20%' },
    { view: 'matrix',         label: 'Matrix',    sub: '19 навыков',       color: 'orchid', icon: <Icons.Matrix />,              top: '28%', left: '32%' },
  ];

  // Secondary small nodes — Tavern, Review, Training
  const secondaryNodes: (Omit<ModNodeProps, 'onClick'> & { view: ViewType })[] = [
    { view: 'review',   label: 'Review',   sub: `к повтору: ${overdueCount}`, color: 'orchid', icon: <Icons.Review />,   size: 40, top: '10%', left: '34%' },
    { view: 'training', label: 'Training', sub: 'квиз · быстро',         color: '',       icon: <Icons.Training />, size: 40, top: '10%', left: '66%' },
    { view: 'tavern',   label: 'Tavern',   sub: 'магазин · предметы',        color: 'amber',  icon: <Icons.Tavern />,   size: 40, top: '94%', left: '50%' },
  ];

  return (
    <div
      className="corner-ticks"
      style={{
        flex: 1, position: 'relative', overflow: 'hidden', minHeight: 0,
        background: [
          'radial-gradient(55% 50% at 50% 50%, var(--cx-bg-1) 0%, var(--cx-bg-2) 35%, var(--cx-bg-3) 65%)',
          'radial-gradient(30% 25% at 75% 15%, var(--cx-bg-glare-1), transparent)',
          'radial-gradient(25% 20% at 20% 80%, var(--cx-bg-glare-2), transparent)',
        ].join(', '),
      }}
    >
      {/* Scanlines */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 2px, var(--cx-grid-scan) 2px 3px)' }} />
      {/* Grid */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.35, backgroundImage: 'linear-gradient(0deg, transparent 0 39px, var(--cx-grid-line) 39px 40px), linear-gradient(90deg, transparent 0 39px, var(--cx-grid-line) 39px 40px)' }} />

      {/* SVG — preserveAspectRatio="none" ensures spokes align with node positions */}
      <style>{`
        @keyframes starTwinkle1 { 0%, 100% { opacity: 0.2; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.2); } }
        @keyframes starTwinkle2 { 0%, 100% { opacity: 0.9; } 50% { opacity: 0.1; } }
        @keyframes spaceDrift { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-5px) scale(1.02); } }
        @keyframes slowSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes nebulaBreath { 0%, 100% { opacity: 0.75; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); } }
        @keyframes coreGlow { 0%, 100% { opacity: 0.78; } 50% { opacity: 1; } }
        @keyframes dashFlow { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }
        @keyframes nodeBlip { 0%, 78%, 100% { opacity: 0.45; } 83% { opacity: 1; } }
        @keyframes nodeBlip2 { 0%, 65%, 100% { opacity: 0.38; } 70% { opacity: 0.85; } }
        @keyframes solarRing { 0% { opacity: 0.55; transform: scale(1); } 100% { opacity: 0; transform: scale(2.4); } }
      `}</style>
      <svg
        viewBox="0 0 1000 720"
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 2 }}
      >
        <defs>
          <radialGradient id="dash-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   style={{ stopColor: 'var(--cx-halo-inner)' }} stopOpacity="0.22"/>
            <stop offset="60%"  style={{ stopColor: 'var(--cx-halo-outer)' }} stopOpacity="0.04"/>
            <stop offset="100%" style={{ stopColor: 'var(--cx-halo-outer)' }} stopOpacity="0"/>
          </radialGradient>
          <pattern id="hatch-rust" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" style={{ stroke: 'var(--cx-hatch-rust)' }} strokeWidth="0.5" opacity="0.45"/>
          </pattern>
          {/* Nebula clouds — teal upper-left, violet lower-right */}
          <radialGradient id="nebula-cold" cx="200" cy="130" r="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" style={{ stopColor: 'var(--cx-nebula-cold)' }} stopOpacity="0.11"/>
            <stop offset="100%" style={{ stopColor: 'var(--cx-nebula-cold)' }} stopOpacity="0"/>
          </radialGradient>
          <radialGradient id="nebula-warm" cx="780" cy="580" r="260" gradientUnits="userSpaceOnUse">
            <stop offset="0%" style={{ stopColor: 'var(--cx-nebula-warm)' }} stopOpacity="0.09"/>
            <stop offset="100%" style={{ stopColor: 'var(--cx-nebula-warm)' }} stopOpacity="0"/>
          </radialGradient>
          <radialGradient id="nebula-amber" cx="500" cy="360" r="220" gradientUnits="userSpaceOnUse">
            <stop offset="0%" style={{ stopColor: 'var(--cx-nebula-amber)' }} stopOpacity="0.06"/>
            <stop offset="100%" style={{ stopColor: 'var(--cx-nebula-amber)' }} stopOpacity="0"/>
          </radialGradient>
        </defs>

        {/* Static nebula layers — rendered outside animated g to avoid drift */}
        <rect x="0" y="0" width="1000" height="720" fill="url(#nebula-cold)" style={{ animation: 'nebulaBreath 50s ease-in-out infinite' }}/>
        <rect x="0" y="0" width="1000" height="720" fill="url(#nebula-warm)" style={{ animation: 'nebulaBreath 65s ease-in-out infinite alternate' }}/>
        <rect x="0" y="0" width="1000" height="720" fill="url(#nebula-amber)" style={{ animation: 'nebulaBreath 40s ease-in-out infinite alternate-reverse' }}/>

        {/* Floating background mesh/rings */}
        <g style={{ animation: 'spaceDrift 120s ease-in-out infinite', transformOrigin: 'center' }}>
          <circle cx="500" cy="360" r="340" fill="url(#dash-halo)"/>

          {/* Concentric rings */}
          <g style={{ stroke: 'var(--cx-mesh-ring)' }} strokeWidth="0.6" fill="none" strokeDasharray="2 6">
            <circle cx="500" cy="360" r="140"/>
            <circle cx="500" cy="360" r="240"/>
            <circle cx="500" cy="360" r="320"/>
          </g>

          {/* Meridians */}
          <g style={{ stroke: 'var(--cx-mesh-meridian)' }} strokeWidth="0.5" opacity="0.55">
            <line x1="500" y1="40"  x2="500" y2="680"/>
            <line x1="160" y1="360" x2="840" y2="360"/>
          </g>

          {/* Primary spokes — core (500,360) to each node (matching % positions × 1000,720) */}
          <g fill="none" opacity="0.6">
            {/* Arena  50%×1000=500, 21%×720=151 */}
            <line x1="500" y1="360" x2="500" y2="151" style={{ stroke: isFeatureUnlocked('arena', onboardingStep, totalExp) ? 'var(--cx-spoke-hl)' : 'var(--line)' }} strokeWidth={isFeatureUnlocked('arena', onboardingStep, totalExp) ? 1.5 : 1} strokeDasharray="3 5" className={isFeatureUnlocked('arena', onboardingStep, totalExp) && hoveredView === 'arena' ? 'flow' : 'flow-slow'} opacity={isFeatureUnlocked('arena', onboardingStep, totalExp) ? 1 : 0.22} />
            {/* Studio 68%×1000=680, 28%×720=202 */}
            <line x1="500" y1="360" x2="680" y2="202" style={{ stroke: isFeatureUnlocked('studio', onboardingStep, totalExp) ? 'var(--cx-spoke-main)' : 'var(--line)' }} strokeWidth={isFeatureUnlocked('studio', onboardingStep, totalExp) ? 1.1 : 1} strokeDasharray="2 5" className={isFeatureUnlocked('studio', onboardingStep, totalExp) && hoveredView === 'studio' ? 'flow' : 'flow-slow'} opacity={isFeatureUnlocked('studio', onboardingStep, totalExp) ? 1 : 0.22} />
            {/* Career 80%×1000=800, 48%×720=346 */}
            <line x1="500" y1="360" x2="800" y2="346" style={{ stroke: isFeatureUnlocked('career', onboardingStep, totalExp) ? 'var(--cx-spoke-main)' : 'var(--line)' }} strokeWidth={isFeatureUnlocked('career', onboardingStep, totalExp) ? 1.1 : 1} strokeDasharray="2 5" className={isFeatureUnlocked('career', onboardingStep, totalExp) && hoveredView === 'career' ? 'flow' : 'flow-slow'} opacity={isFeatureUnlocked('career', onboardingStep, totalExp) ? 1 : 0.22} />
            {/* Mainframe 78%×1000=780, 72%×720=518 */}
            <line x1="500" y1="360" x2="780" y2="518" style={{ stroke: isFeatureUnlocked('mainframe', onboardingStep, totalExp) ? 'var(--cx-spoke-main)' : 'var(--line)' }} strokeWidth={isFeatureUnlocked('mainframe', onboardingStep, totalExp) ? 1.1 : 1} strokeDasharray="2 5" className={isFeatureUnlocked('mainframe', onboardingStep, totalExp) && hoveredView === 'mainframe' ? 'flow' : 'flow-slow'} opacity={isFeatureUnlocked('mainframe', onboardingStep, totalExp) ? 1 : 0.22} />
            {/* Factions 62%×1000=620, 83%×720=598 */}
            <line x1="500" y1="360" x2="620" y2="598" style={{ stroke: isFeatureUnlocked('factions', onboardingStep, totalExp) ? 'var(--cx-spoke-main)' : 'var(--line)' }} strokeWidth={isFeatureUnlocked('factions', onboardingStep, totalExp) ? 1.1 : 1} strokeDasharray="2 5" className={isFeatureUnlocked('factions', onboardingStep, totalExp) && hoveredView === 'factions' ? 'flow' : 'flow-slow'} opacity={isFeatureUnlocked('factions', onboardingStep, totalExp) ? 1 : 0.22} />
            {/* Mentor 38%×1000=380, 83%×720=598 */}
            <line x1="500" y1="360" x2="380" y2="598" style={{ stroke: isFeatureUnlocked('mentor', onboardingStep, totalExp) ? 'var(--cx-spoke-main)' : 'var(--line)' }} strokeWidth={isFeatureUnlocked('mentor', onboardingStep, totalExp) ? 1.1 : 1} strokeDasharray="2 5" className={isFeatureUnlocked('mentor', onboardingStep, totalExp) && hoveredView === 'mentor' ? 'flow' : 'flow-slow'} opacity={isFeatureUnlocked('mentor', onboardingStep, totalExp) ? 1 : 0.22} />
            {/* Archive 22%×1000=220, 72%×720=518 */}
            <line x1="500" y1="360" x2="220" y2="518" style={{ stroke: isFeatureUnlocked('archive', onboardingStep, totalExp) ? 'var(--cx-spoke-main)' : 'var(--line)' }} strokeWidth={isFeatureUnlocked('archive', onboardingStep, totalExp) ? 1.1 : 1} strokeDasharray="2 5" className={isFeatureUnlocked('archive', onboardingStep, totalExp) && hoveredView === 'archive' ? 'flow' : 'flow-slow'} opacity={isFeatureUnlocked('archive', onboardingStep, totalExp) ? 1 : 0.22} />
            {/* Paths 20%×1000=200, 48%×720=346 */}
            <line x1="500" y1="360" x2="200" y2="346" style={{ stroke: isFeatureUnlocked('learning-paths', onboardingStep, totalExp) ? 'var(--cx-spoke-main)' : 'var(--line)' }} strokeWidth={isFeatureUnlocked('learning-paths', onboardingStep, totalExp) ? 1.1 : 1} strokeDasharray="2 5" className={isFeatureUnlocked('learning-paths', onboardingStep, totalExp) && hoveredView === 'learning-paths' ? 'flow' : 'flow-slow'} opacity={isFeatureUnlocked('learning-paths', onboardingStep, totalExp) ? 1 : 0.22} />
            {/* Matrix 32%×1000=320, 28%×720=202 */}
            <line x1="500" y1="360" x2="320" y2="202" style={{ stroke: isFeatureUnlocked('matrix', onboardingStep, totalExp) ? 'var(--cx-spoke-main)' : 'var(--line)' }} strokeWidth={isFeatureUnlocked('matrix', onboardingStep, totalExp) ? 1.1 : 1} strokeDasharray="2 5" className={isFeatureUnlocked('matrix', onboardingStep, totalExp) && hoveredView === 'matrix' ? 'flow' : 'flow-slow'} opacity={isFeatureUnlocked('matrix', onboardingStep, totalExp) ? 1 : 0.22} />
          </g>

          {/* Secondary spokes (faint, to small nodes) */}
          <g fill="none" opacity="0.3" strokeDasharray="1 6">
            {/* Review 34%×1000=340, 10%×720=72 */}
            <line x1="500" y1="360" x2="340" y2="72" style={{ stroke: isFeatureUnlocked('review', onboardingStep, totalExp) ? 'var(--cx-spoke-sec-1)' : 'var(--line)' }} strokeWidth="0.8" opacity={isFeatureUnlocked('review', onboardingStep, totalExp) ? 1 : 0.2} />
            {/* Training 66%×1000=660, 10%×720=72 */}
            <line x1="500" y1="360" x2="660" y2="72" style={{ stroke: isFeatureUnlocked('training', onboardingStep, totalExp) ? 'var(--cx-spoke-sec-2)' : 'var(--line)' }} strokeWidth="0.8" opacity={isFeatureUnlocked('training', onboardingStep, totalExp) ? 1 : 0.2} />
            {/* Tavern 50%×1000=500, 94%×720=677 */}
            <line x1="500" y1="360" x2="500" y2="677" style={{ stroke: isFeatureUnlocked('tavern', onboardingStep, totalExp) ? 'var(--cx-spoke-sec-3)' : 'var(--line)' }} strokeWidth="0.8" opacity={isFeatureUnlocked('tavern', onboardingStep, totalExp) ? 1 : 0.2} />
          </g>

          {/* Outer mesh */}
          <g style={{ stroke: 'var(--cx-mesh-ring)' }} strokeWidth="0.6" fill="none" opacity="0.6">
            <path d="M 320 202 Q 250 280 200 346"/>
            <path d="M 200 346 Q 200 440 220 518"/>
            <path d="M 220 518 Q 290 570 380 598"/>
            <path d="M 380 598 Q 500 640 620 598"/>
            <path d="M 620 598 Q 700 560 780 518"/>
            <path d="M 780 518 Q 820 430 800 346"/>
            <path d="M 800 346 Q 740 280 680 202"/>
            <path d="M 680 202 Q 590 170 500 151"/>
            <path d="M 500 151 Q 410 175 320 202"/>
          </g>

          {/* Weak zone (tech debt) */}
          {techDebt > 5 && (
            <>
              <path d="M 500 360 L 120 510 A 320 320 0 0 1 160 200 Z" fill="url(#hatch-rust)" opacity={Math.min(0.65, techDebt / TECH_DEBT_THRESHOLD)}/>
              <text x="195" y="450" style={{ fill: 'var(--cx-debt-text)' }} fontFamily="JetBrains Mono" fontSize="9" letterSpacing="2" opacity="0.6">
                ДОЛГ {techDebt}/{TECH_DEBT_THRESHOLD}
              </text>
            </>
          )}

          {/* Distant micro-stars — layer 1 (brighter) */}
          <g  style={{ animation: 'starTwinkle1 80s ease-in-out infinite', transformOrigin: 'center' , fill: 'var(--cx-star-1)' }}>
            <circle cx="80"  cy="80"  r="1"/>
            <circle cx="160" cy="120" r="0.8"/>
            <circle cx="120" cy="240" r="1"/>
            <circle cx="60"  cy="380" r="0.7"/>
            <circle cx="90"  cy="610" r="1"/>
            <circle cx="180" cy="660" r="0.7"/>
            <circle cx="900" cy="100" r="1"/>
            <circle cx="930" cy="220" r="0.8"/>
            <circle cx="950" cy="430" r="0.7"/>
            <circle cx="890" cy="600" r="1"/>
            <circle cx="820" cy="660" r="0.7"/>
            <circle cx="500" cy="50"  r="1"/>
            <circle cx="500" cy="690" r="0.8"/>
          </g>
          {/* Layer 2 (dimmer, denser) */}
          <g  style={{ animation: 'starTwinkle2 110s ease-in-out infinite alternate-reverse', transformOrigin: 'center' , fill: 'var(--cx-star-2)' }}>
            <circle cx="40"  cy="150" r="0.8"/>
            <circle cx="200" cy="50"  r="0.7"/>
            <circle cx="140" cy="500" r="1"/>
            <circle cx="30"  cy="600" r="0.7"/>
            <circle cx="250" cy="690" r="0.8"/>
            <circle cx="750" cy="50"  r="1"/>
            <circle cx="970" cy="320" r="0.7"/>
            <circle cx="980" cy="560" r="0.8"/>
            <circle cx="850" cy="700" r="0.7"/>
            <circle cx="650" cy="700" r="0.8"/>
            <circle cx="350" cy="700" r="0.7"/>
            <circle cx="200" cy="180" r="0.6"/>
            <circle cx="800" cy="180" r="0.6"/>
            <circle cx="70"  cy="260" r="0.6"/>
            <circle cx="960" cy="140" r="0.6"/>
          </g>
          {/* Twinkle stars (brightest, single pixels) */}
          <g  style={{ animation: 'starTwinkle1 55s ease-in-out infinite alternate', transformOrigin: 'center' , fill: 'var(--cx-star-3)' }}>
            <circle cx="108" cy="44"  r="1.2"/>
            <circle cx="870" cy="62"  r="1.1"/>
            <circle cx="52"  cy="460" r="1.2"/>
            <circle cx="955" cy="510" r="1.1"/>
            <circle cx="300" cy="30"  r="1"/>
            <circle cx="700" cy="710" r="1"/>
          </g>
          {/* Deep field — ultra-faint distant stars, very slow */}
          <g  style={{ animation: 'starTwinkle2 150s ease-in-out infinite', transformOrigin: 'center' , fill: 'var(--cx-star-4)' }}>
            <circle cx="55"  cy="200" r="0.5"/>
            <circle cx="130" cy="330" r="0.4"/>
            <circle cx="195" cy="425" r="0.5"/>
            <circle cx="75"  cy="545" r="0.4"/>
            <circle cx="310" cy="58"  r="0.5"/>
            <circle cx="448" cy="32"  r="0.4"/>
            <circle cx="600" cy="22"  r="0.5"/>
            <circle cx="720" cy="88"  r="0.4"/>
            <circle cx="878" cy="148" r="0.5"/>
            <circle cx="942" cy="382" r="0.4"/>
            <circle cx="918" cy="482" r="0.5"/>
            <circle cx="828" cy="622" r="0.4"/>
            <circle cx="682" cy="692" r="0.5"/>
            <circle cx="418" cy="712" r="0.4"/>
            <circle cx="172" cy="598" r="0.5"/>
            <circle cx="42"  cy="702" r="0.4"/>
            <circle cx="258" cy="142" r="0.5"/>
            <circle cx="762" cy="678" r="0.4"/>
            <circle cx="578" cy="696" r="0.5"/>
            <circle cx="838" cy="282" r="0.4"/>
          </g>
        </g>

        {/* Coordinate labels */}
        <text x="14"  y="20"  style={{ fill: 'var(--cx-coord-text)' }} fontFamily="JetBrains Mono" fontSize="8" letterSpacing="1">000 / 000</text>
        <text x="986" y="20"  textAnchor="end" style={{ fill: 'var(--cx-coord-text)' }} fontFamily="JetBrains Mono" fontSize="8" letterSpacing="1">1000 / 000</text>
        <text x="14"  y="710" style={{ fill: 'var(--cx-coord-text)' }} fontFamily="JetBrains Mono" fontSize="8" letterSpacing="1">000 / 720</text>
        <text x="986" y="710" textAnchor="end" style={{ fill: 'var(--cx-coord-text)' }} fontFamily="JetBrains Mono" fontSize="8" letterSpacing="1">1000 / 720</text>
      </svg>

      {/* HTML overlay */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>

        {/* Frame annotations */}
        {[
          { style: { top: 14, left: 22 },   text: '↑ N · ОСНОВНЫЕ МОДУЛИ',    color: 'var(--ink-05)' },
          { style: { top: 14, right: 22 },   text: `ОЧЕРЕДЬ SRS · ${overdueCount} к повтору →`, color: overdueCount > 0 ? 'var(--rust)' : 'var(--ink-05)' },
          { style: { bottom: 14, left: 22 }, text: '↗ ПАССИВНЫЙ ДОХОД',    color: 'var(--teal)' },
          { style: { bottom: 14, right: 22 },text: `[ДОЛГ] · ${techDebt}/${TECH_DEBT_THRESHOLD}`, color: techDebt > 15 ? 'var(--rust)' : 'var(--ink-05)' },
        ].map((ann, i) => (
          <div key={i} style={{ position: 'absolute', ...ann.style, fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: ann.color }}>
            {ann.text}
          </div>
        ))}

        {/* Brain center — Cosmic Core */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 240, height: 240, pointerEvents: 'none' }}>
          {/* Static lines from center to each synapse node */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 240 240">
            <g style={{ stroke: 'var(--cx-core-line-1)' }} strokeWidth="0.7" opacity="0.42">
              <line x1="120" y1="120" x2="120" y2="10"/>
              <line x1="120" y1="120" x2="215" y2="65"/>
              <line x1="120" y1="120" x2="215" y2="175"/>
              <line x1="120" y1="120" x2="120" y2="230"/>
              <line x1="120" y1="120" x2="25"  y2="175"/>
              <line x1="120" y1="120" x2="25"  y2="65"/>
            </g>
            <g style={{ stroke: 'var(--cx-core-line-2)' }} strokeWidth="0.6" opacity="0.32">
              <line x1="120" y1="120" x2="165" y2="42"/>
              <line x1="120" y1="120" x2="210" y2="120"/>
              <line x1="120" y1="120" x2="165" y2="198"/>
              <line x1="120" y1="120" x2="75"  y2="198"/>
              <line x1="120" y1="120" x2="30"  y2="120"/>
              <line x1="120" y1="120" x2="75"  y2="42"/>
            </g>
          </svg>
          {/* Sphere — gradient fades to transparent so no hard edge */}
          <div style={{ position: 'absolute', inset: 60, background: 'radial-gradient(circle at 45% 45%, var(--cx-sphere-1) 0%, var(--cx-sphere-2) 45%, var(--cx-sphere-3) 75%, transparent 100%)', borderRadius: '50%', boxShadow: 'inset 0 0 60px var(--cx-sphere-sh-1), 0 0 55px var(--cx-sphere-sh-2)', animation: 'slowSpin 100s linear infinite' }}>
            <div style={{ position: 'absolute', inset: -15, border: '1px dashed var(--cx-sphere-dash)', borderRadius: '50%', animation: 'slowSpin 60s linear infinite reverse' }} />
            <div style={{ position: 'absolute', inset: '20%', background: 'radial-gradient(circle, var(--cx-sphere-in) 0%, transparent 80%)', opacity: 0.65, animation: 'pulse-bright 8s ease-in-out infinite' }} />
            <div style={{ position: 'absolute', top: '10%', left: '20%', width: 8, height: 8, borderRadius: '50%', background: 'var(--cx-sphere-pip)', boxShadow: '0 0 10px var(--cx-sphere-pip)' }} />
          </div>
          {/* Synapse dots — amber ring, r≈110px from center */}
          {([[120,10],[215,65],[215,175],[120,230],[25,175],[25,65]] as [number,number][]).map(([l,t],i) => (
            <div key={`sa${i}`} style={{ position: 'absolute', top: t, left: l, width: 7, height: 7, borderRadius: '50%', background: 'var(--cx-synapse-1)', transform: 'translate(-50%,-50%)', boxShadow: '0 0 9px var(--cx-synapse-1-sh)', animation: `nodeBlip ${14 + i * 1.8}s ease-in-out ${i * 1.2}s infinite` }}/>
          ))}
          {/* Synapse dots — teal ring, r≈90px from center, offset 30° */}
          {([[165,42],[210,120],[165,198],[75,198],[30,120],[75,42]] as [number,number][]).map(([l,t],i) => (
            <div key={`st${i}`} style={{ position: 'absolute', top: t, left: l, width: 6, height: 6, borderRadius: '50%', background: 'var(--cx-synapse-2)', transform: 'translate(-50%,-50%)', boxShadow: '0 0 8px var(--cx-synapse-2-sh)', animation: `nodeBlip2 ${18 + i * 2}s ease-in-out ${i * 1.4 + 2.5}s infinite` }}/>
          ))}
        </div>

        {/* Primary nodes */}
        {primaryNodes.map(node => {
          const unlocked = isFeatureUnlocked(node.view, onboardingStep, totalExp);
          const reqText = getUnlockRequirementText(node.view);
          return (
            <ModNode
              key={node.view}
              {...node}
              locked={!unlocked}
              lockText={reqText}
              onClick={() => setView(node.view)}
              onHoverStart={() => setHoveredView(node.view)}
              onHoverEnd={() => setHoveredView(null)}
            />
          );
        })}

        {/* Secondary nodes */}
        {secondaryNodes.map(node => {
          const unlocked = isFeatureUnlocked(node.view, onboardingStep, totalExp);
          const reqText = getUnlockRequirementText(node.view);
          if (node.view === 'review' && overdueCount === 0 && unlocked) return null;
          return (
            <ModNode
              key={node.view}
              {...node}
              locked={!unlocked}
              lockText={reqText}
              onClick={() => setView(node.view)}
              onHoverStart={() => setHoveredView(node.view)}
              onHoverEnd={() => setHoveredView(null)}
            />
          );
        })}

      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Center panel
// ─────────────────────────────────────────────
const DashboardCenter = () => {
  const directive = useDirective();
  const setView   = useGameStore(s => s.actions.setCurrentView);

  return (
    <>
      <div className="panel-head">
        <span className="label">Vault · Созвездие</span>
        <span className="sub">· все модули · клик для входа</span>
        <span className="grow" />
        <span className="pill-tag amber">Oracle · Groq</span>
        <span className="pill-tag teal">12 модулей</span>
      </div>

      <RankRoadmap onNavigate={setView} />

      <Constellation />

      {/* Directive strip */}
      <div style={{ padding: '14px 22px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 20, alignItems: 'center', background: 'var(--bg-01)', borderTop: '1px solid var(--bg-00)', boxShadow: 'inset 0 1px 0 var(--line-soft)', flexShrink: 0 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--amber)', boxShadow: '0 0 6px var(--amber-glow)', animation: 'pulse-soft 1.6s ease-in-out infinite' }} />
            Директива · Приоритет 1
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink-00)', fontWeight: 500, lineHeight: 1.35 }}>
            {directive.text}{' '}
            <span style={{ color: 'var(--ink-04)', fontWeight: 400 }}>· награда {directive.reward}</span>
          </div>
        </div>
        <button className="cta-jumbo" onClick={() => setView(directive.view)}>
          Запустить сессию <span className="arrow">›</span>
        </button>
      </div>
    </>
  );
};

// ─────────────────────────────────────────────
// Right panel — real telemetry data
// ─────────────────────────────────────────────
const DashboardRight = () => {
  const skills               = useGameStore(s => s.skills);
  const activeOffer          = useGameStore(s => s.activeOffer);
  const raidTickets          = useGameStore(s => s.raidTickets);
  const inventory            = useGameStore(s => s.inventory);
  const activeLearningPathId = useGameStore(s => s.activeLearningPathId);
  const learningPathProgress = useGameStore(s => s.learningPathProgress);
  const currentFocus         = useGameStore(selectCurrentFocus);
  const techDebt             = useGameStore(selectTechDebt);

  const readiness  = computeReadiness(skills);
  const weaknesses = getTopWeaknesses(readiness, 3);
  const n          = readiness.length;

  const activePath = activeLearningPathId
    ? LEARNING_PATHS.find(p => p.id === activeLearningPathId)
    : null;
  const pathProgress = activeLearningPathId
    ? (learningPathProgress[activeLearningPathId] ?? 0)
    : 0;

  // Radar polygon
  const cx = 50, cy = 55, r = 40;
  const angleStep = n > 0 ? (2 * Math.PI) / n : 0;
  const toXY = (i: number, val: number) => {
    const a = i * angleStep - Math.PI / 2;
    return [cx + val * r * Math.cos(a), cy + val * r * Math.sin(a)];
  };
  const dataPath = readiness.map(({ readiness: v }, i) => {
    const [x, y] = toXY(i, v);
    return `${x},${y}`;
  }).join(' ');
  const worstIdx = weaknesses.length > 0
    ? readiness.findIndex(p => p.category === weaknesses[0].category)
    : -1;
  const [wx, wy] = worstIdx >= 0 ? toXY(worstIdx, weaknesses[0].readiness) : [0, 0];

  return (
    <div className="scroll">

      {/* Weakness Radar */}
      <div className="rail-card">
        <div className="rt">
          <span>РАДАР СЛАБЫХ МЕСТ</span>
          <span className="grow" />
          <span className="pill amber">live</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '90px 1fr', gap: 12, alignItems: 'center', marginTop: 2 }}>
          <svg viewBox="0 0 100 100" style={{ width: 90, height: 90, display: 'block' }}>
            <g style={{ stroke: 'var(--bg-03)' }} fill="none" strokeWidth="0.6">
              {n > 0 && [0.33, 0.67, 1].map(f => (
                <polygon key={f} points={Array.from({ length: n }, (_, i) => {
                  const a = i * angleStep - Math.PI / 2;
                  return `${cx + r * f * Math.cos(a)},${cy + r * f * Math.sin(a)}`;
                }).join(' ')} />
              ))}
              {Array.from({ length: n }, (_, i) => {
                const a = i * angleStep - Math.PI / 2;
                return <line key={i} x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)} style={{ stroke: 'var(--bg-04)' }} strokeWidth="0.5" />;
              })}
            </g>
            {n > 0 && <polygon points={dataPath} fill="color-mix(in srgb, var(--amber) 25%, transparent)" style={{ stroke: 'var(--amber)' }} strokeWidth="1"/>}
            {worstIdx >= 0 && <circle cx={wx} cy={wy} r="2.5"  style={{ stroke: 'var(--bg-01)' , fill: 'var(--rust)' }} strokeWidth="0.6"/>}
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontFamily: 'var(--font-mono)', fontSize: 9.5 }}>
            {readiness.slice(0, 5).map(p => (
              <div key={p.category} style={{ display: 'grid', gridTemplateColumns: '8px 1fr auto', gap: 6, alignItems: 'center' }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: weaknesses.some(w => w.category === p.category) ? 'var(--rust)' : 'var(--amber)' }} />
                <span style={{ color: 'var(--ink-03)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{p.label}</span>
                <span style={{ color: 'var(--ink-01)', fontWeight: 700 }}>{Math.round(p.readiness * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active offer */}
      {activeOffer ? (
        <div className="rail-card" style={{ borderLeft: '3px solid var(--amber)' }}>
          <div className="rt">
            <span style={{ color: 'var(--amber)' }}>ОФФЕР · АКТИВЕН</span>
            <span className="grow" />
            <span className="pill amber">{activeOffer.companyName}</span>
          </div>
          <div className="kv-grid">
            <span className="k">Множ. XP</span>    <span className="v amber">×{activeOffer.multipliers.exp.toFixed(2)}</span>
            <span className="k">Множ. Gold</span>   <span className="v amber">×{activeOffer.multipliers.gold.toFixed(2)}</span>
            <span className="k">Долг /нед</span>    <span className="v rust">+{activeOffer.techDebtPenalty}</span>
          </div>
        </div>
      ) : (
        <div className="rail-card">
          <div className="rt"><span>ОФФЕР · НЕТ</span></div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-04)', lineHeight: 1.5 }}>
            Нет активного оффера. Зайди в <span style={{ color: 'var(--ink-02)' }}>Career</span> чтобы пройти собеседование.
          </div>
        </div>
      )}

      {/* Active learning path */}
      {activePath ? (
        <div className="rail-card">
          <div className="rt">
            <span>PATH · В ПРОЦЕССЕ</span>
            <span className="grow" />
            <span className="pill teal" style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}>
              ДЕНЬ {pathProgress}
            </span>
          </div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-00)', marginBottom: 4 }}>{activePath.title ?? activePath.id}</div>
          <div className="track teal" style={{ marginBottom: 4 }}>
            <div className="fill" style={{ width: `${Math.min(100, (pathProgress / ((activePath as { durationDays?: number }).durationDays ?? 90)) * 100)}%` }} />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)' }}>
            {pathProgress} / {(activePath as { durationDays?: number }).durationDays ?? 90} дней
          </div>
        </div>
      ) : null}

      {/* Inventory + Raid tickets */}
      <div className="rail-card">
        <div className="rt"><span>АКТИВЫ</span></div>
        <div className="kv-grid">
          <span className="k">Рейд-билеты</span> <span className="v">{raidTickets} тик.</span>
          <span className="k">Артефакты</span>    <span className="v">{inventory.length} шт.</span>
          <span className="k">Фокус</span>        <span className={`v${currentFocus < 5 ? ' rust' : ' amber'}`}>{currentFocus}/{MAX_FOCUS_CAPACITY} ep</span>
          <span className="k">Tech Debt</span>    <span className={`v${techDebt >= TECH_DEBT_THRESHOLD * 0.8 ? ' rust' : ''}`}>{techDebt}/{TECH_DEBT_THRESHOLD}</span>
        </div>
      </div>

      {/* Top weaknesses */}
      {weaknesses.length > 0 && (
        <div className="rail-card" style={{ borderLeft: '3px solid var(--rust)' }}>
          <div className="rt"><span style={{ color: 'var(--rust)' }}> СЛАБЫЕ ЗОНЫ</span></div>
          {weaknesses.map(w => (
            <div key={w.category} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontFamily: 'var(--font-mono)', fontSize: 9.5 }}>
                <span style={{ color: 'var(--ink-03)' }}>{w.label}</span>
                <span style={{ color: 'var(--rust)', fontWeight: 700 }}>{Math.round(w.readiness * 100)}%</span>
              </div>
              <div className="track rust"><div className="fill" style={{ width: `${Math.round(w.readiness * 100)}%` }} /></div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

// ─────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────
export const DashboardPage = () => (
  <PanelLayout
    leftLabel="Оператор · Брифинг"
    rightLabel="Телеметрия"
    rightSub="live"
    left={<DashboardLeft />}
    right={<DashboardRight />}
  >
    <DashboardCenter />
  </PanelLayout>
);
