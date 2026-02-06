import { useState } from 'react';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { useGameStore } from '../shared/store/useGameStore';
import { SKILLS_CONFIG, selectSkillEffects, type SkillNode } from '../entities/skills';
import { evaluateWithOracle } from '../shared/api/oracle';
import { CATEGORY_LABELS } from '../shared/constants';

// ─────────────────────────────────────────────
// Branch color mapping (vault tokens)
// ─────────────────────────────────────────────
const BRANCH_META = {
  resume: { label: 'Resume / HR',    color: 'var(--orchid)', bed: 'var(--orchid-bed)', dim: 'var(--orchid-dim)' },
  soft:   { label: 'Soft Skills',    color: 'var(--teal)',   bed: 'var(--teal-bed)',   dim: 'var(--teal-dim)'   },
  hard:   { label: 'Hard Engineering',color: 'var(--amber)', bed: 'var(--amber-bed)',  dim: 'var(--amber-dim)'  },
} as const;


type Availability = 'unlocked' | 'available' | 'locked-deps' | 'locked-prereq' | 'locked-funds';

// ─────────────────────────────────────────────
// Left — active effects
// ─────────────────────────────────────────────
const MatrixLeft = ({ unlockedSkills }: { unlockedSkills: string[] }) => {
  const effects = selectSkillEffects(unlockedSkills);

  const rows = [
    { label: 'EXP Boost',       val: effects.expBoost > 1 ? `+${((effects.expBoost - 1) * 100).toFixed(0)}%` : '—',   active: effects.expBoost > 1 },
    { label: 'Gold Boost',      val: effects.goldBoost > 1 ? `+${((effects.goldBoost - 1) * 100).toFixed(0)}%` : '—',  active: effects.goldBoost > 1 },
    { label: 'Crypto Boost',    val: effects.cryptoBoost > 1 ? `+${((effects.cryptoBoost - 1) * 100).toFixed(0)}%` : '—', active: effects.cryptoBoost > 1 },
    { label: 'Offer Rarity',    val: effects.rarityBoost > 0 ? `+${(effects.rarityBoost * 100).toFixed(0)}%` : '—',   active: effects.rarityBoost > 0 },
    { label: 'Debt Reduction',  val: effects.techDebtReduction > 0 ? `−${effects.techDebtReduction}` : '—',           active: effects.techDebtReduction > 0 },
    { label: 'Oracle Leniency', val: effects.leniencyBoost > 0 ? `+${(effects.leniencyBoost * 100).toFixed(0)}%` : '—', active: effects.leniencyBoost > 0 },
  ];

  // Oracle Suggests — first non-unlocked skill, lowest tier first
  const nextSkill = SKILLS_CONFIG
    .slice()
    .sort((a, b) => a.tier - b.tier)
    .find(s => !unlockedSkills.includes(s.id));
  const nextMeta = nextSkill ? BRANCH_META[nextSkill.branch] : null;

  // Tier overview
  const tiers = [1, 2, 3, 4];
  const tierData = tiers.map(t => ({
    t,
    total:    SKILLS_CONFIG.filter(s => s.tier === t).length,
    unlocked: SKILLS_CONFIG.filter(s => s.tier === t && unlockedSkills.includes(s.id)).length,
  })).filter(td => td.total > 0);
  const tierColors = ['var(--amber)', 'var(--teal)', 'var(--orchid)', 'var(--rust)'];

  return (
    <div className="scroll">
      {/* Active Effects */}
      <div className="rail-card">
        <div className="rt"><span>STACKED · ALL SKILLS</span><span className="grow" /><span className="pill teal" style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}>{unlockedSkills.length} · ON</span></div>
        {rows.filter(r => r.active).length === 0 ? (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.08em' }}>No effects active yet</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 5 }}>
            {rows.filter(r => r.active).map(r => (
              <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: 10.5 }}>
                <span style={{ width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--amber)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 17 L8 12 L12 16 L21 7"/><path d="M15 7 H21 V13"/></svg>
                </span>
                <span style={{ color: 'var(--ink-02)', flex: 1, letterSpacing: '0.04em' }}>{r.label}</span>
                <span style={{ color: 'var(--amber)', fontWeight: 700 }}>{r.val}</span>
              </div>
            ))}
          </div>
        )}
        <div className="kv-grid" style={{ marginTop: 8 }}>
          {rows.filter(r => !r.active).map(r => (
            <>
              <span key={r.label + 'k'} className="k">{r.label}</span>
              <span key={r.label + 'v'} className="v" style={{ color: 'var(--ink-05)' }}>{r.val}</span>
            </>
          ))}
        </div>
      </div>

      {/* Oracle Suggests */}
      {nextSkill && nextMeta && (
        <div className="rail-card" style={{ marginTop: 14, borderLeft: '3px solid var(--amber)' }}>
          <div className="rt"><span style={{ color: 'var(--amber)' }}>▸ ORACLE SUGGESTS</span><span className="grow" /></div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600, color: 'var(--ink-00)', marginBottom: 4 }}>
            {nextSkill.name}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.45, marginBottom: 8 }}>
            {nextSkill.description} · <b style={{ color: nextMeta.color }}>{nextSkill.cost.gold} ◈</b>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', textTransform: 'uppercase' as const }}>
            T{nextSkill.tier} · {nextMeta.label}
          </div>
        </div>
      )}

      {/* Tier overview */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt"><span>TIERS · LADDER</span><span className="grow" /></div>
        <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 6, fontFamily: 'var(--font-mono)', fontSize: 10.5 }}>
          {tierData.map((td, i) => (
            <div key={td.t} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 8, alignItems: 'center', padding: '5px 8px', background: td.unlocked > 0 ? 'var(--bg-00)' : 'transparent', borderRadius: 'var(--r-sm)' }}>
              <span style={{ color: td.unlocked > 0 ? tierColors[i] : 'var(--ink-05)', fontWeight: 700 }}>T{td.t}</span>
              <div className="track" style={{ height: 4 }}>
                <div className="fill" style={{ width: `${td.total > 0 ? (td.unlocked / td.total) * 100 : 0}%`, background: tierColors[i], boxShadow: `0 0 4px ${tierColors[i]}60` }} />
              </div>
              <span style={{ color: td.unlocked > 0 ? tierColors[i] : 'var(--ink-05)' }}>{td.unlocked} / {td.total}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Branch progress */}
      {Object.entries(BRANCH_META).map(([branch, meta]) => {
        const branchUnlocked = SKILLS_CONFIG.filter(s => s.branch === branch && unlockedSkills.includes(s.id)).length;
        const branchTotal    = SKILLS_CONFIG.filter(s => s.branch === branch).length;
        return (
          <div key={branch} className="rail-card" style={{ borderLeft: `3px solid ${meta.color}`, marginTop: 8 }}>
            <div className="rt"><span style={{ color: meta.color }}>{meta.label}</span><span className="grow" /></div>
            <div className="kv-grid">
              <span className="k">Unlocked</span><span className="v">{branchUnlocked} / {branchTotal}</span>
            </div>
            <div className="track" style={{ marginTop: 6 }}>
              <div className="fill" style={{ width: `${(branchUnlocked / branchTotal) * 100}%`, background: meta.color, boxShadow: `0 0 6px ${meta.color}60` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─────────────────────────────────────────────
// Skill node card
// ─────────────────────────────────────────────


// ─────────────────────────────────────────────
// Center — spatial canvas with absolutely-positioned skill nodes and SVG edges
// ─────────────────────────────────────────────
const MatrixCenter = ({
  selectedSkill, onSelect, checkAvailability,
}: {
  selectedSkill: SkillNode | null;
  onSelect: (s: SkillNode) => void;
  checkAvailability: (s: SkillNode) => Availability;
}) => {
  const NODE_POS: Record<string, { left: number; top: number }> = {
    // Hard Engineering column (left)
    clean_architecture:      { left: 30,  top: 110 },
    system_design_mastery:   { left: 30,  top: 300 },
    performance_engineering: { left: 30,  top: 490 },
    engineering_excellence:  { left: 30,  top: 680 },
    // Soft Skills column (center)
    small_talk:              { left: 330, top: 110 },
    stress_tolerance:        { left: 330, top: 300 },
    salary_negotiation:      { left: 330, top: 490 },
    executive_presence:      { left: 330, top: 680 },
    // Resume / HR column (right)
    ats_optimization:        { left: 630, top: 110 },
    headhunter_magnet:       { left: 630, top: 300 },
    portfolio_architecture:  { left: 630, top: 490 },
    thought_leadership:      { left: 630, top: 680 },
  };

  const EDGES = [
    { from: 'clean_architecture',      to: 'system_design_mastery',   branch: 'hard'   as const },
    { from: 'system_design_mastery',   to: 'performance_engineering', branch: 'hard'   as const },
    { from: 'performance_engineering', to: 'engineering_excellence',  branch: 'hard'   as const },
    { from: 'small_talk',              to: 'stress_tolerance',        branch: 'soft'   as const },
    { from: 'stress_tolerance',        to: 'salary_negotiation',      branch: 'soft'   as const },
    { from: 'salary_negotiation',      to: 'executive_presence',      branch: 'soft'   as const },
    { from: 'ats_optimization',        to: 'headhunter_magnet',       branch: 'resume' as const },
    { from: 'headhunter_magnet',       to: 'portfolio_architecture',  branch: 'resume' as const },
    { from: 'portfolio_architecture',  to: 'thought_leadership',      branch: 'resume' as const },
  ];

  const renderEdge = (edge: typeof EDGES[0]) => {
    const src = NODE_POS[edge.from];
    const dst = NODE_POS[edge.to];
    const meta = BRANCH_META[edge.branch];
    const srcSkill = SKILLS_CONFIG.find(s => s.id === edge.from)!;
    const fromUnlocked = checkAvailability(srcSkill) !== 'locked-deps';

    const x1 = src.left + 100;
    const y1 = src.top + 105;
    const x2 = dst.left + 100;
    const y2 = dst.top;

    const path = `M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`;

    return (
      <path
        key={`${edge.from}-${edge.to}`}
        d={path}
        fill="none"
        stroke={fromUnlocked ? meta.color : 'var(--line)'}
        strokeWidth={fromUnlocked ? 1.5 : 1}
        strokeDasharray={fromUnlocked ? undefined : '4 3'}
        opacity={fromUnlocked ? 0.7 : 0.4}
      />
    );
  };

  const BRANCH_LABELS = [
    { branch: 'hard'   as const, label: 'Hard Engineering', x: 30  },
    { branch: 'soft'   as const, label: 'Soft Skills',       x: 330 },
    { branch: 'resume' as const, label: 'Resume / HR',       x: 630 },
  ];

  const skills       = useGameStore(s => s.skills);
  const level        = useGameStore(s => s.level);
  const gold         = useGameStore(s => s.gold);
  const skillProgress = useGameStore(s => s.skillProgress);

  const [shakingId, setShakingId]   = useState<string | null>(null);
  const [toastInfo, setToastInfo]   = useState<{ id: string; msg: string } | null>(null);

  // Compute branch-level pills from category skills
  const FE_CATS  = ['javascript', 'react', 'css', 'typescript', 'web_basics'];
  const BE_CATS  = ['node', 'databases', 'algorithms', 'system_design', 'architecture'];
  const SOFT_CATS = ['soft_skills', 'behavioral'];
  const maxLvl = (cats: string[]) => Math.max(1, ...cats.map(c => skills[c]?.level ?? 1));
  const feLvl   = maxLvl(FE_CATS);
  const beLvl   = maxLvl(BE_CATS);
  const softLvl = maxLvl(SOFT_CATS);

  return (
    <div style={{ flex: 1, overflow: 'auto', minHeight: 0, background: 'var(--bg-deepwell)' }}>
      {/* Page header */}
      <div style={{ padding: '14px 22px', borderBottom: '1px solid var(--bg-00)', boxShadow: 'inset 0 -1px 0 var(--line-soft)', background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))', flexShrink: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', marginBottom: 4, fontWeight: 700 }}>04 · MATRIX</div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em' }}>IT Competency Matrix</div>
        </div>
        <div style={{ display: 'flex', gap: 6, paddingBottom: 2 }}>
          <span className="pill-tag amber">FE L {feLvl}</span>
          <span className="pill-tag teal">BE L {beLvl}</span>
          <span className="pill-tag" style={{ color: 'var(--orchid)', borderColor: 'var(--orchid-dim)', background: 'var(--orchid-bed)' }}>Soft L {softLvl}</span>
        </div>
      </div>

      {/* Canvas */}
      <div style={{ overflow: 'auto', flex: 1, background: 'radial-gradient(75% 70% at 50% 45%, var(--bg-00) 0%, var(--bg-deepwell) 70%)' }}>
        <div
          style={{
            position: 'relative',
            width: 870,
            height: 760,
            margin: '0 auto',
          }}
        >
          {/* SVG edges layer */}
          <svg
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}
            viewBox="0 0 870 760"
            preserveAspectRatio="xMidYMid meet"
          >
            {EDGES.map(renderEdge)}
          </svg>

          {/* Branch labels */}
          {BRANCH_LABELS.map(({ branch, label, x }) => {
            const meta = BRANCH_META[branch];
            return (
              <div
                key={branch}
                style={{
                  position: 'absolute',
                  left: x,
                  top: 50,
                  width: 200,
                  textAlign: 'center' as const,
                  fontFamily: 'var(--font-display)',
                  fontSize: 12,
                  color: meta.color,
                  letterSpacing: '0.08em',
                  textShadow: `0 0 6px ${meta.color}60`,
                  background: `${meta.bed}CC`,
                  border: `1px solid ${meta.dim}`,
                  borderRadius: 'var(--r-sm)',
                  padding: '4px 10px',
                  backdropFilter: 'blur(4px)',
                }}
              >
                {label}
              </div>
            );
          })}

          {/* Skill nodes */}
          {SKILLS_CONFIG.map(skill => {
            const pos = NODE_POS[skill.id];
            if (!pos) return null;
            const meta = BRANCH_META[skill.branch];
            const avail = checkAvailability(skill);
            const isUnlocked = avail === 'unlocked';
            const isAvail = avail === 'available';
            const isSelected = selectedSkill?.id === skill.id;
            const progress = (skillProgress as Record<string, number>)[skill.id] ?? 0;
            const isLearning = isAvail && progress > 0;

            const isLocked = avail === 'locked-deps' || avail === 'locked-prereq' || avail === 'locked-funds';

            const handleNodeClick = () => {
              if (isLocked) {
                setShakingId(skill.id);
                setTimeout(() => setShakingId(null), 320);
                let msg = 'Unlock prerequisite first';
                if (avail === 'locked-prereq') {
                  const isPlLvl = skill.requiredCategory === 'player_level';
                  const catName = isPlLvl ? 'Level' : (CATEGORY_LABELS[skill.requiredCategory] ?? skill.requiredCategory);
                  msg = `Need ${catName} L${skill.requiredCategoryLevel}`;
                } else if (avail === 'locked-funds') {
                  msg = `Need ${skill.cost.gold - gold} ◈ more`;
                }
                setToastInfo({ id: skill.id, msg });
                setTimeout(() => setToastInfo(prev => prev?.id === skill.id ? null : prev), 1600);
              }
              onSelect(skill);
            };

            return (
              <button
                key={skill.id}
                onClick={handleNodeClick}
                style={{
                  position: 'absolute',
                  left: pos.left,
                  top: pos.top,
                  width: 200,
                  textAlign: 'left' as const,
                  cursor: 'pointer',
                  appearance: 'none' as const,
                  background: isUnlocked
                    ? `linear-gradient(180deg, ${meta.bed} 0%, var(--bg-00) 100%)`
                    : isLearning
                      ? 'linear-gradient(180deg, var(--teal-bed) 0%, var(--bg-02) 100%)'
                      : 'linear-gradient(180deg, var(--bg-03) 0%, var(--bg-02) 100%)',
                  border: `1px solid ${isUnlocked ? meta.dim : isLearning ? 'var(--teal-dim)' : isSelected ? `${meta.color}60` : 'var(--line)'}`,
                  borderRadius: 'var(--r-md)',
                  padding: '12px 14px',
                  boxShadow: isUnlocked
                    ? `inset 0 1px 0 var(--line-strong), 0 0 0 1px ${meta.color}30, 0 0 18px ${meta.color}25, 0 4px 10px rgba(0,0,0,0.4)`
                    : isLearning
                      ? 'inset 0 1px 0 var(--teal-bed), 0 0 0 1px var(--teal-dim), 0 0 12px var(--teal-bed), 0 4px 10px rgba(0,0,0,0.4)'
                      : `inset 0 1px 0 var(--bg-04), 0 4px 10px rgba(0,0,0,0.4)`,
                  opacity: (avail === 'locked-deps' || avail === 'locked-prereq') ? 0.5 : 1,
                  transition: shakingId === skill.id ? 'none' : '140ms ease',
                  animation: shakingId === skill.id ? 'shake 300ms ease' : undefined,
                  zIndex: isSelected ? 2 : 1,
                  overflow: 'visible',
                }}
              >
                {/* Lock toast overlay */}
                {toastInfo?.id === skill.id && (
                  <div style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 6px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'var(--bg-00)',
                    border: '1px solid var(--rust)',
                    borderRadius: 'var(--r-sm)',
                    padding: '4px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 9.5,
                    letterSpacing: '0.06em',
                    color: 'var(--rust)',
                    whiteSpace: 'nowrap' as const,
                    zIndex: 10,
                    pointerEvents: 'none',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
                    animation: 'fadeInUp 180ms ease',
                  }}>
                    🔒 {toastInfo.msg}
                  </div>
                )}

                {/* Head: glyph + name */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 'var(--r-sm)', flexShrink: 0,
                    background: isUnlocked ? meta.bed : isLearning ? 'var(--teal-bed)' : 'var(--bg-01)',
                    border: `1px solid ${isUnlocked ? meta.dim : isLearning ? 'var(--teal-dim)' : 'var(--line-strong)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: isUnlocked ? meta.color : isLearning ? 'var(--teal)' : 'var(--ink-03)',
                    boxShadow: isUnlocked ? `inset 0 1px 0 ${meta.color}40` : isLearning ? 'inset 0 1px 0 var(--teal-dim)' : 'none',
                  }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 14 }}>
                      {isLearning ? '◐' : skill.branch === 'resume' ? '◈' : skill.branch === 'soft' ? '◉' : '◆'}
                    </span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 600, color: isUnlocked ? meta.color : 'var(--ink-00)', lineHeight: 1.2, marginBottom: 2 }}>{skill.name}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase' as const, color: 'var(--ink-05)' }}>T{skill.tier} · {meta.label.split('/')[0].trim()}</div>
                  </div>
                </div>

                {/* Description */}
                <div style={{ fontSize: 10.5, color: 'var(--ink-04)', lineHeight: 1.4, marginBottom: 8, maxHeight: '2.8em', overflow: 'hidden' }}>
                  {skill.description}
                </div>

                {/* Learning progress bar */}
                {isLearning && (
                  <div style={{ marginBottom: 6 }}>
                    <div style={{ height: 4, background: 'var(--bg-deepwell)', borderRadius: 99, overflow: 'hidden', border: '1px solid var(--teal-dim)' }}>
                      <div style={{ height: '100%', width: `${Math.min((progress / skill.cost.gold) * 100, 100)}%`, background: 'var(--teal)', boxShadow: '0 0 6px var(--teal)', transition: '300ms ease' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--teal)', marginTop: 2, letterSpacing: '0.06em' }}>
                      <span>◐ LEARNING</span>
                      <span>{progress} / {skill.cost.gold} ◈</span>
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9, textTransform: 'uppercase' as const }}>
                  {isUnlocked ? (
                    <span style={{ color: meta.color, letterSpacing: '0.1em' }}>▣ ACTIVE</span>
                  ) : isLearning ? (
                    <span style={{ color: 'var(--teal)', letterSpacing: '0.06em' }}>Click to contribute ◈</span>
                  ) : isAvail ? (
                    isSelected
                      ? <span style={{ color: meta.color, letterSpacing: '0.06em' }}>① Theory → ② Challenge → ③ Unlock</span>
                      : <span style={{ color: 'var(--ink-04)' }}>{skill.cost.gold} ◈</span>
                  ) : (
                    <span style={{ color: 'var(--ink-05)' }}>
                      {avail === 'locked-funds'
                        ? 'insufficient ◈'
                        : avail === 'locked-prereq'
                          ? skill.requiredCategory === 'player_level'
                            ? `Lvl ${level}/${skill.requiredCategoryLevel}`
                            : `${skill.requiredCategory} L${skills[skill.requiredCategory]?.level ?? 1}/${skill.requiredCategoryLevel}`
                          : 'prereq required'}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile CTA to open right drawer when a skill is selected */}
      <style>{`
        @media (min-width: 1181px) { .mobile-skill-cta { display: none !important; } }
      `}</style>
      {selectedSkill && (
        <button
          className="btn btn-amber btn-tall mobile-skill-cta"
          style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 100, boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
          onClick={() => {
            const btn = document.querySelector('.drawer-toggle.right') as HTMLButtonElement;
            if (btn) btn.click();
          }}
        >
          View Skill Details ›
        </button>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// Right — skill detail + unlock flow
// ─────────────────────────────────────────────
const MatrixRight = ({
  skill, availability, unlockedSkills,
}: {
  skill:          SkillNode | null;
  availability:   Availability;
  unlockedSkills: string[];
}) => {
  const gold               = useGameStore(s => s.gold);
  const level              = useGameStore(s => s.level);
  const skills             = useGameStore(s => s.skills);
  const skillProgress      = useGameStore(s => s.skillProgress);
  const activeProviders    = useGameStore(s => s.activeProviders);
  const providerKeys       = useGameStore(s => s.providerKeys);
  const providers          = useGameStore(s => s.providers);
  const unlockSkill        = useGameStore(s => s.actions.unlockSkill);
  const contributeToSkill  = useGameStore(s => s.actions.contributeToSkill);

  const [tab,             setTab]             = useState<'theory' | 'challenge'>('theory');
  const [contributeAmt,   setContributeAmt]   = useState<string>('');
  const [userAnswer,  setUserAnswer]  = useState('');
  const [isGrading,   setIsGrading]   = useState(false);
  const [gradeResult, setGradeResult] = useState<{ score: number; feedback: string; passed: boolean } | null>(null);
  const [gradeError,  setGradeError]  = useState<string | null>(null);

  // Reset state when skill changes
  const resetChallenge = () => { setUserAnswer(''); setGradeResult(null); setGradeError(null); setIsGrading(false); setTab('theory'); };

  const handleGrade = async () => {
    if (!skill || !userAnswer.trim()) return;
    setIsGrading(true); setGradeError(null); setGradeResult(null);
    try {
      const result = await evaluateWithOracle(
        skill.curriculum.challengeQuestion,
        'An elegant, technically sound engineering solution explaining core concepts clearly.',
        userAnswer, activeProviders, providerKeys, providers,
      );
      const passed = result.score >= 80;
      setGradeResult({ score: result.score, feedback: result.feedback || 'No feedback.', passed });
      if (passed) unlockSkill(skill.id);
    } catch {
      setGradeError('All Oracle connections failed. Check provider settings or use QA bypass.');
    } finally {
      setIsGrading(false);
    }
  };

  const handleQABypass = () => {
    if (!skill) return;
    unlockSkill(skill.id);
    setGradeResult({ score: 100, feedback: '[QA BYPASS] Unlocked instantly.', passed: true });
  };

  if (!skill) {
    return (
      <div className="scroll">
        <div className="instruction" style={{ marginBottom: 14 }}>
          <div className="lbl">▸ КАК РАБОТАЕТ MATRIX</div>
          <div className="body">
            Кликни на навык в центре, чтобы увидеть детали и разблокировать его. Каждый навык дает постоянный бафф — EXP boost, снижение Tech Debt, более редкие офферы.
          </div>
        </div>
        <div className="rail-card" style={{ marginBottom: 10 }}>
          <div className="rt"><span style={{ color: 'var(--amber)' }}>▸ ЧТО ДЕЛАЕТ КЛИК</span></div>
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 8 }}>
            {[
              { ts: '1', tag: 'ВЫБОР',    msg: 'Кликни на навык — появятся детали и цена разблокировки' },
              { ts: '2', tag: 'ТЕОРИЯ',   msg: 'Читай контент (лекция, статьи) по теме навыка' },
              { ts: '3', tag: 'ЗАДАНИЕ',  msg: 'Ответь на challenge-вопрос — Oracle оценит ответ' },
              { ts: '4', tag: '≥80%',     msg: 'Если оценка ≥80 — навык открывается и бафф активен' },
            ].map(l => (
              <div key={l.ts} className="log sys" style={{ marginBottom: 0 }}>
                <span className="ts">{l.ts}</span>
                <span className="tag">{l.tag}</span>
                <span className="msg">{l.msg}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rail-card">
          <div className="rt"><span>ТРЕБОВАНИЯ</span></div>
          <div className="kv-grid">
            <span className="k">Цена</span>      <span className="v">◈ Gold</span>
            <span className="k">Oracle</span>    <span className="v">нужен API-ключ</span>
            <span className="k">Bypass</span>    <span className="v">QA-кнопка для тестов</span>
          </div>
        </div>
      </div>
    );
  }

  const meta      = BRANCH_META[skill.branch];
  const isUnlocked = availability === 'unlocked';
  const isAvailable = availability === 'available';
  const isPlayerLevel = skill.requiredCategory === 'player_level';
  const userCatLvl = isPlayerLevel ? level : (skills[skill.requiredCategory]?.level ?? 1);
  const catLabel = isPlayerLevel ? 'Player Level' : (CATEGORY_LABELS[skill.requiredCategory] ?? skill.requiredCategory);

  return (
    <div className="scroll" key={skill.id}>
      {/* Skill header */}
      <div className="rail-card" style={{ borderLeft: `3px solid ${meta.color}` }}>
        <div className="rt">
          <span style={{ color: meta.color }}>{meta.label}</span>
          <span className="grow" />
          <span className="pill-tag" style={{ color: meta.color, borderColor: meta.dim, background: meta.bed }}>Tier {skill.tier}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 700, color: 'var(--ink-00)', marginBottom: 4 }}>
          {skill.name}
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.55, marginBottom: 8 }}>
          {skill.description}
        </div>
        {isUnlocked && <span className="stamp approved" style={{ fontSize: 9 }}>Active</span>}
      </div>

      {/* Requirements */}
      {!isUnlocked && (
        <div className="rail-card">
          <div className="rt"><span>Requirements</span></div>
          <div className="kv-grid">
            <span className="k">Gold</span>
            <span className={`v${gold >= skill.cost.gold ? ' teal' : ' rust'}`}>{skill.cost.gold} ◈ {gold >= skill.cost.gold ? '✓' : `(have ${gold})`}</span>
            <span className="k">{catLabel} Lvl</span>
            <span className={`v${userCatLvl >= skill.requiredCategoryLevel ? ' teal' : ' rust'}`}>
              {userCatLvl} / {skill.requiredCategoryLevel} {userCatLvl >= skill.requiredCategoryLevel ? '✓' : ''}
            </span>
          </div>
          {userCatLvl < skill.requiredCategoryLevel && (
            <div style={{ marginTop: 8 }}>
              <div className="track" style={{ height: 3, marginBottom: 5 }}>
                <div className="fill" style={{ width: `${Math.min(100, (userCatLvl / skill.requiredCategoryLevel) * 100)}%`, background: 'var(--rust)', boxShadow: 'none' }} />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em' }}>
                {isPlayerLevel ? 'Keep playing Arena to level up' : `Answer ${catLabel} questions in Arena to level up`}
              </div>
            </div>
          )}
          {skill.dependencies.length > 0 && (
            <div style={{ marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.06em' }}>
              Requires: {skill.dependencies.map(dep => {
                const node = SKILLS_CONFIG.find(s => s.id === dep);
                const done = unlockedSkills.includes(dep);
                return <span key={dep} style={{ color: done ? 'var(--teal)' : 'var(--rust)', marginRight: 6 }}>{node?.name ?? dep}</span>;
              })}
            </div>
          )}
        </div>
      )}

      {/* Contribute — spread cost over sessions */}
      {isAvailable && !isUnlocked && (() => {
        const invested = (skillProgress as Record<string, number>)[skill.id] ?? 0;
        const remaining = skill.cost.gold - invested;
        const pct = Math.round((invested / skill.cost.gold) * 100);
        return (
          <div className="rail-card" style={{ borderLeft: '3px solid var(--teal)' }}>
            <div className="rt">
              <span style={{ color: 'var(--teal)' }}>◐ CONTRIBUTE · PARTIAL PAY</span>
              <span className="grow" />
              {invested > 0 && <span className="pill-tag" style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}>LEARNING</span>}
            </div>
            <div className="kv-grid" style={{ marginBottom: 8 }}>
              <span className="k">Invested</span>
              <span className="v" style={{ color: 'var(--teal)' }}>{invested} ◈</span>
              <span className="k">Remaining</span>
              <span className="v" style={{ color: remaining === 0 ? 'var(--teal)' : 'var(--ink-02)' }}>{remaining} ◈</span>
            </div>
            {invested > 0 && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ height: 4, background: 'var(--bg-deepwell)', borderRadius: 99, overflow: 'hidden', border: '1px solid var(--teal-dim)' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: 'var(--teal)', boxShadow: '0 0 6px var(--teal)', transition: '300ms ease' }} />
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--teal)', marginTop: 2 }}>{pct}% funded</div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' as const }}>
              {[100, 500, Math.min(remaining, gold)].filter((v, i, a) => v > 0 && a.indexOf(v) === i).map(amount => (
                <button
                  key={amount}
                  className="btn btn-sm"
                  style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}
                  onClick={() => contributeToSkill(skill.id, amount)}
                  disabled={gold < amount}
                >
                  +{amount} ◈
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={Math.min(remaining, gold)}
                value={contributeAmt}
                onChange={e => setContributeAmt(e.target.value)}
                placeholder="custom ◈"
                style={{
                  width: 80,
                  padding: '3px 6px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  background: 'var(--bg-00)',
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--r-sm)',
                  color: 'var(--ink-02)',
                  outline: 'none',
                }}
              />
              <button
                className="btn btn-sm"
                style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}
                onClick={() => {
                  const v = parseInt(contributeAmt, 10);
                  if (v > 0) { contributeToSkill(skill.id, v); setContributeAmt(''); }
                }}
                disabled={!contributeAmt || parseInt(contributeAmt, 10) <= 0 || gold < parseInt(contributeAmt, 10)}
              >
                Contribute
              </button>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', marginTop: 8, letterSpacing: '0.06em' }}>
              Balance: {gold} ◈ · Progress saved between sessions
            </div>
          </div>
        );
      })()}

      {/* Theory / Challenge tabs */}
      {(isUnlocked || isAvailable) && (
        <>
          <div className="seg" style={{ width: '100%', marginBottom: 12 }}>
            <button className={tab === 'theory' ? 'on' : ''} onClick={() => setTab('theory')} style={{ flex: 1 }}>Theory</button>
            <button className={tab === 'challenge' ? 'on' : ''} onClick={() => { setTab('challenge'); resetChallenge(); }} style={{ flex: 1 }}>Challenge</button>
          </div>

          {tab === 'theory' && (
            <div className="instruction">
              <div className="lbl">{skill.name} · Theory</div>
              <div className="body">{skill.curriculum.summary}</div>
              {skill.curriculum.links.map(link => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--amber)', letterSpacing: '0.06em' }}>
                  → {link.title}
                </a>
              ))}
            </div>
          )}

          {tab === 'challenge' && !isUnlocked && (
            <div>
              <div className="t-eyebrow" style={{ marginBottom: 8 }}>Oracle Challenge</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-02)', marginBottom: 10, lineHeight: 1.5 }}>
                {skill.curriculum.challengeQuestion}
              </div>
              {!gradeResult ? (
                <>
                  <textarea
                    value={userAnswer}
                    onChange={e => setUserAnswer(e.target.value)}
                    placeholder="Your answer..."
                    style={{
                      width: '100%', minHeight: 120,
                      background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                      borderRadius: 'var(--r-sm)', padding: '10px 12px',
                      fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-01)', lineHeight: 1.5,
                      resize: 'vertical', outline: 'none', boxSizing: 'border-box' as const, marginBottom: 8,
                    }}
                  />
                  {gradeError && (
                    <div className="verdict-box crit" style={{ marginBottom: 8 }}>
                      <div className="k">Error</div>
                      <div className="v rust" style={{ fontSize: 11 }}>{gradeError}</div>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-amber btn-sm" onClick={handleGrade} disabled={isGrading || !userAnswer.trim()} style={{ flex: 1, justifyContent: 'center' }}>
                      {isGrading ? 'Grading...' : 'Submit to Oracle'}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={handleQABypass} title="QA Bypass">
                      QA
                    </button>
                  </div>
                </>
              ) : (
                <div className={`verdict-box${gradeResult.passed ? '' : ' crit'}`}>
                  <div className="k">Oracle Score · {gradeResult.score}</div>
                  <div className="v" style={{ fontSize: 12, lineHeight: 1.5 }}>{gradeResult.feedback}</div>
                  {gradeResult.passed && <div style={{ marginTop: 8 }}><span className="stamp approved" style={{ fontSize: 9 }}>Skill Unlocked</span></div>}
                  {!gradeResult.passed && (
                    <button className="btn btn-ghost btn-sm" onClick={() => { setGradeResult(null); setUserAnswer(''); }} style={{ marginTop: 8 }}>
                      Try Again
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {isUnlocked && (
            <div className="verdict-box" style={{ marginTop: 8 }}>
              <div className="k">Active Effect</div>
              <div className="v teal">{skill.effect.type.replace(/_/g, ' ')} · +{skill.effect.value}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────
export const TalentsPage = () => {
  const unlockedSkills = useGameStore(s => s.unlockedSkills);
  const gold           = useGameStore(s => s.gold);
  const level          = useGameStore(s => s.level);
  const skills         = useGameStore(s => s.skills);

  const [selectedSkill, setSelectedSkill] = useState<SkillNode | null>(null);

  const checkAvailability = (skill: SkillNode): Availability => {
    if (unlockedSkills.includes(skill.id)) return 'unlocked';
    const hasDeps = skill.dependencies.every(d => unlockedSkills.includes(d));
    if (!hasDeps) return 'locked-deps';
    const userCatLvl = skill.requiredCategory === 'player_level' ? level : (skills[skill.requiredCategory]?.level ?? 1);
    if (userCatLvl < skill.requiredCategoryLevel) return 'locked-prereq';
    return gold >= skill.cost.gold ? 'available' : 'locked-funds';
  };

  return (
    <PanelLayout
      leftLabel="Matrix · Effects"
      rightLabel="Skill · Detail"
      left={<MatrixLeft unlockedSkills={unlockedSkills} />}
      right={
        <MatrixRight
          skill={selectedSkill}
          availability={selectedSkill ? checkAvailability(selectedSkill) : 'locked-deps'}
          unlockedSkills={unlockedSkills}
        />
      }
    >
      <MatrixCenter
        selectedSkill={selectedSkill}
        onSelect={skill => setSelectedSkill(prev => prev?.id === skill.id ? null : skill)}
        checkAvailability={checkAvailability}
      />
    </PanelLayout>
  );
};
