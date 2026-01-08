interface CurrencyDisplayProps {
  exp: number;
  gold: number;
  crypto: number;
}

export const CurrencyDisplay = ({ exp, gold, crypto }: CurrencyDisplayProps) => (
  <div style={{ display: 'flex', gap: 16 }}>
    <div style={{ textAlign: 'right' }}>
      <span style={{
        fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
        color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em', display: 'block'
      }}>Experience</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-00)' }}>{exp}/100</span>
    </div>
    <div style={{ textAlign: 'right' }}>
      <span style={{
        fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
        color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em', display: 'block'
      }}>Crypto</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--amber)' }}>₿ {crypto}</span>
    </div>
    <div style={{ textAlign: 'right' }}>
      <span style={{
        fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
        color: 'var(--ink-04)', textTransform: 'uppercase', letterSpacing: '0.15em', display: 'block'
      }}>Gold</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--teal)' }}>◈ {gold}</span>
    </div>
  </div>
);
