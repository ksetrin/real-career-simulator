import { useGameState } from './shared/hooks/useGameState';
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
  const gameState = useGameState();

  // --- Main Render Logic ---
  
  // 1. Raid Mode (Full screen overlay)
  if (gameState.raidState !== 'inactive') {
    return <RaidView gameState={gameState} />;
  }

  // 2. Standard View Router
  const renderView = () => {
    switch (gameState.currentView) {
      case 'dashboard': return <DashboardView gameState={gameState} />;
      case 'arena':     return <ArenaView gameState={gameState} />;
      case 'talents':   return <TalentsView gameState={gameState} />;
      case 'tavern':    return <TavernView gameState={gameState} />;
      case 'career':    return <CareerView gameState={gameState} />;
      case 'training':  return <TrainingView gameState={gameState} />;
      case 'mainframe': return <MainframeView state={gameState} />;
      case 'archive':   return <ArchiveView gameState={gameState} />;
      default:          return <DashboardView gameState={gameState} />;
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-slate-50 text-slate-900 font-sans p-4 overflow-x-hidden">
      {/* Global Header */}
      <Header gameState={gameState} />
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
        level={gameState.level} 
        show={gameState.showLevelUp} 
        onClose={() => gameState.setShowLevelUp(false)} 
      />
    </div>
  );
}
