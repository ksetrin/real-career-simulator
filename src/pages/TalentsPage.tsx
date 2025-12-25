import { useState } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { ViewHeader } from '../widgets/ViewHeader';
import { HelpDrawer } from '../widgets/HelpDrawer';
import type { HelpSection } from '../widgets/HelpDrawer';
import { SKILLS_CONFIG, selectSkillEffects, type SkillNode } from '../entities/skills';
import { evaluateWithOracle } from '../shared/api/oracle';

export const TalentsPage = () => {
  const unlockedSkills = useGameStore(state => state.unlockedSkills);
  const crystals = useGameStore(state => state.crystals);
  const exp = useGameStore(state => state.exp);
  const level = useGameStore(state => state.level);
  const skills = useGameStore(state => state.skills);

  // Active providers for Oracle challenge grading
  const activeProviders = useGameStore(state => state.activeProviders);
  const providerKeys = useGameStore(state => state.providerKeys);
  const providers = useGameStore(state => state.providers);

  // Actions
  const setCurrentView = useGameStore(state => state.actions.setCurrentView);
  const unlockSkill = useGameStore(state => state.actions.unlockSkill);

  // UI States
  const [selectedSkill, setSelectedSkill] = useState<SkillNode | null>(null);
  const [activeTab, setActiveTab] = useState<'theory' | 'challenge'>('theory');
  const [userAnswer, setUserAnswer] = useState('');
  const [isGrading, setIsGrading] = useState(false);
  const [gradingError, setGradingError] = useState<string | null>(null);
  const [gradeResult, setGradeResult] = useState<{ score: number; feedback: string; passed: boolean } | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const TALENTS_HELP: HelpSection[] = [
    {
      icon: '🔮',
      title: 'ИТ Competency Matrix',
      content: 'Дерево навыков с 3 ветками. Каждый навык — реальная профессиональная компетенция, дающая постоянный пассивный бонус.',
    },
    {
      icon: '📚',
      title: 'Ветка Resume Optimization',
      content: 'Улучшает шансы получить редкий оффер после рейда или собеседования. (ATS Оптимизация, LinkedIn Присутствие, ...)',
    },
    {
      icon: '🌸',
      title: 'Ветка Soft Skills',
      content: 'Снижает техдолг и делает Оракула мягче при оценке. (Leniency бонус: Оракул менее строг к формулировкам)',
    },
    {
      icon: '📈',
      title: 'Ветка Hard Engineering',
      content: 'Увеличивает кристаллы от стажёров и бонус EXP. (Crystal Boost, EXP Boost множители)',
    },
    {
      icon: '🔓',
      title: 'Как разблокировать',
      content: 'Нажми на карточку навыка → Откроется Study Center. Прочитай теорию → ответь на Practical Challenge → Оракул оценивает ответ.',
      tips: [
        'Для разблокировки нужен уровень категории, кристаллы, EXP и оценка ≥ 80.',
        'Предыдущий навык в цепочке должен быть изучен.',
        'Начни с Hard Engineering — пассивные кристаллы ускоряют всё остальное.',
      ],
    },
  ];

  // Dynamic QA Helper Action
  const addTestCurrencies = () => {
    const addCrystals = useGameStore.getState().actions.addCrystals;
    addCrystals(500);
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

    // Check tech stack prerequisites
    const userCategoryLevel = skills[skill.requiredCategory]?.level ?? 1;
    if (userCategoryLevel < skill.requiredCategoryLevel) return 'locked-prereq';

    // Check funds
    const totalExp = level * 100 + exp;
    const totalCostExp = skill.cost.exp;
    const canAfford = crystals >= skill.cost.crystals && totalExp >= totalCostExp;
    
    return canAfford ? 'available' : 'locked-funds';
  };

  // Launch Study Modal
  const handleOpenStudy = (skill: SkillNode) => {
    setSelectedSkill(skill);
    setActiveTab('theory');
    setUserAnswer('');
    setGradingError(null);
    setGradeResult(null);
  };

  // Submit typed answer for Oracle grading
  const handleGradingSubmit = async () => {
    if (!selectedSkill || !userAnswer.trim()) return;
    setIsGrading(true);
    setGradingError(null);
    setGradeResult(null);

    try {
      const result = await evaluateWithOracle(
        selectedSkill.curriculum.challengeQuestion,
        "An elegant, technically sound engineering solution explaining core concepts clearly.",
        userAnswer,
        activeProviders,
        providerKeys,
        providers
      );

      const passed = result.score >= 80;
      setGradeResult({
        score: result.score,
        feedback: result.feedback || result.mentorExplanation || 'No feedack provided.',
        passed
      });

      if (passed) {
        unlockSkill(selectedSkill.id);
      }
    } catch (err: unknown) {
      console.error(err);
      setGradingError('All Oracle grading connections failed. Please check your provider settings or use the QA Skip bypass.');
    } finally {
      setIsGrading(false);
    }
  };

  // QA Bypass
  const handleQABypass = () => {
    if (!selectedSkill) return;
    unlockSkill(selectedSkill.id);
    setGradeResult({
      score: 100,
      feedback: '[QA BYPASS] Node successfully unlocked instantly. Passive multipliers active.',
      passed: true
    });
  };

  const renderSkillCard = (skill: SkillNode) => {
    const status = checkAvailability(skill);
    const colors = getBranchColor(skill.branch);
    const isUnlocked = status === 'unlocked';
    const isAvailable = status === 'available';
    
    return (
      <div 
        key={skill.id} 
        onClick={() => handleOpenStudy(skill)}
        className={`relative border rounded-2xl p-5 transition-all duration-300 cursor-pointer hover:scale-[1.01] ${
          isUnlocked 
            ? `${colors.activeGlow} ${colors.glow}` 
            : isAvailable 
            ? `${colors.border} bg-slate-900/60 shadow-[0_0_15px_rgba(255,255,255,0.02)] border-dashed border-2 hover:bg-slate-900/80` 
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
          <div className="bg-slate-950/80 border border-slate-800/50 rounded-xl p-3 space-y-1">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-slate-500">Requires Tech Level:</span>
              <span className={(skills[skill.requiredCategory]?.level ?? 1) >= skill.requiredCategoryLevel ? 'text-emerald-400 font-bold' : 'text-rose-500 font-bold'}>
                {skill.requiredCategory.toUpperCase()} Lvl {skill.requiredCategoryLevel}
              </span>
            </div>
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
          </div>
        )}

        <div className="mt-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase text-right hover:text-white transition-colors">
          Open Study Center →
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-6xl px-2 md:px-0 mx-auto text-slate-200">
      <HelpDrawer isOpen={showHelp} onClose={() => setShowHelp(false)} pageTitle="IT Competency Matrix" sections={TALENTS_HELP} />
      <ViewHeader title="IT Competency Matrix" onBack={() => setCurrentView('dashboard')} onHelp={() => setShowHelp(true)} />

      <div className="grid lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
        
        {/* Left Side Panel: Category Stack Mastery & Stats */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Practical Stack Levels */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-full blur-2xl"></div>
            <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest block mb-2">Interview Mastery</span>
            <h3 className="text-base font-black text-slate-100 tracking-tight mb-4">Technology Stack</h3>

            <div className="space-y-4">
              {['frontend', 'backend', 'databases', 'devops', 'system_design'].map(cat => {
                const data = skills[cat] || { level: 1, exp: 0 };
                const percent = Math.min(100, data.exp);
                return (
                  <div key={cat} className="space-y-1 text-xs">
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-300 font-bold capitalize">{cat.replace('_', ' ')}</span>
                      <span className="text-indigo-400 font-black">Lvl {data.level}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 border border-slate-800 rounded-full overflow-hidden p-0.5">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                    <div className="text-[9px] text-slate-500 font-mono text-right">{data.exp}/100 XP</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Wallet Balance Display */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest block mb-2">Resource Balance</span>
            <div className="space-y-3 mt-4">
              <div className="flex justify-between items-center bg-slate-900/60 border border-slate-850 p-3 rounded-2xl">
                <span className="text-lg">💎</span>
                <div className="text-right">
                  <span className="text-[9px] text-slate-500 block">Crystals</span>
                  <span className="font-mono font-bold text-emerald-400">{crystals}</span>
                </div>
              </div>
              <div className="flex justify-between items-center bg-slate-900/60 border border-slate-850 p-3 rounded-2xl">
                <span className="text-lg">⚡</span>
                <div className="text-right">
                  <span className="text-[9px] text-slate-500 block">Profile EXP</span>
                  <span className="font-mono font-bold text-indigo-400">LVL {level} ({exp}/100)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Passive Multipliers */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest block mb-2">Matrix Multipliers</span>
            <h3 className="text-base font-black text-slate-100 tracking-tight mb-4">Permanent Passives</h3>
            
            <div className="space-y-2.5 text-xs font-mono">
              <div className="border border-slate-900 bg-slate-900/30 rounded-xl p-2.5 flex justify-between items-center">
                <span className="text-slate-500">EXP Mult:</span>
                <span className="text-indigo-400 font-black">+{Math.round((effects.expBoost - 1.0) * 100)}%</span>
              </div>
              <div className="border border-slate-900 bg-slate-900/30 rounded-xl p-2.5 flex justify-between items-center">
                <span className="text-slate-500">Crystal Yield:</span>
                <span className="text-emerald-400 font-black">+{Math.round((effects.crystalBoost - 1.0) * 100)}%</span>
              </div>
              <div className="border border-slate-900 bg-slate-900/30 rounded-xl p-2.5 flex justify-between items-center">
                <span className="text-slate-500">Rarity Drop:</span>
                <span className="text-violet-400 font-black">+{Math.round(effects.rarityBoost * 100)}%</span>
              </div>
              <div className="border border-slate-900 bg-slate-900/30 rounded-xl p-2.5 flex justify-between items-center">
                <span className="text-slate-500">Tech Debt Mitigation:</span>
                <span className="text-rose-400 font-black">-{effects.techDebtReduction}</span>
              </div>
            </div>
            
            {effects.leniencyBoost > 0 && (
              <div className="mt-3 border border-pink-950/30 bg-pink-950/10 rounded-xl p-2 flex justify-between items-center text-[9px] font-mono text-pink-400">
                <span>💬 "Small Talk" Leniency:</span>
                <span className="font-bold">ACTIVE</span>
              </div>
            )}
          </div>

        </div>

        {/* Right Side Panel: Pathways Tree Grid */}
        <div className="lg:col-span-3 grid md:grid-cols-3 gap-6">
          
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

      </div>

      {/* Interactive Curriculum & Challenge study drawer Overlay */}
      {selectedSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-2xl h-full bg-slate-900 border-l border-slate-800 p-6 md:p-8 flex flex-col justify-between shadow-2xl relative overflow-y-auto">
            
            {/* Header */}
            <div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] uppercase font-black tracking-widest text-indigo-400 block mb-1">
                    Node Study & Practice Center
                  </span>
                  <h2 className="text-2xl font-black text-slate-100 tracking-tight">{selectedSkill.name}</h2>
                </div>
                <button 
                  onClick={() => setSelectedSkill(null)}
                  className="p-2 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition-all"
                >
                  ✕ Close
                </button>
              </div>

              {/* Tabs navigation */}
              <div className="flex gap-2 border-b border-slate-800 mb-6">
                <button
                  onClick={() => setActiveTab('theory')}
                  className={`pb-3 text-xs font-black tracking-widest uppercase border-b-2 transition-all px-4 ${
                    activeTab === 'theory'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  1. Study Theory
                </button>
                <button
                  onClick={() => setActiveTab('challenge')}
                  className={`pb-3 text-xs font-black tracking-widest uppercase border-b-2 transition-all px-4 ${
                    activeTab === 'challenge'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  2. Practical Challenge
                </button>
              </div>
            </div>

            {/* Scrollable Tab Body */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-6">
              
              {/* Theory Tab */}
              {activeTab === 'theory' && (
                <div className="space-y-6">
                  {/* Detailed Curriculum summary */}
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-2">Professional Brief</span>
                    <p className="text-xs text-slate-300 leading-relaxed font-sans">{selectedSkill.curriculum.summary}</p>
                  </div>

                  {/* External verified references */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider block font-bold">Curriculum Bibliography (External Links)</span>
                    {selectedSkill.curriculum.links.map((link, idx) => (
                      <a 
                        key={idx}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block bg-slate-950/40 border border-slate-850 hover:border-slate-750 p-4 rounded-xl hover:bg-slate-950/80 transition-all group"
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">{link.title}</span>
                          <span className="text-[10px] text-slate-500 group-hover:translate-x-0.5 transition-transform">↗ Open Link</span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-sans">{link.description}</p>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Challenge Tab */}
              {activeTab === 'challenge' && (
                <div className="space-y-6">
                  
                  {/* Prerequisites & Balance review */}
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Core Prerequisites Check</span>
                    
                    <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                      
                      {/* Tech stack category level constraint */}
                      <div className="flex flex-col">
                        <span className="text-[9px] text-slate-500">Prerequisite Category Level</span>
                        <span className={(skills[selectedSkill.requiredCategory]?.level ?? 1) >= selectedSkill.requiredCategoryLevel ? 'text-emerald-400 font-bold' : 'text-rose-500 font-bold'}>
                          {selectedSkill.requiredCategory.toUpperCase()} Lvl {selectedSkill.requiredCategoryLevel}
                          <span className="text-[10px] block text-slate-500 font-normal">(Current: Lvl {skills[selectedSkill.requiredCategory]?.level ?? 1})</span>
                        </span>
                      </div>

                      {/* dependency */}
                      <div className="flex flex-col">
                        <span className="text-[9px] text-slate-500">Dependencies Unlocked</span>
                        <span className={selectedSkill.dependencies.every(d => unlockedSkills.includes(d)) ? 'text-emerald-400 font-bold' : 'text-rose-500 font-bold'}>
                          {selectedSkill.dependencies.length === 0 ? 'None' : selectedSkill.dependencies.map(d => SKILLS_CONFIG.find(sc => sc.id === d)?.name).join(', ')}
                        </span>
                      </div>

                      {/* crystals cost */}
                      <div className="flex flex-col">
                        <span className="text-[9px] text-slate-500">Crystals Cost</span>
                        <span className={crystals >= selectedSkill.cost.crystals ? 'text-emerald-400 font-bold' : 'text-rose-500 font-bold'}>
                          {selectedSkill.cost.crystals}💎
                          <span className="text-[10px] block text-slate-500 font-normal">(Current: {crystals}💎)</span>
                        </span>
                      </div>

                      {/* exp cost */}
                      <div className="flex flex-col">
                        <span className="text-[9px] text-slate-500">Profile EXP Cost</span>
                        <span className={(level * 100 + exp) >= selectedSkill.cost.exp ? 'text-indigo-400 font-bold' : 'text-rose-500 font-bold'}>
                          {selectedSkill.cost.exp} XP
                          <span className="text-[10px] block text-slate-500 font-normal">(Current: {level * 100 + exp} XP)</span>
                        </span>
                      </div>

                    </div>
                  </div>

                  {/* Locked message if prerequisite fails */}
                  {checkAvailability(selectedSkill) === 'locked-prereq' && (
                    <div className="border border-rose-950 bg-rose-950/10 text-rose-400 p-4 rounded-xl text-xs leading-normal">
                      <strong>Access Locked:</strong> Вы должны прокачать категорию <strong>{selectedSkill.requiredCategory.toUpperCase()}</strong> до <strong>Lvl {selectedSkill.requiredCategoryLevel}</strong> на Арене, отвечая на вопросы, прежде чем проходить этот карьерный квест!
                    </div>
                  )}

                  {checkAvailability(selectedSkill) === 'locked-deps' && (
                    <div className="border border-rose-950 bg-rose-950/10 text-rose-400 p-4 rounded-xl text-xs leading-normal">
                      <strong>Access Locked:</strong> Сначала изучите предшествующий навык: <strong>{selectedSkill.dependencies.map(d => SKILLS_CONFIG.find(sc => sc.id === d)?.name).join(', ')}</strong>.
                    </div>
                  )}

                  {checkAvailability(selectedSkill) === 'locked-funds' && (
                    <div className="border border-rose-950 bg-rose-950/10 text-rose-400 p-4 rounded-xl text-xs leading-normal">
                      <strong>Access Locked:</strong> Недостаточно кристаллов или опыта профиля для оплаты стоимости навыка.
                    </div>
                  )}

                  {/* Challenge details if requirements met */}
                  {(checkAvailability(selectedSkill) === 'available' || unlockedSkills.includes(selectedSkill.id)) && (
                    <div className="space-y-4">
                      <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-2">
                        <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest block font-bold">Challenge Question Prompt</span>
                        <p className="text-xs font-black text-slate-100 leading-relaxed font-sans">{selectedSkill.curriculum.challengeQuestion}</p>
                      </div>

                      {/* Status/Unlocked Banner */}
                      {unlockedSkills.includes(selectedSkill.id) ? (
                        <div className="bg-emerald-950/20 border border-emerald-500/40 p-4 rounded-2xl text-center">
                          <span className="text-xs font-black text-emerald-400 uppercase block tracking-widest animate-pulse">✓ Mastery Certified & Active</span>
                          <span className="text-[10px] text-slate-500 font-mono">You have successfully mastered this engineering discipline.</span>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Type your engineering solution</span>
                          <textarea
                            disabled={isGrading}
                            value={userAnswer}
                            onChange={(e) => setUserAnswer(e.target.value)}
                            placeholder="Write your comprehensive technical response here... Be detailed and structure your solution."
                            className="w-full h-40 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all font-mono leading-relaxed"
                          />

                          {/* Error overlay */}
                          {gradingError && (
                            <div className="border border-rose-950 bg-rose-950/10 text-rose-400 p-4 rounded-xl text-[11px]">
                              {gradingError}
                            </div>
                          )}

                          {/* Real-time Grades output overlay */}
                          {gradeResult && (
                            <div className={`border p-4 rounded-2xl space-y-2 ${gradeResult.passed ? 'border-emerald-500/40 bg-emerald-950/10 text-emerald-400' : 'border-rose-500/40 bg-rose-950/10 text-rose-400'}`}>
                              <div className="flex justify-between items-center text-xs font-bold font-mono">
                                <span>Oracle Assessment Result:</span>
                                <span>{gradeResult.score} / 100 {gradeResult.passed ? '✓ PASSED' : '✕ FAILED'}</span>
                              </div>
                              <p className="text-[10px] leading-relaxed font-sans whitespace-pre-wrap">{gradeResult.feedback}</p>
                            </div>
                          )}

                          {/* Submit Actions */}
                          <div className="flex gap-3">
                            <button
                              disabled={isGrading || !userAnswer.trim()}
                              onClick={handleGradingSubmit}
                              className={`flex-1 py-3 rounded-2xl text-xs font-black tracking-widest uppercase border border-indigo-500 transition-all text-slate-950 bg-gradient-to-r from-indigo-400 to-violet-400 hover:shadow-[0_0_15px_rgba(129,140,248,0.45)] hover:scale-[1.01] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none`}
                            >
                              {isGrading ? 'Reviewing Submission...' : 'Submit to Oracle Tech Lead'}
                            </button>
                            
                            <button
                              disabled={isGrading}
                              onClick={handleQABypass}
                              className="px-4 py-3 bg-slate-950 border border-slate-800 hover:bg-slate-800 hover:text-white rounded-2xl text-[9px] font-mono tracking-widest text-slate-400 uppercase transition-all"
                            >
                              QA Skip
                            </button>
                          </div>
                        </div>
                      )}

                    </div>
                  )}

                </div>
              )}

            </div>

            {/* Dev cheat bar inside overlay */}
            <div className="border-t border-slate-800/60 pt-4 mt-6 flex justify-between items-center text-[10px]">
              <span className="text-slate-500 font-mono uppercase tracking-widest">Dev Console</span>
              <button
                onClick={addTestCurrencies}
                className="px-3 py-1 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-400 rounded-lg hover:text-white transition-all font-mono"
              >
                +500💎 & +5 Profile Levels
              </button>
            </div>

          </div>
        </div>
      )}

      {/* QA Cheat Bar */}
      <div className="mt-8 border border-dashed border-slate-800 bg-slate-950/20 rounded-3xl p-5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs animate-in slide-in-from-bottom duration-300">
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
  );
};
