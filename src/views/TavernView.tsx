import type { GameState } from '../shared/hooks/useGameState';
import { ViewHeader } from '../widgets/ViewHeader';
import { ARTIFACTS } from '../shared/constants';
import { FOCUS_RESET_COST, TECH_DEBT_FORGIVENESS_COST } from '../shared/constants/economy';

export const TavernView = ({ gameState }: { gameState: GameState }) => {
  const { 
    crystals, 
    inventory, 
    setCrystals, 
    resetFocus, 
    forgiveTechDebt,
    setRaidTickets, 
    setInventory, 
    setCurrentView 
  } = gameState;

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <ViewHeader title="Oracle's Tavern" onBack={() => setCurrentView('dashboard')} />
      <div className="relative animate-in zoom-in-95 duration-500 flex flex-col items-center py-8 md:py-12 px-6 md:px-8 bg-[#111] border border-gray-800 rounded-[2rem] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none"></div>
        <div className="text-6xl md:text-7xl mb-6">🍺</div>
        <h2 className="text-xl md:text-2xl font-black text-white mb-2 uppercase tracking-tighter text-center">Таверна "У Оракула"</h2>
        
        <div className="w-full space-y-8 mt-8">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-4 px-1">Consumables</h3>
            <div className="grid gap-3">
              <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-2xl flex items-center justify-between group hover:border-blue-500/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-2xl md:text-3xl">🧪</div>
                  <div className="flex flex-col">
                    <span className="text-[10px] md:text-xs font-bold text-white uppercase tracking-wider">Сброс Фокуса</span>
                    <span className="text-[8px] md:text-[10px] text-gray-500 uppercase">Clear oldest 10 focus history</span>
                  </div>
                </div>
                <button 
                  onClick={() => crystals >= FOCUS_RESET_COST && (setCrystals(c => c - FOCUS_RESET_COST), resetFocus(10))} 
                  disabled={crystals < FOCUS_RESET_COST} 
                  className="px-3 md:px-4 py-2 bg-blue-600 disabled:bg-gray-800 text-white disabled:text-gray-500 font-bold text-[9px] md:text-[10px] rounded-lg uppercase"
                >
                  Buy ({FOCUS_RESET_COST} 💎)
                </button>
              </div>

              <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-2xl flex items-center justify-between group hover:border-purple-500/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-2xl md:text-3xl">📜</div>
                  <div className="flex flex-col">
                    <span className="text-[10px] md:text-xs font-bold text-white uppercase tracking-wider">Свиток Прощения</span>
                    <span className="text-[8px] md:text-[10px] text-gray-500 uppercase">Forgive/Burn oldest 10 tech debt logs</span>
                  </div>
                </div>
                <button 
                  onClick={() => crystals >= TECH_DEBT_FORGIVENESS_COST && (setCrystals(c => c - TECH_DEBT_FORGIVENESS_COST), forgiveTechDebt())} 
                  disabled={crystals < TECH_DEBT_FORGIVENESS_COST} 
                  className="px-3 md:px-4 py-2 bg-purple-600 disabled:bg-gray-800 text-white disabled:text-gray-500 font-bold text-[9px] md:text-[10px] rounded-lg uppercase"
                >
                  Buy ({TECH_DEBT_FORGIVENESS_COST} 💎)
                </button>
              </div>
              
              <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-2xl flex items-center justify-between group hover:border-red-500/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-2xl md:text-3xl">🎟️</div>
                  <div className="flex flex-col">
                    <span className="text-[10px] md:text-xs font-bold text-white uppercase tracking-wider">Билет в Рейд</span>
                    <span className="text-[8px] md:text-[10px] text-gray-500 uppercase">Start Boss Raid</span>
                  </div>
                </div>
                <button 
                  onClick={() => crystals >= 5 && (setCrystals(c => c - 5), setRaidTickets(t => t + 1))} 
                  disabled={crystals < 5} 
                  className="px-3 md:px-4 py-2 bg-red-600 disabled:bg-gray-800 text-white disabled:text-gray-500 font-bold text-[9px] md:text-[10px] rounded-lg uppercase"
                >
                  Buy (5 💎)
                </button>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-4 px-1">Armory</h3>
            <div className="grid gap-3">
              {ARTIFACTS.map(art => {
                const isOwned = inventory.includes(art.id);
                return (
                  <div key={art.id} className="p-4 bg-gray-900/50 border border-gray-800 rounded-2xl flex items-center justify-between hover:border-yellow-500/30 transition-all">
                    <div className="flex items-center gap-4 max-w-[65%]">
                      <div className="text-xl md:text-2xl shrink-0">{art.icon}</div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] md:text-xs font-bold text-white uppercase tracking-wider truncate">{art.name}</span>
                        <span className="text-[8px] md:text-[10px] text-gray-500 uppercase truncate">{art.description}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => !isOwned && crystals >= art.cost && (setCrystals(c => c - art.cost), setInventory(i => [...i, art.id]))} 
                      disabled={isOwned || crystals < art.cost} 
                      className={`px-3 md:px-4 py-2 font-bold text-[9px] md:text-[10px] rounded-lg uppercase shrink-0 ${isOwned ? "bg-emerald-500/10 text-emerald-500" : "bg-yellow-600 text-white disabled:bg-gray-800"}`}
                    >
                      {isOwned ? "Owned" : `${art.cost} 💎`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
