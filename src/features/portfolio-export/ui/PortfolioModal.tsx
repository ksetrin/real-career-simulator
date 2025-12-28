import { useState } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { formatPortfolio } from '../lib/formatPortfolio';

interface Props {
  show: boolean;
  onClose: () => void;
}

export const PortfolioModal = ({ show, onClose }: Props) => {
  const [copied, setCopied] = useState(false);

  const level = useGameStore(s => s.level);
  const exp = useGameStore(s => s.exp);
  const streak = useGameStore(s => s.streak);
  const dailyChallengeStreak = useGameStore(s => s.dailyChallengeStreak);
  const skills = useGameStore(s => s.skills);
  const archiveLogs = useGameStore(s => s.archiveLogs);
  const clearedQuestions = useGameStore(s => s.clearedQuestions);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);

  if (!show) return null;

  const text = formatPortfolio({ level, exp, streak, dailyChallengeStreak, skills, archiveLogs, clearedQuestions, unlockedSkills });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select textarea
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">Developer Profile</h2>
            <p className="text-[10px] text-slate-400 mt-0.5">Copy and share your progress</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer">×</button>
        </div>

        <div className="p-5">
          <pre className="w-full h-72 overflow-auto bg-slate-950 text-emerald-400 text-[11px] font-mono p-4 rounded-xl leading-relaxed whitespace-pre-wrap">
            {text}
          </pre>
        </div>

        <div className="px-5 pb-5 flex gap-3">
          <button
            onClick={handleCopy}
            className={`flex-1 py-3 font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {copied ? '✓ Copied to Clipboard!' : 'Copy to Clipboard'}
          </button>
          <button
            onClick={onClose}
            className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
