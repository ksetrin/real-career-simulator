import { useState } from 'react';
import { ViewHeader } from '../widgets/ViewHeader';
import { HelpDrawer } from '../widgets/HelpDrawer';
import type { HelpSection } from '../widgets/HelpDrawer';
import { TECH_DEBT_THRESHOLD } from '../shared/constants/economy';
import { useGameStore } from '../shared/store/useGameStore';
import { selectTechDebt } from '../entities/archive/model/archiveSlice';
import { WeaknessRadar } from '../features/weakness-radar/ui/WeaknessRadar';
import { SessionJournal } from '../features/interview-journal/ui/SessionJournal';
import { PortfolioModal } from '../features/portfolio-export/ui/PortfolioModal';
import { PrestigeSection } from '../features/prestige/ui/PrestigeSection';

const MAINFRAME_HELP: HelpSection[] = [
  {
    icon: '📊',
    title: 'Техдолг Registry',
    content: 'Показывает текущее количество техдолга. При достижении 20 — кристаллы на Арене замораживаются. Управляй через Archive.',
  },
  {
    icon: '🧠',
    title: 'Neural Heat (Токены)',
    content: 'Счётчик эффективных токенов Оракула. Чем выше балл оценки — тем больше токенов засчитывается. Мильстоны: 10K, 50K, 250K токенов.',
    tips: [
      'Neophyte Node — 10 000 токенов',
      'Data Weaver — 50 000 токенов',
      'Oracle Incarnate — 250 000 токенов',
    ],
  },
  {
    icon: '🔗',
    title: 'Провайдер Affinities',
    content: 'Статистика по каждому ЛЛМ-провайдеру. Corporate Loyalties — звания за активное использование определённых провайдеров.',
  },
  {
    icon: '💻',
    title: 'Матрица навыков',
    content: 'Уровни в каждой категории (Frontend, Backend, DevOps...). Прокачивается через ответы на Арене. Важно для разблокировки навыков в IT Competency Matrix.',
  },
];

export function MainframePage() {
  const [showHelp, setShowHelp] = useState(false);
  const [showPortfolio, setShowPortfolio] = useState(false);
  // Subscribe to Zustand state
  const level = useGameStore(state => state.level);
  const telemetry = useGameStore(state => state.telemetry);
  const skills = useGameStore(state => state.skills);
  const providers = useGameStore(state => state.providers);
  const techDebt = useGameStore(selectTechDebt);

  // Store actions
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);

  const getMilestoneProgress = () => {
    if (telemetry.totalEffectiveTokens < 10000) return { next: 10000, label: 'Neophyte Node', progress: telemetry.totalEffectiveTokens / 10000 };
    if (telemetry.totalEffectiveTokens < 50000) return { next: 50000, label: 'Data Weaver', progress: telemetry.totalEffectiveTokens / 50000 };
    if (telemetry.totalEffectiveTokens < 250000) return { next: 250000, label: 'Oracle Incarnate', progress: telemetry.totalEffectiveTokens / 250000 };
    return { next: 250000, label: 'MAX', progress: 1 };
  };

  const currentProg = getMilestoneProgress();

  return (
    <div className="w-full max-w-xl px-1 md:px-0">
      <HelpDrawer isOpen={showHelp} onClose={() => setShowHelp(false)} pageTitle="The Mainframe" sections={MAINFRAME_HELP} />
      <ViewHeader title="The Neural Matrix" onBack={() => setCurrentView('dashboard')} onHelp={() => setShowHelp(true)} />

      <div className="mt-6 md:mt-8 space-y-6 animate-in slide-in-from-bottom-4 duration-500">

        {/* Today's Session Journal */}
        <SessionJournal />

        {/* Interview Readiness Radar */}
        <WeaknessRadar />

        {/* Prestige System */}
        <PrestigeSection />

        {/* Practice Modes */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setCurrentView('system-design')}
            className="py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] uppercase tracking-widest rounded-2xl transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2"
          >
            🏗️ System Design Canvas
          </button>
          <button
            onClick={() => setCurrentView('code-review')}
            className="py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold text-[10px] uppercase tracking-widest rounded-2xl transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2"
          >
            🔍 Code Review Arena
          </button>
          <button
            onClick={() => setCurrentView('learning-paths')}
            className="py-3 col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] uppercase tracking-widest rounded-2xl transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2"
          >
            🗺️ Learning Paths
          </button>
          <button
            onClick={() => level >= 10 ? setCurrentView('mentor') : undefined}
            disabled={level < 10}
            title={level < 10 ? 'Требуется уровень 10' : undefined}
            className="py-3 col-span-2 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-[10px] uppercase tracking-widest rounded-2xl transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2"
          >
            🎓 Mentor Mode {level < 10 ? `(Lvl 10)` : ''}
          </button>
        </div>

        {/* Portfolio Export */}
        <button
          onClick={() => setShowPortfolio(true)}
          className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] uppercase tracking-widest rounded-2xl transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2"
        >
          📋 Export Developer Profile
        </button>
        <PortfolioModal show={showPortfolio} onClose={() => setShowPortfolio(false)} />

        {/* Tech Debt Registry */}
        <div className={`p-6 bg-white border rounded-2xl shadow-sm transition-all ${techDebt >= TECH_DEBT_THRESHOLD ? 'border-rose-250 bg-rose-50/10' : 'border-slate-200'}`}>
          <h2 className={`text-sm md:text-base font-black uppercase tracking-wider pb-3 border-b border-slate-100 flex items-center gap-2 ${techDebt >= TECH_DEBT_THRESHOLD ? 'text-rose-700' : 'text-slate-800'}`}>
            💾 Tech Debt Registry
          </h2>
          <div className="my-4">
            <div className="flex justify-between items-center text-[10px] md:text-xs font-bold uppercase tracking-wider mb-2 text-slate-500">
              <span>Accumulated Rotting Answers</span>
              <span className={`font-black ${techDebt >= TECH_DEBT_THRESHOLD ? 'text-rose-600' : 'text-slate-700'}`}>
                {techDebt} / {TECH_DEBT_THRESHOLD} Max
              </span>
            </div>
            
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200/60 shadow-inner">
              <div 
                className={`h-full transition-all duration-500 ${
                  techDebt >= TECH_DEBT_THRESHOLD 
                    ? 'bg-rose-600' 
                    : 'bg-gradient-to-r from-amber-500 to-rose-500'
                }`}
                style={{ width: `${Math.min((techDebt / TECH_DEBT_THRESHOLD) * 100, 100)}%` }}
              />
            </div>
          </div>

          {techDebt >= TECH_DEBT_THRESHOLD ? (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-center font-bold text-xs animate-pulse">
              ⚠️ CRITICAL TECH DEBT ACCUMULATED!
              <div className="text-[10px] font-medium mt-1 text-rose-600 uppercase tracking-wide">
                Crystal generation halted. Refactor or Burn old code in the Archive to recover your economy.
              </div>
            </div>
          ) : (
            <p className="m-0 text-[10px] md:text-xs text-slate-450 uppercase tracking-widest font-bold">
              Keep un-reviewed answer logs with low scores under control. Accumulating more than {TECH_DEBT_THRESHOLD} points halts crystal rewards.
            </p>
          )}
        </div>
        
        {/* Section 1: Neural Heat */}
        <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <h2 className="text-slate-800 text-sm md:text-base font-black uppercase tracking-wider pb-3 border-b border-slate-100">
            Neural Heat (Global Milestones)
          </h2>
          <div className="my-4 space-y-3">
            <p className="m-0 text-xs md:text-sm text-slate-650 font-bold uppercase tracking-wider">
              Total Quality-Adjusted Tokens: <strong className="text-blue-600 font-black">{telemetry.totalEffectiveTokens.toLocaleString()}</strong>
            </p>
            <div className="flex justify-between items-center text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-455">
              <span>Progress to {currentProg.label}</span>
              <span className="text-slate-700">{Math.round(currentProg.progress * 100)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200/60 shadow-inner">
              <div 
                className="bg-blue-600 h-full transition-all duration-500" 
                style={{ width: `${currentProg.progress * 100}%` }} 
              />
            </div>
          </div>
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Unlocked Badges:</h3>
            <div className="flex gap-2 flex-wrap">
              {telemetry.milestones.length === 0 && (
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider opacity-60">
                  No milestones unlocked yet.
                </span>
              )}
              {telemetry.milestones.map(m => (
                <span key={m} className="bg-emerald-50 text-emerald-700 border border-emerald-250 px-3 py-1.5 rounded-lg text-[9px] md:text-[10px] font-bold uppercase tracking-wider shadow-sm">
                  🏅 {m}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Section 2: Provider Affinities */}
        <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <h2 className="text-slate-800 text-sm md:text-base font-black uppercase tracking-wider pb-3 border-b border-slate-100">
            Provider Affinities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Data Usage</h3>
              <ul className="list-none p-0 m-0 space-y-1">
                {Object.keys(telemetry.providerTokens).length === 0 && (
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider opacity-60">
                    No connections routed yet.
                  </span>
                )}
                {Object.entries(telemetry.providerTokens).map(([pid, tokens]) => {
                  const name = providers.find(p => p.id === pid)?.name || pid;
                  return (
                    <li key={pid} className="py-2 border-b border-slate-100 flex justify-between items-center text-[10px] md:text-xs uppercase tracking-wider font-bold">
                      <span className="text-slate-700">{name}</span>
                      <span className="text-blue-600 font-black">{tokens.toLocaleString()} ET</span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Corporate Loyalties</h3>
              <div className="flex flex-col gap-2">
                {telemetry.affinities.length === 0 && (
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider opacity-60">
                    No affinities forged.
                  </span>
                )}
                {telemetry.affinities.map(a => (
                  <span key={a} className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-3 py-1.5 rounded-lg text-[9px] md:text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm">
                    🔗 {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Competency Matrix */}
        <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <h2 className="text-slate-800 text-sm md:text-base font-black uppercase tracking-wider pb-3 border-b border-slate-100">
            Competency Matrix
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {Object.keys(skills).length === 0 && (
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider opacity-60 col-span-2 text-center py-4">
                No skills trained yet.
              </span>
            )}
            {Object.entries(skills).map(([category, data]) => {
              const maxLvl = 10;
              const progress = Math.min(data.level / maxLvl, 1);
              return (
                <div key={category} className="bg-slate-55 border border-slate-200 p-4 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center text-[10px] md:text-xs font-bold uppercase tracking-wider mb-2">
                    <strong className="text-slate-850 capitalize">{category}</strong>
                    <span className="text-blue-655">Lvl {data.level}</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden border border-slate-250/30">
                    <div 
                      className="bg-blue-600 h-full" 
                      style={{ width: `${progress * 100}%` }} 
                    />
                  </div>
                  <div className="text-[8px] md:text-[9px] text-slate-450 uppercase tracking-widest font-bold mt-1.5 text-right">
                    {data.exp}/100 EXP
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
