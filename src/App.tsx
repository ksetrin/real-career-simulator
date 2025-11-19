import { useState, useEffect, useMemo } from 'react';
import questionsData from './data/questions.json';

interface Question {
  id: number | string;
  topic: string;
  category: string;
  minLevel: number;
  question: string;
  answer: string;
}

interface Evaluation {
  score: number;
  feedback: string;
}

interface SkillData {
  level: number;
  exp: number;
}

type Skills = Record<string, SkillData>;

interface Artifact {
  id: string;
  name: string;
  description: string;
  cost: number;
  multiplier: number;
  type: 'global' | 'specific';
  targetCategory?: string;
  icon: string;
}

const ARTIFACTS: Artifact[] = [
  {
    id: 'ring_of_wisdom',
    name: 'Ring of Wisdom',
    description: '+10% Global EXP',
    cost: 10,
    multiplier: 1.1,
    type: 'global',
    icon: '💍'
  },
  {
    id: 'js_scroll',
    name: 'Scroll of JS',
    description: '+20% JS EXP',
    cost: 5,
    multiplier: 1.2,
    type: 'specific',
    targetCategory: 'javascript',
    icon: '📜'
  },
  {
    id: 'react_crown',
    name: 'Crown of React',
    description: '+20% React EXP',
    cost: 5,
    multiplier: 1.2,
    type: 'specific',
    targetCategory: 'react',
    icon: '👑'
  }
];

const allQuestions = questionsData as Question[];

const DEFAULT_SKILLS: Skills = {
  javascript: { level: 1, exp: 0 },
  react: { level: 1, exp: 0 },
  react_native: { level: 1, exp: 0 },
  architecture: { level: 1, exp: 0 },
  web_basics: { level: 1, exp: 0 }
};

const CATEGORY_LABELS: Record<string, string> = {
  javascript: 'JavaScript',
  react: 'React Core',
  react_native: 'React Native',
  architecture: 'Architecture',
  web_basics: 'Web Basics'
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  javascript: 'from-yellow-400 to-yellow-600',
  react: 'from-cyan-400 to-cyan-600',
  react_native: 'from-blue-500 to-blue-700',
  architecture: 'from-purple-500 to-purple-700',
  web_basics: 'from-emerald-400 to-emerald-600'
};

export default function App() {
  // --- Navigation ---
  const [currentView, setCurrentView] = useState<'arena' | 'talents'>('arena');

  // --- Global State ---
  const [exp, setExp] = useState(() => parseInt(localStorage.getItem('iid_exp') || '0', 10));
  const [level, setLevel] = useState(() => parseInt(localStorage.getItem('iid_level') || '1', 10));
  const [currentIdx, setCurrentIdx] = useState(() => parseInt(localStorage.getItem('iid_idx') || '0', 10));
  
  // --- Wave 4: Skills State ---
  const [skills, setSkills] = useState<Skills>(() => {
    const saved = localStorage.getItem('iid_skills');
    if (!saved) return DEFAULT_SKILLS;
    try {
      const parsed = JSON.parse(saved);
      return { ...DEFAULT_SKILLS, ...parsed };
    } catch {
      return DEFAULT_SKILLS;
    }
  });

  // --- Wave 3: Habit State ---
  const [energy, setEnergy] = useState(() => parseInt(localStorage.getItem('iid_energy') || '5', 10));
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('iid_streak') || '1', 10));
  const [lastPlayedDate, setLastPlayedDate] = useState(() => localStorage.getItem('iid_last_date') || '');

  // --- Wave 5: Premium State ---
  const [crystals, setCrystals] = useState(() => parseInt(localStorage.getItem('iid_crystals') || '0', 10));

  // --- Wave 6: Artifacts State ---
  const [inventory, setInventory] = useState<string[]>(() => {
    const saved = localStorage.getItem('iid_inventory');
    if (!saved) return [];
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  });

  // --- Arena State ---
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);

  // --- Daily Reset ---
  useEffect(() => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    if (lastPlayedDate !== todayStr) {
      setEnergy(5);
      if (lastPlayedDate) {
        const lastDate = new Date(lastPlayedDate);
        const diffDays = Math.ceil(Math.abs(today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) setStreak(prev => prev + 1);
        else if (diffDays > 1) setStreak(1);
      }
      setLastPlayedDate(todayStr);
    }
  }, [lastPlayedDate]);

  // --- Filtering ---
  const availableQuestions = useMemo(() => {
    return allQuestions.filter(q => q.minLevel <= level);
  }, [level]);

  useEffect(() => {
    if (currentIdx >= availableQuestions.length) setCurrentIdx(0);
  }, [availableQuestions, currentIdx]);

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem('iid_exp', exp.toString());
    localStorage.setItem('iid_level', level.toString());
    localStorage.setItem('iid_idx', currentIdx.toString());
    localStorage.setItem('iid_energy', energy.toString());
    localStorage.setItem('iid_streak', streak.toString());
    localStorage.setItem('iid_last_date', lastPlayedDate);
    localStorage.setItem('iid_skills', JSON.stringify(skills));
    localStorage.setItem('iid_crystals', crystals.toString());
    localStorage.setItem('iid_inventory', JSON.stringify(inventory));
  }, [exp, level, currentIdx, energy, streak, lastPlayedDate, skills, crystals, inventory]);

  // --- Oracle ---
  const evaluateWithOracle = async () => {
    const currentQuestion = availableQuestions[currentIdx];
    if (!userAnswer.trim() || energy === 0) return;

    setIsAnalyzing(true);
    setError(null);
    setEvaluation(null);

    try {
      const response = await fetch('http://localhost:1234/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'local-model',
          messages: [
            {
              role: 'system',
              content: 'Ты — строгий технический интервьюер. Оцени ответ кандидата на основе эталонного ответа. Верни ТОЛЬКО валидный JSON без маркдауна: {"score": number, "feedback": "краткий комментарий на русском"}. Шкала score от 0 до 100.'
            },
            {
              role: 'user',
              content: `Вопрос: ${currentQuestion.question}\nЭталон: ${currentQuestion.answer}\nОтвет кандидата: ${userAnswer}`
            }
          ],
          temperature: 0.3
        })
      });

      if (!response.ok) throw new Error('Offline');
      const data = await response.json();
      const cleanJson = data.choices[0].message.content.replace(/```json|```/g, '').trim();
      setEvaluation(JSON.parse(cleanJson));
    } catch (err) {
      setError('Oracle is offline. Is LM Studio running on port 1234?');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const calculateExpInfo = () => {
    if (!evaluation) return null;
    const currentQuestion = availableQuestions[currentIdx];
    const baseExp = Math.round(evaluation.score / 5);
    
    let multiplier = 1;
    inventory.forEach(artId => {
      const artifact = ARTIFACTS.find(a => a.id === artId);
      if (artifact) {
        if (artifact.type === 'global') {
          multiplier *= artifact.multiplier;
        } else if (artifact.type === 'specific' && artifact.targetCategory === currentQuestion.category) {
          multiplier *= artifact.multiplier;
        }
      }
    });

    const finalExp = Math.round(baseExp * multiplier);
    return { baseExp, multiplier, finalExp };
  };

  const handleClaim = () => {
    const expInfo = calculateExpInfo();
    if (!expInfo) return;

    const { finalExp } = expInfo;
    const category = availableQuestions[currentIdx].category;

    // 1. Global Level Up
    const newGlobalExp = exp + finalExp;
    if (newGlobalExp >= 100) {
      setExp(newGlobalExp - 100);
      setLevel(prev => prev + 1);
      setShowLevelUp(true);
    } else {
      setExp(newGlobalExp);
    }

    // 2. Skill Level Up
    setSkills(prev => {
      const skill = prev[category] || { level: 1, exp: 0 };
      let newSkillExp = skill.exp + finalExp;
      let newSkillLevel = skill.level;
      if (newSkillExp >= 100) {
        newSkillLevel += 1;
        newSkillExp -= 100;
      }
      return { ...prev, [category]: { level: newSkillLevel, exp: newSkillExp } };
    });

    // 3. Crystal Drop
    if (evaluation!.score >= 90) {
      setCrystals(prev => prev + 1);
    }

    setEnergy(prev => Math.max(0, prev - 1));
    setUserAnswer('');
    setEvaluation(null);
    setCurrentIdx(prev => (prev + 1) % availableQuestions.length);
  };

  const currentQuestion = availableQuestions[currentIdx] || availableQuestions[0];
  const expInfo = calculateExpInfo();

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#0a0a0a] text-gray-200 font-sans p-4">
      {/* Header */}
      <header className="w-full max-w-xl mt-4 mb-8">
        <div className="flex justify-between items-start mb-6 px-1">
          <div className="flex flex-col">
            <span className="text-3xl font-black text-white tracking-tighter uppercase leading-none">
              LVL <span className="text-yellow-500">{level}</span>
            </span>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-[10px] font-bold text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded border border-cyan-400/20">⚡️ {energy}/5</span>
              <span className="text-[10px] font-bold text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">🔥 {streak}D</span>
              <span className="text-[10px] font-bold text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded border border-blue-400/20">💎 {crystals}</span>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <button 
              onClick={() => setCurrentView(currentView === 'arena' ? 'talents' : 'arena')}
              className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-lg text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-white hover:border-gray-600 transition-all"
            >
              {currentView === 'arena' ? 'View Talents' : 'Back to Arena'}
            </button>
            <span className="text-[10px] font-mono text-gray-600 uppercase tracking-widest">{exp}/100 EXP</span>
          </div>
        </div>
        
        <div className="h-1.5 w-full bg-gray-900 rounded-full overflow-hidden border border-gray-800/50">
          <div 
            className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(234,179,8,0.3)]"
            style={{ width: `${exp}%` }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-xl flex-1 flex flex-col">
        {currentView === 'arena' ? (
          energy > 0 ? (
            <div className="relative animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25"></div>
              <div className="relative bg-[#111] border border-gray-800 rounded-2xl p-8 shadow-2xl">
                <div className="mb-4 flex justify-between items-center">
                  <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">
                    {currentQuestion?.topic}
                  </span>
                  <span className="text-[10px] text-gray-600 uppercase font-bold">Tier {currentQuestion?.minLevel}</span>
                </div>
                <h2 className="text-xl font-medium leading-relaxed mb-6 text-white">{currentQuestion?.question}</h2>

                {!evaluation ? (
                  <div className="space-y-4">
                    <textarea
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="Ваш ответ..."
                      disabled={isAnalyzing}
                      className="w-full h-32 bg-[#050505] border border-gray-800 rounded-xl p-4 text-gray-300 focus:outline-none focus:border-blue-500/50 transition-colors resize-none"
                    />
                    <button
                      onClick={evaluateWithOracle}
                      disabled={isAnalyzing || !userAnswer.trim()}
                      className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all uppercase tracking-widest text-sm"
                    >
                      {isAnalyzing ? "Oracle is analyzing..." : "Submit to Oracle"}
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 p-6 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="text-3xl font-black text-blue-400">{evaluation.score}%</div>
                      <div className="text-gray-400 text-sm italic leading-snug">{evaluation.feedback}</div>
                    </div>
                    
                    {evaluation.score >= 90 && (
                      <div className="mb-4 p-2 bg-blue-400/10 border border-blue-400/30 rounded-lg text-[10px] font-bold text-blue-300 uppercase tracking-widest text-center animate-pulse">
                        💎 Legendary Answer! +1 Crystal will be awarded.
                      </div>
                    )}

                    {expInfo && expInfo.multiplier > 1 && (
                      <div className="mb-4 text-[10px] text-gray-500 uppercase tracking-widest flex justify-between px-1">
                        <span>Base: {expInfo.baseExp} EXP</span>
                        <span>Buffs: x{expInfo.multiplier.toFixed(1)}</span>
                        <span className="text-blue-400 font-bold">Total: +{expInfo.finalExp} EXP</span>
                      </div>
                    )}

                    <button
                      onClick={handleClaim}
                      className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-all uppercase tracking-widest text-sm"
                    >
                      Claim +{expInfo?.finalExp} EXP & Next
                    </button>
                  </div>
                )}
                {error && <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-bold rounded-xl">{error}</div>}
              </div>
            </div>
          ) : (
            /* Tavern & Armory Shop */
            <div className="relative animate-in fade-in zoom-in-95 duration-500 flex flex-col items-center py-12 px-8 bg-[#111] border border-gray-800 rounded-[2rem] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none"></div>
              
              <div className="text-7xl mb-6">🍺</div>
              <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Таверна "У Оракула"</h2>
              <p className="text-gray-500 text-center text-sm max-w-xs mb-8">Вы истощены. Подкрепитесь или посетите Оружейную.</p>
              
              <div className="w-full space-y-8">
                {/* Consumables Section */}
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-4 px-1">Consumables</h3>
                  <div className="p-5 bg-gray-900/50 border border-gray-800 rounded-2xl flex items-center justify-between group hover:border-blue-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">🧪</div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-white uppercase tracking-wider">Зелье Энергии</span>
                        <span className="text-[10px] text-gray-500 uppercase">Восстанавливает 5 энергии</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        if (crystals >= 3) {
                          setCrystals(prev => prev - 3);
                          setEnergy(5);
                        }
                      }}
                      disabled={crystals < 3}
                      className="px-4 py-2 bg-blue-600 disabled:bg-gray-800 text-white disabled:text-gray-500 font-bold text-[10px] rounded-lg uppercase transition-all active:scale-95"
                    >
                      {crystals >= 3 ? "Купить (3 💎)" : "Нужно 3 💎"}
                    </button>
                  </div>
                </div>

                {/* Armory Section (Wave 6) */}
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-4 px-1">Armory (Passive Buffs)</h3>
                  <div className="grid gap-3">
                    {ARTIFACTS.map(art => {
                      const isOwned = inventory.includes(art.id);
                      return (
                        <div key={art.id} className="p-4 bg-gray-900/50 border border-gray-800 rounded-2xl flex items-center justify-between group hover:border-yellow-500/30 transition-all">
                          <div className="flex items-center gap-4">
                            <div className="text-2xl">{art.icon}</div>
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-white uppercase tracking-wider">{art.name}</span>
                              <span className="text-[10px] text-gray-500 uppercase">{art.description}</span>
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              if (!isOwned && crystals >= art.cost) {
                                setCrystals(prev => prev - art.cost);
                                setInventory(prev => [...prev, art.id]);
                              }
                            }}
                            disabled={isOwned || crystals < art.cost}
                            className={`px-4 py-2 font-bold text-[10px] rounded-lg uppercase transition-all active:scale-95 ${
                              isOwned 
                                ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-500" 
                                : "bg-yellow-600 text-white disabled:bg-gray-800 disabled:text-gray-500"
                            }`}
                          >
                            {isOwned ? "Owned" : `Buy (${art.cost} 💎)`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div className="p-4 bg-black/40 border border-dashed border-gray-800 rounded-2xl text-center">
                  <span className="text-[10px] text-gray-600 uppercase font-bold block mb-1">Бесплатное восстановление через</span>
                  <span className="text-lg font-mono text-gray-400">
                    {Math.max(0, 23 - new Date().getHours())}ч {60 - new Date().getMinutes()}м
                  </span>
                </div>
              </div>

              <div className="mt-8 flex gap-2">
                <button onClick={() => setEnergy(5)} className="px-4 py-2 bg-gray-900/50 text-gray-600 text-[8px] font-bold rounded-lg uppercase tracking-widest hover:text-gray-400 transition-colors border border-gray-800">Energy (Debug)</button>
                <button onClick={() => setCrystals(prev => prev + 20)} className="px-4 py-2 bg-gray-900/50 text-gray-600 text-[8px] font-bold rounded-lg uppercase tracking-widest hover:text-gray-400 transition-colors border border-gray-800">Crystals (Debug)</button>
              </div>
            </div>
          )
        ) : (
          /* Talents View */
          <div className="grid gap-4 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex justify-between items-center mb-2 px-1">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">Skill Mastery</h3>
              <div className="flex gap-2">
                {inventory.map(artId => {
                  const art = ARTIFACTS.find(a => a.id === artId);
                  return art ? <span key={art.id} title={art.name} className="text-sm opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 cursor-help">{art.icon}</span> : null;
                })}
              </div>
            </div>
            {Object.entries(skills).map(([id, data]) => (
              <div key={id} className="bg-[#111] border border-gray-800 rounded-2xl p-6 relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${CATEGORY_GRADIENTS[id]}`}></div>
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Category</span>
                    <span className="text-lg font-bold text-white">{CATEGORY_LABELS[id]}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">Mastery</span>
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
        )}
      </main>

      {/* Footer Meta */}
      <footer className="mt-12 mb-4 text-[10px] text-gray-600 uppercase tracking-[0.2em]">Wave 6: Armory • Build 0.6.0</footer>

      {/* Level Up Overlay */}
      {showLevelUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#111] border border-yellow-500/50 p-12 rounded-3xl text-center max-w-sm mx-4 animate-in zoom-in-95">
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">Level Up!</h3>
            <p className="text-gray-400 mb-8">Достигнут Уровень <span className="text-yellow-500 font-bold">{level}</span>.</p>
            <button onClick={() => setShowLevelUp(false)} className="w-full py-4 bg-yellow-500 text-black font-black rounded-xl uppercase tracking-widest">В бой!</button>
          </div>
        </div>
      )}

      {/* 
        TESTING CHECKLIST (Wave 6):
        1. Math Check: Global (1.1x) and Category (1.2x) multipliers correctly multiply base EXP.
        2. Double Buying: inventory.includes(art.id) check prevents duplicate purchases.
        3. Save State: 'iid_inventory' is correctly synced to localStorage.
      */}
    </div>
  );
}
