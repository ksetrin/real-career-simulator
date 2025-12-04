import { useGameStore } from '../shared/store/useGameStore';
import { ViewHeader } from '../widgets/ViewHeader';
import { ARTIFACTS } from '../shared/constants';
import { 
  FOCUS_RESET_COST, 
  TECH_DEBT_FORGIVENESS_COST,
  INFLATION_BASE_RATE,
  JUNIOR_BASE_PRODUCTION_RATE,
  JUNIOR_UPGRADE_BASE_COST,
  JUNIOR_UPGRADE_COST_MULTIPLIER
} from '../shared/constants/economy';

export const TavernView = () => {
  // Subscribe to Zustand state
  const crystals = useGameStore(state => state.crystals);
  const inventory = useGameStore(state => state.inventory);
  const level = useGameStore(state => state.level);
  const juniorLevel = useGameStore(state => state.juniorLevel);

  // Store actions
  const setCrystals = useGameStore(state => state.actions.setCrystals);
  const resetFocus = useGameStore(state => state.actions.resetFocus);
  const forgiveTechDebt = useGameStore(state => state.actions.forgiveTechDebt);
  const setRaidTickets = useGameStore(state => state.actions.setRaidTickets);
  const setInventory = useGameStore(state => state.actions.setInventory);
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);
  const upgradeJuniors = useGameStore(state => state.actions.upgradeJuniors);

  const playerLevel = level;
  const focusResetCost = Math.round(FOCUS_RESET_COST * Math.pow(INFLATION_BASE_RATE, playerLevel));
  const forgivenessCost = Math.round(TECH_DEBT_FORGIVENESS_COST * Math.pow(INFLATION_BASE_RATE, playerLevel));
  const juniorUpgradeCost = Math.round(JUNIOR_UPGRADE_BASE_COST * Math.pow(JUNIOR_UPGRADE_COST_MULTIPLIER, juniorLevel));

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <ViewHeader title="Oracle's Tavern" onBack={() => setCurrentView('dashboard')} />
      <div className="relative animate-in zoom-in-95 duration-500 flex flex-col items-center py-8 md:py-12 px-6 md:px-8 bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-55/40 to-transparent pointer-events-none"></div>
        <div className="text-6xl md:text-7xl mb-6 animate-pulse">🍺</div>
        <h2 className="text-xl md:text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter text-center">Таверна "У Оракула"</h2>
        
        <div className="w-full space-y-8 mt-8">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-455 mb-4 px-1">Consumables</h3>
            <div className="grid gap-3">
              <div className="p-4 bg-slate-55 border border-slate-200 rounded-2xl flex items-center justify-between group hover:border-blue-300 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-2xl md:text-3xl">🧪</div>
                  <div className="flex flex-col">
                    <span className="text-[10px] md:text-xs font-bold text-slate-800 uppercase tracking-wider">Сброс Фокуса</span>
                    <span className="text-[8px] md:text-[10px] text-slate-500 uppercase">Clear oldest 10 focus history</span>
                  </div>
                </div>
                <button 
                  onClick={() => crystals >= focusResetCost && (setCrystals(c => c - focusResetCost), resetFocus(10))} 
                  disabled={crystals < focusResetCost} 
                  className="px-3 md:px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white disabled:text-slate-450 font-bold text-[9px] md:text-[10px] rounded-lg uppercase cursor-pointer"
                >
                  Buy ({focusResetCost} 💎)
                </button>
              </div>

              <div className="p-4 bg-slate-55 border border-slate-200 rounded-2xl flex items-center justify-between group hover:border-indigo-300 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-2xl md:text-3xl">📜</div>
                  <div className="flex flex-col">
                    <span className="text-[10px] md:text-xs font-bold text-slate-800 uppercase tracking-wider">Свиток Прощения</span>
                    <span className="text-[8px] md:text-[10px] text-slate-500 uppercase">Forgive/Burn oldest 10 tech debt logs</span>
                  </div>
                </div>
                <button 
                  onClick={() => crystals >= forgivenessCost && (setCrystals(c => c - forgivenessCost), forgiveTechDebt())} 
                  disabled={crystals < forgivenessCost} 
                  className="px-3 md:px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white disabled:text-slate-450 font-bold text-[9px] md:text-[10px] rounded-lg uppercase cursor-pointer"
                >
                  Buy ({forgivenessCost} 💎)
                </button>
              </div>
              
              <div className="p-4 bg-slate-55 border border-slate-200 rounded-2xl flex items-center justify-between group hover:border-rose-300 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-2xl md:text-3xl">🎟️</div>
                  <div className="flex flex-col">
                    <span className="text-[10px] md:text-xs font-bold text-slate-800 uppercase tracking-wider">Билет в Рейд</span>
                    <span className="text-[8px] md:text-[10px] text-slate-500 uppercase">Start Boss Raid</span>
                  </div>
                </div>
                <button 
                  onClick={() => crystals >= 5 && (setCrystals(c => c - 5), setRaidTickets(t => t + 1))} 
                  disabled={crystals < 5} 
                  className="px-3 md:px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 text-white disabled:text-slate-450 font-bold text-[9px] md:text-[10px] rounded-lg uppercase cursor-pointer"
                >
                  Buy (5 💎)
                </button>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-455 mb-4 px-1">Upgrades</h3>
            <div className="grid gap-3">
              <div className="p-4 bg-slate-55 border border-slate-200 rounded-2xl flex items-center justify-between group hover:border-amber-300 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-2xl md:text-3xl">👨‍💻</div>
                  <div className="flex flex-col">
                    <span className="text-[10px] md:text-xs font-bold text-slate-800 uppercase tracking-wider">Обучение стажёров</span>
                    <span className="text-[8px] md:text-[10px] text-slate-500 uppercase">
                      Level {juniorLevel} &rarr; {juniorLevel + 1} | Passive Rate: {juniorLevel * JUNIOR_BASE_PRODUCTION_RATE} &rarr; {(juniorLevel + 1) * JUNIOR_BASE_PRODUCTION_RATE} 💎/hr
                    </span>
                  </div>
                </div>
                <button 
                  onClick={upgradeJuniors} 
                  disabled={crystals < juniorUpgradeCost} 
                  className="px-3 md:px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 text-white disabled:text-slate-450 font-bold text-[9px] md:text-[10px] rounded-lg uppercase cursor-pointer"
                >
                  Train ({juniorUpgradeCost} 💎)
                </button>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-455 mb-4 px-1">Armory</h3>
            <div className="grid gap-3">
              {ARTIFACTS.map(art => {
                const isOwned = inventory.includes(art.id);
                return (
                  <div key={art.id} className="p-4 bg-slate-55 border border-slate-200 rounded-2xl flex items-center justify-between hover:border-amber-350 transition-all shadow-sm">
                    <div className="flex items-center gap-4 max-w-[65%]">
                      <div className="text-xl md:text-2xl shrink-0">{art.icon}</div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] md:text-xs font-bold text-slate-800 uppercase tracking-wider truncate">{art.name}</span>
                        <span className="text-[8px] md:text-[10px] text-slate-500 uppercase truncate">{art.description}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => !isOwned && crystals >= art.cost && (setCrystals(c => c - art.cost), setInventory(i => [...i, art.id]))} 
                      disabled={isOwned || crystals < art.cost} 
                      className={`px-3 md:px-4 py-2 font-bold text-[9px] md:text-[10px] rounded-lg uppercase shrink-0 cursor-pointer ${isOwned ? "bg-emerald-50 text-emerald-700 border border-emerald-250" : "bg-amber-600 hover:bg-amber-700 text-white disabled:bg-slate-200"}`}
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
