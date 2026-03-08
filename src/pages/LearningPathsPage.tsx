import { useState } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { LEARNING_PATHS } from '../features/learning-paths/data/paths';
import { PATH_POOL_BIASES } from '../shared/constants/learningPaths';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import type { LearningPath } from '../shared/types';

// Pick a color per path based on first category
const pathColor = (path: LearningPath) => {
  const cat = path.milestones[0]?.categories[0] ?? '';
  if (cat === 'css' || cat === 'react' || cat === 'javascript' || cat === 'typescript') return { color: 'var(--amber)', bed: 'var(--amber-bed)', dim: 'var(--amber-dim)' };
  if (cat === 'architecture' || cat === 'algorithms' || cat === 'databases') return { color: 'var(--teal)', bed: 'var(--teal-bed)', dim: 'var(--teal-dim)' };
  if (cat === 'devops') return { color: 'var(--rust)', bed: 'var(--rust-bed)', dim: 'var(--rust-dim)' };
  return { color: 'var(--orchid)', bed: 'var(--orchid-bed)', dim: 'var(--orchid-dim)' };
};

// ─────────────────────────────────────────────
// Left — Active Path Detail
// ─────────────────────────────────────────────
const PathsLeft = ({ activePath, completed, pathStreak }: { activePath: LearningPath | null; completed: number; pathStreak: number }) => {
  const streak = useGameStore(s => s.streak);
  const col = activePath ? pathColor(activePath) : null;
  const currentMilestone = activePath?.milestones[completed];
  const [showHelp, setShowHelp] = useState(false);

  if (!activePath) {
    return (
      <div className="scroll">
        <div className="instruction" style={{ cursor: 'pointer' }} onClick={() => setShowHelp(!showHelp)}>
          <div className="lbl" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
            <span>{showHelp ? '▾' : '▸'} Active · Path</span>
            <span style={{ fontSize: 9, opacity: 0.6 }}>{showHelp ? '[ COLLAPSE ]' : '[ EXPAND ]'}</span>
          </div>
          {showHelp && (
            <div className="body" style={{ marginTop: 8 }} onClick={e => e.stopPropagation()}>
              Нет активного пути. Выбери путь из библиотеки ниже — Арена начнёт смещать вопросы к теме курса.
            </div>
          )}
        </div>
        <div style={{ padding: '20px 14px', textAlign: 'center' as const, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.14em', textTransform: 'uppercase' as const }}>
          NO ACTIVE PATH
        </div>
      </div>
    );
  }

  return (
    <div className="paths-main">
      <div className="paths-scroll">

        {/* Current milestone */}
        <div style={{ padding: 14, borderBottom: '1px solid var(--bg-00)', boxShadow: 'inset 0 -1px 0 var(--line-soft)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: col?.color ?? 'var(--ink-04)', marginBottom: 8 }}>
            TODAY · MILESTONE {completed + 1} / {activePath.milestones.length}
          </div>
          {currentMilestone ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600, color: 'var(--ink-00)' }}>
                  {currentMilestone.title}
                </div>
                {currentMilestone.capstone && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 7.5, fontWeight: 700, letterSpacing: '0.18em', color: 'var(--bg-00)', background: 'var(--amber)', padding: '2px 5px', borderRadius: 2 }}>★</span>
                )}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.06em', color: 'var(--ink-04)', marginBottom: currentMilestone.capstone ? 4 : 10, textTransform: 'uppercase' as const }}>
                Score ≥ {currentMilestone.requiredScore} · +{currentMilestone.reward} ◈
              </div>
              {currentMilestone.capstone && (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--amber)', marginBottom: 8 }}>
                  +500 ₿ · ARTIFACT ROLL
                </div>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 4 }}>
                {currentMilestone.categories.map(cat => (
                  <span key={cat} className="pill-tag" style={{ color: col?.color, borderColor: col?.dim, background: col?.bed }}>{cat}</span>
                ))}
              </div>
            </>
          ) : (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--teal)', letterSpacing: '0.08em' }}>
              ALL MILESTONES COMPLETE ✓
            </div>
          )}
        </div>

        {/* Path Buff */}
        <div style={{ padding: 14, borderBottom: '1px solid var(--bg-00)', boxShadow: 'inset 0 -1px 0 var(--line-soft)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 8 }}>
            PATH BUFF · ACTIVE
          </div>
          <div style={{ background: 'var(--bg-00)', border: `1px solid ${col?.dim ?? 'var(--teal-dim)'}`, borderRadius: 'var(--r-sm)', padding: '10px 12px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', color: col?.color ?? 'var(--teal)', fontWeight: 700, textTransform: 'uppercase' as const, marginBottom: 6 }}>
              ▣ ARENA POOL BIAS · ACTIVE
            </div>
            {activePath && PATH_POOL_BIASES[activePath.id] ? (
              <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 3, fontFamily: 'var(--font-mono)', fontSize: 10.5 }}>
                {Object.entries(PATH_POOL_BIASES[activePath.id]).map(([cat, mult]) => (
                  <div key={cat} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em', textTransform: 'uppercase' as const }}>{cat}</span>
                    <span style={{ color: col?.color ?? 'var(--teal)', fontWeight: 700 }}>×{mult.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.08em' }}>
                No bias data
              </div>
            )}
          </div>
        </div>

        {/* Path Streak */}
        <div style={{ padding: 14, borderBottom: '1px solid var(--bg-00)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: col?.color ?? 'var(--teal)', marginBottom: 8 }}>
            STREAK · PATH
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, color: col?.color ?? 'var(--teal)', textShadow: `0 0 10px ${col?.color ?? 'var(--teal)'}60`, lineHeight: 1 }}>
              {pathStreak}
            </div>
            <div style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', textTransform: 'uppercase' as const }}>
              <div style={{ marginBottom: 2 }}>CONSECUTIVE DAYS</div>
              <div style={{ color: pathStreak > 0 ? 'var(--teal)' : 'var(--ink-05)' }}>+50 ◈ / DAY</div>
            </div>
          </div>
          {/* Mini pip track */}
          <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' as const }}>
            {Array.from({ length: Math.max(7, pathStreak + 1) }, (_, i) => (
              <div
                key={i}
                style={{
                  width: 7, height: 7,
                  borderRadius: '50%',
                  background: i < pathStreak ? (col?.color ?? 'var(--teal)') : 'var(--bg-deepwell)',
                  border: `1px solid ${i < pathStreak ? (col?.dim ?? 'var(--teal-dim)') : 'var(--line-soft)'}`,
                  boxShadow: i === pathStreak - 1 && pathStreak > 0 ? `0 0 5px ${col?.color ?? 'var(--teal)'}` : 'none',
                }}
              />
            ))}
          </div>
        </div>

        {/* Global daily streak */}
        <div style={{ padding: 14 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 8 }}>
            STREAK · DAILY
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--teal)', textShadow: '0 0 8px color-mix(in srgb, var(--amber-mid) 40%, transparent)', lineHeight: 1 }}>
              {streak}
            </div>
            <div style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', textTransform: 'uppercase' as const }}>
              <div>CONSECUTIVE DAYS</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Right — Tips + History
// ─────────────────────────────────────────────
const PathsRight = ({ progressMap }: { progressMap: Record<string, number> }) => {
  const completedPaths = LEARNING_PATHS.filter(p => (progressMap[p.id] ?? 0) >= p.milestones.length);
  const totalCapstones = LEARNING_PATHS.reduce((sum, p) => sum + (progressMap[p.id] ?? 0), 0);
  const totalBonusGold = LEARNING_PATHS.reduce((sum, p) => {
    const done = progressMap[p.id] ?? 0;
    return sum + p.milestones.slice(0, done).reduce((s, m) => s + m.reward, 0);
  }, 0);
  const activePath = LEARNING_PATHS.find(p => p.milestones.length > (progressMap[p.id] ?? 0) && (progressMap[p.id] ?? 0) > 0);
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="scroll">

      <div className="instruction" style={{ cursor: 'pointer' }} onClick={() => setShowHelp(!showHelp)}>
        <div className="lbl" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
          <span>{showHelp ? '▾' : '▸'} HOW PATHS WORK</span>
          <span style={{ fontSize: 9, opacity: 0.6 }}>{showHelp ? '[ COLLAPSE ]' : '[ EXPAND ]'}</span>
        </div>
        {showHelp && (
          <div className="body" style={{ marginTop: 8 }} onClick={e => e.stopPropagation()}>
            Активный путь <em>смещает</em> пул вопросов на Арене в сторону темы курса. Прогресс сохраняется. <em>Только 1 path активен</em> одновременно.
          </div>
        )}
      </div>

      {/* Oracle Recommends */}
      {activePath && (
        <div className="rail-card" style={{ marginTop: 14, borderLeft: '3px solid var(--amber)' }}>
          <div className="rt"><span style={{ color: 'var(--amber)' }}>▸ NEXT UP</span></div>
          <div style={{ fontSize: 12, color: 'var(--ink-01)', lineHeight: 1.45 }}>
            После текущего пути попробуй другие темы — слабые категории ограничивают оффер-ранги.
          </div>
        </div>
      )}

      {/* Completed paths */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt">
          <span>COMPLETED · LIFETIME</span>
          <span className="grow" />
          <span className="pill">{completedPaths.length}</span>
        </div>
        {completedPaths.length === 0 ? (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.08em' }}>
            No paths completed yet
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 6 }}>
            {completedPaths.map(p => (
              <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, alignItems: 'center', padding: '6px 10px', background: 'var(--teal-bed)', border: '1px solid var(--teal-dim)', borderRadius: 'var(--r-sm)' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-01)' }}>{p.title}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--teal)', fontWeight: 700 }}>✓ DONE</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Earned milestones */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt"><span>EARNED · MILESTONES</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 10px', fontFamily: 'var(--font-mono)', fontSize: 10.5 }}>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Milestones cleared</span>
          <span style={{ color: 'var(--ink-01)', fontWeight: 700 }}>{totalCapstones}</span>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Bonus ◈</span>
          <span style={{ color: 'var(--amber)', fontWeight: 700 }}>+{totalBonusGold}</span>
        </div>
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────
export const LearningPathsPage = () => {
  const activeLearningPathId  = useGameStore(s => s.activeLearningPathId);
  const learningPathProgress  = useGameStore(s => s.learningPathProgress);
  const pathStreaks            = useGameStore(s => s.pathStreaks);
  const setActiveLearningPath = useGameStore(s => s.actions.setActiveLearningPath);
  const advanceLearningPath   = useGameStore(s => s.actions.advanceLearningPath);
  const setSelectedCategories = useGameStore(s => s.actions.setSelectedCategories);
  const setCurrentView        = useGameStore(s => s.actions.setCurrentView);

  const activePath      = LEARNING_PATHS.find(p => p.id === activeLearningPathId) ?? null;
  const activeCompleted = activePath ? (learningPathProgress[activePath.id] ?? 0) : 0;
  const activeStreak    = activePath ? (pathStreaks[activePath.id] ?? 0) : 0;

  const handleStart    = (path: LearningPath) => setActiveLearningPath(path.id);
  const handleContinue = (path: LearningPath) => {
    const completed  = learningPathProgress[path.id] ?? 0;
    const milestone  = path.milestones[completed];
    if (milestone) { setSelectedCategories(milestone.categories); setCurrentView('arena'); }
  };
  const archiveLogs   = useGameStore(s => s.archiveLogs);

  const handleMarkDone = (isCapstone = false) => {
    if (!activePath) return;
    advanceLearningPath(activePath.id, isCapstone);
  };

  return (
    <PanelLayout
      leftLabel={activePath ? `Active · ${activeCompleted}/${activePath.milestones.length}` : 'Active · Path'}
      leftSub={activePath ? activePath.title.split(' ')[0] : undefined}
      rightLabel="Path · Notes"
      rightSub="tips"
      left={<PathsLeft activePath={activePath} completed={activeCompleted} pathStreak={activeStreak} />}
      right={<PathsRight progressMap={learningPathProgress} />}
    >
      <div style={{ display: 'flex', flexDirection: 'column' as const, height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>

        {/* Header */}
        <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--bg-00)', background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))', flexShrink: 0, display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', marginBottom: 4, fontWeight: 700 }}>07 · PATHS</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em' }}>Learning Paths</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginTop: 2 }}>
              структурированные курсы · реальные milestone-награды · <span style={{ color: 'var(--amber)' }}>active path</span> двигает Арену
            </div>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 22 }}>

          {/* ── Active Path Detail ── */}
          {activePath && (
            <div style={{ marginBottom: 30 }}>
              {/* Active path hero card */}
              <div style={{
                position: 'relative' as const,
                background: `linear-gradient(180deg, ${pathColor(activePath).bed} 0%, var(--bg-01) 100%)`,
                border: `1px solid ${pathColor(activePath).dim}`,
                borderRadius: 'var(--r-md)',
                padding: '18px 20px',
                marginBottom: 14,
                overflow: 'hidden',
                boxShadow: `0 0 0 1px ${pathColor(activePath).color}20, inset 0 1px 0 var(--bg-04)`,
              }}>
                <div style={{ position: 'absolute' as const, top: 0, right: 0, width: 100, height: 100, background: `radial-gradient(circle at top right, ${pathColor(activePath).color} 0%, transparent 70%)`, opacity: 0.15, pointerEvents: 'none' as const }} />
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: pathColor(activePath).color, fontWeight: 700, marginBottom: 4 }}>
                  ▼ ACTIVE · IN PROGRESS
                </div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em', marginBottom: 8 }}>
                  {activePath.title}
                </div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-03)', lineHeight: 1.5, marginBottom: 16 }}>
                  {activePath.description}
                </div>

                {/* Milestone timeline */}
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 14, overflowX: 'auto' as const, paddingBottom: 4 }}>
                  {activePath.milestones.map((m, i) => {
                    const done    = i < activeCompleted;
                    const current = i === activeCompleted;
                    return (
                      <div key={m.id} style={{ display: 'flex', flexDirection: 'column' as const, alignItems: 'center', gap: 4, flexShrink: 0 }}>
                        <div style={{
                          width: current ? 14 : 10, height: current ? 14 : 10,
                          borderRadius: '50%',
                          background: done ? pathColor(activePath).color : current ? pathColor(activePath).color : 'var(--line-soft)',
                          border: `1px solid ${done || current ? pathColor(activePath).dim : 'var(--line)'}`,
                          boxShadow: current ? `0 0 8px ${pathColor(activePath).color}` : 'none',
                          transition: '120ms ease',
                        }} />
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 7.5, letterSpacing: '0.1em', color: current ? pathColor(activePath).color : done ? 'var(--ink-04)' : 'var(--ink-05)', textTransform: 'uppercase' as const, whiteSpace: 'nowrap' as const }}>
                          M{i + 1}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Current milestone card */}
                {(() => {
                  const m = activePath.milestones[activeCompleted];
                  if (!m) return null;
                  const isCapstone = !!m.capstone;
                  // For capstone: check if player has a qualifying archive entry in this milestone's categories
                  const capstoneQualified = isCapstone && archiveLogs.some(
                    log => m.categories.includes(log.category ?? '') && log.score >= m.requiredScore
                  );
                  const col = pathColor(activePath);
                  return (
                    <div style={{
                      background: isCapstone ? 'linear-gradient(135deg, var(--amber-bed) 0%, var(--bg-00) 100%)' : 'var(--bg-00)',
                      border: `1px solid ${isCapstone ? 'var(--amber-dim)' : col.dim}`,
                      borderRadius: 'var(--r-sm)',
                      padding: '12px 14px',
                      marginBottom: 14,
                      position: 'relative' as const,
                      overflow: 'hidden',
                    }}>
                      {isCapstone && (
                        <div style={{ position: 'absolute' as const, top: 0, right: 0, background: 'var(--amber)', color: 'var(--bg-00)', fontFamily: 'var(--font-mono)', fontSize: 7.5, fontWeight: 700, letterSpacing: '0.18em', padding: '3px 8px', borderBottomLeftRadius: 'var(--r-sm)' }}>
                          ★ CAPSTONE
                        </div>
                      )}
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: isCapstone ? 'var(--amber)' : col.color, fontWeight: 700, marginBottom: 4 }}>
                        {isCapstone ? '▸ CAPSTONE EVENT · FINAL' : `▸ NEXT MILESTONE · M${activeCompleted + 1}`}
                      </div>
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600, color: 'var(--ink-00)', marginBottom: 4 }}>
                        {m.title}
                      </div>
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-03)', marginBottom: 8 }}>
                        {m.description}
                      </div>
                      <div style={{ display: 'flex', gap: 12, fontFamily: 'var(--font-mono)', fontSize: 10, flexWrap: 'wrap' as const }}>
                        <span style={{ color: 'var(--ink-04)' }}>Score ≥ <b style={{ color: 'var(--ink-01)' }}>{m.requiredScore}</b></span>
                        <span style={{ color: 'var(--ink-04)' }}>Reward <b style={{ color: isCapstone ? 'var(--amber)' : col.color }}>+{m.reward} ◈</b></span>
                        {isCapstone && <>
                          <span style={{ color: 'var(--ink-04)' }}>Bonus <b style={{ color: 'var(--teal)' }}>+500 ₿</b></span>
                          <span style={{ color: 'var(--ink-04)' }}>Artifact <b style={{ color: 'var(--orchid)' }}>Roll 🎲</b></span>
                        </>}
                      </div>
                      {isCapstone && !capstoneQualified && (
                        <div style={{ marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--amber)', letterSpacing: '0.06em' }}>
                          ⚠ Нужно ответить на вопрос в Арене (score ≥ {m.requiredScore}) по теме: {m.categories.join(', ')}
                        </div>
                      )}
                      {isCapstone && capstoneQualified && (
                        <div style={{ marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--teal)', letterSpacing: '0.06em' }}>
                          ✓ Арена-результат засчитан — можно получить Capstone
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' as const }}>
                  {activeCompleted < activePath.milestones.length ? (
                    (() => {
                      const m = activePath.milestones[activeCompleted];
                      const isCapstone = !!m?.capstone;
                      const capstoneQualified = isCapstone && archiveLogs.some(
                        log => (m?.categories ?? []).includes(log.category ?? '') && log.score >= (m?.requiredScore ?? 0)
                      );
                      return (
                        <>
                          <button className="cta-jumbo" onClick={() => handleContinue(activePath)}>
                            {isCapstone ? 'Go to Arena for Capstone' : 'Continue to Arena'} <span className="arrow">›</span>
                          </button>
                          {isCapstone ? (
                            <button
                              className="btn btn-sm"
                              onClick={() => handleMarkDone(true)}
                              disabled={!capstoneQualified}
                              style={{
                                color: capstoneQualified ? 'var(--amber)' : 'var(--ink-05)',
                                borderColor: capstoneQualified ? 'var(--amber-dim)' : 'var(--line)',
                                background: capstoneQualified ? 'var(--amber-bed)' : 'var(--bg-02)',
                                cursor: capstoneQualified ? 'pointer' : 'not-allowed',
                              }}
                              title={capstoneQualified ? 'Claim Capstone (+50 ◈, +500 ₿, artifact roll)' : 'Complete an Arena question first'}
                            >
                              ★ Claim Capstone
                            </button>
                          ) : (
                            <button
                              className="btn btn-sm"
                              onClick={() => handleMarkDone(false)}
                              style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)' }}
                              title="Mark today's milestone as done (+50 ◈ streak bonus)"
                            >
                              ✓ Mark Done · +50 ◈
                            </button>
                          )}
                        </>
                      );
                    })()
                  ) : (
                    <span className="stamp approved" style={{ fontSize: 9 }}>Path Complete</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── Path Library ── */}
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>PATH LIBRARY</span>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              <span style={{ fontSize: 10, color: 'var(--ink-05)' }}>SWITCH = RESET PROGRESS</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 14 }}>
              {LEARNING_PATHS.map(path => {
                const completed  = learningPathProgress[path.id] ?? 0;
                const isActive   = activeLearningPathId === path.id;
                const isFinished = completed >= path.milestones.length;
                const pct        = path.milestones.length > 0 ? Math.round((completed / path.milestones.length) * 100) : 0;
                const totalReward = path.milestones.reduce((s, m) => s + m.reward, 0);
                const col        = pathColor(path);

                return (
                  <div
                    key={path.id}
                    style={{
                      position: 'relative' as const,
                      background: isActive
                        ? `linear-gradient(180deg, ${col.bed} 0%, var(--bg-01) 100%)`
                        : 'linear-gradient(180deg, var(--bg-02) 0%, var(--bg-01) 100%)',
                      border: `1px solid ${isActive ? col.dim : 'var(--line)'}`,
                      borderRadius: 'var(--r-md)',
                      padding: '18px 20px 16px',
                      overflow: 'hidden',
                      boxShadow: isActive
                        ? `0 0 0 1px ${col.color}30, 0 0 24px ${col.color}18, inset 0 1px 0 var(--bg-04)`
                        : 'inset 0 1px 0 var(--bg-04), 0 2px 6px rgba(0,0,0,0.35)',
                      transition: '140ms ease',
                    }}
                  >
                    <div style={{ position: 'absolute' as const, top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle at top right, ${col.color} 0%, transparent 70%)`, opacity: isActive ? 0.2 : 0.1, pointerEvents: 'none' as const }} />

                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 700, color: isActive ? col.color : 'var(--ink-00)' }}>{path.title}</div>
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        {isActive && <span className="pill-tag" style={{ color: col.color, borderColor: col.dim, background: col.bed }}>Active</span>}
                        {isFinished && <span className="stamp approved" style={{ fontSize: 8 }}>Done</span>}
                      </div>
                    </div>

                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-03)', marginBottom: 12, lineHeight: 1.5 }}>
                      {path.description}
                    </div>

                    {/* Week pips */}
                    <div style={{ display: 'flex', gap: 3, marginBottom: 6, flexWrap: 'wrap' as const }}>
                      {path.milestones.map((m, i) => (
                        <div key={m.id} style={{ width: 8, height: 8, borderRadius: 2, background: i < completed ? col.color : i === completed ? col.color : 'var(--bg-02)', border: `1px solid ${i < completed || i === completed ? col.dim : 'var(--line)'}`, boxShadow: i === completed ? `0 0 4px ${col.color}` : 'none', transition: '100ms ease' }} />
                      ))}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-05)', marginBottom: 10 }}>
                      {path.milestones.length} milestones · {pct}% done
                    </div>

                    {/* Stats */}
                    <div className="kv-grid" style={{ marginBottom: 10 }}>
                      <span className="k">Duration</span>     <span className="v">{path.duration}</span>
                      <span className="k">Progress</span>     <span className={`v${isActive ? ` teal` : ''}`}>{completed} / {path.milestones.length}</span>
                      <span className="k">Total reward</span> <span className="v amber">{totalReward} ◈</span>
                    </div>

                    {/* Progress track */}
                    <div className="track teal" style={{ marginBottom: 10 }}>
                      <div className="fill" style={{ width: `${pct}%`, background: col.color, boxShadow: `0 0 6px ${col.color}60` }} />
                    </div>

                    {/* CTA */}
                    <div style={{ display: 'flex', gap: 8 }}>
                      {!isActive && !isFinished && (
                        <button
                          className="btn btn-sm"
                          style={{ color: col.color, borderColor: col.dim, background: col.bed }}
                          onClick={() => handleStart(path)}
                        >
                          {completed > 0 ? 'Switch to path' : 'Start path ›'}
                        </button>
                      )}
                      {isActive && !isFinished && (
                        <button className="btn btn-teal btn-sm" onClick={() => handleContinue(path)}>
                          Continue to Arena ›
                        </button>
                      )}
                      {isFinished && <span className="stamp approved" style={{ fontSize: 9 }}>Completed</span>}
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
