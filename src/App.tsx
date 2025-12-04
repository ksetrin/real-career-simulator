import { useEffect } from 'react';
import { useGameStore } from './shared/store/useGameStore';
import { Header } from './widgets/Header';
import { LevelUpModal } from './widgets/LevelUpModal';
import { DashboardView } from './views/DashboardView';
import { ArenaView } from './views/ArenaView';
import { TalentsView } from './views/TalentsView';
import { TavernView } from './views/TavernView';
import { ArchiveView } from './views/ArchiveView';
import { RaidView } from './views/RaidView';
import { CareerView } from './views/CareerView';
import { TrainingView } from './views/TrainingView';
import { MainframeView } from './views/MainframeView';
import { NetworkMonitor } from './widgets/NetworkMonitor';

export default function App() {
  const currentView = useGameStore(state => state.currentView);
  const raidState = useGameStore(state => state.raidState);
  const level = useGameStore(state => state.level);
  const showLevelUp = useGameStore(state => state.showLevelUp);
  const setShowLevelUp = useGameStore(state => state.actions.setShowLevelUp);
  const checkDailyReset = useGameStore(state => state.actions.checkDailyReset);

  // Daily Reset Engine runs once on component load
  useEffect(() => {
    checkDailyReset();
  }, [checkDailyReset]);

  // 1. Raid Mode (Full screen overlay)
  if (raidState !== 'inactive') {
    return <RaidView />;
  }

  // 2. Standard View Router
  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardView />;
      case 'arena':     return <ArenaView />;
      case 'talents':   return <TalentsView />;
      case 'tavern':    return <TavernView />;
      case 'career':    return <CareerView />;
      case 'training':  return <TrainingView />;
      case 'mainframe': return <MainframeView />;
      case 'archive':   return <ArchiveView />;
      default:          return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-slate-50 text-slate-900 font-sans p-4 overflow-x-hidden">
      {/* Global Header */}
      <Header />
      <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 50 }}>
        <NetworkMonitor />
      </div>
      {/* Main Content */}
      <main className="w-full flex flex-col items-center flex-1">
        {renderView()}
      </main>

      {/* Footer Meta */}
      <footer className="mt-12 mb-4 text-[10px] text-slate-400 uppercase tracking-[0.2em] text-center">
        Wave 11: Nomad Protocol • Build 0.11.0
      </footer>

      {/* Global Level Up Modal */}
      <LevelUpModal 
        level={level} 
        show={showLevelUp} 
        onClose={() => setShowLevelUp(false)} 
      />
    </div>
  );
}
