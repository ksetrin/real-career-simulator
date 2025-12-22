import { useGameStore } from '../shared/store/useGameStore';
import { ViewHeader } from '../widgets/ViewHeader';
import { SKILLS_CONFIG, selectSkillEffects, type SkillNode } from '../entities/skills';

export const TalentsPage = () => {
  const unlockedSkills = useGameStore(state => state.unlockedSkills);
  const crystals = useGameStore(state => state.crystals);
  const exp = useGameStore(state => state.exp);
  const level = useGameStore(state => state.level);

  // Actions
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);
  const unlockSkill = useGameStore(state => state.actions.unlockSkill);
  
  // Dynamic QA Helper Action
  const addTestCurrencies = () => {
    const addCrystals = useGameStore.getState().actions.addCrystals;
    addCrystals(500);
    
    // Direct store manipulation for level/exp boost
    useGameStore.setState(prev => ({
      level: prev.level + 5,
      exp: 0
    }));
  };

  const effects = selectSkillEffects(unlockedSkills);

  // Group skills by branch
  const resumeSkills = SKILLS_CONFIG.filter(s => s.branch === 'resume').sort((a, b) => a.tier - b.tier);
  const softSkills = SKILLS_CONFIG.filter(s => s.branch === 'soft').sort((a, b) => a.tier - b.tier);
  const hardSkills = SKILLS_CONFIG.filter(s => s.branch === 'hard').sort((a, b) => a.tier - b.tier);

  const getBranchColor = (branch: string) => {
    if (branch === 'resume') return { border: 'border-violet-500/30', bg: 'bg-violet-950/20', text: 'text-violet-400', glow: 'shadow-[0_0_15px_rgba(139,92,246,0.15)]', activeGlow: 'border-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.45)] bg-violet-950/30' };
    if (branch === 'soft') return { border: 'border-rose-500/30', bg: 'bg-rose-950/20', text: 'text-rose-400', glow: 'shadow-[0_0_15px_rgba(244,63,94,0.15)]', activeGlow: 'border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.45)] bg-rose-950/30' };
    return { border: 'border-amber-500/30', bg: 'bg-amber-950/20', text: 'text-amber-400', glow: 'shadow-[0_0_15px_rgba(245,158,11,0.15)]', activeGlow: 'border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.45)] bg-amber-950/30' };
  };

  const checkAvailability = (skill: SkillNode) => {
    if (unlockedSkills.includes(skill.id)) return 'unlocked';
    
    // Check dependencies
    const hasDeps = skill.dependencies.every(depId => unlockedSkills.includes(depId));
    if (!hasDeps) return 'locked-deps';

    // Check funds
    const totalExp = level * 100 + exp;
    const totalCostExp = skill.cost.exp;
    const canAfford = crystals >= skill.cost.crystals && totalExp >= totalCostExp;
    
    return canAfford ? 'available' : 'locked-funds';
  };

  const renderSkillCard = (skill: SkillNode) => {
    const status = checkAvailability(skill);
    const colors = getBranchColor(skill.branch);
    const isUnlocked = status === 'unlocked';
    const isAvailable = status === 'available';
    
    return (
      <div 
        key={skill.id} 
        className={`relative border rounded-2xl p-5 transition-all duration-300 ${
          isUnlocked 
            ? `${colors.activeGlow} ${colors.glow}` 
            : isAvailable 
            ? `${colors.border} bg-slate-900/60 shadow-[0_0_15px_rgba(255,255,255,0.02)] border-dashed border-2 hover:scale-[1.02] hover:bg-slate-900/80` 
            : 'border-slate-800/40 bg-slate-950/40 opacity-55'
        }`}
      >
        <div className="flex justify-between items-start mb-2">
          <span className={`text-[10px] uppercase font-black tracking-wider ${colors.text}`}>
            Tier {skill.tier} {skill.branch.toUpperCase()}
          </span>
          {isUnlocked ? (
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-widest ${colors.text} bg-slate-900 border border-current shadow-inner animate-pulse`}>
              ACTIVE
            </span>
          ) : (
            <span className="text-[10px] font-bold text-slate-500 font-mono">
              LOCKED
            </span>
          )}
        </div>

        <h4 className="text-base font-black text-slate-100 tracking-tight mb-1">{skill.name}</h4>
        <p className="text-[11px] text-slate-400 leading-relaxed mb-4">{skill.description}</p>

        {/* Cost & Requirements Block */}
        {!isUnlocked && (
          <div className="bg-slate-950/80 border border-slate-800/50 rounded-xl p-3 mb-4 space-y-1">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-slate-500">Crystals Cost:</span>
              <span className={crystals >= skill.cost.crystals ? 'text-emerald-400 font-bold' : 'text-rose-500 font-bold'}>
                {skill.cost.crystals}💎
              </span>
            </div>
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-slate-500">Exp Cost:</span>
              <span className={(level * 100 + exp) >= skill.cost.exp ? 'text-indigo-400 font-bold' : 'text-rose-500 font-bold'}>
                {skill.cost.exp} XP
              </span>
            </div>
            {skill.dependencies.length > 0 && (
              <div className="flex justify-between text-[9px] font-mono border-t border-slate-900 pt-1 mt-1">
                <span className="text-slate-500 font-bold">Requires:</span>
                <span className="text-violet-400 truncate max-w-[140px]">
                  {skill.dependencies.map(d => SKILLS_CONFIG.find(sc => sc.id === d)?.name).join(', ')}
                </span>
              </div>
            )}
          </div>
        )}

        {isAvailable && (
          <button
            onClick={() => unlockSkill(skill.id)}
            className={`w-full py-2.5 rounded-xl text-xs font-black tracking-widest text-slate-950 uppercase transition-all duration-300 bg-gradient-to-r from-emerald-400 to-teal-400 hover:shadow-[0_0_15px_rgba(52,211,153,0.45)] hover:scale-[1.01] active:scale-[0.98] border border-emerald-500`}
          >
            Invest / Learn
          </button>
        )}

        {status === 'locked-deps' && (
          <div className="w-full py-2 border border-slate-800 text-center rounded-xl text-[10px] font-black tracking-widest text-slate-600 uppercase bg-slate-950/40">
            Locked by Dependecy
          </div>
        )}

        {status === 'locked-funds' && (
          <div className="w-full py-2 border border-rose-950/30 text-center rounded-xl text-[10px] font-black tracking-widest text-rose-500/70 uppercase bg-rose-950/10">
            Insufficient Funds
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl px-2 md:px-0 mx-auto text-slate-200">
      <ViewHeader title="IT Competency Matrix" onBack={() => setCurrentView('dashboard')} />

      <div className="grid gap-6 animate-in fade-in duration-500">
        
        {/* Currencies & Global Active Stats Panel */}
        <div className="grid md:grid-cols-2 gap-4">
          
          {/* Funds Display */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-full blur-2xl"></div>
            <div>
              <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest block mb-2">Resource Balance</span>
              <h3 className="text-xl font-black text-slate-100 tracking-tight mb-4">Investable Currencies</h3>
            </div>
            <div className="flex gap-6 items-center">
              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3 shadow-inner">
                <span className="text-2xl">💎</span>
                <div>
                  <span className="text-[9px] text-slate-500 font-mono block">Crystals</span>
                  <span className="text-lg font-black text-emerald-400 font-mono">{crystals}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3 shadow-inner">
                <span className="text-2xl">⚡</span>
                <div>
                  <span className="text-[9px] text-slate-500 font-mono block">LVL {level} Profile</span>
                  <span className="text-lg font-black text-indigo-400 font-mono">{exp}/100 XP</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Passive Multipliers */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full blur-2xl"></div>
            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest block mb-2">Matrix Multipliers</span>
            <h3 className="text-xl font-black text-slate-100 tracking-tight mb-4">Permanent Passives</h3>
            
            <div className="grid grid-cols-2 gap-4 text-xs font-mono">
              <div className="border border-slate-900 bg-slate-900/30 rounded-xl p-3 flex justify-between items-center">
                <span className="text-slate-500">EXP Mult:</span>
                <span className="text-indigo-400 font-black">+{Math.round((effects.expBoost - 1.0) * 100)}%</span>
              </div>
              <div className="border border-slate-900 bg-slate-900/30 rounded-xl p-3 flex justify-between items-center">
                <span className="text-slate-500">Crystal Yield:</span>
                <span className="text-emerald-400 font-black">+{Math.round((effects.crystalBoost - 1.0) * 100)}%</span>
              </div>
              <div className="border border-slate-900 bg-slate-900/30 rounded-xl p-3 flex justify-between items-center">
                <span className="text-slate-500">Rarity Drop:</span>
                <span className="text-violet-400 font-black">+{Math.round(effects.rarityBoost * 100)}%</span>
              </div>
              <div className="border border-slate-900 bg-slate-900/30 rounded-xl p-3 flex justify-between items-center">
                <span className="text-slate-500">Tech Debt Mitigation:</span>
                <span className="text-rose-400 font-black">-{effects.techDebtReduction}</span>
              </div>
            </div>
            
            {effects.leniencyBoost > 0 && (
              <div className="mt-3 border border-pink-950/30 bg-pink-950/10 rounded-xl p-2.5 flex justify-between items-center text-[10px] font-mono text-pink-400">
                <span>💬 "Small Talk" Leniency Perk:</span>
                <span className="font-bold">ACTIVE (+5% LLM score threshold)</span>
              </div>
            )}
          </div>

        </div>

        {/* Pathways Grid */}
        <div className="grid md:grid-cols-3 gap-6 pt-4">
          
          {/* Resume/HR Track */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-violet-500/20 pb-3">
              <span className="w-2.5 h-2.5 bg-violet-500 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.6)] animate-pulse"></span>
              <h3 className="text-lg font-black text-slate-200 tracking-tight">Resume Optimization</h3>
            </div>
            {resumeSkills.map((skill, index) => (
              <div key={skill.id} className="relative">
                {renderSkillCard(skill)}
                {index === 0 && (
                  <div className="flex justify-center my-3 text-violet-500/40 text-lg">
                    <span>↓</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Soft Skills Track */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-rose-500/20 pb-3">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full shadow-[0_0_8px_rgba(244,63,94,0.6)] animate-pulse"></span>
              <h3 className="text-lg font-black text-slate-200 tracking-tight">Soft Skills Pathway</h3>
            </div>
            {softSkills.map((skill, index) => (
              <div key={skill.id} className="relative">
                {renderSkillCard(skill)}
                {index === 0 && (
                  <div className="flex justify-center my-3 text-rose-500/40 text-lg">
                    <span>↓</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Hard Skills Track */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-amber-500/20 pb-3">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse"></span>
              <h3 className="text-lg font-black text-slate-200 tracking-tight">Hard Engineering</h3>
            </div>
            {hardSkills.map((skill, index) => (
              <div key={skill.id} className="relative">
                {renderSkillCard(skill)}
                {index === 0 && (
                  <div className="flex justify-center my-3 text-amber-500/40 text-lg">
                    <span>↓</span>
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>

        {/* QA Cheat Bar */}
        <div className="mt-8 border border-dashed border-slate-800 bg-slate-950/20 rounded-3xl p-5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-lg">🧪</span>
            <div>
              <span className="text-slate-400 font-bold block">Developer QA panel</span>
              <span className="text-[10px] text-slate-600 font-mono">Simulate crystal boosts & career leveling instantly</span>
            </div>
          </div>
          <button
            onClick={addTestCurrencies}
            className="px-5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 text-[10px] font-mono tracking-widest text-slate-300 font-bold uppercase transition-all"
          >
            Grant +500💎 & +5 Levels
          </button>
        </div>

      </div>
    </div>
  );
};
