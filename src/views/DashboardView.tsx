import { useState } from 'react';
import type { GameState } from '../shared/hooks/useGameState';
import { SettingsModal } from '../widgets/SettingsModal';
import { MAX_FOCUS_CAPACITY } from '../shared/constants/economy';

export const DashboardView = ({ gameState }: { gameState: GameState }) => {
  const { 
    currentFocus, 
    streak, 
    raidTickets, 
    inventory, 
    setCurrentView
  } = gameState;

  const [showSettings, setShowSettings] = useState(false);

  const stats = [
    { label: 'Focus', value: `${currentFocus}/${MAX_FOCUS_CAPACITY}`, icon: '🧠', color: 'text-cyan-400' },
    { label: 'Streak', value: `${streak} Days`, icon: '🔥', color: 'text-orange-500' },
    { label: 'Tickets', value: raidTickets, icon: '🎟️', color: 'text-red-500' },
    { label: 'Artifacts', value: inventory.length, icon: '💍', color: 'text-yellow-500' }
  ];

  const navItems = [
    { 
      view: 'arena', 
      label: 'Training', 
      title: 'Enter Arena', 
      desc: 'Practise single questions and earn EXP.', 
      icon: '⚔️', 
      color: 'hover:border-blue-500/50', 
      textColor: 'text-blue-400' 
    },
    { 
      view: 'archive', 
      label: 'Knowledge', 
      title: 'Archive', 
      desc: 'Review your legendary answers and raids.', 
      icon: '📜', 
      color: 'hover:border-emerald-500/50', 
      textColor: 'text-emerald-400' 
    },
    { 
      view: 'talents', 
      label: 'Mastery', 
      title: 'Talent Tree', 
      desc: 'Check your skills progression.', 
      icon: '🔮', 
      color: 'hover:border-purple-500/50', 
      textColor: 'text-purple-400' 
    },
    { 
      view: 'tavern', 
      label: 'Rest', 
      title: 'The Tavern', 
      desc: 'Buy energy, artifacts and raid tickets.', 
      icon: '🍺', 
      color: 'hover:border-yellow-500/50', 
      textColor: 'text-yellow-500' 
    },
    { 
      view: 'career', 
      label: 'Corporate', 
      title: 'Career Map', 
      desc: 'Interview at companies for permanent multipliers.', 
      icon: '💼', 
      color: 'hover:border-amber-500/50', 
      textColor: 'text-amber-500' 
    },
    { 
      view: 'training', 
      label: 'Grind', 
      title: 'Training Grounds', 
      desc: 'Fast-paced multiple choice tests without the Oracle.', 
      icon: '📚', 
      color: 'hover:border-rose-500/50', 
      textColor: 'text-rose-500' 
    },
    { 
      view: 'mainframe', 
      label: 'Analytics', 
      title: 'The Mainframe', 
      desc: 'View your Neural Heat and corporate affinities.', 
      icon: '📊', 
      color: 'hover:border-cyan-500/50', 
      textColor: 'text-cyan-400' 
    }
  ];

  return (
    <div className="w-full max-w-2xl mt-4 md:mt-12 animate-in fade-in duration-700 px-2 md:px-0">
      {/* Mobile-Friendly Header with Settings */}
      <div className="flex justify-between items-center mb-8">
         <div className="flex flex-col">
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active Node</span>
            <span className="text-xs font-mono text-cyan-400">IDD_USER_01</span>
         </div>
         <button 
           onClick={() => setShowSettings(true)}
           className="p-2 bg-gray-900/50 border border-gray-800 rounded-xl hover:bg-gray-800 transition-all text-lg"
         >
           ⚙️
         </button>
      </div>

      {/* Stats Grid - Responsive: 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-12">
        {stats.map(stat => (
          <div key={stat.label} className="bg-gray-900/30 border border-gray-800 p-4 rounded-2xl flex flex-col justify-center">
            <span className="text-[8px] font-bold text-gray-600 uppercase tracking-widest block mb-1">{stat.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-lg">{stat.icon}</span>
              <span className={`text-sm font-black ${stat.color}`}>{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Grid - Responsive: 1 col on mobile, 2 on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {navItems.map(item => (
          <button 
            key={item.view}
            onClick={() => setCurrentView(item.view as any)}
            className={`group relative bg-[#111] border border-gray-800 p-6 md:p-8 rounded-3xl text-left ${item.color} transition-all overflow-hidden`}
          >
            <div className="absolute top-0 right-0 p-4 text-4xl opacity-10 group-hover:opacity-30 group-hover:scale-110 transition-all">{item.icon}</div>
            <span className={`text-[10px] font-black ${item.textColor} uppercase tracking-widest block mb-2`}>{item.label}</span>
            <h3 className="text-lg md:text-xl font-bold text-white mb-2">{item.title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
          </button>
        ))}
      </div>

      <SettingsModal show={showSettings} onClose={() => setShowSettings(false)} gameState={gameState} />
    </div>
  );
};
