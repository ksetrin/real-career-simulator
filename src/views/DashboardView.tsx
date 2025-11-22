import { GameState } from '../shared/hooks/useGameState';

export const DashboardView = ({ gameState }: { gameState: GameState }) => {
  const { 
    energy, 
    streak, 
    raidTickets, 
    inventory, 
    setCurrentView 
  } = gameState;

  const stats = [
    { label: 'Energy', value: `${energy}/5`, icon: '⚡️', color: 'text-cyan-400' },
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
    }
  ];

  return (
    <div className="w-full max-w-2xl mt-12 animate-in fade-in duration-700">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {stats.map(stat => (
          <div key={stat.label} className="bg-gray-900/30 border border-gray-800 p-4 rounded-2xl">
            <span className="text-[8px] font-bold text-gray-600 uppercase tracking-widest block mb-1">{stat.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-lg">{stat.icon}</span>
              <span className={`text-sm font-black ${stat.color}`}>{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Grid (Workdesk) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {navItems.map(item => (
          <button 
            key={item.view}
            onClick={() => setCurrentView(item.view as any)}
            className={`group relative bg-[#111] border border-gray-800 p-8 rounded-3xl text-left ${item.color} transition-all overflow-hidden`}
          >
            <div className="absolute top-0 right-0 p-4 text-4xl opacity-10 group-hover:opacity-30 group-hover:scale-110 transition-all">{item.icon}</div>
            <span className={`text-[10px] font-black ${item.textColor} uppercase tracking-widest block mb-2`}>{item.label}</span>
            <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
};
