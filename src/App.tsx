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

interface ArchiveEntry {
  id: string;
  date: string;
  type: 'legendary' | 'raid';
  title: string;
  score: number;
  details: {
    question?: string;
    answer?: string;
    userAnswer?: string;
    feedback?: string;
    questions?: Question[];
    answers?: string[];
  };
}

const ARTIFACTS: Artifact[] = [
  { id: 'ring_of_wisdom', name: 'Ring of Wisdom', description: '+10% Global EXP', cost: 10, multiplier: 1.1, type: 'global', icon: '💍' },
  { id: 'js_scroll', name: 'Scroll of JS', description: '+20% JS EXP', cost: 5, multiplier: 1.2, type: 'specific', targetCategory: 'javascript', icon: '📜' },
  { id: 'react_crown', name: 'Crown of React', description: '+20% React EXP', cost: 5, multiplier: 1.2, type: 'specific', targetCategory: 'react', icon: '👑' }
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

const ViewHeader = ({ title, onBack }: { title: string, onBack: () => void }) => (
  <div className="w-full max-w-xl flex justify-between items-center mb-8 px-1">
    <button 
      onClick={onBack}
      className="px-4 py-2 bg-gray-900/50 border border-gray-800 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all flex items-center gap-2"
    >
      ← Dashboard
    </button>
    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">{title}</span>
  </div>
);

export default function App() {
  // --- Navigation ---
  const [currentView, setCurrentView] = useState<'dashboard' | 'arena' | 'talents' | 'archive' | 'tavern'>('dashboard');

  // --- Global State ---
  const [exp, setExp] = useState(() => parseInt(localStorage.getItem('iid_exp') || '0', 10));
  const [level, setLevel] = useState(() => parseInt(localStorage.getItem('iid_level') || '1', 10));
  const [currentIdx, setCurrentIdx] = useState(() => parseInt(localStorage.getItem('iid_idx') || '0', 10));
  
  // --- Skills State ---
  const [skills, setSkills] = useState<Skills>(() => {
    const saved = localStorage.getItem('iid_skills');
    if (!saved) return DEFAULT_SKILLS;
    try {
      return { ...DEFAULT_SKILLS, ...JSON.parse(saved) };
    } catch {
      return DEFAULT_SKILLS;
    }
  });

  // --- Habit State ---
  const [energy, setEnergy] = useState(() => parseInt(localStorage.getItem('iid_energy') || '5', 10));
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('iid_streak') || '1', 10));
  const [lastPlayedDate, setLastPlayedDate] = useState(() => localStorage.getItem('iid_last_date') || '');

  // --- Economy ---
  const [crystals, setCrystals] = useState(() => parseInt(localStorage.getItem('iid_crystals') || '0', 10));
  const [raidTickets, setRaidTickets] = useState(() => parseInt(localStorage.getItem('iid_raid_tickets') || '0', 10));

  // --- Artifacts ---
  const [inventory, setInventory] = useState<string[]>(() => {
    const saved = localStorage.getItem('iid_inventory');
    try { return saved ? JSON.parse(saved) : []; } catch { return []; }
  });

  // --- Wave 8: Archive ---
  const [archiveLogs, setArchiveLogs] = useState<ArchiveEntry[]>(() => {
    const saved = localStorage.getItem('iid_archive');
    try { return saved ? JSON.parse(saved) : []; } catch { return []; }
  });
  const [selectedLog, setSelectedLog] = useState<ArchiveEntry | null>(null);

  // --- Raid State ---
  const [raidState, setRaidState] = useState<'inactive' | 'active' | 'evaluating' | 'result'>('inactive');
  const [raidQuestions, setRaidQuestions] = useState<Question[]>([]);
  const [raidAnswers, setRaidAnswers] = useState<string[]>([]);
  const [raidCurrentIdx, setRaidCurrentIdx] = useState(0);
  const [raidResult, setRaidResult] = useState<Evaluation | null>(null);
  const [raidUserAnswer, setRaidUserAnswer] = useState('');

  // --- Arena State ---
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);

  // --- Daily Reset ---
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (lastPlayedDate !== today) {
      setEnergy(5);
      if (lastPlayedDate) {
        const lastDate = new Date(lastPlayedDate);
        const diffDays = Math.ceil(Math.abs(new Date().getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) setStreak(prev => prev + 1); else if (diffDays > 1) setStreak(1);
      }
      setLastPlayedDate(today);
    }
  }, [lastPlayedDate]);

  // --- Filtering ---
  const availableQuestions = useMemo(() => allQuestions.filter(q => q.minLevel <= level), [level]);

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
    localStorage.setItem('iid_raid_tickets', raidTickets.toString());
    localStorage.setItem('iid_archive', JSON.stringify(archiveLogs));
  }, [exp, level, currentIdx, energy, streak, lastPlayedDate, skills, crystals, inventory, raidTickets, archiveLogs]);

  // --- Oracle ---
  const evaluateWithOracle = async () => {
    const currentQuestion = availableQuestions[currentIdx];
    if (!userAnswer.trim() || energy === 0) return;
    setIsAnalyzing(true); setError(null); setEvaluation(null);
    try {
      const response = await fetch('http://localhost:1234/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'local-model',
          messages: [
            { role: 'system', content: 'Ты — строгий технический интервьюер. Оцени ответ кандидата на основе эталонного ответа. Верни ТОЛЬКО валидный JSON без маркдауна: {"score": number, "feedback": "краткий комментарий на русском"}. Шкала score от 0 до 100.' },
            { role: 'user', content: `Вопрос: ${currentQuestion.question}\nЭталон: ${currentQuestion.answer}\nОтвет кандидата: ${userAnswer}` }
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
    } finally { setIsAnalyzing(false); }
  };

  const calculateExpInfo = () => {
    if (!evaluation) return null;
    const baseExp = Math.round(evaluation.score / 5);
    let multiplier = 1;
    const curQ = availableQuestions[currentIdx];
    if (!curQ) return { baseExp, multiplier, finalExp: baseExp };

    inventory.forEach(artId => {
      const art = ARTIFACTS.find(a => a.id === artId);
      if (art) {
        if (art.type === 'global') multiplier *= art.multiplier;
        else if (art.type === 'specific' && art.targetCategory === curQ.category) multiplier *= art.multiplier;
      }
    });
    const finalExp = Math.round(baseExp * multiplier);
    return { baseExp, multiplier, finalExp };
  };

  const handleClaim = () => {
    const expInfo = calculateExpInfo();
    const curQ = availableQuestions[currentIdx];
    if (!expInfo || !curQ) return;
    const { finalExp } = expInfo;
    const category = curQ.category;

    // Archive Logging (Legendary)
    if (evaluation!.score >= 90) {
      const newEntry: ArchiveEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type: 'legendary',
        title: curQ.topic,
        score: evaluation!.score,
        details: {
          question: curQ.question,
          answer: curQ.answer,
          userAnswer: userAnswer,
          feedback: evaluation!.feedback
        }
      };
      setArchiveLogs(prev => [newEntry, ...prev]);
    }

    // Global
    const newGlobalExp = exp + finalExp;
    if (newGlobalExp >= 100) { setExp(newGlobalExp - 100); setLevel(prev => prev + 1); setShowLevelUp(true); }
    else { setExp(newGlobalExp); }

    // Skills
    setSkills(prev => {
      const s = prev[category] || { level: 1, exp: 0 };
      let nExp = s.exp + finalExp;
      let nLvl = s.level;
      if (nExp >= 100) { nLvl += 1; nExp -= 100; }
      return { ...prev, [category]: { level: nLvl, exp: nExp } };
    });

    if (evaluation!.score >= 90) setCrystals(prev => prev + 1);
    setEnergy(prev => Math.max(0, prev - 1));
    setUserAnswer(''); setEvaluation(null);
    setCurrentIdx(prev => (prev + 1) % availableQuestions.length);
  };

  // --- Raid Actions ---
  const startRaid = () => {
    if (raidTickets <= 0) return;
    const hardQs = allQuestions.filter(q => q.minLevel >= 2).sort(() => 0.5 - Math.random()).slice(0, 3);
    setRaidQuestions(hardQs);
    setRaidAnswers([]);
    setRaidCurrentIdx(0);
    setRaidUserAnswer('');
    setRaidState('active');
    setRaidTickets(prev => prev - 1);
  };

  const submitRaidQuestion = () => {
    const newAnswers = [...raidAnswers, raidUserAnswer];
    setRaidAnswers(newAnswers);
    setRaidUserAnswer('');
    if (raidCurrentIdx < 2) {
      setRaidCurrentIdx(prev => prev + 1);
    } else {
      evaluateRaid(newAnswers);
    }
  };

  const evaluateRaid = async (answers: string[]) => {
    setRaidState('evaluating');
    try {
      const batchPrompt = raidQuestions.map((q, i) => `Q${i+1}: ${q.question}\nAns${i+1}: ${answers[i]}`).join('\n\n');
      const response = await fetch('http://localhost:1234/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'local-model',
          messages: [
            { role: 'system', content: 'Ты — Техлид. Оцени мок-интервью кандидата. Кандидат ответил на 3 вопроса. Оцени его общие знания от 0 до 100 и дай один общий жесткий фидбек. Верни ТОЛЬКО JSON: {"score": number, "feedback": "текст"}.' },
            { role: 'user', content: batchPrompt }
          ],
          temperature: 0.5
        })
      });
      if (!response.ok) throw new Error('Offline');
      const data = await response.json();
      const cleanJson = data.choices[0].message.content.replace(/```json|```/g, '').trim();
      const result = JSON.parse(cleanJson);
      setRaidResult(result);
      setRaidState('result');
      
      // Archive Logging (Raid)
      const newEntry: ArchiveEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type: 'raid',
        title: 'Boss Raid Result',
        score: result.score,
        details: {
          questions: raidQuestions,
          answers: answers,
          feedback: result.feedback
        }
      };
      setArchiveLogs(prev => [newEntry, ...prev]);

      // Raid Loot
      if (result.score >= 80) {
        const newGlobalExp = exp + 100;
        if (newGlobalExp >= 100) { setExp(newGlobalExp - 100); setLevel(prev => prev + 1); } else { setExp(newGlobalExp); }
        setCrystals(prev => prev + 5);
      } else {
        setExp(prev => (prev + 10) % 100);
      }
    } catch (err) {
      setError('Raid Oracle failure.');
      setRaidState('inactive');
    }
  };

  const currentQuestion = availableQuestions[currentIdx] || availableQuestions[0];

  // --- Main Render Logic ---
  if (raidState !== 'inactive') {
    // Raid View (Keep as is, maybe minor tweaks)
    return (
      <div className="min-h-screen w-full flex flex-col items-center bg-[#0d0000] text-gray-200 font-sans p-6">
        <div className="w-full max-w-xl">
          <div className="flex justify-between items-center mb-8">
            <span className="text-2xl font-black text-red-600 tracking-tighter uppercase italic">BOSS RAID</span>
            <span className="text-[10px] font-bold text-red-500 bg-red-900/20 px-3 py-1 rounded-full border border-red-900/50">
              {raidState === 'active' ? `Question ${raidCurrentIdx + 1} of 3` : 'JUDGEMENT'}
            </span>
          </div>

          {raidState === 'active' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-[#1a0505] border border-red-900/50 rounded-2xl p-8 shadow-[0_0_50px_rgba(220,38,38,0.1)]">
                <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest block mb-2">{raidQuestions[raidCurrentIdx].topic}</span>
                <h2 className="text-xl font-medium leading-relaxed mb-6 text-white">{raidQuestions[raidCurrentIdx].question}</h2>
                <textarea
                  value={raidUserAnswer}
                  onChange={(e) => setRaidUserAnswer(e.target.value)}
                  placeholder="Ваш ответ техлиду..."
                  className="w-full h-48 bg-[#0a0000] border border-red-900/30 rounded-xl p-4 text-gray-300 focus:outline-none focus:border-red-600/50 transition-colors resize-none mb-6"
                />
                <button
                  onClick={submitRaidQuestion}
                  disabled={!raidUserAnswer.trim()}
                  className="w-full py-4 bg-red-600 text-white font-black rounded-xl hover:bg-red-500 active:scale-95 transition-all uppercase tracking-widest disabled:opacity-50"
                >
                  {raidCurrentIdx < 2 ? 'Next Question' : 'Submit Raid'}
                </button>
              </div>
            </div>
          )}

          {raidState === 'evaluating' && (
            <div className="flex flex-col items-center justify-center py-24 animate-pulse">
              <div className="text-6xl mb-6">👁️</div>
              <p className="text-red-500 font-black uppercase tracking-[0.3em]">The Oracle is judging your soul...</p>
            </div>
          )}

          {raidState === 'result' && raidResult && (
            <div className="animate-in zoom-in-95 duration-500">
              <div className={`p-12 rounded-[2rem] border-2 text-center ${raidResult.score >= 80 ? 'bg-emerald-950/20 border-emerald-500/50 shadow-[0_0_60px_rgba(16,185,129,0.1)]' : 'bg-red-950/20 border-red-500/50 shadow-[0_0_60px_rgba(239,68,68,0.1)]'}`}>
                <div className="text-7xl mb-6">{raidResult.score >= 80 ? '👑' : '💀'}</div>
                <h2 className={`text-5xl font-black mb-2 uppercase tracking-tighter ${raidResult.score >= 80 ? 'text-emerald-400' : 'text-red-500'}`}>
                  {raidResult.score >= 80 ? 'VICTORY' : 'DEFEAT'}
                </h2>
                <div className="text-3xl font-mono mb-8 opacity-60 italic">{raidResult.score}/100</div>
                <p className="text-gray-400 mb-12 text-lg italic leading-relaxed">"{raidResult.feedback}"</p>
                <div className="grid grid-cols-2 gap-4 mb-8">
                   <div className="p-4 bg-black/40 rounded-xl border border-white/5"><span className="text-[10px] text-gray-500 uppercase block mb-1">Experience</span><span className="text-xl font-bold text-white">+{raidResult.score >= 80 ? 100 : 10}</span></div>
                   <div className="p-4 bg-black/40 rounded-xl border border-white/5"><span className="text-[10px] text-gray-500 uppercase block mb-1">Crystals</span><span className="text-xl font-bold text-blue-400">+{raidResult.score >= 80 ? 5 : 0}</span></div>
                </div>
                <button onClick={() => setRaidState('inactive')} className="w-full py-4 bg-white text-black font-black rounded-xl hover:bg-gray-200 transition-all uppercase tracking-widest">Return to Base</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#0a0a0a] text-gray-200 font-sans p-4">
      {currentView === 'dashboard' ? (
        <div className="w-full max-w-2xl mt-12 animate-in fade-in duration-700">
          {/* Dashboard Header */}
          <div className="flex justify-between items-end mb-12 px-2">
            <div>
              <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] block mb-2">Central Command</span>
              <h1 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">
                LVL <span className="text-yellow-500">{level}</span>
              </h1>
            </div>
            <div className="flex gap-4">
              <div className="text-right">
                <span className="text-[8px] font-bold text-gray-600 uppercase tracking-widest block">Experience</span>
                <span className="text-sm font-mono text-white">{exp}/100</span>
              </div>
              <div className="text-right">
                <span className="text-[8px] font-bold text-gray-600 uppercase tracking-widest block">Crystals</span>
                <span className="text-sm font-mono text-blue-400">💎 {crystals}</span>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { label: 'Energy', value: `${energy}/5`, icon: '⚡️', color: 'text-cyan-400' },
              { label: 'Streak', value: `${streak} Days`, icon: '🔥', color: 'text-orange-500' },
              { label: 'Tickets', value: raidTickets, icon: '🎟️', color: 'text-red-500' },
              { label: 'Artifacts', value: inventory.length, icon: '💍', color: 'text-yellow-500' }
            ].map(stat => (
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
            <button 
              onClick={() => setCurrentView('arena')}
              className="group relative bg-[#111] border border-gray-800 p-8 rounded-3xl text-left hover:border-blue-500/50 transition-all overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 text-4xl opacity-10 group-hover:opacity-30 group-hover:scale-110 transition-all">⚔️</div>
              <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest block mb-2">Training</span>
              <h3 className="text-xl font-bold text-white mb-2">Enter Arena</h3>
              <p className="text-xs text-gray-500 leading-relaxed">Practise single questions and earn EXP.</p>
            </button>

            <button 
              onClick={() => setCurrentView('archive')}
              className="group relative bg-[#111] border border-gray-800 p-8 rounded-3xl text-left hover:border-emerald-500/50 transition-all overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 text-4xl opacity-10 group-hover:opacity-30 group-hover:scale-110 transition-all">📜</div>
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block mb-2">Knowledge</span>
              <h3 className="text-xl font-bold text-white mb-2">Archive</h3>
              <p className="text-xs text-gray-500 leading-relaxed">Review your legendary answers and raids.</p>
            </button>

            <button 
              onClick={() => setCurrentView('talents')}
              className="group relative bg-[#111] border border-gray-800 p-8 rounded-3xl text-left hover:border-purple-500/50 transition-all overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 text-4xl opacity-10 group-hover:opacity-30 group-hover:scale-110 transition-all">🔮</div>
              <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest block mb-2">Mastery</span>
              <h3 className="text-xl font-bold text-white mb-2">Talent Tree</h3>
              <p className="text-xs text-gray-500 leading-relaxed">Check your skills progression.</p>
            </button>

            <button 
              onClick={() => setCurrentView('tavern')}
              className="group relative bg-[#111] border border-gray-800 p-8 rounded-3xl text-left hover:border-yellow-500/50 transition-all overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 text-4xl opacity-10 group-hover:opacity-30 group-hover:scale-110 transition-all">🍺</div>
              <span className="text-[10px] font-black text-yellow-500 uppercase tracking-widest block mb-2">Rest</span>
              <h3 className="text-xl font-bold text-white mb-2">The Tavern</h3>
              <p className="text-xs text-gray-500 leading-relaxed">Buy energy, artifacts and raid tickets.</p>
            </button>
          </div>
        </div>
      ) : currentView === 'arena' ? (
        <div className="w-full max-w-xl flex flex-col items-center">
          <ViewHeader title="The Arena" onBack={() => setCurrentView('dashboard')} />
          {raidTickets > 0 && (
            <button onClick={startRaid} className="w-full mb-8 py-4 bg-gradient-to-r from-red-900 to-red-600 text-white font-black rounded-2xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 border border-red-500/30">
              ☠️ Start Boss Raid (Consumes 🎟️)
            </button>
          )}
          {energy > 0 ? (
            <div className="w-full relative animate-in slide-in-from-bottom-4 duration-500">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25"></div>
              <div className="relative bg-[#111] border border-gray-800 rounded-2xl p-8 shadow-2xl">
                <div className="mb-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
                  <span className="bg-blue-500/10 text-blue-400 px-2 py-1 border border-blue-500/20 rounded">{currentQuestion?.topic}</span>
                  <span className="text-gray-600">Tier {currentQuestion?.minLevel}</span>
                </div>
                <h2 className="text-xl font-medium leading-relaxed mb-6 text-white">{currentQuestion?.question}</h2>
                {!evaluation ? (
                  <div className="space-y-4">
                    <textarea value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} placeholder="Ваш ответ..." disabled={isAnalyzing} className="w-full h-32 bg-[#050505] border border-gray-800 rounded-xl p-4 text-gray-300 focus:outline-none focus:border-blue-500/50 transition-colors resize-none" />
                    <button onClick={evaluateWithOracle} disabled={isAnalyzing || !userAnswer.trim()} className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all uppercase tracking-widest text-sm">{isAnalyzing ? "Oracle is analyzing..." : "Submit to Oracle"}</button>
                  </div>
                ) : (
                  <div className="mt-4 p-6 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                    <div className="flex items-center gap-4 mb-4"><div className="text-3xl font-black text-blue-400">{evaluation.score}%</div><div className="text-gray-400 text-sm italic leading-snug">{evaluation.feedback}</div></div>
                    {evaluation.score >= 90 && <div className="mb-4 p-2 bg-blue-400/10 border border-blue-400/30 rounded-lg text-[10px] font-bold text-blue-300 uppercase tracking-widest text-center animate-pulse">💎 Legendary Answer! Logged to Archive.</div>}
                    {calculateExpInfo() && calculateExpInfo()!.multiplier > 1 && <div className="mb-4 text-[10px] text-gray-500 uppercase tracking-widest flex justify-between px-1"><span>Base: {calculateExpInfo()!.baseExp}</span><span>Buffs: x{calculateExpInfo()!.multiplier.toFixed(1)}</span><span className="text-blue-400 font-bold">Total: +{calculateExpInfo()!.finalExp}</span></div>}
                    <button onClick={handleClaim} className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-all uppercase tracking-widest text-sm">Claim EXP & Next</button>
                  </div>
                )}
                {error && <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-bold rounded-xl">{error}</div>}
              </div>
            </div>
          ) : (
             <div className="text-center py-12 px-8 bg-gray-900/20 border border-dashed border-gray-800 rounded-3xl">
                <div className="text-4xl mb-4">🪫</div>
                <h3 className="text-lg font-bold text-white mb-2">Out of Energy</h3>
                <p className="text-sm text-gray-500 mb-6">You need to rest or visit the tavern to continue training.</p>
                <button onClick={() => setCurrentView('tavern')} className="px-6 py-3 bg-yellow-600 text-white font-bold rounded-xl uppercase text-xs tracking-widest">Visit Tavern</button>
             </div>
          )}
        </div>
      ) : currentView === 'talents' ? (
        <div className="w-full max-w-xl">
          <ViewHeader title="Skill Mastery" onBack={() => setCurrentView('dashboard')} />
          <div className="grid gap-4 animate-in slide-in-from-right-4 duration-500">
            {Object.entries(skills).map(([id, data]) => (
              <div key={id} className="bg-[#111] border border-gray-800 rounded-2xl p-6 relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${CATEGORY_GRADIENTS[id]}`}></div>
                <div className="flex justify-between items-end mb-4"><div><span className="text-[10px] text-gray-500 uppercase block mb-1">Category</span><span className="text-lg font-bold text-white">{CATEGORY_LABELS[id]}</span></div><div className="text-right"><span className="text-[10px] text-gray-500 uppercase block mb-1">Mastery</span><span className="text-xl font-black text-white italic">LVL {data.level}</span></div></div>
                <div className="h-1.5 w-full bg-gray-900 rounded-full overflow-hidden"><div className={`h-full bg-gradient-to-r ${CATEGORY_GRADIENTS[id]} transition-all duration-1000`} style={{ width: `${data.exp}%` }}></div></div>
                <div className="flex justify-between mt-2"><span className="text-[8px] font-mono text-gray-600 uppercase">Progression</span><span className="text-[8px] font-mono text-gray-600 uppercase">{data.exp}/100 XP</span></div>
              </div>
            ))}
          </div>
        </div>
      ) : currentView === 'tavern' ? (
        <div className="w-full max-w-xl">
          <ViewHeader title="Oracle's Tavern" onBack={() => setCurrentView('dashboard')} />
          <div className="relative animate-in zoom-in-95 duration-500 flex flex-col items-center py-12 px-8 bg-[#111] border border-gray-800 rounded-[2rem] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none"></div>
            <div className="text-7xl mb-6">🍺</div>
            <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Таверна "У Оракула"</h2>
            <div className="w-full space-y-6 mt-8">
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-4 px-1">Consumables</h3>
                <div className="grid gap-3">
                  <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-2xl flex items-center justify-between group hover:border-blue-500/30 transition-all">
                    <div className="flex items-center gap-4"><div className="text-3xl">🧪</div><div className="flex flex-col"><span className="text-xs font-bold text-white uppercase tracking-wider">Зелье Энергии</span><span className="text-[10px] text-gray-500 uppercase">Full Energy</span></div></div>
                    <button onClick={() => crystals >= 3 && (setCrystals(c => c - 3), setEnergy(5))} disabled={crystals < 3} className="px-4 py-2 bg-blue-600 disabled:bg-gray-800 text-white disabled:text-gray-500 font-bold text-[10px] rounded-lg uppercase">Buy (3 💎)</button>
                  </div>
                  <div className="p-4 bg-gray-900/50 border border-gray-800 rounded-2xl flex items-center justify-between group hover:border-red-500/30 transition-all">
                    <div className="flex items-center gap-4"><div className="text-3xl">🎟️</div><div className="flex flex-col"><span className="text-xs font-bold text-white uppercase tracking-wider">Билет в Рейд</span><span className="text-[10px] text-gray-500 uppercase">Start Boss Raid</span></div></div>
                    <button onClick={() => crystals >= 5 && (setCrystals(c => c - 5), setRaidTickets(t => t + 1))} disabled={crystals < 5} className="px-4 py-2 bg-red-600 disabled:bg-gray-800 text-white disabled:text-gray-500 font-bold text-[10px] rounded-lg uppercase">Buy (5 💎)</button>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-4 px-1">Armory</h3>
                <div className="grid gap-3">
                  {ARTIFACTS.map(art => {
                    const isOwned = inventory.includes(art.id);
                    return (
                      <div key={art.id} className="p-4 bg-gray-900/50 border border-gray-800 rounded-2xl flex items-center justify-between hover:border-yellow-500/30 transition-all">
                        <div className="flex items-center gap-4"><div className="text-2xl">{art.icon}</div><div className="flex flex-col"><span className="text-xs font-bold text-white uppercase tracking-wider">{art.name}</span><span className="text-[10px] text-gray-500 uppercase">{art.description}</span></div></div>
                        <button onClick={() => !isOwned && crystals >= art.cost && (setCrystals(c => c - art.cost), setInventory(i => [...i, art.id]))} disabled={isOwned || crystals < art.cost} className={`px-4 py-2 font-bold text-[10px] rounded-lg uppercase ${isOwned ? "bg-emerald-500/10 text-emerald-500" : "bg-yellow-600 text-white disabled:bg-gray-800"}`}>{isOwned ? "Owned" : `Buy (${art.cost} 💎)`}</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Archive View */
        <div className="w-full max-w-xl">
          <ViewHeader title="Knowledge Archive" onBack={() => setCurrentView('dashboard')} />
          {selectedLog ? (
            <div className="animate-in fade-in zoom-in-95 duration-500 bg-[#111] border border-gray-800 rounded-[2rem] p-8">
              <button onClick={() => setSelectedLog(null)} className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-6">← Back to List</button>
              <div className="flex items-center gap-4 mb-8">
                <span className="text-4xl">{selectedLog.type === 'legendary' ? '💎' : '☠️'}</span>
                <div>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter">{selectedLog.title}</h3>
                  <span className="text-[10px] text-gray-500 uppercase font-mono">{new Date(selectedLog.date).toLocaleString()}</span>
                </div>
              </div>
              
              <div className="space-y-8">
                {selectedLog.type === 'legendary' ? (
                  <>
                    <div>
                      <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block mb-2">The Question</span>
                      <p className="text-white leading-relaxed">{selectedLog.details.question}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block mb-2">Your Answer</span>
                      <p className="text-gray-400 italic bg-black/40 p-4 rounded-xl border border-white/5">{selectedLog.details.userAnswer}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-yellow-500 uppercase tracking-widest block mb-2">Oracle Feedback</span>
                      <p className="text-gray-400">{selectedLog.details.feedback}</p>
                    </div>
                  </>
                ) : (
                  <>
                    {selectedLog.details.questions?.map((q, i) => (
                      <div key={i} className="border-l-2 border-red-900/30 pl-6 mb-6">
                        <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest block mb-1">Raid Q{i+1}</span>
                        <p className="text-white text-sm mb-2">{q.question}</p>
                        <p className="text-gray-500 text-xs italic">{selectedLog.details.answers?.[i]}</p>
                      </div>
                    ))}
                    <div className="mt-8 p-6 bg-red-900/10 border border-red-900/30 rounded-2xl">
                      <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest block mb-2">Final Verdict ({selectedLog.score}%)</span>
                      <p className="text-gray-300 italic">{selectedLog.details.feedback}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-3 animate-in slide-in-from-left-4 duration-500">
              {archiveLogs.length === 0 ? (
                <div className="text-center py-24 text-gray-600 font-black uppercase tracking-[0.3em] opacity-20">The Archive is Empty</div>
              ) : (
                archiveLogs.map(log => (
                  <button 
                    key={log.id} 
                    onClick={() => setSelectedLog(log)}
                    className="w-full p-6 bg-[#111] border border-gray-800 rounded-2xl flex items-center justify-between hover:border-gray-600 transition-all text-left"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-2xl">{log.type === 'legendary' ? '💎' : '☠️'}</span>
                      <div>
                        <span className="text-sm font-bold text-white block truncate max-w-[180px] md:max-w-xs">{log.title}</span>
                        <span className="text-[8px] text-gray-500 uppercase font-mono">{new Date(log.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-gray-400">{log.score}%</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer Meta */}
      <footer className="mt-12 mb-4 text-[10px] text-gray-600 uppercase tracking-[0.2em]">Wave 8: Grand Hub • Build 0.8.0</footer>

      {showLevelUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#111] border border-yellow-500/50 p-12 rounded-3xl text-center max-w-sm mx-4 animate-in zoom-in-95">
            <div className="text-6xl mb-4">🏆</div><h3 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">Level Up!</h3><p className="text-gray-400 mb-8">Level <span className="text-yellow-500 font-bold">{level}</span>.</p>
            <button onClick={() => setShowLevelUp(false)} className="w-full py-4 bg-yellow-500 text-black font-black rounded-xl uppercase tracking-widest">В бой!</button>
          </div>
        </div>
      )}
    </div>
  );
}
