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
  initial:    string;
}

const FACTIONS: FactionOption[] = [
  {
    id: 'frontend', name: 'Frontend Federation', tagline: 'JavaScript, React, CSS, TypeScript',
    categories: ['javascript', 'react', 'css', 'typescript', 'web_basics'],
    buffs: ['×1.10 ₿ в Arena за FE-вопросы', '×1.10 PR Points в Sim Lab', '+25% React-вопросов в пуле'],
    color: 'var(--amber)', bed: 'var(--amber-bed)', dim: 'var(--amber-dim)', initial: 'FE',
  },
  {
    id: 'backend', name: 'Backend Brotherhood', tagline: 'Node.js, Databases, Algorithms',
    categories: ['node', 'databases', 'algorithms', 'architecture'],
    buffs: ['×1.10 ◈ в Arena за BE-вопросы', '+25% SQL/Postgres вопросов', '×1.10 скорость апгрейда команды'],
    color: 'var(--teal)', bed: 'var(--teal-bed)', dim: 'var(--teal-dim)', initial: 'BE',
  },
  {
    id: 'devops', name: 'DevOps Division', tagline: 'CI/CD, Docker, Cloud, Security',
    categories: ['devops', 'security', 'databases'],
    buffs: ['×1.15 reward в Pressure Mode', '+30% DevOps/k8s вопросов', '−1 Tech Debt при ошибке'],
    color: 'var(--rust)', bed: 'var(--rust-bed)', dim: 'var(--rust-dim)', initial: 'OPS',
  },
  {
    id: 'fullstack', name: 'Fullstack Freelancers', tagline: 'Всё и сразу — FE + BE + Architecture',
    categories: ['javascript', 'react', 'node', 'architecture'],
    buffs: ['−15% стоимость входа в Career', '+5% шанс редкого рейда', 'Balanced pool — все треки'],
    color: 'var(--orchid)', bed: 'var(--orchid-bed)', dim: 'var(--orchid-dim)', initial: 'FS',
  },
  {
    id: 'demo', name: 'Senior Developer (Demo)', tagline: 'Максимально прокачанный демо-профиль',
    categories: ['javascript', 'react', 'architecture', 'devops', 'databases', 'system_design'],
    buffs: ['Начальный уровень: 18 (Senior)', 'Открыты все разделы и 9 ключевых навыков в Talent Matrix', 'Реалистичный лог ответов в Арене и прогресс в симуляции'],
    color: 'var(--orchid)', bed: 'var(--orchid-bed)', dim: 'var(--orchid-dim)', initial: 'DEMO',
  },
];

export const OnboardingPage = () => {
  const setFaction = useGameStore(s => s.actions.setFaction);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'var(--bg-deepwell)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '24px 16px',
      backgroundImage: [
        'radial-gradient(60% 50% at 50% 50%, var(--bg-02) 0%, var(--bg-01) 40%, var(--bg-deepwell) 70%)',
        'repeating-linear-gradient(0deg, transparent 0 2px, color-mix(in srgb, var(--ink-00) 1%, transparent) 2px 3px)',
      ].join(', '),
      overflow: 'auto',
    }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 36, flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--amber)', textShadow: '0 0 20px var(--amber-glow)', letterSpacing: '0.06em', marginBottom: 8 }}>
          ⌬
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.28em', color: 'var(--ink-04)', textTransform: 'uppercase', marginBottom: 10 }}>
          VAULT · OS · BOOT SEQUENCE
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 26, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.02em', marginBottom: 8 }}>
          Выбери специализацию
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)', maxWidth: 480, lineHeight: 1.55 }}>
          Фракция определяет твой пул вопросов в Арене, сезонные баффы и роль в командном рейтинге.
          Сменить можно позже — но это стоит 500 ◈.
        </div>
      </div>

      {/* Faction grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16, width: '100%', maxWidth: 1000 }}>
        {FACTIONS.map(f => (
          <button
            key={f.id}
            onClick={() => setFaction(f.id)}
            style={{
              appearance: 'none', cursor: 'pointer', textAlign: 'left',
              background: `linear-gradient(160deg, ${f.bed} 0%, var(--bg-01) 100%)`,
              border: `1px solid ${f.dim}`,
              borderRadius: 'var(--r-md)',
              padding: 20,
              display: 'flex', flexDirection: 'column',
              boxShadow: `inset 0 1px 0 var(--bg-04), 0 0 0 1px ${f.color}20, 0 4px 16px rgba(0,0,0,0.5)`,
              transition: '160ms ease',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = 'translateY(-3px)';
              el.style.boxShadow = `inset 0 1px 0 var(--line-strong), 0 0 0 2px ${f.color}50, 0 12px 28px rgba(0,0,0,0.5), 0 0 20px ${f.color}20`;
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = 'translateY(0)';
              el.style.boxShadow = `inset 0 1px 0 var(--bg-04), 0 0 0 1px ${f.color}20, 0 4px 16px rgba(0,0,0,0.5)`;
            }}
          >
            {/* Header row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 'var(--r-sm)', flexShrink: 0,
                background: `radial-gradient(circle at 30% 30%, ${f.color}55, ${f.bed})`,
                border: `1.5px solid ${f.color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 0 12px ${f.color}30`,
              }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: f.color, letterSpacing: '0.1em' }}>{f.initial}</span>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 700, color: f.color, marginBottom: 2 }}>{f.name}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.06em' }}>{f.tagline}</div>
              </div>
            </div>

            {/* Categories */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
              {f.categories.map(cat => (
                <span key={cat} style={{
                  fontFamily: 'var(--font-mono)', fontSize: 8.5, padding: '2px 7px',
                  border: `1px solid ${f.color}50`, borderRadius: 99,
                  color: f.color, background: f.bed, letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}>
                  {cat}
                </span>
              ))}
            </div>

            {/* Buffs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 16 }}>
              {f.buffs.map(b => (
                <div key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-03)', lineHeight: 1.4 }}>
                  <span style={{ color: f.color, flexShrink: 0, marginTop: 1 }}>▣</span>
                  <span>{b}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div style={{
              borderTop: `1px solid ${f.dim}`, paddingTop: 12, marginTop: 'auto',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>выбрать фракцию</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: f.color }}>→</span>
            </div>
          </button>
        ))}
      </div>

      {/* Footer note */}
      <div style={{ marginTop: 24, fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.12em', textAlign: 'center', flexShrink: 0 }}>
        SEASON 03 · RE-RENDERING RENAISSANCE · выбор обязателен для старта
      </div>
    </div>
  );
};
