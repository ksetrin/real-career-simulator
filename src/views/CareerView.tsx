import { useState } from 'react';
import type { GameState } from '../shared/hooks/useGameState';
import { ViewHeader } from '../widgets/ViewHeader';
import { COMPANIES } from '../shared/constants';

export const CareerView = ({ gameState }: { gameState: GameState }) => {
  const { 
    crystals, 
    offers, 
    startCompanyRaid 
  } = gameState;

  return (
    <div className="w-full max-w-4xl mt-4 md:mt-8 animate-in fade-in duration-700 px-2 md:px-0">
      <ViewHeader 
        title="Career Map" 
        subtitle="Apply to companies for permanent multipliers" 
        onBack={() => gameState.setCurrentView('dashboard')} 
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {COMPANIES.map(company => {
          const isOwned = offers.includes(company.id);
          const canAfford = crystals >= company.cost;

          return (
            <div 
              key={company.id}
              className={`relative bg-[#111] border ${isOwned ? 'border-amber-500/50' : 'border-gray-800'} rounded-3xl p-6 flex flex-col justify-between transition-all overflow-hidden ${!isOwned && canAfford ? 'hover:border-blue-500/50' : ''}`}
            >
              {isOwned && (
                <div className="absolute top-0 right-0 p-4 text-4xl opacity-10">
                  {company.icon}
                </div>
              )}
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="text-4xl bg-gray-900/50 p-3 rounded-2xl border border-gray-800">
                    {company.icon}
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-gray-500 uppercase block tracking-widest">Difficulty</span>
                    <div className="flex gap-1 justify-end mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div 
                          key={i} 
                          className={`w-2 h-2 rounded-full ${i < company.difficulty ? 'bg-red-500' : 'bg-gray-800'}`} 
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-2">{company.name}</h3>
                <p className="text-xs text-gray-400 mb-4 h-12">
                  {company.description}
                </p>

                <div className="flex flex-col gap-2 mb-6">
                  <div className="flex justify-between text-xs bg-black/40 p-2 rounded-lg border border-white/5">
                    <span className="text-gray-500">Reward</span>
                    <span className="text-amber-400 font-bold">x{company.offerMultiplier.toFixed(1)} Global EXP</span>
                  </div>
                  <div className="flex justify-between text-xs bg-black/40 p-2 rounded-lg border border-white/5">
                    <span className="text-gray-500">Format</span>
                    <span className="text-gray-300 font-bold">{company.questionsCount} Questions Raid</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => startCompanyRaid(company.id)}
                disabled={isOwned || !canAfford}
                className={`w-full py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${
                  isOwned
                    ? 'bg-amber-500/10 text-amber-500/50 border border-amber-500/20 cursor-not-allowed'
                    : canAfford
                      ? 'bg-blue-600 text-white hover:bg-blue-500 active:scale-95'
                      : 'bg-gray-900 text-gray-600 cursor-not-allowed border border-gray-800'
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
