import { Icons } from '../../../shared/ui/Icons';
interface TechDebtWarningProps {
  techDebt: number;
  threshold: number;
}

export const TechDebtWarning = ({ techDebt, threshold }: TechDebtWarningProps) => (
  <div style={{
    marginBottom: 16, padding: '14px',
    background: 'var(--rust-bed)',
    border: '1px solid var(--rust-dim)',
    borderRadius: 'var(--r-md)',
    fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
    color: 'var(--rust)', textTransform: 'uppercase', letterSpacing: '0.1em',
    textAlign: 'center', lineHeight: 1.6
  }}>
    <span style={{ fontSize: 12, marginRight: 8 }}><Icons.Warning /></span>
    [SYSTEM LOCK ACTIVE]<br/>
    Crypto earnings disabled due to critical Tech Debt ({techDebt}/{threshold}). Refactor or Burn rotting answers in the Archive.
  </div>
);
