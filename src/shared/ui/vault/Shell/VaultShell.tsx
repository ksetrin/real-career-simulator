import type { ReactNode } from 'react';
import { SloganBand } from './SloganBand';
import { TitleBar }   from './TitleBar';
import { NavBar }     from './NavBar';
import { StatusBar }  from './StatusBar';

interface VaultShellProps {
  children: ReactNode;
}

export const VaultShell = ({ children }: VaultShellProps) => (
  <div className="shell">
    <SloganBand />
    <TitleBar />
    <NavBar />
    {children}
    <StatusBar />
  </div>
);
