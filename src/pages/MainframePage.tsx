/* eslint-disable react-hooks/purity */
import { useState } from 'react';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { TECH_DEBT_THRESHOLD } from '../shared/constants/economy';
import { useGameStore } from '../shared/store/useGameStore';
import { selectTechDebt } from '../entities/archive/model/archiveSlice';
import { computeReadiness, getTopWeaknesses } from '../entities/archive/lib/weaknessCalc';
import { PrestigeSection } from '../features/prestige/ui/PrestigeSection';
import { NARRATIVE_SCENES } from '../data/narrative/scenes';
import { ACHIEVEMENTS } from '../data/achievements';
import type { AchievementState } from '../data/achievements';
import { formatPortfolio } from '../features/portfolio-export/lib/formatPortfolio';

const TOKEN_MILESTONES = [
  { threshold: 10_000,  label: 'Neophyte Node',    icon: 'M12 3L14 9L21 9L15 13L17 21L12 17L7 21L9 13L3 9L10 9Z' },
  { threshold: 50_000,  label: 'Data Weaver',       icon: 'M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z' },
  { threshold: 250_000, label: 'Oracle Incarnate',  icon: 'M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 17L7 12L8.41 10.59L12 14.17L15.59 10.58L17 12L12 17Z' },
];

const getProviderDotColor = (id: string) => {
  if (id.includes('groq'))       return { color: 'var(--amber)',        shadow: 'var(--amber-glow)',            cls: 'groq' };
  if (id.includes('openai'))     return { color: 'var(--teal)',         shadow: 'var(--teal)',                 cls: 'openai' };
  if (id.includes('anthropic'))  return { color: 'var(--rust)', shadow: 'var(--rust)',         cls: 'anthropic' };
  if (id.includes('openrouter')) return { color: 'var(--orchid)',       shadow: 'color-mix(in srgb, var(--amber-mid) 50%, transparent)', cls: 'openrouter' };
  return { color: 'var(--ink-04)', shadow: 'none', cls: '' };
};

// ─────────────────────────────────────────────
// Left — Prestige + Titles + Lifetime Core
// ─────────────────────────────────────────────
const MainframeLeft = () => {
  const tokens         = useGameStore(s => s.telemetry.totalEffectiveTokens);
  const archiveLogs    = useGameStore(s => s.archiveLogs);
  const offers         = useGameStore(s => s.offers);
  const activeOffer    = useGameStore(s => s.activeOffer);
  const clearedQs      = useGameStore(s => s.clearedQuestions);

  const allScores = archiveLogs.filter(l => l.score > 0).map(l => l.score);
  const avgScore  = allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;

  const sortedLogs = [...archiveLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  let bestStreak = 0, cur = 0;
  for (const log of sortedLogs) {
    if (log.score >= 90) { cur++; bestStreak = Math.max(bestStreak, cur); }
    else cur = 0;
  }

  return (
    <div className="scroll">

      {/* Prestige */}
      <PrestigeSection />

      {/* Titles */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt">
          <span>TITLES</span>
          <span className="grow" />
          <span className="pill">{TOKEN_MILESTONES.filter(m => tokens >= m.threshold).length} / {TOKEN_MILESTONES.length}</span>
        </div>
        {TOKEN_MILESTONES.map(m => {
          const earned = tokens >= m.threshold;
          const inProgress = !earned && tokens > 0;
          const pct = Math.min(100, (tokens / m.threshold) * 100);
          return (
            <div key={m.threshold} style={{
              display: 'grid', gridTemplateColumns: '26px 1fr auto', gap: 8, alignItems: 'center',
              padding: '8px 10px',
              background: earned ? 'var(--amber-bed)' : 'var(--bg-00)',
              border: `1px solid ${earned ? 'var(--amber-dim)' : 'var(--line)'}`,
              borderLeft: `3px solid ${earned ? 'var(--amber)' : 'var(--line)'}`,
              borderRadius: 'var(--r-sm)', marginBottom: 4,
            }}>
              <div style={{ width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', color: earned ? 'var(--amber)' : 'var(--ink-05)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d={m.icon} /></svg>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', color: earned ? 'var(--amber)' : 'var(--ink-03)', textTransform: 'uppercase' as const }}>{m.label}</div>
                {inProgress && (
                  <div className="track" style={{ height: 3, marginTop: 3 }}>
                    <div className="fill" style={{ width: `${pct}%` }} />
                  </div>
                )}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: earned ? 'var(--amber)' : 'var(--ink-05)', letterSpacing: '0.06em' }}>
                {earned ? '✓' : `${(m.threshold / 1000).toFixed(0)}k`}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lifetime Core */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt"><span>LIFETIME · CORE</span></div>
        {[
          { k: 'Answers',       v: archiveLogs.length.toString(),               color: 'var(--ink-01)' },
          { k: 'Avg score',     v: avgScore > 0 ? avgScore.toString() : '—',    color: 'var(--teal)' },
          { k: '≥ 90 streak',  v: bestStreak.toString(),                        color: 'var(--amber)' },
          { k: 'Offers earned', v: offers.length.toString(),                    color: 'var(--orchid)' },
          { k: 'Cleared Qs',   v: (clearedQs ?? []).length.toString(),          color: 'var(--amber)' },
        ].map(row => (
          <div key={row.k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '5px 0', borderBottom: '1px solid var(--line)', fontFamily: 'var(--font-mono)' }}>
            <span style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase' as const, color: 'var(--ink-04)' }}>{row.k}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: row.color, fontVariantNumeric: 'tabular-nums' }}>{row.v}</span>
          </div>
        ))}
        {activeOffer && (
          <div style={{ marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--orchid)', letterSpacing: '0.08em' }}>
            ACTIVE: {activeOffer.companyName}
          </div>
        )}
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Section header helper
// ─────────────────────────────────────────────
const SectionHead = ({ color, label, sub }: { color: string; label: string; sub?: string }) => (
  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
    <span>● {label}</span>
    <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${color}40, transparent)` }} />
    {sub && <span style={{ color: 'var(--ink-05)', fontSize: 9 }}>{sub}</span>}
  </div>
);

// ─────────────────────────────────────────────
// Center — Telemetry + Radar + Providers + Narrative + Journal + Achievements
// ─────────────────────────────────────────────
const MainframeCenter = () => {
  const skills             = useGameStore(s => s.skills);
  const level              = useGameStore(s => s.level);
  const seenNarrative      = useGameStore(s => s.seenNarrativeScenes);
  const archiveLogs        = useGameStore(s => s.archiveLogs);
  const streak             = useGameStore(s => s.streak);
  const prestige           = useGameStore(s => s.prestige);
  const telemetry          = useGameStore(s => s.telemetry);
  const providers          = useGameStore(s => s.providers);
  const clearedQuestions   = useGameStore(s => s.clearedQuestions);
  const offers             = useGameStore(s => s.offers);
  const activeOffer        = useGameStore(s => s.activeOffer);
  const unlockedSkills     = useGameStore(s => s.unlockedSkills);
  const selectedCategories = useGameStore(s => s.selectedCategories);
  const techDebt           = useGameStore(selectTechDebt);
  const sessionCount       = useGameStore(s => s.sessionCount);
  const totalPlaytimeMs    = useGameStore(s => s.totalPlaytimeMs);

  const tokens = telemetry.totalEffectiveTokens;

  // ── Weakness Radar ─────────────────────────
  const readiness  = computeReadiness(skills);
  const weaknesses = getTopWeaknesses(readiness, 3);
  const n          = readiness.length;
  const cx = 50, cy = 55, r = 40;
  const angleStep = n > 0 ? (2 * Math.PI) / n : 0;
  const toXY = (i: number, val: number): [number, number] => {
    const a = i * angleStep - Math.PI / 2;
    return [cx + val * r * Math.cos(a), cy + val * r * Math.sin(a)];
  };
  const dataPath = readiness.map(({ readiness: v }, i) => {
    const [x, y] = toXY(i, v);
    return `${x},${y}`;
  }).join(' ');
  const worstIdx = weaknesses.length > 0 ? readiness.findIndex(p => p.category === weaknesses[0].category) : -1;
  const [wx, wy] = worstIdx >= 0 ? toXY(worstIdx, weaknesses[0].readiness) : [0, 0];

  // ── Provider Mix ───────────────────────────
  const totalProviderTokens = Object.values(telemetry.providerTokens).reduce((a, b) => a + b, 0);
  const maxProviderCount    = Math.max(...Object.values(telemetry.providerTokens), 1);
  const hasProviders = Object.keys(telemetry.providerTokens).length > 0;

  // ── Narrative ──────────────────────────────
  const seenCount = NARRATIVE_SCENES.filter(s => seenNarrative.includes(s.id) || level >= s.level).length;

  // ── Session Journal ─────────────────────────
  const sevenDaysAgo = Date.now() - 7 * 86_400_000;
  const recentLogs   = archiveLogs.filter(l => new Date(l.date).getTime() >= sevenDaysAgo);
  const byDate       = recentLogs.reduce<Record<string, typeof recentLogs>>((acc, log) => {
    const d = log.date.slice(0, 10);
    if (!acc[d]) acc[d] = [];
    acc[d].push(log);
    return acc;
  }, {});
  const journalDays = Object.entries(byDate)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 5);

  const formatJournalEntry = (_date: string, logs: typeof recentLogs): string => {
    const count    = logs.length;
    const avgScore = count > 0 ? Math.round(logs.reduce((s, l) => s + l.score, 0) / count) : 0;
    const cats     = [...new Set(logs.map(l => l.category).filter(Boolean))].slice(0, 3).join(' · ');
    const refactors = logs.filter(l => l.refactored).length;
    const raids    = logs.filter(l => l.type === 'raid').length;
    let text = `${count} answer${count !== 1 ? 's' : ''}`;
    if (cats) text += ` · ${cats}`;
    text += ` · avg score ${avgScore}`;
    if (refactors > 0) text += `. Refactored: ${refactors}.`;
    if (raids > 0) text += ` Boss raid completed.`;
    return text;
  };

  const formatDateLabel = (iso: string): string => {
    const d = new Date(iso);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - d.getTime()) / 86_400_000);
    const months   = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const base     = `${d.getDate()} ${months[d.getMonth()]}`;
    if (diffDays === 0) return `${base} · TODAY`;
    if (diffDays === 1) return `${base} · YESTERDAY`;
    return base;
  };

  // ── Achievements ────────────────────────────
  const achState: AchievementState = {
    level, streak, prestige,
    totalEffectiveTokens: tokens,
    clearedQuestions, archiveLogs, offers, activeOffer,
    unlockedSkills, selectedCategories,
  };
  const earnedCount = ACHIEVEMENTS.filter(a => {
    const s = a.check(achState);
    return s === 'earned' || s === 'earned-rare';
  }).length;

  // ── Core Telemetry ─────────────────────────
  const totalAnswers = archiveLogs.length;
  const allScores    = archiveLogs.filter(l => l.score > 0).map(l => l.score);
  const avgScore     = allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;
  const refactored   = archiveLogs.filter(l => l.refactored).length;
  const sortedLogs   = [...archiveLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  let bestStreak = 0, curStreak = 0;
  for (const log of sortedLogs) {
    if (log.score >= 90) { curStreak++; bestStreak = Math.max(bestStreak, curStreak); }
    else curStreak = 0;
  }

  const hoursPlayed = Math.floor(totalPlaytimeMs / (1000 * 60 * 60));
  const minsPlayed  = Math.floor((totalPlaytimeMs % (1000 * 60 * 60)) / (1000 * 60));

  const TELEMETRY_TILES = [
    { k: 'Sessions',     v: sessionCount > 0 ? sessionCount.toString() : '—',  sub: 'play sessions',    color: 'var(--teal)' },
    { k: 'Hours played', v: sessionCount > 0 ? `${hoursPlayed}h ${minsPlayed}m` : '—', sub: 'total playtime', color: 'var(--amber)' },
    { k: 'Total tokens', v: tokens.toLocaleString(),                            sub: 'score-weighted',   color: 'var(--amber)' },
    { k: 'Answers',      v: totalAnswers.toString(),                            sub: `${archiveLogs.filter(l => l.type === 'raid').length} raids`, color: 'var(--ink-01)' },
    { k: 'Avg score',    v: avgScore > 0 ? avgScore.toString() : '—',          sub: 'all time',         color: 'var(--teal)' },
    { k: '≥ 90 streak',  v: bestStreak.toString(),                              sub: 'consecutive',      color: 'var(--amber)' },
    { k: 'Refactors',    v: refactored.toString(),                              sub: '+10 ◈ each',       color: 'var(--teal)' },
    { k: 'Offers earned',v: offers.length.toString(),                           sub: activeOffer ? `active: ${activeOffer.companyName}` : 'none active', color: 'var(--orchid)' },
  ];

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 22, background: 'var(--bg-deepwell)', minHeight: 0 }}>

      {/* ── Core Telemetry ── */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)' }}>
          <span>● CORE TELEMETRY · LIFETIME</span>
          <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, var(--amber)40, transparent)' }} />
          <span style={{ color: 'var(--ink-05)', fontSize: 9 }}>UPDATED NOW</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
          {TELEMETRY_TILES.map(tile => (
            <div key={tile.k} style={{ background: 'var(--bg-00)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '12px 14px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--ink-05)', marginBottom: 4 }}>{tile.k}</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 24, fontWeight: 700, color: tile.color, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.015em', lineHeight: 1.1 }}>{tile.v}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.06em', color: 'var(--ink-05)', marginTop: 2, textTransform: 'uppercase' as const }}>{tile.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Weakness Radar + Provider Mix (2-col) ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 18, marginBottom: 28 }}>

        {/* Radar */}
        <div style={{ background: 'linear-gradient(180deg, var(--bg-02), var(--bg-01))', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', padding: '18px 20px', boxShadow: 'inset 0 1px 0 var(--bg-04), 0 2px 6px rgba(0,0,0,0.35)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>● WEAKNESS · RADAR</span>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, transparent, var(--line))' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
            <svg viewBox="0 0 100 110" style={{ width: '100%', maxWidth: 220, height: 220, display: 'block', margin: '0 auto' }}>
              <g stroke="var(--bg-03)" fill="none" strokeWidth="0.6">
                {n > 0 && [0.33, 0.67, 1].map(f => (
                  <polygon key={f} points={Array.from({ length: n }, (_, i) => {
                    const a = i * angleStep - Math.PI / 2;
                    return `${cx + r * f * Math.cos(a)},${cy + r * f * Math.sin(a)}`;
                  }).join(' ')} />
                ))}
                {Array.from({ length: n }, (_, i) => {
                  const a = i * angleStep - Math.PI / 2;
                  return <line key={i} x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={cy + r * Math.sin(a)} strokeWidth="0.4" stroke="var(--bg-04)" />;
                })}
              </g>
              {n > 0 && <polygon points={dataPath} fill="color-mix(in srgb, var(--amber) 25%, transparent)" stroke="var(--amber)" strokeWidth="1" />}
              {worstIdx >= 0 && <circle cx={wx} cy={wy} r="2.5" fill="var(--rust)" />}
            </svg>
          </div>
          {weaknesses.map(w => (
            <div key={w.category} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3, fontFamily: 'var(--font-mono)', fontSize: 9.5 }}>
                <span style={{ color: 'var(--ink-03)' }}>{w.label}</span>
                <span style={{ color: 'var(--rust)', fontWeight: 700 }}>{Math.round(w.readiness * 100)}%</span>
              </div>
              <div className="track rust"><div className="fill" style={{ width: `${Math.round(w.readiness * 100)}%` }} /></div>
            </div>
          ))}
        </div>

        {/* Provider Mix */}
        <div style={{ background: 'linear-gradient(180deg, var(--bg-02), var(--bg-01))', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', padding: '18px 20px', boxShadow: 'inset 0 1px 0 var(--bg-04), 0 2px 6px rgba(0,0,0,0.35)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>● PROVIDER MIX</span>
            <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, transparent, var(--line))' }} />
          </div>

          {!hasProviders ? (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.08em', textAlign: 'center' as const, padding: '20px 0' }}>
              NO ORACLE SESSIONS YET
            </div>
          ) : (
            <>
              {Object.entries(telemetry.providerTokens).map(([id, count]) => {
                const provider = providers.find(p => p.id === id);
                const dot      = getProviderDotColor(id);
                const pct      = totalProviderTokens > 0 ? Math.round((count / totalProviderTokens) * 100) : 0;
                return (
                  <div key={id} style={{ marginBottom: 10 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2px 12px', alignItems: 'center', marginBottom: 4, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-02)' }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: dot.color, boxShadow: `0 0 6px ${dot.shadow}`, flexShrink: 0, display: 'inline-block' }} />
                        {provider?.name ?? id}
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', textAlign: 'right' as const }}>
                        <b style={{ color: 'var(--ink-01)' }}>{(count / 1000).toFixed(1)}k</b> · {pct}%
                      </div>
                    </div>
                    <div style={{ height: 4, background: 'var(--bg-deepwell)', borderRadius: 99, overflow: 'hidden', border: '1px solid var(--line-soft)' }}>
                      <div style={{ height: '100%', width: `${maxProviderCount > 0 ? (count / maxProviderCount) * 100 : 0}%`, background: dot.color, boxShadow: `0 0 4px ${dot.shadow}` }} />
                    </div>
                  </div>
                );
              })}
              <div style={{ borderTop: '1px dashed var(--line)', paddingTop: 10, marginTop: 6, fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
                ▣ FALLBACK CHAIN · {Object.keys(telemetry.providerTokens).length} PROVIDERS
              </div>
            </>
          )}

          {/* Tech Debt mini */}
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase' as const, color: techDebt >= TECH_DEBT_THRESHOLD * 0.8 ? 'var(--rust)' : 'var(--ink-04)', marginBottom: 6 }}>
              TECH DEBT · {techDebt} / {TECH_DEBT_THRESHOLD}
            </div>
            <div className={`track ${techDebt >= TECH_DEBT_THRESHOLD * 0.8 ? 'rust' : ''}`}>
              <div className="fill" style={{ width: `${Math.min(100, (techDebt / TECH_DEBT_THRESHOLD) * 100)}%` }} />
            </div>
            {techDebt >= TECH_DEBT_THRESHOLD * 0.8 && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', letterSpacing: '0.08em', marginTop: 4, animation: 'blink 1.4s steps(2) infinite' }}>
                Arena rewards frozen
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Narrative Scenes ── */}
      <div style={{ marginBottom: 36 }}>
        <SectionHead color="var(--orchid)" label="NARRATIVE · «THE DEV STORY»" sub={`${seenCount} / ${NARRATIVE_SCENES.length} SEEN`} />
        {NARRATIVE_SCENES.map(scene => {
          const unlocked = level >= scene.level;
          return (
            <div
              key={scene.id}
              style={{
                background: unlocked
                  ? 'linear-gradient(180deg, color-mix(in srgb, var(--bg-01) 50%, transparent), var(--bg-01))'
                  : 'linear-gradient(180deg, var(--bg-02), var(--bg-01))',
                border: `1px solid ${unlocked ? 'var(--orchid-dim)' : 'var(--line)'}`,
                borderRadius: 'var(--r-md)',
                padding: 16, marginBottom: 10,
                position: 'relative' as const,
                opacity: unlocked ? 1 : 0.55,
                filter: unlocked ? 'none' : 'grayscale(0.4)',
              }}
            >
              <div style={{ position: 'absolute' as const, top: -8, right: 14, fontFamily: 'var(--font-display)', fontSize: 13, letterSpacing: '0.08em', background: unlocked ? 'var(--orchid-bed)' : 'var(--bg-00)', border: `1px solid ${unlocked ? 'var(--orchid-dim)' : 'var(--line)'}`, color: unlocked ? 'var(--orchid)' : 'var(--ink-05)', padding: '2px 10px', borderRadius: 99 }}>
                L {scene.level}{unlocked && level >= scene.level + 5 ? ' ★' : ''}
              </div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 600, color: 'var(--ink-00)', lineHeight: 1.2, marginBottom: 4 }}>
                {unlocked ? scene.messages[0]?.text.slice(0, 40) + '…' : scene.id.replace(/-/g, ' ')}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.5 }}>
                {unlocked ? scene.messages[0]?.text : `Locked · нужен L ${scene.level}`}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Session Journal ── */}
      <div style={{ marginBottom: 36 }}>
        <SectionHead color="var(--teal)" label="SESSION JOURNAL · LAST 7 DAYS" sub="APPEND-ONLY" />
        {journalDays.length === 0 ? (
          <div style={{ padding: '20px 14px', background: 'var(--bg-00)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--ink-05)', letterSpacing: '0.08em', textAlign: 'center' as const }}>
            No sessions recorded yet — play in Arena to generate journal entries.
          </div>
        ) : (
          journalDays.map(([date, logs]) => (
            <div key={date} style={{ padding: '12px 14px 12px 22px', background: 'var(--bg-00)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', marginBottom: 8, position: 'relative' as const }}>
              <div style={{ position: 'absolute' as const, left: 10, top: 16, bottom: 16, width: 2, background: 'var(--amber-faint)' }} />
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700, marginBottom: 4 }}>
                {formatDateLabel(date)}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-02)', lineHeight: 1.5 }}>
                {formatJournalEntry(date, logs)}
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Achievements ── */}
      <div style={{ marginBottom: 22 }}>
        <SectionHead color="var(--ink-04)" label={`ACHIEVEMENTS · ${earnedCount} / ${ACHIEVEMENTS.length}`} sub="CLICK = DETAILS" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 8 }}>
          {ACHIEVEMENTS.map(ach => {
            const status  = ach.check(achState);
            const isEarned = status === 'earned' || status === 'earned-rare';
            const isRare   = status === 'earned-rare';
            const isLocked = status === 'locked';
            return (
              <div
                key={ach.id}
                style={{
                  display: 'grid', gridTemplateColumns: '36px 1fr', gap: 10, alignItems: 'center',
                  padding: 10,
                  background: isRare ? 'var(--orchid-bed)' : isEarned ? 'var(--amber-bed)' : 'var(--bg-00)',
                  border: `1px solid ${isRare ? 'var(--orchid-dim)' : isEarned ? 'var(--amber-dim)' : 'var(--line)'}`,
                  borderRadius: 'var(--r-sm)',
                  opacity: isLocked ? 0.4 : 1,
                }}
              >
                <div style={{ width: 36, height: 36, background: isRare ? 'var(--amber-faint)' : isEarned ? 'var(--amber-faint)' : 'var(--bg-01)', border: `1px solid ${isRare ? 'var(--orchid-dim)' : isEarned ? 'var(--amber-dim)' : 'var(--line-strong)'}`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isRare ? 'var(--orchid)' : isEarned ? 'var(--amber)' : 'var(--ink-04)', flexShrink: 0 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={ach.iconPath} /></svg>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, fontWeight: 600, color: isEarned ? 'var(--ink-00)' : 'var(--ink-01)', lineHeight: 1.2 }}>{ach.name}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, letterSpacing: '0.1em', color: isRare ? 'var(--orchid)' : isEarned ? 'var(--amber)' : 'var(--ink-04)', textTransform: 'uppercase' as const, marginTop: 2 }}>{ach.progress(achState)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Right — Portfolio Export
// ─────────────────────────────────────────────
const MainframeRight = () => {
  const [copied, setCopied] = useState(false);

  const level              = useGameStore(s => s.level);
  const exp                = useGameStore(s => s.exp);
  const streak             = useGameStore(s => s.streak);
  const dailyChallengeStreak = useGameStore(s => s.dailyChallengeStreak);
  const skills             = useGameStore(s => s.skills);
  const archiveLogs        = useGameStore(s => s.archiveLogs);
  const clearedQuestions   = useGameStore(s => s.clearedQuestions);
  const unlockedSkills     = useGameStore(s => s.unlockedSkills);
  const prestige           = useGameStore(s => s.prestige);
  const faction            = useGameStore(s => s.faction);
  const offers             = useGameStore(s => s.offers);

  const allScores = archiveLogs.filter(l => l.score > 0).map(l => l.score);
  const avgScore  = allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;

  const handleCopy = async () => {
    const text = formatPortfolio({ level, exp, streak, dailyChallengeStreak, skills, archiveLogs, clearedQuestions, unlockedSkills });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const FACTION_COLOR: Record<string, string> = {
    frontend: 'var(--amber)', backend: 'var(--teal)', devops: 'var(--rust)', fullstack: 'var(--orchid)',
  };
  const factionColor = faction ? (FACTION_COLOR[faction] ?? 'var(--ink-04)') : 'var(--ink-05)';
  const factionLabel = faction ? faction.toUpperCase() : 'NO FACTION';

  return (
    <div className="scroll">

      {/* Portfolio preview card */}
      <div style={{
        background: 'linear-gradient(180deg, var(--bg-02), var(--bg-01))',
        border: '1.5px solid var(--amber-faint)',
        borderRadius: 'var(--r-md)',
        padding: '16px 14px',
        marginBottom: 14,
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 12, letterSpacing: '0.14em', color: 'var(--amber)', textAlign: 'center' as const, marginBottom: 8, textShadow: '0 0 6px var(--amber-glow)' }}>
          VAULT · OS · PROFILE
        </div>
        <div style={{ textAlign: 'center' as const, fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.01em', marginBottom: 2 }}>
          L {level}{prestige > 0 ? ` · ★ ${prestige}` : ''}
        </div>
        <div style={{ textAlign: 'center' as const, fontFamily: 'var(--font-mono)', fontSize: 9.5, color: factionColor, letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: 14 }}>
          {factionLabel}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, textAlign: 'center' as const, fontFamily: 'var(--font-mono)', paddingTop: 10, borderTop: '1px dashed var(--amber-faint)' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--amber)', textShadow: '0 0 4px var(--amber-glow)' }}>{archiveLogs.length}</div>
            <div style={{ fontSize: 8, letterSpacing: '0.14em', color: 'var(--ink-04)', textTransform: 'uppercase' as const }}>ANSWERS</div>
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink-01)' }}>{avgScore > 0 ? avgScore : '—'}</div>
            <div style={{ fontSize: 8, letterSpacing: '0.14em', color: 'var(--ink-04)', textTransform: 'uppercase' as const }}>AVG SCORE</div>
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--teal)' }}>{streak}d</div>
            <div style={{ fontSize: 8, letterSpacing: '0.14em', color: 'var(--ink-04)', textTransform: 'uppercase' as const }}>STREAK</div>
          </div>
        </div>
        {offers.length > 0 && (
          <div style={{ textAlign: 'center' as const, marginTop: 10, fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--orchid)', letterSpacing: '0.1em' }}>
            {offers.length} offer{offers.length !== 1 ? 's' : ''} earned
          </div>
        )}
      </div>

      {/* Copy button */}
      <button
        className={`cta-jumbo ${copied ? '' : ''}`}
        style={{ width: '100%', justifyContent: 'center', background: copied ? 'var(--teal-bed)' : undefined, color: copied ? 'var(--teal)' : undefined, borderColor: copied ? 'var(--teal-dim)' : undefined }}
        onClick={handleCopy}
      >
        {copied ? '✓ Copied!' : '▼ Copy Profile Text ›'}
      </button>

      {/* How it works */}
      <div className="instruction" style={{ marginTop: 14 }}>
        <div className="lbl">▸ HOW EXPORT WORKS</div>
        <div className="body">
          Копирует <em>текстовый профиль</em> — скиллы, очки, streak, разблокированные умения. Вставь в LinkedIn/README или поделись с рекрутером.
        </div>
      </div>

      {/* PNG Export note */}
      <div className="rail-card" style={{ marginTop: 14, borderLeft: '3px solid var(--ink-05)', opacity: 0.6 }}>
        <div className="rt"><span>PNG · DOWNLOAD</span><span className="grow" /><span className="pill">Roadmap</span></div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.45 }}>
          Генерация PNG-визитки 1920×1080 — запланировано в Roadmap v3.
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────
export function MainframePage() {
  return (
    <PanelLayout
      leftLabel="Meta · Progression"
      leftSub="prestige + titles"
      rightLabel="Portfolio · Export"
      rightSub="profile"
      left={<MainframeLeft />}
      right={<MainframeRight />}
    >
      <MainframeCenter />
    </PanelLayout>
  );
}
