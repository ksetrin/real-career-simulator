import { useState } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import type { FactionId } from '../shared/types';
import { LEARNING_PATHS } from '../features/learning-paths/data/paths';

interface FactionOption {
  id:         FactionId;
  name:       string;
  tagline:    string;
  categories: string[];
  buffs:      string[];
  color:      string;
  bed:        string;
  dim:        string;
  glow:       string;
  initial:    string;
  terminalCode: string;
  terminalLang: string;
}

const FACTIONS: FactionOption[] = [
  {
    id: 'frontend',
    name: 'Frontend Federation',
    tagline: 'JavaScript, React, CSS, TypeScript',
    categories: ['javascript', 'react', 'css', 'typescript', 'web_basics'],
    buffs: ['×1.10 ₿ в Arena за FE-вопросы', '×1.10 PR Points в Sim Lab', '+25% React-вопросов в пуле'],
    color: 'var(--amber)', bed: 'var(--amber-bed)', dim: 'var(--amber-dim)', glow: 'var(--amber-glow)', initial: 'FE',
    terminalLang: 'JAVASCRIPT / TSX',
    terminalCode: `// Specialized Pool: Web Apps & UX
const [focus, setFocus] = useState("React");

useEffect(() => {
  // Buff active: +25% React Questions
  sys.boost("frontend_arena_pass");
}, []);

export const FactionPreview = () => (
  <div className="fe-fed">
    <h4>Status: Active Buffs</h4>
    <p>XP Multiplier: 1.1x FE</p>
  </div>
);`
  },
  {
    id: 'backend',
    name: 'Backend Brotherhood',
    tagline: 'Node.js, Databases, Algorithms, Architecture',
    categories: ['node', 'databases', 'algorithms', 'architecture'],
    buffs: ['×1.10 ◈ в Arena за BE-вопросы', '+25% SQL/Postgres вопросов', '×1.10 скорость апгрейда команды'],
    color: 'var(--teal)', bed: 'var(--teal-bed)', dim: 'var(--teal-dim)', glow: 'var(--teal)', initial: 'BE',
    terminalLang: 'SQL / NODE.JS',
    terminalCode: `-- Specialized Pool: Core & DBs
SELECT q.id, q.complexity
FROM arena_pool q
JOIN player_faction f ON f.id = 'backend'
WHERE q.category IN ('databases', 'algorithms')
ORDER BY q.weight DESC;

// Fast Database Query Pool
const dbPool = await pg.connect({
  max: 20,
  idleTimeoutMillis: 30000
});`
  },
  {
    id: 'devops',
    name: 'DevOps Division',
    tagline: 'CI/CD, Docker, Cloud, Security',
    categories: ['devops', 'security', 'databases'],
    buffs: ['×1.15 reward в Pressure Mode', '+30% DevOps/k8s вопросов', '−1 Tech Debt при ошибке'],
    color: 'var(--rust)', bed: 'var(--rust-bed)', dim: 'var(--rust-dim)', glow: 'var(--rust)', initial: 'OPS',
    terminalLang: 'YAML / ANSIBLE',
    terminalCode: `# Specialized Pool: CI/CD & Deployments
pipeline:
  agent: docker
  stages:
    - test: "run vitest"
    - build: "vite build"
    - deploy: "ansible-playbook"
  buffs:
    - "tech_debt_errors -1"
    - "pressure_mode_reward +15%"
    - "k8s_frequency +30%"`
  },
  {
    id: 'data_engineering',
    name: 'Data Engineering (DE)',
    tagline: 'Airflow, Spark, Kafka, DWH',
    categories: ['data_engineering', 'databases', 'algorithms', 'architecture'],
    buffs: ['×1.15 Crystals за Architecture и DB', '+30% DE/SQL вопросов', 'Расширенный лог Data Pipeline'],
    color: 'var(--emerald)', bed: 'var(--emerald-bed)', dim: 'var(--emerald-dim)', glow: 'var(--emerald)', initial: 'DE',
    terminalLang: 'PYTHON / SQL',
    terminalCode: `# Specialized Pool: Data pipelines & ETL
from airflow import DAG
from airflow.operators.python import PythonOperator

with DAG('data_engineering_pipeline') as dag:
    extract = PythonOperator(
        task_id='extract_from_source',
        python_callable=fetch_arena_questions
    )
    # Buffs active: +30% DE/SQL
    sys.boost("de_arena_pass")`
  },
  {
    id: 'fullstack',
    name: 'Fullstack Freelancers',
    tagline: 'Всё и сразу — FE + BE + Architecture',
    categories: ['javascript', 'react', 'node', 'architecture'],
    buffs: ['−15% стоимость входа в Career', '+5% шанс редкого рейда', 'Balanced pool — все треки'],
    color: 'var(--orchid)', bed: 'var(--orchid-bed)', dim: 'var(--orchid-dim)', glow: 'var(--orchid)', initial: 'FS',
    terminalLang: 'TYPESCRIPT',
    terminalCode: `// Specialized Pool: Full Integration
interface FactionProps {
  role: 'fullstack';
  arenaMultiplier: 1.10;
  careerFeeDiscount: 0.15;
  rareRaidChance: 0.05;
}

export function initializeFS() {
  console.log("Fullstack Freelancers ready.");
  return { pool: 'all_balanced' };
}`
  },
  {
    id: 'demo',
    name: 'Senior Developer (Demo)',
    tagline: 'Максимально прокачанный демо-профиль',
    categories: ['javascript', 'react', 'architecture', 'devops', 'databases', 'system_design'],
    buffs: ['Начальный уровень: 18 (Senior)', 'Открыты все разделы и 9 ключевых навыков в Talent Matrix', 'Реалистичный лог ответов в Арене и прогресс в симуляции'],
    color: 'var(--orchid)', bed: 'var(--orchid-bed)', dim: 'var(--orchid-dim)', glow: 'var(--orchid)', initial: 'DEMO',
    terminalLang: 'RCS PROFILE JSON',
    terminalCode: `{
  "sys": "RCS v3.0.0-PRO",
  "faction": "Senior Developer (Demo Mode)",
  "level": 18,
  "achievements": "9 Core Talents Unlocked",
  "simulation": "Perfect Sandbox Ready",
  "featuresUnlocked": "ALL_MODES",
  "status": "AWAITING_BOOT"
}`
  },
];

const FE_SITUATIONS: { label: string; pathId: string }[] = [
  { label: 'Только начинаю — хочу освоить базу', pathId: 'junior-frontend' },
  { label: 'Знаю основы, хочу прокачать React/TS', pathId: 'react-specialist' },
  { label: 'Опытный, но заваливаю интервью', pathId: 'frontend-senior' },
];

export const OnboardingPage = () => {
  const setFaction = useGameStore(s => s.actions.setFaction);
  const setActiveLearningPath = useGameStore(s => s.actions.setActiveLearningPath);

  const [step, setStep] = useState<1 | 2>(1);
  const [activeId, setActiveId] = useState<FactionId>('frontend');

  const activeFaction = FACTIONS.find(f => f.id === activeId) || FACTIONS[0];

  // Paths filtered by selected faction; fall back to all paths if none match
  const factionPaths = LEARNING_PATHS.filter(p => p.factionId === activeId);
  const pathPool = factionPaths.length > 0 ? factionPaths : LEARNING_PATHS;

  const [activePathId, setActivePathId] = useState<string>(() => pathPool[0]?.id ?? '');

  // When faction changes, reset path selection to first matching path
  const handleFactionSelect = (id: FactionId) => {
    setActiveId(id);
    const newPaths = LEARNING_PATHS.filter(p => p.factionId === id);
    const pool = newPaths.length > 0 ? newPaths : LEARNING_PATHS;
    setActivePathId(pool[0]?.id ?? '');
  };

  const activePath = pathPool.find(p => p.id === activePathId) ?? pathPool[0];

  const handleInitialize = (withPath: boolean) => {
    setFaction(activeFaction.id);
    if (withPath && activePath) {
      setActiveLearningPath(activePath.id);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', flexDirection: 'column' }}>

      {/* Top Banner */}
      <div className="slogan-band">
        <span className="marker">▼ RCS · BOOT SEQUENCE</span>
        <span>INITIAL SETUP</span>
        <div className="grow"></div>
        <span>{step === 1 ? 'STEP 1/2 — FACTION' : 'STEP 2/2 — MISSION'}</span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '40px 24px', backgroundImage: 'radial-gradient(60% 50% at 50% 50%, var(--bg-02) 0%, var(--bg-01) 40%, var(--bg-deepwell) 70%)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 30, flexShrink: 0 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--amber)', textShadow: '0 0 16px var(--amber-glow)', letterSpacing: '0.1em', marginBottom: 4 }}>
              ⌬ RCS · SETUP
            </div>
            {step === 1 ? (
              <>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 22, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.02em', marginBottom: 6 }}>
                  Выберите специализацию для старта системы
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', maxWidth: 640, margin: '0 auto', lineHeight: 1.5 }}>
                  Фракция определяет твой пул вопросов в Арене, сезонные баффы и роль в командном рейтинге.
                  Сменить специализацию можно будет позже в Главном компьютере.
                </div>
              </>
            ) : (
              <>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 22, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.02em', marginBottom: 6 }}>
                  Выберите Learning Path для первой миссии
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', maxWidth: 640, margin: '0 auto', lineHeight: 1.5 }}>
                  Фракция: <span style={{ color: activeFaction.color }}>{activeFaction.name}</span> · Путь задаёт ежедневные вопросы и цели прокачки.
                </div>
              </>
            )}
          </div>

          {step === 1 ? (
            /* ── STEP 1: FACTION SELECT ── */
            <div style={{ display: 'flex', flex: 1, gap: 24, flexWrap: 'wrap', minHeight: 0 }}>

              {/* Left Pane - Factions Roster */}
              <div style={{ flex: '1.2 1 450px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, letterSpacing: '0.2em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 4 }}>
                  [ DOCKED SYSTEMS / SELECT FACTION ]
                </div>
                <div className="fac-grid" style={{ gridTemplateColumns: '1fr', gap: 10 }}>
                  {FACTIONS.map(f => {
                    const isSelected = f.id === activeId;
                    const tileClass = f.id === 'frontend' ? 'fe' : f.id === 'backend' ? 'be' : f.id === 'devops' ? 'ops' : f.id === 'data_engineering' ? 'de' : 'full';
                    return (
                      <button
                        key={f.id}
                        onClick={() => handleFactionSelect(f.id)}
                        className={`fac-tile ${tileClass} ${isSelected ? 'member' : ''}`}
                        style={{ appearance: 'none', cursor: 'pointer', textAlign: 'left', padding: '14px 18px', display: 'block', transition: 'all 150ms ease' }}
                      >
                        <div className="hd" style={{ marginBottom: 0, alignItems: 'center' }}>
                          <div className="crest" style={{ width: 44, height: 44 }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em' }}>{f.initial}</span>
                          </div>
                          <div className="nm">
                            <h3>{f.name}</h3>
                            <div className="motto">{f.tagline}</div>
                          </div>
                          {isSelected && <div className="ribbon">SELECTED</div>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Pane - Terminal Preview */}
              <div style={{
                flex: '1 1 350px', display: 'flex', flexDirection: 'column',
                background: 'var(--bg-01)', border: `1.5px solid ${activeFaction.color}`,
                borderRadius: 'var(--r-md)', padding: 18,
                boxShadow: `0 0 20px ${activeFaction.color}15, inset 0 1px 0 var(--bg-04)`,
                position: 'relative',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--line)', paddingBottom: 10, marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: activeFaction.color, display: 'inline-block', boxShadow: `0 0 6px ${activeFaction.glow}` }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, color: activeFaction.color, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                      CONSOLE: {activeFaction.name}
                    </span>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, color: 'var(--ink-05)' }}>
                    {activeFaction.terminalLang}
                  </span>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
                    ▣ Специализированные темы пула:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
                    {activeFaction.categories.map(cat => (
                      <span key={cat} style={{
                        fontFamily: 'var(--font-mono)', fontSize: 8.5, padding: '2px 7px',
                        border: `1px solid ${activeFaction.color}45`, borderRadius: 99,
                        color: activeFaction.color, background: activeFaction.bed, letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                      }}>
                        {cat}
                      </span>
                    ))}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
                    ▣ Сезонные баффы & модификаторы:
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {activeFaction.buffs.map((b, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-02)', lineHeight: 1.4 }}>
                        <span style={{ color: activeFaction.color }}>✦</span>
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{
                  flex: 1, background: 'var(--bg-deepwell)', border: '1px solid var(--line-strong)',
                  borderRadius: 'var(--r-sm)', padding: 12, fontFamily: 'var(--font-mono)', fontSize: 9.5,
                  color: activeFaction.color, lineHeight: 1.45, overflowX: 'auto',
                  whiteSpace: 'pre', minHeight: 140, marginBottom: 16,
                  boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.7)',
                  position: 'relative',
                }}>
                  <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 3px, 3px 100%', opacity: 0.4 }} />
                  {activeFaction.terminalCode}
                </div>

                <button
                  className="cta-jumbo"
                  onClick={() => setStep(2)}
                  style={{
                    width: '100%', justifyContent: 'center',
                    background: activeFaction.color, color: 'var(--bg-deepwell)',
                    borderColor: activeFaction.color,
                    boxShadow: `0 0 16px ${activeFaction.color}35`,
                  }}
                >
                  CONTINUE: SELECT MISSION ›
                </button>
              </div>
            </div>
          ) : (
            /* ── STEP 2: PATH SELECT ── */
            <div style={{ display: 'flex', flex: 1, gap: 24, flexWrap: 'wrap', minHeight: 0 }}>

              {/* Left Pane - Path List */}
              <div style={{ flex: '1.2 1 450px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <button
                    onClick={() => setStep(1)}
                    style={{
                      appearance: 'none', background: 'none', border: 'none', cursor: 'pointer',
                      fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)',
                      letterSpacing: '0.1em', padding: 0, display: 'flex', alignItems: 'center', gap: 4,
                    }}
                  >
                    ‹ НАЗАД
                  </button>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, letterSpacing: '0.2em', color: 'var(--ink-05)', textTransform: 'uppercase' }}>
                    [ SELECT LEARNING PATH ]
                  </div>
                </div>

                {/* Situational guidance — only for frontend faction */}
                {activeId === 'frontend' && (
                  <div style={{ marginBottom: 4 }}>
                    <div style={{
                      fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)',
                      letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8,
                    }}>
                      Какая ситуация тебе ближе?
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {FE_SITUATIONS.map(sit => {
                        const isMatch = activePathId === sit.pathId;
                        return (
                          <button
                            key={sit.pathId}
                            onClick={() => setActivePathId(sit.pathId)}
                            style={{
                              appearance: 'none', cursor: 'pointer', textAlign: 'left',
                              background: 'var(--bg-03)',
                              border: `1px solid ${isMatch ? 'var(--orchid)' : 'var(--line)'}`,
                              borderRadius: 'var(--r-sm)',
                              padding: '8px 12px',
                              fontSize: 10,
                              fontFamily: 'var(--font-mono)',
                              color: isMatch ? 'var(--orchid)' : 'var(--ink-02)',
                              transition: 'all 150ms ease',
                            }}
                          >
                            {sit.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {pathPool.map(path => {
                    const isSelected = path.id === activePathId;
                    return (
                      <button
                        key={path.id}
                        onClick={() => setActivePathId(path.id)}
                        style={{
                          appearance: 'none', cursor: 'pointer', textAlign: 'left',
                          padding: '14px 18px', display: 'block', transition: 'all 150ms ease',
                          background: isSelected ? 'var(--bg-03)' : 'var(--bg-01)',
                          border: `1.5px solid ${isSelected ? activeFaction.color : 'var(--line)'}`,
                          borderRadius: 'var(--r-md)',
                          boxShadow: isSelected ? `0 0 12px ${activeFaction.color}20` : 'none',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{
                            width: 40, height: 40, borderRadius: 'var(--r-sm)',
                            background: isSelected ? activeFaction.color : 'var(--bg-04)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 18, flexShrink: 0,
                            color: isSelected ? 'var(--bg-deepwell)' : 'var(--ink-03)',
                          }}>
                            {path.icon}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                              fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600,
                              color: isSelected ? activeFaction.color : 'var(--ink-01)',
                              marginBottom: 2,
                            }}>
                              {path.title}
                            </div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)' }}>
                              {path.duration} · {path.milestones.length} этапов
                            </div>
                          </div>
                          {isSelected && (
                            <div style={{
                              fontFamily: 'var(--font-mono)', fontSize: 8, fontWeight: 700,
                              color: activeFaction.color, border: `1px solid ${activeFaction.color}`,
                              borderRadius: 99, padding: '2px 8px', letterSpacing: '0.1em',
                              flexShrink: 0,
                            }}>
                              SELECTED
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Pane - Path Detail */}
              <div style={{
                flex: '1 1 350px', display: 'flex', flexDirection: 'column',
                background: 'var(--bg-01)', border: `1.5px solid ${activeFaction.color}`,
                borderRadius: 'var(--r-md)', padding: 18,
                boxShadow: `0 0 20px ${activeFaction.color}15, inset 0 1px 0 var(--bg-04)`,
              }}>
                {activePath ? (
                  <>
                    {/* Path header */}
                    <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: 12, marginBottom: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: activeFaction.color, display: 'inline-block', boxShadow: `0 0 6px ${activeFaction.glow}` }} />
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700, color: activeFaction.color, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                          MISSION BRIEF
                        </span>
                        <span style={{
                          marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 8.5, padding: '2px 8px',
                          border: `1px solid ${activeFaction.color}45`, borderRadius: 99,
                          color: activeFaction.color, background: activeFaction.bed,
                        }}>
                          {activePath.duration}
                        </span>
                      </div>
                      <div style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 600, color: 'var(--ink-00)', marginBottom: 6 }}>
                        {activePath.title}
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--ink-03)', lineHeight: 1.5 }}>
                        {activePath.description}
                      </div>
                    </div>

                    {/* Milestones */}
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
                      ▣ Этапы прокачки ({activePath.milestones.length}):
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                      {activePath.milestones.map((m, idx) => (
                        <div key={m.id} style={{
                          display: 'flex', gap: 10, padding: '8px 10px',
                          background: 'var(--bg-deepwell)', borderRadius: 'var(--r-sm)',
                          border: m.capstone ? `1px solid ${activeFaction.color}40` : '1px solid var(--line-soft)',
                        }}>
                          <div style={{
                            width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                            background: m.capstone ? activeFaction.color : 'var(--bg-04)',
                            border: `1px solid ${m.capstone ? activeFaction.color : 'var(--line)'}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
                            color: m.capstone ? 'var(--bg-deepwell)' : 'var(--ink-04)',
                          }}>
                            {idx + 1}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                              <span style={{ fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 600, color: 'var(--ink-01)' }}>
                                {m.title}
                              </span>
                              {m.capstone && (
                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 7.5, color: activeFaction.color, border: `1px solid ${activeFaction.color}`, borderRadius: 99, padding: '1px 5px', letterSpacing: '0.06em' }}>
                                  CAPSTONE
                                </span>
                              )}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                              {m.categories.map(cat => (
                                <span key={cat} style={{
                                  fontFamily: 'var(--font-mono)', fontSize: 7.5, padding: '1px 5px',
                                  border: '1px solid var(--line)', borderRadius: 99,
                                  color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.04em',
                                }}>
                                  {cat}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--amber)', flexShrink: 0, alignSelf: 'center' }}>
                            +{m.reward} ◈
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Launch */}
                    <button
                      className="cta-jumbo"
                      onClick={() => handleInitialize(true)}
                      style={{
                        width: '100%', justifyContent: 'center',
                        background: activeFaction.color, color: 'var(--bg-deepwell)',
                        borderColor: activeFaction.color,
                        boxShadow: `0 0 16px ${activeFaction.color}35`,
                        marginBottom: 8,
                      }}
                    >
                      INITIALIZE BOOT SEQUENCE ›
                    </button>
                    <div style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => handleInitialize(false)}
                        style={{
                          appearance: 'none', background: 'none', border: 'none', cursor: 'pointer',
                          fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-05)',
                          letterSpacing: '0.06em', textDecoration: 'underline', textUnderlineOffset: 3,
                          padding: '4px 8px',
                        }}
                      >
                        Skip — enter without a path
                      </button>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
