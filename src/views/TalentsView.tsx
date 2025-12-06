import { useGameStore } from '../shared/store/useGameStore';
import { ViewHeader } from '../widgets/ViewHeader';
import { CATEGORY_LABELS, CATEGORY_GRADIENTS } from '../shared/constants';

export const TalentsView = () => {
  // Subscribe to Zustand state
  const skills = useGameStore(state => state.skills);

  // Store actions
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <ViewHeader title="Skill Mastery" onBack={() => setCurrentView('dashboard')} />
      <div className="grid gap-4 animate-in slide-in-from-right-4 duration-500">
        {Object.entries(skills).map(([id, data]) => (
          <div key={id} className="bg-white border border-slate-200 rounded-2xl p-6 relative overflow-hidden shadow-sm">
            <div className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${CATEGORY_GRADIENTS[id] || 'from-slate-400 to-slate-600'}`}></div>
            <div className="flex justify-between items-end mb-4">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Category</span>
                <span className="text-lg font-bold text-slate-800">{CATEGORY_LABELS[id] || id.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Mastery</span>
                <span className="text-xl font-black text-slate-800 italic">LVL {data.level}</span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/60 shadow-inner">
              <div 
                className={`h-full bg-gradient-to-r ${CATEGORY_GRADIENTS[id] || 'from-slate-400 to-slate-600'} transition-all duration-1000`} 
                style={{ width: `${data.exp}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[8px] font-mono text-slate-400 font-bold uppercase">Progression</span>
              <span className="text-[8px] font-mono text-slate-400 font-bold uppercase">{data.exp}/100 XP</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
