import { useState, type ReactNode } from 'react';

interface PanelLayoutProps {
  left?:        ReactNode;
  right?:       ReactNode;
  children:     ReactNode;
  leftLabel?:   string;
  leftSub?:     string;
  rightLabel?:  string;
  rightSub?:    string;
}

export const PanelLayout = ({
  left, right, children,
  leftLabel = 'Panel', leftSub,
  rightLabel = 'Info', rightSub,
}: PanelLayoutProps) => {
  const [leftOpen, setLeftOpen]   = useState(false);
  const [rightOpen, setRightOpen] = useState(false);

  const closeAll = () => { setLeftOpen(false); setRightOpen(false); };

  return (
    <>
      {/* Mobile scrim */}
      <div
        className={`scrim${leftOpen || rightOpen ? ' on' : ''}`}
        onClick={closeAll}
      />

      <div className="layout" style={!left ? { gridTemplateColumns: right ? '1fr 360px' : '1fr' } : undefined}>
        {/* Left panel */}
        {left && (
          <aside className={`panel panel-l${leftOpen ? ' open' : ''}`}>
            <div className="panel-head">
              <span className="label">{leftLabel}</span>
              {leftSub && <span className="sub">· {leftSub}</span>}
              <span className="grow" />
            </div>
            {left}
          </aside>
        )}

        {/* Center */}
        <main className="panel center">
          {/* Mobile drawer toggles */}
          {left && (
            <button
              className="drawer-toggle left"
              style={{ position: 'absolute', top: 8, left: 8, zIndex: 10 }}
              onClick={() => { setLeftOpen(v => !v); setRightOpen(false); }}
              aria-label="Toggle left panel"
            >
              ☰
            </button>
          )}
          {right && (
            <button
              className="drawer-toggle right"
              style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}
              onClick={() => { setRightOpen(v => !v); setLeftOpen(false); }}
              aria-label="Toggle right panel"
            >
              ☰
            </button>
          )}
          {children}
        </main>

        {/* Right panel */}
        {right && (
          <aside className={`panel panel-r${rightOpen ? ' open' : ''}`}>
            <div className="panel-head">
              <span className="label">{rightLabel}</span>
              {rightSub && <span className="sub">· {rightSub}</span>}
              <span className="grow" />
            </div>
            {right}
          </aside>
        )}
      </div>
    </>
  );
};
