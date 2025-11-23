import type { GameState } from '../shared/hooks/useGameState';
import { ViewHeader } from '../widgets/ViewHeader';
import { CATEGORY_LABELS, CATEGORY_GRADIENTS } from '../shared/constants';

export const TalentsView = ({ gameState }: { gameState: GameState }) => {
  const { skills, setCurrentView } = gameState;

  return (
    <div className="w-full max-w-xl">
      <ViewHeader title="Skill Mastery" onBack={() => setCurrentView('dashboard')} />
      <div className="grid gap-4 animate-in slide-in-from-right-4 duration-500">
        {Object.entries(skills).map(([id, data]) => (
          <div key={id} className="bg-[#111] border border-gray-800 rounded-2xl p-6 relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${CATEGORY_GRADIENTS[id]}`}></div>
            <div className="flex justify-between items-end mb-4">
              <div>
                <span className="text-[10px] text-gray-500 uppercase block mb-1">Category</span>
                <span className="text-lg font-bold text-white">{CATEGORY_LABELS[id]}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-500 uppercase block mb-1">Mastery</span>
                <span className="text-xl font-black text-white italic">LVL {data.level}</span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-gray-900 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r ${CATEGORY_GRADIENTS[id]} transition-all duration-1000`} 
                style={{ width: `${data.exp}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-[8px] font-mono text-gray-600 uppercase">Progression</span>
              <span className="text-[8px] font-mono text-gray-600 uppercase">{data.exp}/100 XP</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
