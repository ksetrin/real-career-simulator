/* eslint-disable react-hooks/purity */
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD, TECH_DEBT_THRESHOLD } from '../shared/constants/economy';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { useGameStore } from '../shared/store/useGameStore';
import { useRefactorArchive } from '../features/refactor-archive/model/useRefactorArchive';
import { generateDeepLearningWithOracle } from '../shared/api/oracle';
import type { ArchiveEntry } from '../shared/types';

// ─────────────────────────────────────────────
// Refactor drawer (center panel)
// ─────────────────────────────────────────────
const RefactorDrawer = ({
  log,
  now,
  onClose,
  onBurn,
}: {
  log: ArchiveEntry;
  now: number;
  onClose: () => void;
  onBurn: (id: string) => void;
}) => {
  const { isRefactoringAnalyzing, refactorEvaluation, refactorError, setRefactorEvaluation, refactorEvaluate } =
    useRefactorArchive();
  const [editedAnswer, setEditedAnswer] = useState(log.details.userAnswer ?? '');
  const [confirmBurn, setConfirmBurn] = useState(false);

  const [isFetchingExplanation, setIsFetchingExplanation] = useState(false);
  const [explanationError, setExplanationError] = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const providers       = useGameStore(s => s.providers);
  const setMentorExplanationForArchive = useGameStore(s => s.actions.setMentorExplanationForArchive);
  const redrill          = useGameStore(s => s.actions.redrill);
  const permanentlyMaster = useGameStore(s => s.actions.permanentlyMaster);

  const handleGetExplanation = async () => {
    setIsFetchingExplanation(true);
    setExplanationError(null);
    try {
      const qText = log.details.question || log.title || '';
      const aText = log.details.answer || '';
      const expl = await generateDeepLearningWithOracle(qText, aText, activeProviders, providerKeys, providers);
      setMentorExplanationForArchive(log.id, expl);
    } catch (err) {
      setExplanationError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsFetchingExplanation(false);
    }
  };

  const ageMs = now - new Date(log.date).getTime();
  const isOld = ageMs > 86_400_000;
  const isDebt = log.type !== 'raid' && isOld && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored;
  const canRefactor = isDebt && !log.refactored;

  const handleRefactorSubmit = () => {
    if (!editedAnswer.trim()) return;
    refactorEvaluate(log.id, editedAnswer);
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 20,
        background: 'var(--bg-deepwell)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '14px 20px',
          borderBottom: '1px solid var(--bg-00)',
          background: 'linear-gradient(180deg, var(--bg-01), var(--bg-deepwell))',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span className={`pill-tag ${log.score >= SCORE_PERFECT_THRESHOLD ? 'teal' : log.score >= 75 ? '' : 'rust'}`}>
            Score {log.score}
          </span>
          <span className="pill-tag">{log.category ?? log.type}</span>
          {isDebt && <span className="pill-tag rust">Tech Debt</span>}
          {log.refactored && <span className="pill-tag teal">Refactored</span>}
          <span style={{ flex: 1 }} />
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            ← Back
          </button>
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500, color: 'var(--ink-00)', lineHeight: 1.4 }}>
          {log.details.question ?? log.title}
        </div>
      </div>

      {/* Scrollable body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {log.details.userAnswer && (
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 8 }}>Your Answer</div>
            <div
              style={{
                background: 'var(--bg-03)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--r-sm)',
                padding: '10px 12px',
                fontFamily: 'var(--font-sans)',
                fontSize: 12,
                color: 'var(--ink-02)',
                lineHeight: 1.55,
              }}
            >
              {log.details.userAnswer}
            </div>
          </div>
        )}

        {log.rubric && (
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 6 }}>Rubric Evaluation</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              {[
                { key: 'correctness', label: 'Точность', val: log.rubric.correctness },
                { key: 'examples', label: 'Примеры', val: log.rubric.examples },
                { key: 'tradeoffs', label: 'Компромиссы', val: log.rubric.tradeoffs },
                { key: 'depth', label: 'Глубина', val: log.rubric.depth },
              ].map(dim => {
                const percent = dim.val;
                const colorValue = percent >= 85 ? 'var(--teal)' : percent >= 70 ? 'var(--hazard)' : 'var(--rust)';
                const colorDim = percent >= 85 ? 'var(--teal-dim)' : percent >= 70 ? 'var(--amber-dim)' : 'var(--rust-dim)';
                
                return (
                  <div key={dim.key} style={{ background: 'var(--bg-03)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-03)' }}>
                      <span style={{ fontWeight: 600, color: 'var(--ink-02)' }}>{dim.label}</span>
                      <span style={{ color: colorValue, fontWeight: 700 }}>{percent}%</span>
                    </div>
                    <div style={{ height: 4, background: 'var(--bg-deepwell)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${percent}%`, background: `linear-gradient(90deg, ${colorDim}, ${colorValue})` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {log.details.feedback && (
          <div className="verdict-box">
            <div className="k">Oracle Feedback</div>
            <div className="v" style={{ fontSize: 12, lineHeight: 1.5 }}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{log.details.feedback}</ReactMarkdown>
            </div>
          </div>
        )}

        {log.details.mentorExplanation ? (
          <div className="instruction">
            <div className="lbl" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Tech Lead's Note</span>
              <button 
                onClick={handleGetExplanation} 
                disabled={isFetchingExplanation}
                style={{ 
                  background: 'transparent', border: 'none', color: 'var(--amber)', 
                  cursor: 'pointer', padding: 0, opacity: isFetchingExplanation ? 0.5 : 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
                title="Перегенерировать разбор (Deep Dive)"
              >
                {isFetchingExplanation ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4l-4 4v4l4 4v4M12 22v-4l4-4v-4l-4-4V2"/></svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                )}
              </button>
            </div>
            <div className="body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{log.details.mentorExplanation}</ReactMarkdown></div>
          </div>
        ) : (
          <div style={{ marginTop: 4 }}>
            <button
              className="btn btn-xs btn-ghost"
              onClick={handleGetExplanation}
              disabled={isFetchingExplanation}
              style={{
                fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber)', borderColor: 'var(--amber-dim)',
                background: 'var(--amber-bed)', padding: '5px 10px', borderRadius: 'var(--r-sm)',
                display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
                opacity: isFetchingExplanation ? 0.6 : 1, width: '100%', justifyContent: 'center'
              }}
            >
              {isFetchingExplanation ? (
                <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4l-4 4v4l4 4v4M12 22v-4l4-4v-4l-4-4V2"/></svg> ЗАПРАШИВАЕМ РАЗБОР...</>
              ) : (
                <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg> ГЛУБОКИЙ РАЗБОР (DEEP DIVE)</>
              )}
            </button>
            {explanationError && <div style={{ color: 'var(--rust)', fontSize: 11, marginTop: 4 }}>{explanationError}</div>}
          </div>
        )}

        {!log.refactored && log.score < SCORE_PERFECT_THRESHOLD && !isDebt && (
          <div
            style={{
              background: 'var(--bg-03)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--r-sm)',
              padding: '10px 14px',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: 'var(--ink-04)',
              letterSpacing: '0.06em',
            }}
          >
            REFACTORING FORGE · available after 24h
          </div>
        )}

        {canRefactor && (
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 8, color: 'var(--amber)' }}>Refactoring Forge</div>
            <textarea
              value={editedAnswer}
              onChange={e => setEditedAnswer(e.target.value)}
              placeholder="Improved answer..."
              style={{
                width: '100%',
                minHeight: 140,
                background: 'var(--bg-deepwell)',
                border: '1px solid var(--amber-faint)',
                borderRadius: 'var(--r-sm)',
                padding: '12px 14px',
                fontFamily: 'var(--font-sans)',
                fontSize: 15,
                color: 'var(--ink-01)',
                lineHeight: 1.55,
                resize: 'vertical',
                outline: 'none',
                boxSizing: 'border-box',
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--amber-dim)'; e.target.style.boxShadow = '0 0 0 2px var(--amber-bed)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--amber-faint)'; e.target.style.boxShadow = 'none'; }}
            />
            {refactorEvaluation && (
              <div className={`verdict-box ${refactorEvaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? '' : 'crit'}`} style={{ marginTop: 10 }}>
                <div className="k">Refactor Score · {refactorEvaluation.score}</div>
                {refactorEvaluation.rubric && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6, margin: '8px 0' }}>
                    {[
                      { key: 'correctness', label: 'Точность', val: refactorEvaluation.rubric.correctness },
                      { key: 'examples', label: 'Примеры', val: refactorEvaluation.rubric.examples },
                      { key: 'tradeoffs', label: 'Компромиссы', val: refactorEvaluation.rubric.tradeoffs },
                      { key: 'depth', label: 'Глубина', val: refactorEvaluation.rubric.depth },
                    ].map(dim => {
                      const percent = dim.val;
                      const colorValue = percent >= 85 ? 'var(--teal)' : percent >= 70 ? 'var(--hazard)' : 'var(--rust)';
                      const colorDim = percent >= 85 ? 'var(--teal-dim)' : percent >= 70 ? 'var(--amber-dim)' : 'var(--rust-dim)';
                      
                      return (
                        <div key={dim.key} style={{ background: 'var(--bg-deepwell)', border: '1px solid var(--line-soft)', borderRadius: 'var(--r-sm)', padding: '5px 7px', display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 8.5, color: 'var(--ink-03)' }}>
                            <span style={{ fontWeight: 600, color: 'var(--ink-02)' }}>{dim.label}</span>
                            <span style={{ color: colorValue, fontWeight: 700 }}>{percent}%</span>
                          </div>
                          <div style={{ height: 3, background: 'var(--bg-03)', borderRadius: 1.5, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${percent}%`, background: `linear-gradient(90deg, ${colorDim}, ${colorValue})` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="v" style={{ fontSize: 12 }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{refactorEvaluation.feedback}</ReactMarkdown>
                </div>
                <div style={{ marginTop: 8 }}>
                  {refactorEvaluation.score >= SCORE_ACCEPTABLE_THRESHOLD
                    ? <span className="stamp approved" style={{ fontSize: 9 }}>Debt Cleared · +10 ◈</span>
                    : <span className="stamp void" style={{ fontSize: 9 }}>Needs ≥{SCORE_ACCEPTABLE_THRESHOLD}%</span>}
                </div>
              </div>
            )}
            {refactorError && (
              <div className="verdict-box crit" style={{ marginTop: 10 }}>
                <div className="k">Error</div>
                <div className="v rust" style={{ fontSize: 12 }}>{refactorError}</div>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button
                className="btn btn-amber"
                onClick={handleRefactorSubmit}
                disabled={isRefactoringAnalyzing || !editedAnswer.trim()}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                {isRefactoringAnalyzing ? 'Analyzing...' : 'Submit Refactor ›'}
              </button>
              <button className="btn btn-ghost" onClick={() => setRefactorEvaluation(null)}>
                Reset
              </button>
            </div>
          </div>
        )}

        {/* Re-drill / Master — available for mastered entries (score ≥ 90) */}
        {log.score >= 90 && !log.permanentlyMastered && (
          <div style={{
            borderTop: '1px solid var(--bg-00)', paddingTop: 12,
            display: 'flex', flexDirection: 'column', gap: 8,
          }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em', color: 'var(--teal)', textTransform: 'uppercase' as const, marginBottom: 2 }}>
              MASTERED · SRS CONTROLS
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-sm"
                style={{ color: 'var(--teal)', borderColor: 'var(--teal-dim)', background: 'var(--teal-bed)', flex: 1, justifyContent: 'center' }}
                onClick={() => { redrill(log.id); onClose(); }}
                title="Отправить обратно в очередь повторений через 30 дней"
              >
                ↻ Re-drill (+30d)
              </button>
              <button
                className="btn btn-sm"
                style={{ color: 'var(--orchid)', borderColor: 'var(--orchid-dim)', background: 'var(--orchid-bed)', flex: 1, justifyContent: 'center' }}
                onClick={() => { permanentlyMaster(log.id); onClose(); }}
                title="Пометить как навсегда освоенный — выйдет из ротации повторений"
              >
                ★ Master forever
              </button>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.04em', lineHeight: 1.4 }}>
              Re-drill — снова в ротацию через 30 дней. Master — навсегда убрать из повторений.
            </div>
          </div>
        )}
        {log.permanentlyMastered && (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--orchid)', letterSpacing: '0.1em', textAlign: 'center' as const, paddingTop: 8 }}>
            ★ PERMANENTLY MASTERED · выведено из ротации
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {!confirmBurn ? (
            <button className="btn btn-rust btn-sm" onClick={() => setConfirmBurn(true)}>
              Burn log
            </button>
          ) : (
            <>
              <button className="btn btn-rust btn-sm" onClick={() => { onBurn(log.id); setConfirmBurn(false); }}>
                Sure?
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmBurn(false)}>
                X
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// Left panel — action cards + category histogram
// ─────────────────────────────────────────────
const actionCards = [
  {
    type: 'refactor' as const,
    color: 'var(--teal)',
    bed: 'var(--teal-bed)',
    dim: 'var(--teal-dim)',
    icon: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
    name: 'Refactor',
    effect: '+10 ◈ · debt cleared',
    desc: 'Rewrite a past answer and resubmit to Oracle. Score ≥ 90 removes debt and awards 10 Gold.',
    action: 'Select a log below ›',
  },
  {
    type: 'amnesty' as const,
    color: 'var(--amber)',
    bed: 'var(--amber-bed)',
    dim: 'var(--amber-dim)',
    icon: 'M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z',
    name: 'Amnesty',
    effect: '−10 logs · 500 ₿ cost',
    desc: 'Forgive 10 oldest debt entries. No reward but instantly reduces debt count.',
    action: 'Forgive 10 entries',
  },
  {
    type: 'burn' as const,
    color: 'var(--rust)',
    bed: 'var(--rust-bed)',
    dim: 'var(--rust-dim)',
    icon: 'M12 2c0 6.5-7 11-7 11s7 4.5 7 11c0-6.5 7-11 7-11s-7-4.5-7-11z',
    name: 'Burn Log',
    effect: 'permanent · no reward',
    desc: 'Permanently delete a selected log. No EXP or Gold reward. Irreversible.',
    action: 'Select a log below ›',
  },
];

const ArchiveLeft = ({
  logs,
  now,
  onForgive,
  categoryFilter,
  onCategoryFilter,
}: {
  logs: ArchiveEntry[];
  now: number;
  onForgive: () => void;
  categoryFilter: string | null;
  onCategoryFilter: (cat: string | null) => void;
}) => {
  // Lifetime telemetry
  const allScores   = logs.filter(l => l.score > 0).map(l => l.score);
  const avgScore    = allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;
  const refactored  = logs.filter(l => l.refactored).length;
  const sortedLogs  = [...logs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  let bestStreak = 0, cur = 0;
  for (const log of sortedLogs) {
    if (log.score >= 90) { cur++; bestStreak = Math.max(bestStreak, cur); }
    else cur = 0;
  }

  const debtByCategory = logs
    .filter(l => {
      if (l.type === 'raid') return false;
      const ageMs = now - new Date(l.date).getTime();
      return ageMs > 86_400_000 && l.score < SCORE_PERFECT_THRESHOLD && !l.refactored;
    })
    .reduce<Record<string, number>>((acc, l) => {
      const cat = l.category ?? 'unknown';
      acc[cat] = (acc[cat] ?? 0) + 1;
      return acc;
    }, {});

  const maxDebt = Math.max(...Object.values(debtByCategory), 1);
  const topCategories = Object.entries(debtByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="scroll" style={{ padding: '12px 14px' }}>
      <div className="instruction" style={{ cursor: 'pointer' }} onClick={() => setShowHelp(!showHelp)}>
        <div className="lbl" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
          <span>{showHelp ? '▾' : '▸'} Archive & Tech Debt</span>
          <span style={{ fontSize: 9, opacity: 0.6 }}>{showHelp ? '[ COLLAPSE ]' : '[ EXPAND ]'}</span>
        </div>
        {showHelp && (
          <div className="body" style={{ marginTop: 8 }} onClick={e => e.stopPropagation()}>
            Ответы с оценкой &lt; 90 становятся <em>Tech Debt</em> через 24h. Набери ≥ {TECH_DEBT_THRESHOLD} — Arena заморозит награды. <em>Refactor</em> (переписать ответ, ≥ 90 = +10 ◈) или <em>Amnesty</em> (списать 10 записей за 500 ₿).
          </div>
        )}
      </div>
      {/* Action cards */}
      {actionCards.map(card => (
        <div
          key={card.type}
          style={{
            background: 'linear-gradient(180deg, var(--bg-03), var(--bg-02))',
            border: '1px solid var(--line)',
            borderLeft: `3px solid ${card.color}`,
            borderRadius: 'var(--r-md)',
            padding: 14,
            marginBottom: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 'var(--r-sm)',
                background: card.bed,
                border: `1px solid ${card.dim}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: card.color,
                flexShrink: 0,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d={card.icon} />
              </svg>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 600, color: 'var(--ink-00)' }}>
                {card.name}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 9,
                  letterSpacing: '0.08em',
                  color: card.color,
                  textTransform: 'uppercase',
                  marginTop: 1,
                }}
              >
                {card.effect}
              </div>
            </div>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.45, marginBottom: 10 }}>
            {card.desc}
          </div>
          {card.type === 'amnesty' ? (
            <button
              onClick={onForgive}
              className="btn btn-sm"
              style={{
                width: '100%',
                justifyContent: 'center',
                color: card.color,
                borderColor: card.dim,
                background: card.bed,
              }}
            >
              {card.action}
            </button>
          ) : (
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 9,
                color: 'var(--ink-05)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              {card.action}
            </div>
          )}
        </div>
      ))}

      {/* Telemetry Lifetime */}
      <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--bg-00)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ink-04)', marginBottom: 10 }}>
          TELEMETRY · LIFETIME
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 10px', fontFamily: 'var(--font-mono)', fontSize: 10.5 }}>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Total logs</span>
          <span style={{ color: 'var(--ink-01)', fontWeight: 700 }}>{logs.length}</span>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Refactored</span>
          <span style={{ color: 'var(--teal)', fontWeight: 700 }}>{refactored}</span>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Avg score</span>
          <span style={{ color: 'var(--ink-01)', fontWeight: 700 }}>{avgScore > 0 ? avgScore : '—'}</span>
          <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Best streak</span>
          <span style={{ color: 'var(--ink-01)', fontWeight: 700 }}>{bestStreak} ≥ 90</span>
        </div>
      </div>

      {/* Category histogram */}
      {topCategories.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10, gap: 6 }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--ink-04)',
                flex: 1,
              }}
            >
              DEBT · BY CATEGORY
            </div>
            {categoryFilter && (
              <button
                onClick={() => onCategoryFilter(null)}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 8,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--rust)',
                  background: 'var(--rust-bed)',
                  border: '1px solid var(--rust-dim)',
                  borderRadius: 'var(--r-sm)',
                  padding: '2px 6px',
                  cursor: 'pointer',
                }}
              >
                ✕ clear
              </button>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontFamily: 'var(--font-mono)' }}>
            {topCategories.map(([cat, count]) => {
              const isActive = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => onCategoryFilter(isActive ? null : cat)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '76px 1fr auto',
                    gap: 8,
                    alignItems: 'center',
                    fontSize: 10,
                    background: isActive ? 'var(--rust-bed)' : 'transparent',
                    border: `1px solid ${isActive ? 'var(--rust-dim)' : 'transparent'}`,
                    borderRadius: 'var(--r-sm)',
                    padding: '4px 6px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: '120ms ease',
                  }}
                >
                  <span style={{ color: isActive ? 'var(--rust)' : 'var(--ink-04)', letterSpacing: '0.06em', textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cat}
                  </span>
                  <div
                    style={{
                      height: 6,
                      background: 'var(--bg-deepwell)',
                      borderRadius: 99,
                      overflow: 'hidden',
                      border: `1px solid ${isActive ? 'var(--rust-dim)' : 'var(--line-soft)'}`,
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${(count / maxDebt) * 100}%`,
                        background: isActive ? 'var(--rust)' : 'color-mix(in srgb, var(--rust) 70%, transparent)',
                        boxShadow: isActive ? '0 0 6px var(--rust)' : 'none',
                        transition: '120ms ease',
                      }}
                    />
                  </div>
                  <span style={{ color: isActive ? 'var(--rust)' : 'var(--ink-03)', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// Archive right panel preview
// ─────────────────────────────────────────────
const ArchiveRightPreview = ({
  log,
  now,
  onRefactorClick
}: {
  log: ArchiveEntry | null;
  now: number;
  onRefactorClick: () => void;
}) => {
  if (!log) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--ink-05)', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.1em' }}>
        NO LOG SELECTED
      </div>
    );
  }

  const ageMs   = now - new Date(log.date).getTime();
  const ageDays = Math.floor(ageMs / 86400000);
  const isDebt  = log.type !== 'raid' && ageDays > 0 && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored;
  const isRaid  = log.type === 'raid';

  return (
    <div style={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="rail-card" style={{ borderLeft: isDebt ? '3px solid var(--rust)' : log.refactored ? '3px solid var(--teal)' : '3px solid var(--amber)' }}>
        <div className="rt">
          <span style={{ color: isDebt ? 'var(--rust)' : log.refactored ? 'var(--teal)' : 'var(--amber)' }}>
            {isDebt ? `⚠ DECAYING · -${ageDays}d` : log.refactored ? '✓ REFACTORED' : `RECORDED · -${ageDays}d`}
          </span>
          <span className="grow"></span>
          {isDebt && <span className="pill rust" style={{ color: 'var(--rust)', borderColor: 'var(--rust-dim)', background: 'var(--rust-bed)' }}>DEBT</span>}
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-00)', lineHeight: 1.35, marginBottom: 8 }}>
          {log.title || log.details.question || 'Unknown Topic'}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--ink-04)', textTransform: 'uppercase', marginBottom: 10 }}>
          {log.category} · {new Date(log.date).toLocaleDateString()}
        </div>
        {!isRaid && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '3px 10px', fontFamily: 'var(--font-mono)', fontSize: 10.5, padding: '8px 10px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)' }}>
            <span style={{ color: 'var(--ink-04)', letterSpacing: '0.06em' }}>Score</span><span style={{ color: log.score >= 90 ? 'var(--teal)' : log.score >= 75 ? 'var(--amber)' : 'var(--rust)', fontWeight: 700 }}>{log.score}</span>
          </div>
        )}
      </div>

      {log.details.feedback && (
        <div className="rail-card">
          <div className="rt"><span>ORACLE · FEEDBACK</span><span className="grow"></span></div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.5, fontStyle: 'italic', whiteSpace: 'pre-wrap' }}>
            «{log.details.feedback}»
          </div>
        </div>
      )}

      {log.details.userAnswer && (
        <div className="rail-card">
          <div className="rt"><span>YOUR ANSWER</span><span className="grow"></span></div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--ink-04)', lineHeight: 1.5, padding: '8px 10px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', maxHeight: 160, overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
            {log.details.userAnswer}
          </div>
        </div>
      )}

      {!log.refactored && !isRaid && (
        <div className="rail-card" style={{ borderLeft: '3px solid var(--teal)' }}>
          <div className="rt"><span style={{ color: 'var(--teal)' }}>▣ REFACTOR · REWARD</span><span className="grow"></span></div>
          <div style={{ display: 'flex', justifyContent: 'space-around', padding: '10px 0', fontFamily: 'var(--font-mono)', fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
            <span>+<b style={{ color: 'var(--teal)' }}>10 ◈</b></span>
            {isDebt && <span>−<b style={{ color: 'var(--teal)' }}>1 debt</b></span>}
            <span>+<b style={{ color: 'var(--amber)' }}>EF</b></span>
          </div>
          <button className="btn btn-teal" style={{ width: '100%', justifyContent: 'center' }} onClick={onRefactorClick}>
            refactor now · 1 ⚡ ›
          </button>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────
export const ArchivePage = () => {
  const archiveLogs       = useGameStore(s => s.archiveLogs);
  const burnArchiveEntry  = useGameStore(s => s.actions.burnArchiveEntry);
  const forgiveTechDebt   = useGameStore(s => s.actions.forgiveTechDebt);

  const [now] = useState(() => Date.now());
  const [filter, setFilter] = useState<'all' | 'debt' | 'refactored' | 'raids'>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [previewLog, setPreviewLog] = useState<ArchiveEntry | null>(null);
  const [refactoringLog, setRefactoringLog] = useState<ArchiveEntry | null>(null);
  const [rowConfirmBurnId, setRowConfirmBurnId] = useState<string | null>(null);

  const isDebtEntry = (l: ArchiveEntry) => {
    if (l.type === 'raid') return false;
    const ageMs = now - new Date(l.date).getTime();
    return ageMs > 86_400_000 && l.score < SCORE_PERFECT_THRESHOLD && !l.refactored;
  };

  const techDebt = archiveLogs.filter(isDebtEntry).length;

  const filteredLogs = archiveLogs.filter(l => {
    if (filter === 'debt')       { if (!isDebtEntry(l)) return false; }
    else if (filter === 'refactored') { if (!l.refactored) return false; }
    else if (filter === 'raids') { if (l.type !== 'raid') return false; }
    if (categoryFilter && (l.category ?? 'unknown') !== categoryFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return (
        (l.title ?? '').toLowerCase().includes(s) ||
        (l.details.question ?? '').toLowerCase().includes(s) ||
        (l.category ?? '').toLowerCase().includes(s)
      );
    }
    return true;
  });

  const handleBurn = (id: string) => {
    burnArchiveEntry(id);
    setRefactoringLog(null);
    setPreviewLog(null);
  };

  return (
    <PanelLayout
      leftLabel="Archive · Actions"
      leftSub={`${techDebt} debt`}
      left={
        <ArchiveLeft
          logs={archiveLogs}
          now={now}
          onForgive={forgiveTechDebt}
          categoryFilter={categoryFilter}
          onCategoryFilter={setCategoryFilter}
        />
      }
      rightLabel="Log · Detail"
      rightSub={previewLog ? `#${previewLog.id.slice(0, 5).toUpperCase()}` : undefined}
      right={<ArchiveRightPreview log={previewLog} now={now} onRefactorClick={() => setRefactoringLog(previewLog)} />}
    >
      {/* Relative container so RefactorDrawer can overlay */}
      <div className="archive-main" style={{ position: 'relative' }}>

        {/* Debt Rail */}
        <div
          className="debt-rail"
          style={{
            background: techDebt > 0
              ? 'linear-gradient(180deg, oklch(0.18 0.030 28 / 0.5), var(--bg-deepwell))'
              : 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--rust)',
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              TECH DEBT REGISTRY
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 56,
                lineHeight: 1,
                color: 'var(--rust)',
                textShadow: techDebt > 10 ? '0 0 16px color-mix(in srgb, var(--rust) 50%, transparent)' : 'none',
                letterSpacing: '-0.02em',
              }}
            >
              {techDebt}
              <span style={{ color: 'var(--ink-04)', fontSize: 28 }}>/{TECH_DEBT_THRESHOLD}</span>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 13,
                color: 'var(--ink-02)',
                marginTop: 4,
                maxWidth: 380,
                lineHeight: 1.4,
              }}
            >
              {techDebt >= TECH_DEBT_THRESHOLD ? (
                <>
                  <span style={{ color: 'var(--rust)', fontWeight: 600 }}>ARENA REWARDS FROZEN</span>
                  {' — refactor or forgive to unblock Gold rewards.'}
                </>
              ) : techDebt > 0 ? (
                `${techDebt} answers below threshold older than 24h. ${TECH_DEBT_THRESHOLD - techDebt} until freeze.`
              ) : (
                'No tech debt. Arena rewards fully active.'
              )}
            </div>
          </div>

          {([
            { k: 'Total logs', v: archiveLogs.length, color: undefined },
            { k: 'Refactored', v: archiveLogs.filter(l => l.refactored).length, color: 'var(--teal)' },
            { k: 'In debt',    v: techDebt, color: techDebt > 0 ? 'var(--rust)' : 'var(--teal)' },
          ] as const).map(stat => (
            <div
              key={stat.k}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontFamily: 'var(--font-mono)',
              }}
            >
              <div
                style={{
                  fontSize: 9,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--ink-05)',
                }}
              >
                {stat.k}
              </div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: stat.color ?? 'var(--ink-01)',
                  marginTop: 2,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {stat.v}
              </div>
            </div>
          ))}
        </div>

        {/* Filter Strip */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            padding: '10px 22px',
            borderBottom: '1px solid var(--bg-00)',
            alignItems: 'center',
            background: 'var(--bg-01)',
            flexShrink: 0,
            flexWrap: 'wrap' as const,
          }}
        >
          {/* Search input */}
          <div style={{ position: 'relative' as const, display: 'flex', alignItems: 'center' }}>
            <svg style={{ position: 'absolute' as const, left: 8, color: 'var(--ink-05)', flexShrink: 0 }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="search · category · keyword"
              style={{
                paddingLeft: 26, paddingRight: 10, paddingTop: 5, paddingBottom: 5,
                background: 'var(--bg-00)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--r-sm)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                color: 'var(--ink-02)',
                letterSpacing: '0.04em',
                outline: 'none',
                width: 200,
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--amber-dim)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--line)'; }}
            />
          </div>
          {(['all', 'debt', 'refactored', 'raids'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`btn btn-sm ${filter === f ? 'btn-amber' : 'btn-ghost'}`}
            >
              {f === 'all'
                ? `All (${archiveLogs.length})`
                : f === 'debt'
                  ? `Debt (${techDebt})`
                  : f === 'refactored'
                    ? `Refactored (${archiveLogs.filter(l => l.refactored).length})`
                    : `Raids (${archiveLogs.filter(l => l.type === 'raid').length})`}
            </button>
          ))}
          {categoryFilter && (
            <button
              onClick={() => setCategoryFilter(null)}
              className="btn btn-sm"
              style={{ color: 'var(--rust)', borderColor: 'var(--rust-dim)', background: 'var(--rust-bed)' }}
            >
              ◈ {categoryFilter} ✕
            </button>
          )}
          <div style={{ flex: 1 }} />
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 9.5,
              color: 'var(--ink-04)',
              letterSpacing: '0.1em',
            }}
          >
            {filteredLogs.length} entries
          </div>
        </div>

        {/* Log Table */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'separate',
              borderSpacing: 0,
              fontFamily: 'var(--font-sans)',
              fontSize: 12.5,
            }}
          >
            <thead>
              <tr>
                {['Age', 'Topic', 'Category', 'Score', 'Status', 'Actions'].map(h => (
                  <th
                    key={h}
                    style={{
                      position: 'sticky',
                      top: 0,
                      zIndex: 2,
                      background: 'var(--bg-01)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 9,
                      fontWeight: 700,
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      color: 'var(--ink-04)',
                      textAlign: 'left',
                      padding: '9px 14px',
                      borderBottom: '1px solid var(--line)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: 24,
                      textAlign: 'center',
                      color: 'var(--ink-05)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      letterSpacing: '0.1em',
                    }}
                  >
                    NO ENTRIES · {filter !== 'all' ? 'change filter' : 'play in Arena to generate logs'}
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  const ageMs   = Date.now() - new Date(log.date).getTime();
                  const ageDays = Math.floor(ageMs / 86400000);
                  const ageHours = Math.floor(ageMs / 3600000);
                  const isDebt  = isDebtEntry(log);
                  const ageColor = isDebt
                    ? 'var(--rust)'
                    : ageMs > 86400000 && log.score < SCORE_PERFECT_THRESHOLD
                      ? 'var(--hazard)'
                      : 'var(--ink-03)';
                  const ageText   = ageDays > 0 ? `-${ageDays}d` : `-${ageHours}h`;
                  const scoreColor = log.score >= SCORE_PERFECT_THRESHOLD ? 'ok' : log.score >= 75 ? 'warn' : 'crit';

                  return (
                    <tr
                      key={log.id}
                      onClick={() => setPreviewLog(log)}
                      style={{
                        cursor: 'pointer',
                        background: previewLog?.id === log.id
                          ? 'var(--bg-02)'
                          : log.refactored
                            ? 'color-mix(in srgb, var(--bg-01) 20%, transparent)'
                            : isDebt
                              ? 'color-mix(in srgb, var(--bg-01) 30%, transparent)'
                              : 'transparent',
                      }}
                    >
                      <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)' }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 11,
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                            color: ageColor,
                          }}
                        >
                          {ageText}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)', maxWidth: 200 }}>
                        <div
                          style={{
                            fontWeight: 500,
                            color: log.refactored ? 'var(--ink-04)' : 'var(--ink-01)',
                            textDecoration: log.refactored ? 'line-through' : 'none',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {log.title || log.details.question?.slice(0, 50) || '—'}
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)' }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 9.5,
                            letterSpacing: '0.1em',
                            color: 'var(--ink-04)',
                            textTransform: 'uppercase',
                          }}
                        >
                          {log.category ?? '—'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)' }}>
                        <span className={`score sm ${scoreColor}`}>{log.score}</span>
                      </td>
                      <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)' }}>
                        {log.refactored ? (
                          <span className="stamp approved" style={{ fontSize: 8, padding: '1px 5px' }}>Refactored</span>
                        ) : isDebt ? (
                          <span className="stamp void" style={{ fontSize: 8, padding: '1px 5px', color: 'var(--rust)', borderColor: 'var(--rust)' }}>In Debt</span>
                        ) : log.type === 'raid' ? (
                          <span className="pill-tag" style={{ fontSize: 9 }}>Raid</span>
                        ) : (
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)' }}>Clean</span>
                        )}
                      </td>
                      <td style={{ padding: '10px 14px', borderBottom: '1px solid var(--line-soft)' }}>
                        <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                          {!log.refactored && log.type !== 'raid' && (
                            <button
                              onClick={(e) => { e.stopPropagation(); setRefactoringLog(log); setPreviewLog(log); }}
                              className="btn btn-sm"
                              style={{
                                fontSize: 9,
                                padding: '3px 8px',
                                color: 'var(--teal)',
                                borderColor: 'var(--teal-dim)',
                                background: 'var(--teal-bed)',
                              }}
                            >
                              Refactor
                            </button>
                          )}
                          {rowConfirmBurnId === log.id ? (
                            <>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleBurn(log.id); }}
                                className="btn btn-sm"
                                style={{
                                  fontSize: 9, padding: '3px 8px', color: 'var(--rust)',
                                  borderColor: 'var(--rust-dim)', background: 'var(--rust-bed)',
                                }}
                              >
                                Sure?
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); setRowConfirmBurnId(null); }}
                                className="btn btn-sm btn-ghost"
                                style={{ fontSize: 9, padding: '3px 8px' }}
                              >
                                X
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={(e) => { e.stopPropagation(); setRowConfirmBurnId(log.id); }}
                              className="btn btn-sm"
                              style={{
                                fontSize: 9,
                                padding: '3px 8px',
                                color: 'var(--rust)',
                                borderColor: 'var(--rust-dim)',
                                background: 'var(--rust-bed)',
                              }}
                            >
                              Burn
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Refactor overlay drawer */}
        {refactoringLog && (
          <RefactorDrawer
            log={archiveLogs.find(l => l.id === refactoringLog.id) || refactoringLog}
            now={now}
            onClose={() => setRefactoringLog(null)}
            onBurn={handleBurn}
          />
        )}
      </div>
    </PanelLayout>
  );
};
