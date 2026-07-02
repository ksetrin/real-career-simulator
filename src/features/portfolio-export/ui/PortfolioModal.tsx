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
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'color-mix(in srgb, var(--bg-deepwell) 80%, transparent)', padding: 16, backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        width: '100%', maxWidth: '512px', background: 'var(--bg-deepwell)',
        borderRadius: 'var(--r-lg)', border: '1px solid var(--line-soft)',
        overflow: 'hidden', display: 'flex', flexDirection: 'column',
        boxShadow: '0 0 40px rgba(0,0,0,0.5)'
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid var(--line-soft)'
        }}>
          <div>
            <h2 style={{
              fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 800,
              textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--ink-00)',
              marginBottom: 4
            }}>Профиль разработчика</h2>
            <p style={{
              fontFamily: 'var(--font-sans)', fontSize: 10, color: 'var(--ink-04)'
            }}>Скопируй и поделись своим прогрессом</p>
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost"
            style={{ width: 32, height: 32, padding: 0, fontSize: 16 }}
          >×</button>
        </div>

        <div style={{ padding: 24 }}>
          <pre style={{
            width: '100%', height: 288, overflow: 'auto', background: 'var(--bg-02)',
            color: 'var(--teal)', fontSize: 11, fontFamily: 'var(--font-mono)',
            padding: 16, borderRadius: 'var(--r-md)', lineHeight: 1.6, whiteSpace: 'pre-wrap',
            border: '1px solid var(--line-soft)'
          }}>
            {text}
          </pre>
        </div>

        <div style={{ padding: '0 24px 24px', display: 'flex', gap: 12 }}>
          <button
            onClick={handleCopy}
            className={`btn ${copied ? 'btn-ghost' : 'btn-teal'}`}
            style={{
              flex: 1, justifyContent: 'center',
              background: copied ? 'var(--teal)' : undefined,
              color: copied ? 'var(--bg-deepwell)' : undefined,
              border: copied ? '1px solid var(--teal)' : undefined
            }}
          >
            {copied ? '✓ Скопировано в буфер обмена!' : 'Скопировать в буфер обмена'}
          </button>
          <button
            onClick={onClose}
            className="btn btn-ghost"
            style={{ padding: '0 24px' }}
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
