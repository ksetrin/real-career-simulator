import type { ReactNode } from 'react';
import { SloganBand } from './SloganBand';
import { TitleBar }   from './TitleBar';
import { NavBar }     from './NavBar';
import { StatusBar }  from './StatusBar';

interface VaultShellProps {
  children: ReactNode;
  onHelpClick: () => void;
}

export const VaultShell = ({ children, onHelpClick }: VaultShellProps) => {
  return (
    <div className="shell">
      <SloganBand />
      <TitleBar onHelpClick={onHelpClick} />
      <NavBar />
      {children}
      <StatusBar />
    </div>
  );
};
