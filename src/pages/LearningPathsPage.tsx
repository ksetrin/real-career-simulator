import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import { LEARNING_PATHS } from '../features/learning-paths/data/paths';
import type { LearningPath } from '../shared/types';

export const LearningPathsPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const activeLearningPathId = useGameStore(s => s.activeLearningPathId);
  const learningPathProgress = useGameStore(s => s.learningPathProgress);
  const setActiveLearningPath = useGameStore(s => s.actions.setActiveLearningPath);
  const setSelectedCategories = useGameStore(s => s.actions.setSelectedCategories);

  const handleStartPath = (path: LearningPath) => {
    setActiveLearningPath(path.id);
  };

  const handleContinuePath = (path: LearningPath) => {
    const completed = learningPathProgress[path.id] ?? 0;
    const milestone = path.milestones[completed];
    if (milestone) {
      setSelectedCategories(milestone.categories);
      setCurrentView('arena');
    }
  };

  return (
    <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
      <ViewHeader title="Learning Paths" onBack={() => setCurrentView('mainframe')} />

      <div className="w-full space-y-5">
        <p className="text-xs text-slate-500 text-center">
          Structured paths to master key skills. Complete milestones to earn crystal rewards.
        </p>

        {LEARNING_PATHS.map(path => {
          const completed = learningPathProgress[path.id] ?? 0;
          const isActive = activeLearningPathId === path.id;
          const isFinished = completed >= path.milestones.length;
          const progressPct = Math.round((completed / path.milestones.length) * 100);
          const totalReward = path.milestones.reduce((s, m) => s + m.reward, 0);

          return (
            <div
              key={path.id}
              className={`bg-white rounded-2xl border-2 shadow-sm transition-all ${
                isActive ? 'border-indigo-300' : 'border-slate-200'
              }`}
            >
              {/* Header */}
              <div className={`p-5 rounded-t-2xl ${isActive ? 'bg-indigo-50' : 'bg-slate-50'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{path.icon}</span>
                    <div>
                      <h3 className="text-sm font-black text-slate-800 leading-snug">{path.title}</h3>
                      <p className="text-[10px] text-slate-500 mt-0.5">{path.description}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Duration</div>
                    <div className="text-xs font-black text-slate-600">{path.duration}</div>
                  </div>
                </div>

                {/* Stats row */}
                <div className="flex gap-3 mt-3">
                  <div className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-center">
                    <div className="text-[8px] font-black text-slate-400 uppercase">Milestones</div>
                    <div className="text-xs font-black text-slate-700">{path.milestones.length}</div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-center">
                    <div className="text-[8px] font-black text-slate-400 uppercase">Total Reward</div>
                    <div className="text-xs font-black text-indigo-600">{totalReward} 💎</div>
                  </div>
                  {(completed > 0 || isActive) && (
                    <div className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-center">
                      <div className="text-[8px] font-black text-slate-400 uppercase">Progress</div>
                      <div className="text-xs font-black text-emerald-600">{completed}/{path.milestones.length}</div>
                    </div>
                  )}
                </div>

                {/* Progress bar */}
                {(isActive || completed > 0) && (
                  <div className="mt-3">
                    <div className="w-full bg-white h-2 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className="h-full bg-indigo-500 transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Milestones list */}
              <div className="p-4 space-y-2">
                {path.milestones.map((milestone, idx) => {
                  const isDone = idx < completed;
                  const isCurrent = idx === completed && isActive && !isFinished;
                  return (
                    <div
                      key={milestone.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                        isDone
                          ? 'bg-emerald-50 border-emerald-200'
                          : isCurrent
                          ? 'bg-indigo-50 border-indigo-200'
                          : 'bg-slate-50 border-slate-100 opacity-60'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${
                        isDone
                          ? 'bg-emerald-500 text-white'
                          : isCurrent
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-200 text-slate-400'
                      }`}>
                        {isDone ? '✓' : idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-black ${isDone ? 'text-emerald-700' : isCurrent ? 'text-indigo-700' : 'text-slate-500'}`}>
                            {milestone.title}
                          </span>
                          <span className="text-[9px] font-black text-amber-600 flex-shrink-0">+{milestone.reward} 💎</span>
                        </div>
                        <p className="text-[9px] text-slate-500 mt-0.5 leading-relaxed">{milestone.description}</p>
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {milestone.categories.map(cat => (
                            <span key={cat} className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-500">
                              {cat}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action button */}
              <div className="px-4 pb-4">
                {isFinished ? (
                  <div className="w-full py-3 bg-emerald-50 border border-emerald-200 text-emerald-700 font-black text-xs uppercase tracking-widest rounded-xl text-center">
                    Path Complete! 🎉
                  </div>
                ) : isActive ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleContinuePath(path)}
                      className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-sm"
                    >
                      Continue Path →
                    </button>
                    <button
                      onClick={() => setActiveLearningPath(null)}
                      className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer"
                    >
                      Pause
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleStartPath(path)}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-sm"
                  >
                    {completed > 0 ? 'Resume Path' : 'Start Path'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
