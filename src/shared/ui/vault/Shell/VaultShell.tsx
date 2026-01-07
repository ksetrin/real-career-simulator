import { useState } from 'react';
import type { ReactNode } from 'react';
import { useGameStore } from '../../../store/useGameStore';
import { SloganBand } from './SloganBand';
import { TitleBar }   from './TitleBar';
import { NavBar }     from './NavBar';
import { StatusBar }  from './StatusBar';
import { HelpDrawer } from '../../../../widgets/HelpDrawer';
import { HELP_CONTENT } from '../../../../data/helpContent';

interface VaultShellProps {
  children: ReactNode;
}

export const VaultShell = ({ children }: VaultShellProps) => {
  const [showHelp, setShowHelp] = useState(false);
  const currentView = useGameStore(s => s.currentView);
  
  const helpData = HELP_CONTENT[currentView] || { title: 'Vault OS', sections: [] };

  return (
    <div className="shell">
      <SloganBand />
      <TitleBar onHelpClick={() => setShowHelp(true)} />
      <NavBar />
      {children}
      <StatusBar />
      
      <HelpDrawer 
        isOpen={showHelp} 
        onClose={() => setShowHelp(false)} 
        pageTitle={helpData.title} 
        sections={helpData.sections} 
      />
    </div>
  );
};
