import { useState } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { LEARNING_PATHS } from '../features/learning-paths/data/paths';
import { PATH_POOL_BIASES } from '../shared/constants/learningPaths';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import type { LearningPath } from '../shared/types';
import { CONCEPT_TREE, MASTERY_PRACTICED } from '../data/conceptTree';

const pathVariant = (path: LearningPath): string => {
  const cat = path.milestones[0]?.categories[0] ?? '';
  if (cat === 'css' || cat === 'react' || cat === 'javascript' || cat === 'typescript') return 'amber';
  if (cat === 'architecture' || cat === 'algorithms' || cat === 'databases') return 'teal';
  if (cat === 'devops') return 'rust';
  return 'orchid';
};

const pathColor = (path: LearningPath) => {
  const v = pathVariant(path);
  if (v === 'amber')  return { color: 'var(--amber)',  bed: 'var(--amber-bed)',  dim: 'var(--amber-dim)'  };
  if (v === 'rust')   return { color: 'var(--rust)',   bed: 'var(--rust-bed)',   dim: 'var(--rust-dim)'   };
  if (v === 'orchid') return { color: 'var(--orchid)', bed: 'var(--orchid-bed)', dim: 'var(--orchid-dim)' };
  return { color: 'var(--teal)', bed: 'var(--teal-bed)', dim: 'var(--teal-dim)' };
};

const PathIcon = ({ variant }: { variant: string }) => {
  if (variant === 'amber') return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 13 L8 8 L13 13 L21 5"/><path d="M16 5 H21 V10"/>
    </svg>
  );
  if (variant === 'rust') return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="3"/><path d="M5 21 C5 16 8 14 12 14 C16 14 19 16 19 21"/>
    </svg>
  );
  if (variant === 'orchid') return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M12 2 L14 9 L21 9 L15 13 L17 21 L12 17 L7 21 L9 13 L3 9 L10 9 Z"/>
    </svg>
  );
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="2" y="4" width="7" height="6" rx="1"/><rect x="15" y="4" width="7" height="6" rx="1"/>
      <rect x="2" y="14" width="7" height="6" rx="1"/><rect x="15" y="14" width="7" height="6" rx="1"/>
      <path d="M9 7 H15 M9 17 H15"/>
    </svg>
  );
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
            <span>{showHelp ? '▾' : '▸'} Активный · Путь</span>
            <span style={{ fontSize: 9, opacity: 0.6 }}>{showHelp ? '[ СВЕРНУТЬ ]' : '[ РАЗВЕРНУТЬ ]'}</span>
          </div>
          {showHelp && (
            <div className="body" style={{ marginTop: 8 }} onClick={e => e.stopPropagation()}>
              Нет активного пути. Выбери путь из библиотеки ниже — Арена начнёт смещать вопросы к теме курса.
            </div>
          )}
        </div>
        <div style={{ padding: '20px 14px', textAlign: 'center' as const, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.14em', textTransform: 'uppercase' as const }}>
          НЕТ АКТИВНОГО ПУТИ
        </div>
      </div>
    );
  }

  return (
    <div className="scroll">
      <div className="left-sect">
        <div className="h">
          <span>СЕГОДНЯ · M {completed + 1} / {activePath.milestones.length}</span>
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
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.06em', color: 'var(--ink-04)', marginBottom: 6, textTransform: 'uppercase' as const }}>
              Балл ≥ {currentMilestone.requiredScore} · +{currentMilestone.reward} ◈
            </div>
            {currentMilestone.capstone && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--amber)', marginBottom: 8 }}>
                +500 ₿ · БРОСОК АРТЕФАКТА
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
            ВСЕ ВЕХИ ПРОЙДЕНЫ ✓
          </div>
        )}
      </div>

      <div className="left-sect">
        <div className="h">БАФФ ПУТИ · АКТИВЕН</div>
        <div style={{ background: 'var(--bg-00)', border: `1px solid ${col?.dim ?? 'var(--teal-dim)'}`, borderRadius: 'var(--r-sm)', padding: '10px 12px' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', color: col?.color ?? 'var(--teal)', fontWeight: 700, textTransform: 'uppercase' as const, marginBottom: 6 }}>
            ▣ СМЕЩЕНИЕ ПУЛА АРЕНЫ · АКТИВНО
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
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.08em' }}>Нет данных о смещении</div>
          )}
        </div>
      </div>

      <div className="left-sect">
        <div className="h">СЕРИЯ · ПУТЬ</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, color: col?.color ?? 'var(--teal)', textShadow: `0 0 10px ${col?.color ?? 'var(--teal)'}60`, lineHeight: 1 }}>
            {pathStreak}
          </div>
          <div style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', textTransform: 'uppercase' as const }}>
            <div style={{ marginBottom: 2 }}>ПОДРЯД ДНЕЙ</div>
            <div style={{ color: pathStreak > 0 ? 'var(--teal)' : 'var(--ink-05)' }}>+50 ◈ / ДЕНЬ</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' as const }}>
          {Array.from({ length: Math.max(7, pathStreak + 1) }, (_, i) => (
            <div key={i} style={{
              width: 7, height: 7, borderRadius: '50%',
              background: i < pathStreak ? (col?.color ?? 'var(--teal)') : 'var(--bg-deepwell)',
              border: `1px solid ${i < pathStreak ? (col?.dim ?? 'var(--teal-dim)') : 'var(--line-soft)'}`,
              boxShadow: i === pathStreak - 1 && pathStreak > 0 ? `0 0 5px ${col?.color ?? 'var(--teal)'}` : 'none',
            }} />
          ))}
        </div>
      </div>

      <div className="left-sect" style={{ borderBottom: 'none' }}>
        <div className="h">СЕРИЯ · ЕЖЕДНЕВНО</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--teal)', textShadow: '0 0 8px color-mix(in srgb, var(--amber-mid) 40%, transparent)', lineHeight: 1 }}>
            {streak}
          </div>
          <div style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', textTransform: 'uppercase' as const }}>
            ПОДРЯД ДНЕЙ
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
          <span>{showHelp ? '▾' : '▸'} КАК РАБОТАЮТ PATHS</span>
          <span style={{ fontSize: 9, opacity: 0.6 }}>{showHelp ? '[ СВЕРНУТЬ ]' : '[ РАЗВЕРНУТЬ ]'}</span>
        </div>
        {showHelp && (
          <div className="body" style={{ marginTop: 8 }} onClick={e => e.stopPropagation()}>
            Активный путь <em>смещает</em> пул вопросов на Арене в сторону темы курса. Прогресс сохраняется. <em>Только 1 path активен</em> одновременно.
          </div>
        )}
      </div>

      {activePath && (
        <div className="rail-card" style={{ marginTop: 14, borderLeft: '3px solid var(--amber)' }}>
          <div className="rt"><span style={{ color: 'var(--amber)' }}>▸ ORACLE РЕКОМЕНДУЕТ</span></div>
          <div style={{ fontSize: 12, color: 'var(--ink-01)', lineHeight: 1.45 }}>
            После текущего пути попробуй другие темы — слабые категории ограничивают оффер-ранги.
          </div>
        </div>
      )}

      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt">
          <span>ЗАВЕРШЕНО · ЗА ВСЁ ВРЕМЯ</span>
          <span className="grow" />
          <span className="pill">{completedPaths.length}</span>
        </div>
        {completedPaths.length === 0 ? (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.08em' }}>
            Пока нет завершённых путей
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 6 }}>
            {completedPaths.map(p => (
              <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, alignItems: 'center', padding: '6px 10px', background: 'var(--teal-bed)', border: '1px solid var(--teal-dim)', borderRadius: 'var(--r-sm)' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-01)' }}>{p.title}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--teal)', fontWeight: 700 }}>✓ ГОТОВО</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt"><span>ПОЛУЧЕНО · ВЕХИ</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 10px', fontFamily: 'var(--font-mono)', fontSize: 10.5 }}>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Вех пройдено</span>
          <span style={{ color: 'var(--ink-01)', fontWeight: 700 }}>{totalCapstones}</span>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Бонус ◈</span>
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
  const activeLearningPathId    = useGameStore(s => s.activeLearningPathId);
  const learningPathProgress    = useGameStore(s => s.learningPathProgress);
  const pathStreaks              = useGameStore(s => s.pathStreaks);
  const conceptMastery          = useGameStore(s => s.conceptMastery) as Record<string, number>;
  const setActiveLearningPath   = useGameStore(s => s.actions.setActiveLearningPath);
  const advanceLearningPath     = useGameStore(s => s.actions.advanceLearningPath);
  const setSelectedCategories   = useGameStore(s => s.actions.setSelectedCategories);
  const setCurrentView          = useGameStore(s => s.actions.setCurrentView);
  const setPendingLabCategory   = useGameStore(s => s.actions.setPendingLabCategory);

  const getConceptProgress = (categories: string[], tier?: number) => {
    const concepts = CONCEPT_TREE.filter(c =>
      categories.includes(c.category) && (tier === undefined || c.tier === tier)
    );
    if (!concepts.length) return { mastered: 0, total: 0, avg: 0 };
    const mastered = concepts.filter(c => (conceptMastery[c.id] ?? 0) >= MASTERY_PRACTICED).length;
    const avg = concepts.reduce((s, c) => s + (conceptMastery[c.id] ?? 0), 0) / concepts.length;
    return { mastered, total: concepts.length, avg: Math.round(avg) };
  };

  const activePath      = LEARNING_PATHS.find(p => p.id === activeLearningPathId) ?? null;
  const activeCompleted = activePath ? (learningPathProgress[activePath.id] ?? 0) : 0;
  const activeStreak    = activePath ? (pathStreaks[activePath.id] ?? 0) : 0;

  const handleStart    = (path: LearningPath) => setActiveLearningPath(path.id);
  const handleGoToConceptTree = (categories: string[]) => {
    setPendingLabCategory(categories[0] ?? null);
    setCurrentView('studio');
  };
  const archiveLogs = useGameStore(s => s.archiveLogs);

  const handleMarkDone = (isCapstone = false) => {
    if (!activePath) return;
    advanceLearningPath(activePath.id, isCapstone);
  };

  return (
    <PanelLayout
      leftLabel={activePath ? `Активный · ${activeCompleted}/${activePath.milestones.length}` : 'Активный · Путь'}
      leftSub={activePath ? activePath.title.split(' ')[0] : undefined}
      rightLabel="Путь · Заметки"
      rightSub="советы"
      left={<PathsLeft activePath={activePath} completed={activeCompleted} pathStreak={activeStreak} />}
      right={<PathsRight progressMap={learningPathProgress} />}
    >
      <div className="paths-main">

        {/* ── Header ── */}
        <div className="paths-head">
          <div>
            <h1>Пути обучения</h1>
            <div className="meta">структурированные курсы · реальные milestone-награды · <em>активный путь</em> двигает Арену</div>
          </div>
          <button className="btn btn-ghost btn-tall" onClick={() => {
            document.querySelector('.paths-scroll')?.scrollTo({ top: 9999, behavior: 'smooth' });
          }}>
            Смотреть библиотеку путей ›
          </button>
        </div>

        <div className="paths-scroll">

          {/* ── Active Path Detail ── */}
          {activePath && (() => {
            const col = pathColor(activePath);
            return (
              <section style={{ marginBottom: 30 }}>
                <div className="active-path-detail" style={{ borderColor: col.dim, background: `linear-gradient(180deg, color-mix(in srgb, ${col.color} 12%, transparent) 0%, var(--bg-01) 100%)`, boxShadow: `0 0 24px color-mix(in srgb, ${col.color} 15%, transparent)` }}>
                  <div className="kicker" style={{ color: col.color }}>▼ АКТИВНО · В ПРОЦЕССЕ</div>
                  <h2>{activePath.title}</h2>
                  <p className="sub">{activePath.description}</p>

                  {/* How it works */}
                  <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' as const }}>
                    {[
                      { n: '1', text: 'Нажми «Arena ›»', sub: 'Арена уже настроена на тему пути' },
                      { n: '2', text: 'Ответь с оценкой ≥ требуемой', sub: 'Score засчитывается автоматически' },
                      { n: '3', text: 'Вернись и нажми «Отметить готово»', sub: 'Получи награду и перейди к следующему' },
                    ].map(step => (
                      <div key={step.n} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '7px 10px', flex: '1 1 140px' }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: col.color, lineHeight: 1, flexShrink: 0 }}>{step.n}</span>
                        <div>
                          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 600, color: 'var(--ink-01)', lineHeight: 1.3 }}>{step.text}</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.04em', marginTop: 2 }}>{step.sub}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Milestone pip track */}
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', overflowX: 'auto' as const, padding: '14px 0 16px', borderTop: `1px dashed ${col.dim}`, borderBottom: `1px dashed ${col.dim}`, position: 'relative' as const }}>
                    <div style={{ position: 'absolute' as const, left: 0, right: 0, top: 23, height: 2, background: 'var(--well)', borderRadius: 99 }} />
                    {activePath.milestones.map((m, i) => {
                      const done    = i < activeCompleted;
                      const current = i === activeCompleted;
                      return (
                        <div key={m.id} style={{ display: 'flex', flexDirection: 'column' as const, alignItems: 'center', gap: 5, flexShrink: 0, position: 'relative' as const, zIndex: 1, maxWidth: 72 }}>
                          <div style={{
                            width: current ? 16 : 10, height: current ? 16 : 10,
                            borderRadius: '50%',
                            background: done ? col.color : current ? 'var(--amber)' : 'oklch(0.18 0.03 192)',
                            border: `2px solid var(--bg-deepwell)`,
                            boxShadow: done ? `0 0 0 1px ${col.dim}` : current ? '0 0 0 1px var(--amber-faint), 0 0 12px var(--amber-glow)' : '0 0 0 1px var(--line)',
                            transition: '120ms ease',
                            flexShrink: 0,
                          }} />
                          <div style={{
                            fontFamily: 'var(--font-mono)', fontSize: 7.5, letterSpacing: '0.06em',
                            color: current ? 'var(--amber)' : done ? col.color : 'var(--ink-05)',
                            textAlign: 'center' as const,
                            lineHeight: 1.3,
                            fontWeight: current ? 700 : 400,
                          }}>
                            {done ? '✓' : current ? '▸' : `${i + 1}`} {m.title}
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
                    const capstoneQualified = isCapstone && archiveLogs.some(
                      log => m.categories.includes(log.category ?? '') && log.score >= m.requiredScore
                    );
                    return (
                      <div className={`ms${isCapstone ? ' now' : ''}`} style={{ marginBottom: 14 }}>
                        {isCapstone && (
                          <div style={{ position: 'absolute' as const, top: 0, right: 0, background: 'var(--amber)', color: 'var(--bg-00)', fontFamily: 'var(--font-mono)', fontSize: 7.5, fontWeight: 700, letterSpacing: '0.18em', padding: '3px 8px', borderBottomLeftRadius: 'var(--r-sm)' }}>
                            ★ CAPSTONE
                          </div>
                        )}
                        <div className="k">{isCapstone ? '▸ СОБЫТИЕ CAPSTONE · ФИНАЛ' : `▸ СЛЕДУЮЩАЯ ВЕХА · M${activeCompleted + 1}`}</div>
                        <div className="nm">{m.title}</div>
                        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11.5, color: 'var(--ink-03)', marginBottom: 8 }}>{m.description}</div>
                        <div className="rew">
                          Балл ≥ <b>{m.requiredScore}</b> · Награда <b>{m.reward} ◈</b>
                          {isCapstone && <> · Бонус <b style={{ color: 'var(--teal)' }}>+500 ₿</b> · Артефакт — <b style={{ color: 'var(--orchid)' }}>бросок 🎲</b></>}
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

                  {/* CTA buttons */}
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' as const }}>
                    {activeCompleted < activePath.milestones.length ? (
                      (() => {
                        const m = activePath.milestones[activeCompleted];
                        const isCapstone = !!m?.capstone;
                        const cats = m?.categories ?? [];
                        const progress = getConceptProgress(cats, m?.tier);
                        // Qualified via Concept Tree mastery OR Arena score
                        const conceptQualified = progress.total > 0 && progress.avg >= (m?.requiredScore ?? 70);
                        const arenaQualified = archiveLogs.some(
                          log => cats.includes(log.category ?? '') && log.score >= (m?.requiredScore ?? 70)
                        );
                        const milestoneQualified = conceptQualified || arenaQualified;
                        return (
                          <>
                            <div style={{ display: 'flex', gap: 8, width: '100%', flexWrap: 'wrap' as const }}>
                              <button className="cta-jumbo" onClick={() => handleGoToConceptTree(cats)} style={{ flex: '1 1 auto' }}>
                                {isCapstone ? '★ Concept Tree · Capstone' : `Учить в Concept Tree · ${cats[0]}`} <span className="arrow">›</span>
                              </button>
                              {isCapstone && (
                                <button className="btn btn-sm btn-ghost" onClick={() => { setSelectedCategories(cats); setCurrentView('arena'); }}>
                                  Arena ›
                                </button>
                              )}
                            </div>

                            {/* Concept mastery progress */}
                            {progress.total > 0 && (
                              <div style={{ width: '100%', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '8px 12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', textTransform: 'uppercase' as const }}>
                                    Concept Tree · {cats.join(', ')}
                                  </span>
                                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: conceptQualified ? 'var(--teal)' : col.color, fontWeight: 700 }}>
                                    {progress.mastered}/{progress.total} освоено · ср. {progress.avg}%
                                  </span>
                                </div>
                                <div style={{ height: 4, background: 'var(--bg-04)', borderRadius: 99, overflow: 'hidden' }}>
                                  <div style={{ height: '100%', width: `${(progress.mastered / progress.total) * 100}%`, background: conceptQualified ? 'var(--teal)' : col.color, borderRadius: 99, transition: 'width 400ms ease' }} />
                                </div>
                              </div>
                            )}

                            <button
                              className="btn btn-sm"
                              onClick={() => handleMarkDone(isCapstone)}
                              disabled={!milestoneQualified}
                              title={!milestoneQualified ? `Изучи концепты в Concept Tree (avg ≥ ${m?.requiredScore}%) или ответь в Арене` : undefined}
                              style={{
                                color: milestoneQualified ? (isCapstone ? 'var(--amber)' : 'var(--teal)') : 'var(--ink-05)',
                                borderColor: milestoneQualified ? (isCapstone ? 'var(--amber-dim)' : 'var(--teal-dim)') : 'var(--line)',
                                background: milestoneQualified ? (isCapstone ? 'var(--amber-bed)' : 'var(--teal-bed)') : 'var(--bg-02)',
                                cursor: milestoneQualified ? 'pointer' : 'not-allowed',
                              }}
                            >
                              {isCapstone ? '★ Забрать Capstone' : `✓ Отметить готово · +${m?.reward ?? 50} ◈`}
                            </button>
                            {!milestoneQualified && (
                              <div style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.06em' }}>
                                ⚠ Изучи <b style={{ color: col.color }}>{cats.join(', ')}</b> в Concept Tree до avg ≥ {m?.requiredScore}%
                                {' '}или ответь в Арене с оценкой ≥ {m?.requiredScore}
                              </div>
                            )}
                          </>
                        );
                      })()
                    ) : (
                      <span className="stamp approved" style={{ fontSize: 9 }}>Путь завершён</span>
                    )}
                  </div>
                </div>
              </section>
            );
          })()}

          {/* ── Path Library ── */}
          <section>
            <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>БИБЛИОТЕКА ПУТЕЙ</span>
              <span style={{ flex: 1, height: 1, background: 'var(--line)', display: 'block' }} />
              <span style={{ fontSize: 10, color: 'var(--ink-05)' }}>СМЕНА = СБРОС ПРОГРЕССА</span>
            </h2>

            <div className="path-list">
              {LEARNING_PATHS.map((path, idx) => {
                const completed  = learningPathProgress[path.id] ?? 0;
                const isActive   = activeLearningPathId === path.id;
                const isFinished = completed >= path.milestones.length;
                const pct        = path.milestones.length > 0 ? Math.round((completed / path.milestones.length) * 100) : 0;
                const totalReward = path.milestones.reduce((s, m) => s + m.reward, 0);
                const variant    = pathVariant(path);
                const col        = pathColor(path);

                const cardClass = [
                  'path-card',
                  variant === 'teal' ? '' : variant,
                  isActive ? 'on' : '',
                ].filter(Boolean).join(' ');

                return (
                  <article key={path.id} className={cardClass}>
                    <div className="hd">
                      <div className="icn"><PathIcon variant={variant} /></div>
                      <div className="nm">
                        <h3>{path.title}</h3>
                        <div className="id">ПУТЬ {String(idx + 1).padStart(2, '0')} · {path.duration.toUpperCase()}</div>
                      </div>
                    </div>

                    <div className="desc">{path.description}</div>

                    <div className="meta-row">
                      <div className="st">
                        <span className="k">Длительность</span>
                        <span className="v">{path.duration}</span>
                      </div>
                      <div className="st">
                        <span className="k">Прогресс</span>
                        <span className={`v${isActive ? ' teal' : ''}`}>{completed} / {path.milestones.length}</span>
                      </div>
                      <div className="st">
                        <span className="k">Награда</span>
                        <span className="v amber">{totalReward} ◈</span>
                      </div>
                    </div>

                    <div className="weeks">
                      {path.milestones.map((_, i) => (
                        <div key={i} className={`w${i < completed ? ' done' : i === completed && !isFinished ? ' now' : ''}`} />
                      ))}
                    </div>
                    <div className="week-label">{path.milestones.length} вех · {pct}% готово</div>

                    <div className="ft">
                      <span className="cost">
                        {isFinished ? 'завершено' : isActive ? 'активный путь' : completed > 0 ? 'в процессе' : 'бесплатно · начни в любое время'}
                      </span>
                      {!isActive && !isFinished && (
                        <button
                          className="btn btn-sm"
                          style={{ color: col.color, borderColor: col.dim, background: col.bed }}
                          onClick={() => handleStart(path)}
                        >
                          {completed > 0 ? 'Сменить ›' : 'Начать ›'}
                        </button>
                      )}
                      {isActive && !isFinished && (
                        <button className="btn btn-teal btn-sm" onClick={() => handleStart(path)}>
                          Продолжить ›
                        </button>
                      )}
                      {isFinished && <span className="stamp approved" style={{ fontSize: 8 }}>Готово</span>}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

        </div>
      </div>
    </PanelLayout>
  );
};
