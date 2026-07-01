import { useGameStore } from '../../../shared/store/useGameStore';

interface LevelBadgeProps {
  level: number;
}

const GRADE_LABELS: Record<string, string> = {
  ungraded: 'UNGRADED',
  intern: 'INTERN',
  junior: 'JUNIOR',
  middle: 'MIDDLE',
  senior: 'SENIOR',
  techlead: 'TECH LEAD',
};

export const LevelBadge = ({ level }: LevelBadgeProps) => {
  const currentGrade = useGameStore(state => state.currentGrade);
  const isMaxLvl = level >= 100;
  const statusText = isMaxLvl ? 'ARCHITECT' : (GRADE_LABELS[currentGrade] || String(currentGrade).toUpperCase());
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ 
        position: 'relative',
        width: 64, height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-02)',
        border: '1px solid var(--teal)',
        borderRadius: 'var(--r-md)',
        boxShadow: '0 0 12px var(--teal-glow), inset 0 0 12px var(--teal-bed)',
        transform: 'rotate(45deg)',
      }}>
        <div style={{ transform: 'rotate(-45deg)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--teal)', fontWeight: 700, letterSpacing: '0.1em' }}>LVL</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 900, color: 'var(--ink-00)', lineHeight: 1 }}>{level}</span>
        </div>
      </div>
      <div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', fontWeight: 700, marginBottom: 4 }}>
          СТАТУС ОПЕРАТОРА
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 600, color: 'var(--teal)', letterSpacing: '0.05em', textTransform: 'uppercase' as const }}>
          {statusText}
        </div>
      </div>
    </div>
  );
};

