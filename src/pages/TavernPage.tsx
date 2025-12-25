import { useState } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { ViewHeader } from '../widgets/ViewHeader';
import { HelpDrawer } from '../widgets/HelpDrawer';
import type { HelpSection } from '../widgets/HelpDrawer';
import { ARTIFACTS } from '../shared/constants';
import { JUNIOR_BASE_PRODUCTION_RATE } from '../shared/constants/economy';
import { useTavernTransaction } from '../features/tavern-transaction/model/useTavernTransaction';

const TAVERN_HELP: HelpSection[] = [
  {
    icon: '🦪',
    title: 'Сброс Фокуса',
    content: 'Убирает 10 старых записей истории фокуса — эффективно восстанавливает 10 единиц энергии сразу. Полезно если нужно продолжать работу прямо сейчас.',
  },
  {
    icon: '📜',
    title: 'Свиток Прощения',
    content: 'Удаляет 10 старых записей техдолга из архива. Быстро снижает долг без рефакторинга. Альтернатива В архиве (Forgive).',
  },
  {
    icon: '🏟️',
    title: 'Билет в Рейд',
    content: 'Даёт доступ к Bosss Raid в разделе Career. Каждый рейд — 3 вопроса Senior-уровня и случайный оффер при успехе.',
  },
  {
    icon: '👨‍💻',
    title: 'Обучение стажёров',
    content: 'Повышает уровень команды — растёт пассивная генерация кристаллов в час. То же самое есть и на Главной странице.',
  },
  {
    icon: '💍',
    title: 'Артефакты',
    content: 'Постоянные мультипликаторы EXP. Глобальные (для всех категорий) и специфичные (для одной темы). Скапливаются — купи несколько для максимального эффекта.',
  },
];

export const TavernPage = () => {
  const { crystals, inventory, juniorLevel, focusResetCost, forgivenessCost, juniorUpgradeCost, purchaseItem } = useTavernTransaction();
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <HelpDrawer isOpen={showHelp} onClose={() => setShowHelp(false)} pageTitle="Oracle's Tavern" sections={TAVERN_HELP} />
      <ViewHeader title="Oracle's Tavern" onBack={() => setCurrentView('dashboard')} onHelp={() => setShowHelp(true)} />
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
                  onClick={() => purchaseItem('focus_reset')}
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
                  onClick={() => purchaseItem('forgiveness')}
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
                  onClick={() => purchaseItem('raid_ticket')}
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
                  onClick={() => purchaseItem('junior_upgrade')}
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
                      onClick={() => purchaseItem(art.id)}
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
