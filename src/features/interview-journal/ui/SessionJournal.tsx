import { useGameStore } from '../../../shared/store/useGameStore';
import { computeSessionReport } from '../../../entities/archive/lib/sessionReport';
import { CATEGORY_LABELS } from '../../portfolio-export/lib/categoryLabels';

export const SessionJournal = () => {
  const archiveLogs = useGameStore(s => s.archiveLogs);
  const report = computeSessionReport(archiveLogs);

  if (report.totalAnswered === 0) {
    return (
      <div style={{
        padding: 24, background: 'var(--bg-02)', border: '1px solid var(--line-soft)',
        borderRadius: 'var(--r-lg)'
      }}>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 800,
          textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ink-00)',
          paddingBottom: 12, borderBottom: '1px solid var(--line-soft)'
        }}>
          📓 Interview Journal — Today
        </h2>
        <p style={{
          fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--ink-04)',
          textAlign: 'center', padding: '16px 0', marginTop: 16
        }}>
          No answers yet today. Head to the Arena to start your session.
        </p>
      </div>
    );
  }

  const improvementColor = report.improvement === null ? 'var(--ink-04)'
    : report.improvement > 0 ? 'var(--teal)'
    : report.improvement < 0 ? 'var(--rust)'
    : 'var(--ink-03)';

  const improvementText = report.improvement === null ? '—'
    : report.improvement > 0 ? `+${report.improvement} vs yesterday`
    : report.improvement < 0 ? `${report.improvement} vs yesterday`
    : '= same as yesterday';

  return (
    <div style={{
      padding: 24, background: 'var(--bg-02)', border: '1px solid var(--line-soft)',
      borderRadius: 'var(--r-lg)'
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingBottom: 12, borderBottom: '1px solid var(--line-soft)'
      }}>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 800,
          textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ink-00)'
        }}>
          📓 Interview Journal — Today
        </h2>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: improvementColor
        }}>{improvementText}</span>
      </div>

      <div style={{
        marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12
      }}>
        {[
          { label: 'Answered', value: report.totalAnswered, color: 'var(--ink-00)' },
          { label: 'Avg Score', value: `${report.avgScore}%`, color: report.avgScore >= 80 ? 'var(--teal)' : report.avgScore >= 60 ? 'var(--blue)' : 'var(--rust)' },
          { label: '✓ Perfect', value: report.perfectCount, color: 'var(--teal)' },
          { label: '✗ Failed', value: report.failCount, color: report.failCount > 0 ? 'var(--rust)' : 'var(--ink-04)' },
        ].map(stat => (
          <div key={stat.label} style={{
            textAlign: 'center', padding: 12, background: 'var(--bg-03)',
            border: '1px solid var(--line-soft)', borderRadius: 'var(--r-md)'
          }}>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: stat.color
            }}>{stat.value}</div>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 8, fontWeight: 700, color: 'var(--ink-04)',
              textTransform: 'uppercase', letterSpacing: '0.15em', marginTop: 4
            }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {report.topCategory && (
        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, color: 'var(--ink-04)',
              textTransform: 'uppercase', letterSpacing: '0.15em', display: 'block', marginBottom: 4
            }}>Top Focus</span>
            <span className="pill-tag blue">
              {CATEGORY_LABELS[report.topCategory] ?? report.topCategory}
            </span>
          </div>
          {report.categoriesPracticed.length > 1 && (
            <div style={{ textAlign: 'right' }}>
              <span style={{
                fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, color: 'var(--ink-04)',
                textTransform: 'uppercase', letterSpacing: '0.15em', display: 'block', marginBottom: 4
              }}>Also practiced</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'flex-end', maxWidth: 160 }}>
                {report.categoriesPracticed.filter(c => c !== report.topCategory).slice(0, 3).map(c => (
                  <span key={c} className="pill-tag ghost" style={{ fontSize: 8 }}>
                    {CATEGORY_LABELS[c] ?? c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
