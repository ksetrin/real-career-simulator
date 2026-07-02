import { useGameStore } from '../../../shared/store/useGameStore';
import { computeReadiness, getTopWeaknesses, getOverallReadiness } from '../../../entities/archive/lib/weaknessCalc';
import { RadarChart } from '../../../shared/ui/RadarChart';
import { ROLES } from '../../../shared/constants/roles';

export const WeaknessRadar = () => {
  const skills = useGameStore(s => s.skills);
  const targetRole = useGameStore(s => s.targetRole);
  const setTargetRole = useGameStore(s => s.actions.setTargetRole);

  const readiness = computeReadiness(skills);
  const chartPoints = readiness.map(r => ({ label: r.label, value: r.readiness }));
  const weaknesses = getTopWeaknesses(readiness, 3);
  const overall = getOverallReadiness(readiness);

  const activeRole = ROLES.find(r => r.id === targetRole) ?? null;
  const roleReadiness = activeRole
    ? Math.round(
        activeRole.categories
          .map(cat => {
            const r = readiness.find(rd => rd.category === cat);
            return r ? r.readiness : 0;
          })
          .reduce((s, v) => s + v, 0) / activeRole.categories.length * 100
      )
    : null;


  return (
    <div style={{
      padding: 24, background: 'var(--bg-02)', border: '1px solid var(--line-soft)',
      borderRadius: 'var(--r-lg)'
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
        paddingBottom: 12, borderBottom: '1px solid var(--line-soft)'
      }}>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 800,
          textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ink-00)'
        }}>
          ▣ Отчёт о готовности к интервью
        </h2>
        <select
          value={targetRole}
          onChange={e => setTargetRole(e.target.value)}
          className="v-input"
          style={{ padding: '4px 8px', fontSize: 10, height: 'auto', width: 'auto' }}
        >
          <option value="">Все категории</option>
          {ROLES.map(r => (
            <option key={r.id} value={r.id}>{r.label}</option>
          ))}
        </select>
      </div>

      {readiness.length === 0 ? (
        <div style={{ padding: '32px 0', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink-04)' }}>
            Отвечай на вопросы на Арене, чтобы построить радар навыков.
          </p>
        </div>
      ) : (
        <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
          {/* Radar chart */}
          <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', width: 240, margin: '0 auto' }}>
            <RadarChart points={chartPoints} size={240} />
            <div style={{ marginTop: 8, textAlign: 'center' }}>
              {roleReadiness !== null ? (
                <>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
                    color: 'var(--teal)', textTransform: 'uppercase', letterSpacing: '0.15em'
                  }}>
                    Готовность: {activeRole?.label}
                  </span>
                  <div style={{
                    fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800,
                    color: overall >= 70 ? 'var(--teal)' : overall >= 40 ? 'var(--amber)' : 'var(--rust)'
                  }}>{roleReadiness}%</div>
                  <span style={{ fontSize: 8, color: 'var(--ink-04)' }}>Всего: {overall}%</span>
                </>
              ) : (
                <>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
                    color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em'
                  }}>Общая готовность</span>
                  <div style={{
                    fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800,
                    color: overall >= 70 ? 'var(--teal)' : overall >= 40 ? 'var(--amber)' : 'var(--rust)'
                  }}>{overall}%</div>
                </>
              )}
            </div>
          </div>

          {/* Weakness breakdown */}
          <div style={{ flex: '1 1 300px', width: '100%' }}>
            <h3 style={{
              fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 800,
              color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 12
            }}>
              Топ слабых мест
            </h3>
            {weaknesses.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--ink-04)' }}>Слабые места пока не обнаружены.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {weaknesses.map((w, idx) => (
                  <div key={w.category} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 800, color: 'var(--ink-05)', width: 16 }}>#{idx + 1}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-01)' }}>{w.label}</span>
                        <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--rust)' }}>Lvl {w.level}</span>
                      </div>
                      <div style={{ width: '100%', height: 6, background: 'var(--bg-03)', borderRadius: 4, overflow: 'hidden' }}>
                        <div
                          style={{ height: '100%', background: 'var(--rust)', borderRadius: 4, transition: 'width 0.3s', width: `${Math.round(w.readiness * 100)}%` }}
                        />
                      </div>
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 800, color: 'var(--ink-04)', width: 32, textAlign: 'right' }}>
                      {Math.round(w.readiness * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* All categories mini list */}
            {readiness.length > 3 && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line-soft)' }}>
                <h3 style={{
                  fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 800,
                  color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 8
                }}>
                  Все категории ({readiness.length})
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {readiness.map(r => {
                    const color = r.readiness >= 0.75 ? 'teal' : r.readiness >= 0.5 ? 'blue' : r.readiness >= 0.25 ? 'amber' : 'rust';
                    return (
                      <span
                        key={r.category}
                        className={`pill-tag ${color}`}
                        style={{ fontSize: 8 }}
                      >
                        {r.label} {Math.round(r.readiness * 100)}%
                      </span>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
