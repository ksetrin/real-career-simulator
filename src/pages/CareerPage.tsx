import { useGameStore } from '../shared/store/useGameStore';
import { ViewHeader } from '../widgets/ViewHeader';
import { COMPANIES } from '../shared/constants';

export const CareerPage = () => {
  // Subscribe to Zustand state
  const crystals = useGameStore(state => state.crystals);
  const offers = useGameStore(state => state.offers);

  // Store actions
  const startCompanyRaid = useGameStore(state => state.actions.startCompanyRaid);
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);

  return (
    <div className="w-full max-w-4xl mt-4 md:mt-8 animate-in fade-in duration-700 px-2 md:px-0">
      <ViewHeader 
        title="Career Map" 
        onBack={() => setCurrentView('dashboard')} 
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {COMPANIES.map(company => {
          const isOwned = offers.includes(company.id);
          const canAfford = crystals >= company.cost;

          return (
            <div 
              key={company.id}
              className={`relative bg-white border ${isOwned ? 'border-amber-300' : 'border-slate-200'} rounded-3xl p-6 flex flex-col justify-between transition-all overflow-hidden shadow-sm ${!isOwned && canAfford ? 'hover:border-blue-300' : ''}`}
            >
              {isOwned && (
                <div className="absolute top-0 right-0 p-4 text-4xl opacity-10">
                  {company.icon}
                </div>
              )}
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="text-4xl bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    {company.icon}
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-slate-400 uppercase block tracking-widest">Difficulty</span>
                    <div className="flex gap-1 justify-end mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div 
                          key={i} 
                          className={`w-2 h-2 rounded-full ${i < company.difficulty ? 'bg-rose-500' : 'bg-slate-200'}`} 
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-800 mb-2">{company.name}</h3>
                <p className="text-xs text-slate-500 mb-4 h-12 leading-relaxed">
                  {company.description}
                </p>

                <div className="flex flex-col gap-2 mb-6">
                  <div className="flex justify-between text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 shadow-sm">
                    <span className="text-slate-450 font-bold uppercase tracking-wider text-[8px] md:text-[9px]">Reward</span>
                    <span className="text-amber-700 font-bold">x{company.offerMultiplier.toFixed(1)} Global EXP</span>
                  </div>
                  <div className="flex justify-between text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 shadow-sm">
                    <span className="text-slate-455 font-bold uppercase tracking-wider text-[8px] md:text-[9px]">Format</span>
                    <span className="text-slate-700 font-bold">{company.questionsCount} Questions Raid</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => startCompanyRaid(company.id)}
                disabled={isOwned || !canAfford}
                className={`w-full py-3 rounded-xl font-bold uppercase tracking-widest text-xs transition-all cursor-pointer ${
                  isOwned
                    ? 'bg-amber-50 text-amber-700 border border-amber-250 cursor-not-allowed'
                    : canAfford
                      ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-sm'
                      : 'bg-slate-105 text-slate-400 cursor-not-allowed border border-slate-200'
                }`}
              >
                {isOwned 
                  ? 'Offer Accepted' 
                  : canAfford 
                    ? `Apply for ${company.cost} 💎` 
                    : `Need ${company.cost} 💎`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
