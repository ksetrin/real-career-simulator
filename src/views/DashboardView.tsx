import { useState } from 'react';
import { SettingsModal } from '../widgets/SettingsModal';
import { MAX_FOCUS_CAPACITY } from '../shared/constants/economy';
import { 
  useGameStore, 
  selectCurrentFocus, 
  selectUnclaimedCrystals 
} from '../shared/store/useGameStore';

export const DashboardView = () => {
  // Subscribe to Zustand store state and selectors
  const currentFocus = useGameStore(selectCurrentFocus);
  const streak = useGameStore(state => state.streak);
  const raidTickets = useGameStore(state => state.raidTickets);
  const inventory = useGameStore(state => state.inventory);
  const juniorLevel = useGameStore(state => state.juniorLevel);
  const lastClaimTimestamp = useGameStore(state => state.lastClaimTimestamp);
  const unclaimedCrystals = useGameStore(selectUnclaimedCrystals);

  // Store actions
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);
  const claimIdleCrystals = useGameStore(state => state.actions.claimIdleCrystals);

  const [showSettings, setShowSettings] = useState(false);

  const hoursPassed = Math.min(12, (Date.now() - lastClaimTimestamp) / 3600000);
  const bufferPercent = Math.min(100, (hoursPassed / 12) * 100);

  const stats = [
    { label: 'Focus', value: `${currentFocus}/${MAX_FOCUS_CAPACITY}`, icon: '🧠', color: 'text-blue-600' },
    { label: 'Streak', value: `${streak} Days`, icon: '🔥', color: 'text-orange-600' },
    { label: 'Tickets', value: raidTickets, icon: '🎟️', color: 'text-rose-600' },
    { label: 'Artifacts', value: inventory.length, icon: '💍', color: 'text-amber-600' }
  ];

  const navItems = [
    { 
      view: 'arena', 
      label: 'Training', 
      title: 'Enter Arena', 
      desc: 'Practise single questions and earn EXP.', 
      icon: '⚔️', 
      color: 'hover:border-blue-300 hover:shadow-md', 
      textColor: 'text-blue-600' 
    },
    { 
      view: 'archive', 
      label: 'Knowledge', 
      title: 'Archive', 
      desc: 'Review your legendary answers and raids.', 
      icon: '📜', 
      color: 'hover:border-emerald-300 hover:shadow-md', 
      textColor: 'text-emerald-600' 
    },
    { 
      view: 'talents', 
      label: 'Mastery', 
      title: 'Talent Tree', 
      desc: 'Check your skills progression.', 
      icon: '🔮', 
      color: 'hover:border-indigo-300 hover:shadow-md', 
      textColor: 'text-indigo-650' 
    },
    { 
      view: 'tavern', 
      label: 'Rest', 
      title: 'The Tavern', 
      desc: 'Buy energy, artifacts and raid tickets.', 
      icon: '🍺', 
      color: 'hover:border-amber-300 hover:shadow-md', 
      textColor: 'text-amber-650' 
    },
    { 
      view: 'career', 
      label: 'Corporate', 
      title: 'Career Map', 
      desc: 'Interview at companies for permanent multipliers.', 
      icon: '💼', 
      color: 'hover:border-indigo-300 hover:shadow-md', 
      textColor: 'text-indigo-650' 
    },
    { 
      view: 'training', 
      label: 'Grind', 
      title: 'Training Grounds', 
      desc: 'Fast-paced multiple choice tests without the Oracle.', 
      icon: '📚', 
      color: 'hover:border-rose-300 hover:shadow-md', 
      textColor: 'text-rose-605' 
    },
    { 
      view: 'mainframe', 
      label: 'Analytics', 
      title: 'The Mainframe', 
      desc: 'View your Neural Heat and corporate affinities.', 
      icon: '📊', 
      color: 'hover:border-sky-300 hover:shadow-md', 
      textColor: 'text-sky-600' 
    }
  ];

  return (
    <div className="w-full max-w-2xl mt-4 md:mt-12 animate-in fade-in duration-700 px-2 md:px-0">
      {/* Mobile-Friendly Header with Settings */}
      <div className="flex justify-between items-center mb-8">
         <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Node</span>
            <span className="text-xs font-mono font-bold text-blue-600">IDD_USER_01</span>
         </div>
         <button 
           onClick={() => setShowSettings(true)}
           className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-lg shadow-sm cursor-pointer"
         >
           ⚙️
         </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-12">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col justify-center shadow-sm">
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block mb-1">{stat.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-lg">{stat.icon}</span>
              <span className={`text-sm font-black ${stat.color}`}>{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Idle Engine (Junior Dev Team) Widget */}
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
            
            {/* Buffer Progress bar */}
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
              onClick={claimIdleCrystals}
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

      {/* Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {navItems.map(item => (
          <button 
            key={item.view}
            onClick={() => setCurrentView(item.view as any)}
            className={`group relative bg-white border border-slate-200 p-6 md:p-8 rounded-3xl text-left ${item.color} transition-all overflow-hidden cursor-pointer shadow-sm`}
          >
            <div className="absolute top-0 right-0 p-4 text-4xl opacity-10 group-hover:opacity-30 group-hover:scale-110 transition-all">{item.icon}</div>
            <span className={`text-[10px] font-black ${item.textColor} uppercase tracking-widest block mb-2`}>{item.label}</span>
            <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
          </button>
        ))}
      </div>

      <SettingsModal show={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
};
