import { useGameState } from './shared/hooks/useGameState';
import { Header } from './widgets/Header';
import { DashboardView } from './views/DashboardView';
import { ArenaView } from './views/ArenaView';
import { TalentsView } from './views/TalentsView';
import { TavernView } from './views/TavernView';
import { ArchiveView } from './views/ArchiveView';
import { RaidView } from './views/RaidView';

export default function App() {
  const { 
    currentView, 
    raidState, 
    showLevelUp, 
    setShowLevelUp, 
    level 
  } = useGameState();

  // --- Main Render Logic ---
  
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
      case 'archive':   return <ArchiveView />;
      default:          return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#0a0a0a] text-gray-200 font-sans p-4">
      {/* Global Header */}
      <Header />

      {/* Main Content */}
      {renderView()}

      {/* Footer Meta */}
      <footer className="mt-12 mb-4 text-[10px] text-gray-600 uppercase tracking-[0.2em]">
        Wave 9: Modular Refactor • Build 0.9.0
      </footer>

      {/* Global Level Up Modal */}
      {showLevelUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#111] border border-yellow-500/50 p-12 rounded-3xl text-center max-w-sm mx-4 animate-in zoom-in-95">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">Level Up!</h3>
            <p className="text-gray-400 mb-8">
              Level <span className="text-yellow-500 font-bold">{level}</span>.
            </p>
            <button 
              onClick={() => setShowLevelUp(false)} 
              className="w-full py-4 bg-yellow-500 text-black font-black rounded-xl uppercase tracking-widest"
            >
              В бой!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
