import { useGameStore } from '../shared/store/useGameStore';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import type { FactionId } from '../shared/types';

interface FactionDef {
  id:         FactionId;
  name:       string;
  tagline:    string;
  motto:      string;
  color:      string;
  bed:        string;
  dim:        string;
  faint:      string;
  initial:    string;
  categories: string[];
  buffs:      { name: string; value: string }[];
  baseScore:  number;
}

const FACTIONS: FactionDef[] = [
  {
    id: 'frontend', name: 'Frontend Federation', tagline: 'CSS, React, UX — masters of the visual layer',
    motto: '«REACT IS A RUNTIME»',
    color: 'var(--amber)', bed: 'var(--amber-bed)', dim: 'var(--amber-dim)', faint: 'var(--amber-faint)',
    initial: 'FE', baseScore: 42000,
    categories: ['javascript', 'react', 'css', 'web_basics', 'typescript'],
    buffs: [
      { name: 'FE Arena ₿ boost', value: '×1.10' },
      { name: 'PR pts in Studio', value: '×1.10' },
      { name: 'React-pool weight', value: '+25%' },
    ],
  },
  {
    id: 'backend', name: 'Backend Brotherhood', tagline: 'Node.js, DB, APIs — engineers of the core',
    motto: '«BORING IS SACRED»',
    color: 'var(--teal)', bed: 'var(--teal-bed)', dim: 'var(--teal-dim)', faint: 'color-mix(in srgb, var(--amber-mid) 15%, transparent)',
    initial: 'BE', baseScore: 36000,
    categories: ['node', 'databases', 'algorithms', 'architecture'],
    buffs: [
      { name: 'BE Arena ◈ boost', value: '×1.10' },
      { name: 'SQL · Postgres pool', value: '+25%' },
      { name: 'Junior team rate', value: '×1.10' },
    ],
  },
  {
    id: 'devops', name: 'DevOps Division', tagline: 'CI/CD, Cloud — rulers of infrastructure',
    motto: '«IT\'S NEVER DNS»',
    color: 'var(--rust)', bed: 'var(--rust-bed)', dim: 'var(--rust-dim)', faint: 'color-mix(in srgb, var(--rust) 15%, transparent)',
    initial: 'OPS', baseScore: 30000,
    categories: ['devops', 'security', 'databases'],
    buffs: [
      { name: 'Pressure mode reward', value: '×1.15' },
      { name: 'k8s · Docker pool', value: '+30%' },
      { name: 'Debt reduction', value: '−1' },
    ],
  },
  {
    id: 'fullstack', name: 'Fullstack Freelancers', tagline: 'Generalist coders — they do it all',
    motto: '«SHIP IT YESTERDAY»',
    color: 'var(--orchid)', bed: 'var(--orchid-bed)', dim: 'var(--orchid-dim)', faint: 'color-mix(in srgb, var(--amber-mid) 15%, transparent)',
    initial: 'FS', baseScore: 24000,
    categories: ['javascript', 'react', 'node', 'architecture'],
    buffs: [
      { name: 'Career entry fee', value: '−15%' },
      { name: 'Boss raid rarity', value: '+5%' },
      { name: 'All-cat pool weight', value: 'balanced' },
    ],
  },
];



function getPlayerRank(contrib: number): number {
  return Math.max(9, 200 - Math.floor(contrib / 10));
}

// ─────────────────────────────────────────────
// CREST SVG icons per faction
// ─────────────────────────────────────────────
const CrestIcon = ({ id, size = 28 }: { id: FactionId; size?: number }) => {
  const s = { width: size, height: size, display: 'block' as const };
  if (id === 'frontend') return (
    <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M4 5 L12 3 L20 5 V13 Q20 18 12 21 Q4 18 4 13 Z"/>
      <path d="M9 12 L11 14 L15 10" strokeLinecap="round"/>
    </svg>
  );
  if (id === 'backend') return (
    <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="4" width="18" height="6" rx="1"/>
      <rect x="3" y="13" width="18" height="6" rx="1"/>
      <circle cx="7" cy="7" r="0.8" fill="currentColor"/>
      <circle cx="7" cy="16" r="0.8" fill="currentColor"/>
    </svg>
  );
  if (id === 'devops') return (
    <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 2 V6 M12 18 V22 M5 5 L7 7 M17 17 L19 19 M5 19 L7 17 M17 7 L19 5 M2 12 H6 M18 12 H22"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
  return (
    <svg {...s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/>
      <circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/>
      <path d="M8 6 H16 M8 18 H16 M6 8 V16 M18 8 V16 M8 8 L16 16 M16 8 L8 16"/>
    </svg>
  );
};

// ─────────────────────────────────────────────
// Left — My Faction
// ─────────────────────────────────────────────
const FactionsLeft = () => {
  const currentFaction      = useGameStore(s => s.faction);
  const factionContribution = useGameStore(s => s.factionContribution);
  const level               = useGameStore(s => s.level);

  const def = FACTIONS.find(f => f.id === currentFaction);
  const rank = currentFaction ? getPlayerRank(factionContribution) : null;
  const delta24h = Math.round(factionContribution * 0.18);

  if (!def || !currentFaction) {
    return (
      <div className="scroll">
        <div className="instruction">
          <div className="lbl">My · Faction</div>
          <div className="body">
            Выбери фракцию чтобы соревноваться в <em>сезонных рейтингах</em> и получать сезонные баффы.
          </div>
        </div>
        <div style={{ padding: '20px 14px', textAlign: 'center' as const, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.14em', textTransform: 'uppercase' as const }}>
          NO FACTION · JOIN TO COMPETE
        </div>
      </div>
    );
  }

  return (
    <div className="scroll">

      {/* Crest card */}
      <div className="rail-card" style={{
        background: `linear-gradient(180deg, ${def.bed} 0%, var(--bg-02) 100%)`,
        borderColor: def.faint, textAlign: 'center' as const, padding: '20px 14px',
      }}>
        <div style={{
          width: 74, height: 74, margin: '0 auto 10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: `radial-gradient(circle at 30% 30%, ${def.color}66, ${def.bed})`,
          border: `1.5px solid ${def.color}`,
          borderRadius: 8,
          boxShadow: `inset 0 1px 0 ${def.color}80, 0 0 18px ${def.color}40`,
          color: def.color,
        }}>
          <CrestIcon id={currentFaction} size={36} />
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: def.color, letterSpacing: '0.1em', marginBottom: 4, textShadow: `0 0 8px ${def.color}80` }}>
          {def.initial} · {def.name.split(' ')[1].toUpperCase()}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.18em', textTransform: 'uppercase' as const }}>
          {def.motto}
        </div>
      </div>

      {/* Season contribution */}
      <div className="rail-card" style={{ marginTop: 10 }}>
        <div className="rt"><span style={{ color: def.color }}>SEASON 03 · CONTRIBUTION</span></div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, marginBottom: 8 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, color: def.color, textShadow: `0 0 8px ${def.color}60`, lineHeight: 1 }}>
            {factionContribution > 0 ? factionContribution.toLocaleString() : '0'}
          </div>
          <div style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
            <div>POINTS · YOU</div>
            {delta24h > 0 && (
              <div style={{ color: 'var(--teal)', marginTop: 2 }}>▲ +{delta24h} last 24h</div>
            )}
          </div>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' as const }}>
          YOUR RANK · {def.initial}
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 22, fontWeight: 700, color: 'var(--ink-00)', display: 'flex', alignItems: 'baseline', gap: 8 }}>
          #{rank}
          {factionContribution > 0 && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--teal)', letterSpacing: '0.1em' }}>L{level}</span>
          )}
        </div>
      </div>

      {/* Seasonal buffs */}
      <div className="rail-card" style={{ marginTop: 10 }}>
        <div className="rt"><span>SEASONAL · BUFFS</span></div>
        <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 2 }}>
          {def.buffs.map(b => (
            <div key={b.name} style={{ display: 'grid', gridTemplateColumns: '14px 1fr auto', gap: 8, alignItems: 'center', padding: '5px 0', fontFamily: 'var(--font-mono)', fontSize: 10 }}>
              <span style={{ color: def.color }}>▣</span>
              <span style={{ color: 'var(--ink-02)', letterSpacing: '0.04em' }}>{b.name}</span>
              <span style={{ color: def.color, fontWeight: 700 }}>{b.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Switch cost */}
      <div className="rail-card" style={{ marginTop: 10 }}>
        <div className="rt"><span>SWITCH · COST</span></div>
        <div style={{ background: 'var(--rust-bed)', border: '1px solid var(--rust-dim)', borderRadius: 'var(--r-sm)', padding: 10, fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.4 }}>
          Первый выбор <b>бесплатно</b>. Сменить фракцию: <b style={{ color: 'var(--rust)' }}>500 ◈</b> + <b style={{ color: 'var(--rust)' }}>−50% contribution</b> для нового сезона.
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Center — Season Race + Faction Grid + Leaderboard
// ─────────────────────────────────────────────
const FactionsCenter = () => {
  const currentFaction      = useGameStore(s => s.faction);
  const factionContribution = useGameStore(s => s.factionContribution);
  const setFaction          = useGameStore(s => s.actions.setFaction);
  const gold                = useGameStore(s => s.gold);

  // Compute faction race totals: base + player contribution if member
  const factionTotals = FACTIONS.map(f => ({
    ...f,
    total: f.baseScore + (f.id === currentFaction ? factionContribution : 0),
  }));
  const maxTotal = Math.max(...factionTotals.map(f => f.total));
  const leadingFaction = factionTotals.reduce((a, b) => a.total > b.total ? a : b);

  return (
    <div style={{ display: 'flex', flexDirection: 'column' as const, height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>

      {/* Season header */}
      <div style={{
        padding: '20px 22px', borderBottom: '1px solid var(--bg-00)',
        boxShadow: 'inset 0 -1px 0 var(--line-soft)',
        background: 'linear-gradient(180deg, color-mix(in srgb, var(--bg-01) 50%, transparent) 0%, var(--bg-deepwell) 100%)',
        display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: 20, alignItems: 'center',
        flexShrink: 0,
      }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700, marginBottom: 4 }}>09 · FACTIONS</div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em' }}>
            Season <span style={{ color: 'var(--amber)', textShadow: '0 0 8px var(--amber-glow)' }}>03</span> · «Re-rendering Renaissance»
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.08em' }}>
            Day 18 / 30 · winning faction → exclusive artifact + ×1.10 perm buff
          </div>
        </div>
        {[
          { k: 'Active', v: '2 184' },
          { k: 'Days left', v: '12 d', amber: true },
          { k: 'Prize pool', v: '1 ★ artifact', amber: true },
        ].map(stat => (
          <div key={stat.k} style={{ fontFamily: 'var(--font-mono)', textAlign: 'center' as const }}>
            <div style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--ink-05)' }}>{stat.k}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: stat.amber ? 'var(--amber)' : 'var(--ink-01)', fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>{stat.v}</div>
          </div>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 22 }}>

        {/* Season Race */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>● SEASON RACE · LIVE</span>
            <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            <span style={{ fontSize: 10, color: 'var(--ink-05)' }}>{leadingFaction.initial} LEADING</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 10, padding: 16, background: 'var(--bg-00)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)' }}>
            {factionTotals.map(f => {
              const barWidth = maxTotal > 0 ? (f.total / maxTotal) * 100 : 0;
              const isLeading = f.id === leadingFaction.id;
              return (
                <div key={f.id} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 80px', gap: 10, alignItems: 'center', fontFamily: 'var(--font-mono)' }}>
                  <div style={{ fontSize: 10.5, letterSpacing: '0.1em', textTransform: 'uppercase' as const, fontWeight: 700, color: f.color }}>
                    {f.initial}{isLeading ? ' ✦' : ''}
                  </div>
                  <div style={{ height: 22, background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', position: 'relative' as const, overflow: 'hidden', boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.4)' }}>
                    <div style={{
                      height: '100%', width: `${barWidth}%`, borderRadius: 'var(--r-sm)',
                      background: `linear-gradient(90deg, ${f.color}99, ${f.color})`,
                      boxShadow: `0 0 12px ${f.color}60`,
                      display: 'flex', alignItems: 'center', padding: '0 8px',
                      fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.06em',
                      color: 'var(--bg-01)', whiteSpace: 'nowrap' as const, overflow: 'hidden',
                    }}>
                      {f.name}
                    </div>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--ink-01)', textAlign: 'right' as const }}>
                    {f.total.toLocaleString()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Faction tiles */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>FACTIONS · ROSTER</span>
            <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            {FACTIONS.map(faction => {
              const isMember = currentFaction === faction.id;
              return (
                <div
                  key={faction.id}
                  className="corner-ticks"
                  style={{
                    position: 'relative' as const,
                    background: isMember
                      ? `linear-gradient(180deg, ${faction.bed} 0%, var(--bg-01) 100%)`
                      : 'linear-gradient(180deg, var(--bg-02) 0%, var(--bg-01) 100%)',
                    border: `1px solid ${isMember ? faction.dim : 'var(--line)'}`,
                    borderRadius: 'var(--r-md)',
                    padding: 18,
                    overflow: 'hidden',
                    boxShadow: isMember
                      ? `0 0 0 1px ${faction.color}30, 0 0 24px ${faction.color}18, inset 0 1px 0 var(--bg-04)`
                      : 'inset 0 1px 0 var(--bg-04), 0 2px 6px rgba(0,0,0,0.35)',
                    transition: '140ms ease',
                  }}
                >
                  <div style={{ position: 'absolute' as const, top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle at top right, ${faction.color} 0%, transparent 70%)`, opacity: isMember ? 0.25 : 0.12, pointerEvents: 'none' as const }} />

                  {/* Header */}
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
                    <div style={{
                      width: 50, height: 50, borderRadius: 'var(--r-sm)', flexShrink: 0,
                      background: `radial-gradient(circle at 35% 30%, ${faction.color}40, ${faction.bed})`,
                      border: `1.5px solid ${faction.dim}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: faction.color,
                      boxShadow: isMember ? `0 0 16px ${faction.color}40` : 'none',
                    }}>
                      <CrestIcon id={faction.id} size={24} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 700, color: isMember ? faction.color : 'var(--ink-00)', marginBottom: 2 }}>{faction.name}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: faction.color, opacity: 0.8, letterSpacing: '0.12em', textTransform: 'uppercase' as const }}>{faction.motto}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.04em', marginTop: 2, lineHeight: 1.4 }}>{faction.tagline}</div>
                    </div>
                    {isMember && <span className="stamp approved" style={{ fontSize: 8, padding: '1px 5px', flexShrink: 0 }}>Member</span>}
                  </div>

                  {/* Stats grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 10px', padding: '8px 0', borderTop: '1px dashed var(--line)', borderBottom: '1px dashed var(--line)', marginBottom: 10, fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                    <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em', textTransform: 'uppercase' as const }}>Avg level</span>
                    <span style={{ color: 'var(--ink-01)', fontWeight: 700, textAlign: 'right' as const }}>12.4</span>
                    <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em', textTransform: 'uppercase' as const }}>Season rank</span>
                    <span style={{ color: isMember ? faction.color : 'var(--ink-01)', fontWeight: 700, textAlign: 'right' as const }}>
                      #{FACTIONS.indexOf(faction) + 1}{isMember ? ' ✦' : ''}
                    </span>
                  </div>

                  {/* Buffs */}
                  <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 3, marginBottom: 10 }}>
                    {faction.buffs.map(b => (
                      <div key={b.name} style={{ display: 'grid', gridTemplateColumns: '14px 1fr auto', gap: 8, alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                        <span style={{ color: faction.color, opacity: 0.85 }}>▣</span>
                        <span style={{ color: 'var(--ink-03)', letterSpacing: '0.04em' }}>{b.name}</span>
                        <span style={{ color: faction.color, fontWeight: 700 }}>{b.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Categories */}
                  <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 5, marginBottom: isMember ? 10 : 12 }}>
                    {faction.categories.map(cat => (
                      <span key={cat} className="pill-tag" style={isMember ? { color: faction.color, borderColor: `${faction.color}50`, background: faction.bed } : {}}>
                        {cat}
                      </span>
                    ))}
                  </div>

                  {/* Contribution track (member only) */}
                  {isMember && factionContribution > 0 && (
                    <div style={{ marginBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', marginBottom: 4 }}>
                        <span>Season Contribution</span>
                        <span style={{ color: faction.color }}>{factionContribution} pts</span>
                      </div>
                      <div className="track" style={{ height: 4 }}>
                        <div className="fill" style={{ width: `${Math.min(100, (factionContribution / 5000) * 100)}%`, background: faction.color, boxShadow: `0 0 6px ${faction.color}60` }} />
                      </div>
                    </div>
                  )}

                  {/* CTA */}
                  {!isMember && (
                    <button 
                      onClick={() => setFaction(faction.id)} 
                      disabled={!!currentFaction && gold < 500}
                      className="btn btn-sm" 
                      style={{ 
                        width: '100%', 
                        justifyContent: 'center', 
                        borderColor: faction.dim, 
                        color: faction.color, 
                        background: faction.bed,
                        opacity: (currentFaction && gold < 500) ? 0.5 : 1
                      }}
                    >
                      {currentFaction ? 'Switch for 500 ◈' : `Join ${faction.initial} ›`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Solo Season Challenge */}
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>SOLO · SEASON CHALLENGE</span>
            <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            {currentFaction && <span style={{ fontSize: 10, color: 'var(--ink-05)' }}>SINGLE-PLAYER PROGRESSION</span>}
          </div>

          {/* Milestone tiers */}
          {(() => {
            const MILESTONES = [
              { tier: 'T4', label: 'Recruit',    min: 0,    max: 100,  color: 'var(--ink-04)',  bed: 'var(--bg-00)', dim: 'var(--line)' },
              { tier: 'T3', label: 'Operative',  min: 100,  max: 500,  color: 'var(--teal)',    bed: 'var(--teal-bed)',      dim: 'var(--teal-dim)' },
              { tier: 'T2', label: 'Senior',     min: 500,  max: 2000, color: 'var(--amber)',   bed: 'var(--amber-bed)',     dim: 'var(--amber-dim)' },
              { tier: 'T1', label: 'Elite',      min: 2000, max: null, color: 'var(--orchid)',  bed: 'var(--orchid-bed)',    dim: 'var(--orchid-dim)' },
            ];
            const contrib = factionContribution;
            const currentMilestone = MILESTONES.slice().reverse().find(m => contrib >= m.min) ?? MILESTONES[0];
            const nextMilestone = MILESTONES.find(m => m.min > contrib);
            const progressPct = nextMilestone
              ? Math.min(100, ((contrib - currentMilestone.min) / (nextMilestone.min - currentMilestone.min)) * 100)
              : 100;

            return (
              <div style={{ background: 'var(--bg-00)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', overflow: 'hidden', marginBottom: 20 }}>
                {/* Header */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--line-soft)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--ink-05)', marginBottom: 2 }}>Your standing</div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: currentMilestone.color, textShadow: `0 0 8px ${currentMilestone.color}60`, letterSpacing: '0.04em' }}>{currentMilestone.label}</div>
                  </div>
                  {currentFaction && (
                    <div style={{ textAlign: 'right' as const }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', marginBottom: 2 }}>Contribution</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: currentMilestone.color, fontVariantNumeric: 'tabular-nums' }}>{contrib.toLocaleString()}</div>
                    </div>
                  )}
                </div>

                {/* Progress to next milestone */}
                {currentFaction && nextMilestone && (
                  <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--line-soft)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', marginBottom: 6, textTransform: 'uppercase' as const, letterSpacing: '0.1em' }}>
                      <span>Progress to <b style={{ color: nextMilestone.color }}>{nextMilestone.label}</b></span>
                      <span>{contrib.toLocaleString()} / {nextMilestone.min.toLocaleString()}</span>
                    </div>
                    <div className="track" style={{ height: 6 }}>
                      <div className="fill" style={{ width: `${progressPct}%`, background: nextMilestone.color, boxShadow: `0 0 6px ${nextMilestone.color}60` }} />
                    </div>
                  </div>
                )}

                {/* Milestone table */}
                <table style={{ width: '100%', borderCollapse: 'separate' as const, borderSpacing: 0, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                  <thead>
                    <tr>
                      {['Tier', 'Milestone', 'Threshold', 'Season Reward'].map(h => (
                        <th key={h} style={{ background: 'var(--bg-00)', fontSize: 9, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase' as const, color: 'var(--ink-05)', textAlign: 'left' as const, padding: '8px 14px', borderBottom: '1px solid var(--line)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {MILESTONES.slice().reverse().map(m => {
                      const isCurrent = m.label === currentMilestone.label && currentFaction;
                      return (
                        <tr key={m.tier}>
                          <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)', background: isCurrent ? m.bed : 'transparent', borderLeft: isCurrent ? `3px solid ${m.color}` : '3px solid transparent' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: isCurrent ? m.color : 'var(--ink-04)' }}>{m.tier}{isCurrent ? ' ✦ YOU' : ''}</span>
                          </td>
                          <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)', background: isCurrent ? m.bed : 'transparent', color: isCurrent ? 'var(--ink-00)' : 'var(--ink-02)' }}>{m.label}</td>
                          <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)', background: isCurrent ? m.bed : 'transparent', color: isCurrent ? m.color : 'var(--ink-04)', fontVariantNumeric: 'tabular-nums' as const }}>
                            {m.max ? `${m.min.toLocaleString()} – ${m.max.toLocaleString()} pts` : `${m.min.toLocaleString()}+ pts`}
                          </td>
                          <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)', background: isCurrent ? m.bed : 'transparent', color: isCurrent ? m.color : 'var(--ink-04)' }}>
                            {m.tier === 'T1' ? '2000 ◈ + ★ artifact' : m.tier === 'T2' ? '800 ◈' : m.tier === 'T3' ? '300 ◈ + frame' : '50 ◈'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Empty state */}
                {!currentFaction && (
                  <div style={{ padding: 20, textAlign: 'center' as const, fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.16em', color: 'var(--ink-05)', textTransform: 'uppercase' as const }}>
                    JOIN A FACTION TO START YOUR SEASON CHALLENGE
                  </div>
                )}
              </div>
            );
          })()}
        </div>

      </div>

      {/* Mobile CTA to open panels */}
      <style>{`
        @media (min-width: 1181px) { .mobile-faction-cta { display: none !important; } }
      `}</style>
      <div
        className="mobile-faction-cta"
        style={{ position: 'fixed', bottom: 24, left: 0, right: 0, zIndex: 100, display: 'flex', justifyContent: 'center', gap: 12, pointerEvents: 'none' }}
      >
        <button
          className="btn btn-tall"
          style={{ pointerEvents: 'auto', background: 'var(--bg-02)', border: '1px solid var(--line)', color: 'var(--ink-01)', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
          onClick={() => {
            const btn = document.querySelector('.drawer-toggle.left') as HTMLButtonElement;
            if (btn) btn.click();
          }}
        >
          My Faction
        </button>
        <button
          className="btn btn-tall"
          style={{ pointerEvents: 'auto', background: 'var(--bg-02)', border: '1px solid var(--line)', color: 'var(--ink-01)', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
          onClick={() => {
            const btn = document.querySelector('.drawer-toggle.right') as HTMLButtonElement;
            if (btn) btn.click();
          }}
        >
          Rewards
        </button>
      </div>

    </div>
  );
};

const SEASON_DURATION_DAYS = 30;

const getSeasonTier = (contrib: number) =>
  contrib >= 2000 ? 1 : contrib >= 500 ? 2 : contrib >= 100 ? 3 : 4;

const getTierReward = (tier: number) =>
  tier === 1 ? 2000 : tier === 2 ? 800 : tier === 3 ? 300 : 50;

// ─────────────────────────────────────────────
// Right — Season Rewards
// ─────────────────────────────────────────────
const FactionsRight = () => {
  const currentFaction      = useGameStore(s => s.faction);
  const factionContribution = useGameStore(s => s.factionContribution);
  const currentSeasonId     = useGameStore(s => s.currentSeasonId);
  const seasonStartDate     = useGameStore(s => s.seasonStartDate);
  const seasonHistory       = useGameStore(s => s.seasonHistory);
  const claimSeasonReward   = useGameStore(s => s.actions.claimSeasonReward);
  const inventory           = useGameStore(s => s.inventory);

  const tier        = getSeasonTier(factionContribution);
  const tierReward  = getTierReward(tier);

  // Season countdown
  const daysRemaining = (() => {
    if (!seasonStartDate) return SEASON_DURATION_DAYS;
    const start = new Date(seasonStartDate);
    const now   = new Date();
    const elapsed = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, SEASON_DURATION_DAYS - elapsed);
  })();
  const isSeasonEnded = daysRemaining === 0 && !!seasonStartDate;
  const hasCrown      = inventory.includes('concurrent_crown');

  const tierRows = [
    { t: 'T1', label: 'Elite · 2000+ pts',     reward: '2000 ◈ + ★', color: 'var(--orchid)', bed: 'var(--orchid-bed)', dim: 'var(--orchid-dim)' },
    { t: 'T2', label: 'Senior · 500-1999 pts',  reward: '800 ◈',      color: 'var(--amber)',  bed: 'var(--amber-bed)',  dim: 'var(--amber-dim)' },
    { t: 'T3', label: 'Operative · 100-499 pts',reward: '300 ◈',      color: 'var(--teal)',   bed: 'var(--teal-bed)',   dim: 'var(--teal-dim)' },
    { t: 'T4', label: 'Recruit · 0-99 pts',     reward: '50 ◈',       color: 'var(--ink-05)', bed: 'var(--bg-00)',      dim: 'var(--line)' },
  ];

  return (
    <div className="scroll">

      <div className="instruction">
        <div className="lbl">▸ SEASON {String(currentSeasonId).padStart(2, '0')} FINALE</div>
        <div className="body">
          {isSeasonEnded
            ? 'Сезон завершён! Забери свои награды. Победившая фракция получает Concurrent Crown (×1.10 XP).'
            : `До конца сезона ${daysRemaining} дн. Набирай contribution очки — чем выше ранг, тем лучше награда.`}
        </div>
      </div>

      {/* Season ended claim button */}
      {isSeasonEnded && currentFaction && (
        <div className="rail-card" style={{ marginTop: 14, borderLeft: '3px solid var(--teal)', background: 'var(--teal-bed)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', color: 'var(--teal)', fontWeight: 700, textTransform: 'uppercase' as const, marginBottom: 6 }}>
            ▣ SEASON COMPLETE · YOUR TIER: T{tier}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--ink-01)', marginBottom: 10 }}>
            Reward ready: <b style={{ color: 'var(--teal)' }}>+{tierReward} ◈</b>
            {tier === 1 && !hasCrown && <span style={{ color: 'var(--orchid)' }}> + Concurrent Crown ★</span>}
          </div>
          <button
            className="btn btn-teal btn-sm"
            onClick={claimSeasonReward}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            Claim Season Reward ›
          </button>
        </div>
      )}

      {/* Personal Tier Rewards */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt">
          <span>PERSONAL · TIER REWARDS</span>
          <span className="grow" />
          {currentFaction && <span className="pill amber">YOU · T{tier}</span>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 5 }}>
          {tierRows.map((row, i) => {
            const isCurrentTier = tier === i + 1 && currentFaction;
            return (
              <div key={row.t} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 8, alignItems: 'center', padding: '6px 10px', background: isCurrentTier ? row.bed : 'var(--bg-00)', border: `1px solid ${isCurrentTier ? row.dim : 'var(--line)'}`, borderRadius: 3, fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                <span style={{ color: isCurrentTier ? row.color : 'var(--ink-05)', fontWeight: 700 }}>{isCurrentTier ? '▣ ' : ''}{row.t}{isCurrentTier ? ' · YOU' : ''}</span>
                <span style={{ color: isCurrentTier ? 'var(--ink-00)' : 'var(--ink-03)' }}>{row.label}</span>
                <span style={{ color: isCurrentTier ? row.color : 'var(--ink-04)' }}>{row.reward}</span>
              </div>
            );
          })}
        </div>
        {currentFaction && tier > 2 && !isSeasonEnded && (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', marginTop: 8, textTransform: 'uppercase' as const, textAlign: 'center' as const }}>
            CLIMB TO T{tier - 1} FOR <b style={{ color: 'var(--ink-01)' }}>+{getTierReward(tier - 1)} ◈</b>
          </div>
        )}
      </div>

      {/* Victory Artifact */}
      <div className="rail-card" style={{ marginTop: 14, borderLeft: `3px solid ${hasCrown ? 'var(--orchid)' : 'var(--line)'}` }}>
        <div className="rt">
          <span style={{ color: hasCrown ? 'var(--orchid)' : 'var(--ink-04)' }}>★ FACTION VICTORY ARTIFACT</span>
          {hasCrown && <span className="pill-tag" style={{ color: 'var(--orchid)', borderColor: 'var(--orchid-dim)', background: 'var(--orchid-bed)' }}>OWNED</span>}
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ width: 46, height: 46, background: hasCrown ? 'radial-gradient(circle, var(--orchid), var(--bg-01))' : 'var(--bg-deepwell)', border: `1px solid ${hasCrown ? 'var(--orchid)' : 'var(--line)'}`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: hasCrown ? '0 0 14px color-mix(in srgb, var(--amber-mid) 50%, transparent)' : 'none', color: hasCrown ? 'var(--ink-00)' : 'var(--ink-05)', flexShrink: 0 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 3 L14 9 L21 9 L15 13 L17 21 L12 17 L7 21 L9 13 L3 9 L10 9 Z"/>
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600, color: hasCrown ? 'var(--ink-00)' : 'var(--ink-04)', marginBottom: 2 }}>Concurrent Crown</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: hasCrown ? 'var(--orchid)' : 'var(--ink-05)', textTransform: 'uppercase' as const }}>★ RARE · SEASONAL</div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.45, marginTop: 6 }}>
              Permanent <b style={{ color: hasCrown ? 'var(--orchid)' : 'var(--ink-04)' }}>×1.10</b> XP. Для T1 членов победившей фракции.
            </div>
          </div>
        </div>
      </div>

      {/* Faction History */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt">
          <span>FACTION HISTORY</span>
          <span className="grow" />
          <span className="pill">{seasonHistory.length}</span>
        </div>
        {seasonHistory.length === 0 ? (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.06em' }}>
            No seasons completed yet
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 5, fontFamily: 'var(--font-mono)', fontSize: 10 }}>
            {(seasonHistory as import('../shared/store/types').SeasonHistoryEntry[]).slice(0, 5).map(row => (
              <div key={row.seasonId} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 8, alignItems: 'center', padding: '5px 0', borderBottom: '1px solid var(--line-soft)' }}>
                <span style={{ color: 'var(--ink-05)', fontWeight: 700 }}>S{String(row.seasonId).padStart(2, '0')}</span>
                <span style={{ color: 'var(--ink-02)' }}>{row.winnerFactionName}</span>
                <span style={{ color: row.artifactAwarded ? 'var(--orchid)' : 'var(--teal)' }}>
                  {row.artifactAwarded ? '★ crown' : `T${row.playerTier} · ${row.goldAwarded} ◈`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* How it works */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt"><span>HOW IT WORKS</span></div>
        <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 8 }}>
          {[
            { ts: '1', tag: 'JOIN',   msg: 'Выбери фракцию по специализации' },
            { ts: '2', tag: 'PLAY',   msg: 'Отвечай в категориях фракции на Арене' },
            { ts: '3', tag: 'RANK',   msg: 'Contribution = Season Ranking Points' },
            { ts: '4', tag: 'REWARD', msg: 'Топ контрибьюторы получают бонусы к офферам' },
          ].map(l => (
            <div key={l.ts} className="log sys" style={{ marginBottom: 0 }}>
              <span className="ts">{l.ts}</span>
              <span className="tag">{l.tag}</span>
              <span className="msg">{l.msg}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────
export const FactionsPage = () => (
  <PanelLayout leftLabel="My · Faction" left={<FactionsLeft />} rightLabel="Season · Rewards" right={<FactionsRight />}>
    <FactionsCenter />
  </PanelLayout>
);
