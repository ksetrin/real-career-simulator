interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color: string;
}

export const StatCard = ({ label, value, icon, color }: StatCardProps) => (
  <div style={{
    background: 'var(--bg-02)',
    border: '1px solid var(--line-soft)',
    padding: '12px 16px',
    borderRadius: 'var(--r-md)',
    display: 'flex', flexDirection: 'column', justifyContent: 'center'
  }}>
    <span style={{
      fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
      color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em',
      display: 'block', marginBottom: 4
    }}>
      {label}
    </span>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <span style={{ fontSize: 13, fontWeight: 800, color: color || 'var(--ink-00)' }}>{value}</span>
    </div>
  </div>
);
