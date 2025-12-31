import { useState } from 'react';
import { SettingsModal } from '../widgets/SettingsModal';
import { HelpDrawer } from '../widgets/HelpDrawer';
import type { HelpSection } from '../widgets/HelpDrawer';
import { MAX_FOCUS_CAPACITY } from '../shared/constants/economy';
import { useGameStore } from '../shared/store/useGameStore';
import { selectCurrentFocus } from '../entities/economy/model/economySlice';
import type { ViewType } from '../shared/types';
import { useClaimIdleRewards } from '../features/claim-idle-rewards/model/useClaimIdleRewards';
import { StatCard } from '../entities/player/ui/StatCard';
import { ReviewWidget } from '../features/spaced-repetition/ui/ReviewWidget';
import { DailyChallengeWidget } from '../features/daily-challenge/ui/DailyChallengeWidget';
import { EventBanner } from '../features/weekly-event/ui/EventBanner';

export const DashboardPage = () => {
  const currentFocus = useGameStore(selectCurrentFocus);
  const streak = useGameStore(state => state.streak);
  const raidTickets = useGameStore(state => state.raidTickets);
  const inventory = useGameStore(state => state.inventory);
  const juniorLevel = useGameStore(state => state.juniorLevel);
  const lastClaimTimestamp = useGameStore(state => state.lastClaimTimestamp);

  const setCurrentView = useGameStore(state => state.actions.setCurrentView);

  const { unclaimedCrystals, claim } = useClaimIdleRewards();

  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const DASHBOARD_HELP: HelpSection[] = [
    {
      icon: '🏠',
      title: 'Главная — твой Офис',
      content: 'Здесь живёт твоя команда стажёров. Пока тебя нет, они работают и приносят кристаллы каждый час. Максимальный буфер — 12 часов работы.',
    },
    {
      icon: '💎',
      title: 'Пассивный доход',
      content: 'Стажёры зарабатывают 0.5 кристалла в час за каждый уровень. Навыки ветки Hard Engineering и активный оффер дополнительно множат доход.',
    },
    {
      icon: '⚡',
      title: 'Фокус',
      content: 'Отображается в панели навигации. С максимумом 40 зарядов. Каждые 4 часа — +1 заряд восстанавливается. Управляй через Таверну.',
    },
    {
      icon: '🔥',
      title: 'Стрик',
      content: 'Ежедневный заход поддерживает стрик. Стрик имеет влияние на будущие механики (в разработке).',
    },
    {
      icon: '🚦',
      title: 'Навигация',
      content: 'Используй карточки в половине экрана для перехода в разделы. Arena — главное место прокачки.',
    },
  ];

  const [now] = useState(() => Date.now());

  const hoursPassed = Math.min(12, (now - lastClaimTimestamp) / 3600000);
  const bufferPercent = Math.min(100, (hoursPassed / 12) * 100);

  const stats = [
    { label: 'Focus', value: `${currentFocus}/${MAX_FOCUS_CAPACITY}`, icon: '🧠', color: 'text-blue-600' },
    { label: 'Streak', value: `${streak} Days`, icon: '🔥', color: 'text-orange-600' },
    { label: 'Tickets', value: raidTickets, icon: '🎟️', color: 'text-rose-600' },
    { label: 'Artifacts', value: inventory.length, icon: '💍', color: 'text-amber-600' }
  ];

  const navItems: Array<{ view: ViewType; label: string; title: string; desc: string; icon: string; color: string; textColor: string }> = [
    { view: 'arena', label: 'Training', title: 'Enter Arena', desc: 'Practise single questions and earn EXP.', icon: '⚔️', color: 'hover:border-blue-300 hover:shadow-md', textColor: 'text-blue-600' },
    { view: 'archive', label: 'Knowledge', title: 'Archive', desc: 'Review your legendary answers and raids.', icon: '📜', color: 'hover:border-emerald-300 hover:shadow-md', textColor: 'text-emerald-600' },
    { view: 'talents', label: 'Mastery', title: 'Talent Tree', desc: 'Check your skills progression.', icon: '🔮', color: 'hover:border-indigo-300 hover:shadow-md', textColor: 'text-indigo-650' },
    { view: 'tavern', label: 'Rest', title: 'The Tavern', desc: 'Buy energy, artifacts and raid tickets.', icon: '🍺', color: 'hover:border-amber-300 hover:shadow-md', textColor: 'text-amber-650' },
    { view: 'career', label: 'Corporate', title: 'Career Map', desc: 'Interview at companies for permanent multipliers.', icon: '💼', color: 'hover:border-indigo-300 hover:shadow-md', textColor: 'text-indigo-650' },
    { view: 'training', label: 'Grind', title: 'Training Grounds', desc: 'Fast-paced multiple choice tests without the Oracle.', icon: '📚', color: 'hover:border-rose-300 hover:shadow-md', textColor: 'text-rose-605' },
    { view: 'problems', label: 'Code', title: 'Live Code Arena', desc: 'Write real implementations — debounce, curry, LRU cache and more.', icon: '💻', color: 'hover:border-emerald-300 hover:shadow-md', textColor: 'text-emerald-600' },
    { view: 'mock-interview', label: 'Interview', title: 'Mock Interview', desc: '5 questions, 20 min timer — simulate a real tech interview.', icon: '🎯', color: 'hover:border-indigo-300 hover:shadow-md', textColor: 'text-indigo-600' },
    { view: 'mainframe', label: 'Analytics', title: 'The Mainframe', desc: 'View your Neural Heat and corporate affinities.', icon: '📊', color: 'hover:border-sky-300 hover:shadow-md', textColor: 'text-sky-600' },
    { view: 'factions', label: 'Community', title: 'Factions', desc: 'Join a faction and compete in monthly season rankings.', icon: '⚔️', color: 'hover:border-violet-300 hover:shadow-md', textColor: 'text-violet-600' }
  ];

  return (
    <div className="w-full max-w-2xl mt-4 md:mt-12 animate-in fade-in duration-700 px-2 md:px-0">
      <div className="flex justify-between items-center mb-8">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Node</span>
          <span className="text-xs font-mono font-bold text-blue-600">IDD_USER_01</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHelp(true)}
            title="Справка"
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white shadow-sm text-slate-500 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50 transition-all text-sm font-black"
          >
            ?
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-lg shadow-sm cursor-pointer"
          >
            ⚙️
          </button>
        </div>
      </div>

      <EventBanner />
      <DailyChallengeWidget onStart={() => setCurrentView('daily-challenge')} />
      <ReviewWidget onStart={() => setCurrentView('review')} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-12">
        {stats.map(stat => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="bg-white border border-slate-200 p-6 rounded-[2rem] mb-8 md:mb-12 relative overflow-hidden shadow-sm">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-50 to-transparent pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xl animate-bounce">👨‍💻</span>
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Junior Dev Team</span>
              <span className="px-2 py-0.5 bg-blue-50 border border-blue-200 rounded-full text-[8px] font-bold text-blue-700 uppercase">
                Level {juniorLevel}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1.5 font-sans">Passive Code Production</h3>
            <p className="text-[11px] text-slate-500 mb-4 leading-normal font-sans">
              Ваши стажёры пишут автотесты и фиксят баги. Каждые 12 часов необходимо утверждать их PR, иначе буфер переполнится!
            </p>
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] font-bold text-slate-450 uppercase tracking-wider">
                <span>PR Buffer Capacity</span>
                <span>{hoursPassed.toFixed(1)}h / 12.0h</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 border border-slate-200 rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${bufferPercent}%` }}
                />
              </div>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center shrink-0 min-w-[160px] p-4 bg-slate-50 border border-slate-200 rounded-2xl">
            <span className="text-[8px] font-bold text-slate-450 uppercase tracking-widest mb-1">Unclaimed Crystals</span>
            <span className="text-3xl font-black text-slate-900 mb-3 flex items-center gap-1.5 font-mono">
              {unclaimedCrystals} <span className="text-xl">💎</span>
            </span>
            <button
              onClick={claim}
              disabled={unclaimedCrystals === 0}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:opacity-40 text-white disabled:text-slate-400 font-bold text-[9px] uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Approve PRs (Claim)
            </button>
            <span className="text-[8px] text-blue-600 font-black uppercase tracking-wider mt-2.5">
              +{juniorLevel * 0.5} 💎 / Hour Passive
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {navItems.map(item => (
          <button
            key={item.view}
            onClick={() => setCurrentView(item.view)}
            className={`group relative bg-white border border-slate-200 p-6 md:p-8 rounded-3xl text-left ${item.color} transition-all overflow-hidden cursor-pointer shadow-sm`}
          >
            <div className="absolute top-0 right-0 p-4 text-4xl opacity-10 group-hover:opacity-30 group-hover:scale-110 transition-all">{item.icon}</div>
            <span className={`text-[10px] font-black ${item.textColor} uppercase tracking-widest block mb-2`}>{item.label}</span>
            <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
          </button>
        ))}
      </div>

      <HelpDrawer isOpen={showHelp} onClose={() => setShowHelp(false)} pageTitle="Dashboard" sections={DASHBOARD_HELP} />
      <SettingsModal show={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
};
