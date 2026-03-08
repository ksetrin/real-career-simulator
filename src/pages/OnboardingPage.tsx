import { useState } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import type { FactionId } from '../shared/types';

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
    terminalLang: 'VAULT OS PROFILE JSON',
    terminalCode: `{
  "sys": "Vault OS v3.0.0-PRO",
  "faction": "Senior Developer (Demo Mode)",
  "level": 18,
  "achievements": "9 Core Talents Unlocked",
  "simulation": "Perfect Sandbox Ready",
  "featuresUnlocked": "ALL_MODES",
  "status": "AWAITING_BOOT"
}`
  },
];

export const OnboardingPage = () => {
  const setFaction = useGameStore(s => s.actions.setFaction);
  const [activeId, setActiveId] = useState<FactionId>('frontend');

  const activeFaction = FACTIONS.find(f => f.id === activeId) || FACTIONS[0];

  return (
    <div className="shell" style={{ position: 'fixed', inset: 0, zIndex: 100, padding: 0 }}>
      
      {/* Top Banner */}
      <div className="slogan-band">
        <span className="marker">▼ VAULT · OS · BOOT SEQUENCE</span>
        <span>INITIAL SETUP</span>
        <div className="grow"></div>
        <span>AWAITING INPUT</span>
      </div>

      <div className="layout" style={{ flex: 1, overflowY: 'auto', padding: '40px 24px', backgroundImage: 'radial-gradient(60% 50% at 50% 50%, var(--bg-02) 0%, var(--bg-01) 40%, var(--bg-deepwell) 70%)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', height: '100%' }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 30, flexShrink: 0 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--amber)', textShadow: '0 0 16px var(--amber-glow)', letterSpacing: '0.1em', marginBottom: 4 }}>
              ⌬ VAULT · OS · BOOT SEQUENCE
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 22, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.02em', marginBottom: 6 }}>
              Выберите специализацию для старта системы
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', maxWidth: 640, margin: '0 auto', lineHeight: 1.5 }}>
              Фракция определяет твой пул вопросов в Арене, сезонные баффы и роль в командном рейтинге.
              Сменить специализацию можно будет позже в Главном компьютере.
            </div>
          </div>

          {/* Two Pane Layout */}
          <div style={{
            display: 'flex', flex: 1, gap: 24,
            flexWrap: 'wrap', minHeight: 0,
          }}>
            
            {/* Left Pane - Factions Roster */}
            <div style={{
              flex: '1.2 1 450px', display: 'flex', flexDirection: 'column', gap: 10,
            }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, letterSpacing: '0.2em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 4 }}>
                [ DOСKED SYSTEMS / SELECT FACTION ]
              </div>
              
              <div className="fac-grid" style={{ gridTemplateColumns: '1fr', gap: 10 }}>
                {FACTIONS.map(f => {
                  const isSelected = f.id === activeId;
                  // Use appropriate sub-class based on ID for color tokens if it exists in CSS
                  const tileClass = f.id === 'frontend' ? 'fe' : f.id === 'backend' ? 'be' : f.id === 'devops' ? 'ops' : 'full';

                  return (
                    <button
                      key={f.id}
                      onClick={() => setActiveId(f.id)}
                      className={`fac-tile ${tileClass} ${isSelected ? 'member' : ''}`}
                      style={{
                        appearance: 'none', cursor: 'pointer', textAlign: 'left',
                        padding: '14px 18px', display: 'block', transition: 'all 150ms ease',
                      }}
                    >
                      <div className="hd" style={{ marginBottom: 0, alignItems: 'center' }}>
                        <div className="crest" style={{ width: 44, height: 44 }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em' }}>{f.initial}</span>
                        </div>
                        <div className="nm">
                          <h3>{f.name}</h3>
                          <div className="motto">{f.tagline}</div>
                        </div>
                        {isSelected && (
                          <div className="ribbon">SELECTED</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Pane - Interactive Terminal Preview */}
            <div style={{
              flex: '1 1 350px', display: 'flex', flexDirection: 'column',
              background: 'var(--bg-01)', border: `1.5px solid ${activeFaction.color}`,
              borderRadius: 'var(--r-md)', padding: 18,
              boxShadow: `0 0 20px ${activeFaction.color}15, inset 0 1px 0 var(--bg-04)`,
              position: 'relative',
            }}>
              
              {/* Header Row */}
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

              {/* Description & Buffs */}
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

              {/* Terminal Console Pre */}
              <div style={{
                flex: 1, background: 'var(--bg-deepwell)', border: '1px solid var(--line-strong)',
                borderRadius: 'var(--r-sm)', padding: 12, fontFamily: 'var(--font-mono)', fontSize: 9.5,
                color: activeFaction.color, lineHeight: 1.45, overflowX: 'auto',
                whiteSpace: 'pre', minHeight: 140, marginBottom: 16,
                boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.7)',
                position: 'relative',
              }}>
                {/* Scanline inside terminal */}
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))', backgroundSize: '100% 3px, 3px 100%', opacity: 0.4 }} />
                {activeFaction.terminalCode}
              </div>

              {/* Big Action Launch Button */}
              <button
                className="cta-jumbo"
                onClick={() => {
                  alert(`Инициализация успешна!\n\nВопросы на Арене теперь настроены по теме твоей специализации: ${activeFaction.name}.`);
                  setFaction(activeFaction.id);
                }}
                style={{
                  width: '100%', justifyContent: 'center',
                  background: activeFaction.color, color: 'var(--bg-deepwell)',
                  borderColor: activeFaction.color,
                  boxShadow: `0 0 16px ${activeFaction.color}35`,
                }}
              >
                INITIALIZE BOOT SEQUENCE ›
              </button>

            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
