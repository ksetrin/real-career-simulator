interface ViewHeaderProps {
  title: string;
  onBack: () => void;
  onHelp?: () => void;
}

export const ViewHeader = ({ title, onBack, onHelp }: ViewHeaderProps) => (
  <div style={{
    width: '100%', maxWidth: '36rem', margin: '0 auto 32px auto', padding: '0 4px',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
  }}>
    <button
      onClick={onBack}
      className="btn btn-ghost btn-sm"
      style={{ padding: '0 12px', height: 28, fontSize: 10, gap: 8 }}
    >
      <span style={{ fontSize: 14 }}>←</span> Dashboard
    </button>

    <span style={{
      fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 800,
      textTransform: 'uppercase', letterSpacing: '0.3em',
      color: 'var(--ink-03)'
    }}>
      {title}
    </span>

    {onHelp ? (
      <button
        onClick={onHelp}
        title="Справка"
        className="btn btn-ghost btn-sm"
        style={{ width: 28, height: 28, padding: 0, display: 'flex', alignItems: 'center', justifyItems: 'center', fontSize: 12 }}
      >
        ?
      </button>
    ) : (
      <div style={{ width: 28 }} />
    )}
  </div>
);
