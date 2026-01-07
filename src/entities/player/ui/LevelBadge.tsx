interface LevelBadgeProps {
  level: number;
}

export const LevelBadge = ({ level }: LevelBadgeProps) => {
  const isMaxLvl = level >= 100;
  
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
          OPERATOR STATUS
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 600, color: 'var(--teal)', letterSpacing: '0.05em', textTransform: 'uppercase' as const }}>
          {isMaxLvl ? 'ARCHITECT' : level >= 20 ? 'SENIOR' : level >= 10 ? 'MIDDLE' : level >= 5 ? 'JUNIOR' : 'INTERN'}
        </div>
      </div>
    </div>
  );
};
