import { useEffect, useState } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { ViewHeader } from '../widgets/ViewHeader';
import { HelpDrawer } from '../widgets/HelpDrawer';
import type { HelpSection } from '../widgets/HelpDrawer';
import { COMPANIES } from '../shared/constants';
import type { Offer } from '../shared/types';

const CAREER_HELP: HelpSection[] = [
  {
    icon: '🏢',
    title: 'Собеседования в компаниях',
    content: 'Каждая компания — это серия вопросов. Если средний балл всех ответов ≥ 80 — ты проходишь собеседование и получаешь постоянный оффер-контракт с множителями.',
    tips: [
      'Сложность вопросов зависит от престижности компании.',
      'Чем выше бонус EXP оффера — тем ценнее контракт.',
    ],
  },
  {
    icon: '⚔️',
    title: 'Босс-Рейды',
    content: '3 вопроса уровня Senior за 1 билет 🏟️. При среднем балле ≥ 80 — случайный оффер-контракт. Редкость оффера вырастает с навыками Resume Optimization в Matrix.',
  },
  {
    icon: '📜',
    title: 'Офферы-контракты',
    content: 'Постоянные мультипликаторы EXP и кристаллов. Можно экипировать один активный контракт. Некоторые офферы имеют штраф на техдолг — выбирай внимательно!',
  },
  {
    icon: '💡',
    title: 'Стратегия',
    content: 'Проходи собеседования только после практики на Арене. Сначала возьми контракт с максимальным бонусом EXP для ускорения прокачки.',
  },
];

export const CareerPage = () => {
  const [showHelp, setShowHelp] = useState(false);
  // Subscribe to Zustand state
  const crystals = useGameStore(state => state.crystals);
  const offers = useGameStore(state => state.offers);
  const activeOffer = useGameStore(state => state.activeOffer);

  // Store actions
  const startCompanyRaid = useGameStore(state => state.actions.startCompanyRaid);
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);
  const equipOffer = useGameStore(state => state.actions.equipOffer);
  const removeOffer = useGameStore(state => state.actions.removeOffer);

  // Dev QA helper
  useEffect(() => {
    const win = window as typeof globalThis & { addTestOffer?: (rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary') => void };
    win.addTestOffer = (rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary') => {
      const companyName = rarity === 'Legendary' ? 'GigaCorp Quantum' :
                          rarity === 'Epic' ? 'Goldman FinTech' :
                          rarity === 'Rare' ? 'CryptoVault Inc' : 'Stealth AI Startup';
      
      let exp = 1.2;
      let cry = 1.2;
      let penalty = 0;
      if (rarity === 'Rare') { exp = 1.55; cry = 1.45; penalty = 1; }
      else if (rarity === 'Epic') { exp = 2.10; cry = 1.95; penalty = 3; }
      else if (rarity === 'Legendary') { exp = 3.25; cry = 2.80; penalty = 5; }

      const mockOffer: Offer = {
        id: crypto.randomUUID(),
        companyName,
        rarity,
        multipliers: { exp, crystals: cry },
        techDebtPenalty: penalty
      };
      
      useGameStore.getState().actions.addOffer(mockOffer);
      console.log(`%c[QA Helper] Rolled test ${rarity} offer:`, 'color: #f59e0b; font-weight: bold;', mockOffer);
    };

    return () => {
      delete win.addTestOffer;
    };
  }, []);

  const getRarityBadgeClasses = (rarity: string) => {
    switch (rarity) {
      case 'Legendary': return 'text-amber-500 bg-amber-50 border-amber-250 shadow-amber-100/50';
      case 'Epic': return 'text-purple-600 bg-purple-50 border-purple-200 shadow-purple-100/50';
      case 'Rare': return 'text-blue-600 bg-blue-50 border-blue-200 shadow-blue-100/50';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  const getRarityBorderClasses = (rarity: string) => {
    switch (rarity) {
      case 'Legendary': return 'border-amber-400 bg-gradient-to-br from-white to-amber-50/10 shadow-amber-100/50';
      case 'Epic': return 'border-purple-300 bg-gradient-to-br from-white to-purple-50/10 shadow-purple-100/50';
      case 'Rare': return 'border-blue-300 bg-gradient-to-br from-white to-blue-50/10 shadow-blue-100/50';
      default: return 'border-slate-200 bg-white';
    }
  };

  return (
    <div className="w-full max-w-4xl mt-4 md:mt-8 animate-in fade-in duration-700 px-2 md:px-0 font-sans pb-16">
      <HelpDrawer isOpen={showHelp} onClose={() => setShowHelp(false)} pageTitle="Career Map" sections={CAREER_HELP} />
      <ViewHeader 
        title="Career Hub & Dungeons" 
        onBack={() => setCurrentView('dashboard')}
        onHelp={() => setShowHelp(true)}
      />

      {/* SECTION 1: ACTIVE EMPLOYMENT */}
      <div className="mt-8 mb-10">
        <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Current Employment Status</h2>
        {!activeOffer ? (
          <div className="bg-slate-100 border border-slate-200 rounded-3xl p-8 text-center flex flex-col items-center justify-center min-h-[160px] shadow-inner relative overflow-hidden">
            <div className="text-4xl mb-3">🕸️</div>
            <h3 className="text-lg font-bold text-slate-700 mb-1">Status: Unemployed (Freelancer)</h3>
            <p className="text-xs text-slate-500 max-w-md leading-relaxed">
              You are currently doing manual gigs without passive corporate contract benefits. Apply to companies below or complete boss raids to receive offers!
            </p>
          </div>
        ) : (
          <div className={`border-2 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-6 ${getRarityBorderClasses(activeOffer.rarity)}`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-rose-500/5 to-transparent rounded-full blur-3xl pointer-events-none"></div>
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border shadow-sm ${getRarityBadgeClasses(activeOffer.rarity)}`}>
                  {activeOffer.rarity}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Contract</span>
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight font-mono">{activeOffer.companyName}</h3>
              
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm text-xs">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px]">EXP Bonus:</span>
                  <span className="text-rose-600 font-mono font-black">+{activeOffer.multipliers.exp}x</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm text-xs">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px]">Crystal Bonus:</span>
                  <span className="text-cyan-600 font-mono font-black">+{activeOffer.multipliers.crystals}x</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm text-xs">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px]">Tech Debt:</span>
                  <span className={`font-mono font-black ${activeOffer.techDebtPenalty > 0 ? 'text-amber-500' : 'text-slate-500'}`}>
                    +{activeOffer.techDebtPenalty}
                  </span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => equipOffer('')}
              className="px-6 py-3.5 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-xl transition-all uppercase tracking-widest text-xs cursor-pointer shadow-sm active:scale-95 whitespace-nowrap self-stretch md:self-auto text-center"
            >
              Resign / Unequip
            </button>
          </div>
        )}
      </div>

      {/* SECTION 2: TARGETED INTERVIEWS (DUNGEONS) */}
      <div className="mb-10">
        <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Targeted Dungeons (Company Interviews)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COMPANIES.map(company => {
            const canAfford = crystals >= company.cost;

            return (
              <div 
                key={company.id}
                className={`relative bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between transition-all overflow-hidden shadow-sm hover:border-blue-300 hover:shadow-md duration-300`}
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="text-4xl bg-slate-50 p-3 rounded-2xl border border-slate-200 shadow-inner">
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

                  <h3 className="text-lg font-black text-slate-800 mb-1 leading-snug">{company.name}</h3>
                  <p className="text-[11px] text-slate-450 mb-4 h-10 leading-relaxed overflow-hidden">
                    {company.description}
                  </p>

                  <div className="flex flex-col gap-2 mb-6">
                    <div className="flex justify-between text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 shadow-sm">
                      <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px]">Base Reward</span>
                      <span className="text-amber-700 font-bold font-mono">x{company.offerMultiplier.toFixed(1)} Tiers</span>
                    </div>
                    <div className="flex justify-between text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 shadow-sm">
                      <span className="text-slate-400 font-bold uppercase tracking-wider text-[8px]">Interview Format</span>
                      <span className="text-slate-700 font-bold">{company.questionsCount} Questions</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => startCompanyRaid(company.id)}
                  disabled={!canAfford}
                  className={`w-full py-3.5 rounded-xl font-bold uppercase tracking-widest text-xs transition-all cursor-pointer ${
                    canAfford
                      ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-sm'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                  }`}
                >
                  {canAfford 
                    ? `Apply for ${company.cost} 💎` 
                    : `Need ${company.cost} 💎`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: INVENTORY */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Offers Inventory ({offers.length} / 10)</h2>
          <span className="text-[10px] text-slate-400 font-medium">Equip one offer for multiplier bonuses.</span>
        </div>

        {offers.length === 0 ? (
          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-10 text-center flex flex-col items-center justify-center min-h-[160px]">
            <div className="text-4xl mb-3">💼</div>
            <h3 className="text-base font-bold text-slate-400 mb-1">Inventory Empty</h3>
            <p className="text-[11px] text-slate-400 max-w-sm leading-relaxed">
              No rolled offers in inventory. Complete interviews or Boss Raids to acquire corporate bonuses.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map(offer => {
              const isEquipped = activeOffer?.id === offer.id;

              return (
                <div 
                  key={offer.id}
                  className={`border-2 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all relative overflow-hidden ${
                    isEquipped ? getRarityBorderClasses(offer.rarity) + ' shadow-md' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2.5">
                      <h4 className="text-base font-black text-slate-800 tracking-tight font-mono truncate">{offer.companyName}</h4>
                      <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border shadow-sm ${getRarityBadgeClasses(offer.rarity)}`}>
                        {offer.rarity}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 shadow-sm text-center">
                        <span className="text-[7px] text-slate-400 uppercase block font-bold">EXP Mult</span>
                        <span className="text-xs font-mono font-black text-rose-600">+{offer.multipliers.exp}x</span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 shadow-sm text-center">
                        <span className="text-[7px] text-slate-400 uppercase block font-bold">Crystal Mult</span>
                        <span className="text-xs font-mono font-black text-cyan-600">+{offer.multipliers.crystals}x</span>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 shadow-sm text-center">
                        <span className="text-[7px] text-slate-400 uppercase block font-bold">Tech Debt</span>
                        <span className={`text-xs font-mono font-black ${offer.techDebtPenalty > 0 ? 'text-amber-500' : 'text-slate-400'}`}>
                          +{offer.techDebtPenalty}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => equipOffer(isEquipped ? '' : offer.id)}
                      className={`flex-1 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider cursor-pointer transition-all ${
                        isEquipped
                          ? 'bg-slate-100 border border-slate-350 text-slate-600 hover:bg-slate-200'
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow active:scale-95'
                      }`}
                    >
                      {isEquipped ? 'Unequip' : 'Equip'}
                    </button>
                    <button
                      onClick={() => removeOffer(offer.id)}
                      className="px-3.5 py-2.5 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 active:scale-95 transition-all rounded-lg font-bold text-xs uppercase tracking-wider cursor-pointer"
                      title="Decline and permanently delete this offer"
                    >
                      Burn
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

