import { ViewHeader } from '../widgets/ViewHeader';
import { useGameStore } from '../shared/store/useGameStore';
import type { FactionId } from '../shared/types';

interface FactionInfo {
  id: FactionId;
  name: string;
  icon: string;
  description: string;
  color: string;
  borderColor: string;
  bgColor: string;
  textColor: string;
}

const FACTIONS: FactionInfo[] = [
  {
    id: 'frontend',
    name: 'Frontend Federation',
    icon: '🖥️',
    description: 'CSS, React, UX — masters of the visual layer',
    color: 'blue',
    borderColor: 'border-blue-300',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
  },
  {
    id: 'backend',
    name: 'Backend Brotherhood',
    icon: '⚙️',
    description: 'Node.js, DB, APIs — engineers of the core',
    color: 'emerald',
    borderColor: 'border-emerald-300',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
  },
  {
    id: 'devops',
    name: 'DevOps Division',
    icon: '🚀',
    description: 'CI/CD, Kubernetes, Cloud — rulers of infrastructure',
    color: 'orange',
    borderColor: 'border-orange-300',
    bgColor: 'bg-orange-50',
    textColor: 'text-orange-700',
  },
  {
    id: 'fullstack',
    name: 'Fullstack Freelancers',
    icon: '🌐',
    description: 'All categories — the versatile generalists',
    color: 'purple',
    borderColor: 'border-purple-300',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-700',
  },
];

function hashMonth(month: string): number {
  return month.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
}

function generateSeasonScores(
  month: string,
  playerFaction: FactionId,
  playerContribution: number,
): Record<FactionId, number> {
  const seed = hashMonth(month);
  const scores: Record<FactionId, number> = {
    frontend: 0,
    backend: 0,
    devops: 0,
    fullstack: 0,
  };

  const factions: FactionId[] = ['frontend', 'backend', 'devops', 'fullstack'];
  factions.forEach((f, i) => {
    if (f === playerFaction) {
      scores[f] = playerContribution;
    } else {
      // deterministic pseudo-random based on seed + index
      const pseudo = ((seed * (i + 7) * 31) % 400) + 100;
      scores[f] = pseudo;
    }
  });

  return scores;
}

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

const MILESTONE_INTERVAL = 100;

export const FactionsPage = () => {
  const setCurrentView = useGameStore(s => s.actions.setCurrentView);
  const faction = useGameStore(s => s.faction);
  const factionContribution = useGameStore(s => s.factionContribution);
  const setFaction = useGameStore(s => s.actions.setFaction);

  const month = getCurrentMonth();

  if (!faction) {
    return (
      <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
        <ViewHeader title="Factions" onBack={() => setCurrentView('dashboard')} />
        <div className="w-full space-y-4">
          <p className="text-xs text-slate-500 text-center">
            Choose your faction — it defines your specialization and monthly ranking.
          </p>
          <div className="grid grid-cols-1 gap-3">
            {FACTIONS.map(f => (
              <button
                key={f.id}
                onClick={() => setFaction(f.id)}
                className={`p-5 rounded-2xl border-2 text-left transition-all cursor-pointer bg-white hover:${f.borderColor} hover:${f.bgColor} border-slate-200 hover:border-opacity-100`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{f.icon}</span>
                  <div>
                    <div className="text-sm font-black text-slate-900">{f.name}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{f.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const scores = generateSeasonScores(month, faction, factionContribution);
  const myFactionInfo = FACTIONS.find(f => f.id === faction)!;
  const maxScore = Math.max(...Object.values(scores), 1);

  const sortedFactions = [...FACTIONS].sort((a, b) => scores[b.id] - scores[a.id]);
  const myRank = sortedFactions.findIndex(f => f.id === faction) + 1;

  const nextMilestone = Math.ceil((factionContribution + 1) / MILESTONE_INTERVAL) * MILESTONE_INTERVAL;
  const milestoneProgress = (factionContribution % MILESTONE_INTERVAL) / MILESTONE_INTERVAL;

  return (
    <div className="w-full max-w-xl flex flex-col items-center px-1 md:px-0">
      <ViewHeader title="Factions" onBack={() => setCurrentView('dashboard')} />

      <div className="w-full space-y-4">
        {/* My faction card */}
        <div className={`p-5 rounded-2xl border-2 ${myFactionInfo.borderColor} ${myFactionInfo.bgColor} shadow-sm`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{myFactionInfo.icon}</span>
              <div>
                <div className={`text-sm font-black ${myFactionInfo.textColor} uppercase tracking-tight`}>
                  {myFactionInfo.name}
                </div>
                <div className="text-[10px] text-slate-500">{myFactionInfo.description}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Rank</div>
              <div className={`text-2xl font-black ${myFactionInfo.textColor}`}>#{myRank}</div>
            </div>
          </div>

          <div className="bg-white/60 rounded-xl p-3 border border-white/80">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Your Contribution</span>
              <span className="text-[9px] font-black text-slate-600">{factionContribution} pts</span>
            </div>
            <div className="w-full bg-white h-2 rounded-full overflow-hidden border border-slate-200/60">
              <div
                className={`h-full bg-gradient-to-r from-${myFactionInfo.color}-400 to-${myFactionInfo.color}-600 transition-all`}
                style={{ width: `${milestoneProgress * 100}%` }}
              />
            </div>
            <div className="text-[9px] text-slate-400 mt-1 text-right">
              {factionContribution % MILESTONE_INTERVAL} / {MILESTONE_INTERVAL} to next milestone ({nextMilestone} pts = reward)
            </div>
          </div>
        </div>

        {/* Season ranking */}
        <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm">
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
            Monthly Season — {month}
          </h2>
          <div className="space-y-3">
            {sortedFactions.map((f, rank) => {
              const score = scores[f.id];
              const pct = Math.round((score / maxScore) * 100);
              const isMe = f.id === faction;
              return (
                <div key={f.id} className={`rounded-xl p-3 ${isMe ? f.bgColor + ' border ' + f.borderColor : 'bg-slate-50 border border-slate-100'}`}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-black text-slate-400 w-4">#{rank + 1}</span>
                    <span className="text-base">{f.icon}</span>
                    <span className={`text-xs font-black ${isMe ? f.textColor : 'text-slate-700'} flex-1`}>
                      {f.name}
                      {isMe && <span className="ml-1 text-[8px] font-black uppercase tracking-wider opacity-70">(You)</span>}
                    </span>
                    <span className="text-[10px] font-black text-slate-500">{score} pts</span>
                  </div>
                  <div className="w-full bg-white h-1.5 rounded-full overflow-hidden border border-slate-200/60">
                    <div
                      className={`h-full ${isMe ? 'bg-' + f.color + '-500' : 'bg-slate-300'} transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Change faction note */}
        <p className="text-[9px] text-slate-400 text-center font-bold uppercase tracking-wider">
          Earn contribution points by answering questions on the Arena
        </p>
      </div>
    </div>
  );
};
