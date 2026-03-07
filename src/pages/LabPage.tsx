import { useState, useCallback, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useGameStore } from '../shared/store/useGameStore';
import {
  CONCEPT_TREE,
  MASTERY_STUDIED,
  MASTERY_PRACTICED,
  isConceptUnlocked,
  getConceptsByCategory,
  type ConceptNode,
} from '../data/conceptTree';
import allQuestions from '../data/questions';
import allQuizzes from '../data/quiz';
import { calcSM2 } from '../entities/archive/lib/sm2';
import type { Question, QuizQuestion } from '../shared/types';
import { useLabExplanation } from '../features/lab-explanation/model/useLabExplanation';
import { useLabExam } from '../features/lab-explanation/model/useLabExam';
import { useQuizExplanation } from '../features/lab-explanation/model/useQuizExplanation';
import { useLabTts } from '../features/lab-explanation/model/useLabTts';
import { useLabAltExplanation } from '../features/lab-explanation/model/useLabAltExplanation';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';

const TIER_META = {
  1: { label: 'Foundation',   color: 'var(--teal)',   dim: 'var(--teal-dim)'   },
  2: { label: 'Core',         color: 'var(--amber)',  dim: 'var(--amber-dim)'  },
  3: { label: 'Intermediate', color: 'var(--orchid)', dim: 'var(--orchid-dim)' },
  4: { label: 'Advanced',     color: 'var(--hazard)', dim: 'var(--amber-dim)' },
} as const;

const TECH_LABELS: Record<string, string> = {
  react:         'React',
  javascript:    'JavaScript',
  typescript:    'TypeScript',
  css:           'CSS',
  node:          'Node.js',
  databases:     'Databases',
  algorithms:    'Algorithms',
  devops:        'DevOps',
  testing:       'Testing',
  architecture:  'Architecture',
  next:          'Next.js',
  web_basics:    'Web Basics',
  react_native:  'React Native',
  performance:   'Performance',
  system_design: 'System Design',
};

const AVAILABLE_TECHS = [...new Set(CONCEPT_TREE.map(c => c.category))];

// ── Concept card ──────────────────────────────────────────────────────────────

interface CardProps {
  concept: ConceptNode;
  mastery: number;
  unlocked: boolean;
  selected: boolean;
  onClick: () => void;
}

const ConceptCard = ({ concept, mastery, unlocked, selected, onClick }: CardProps) => {
  const tier = TIER_META[concept.tier];
  const status = mastery >= MASTERY_PRACTICED ? 'mastered' : mastery >= MASTERY_STUDIED ? 'studied' : 'none';

  const borderColor = selected
    ? tier.color
    : status === 'mastered' ? 'var(--teal-dim)'
    : status === 'studied'  ? 'var(--amber-dim)'
    : unlocked              ? 'var(--line)'
    : 'var(--bg-deepwell)';

  const bg = selected
    ? `${tier.color}12`
    : status === 'mastered' ? 'var(--teal-bed)'
    : status === 'studied'  ? 'var(--amber-faint)'
    : 'linear-gradient(180deg, var(--bg-02) 0%, var(--bg-01) 100%)';

  const statusIcon = !unlocked ? '⊘' : status === 'mastered' ? '✓' : status === 'studied' ? '◉' : '○';
  const iconColor  = !unlocked ? 'var(--ink-05)'
    : status === 'mastered' ? 'var(--teal)'
    : status === 'studied'  ? 'var(--amber)'
    : 'var(--ink-04)';

  return (
    <button
      disabled={!unlocked}
      onClick={onClick}
      style={{
        appearance: 'none', textAlign: 'left',
        cursor: unlocked ? 'pointer' : 'not-allowed',
        background: bg,
        border: `1px solid ${borderColor}`,
        borderRadius: 'var(--r-sm)',
        padding: '10px 12px',
        opacity: unlocked ? 1 : 0.4,
        transition: '120ms ease',
        boxShadow: selected ? `0 0 0 1px ${tier.color}30, inset 0 1px 0 ${tier.color}20` : 'none',
      }}
      onMouseEnter={e => {
        if (!unlocked || selected) return;
        (e.currentTarget as HTMLElement).style.borderColor = tier.dim;
      }}
      onMouseLeave={e => {
        if (!unlocked || selected) return;
        (e.currentTarget as HTMLElement).style.borderColor = borderColor;
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: mastery > 0 ? 6 : 0 }}>
        <span style={{ fontSize: 10, color: iconColor, flexShrink: 0, marginTop: 1 }}>{statusIcon}</span>
        <span style={{
          fontFamily: 'var(--font-sans)', fontSize: 11.5, fontWeight: 600,
          color: unlocked ? 'var(--ink-00)' : 'var(--ink-05)',
          letterSpacing: '-0.01em', lineHeight: 1.35,
        }}>
          {concept.label}
        </span>
      </div>

      {mastery > 0 && (
        <div style={{ height: 2, background: 'var(--line)', borderRadius: 1, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 1,
            width: mastery >= MASTERY_PRACTICED ? '100%' : '50%',
            background: mastery >= MASTERY_PRACTICED ? 'var(--teal)' : 'var(--amber)',
          }} />
        </div>
      )}

      {!unlocked && (
        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)',
          marginTop: 4, letterSpacing: '0.05em', lineHeight: 1.4,
        }}>
          needs: {concept.requires.slice(0, 2).map(id => {
            const n = CONCEPT_TREE.find(c => c.id === id);
            return n?.label ?? id;
          }).join(', ')}{concept.requires.length > 2 ? ` +${concept.requires.length - 2}` : ''}
        </div>
      )}
    </button>
  );
};

// ── Detail panel ──────────────────────────────────────────────────────────────

type Tab = 'study' | 'quiz' | 'exam';

interface RewardFlash { exp: number; gold: number; crypto: number }

interface DetailProps {
  concept: ConceptNode;
  mastery: number;
  unlocked: boolean;
  allMastery: Record<string, number>;
  storedExplanation: string | undefined;
  onMark: (score: number) => void;
  onNext?: () => void;
  rewardFlash?: RewardFlash | null;
}

const ConceptDetail = ({ concept, mastery, unlocked, allMastery, storedExplanation, onMark, onNext, rewardFlash }: DetailProps) => {
  const [userInput, setUserInput]       = useState('');
  const [tab, setTab]                   = useState<Tab>('study');
  const [quizIdx, setQuizIdx]           = useState(0);
  const [selectedOpts, setSelectedOpts] = useState<Set<string>>(new Set());
  const [showAnswer, setShowAnswer]     = useState(false);
  const [results, setResults]           = useState<boolean[]>([]);
  const [examAnswer, setExamAnswer]     = useState('');
  const [examAttempt, setExamAttempt]   = useState(0);

  const tier = TIER_META[concept.tier];
  const { generate, loading, error }                          = useLabExplanation();
  const { evaluate: examEval, loading: examLoading,
          error: examError, result: examResult, reset: resetExam } = useLabExam();
  const { explain: explainQuiz, explanation: quizExplanation,
          loading: quizExplLoading, reset: resetQuizExpl }         = useQuizExplanation();
  const tts                                                        = useLabTts();
  const { generateAngle, scenarioText, contrastText, scenarioLoading, contrastLoading, scenarioError, contrastError } = useLabAltExplanation();

  const examQId = concept.questionIds[examAttempt % concept.questionIds.length];
  const primaryQ: Question | undefined = allQuestions.find(q => String(q.id) === examQId);
  const [conceptQuizzes] = useState<QuizQuestion[]>(() => {
    const raw = allQuizzes.filter(q =>
      concept.questionIds.some(qId => q.id.startsWith(`${qId}_quiz_`))
    );
    return [...raw].sort(() => Math.random() - 0.5);
  });
  const currentQuiz = conceptQuizzes[quizIdx];
  const quizDone    = conceptQuizzes.length > 0 && quizIdx === conceptQuizzes.length;
  const quizScore   = results.filter(Boolean).length;

  const statusLabel = mastery >= MASTERY_PRACTICED ? 'MASTERED' : mastery >= MASTERY_STUDIED ? 'STUDIED' : 'NOT STARTED';
  const statusColor = mastery >= MASTERY_PRACTICED ? 'var(--teal)' : mastery >= MASTERY_STUDIED ? 'var(--amber)' : 'var(--ink-05)';

  const handleOptionToggle = (optId: string, multi: boolean) => {
    if (showAnswer) return;
    setSelectedOpts(prev => {
      const next = multi ? new Set(prev) : new Set<string>();
      if (prev.has(optId) && multi) next.delete(optId); else next.add(optId);
      return next;
    });
  };

  const handleCheck = () => {
    if (selectedOpts.size === 0 || !currentQuiz) return;
    const correctIds = new Set(currentQuiz.options.filter(o => o.isCorrect).map(o => o.id));
    const isCorrect  = selectedOpts.size === correctIds.size && [...selectedOpts].every(id => correctIds.has(id));
    setResults(prev => [...prev, isCorrect]);
    setShowAnswer(true);
  };

  const handleNext = () => {
    setSelectedOpts(new Set());
    setShowAnswer(false);
    resetQuizExpl();
    setQuizIdx(i => i + 1);
  };

  const handleRestart = () => {
    setQuizIdx(0);
    setSelectedOpts(new Set());
    setShowAnswer(false);
    setResults([]);
    resetQuizExpl();
  };

  const handleExamSubmit = useCallback(async () => {
    if (!primaryQ || !examAnswer.trim()) return;
    const ev = await examEval(
      primaryQ.question,
      (primaryQ as unknown as Record<string, string>)['answer'] ?? '',
      examAnswer,
    );
    if (ev && ev.score >= 55) {
      onMark(MASTERY_PRACTICED);
    }
  }, [primaryQ, examAnswer, examEval, onMark]);

  const TABS: { id: Tab; label: string; color: string }[] = [
    { id: 'study', label: 'Изучение',              color: 'var(--teal)'   },
    { id: 'quiz',  label: `Квиз · ${conceptQuizzes.length}`, color: 'var(--orchid)' },
    { id: 'exam',  label: 'Экзамен',               color: 'var(--amber)'  },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line)', flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.18em', color: tier.color, textTransform: 'uppercase', marginBottom: 5 }}>
          {(TECH_LABELS[concept.category] ?? concept.category).toUpperCase()} · TIER {concept.tier} · {tier.label}
        </div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 16, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em', lineHeight: 1.25, marginBottom: 5 }}>
          {concept.label}
        </div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.5, marginBottom: 10 }}>
          {concept.description}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.12em', color: 'var(--ink-05)', textTransform: 'uppercase' }}>mastery</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: statusColor, letterSpacing: '0.1em' }}>{statusLabel}</span>
        </div>
        <div style={{ height: 3, background: 'var(--line)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 2, transition: 'width 0.3s ease',
            width: mastery >= MASTERY_PRACTICED ? '100%' : mastery >= MASTERY_STUDIED ? '50%' : '0%',
            background: mastery >= MASTERY_PRACTICED ? 'var(--teal)' : 'var(--amber)',
          }} />
        </div>
        {rewardFlash && (
          <div style={{
            marginTop: 8, padding: '5px 10px', borderRadius: 'var(--r-sm)',
            background: 'var(--bg-deepwell)', border: '1px solid var(--teal-dim)',
            display: 'flex', gap: 14, alignItems: 'center',
            fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.08em',
          }}>
            <span style={{ color: 'var(--teal)', opacity: 0.7, fontSize: 8 }}>ПОЛУЧЕНО</span>
            {rewardFlash.exp  > 0 && <span style={{ color: 'var(--teal)' }}>+{rewardFlash.exp} XP</span>}
            {rewardFlash.gold > 0 && <span style={{ color: 'var(--amber)' }}>+{rewardFlash.gold} gold</span>}
            {rewardFlash.crypto > 0 && <span style={{ color: 'var(--orchid)' }}>+{rewardFlash.crypto} crypto</span>}
          </div>
        )}
      </div>

      {/* Tab bar */}
      {unlocked && (
        <div style={{ display: 'flex', borderBottom: '1px solid var(--line)', flexShrink: 0 }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1, padding: '7px 0', background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase',
                color: tab === t.id ? t.color : 'var(--ink-05)',
                borderBottom: tab === t.id ? `2px solid ${t.color}` : '2px solid transparent',
                transition: '120ms',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {!unlocked ? (
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 160 }}>
            <div style={{ fontSize: 24, opacity: 0.4 }}>⊘</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', textAlign: 'center', lineHeight: 1.5, letterSpacing: '0.06em' }}>
              Изучи все необходимые<br />концепты чтобы разблокировать
            </div>
          </div>

        ) : tab === 'quiz' ? (

          /* ── Quiz tab ── */
          <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {conceptQuizzes.length === 0 ? (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', lineHeight: 1.6 }}>
                Квиз-вопросы для этого концепта не найдены.
              </div>
            ) : quizDone ? (
              /* Results screen */
              <>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.18em', color: 'var(--ink-05)', textTransform: 'uppercase' }}>РЕЗУЛЬТАТ КВИЗА</div>
                <div style={{
                  fontFamily: 'var(--font-sans)', fontSize: 36, fontWeight: 700, letterSpacing: '-0.02em',
                  color: quizScore === conceptQuizzes.length ? 'var(--teal)' : quizScore >= Math.ceil(conceptQuizzes.length * 0.7) ? 'var(--amber)' : 'var(--rust)',
                }}>
                  {quizScore}/{conceptQuizzes.length}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-03)', lineHeight: 1.55 }}>
                  {quizScore === conceptQuizzes.length
                    ? 'Все ответы верны.'
                    : quizScore >= Math.ceil(conceptQuizzes.length * 0.7)
                    ? 'Хороший результат — концепт в целом понятен.'
                    : 'Перечитай объяснение Оракула и попробуй снова.'}
                </div>
                {quizScore === conceptQuizzes.length && mastery < MASTERY_PRACTICED && (
                  <button className="btn btn-sm" onClick={() => onMark(MASTERY_PRACTICED)} style={{ borderColor: 'var(--teal)', color: 'var(--teal)' }}>
                    Отметить как освоено · +70
                  </button>
                )}
                {quizScore >= Math.ceil(conceptQuizzes.length * 0.7) && quizScore < conceptQuizzes.length && mastery < MASTERY_STUDIED && (
                  <button className="btn btn-sm" onClick={() => onMark(MASTERY_STUDIED)} style={{ borderColor: 'var(--amber)', color: 'var(--amber)' }}>
                    Отметить как изучено · +30
                  </button>
                )}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn btn-sm btn-ghost" onClick={handleRestart} style={{ flex: 1 }}>Повторить</button>
                  <button className="btn btn-sm btn-ghost" onClick={() => setTab('study')} style={{ flex: 1 }}>К объяснению</button>
                  <button className="btn btn-sm" onClick={() => setTab('exam')} style={{ flex: 1, borderColor: 'var(--amber)', color: 'var(--amber)' }}>
                    Сдать экзамен →
                  </button>
                </div>
                {onNext && (
                  <button className="btn btn-sm" onClick={onNext} style={{ borderColor: 'var(--teal)', color: 'var(--teal)', width: '100%' }}>
                    Следующий концепт →
                  </button>
                )}
              </>
            ) : currentQuiz ? (
              /* Active quiz question */
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase' }}>
                    ВОПРОС {quizIdx + 1} / {conceptQuizzes.length}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)' }}>
                    {results.filter(Boolean).length}/{results.length} верно
                  </div>
                </div>

                <div style={{ fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.65, fontWeight: 500 }}>
                  {currentQuiz.question}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {currentQuiz.options.map(opt => {
                    const sel  = selectedOpts.has(opt.id);
                    let bg     = sel ? 'var(--bg-00)' : 'var(--bg-deepwell)';
                    let border = sel ? 'var(--orchid)' : 'var(--line)';
                    let color  = sel ? 'var(--ink-00)' : 'var(--ink-02)';
                    if (showAnswer) {
                      if (opt.isCorrect)      { bg = 'var(--bg-00)'; border = 'var(--teal)';  color = 'var(--teal)'; }
                      else if (sel)            { bg = 'var(--bg-00)';  border = 'var(--rust)';  color = 'var(--rust)'; }
                      else                     { color = 'var(--ink-05)'; border = 'var(--bg-01)'; }
                    }
                    return (
                      <button
                        key={opt.id}
                        disabled={showAnswer}
                        onClick={() => handleOptionToggle(opt.id, currentQuiz.multiSelect)}
                        style={{
                          appearance: 'none', textAlign: 'left', cursor: showAnswer ? 'default' : 'pointer',
                          padding: '9px 12px', borderRadius: 'var(--r-sm)',
                          background: bg, border: `1px solid ${border}`, color,
                          fontSize: 12, lineHeight: 1.5, transition: '120ms ease',
                        }}
                      >
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, marginRight: 8, opacity: 0.5, textTransform: 'uppercase' }}>{opt.id}</span>
                        {opt.text}
                      </button>
                    );
                  })}
                </div>

                {showAnswer ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{
                      fontFamily: 'var(--font-mono)', fontSize: 9, padding: '7px 10px',
                      borderRadius: 'var(--r-sm)', letterSpacing: '0.06em',
                      background: 'var(--bg-00)',
                      color: results.at(-1) ? 'var(--teal)' : 'var(--rust)',
                      border: `1px solid ${results.at(-1) ? 'var(--teal-dim)' : 'var(--amber-faint)'}`,
                    }}>
                      {results.at(-1) ? '✓ Верно' : '✗ Неверно — правильные выделены зелёным'}
                    </div>

                    {!results.at(-1) && (
                      <>
                        {!quizExplanation && (
                          <button
                            className="btn btn-sm btn-ghost"
                            disabled={quizExplLoading}
                            onClick={() => {
                              const wrongText   = currentQuiz.options.filter(o => selectedOpts.has(o.id)).map(o => o.text).join(', ');
                              const correctText = currentQuiz.options.filter(o => o.isCorrect).map(o => o.text).join(', ');
                              explainQuiz(currentQuiz.question, wrongText, correctText);
                            }}
                            style={{ color: 'var(--orchid)', borderColor: 'var(--orchid)', opacity: quizExplLoading ? 0.6 : 1 }}
                          >
                            {quizExplLoading ? 'Оракул объясняет...' : 'Почему неверно? →'}
                          </button>
                        )}
                        {quizExplanation && (
                          <div style={{
                            padding: '8px 12px',
                            background: 'var(--bg-deepwell)',
                            border: '1px solid var(--orchid-dim, #6b3fa030)',
                            borderRadius: 'var(--r-sm)',
                            fontSize: 12,
                            color: 'var(--ink-02)',
                            lineHeight: 1.65,
                          }}>
                            {quizExplanation}
                          </div>
                        )}
                      </>
                    )}

                    <button
                      className="btn btn-sm"
                      onClick={handleNext}
                      style={{ borderColor: 'var(--orchid)', color: 'var(--orchid)' }}
                    >
                      {quizIdx < conceptQuizzes.length - 1 ? 'Следующий вопрос →' : 'Завершить квиз →'}
                    </button>
                  </div>
                ) : (
                  <button
                    className="btn btn-sm"
                    disabled={selectedOpts.size === 0}
                    onClick={handleCheck}
                    style={{ borderColor: 'var(--orchid)', color: 'var(--orchid)', opacity: selectedOpts.size === 0 ? 0.4 : 1 }}
                  >
                    Проверить
                  </button>
                )}
              </>
            ) : null}
          </div>

        ) : tab === 'exam' ? (

          /* ── Exam tab ── */
          <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.18em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 6 }}>ВОПРОС ЭКЗАМЕНА</div>
              {primaryQ ? (
                <div style={{ fontSize: 13, color: 'var(--ink-01)', lineHeight: 1.65, fontWeight: 500, padding: '10px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)' }}>
                  {primaryQ.question}
                </div>
              ) : (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)' }}>
                  Вопрос для этого концепта не найден.
                </div>
              )}
            </div>

            {primaryQ && !examResult && (
              <>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 4 }}>ВАШ ОТВЕТ</div>
                  <div style={{ fontSize: 10, color: 'var(--ink-04)', marginBottom: 8, lineHeight: 1.5 }}>
                    Отвечай как на реальном собеседовании — развёрнуто, технически точно.
                  </div>
                  <VoiceTextarea
                    value={examAnswer}
                    onChangeValue={setExamAnswer}
                    placeholder="Опиши механику, приведи примеры, объясни edge cases..."
                    rows={6}
                    style={{
                      width: '100%', boxSizing: 'border-box', resize: 'vertical', minHeight: 120,
                      background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                      borderRadius: 'var(--r-sm)', color: 'var(--ink-01)',
                      fontFamily: 'var(--font-sans)', fontSize: 13,
                      padding: '8px 10px', outline: 'none',
                    }}
                  />
                </div>
                <button
                  className="btn btn-sm"
                  onClick={handleExamSubmit}
                  disabled={examLoading || !examAnswer.trim()}
                  style={{ borderColor: 'var(--amber)', color: 'var(--amber)', opacity: (examLoading || !examAnswer.trim()) ? 0.5 : 1 }}
                >
                  {examLoading ? 'Оракул оценивает...' : 'Сдать экзамен →'}
                </button>
                {examError && (
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)' }}>{examError}</div>
                )}
              </>
            )}

            {examResult && (
              <>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.18em', color: 'var(--ink-05)', textTransform: 'uppercase' }}>РЕЗУЛЬТАТ ЭКЗАМЕНА</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <div style={{
                    fontFamily: 'var(--font-sans)', fontSize: 48, fontWeight: 700, letterSpacing: '-0.03em',
                    color: examResult.score >= 55 ? 'var(--teal)' : examResult.score >= 35 ? 'var(--amber)' : 'var(--rust)',
                    lineHeight: 1,
                  }}>
                    {examResult.score}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)', letterSpacing: '0.08em' }}>/100</div>
                </div>

                {examResult.score >= 55 && (
                  <div style={{
                    padding: '8px 12px', borderRadius: 'var(--r-sm)',
                    background: 'var(--bg-00)', border: '1px solid var(--teal-dim)',
                    fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--teal)', letterSpacing: '0.08em',
                  }}>
                    ✓ Interview-Ready — ответ засчитан
                  </div>
                )}

                {examResult.feedback && (
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 6 }}>РАЗБОР ОТВЕТА</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-02)', lineHeight: 1.65, padding: '10px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)' }}>
                      {examResult.feedback}
                    </div>
                  </div>
                )}

                {examResult.mentorExplanation && (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 8 }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase' }}>ОБЪЯСНЕНИЕ ОРАКУЛА</div>

                      {/* TTS player controls */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                        <button
                          onClick={() => tts.isActive ? tts.togglePause() : void tts.speakText(examResult.mentorExplanation ?? '')}
                          disabled={tts.isLoading}
                          title={tts.isPaused ? 'Продолжить' : tts.isPlaying ? 'Пауза' : 'Озвучить'}
                          style={{
                            appearance: 'none', background: 'none', cursor: tts.isLoading ? 'wait' : 'pointer',
                            border: `1px solid ${tts.isActive ? 'var(--amber-dim)' : 'var(--line)'}`,
                            borderRadius: 'var(--r-sm)', padding: '3px 7px',
                            fontFamily: 'var(--font-mono)', fontSize: 9,
                            color: tts.isActive ? 'var(--amber)' : tts.isLoading ? 'var(--ink-05)' : 'var(--ink-04)',
                            opacity: tts.isLoading ? 0.5 : 1, transition: '120ms',
                          }}
                        >
                          {tts.isLoading ? '◌' : tts.isPaused ? '▶' : tts.isPlaying ? '⏸' : '▶'}
                        </button>

                        {tts.isActive && (
                          <button
                            onClick={tts.stop}
                            title="Остановить"
                            style={{
                              appearance: 'none', background: 'none', cursor: 'pointer',
                              border: '1px solid var(--line)', borderRadius: 'var(--r-sm)',
                              padding: '3px 7px', fontFamily: 'var(--font-mono)', fontSize: 9,
                              color: 'var(--ink-04)', transition: '120ms',
                            }}
                          >
                            ⏹
                          </button>
                        )}

                        {([1, 1.5, 2] as const).map(r => (
                          <button
                            key={r}
                            onClick={() => tts.setRate(r)}
                            title={`Скорость ${r}×`}
                            style={{
                              appearance: 'none', background: tts.rate === r ? 'var(--bg-00)' : 'none',
                              cursor: 'pointer',
                              border: `1px solid ${tts.rate === r ? 'var(--teal-dim)' : 'var(--line)'}`,
                              borderRadius: 'var(--r-sm)', padding: '3px 6px',
                              fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.04em',
                              color: tts.rate === r ? 'var(--teal)' : 'var(--ink-05)', transition: '120ms',
                            }}
                          >
                            {r}×
                          </button>
                        ))}
                      </div>
                    </div>

                    {tts.error && (
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--rust)', marginBottom: 6 }}>
                        {tts.error}
                      </div>
                    )}
                    <div className="markdown-body" style={{ fontSize: 12.5, lineHeight: 1.75, color: 'var(--ink-01)' }}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{examResult.mentorExplanation}</ReactMarkdown>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={() => { resetExam(); setExamAnswer(''); setExamAttempt(a => a + 1); }}
                    style={{ flex: 1 }}
                  >
                    Попробовать снова
                  </button>
                  {onNext && (
                    <button className="btn btn-sm" onClick={onNext} style={{ flex: 1, borderColor: 'var(--teal)', color: 'var(--teal)' }}>
                      Следующий →
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

        ) : (

          /* ── Study tab ── */
          <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 18 }}>

            {concept.requires.length > 0 && (
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 6 }}>PREREQUISITES</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {concept.requires.map(reqId => {
                    const req  = CONCEPT_TREE.find(c => c.id === reqId);
                    const done = (allMastery[reqId] ?? 0) >= MASTERY_STUDIED;
                    return (
                      <div key={reqId} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 9, color: done ? 'var(--teal)' : 'var(--rust)', flexShrink: 0 }}>{done ? '✓' : '○'}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: done ? 'var(--ink-02)' : 'var(--ink-04)', letterSpacing: '0.04em' }}>{req?.label ?? reqId}</span>
                        {!done && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--rust)' }}>· не изучен</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {primaryQ && (
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 6 }}>ВОПРОС ДЛЯ ПРАКТИКИ</div>
                <div style={{ fontSize: 12, color: 'var(--ink-02)', lineHeight: 1.55, padding: '10px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', fontStyle: 'italic' }}>
                  {primaryQ.question}
                </div>
              </div>
            )}

            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 4 }}>ЧТО ВЫ УЖЕ ЗНАЕТЕ?</div>
              <div style={{ fontSize: 10, color: 'var(--ink-04)', marginBottom: 8, lineHeight: 1.5 }}>
                Напиши своё понимание темы — Оракул адаптирует объяснение под твой уровень. Можно оставить пустым.
              </div>
              <VoiceTextarea
                value={userInput}
                onChangeValue={setUserInput}
                placeholder="Я знаю что... / Не уверен в... / Совсем не понимаю..."
                rows={3}
                style={{
                  width: '100%', boxSizing: 'border-box', resize: 'vertical', minHeight: 72,
                  background: 'var(--bg-deepwell)', border: '1px solid var(--line)',
                  borderRadius: 'var(--r-sm)', color: 'var(--ink-01)',
                  fontFamily: 'var(--font-sans)', fontSize: 12,
                  padding: '8px 10px', outline: 'none',
                }}
              />
              <button
                onClick={() => generate(concept, primaryQ, userInput)}
                disabled={loading}
                className="btn btn-sm"
                style={{ width: '100%', marginTop: 8, borderColor: tier.color, color: tier.color, opacity: loading ? 0.6 : 1 }}
              >
                {loading ? 'Оракул думает...' : storedExplanation ? 'Обновить объяснение' : 'Получить объяснение от Оракула'}
              </button>
              {error && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', marginTop: 6 }}>{error}</div>}
            </div>

            {storedExplanation && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 8 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase' }}>ОБЪЯСНЕНИЕ ОРАКУЛА</div>

                  {/* TTS player controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                    {/* Play / Pause */}
                    <button
                      onClick={() => tts.isActive ? tts.togglePause() : void tts.speakText(storedExplanation)}
                      disabled={tts.isLoading}
                      title={tts.isPaused ? 'Продолжить' : tts.isPlaying ? 'Пауза' : 'Озвучить'}
                      style={{
                        appearance: 'none', background: 'none', cursor: tts.isLoading ? 'wait' : 'pointer',
                        border: `1px solid ${tts.isActive ? 'var(--amber-dim)' : 'var(--line)'}`,
                        borderRadius: 'var(--r-sm)', padding: '3px 7px',
                        fontFamily: 'var(--font-mono)', fontSize: 9,
                        color: tts.isActive ? 'var(--amber)' : tts.isLoading ? 'var(--ink-05)' : 'var(--ink-04)',
                        opacity: tts.isLoading ? 0.5 : 1, transition: '120ms',
                      }}
                    >
                      {tts.isLoading ? '◌' : tts.isPaused ? '▶' : tts.isPlaying ? '⏸' : '▶'}
                    </button>

                    {/* Stop */}
                    {tts.isActive && (
                      <button
                        onClick={tts.stop}
                        title="Остановить"
                        style={{
                          appearance: 'none', background: 'none', cursor: 'pointer',
                          border: '1px solid var(--line)', borderRadius: 'var(--r-sm)',
                          padding: '3px 7px', fontFamily: 'var(--font-mono)', fontSize: 9,
                          color: 'var(--ink-04)', transition: '120ms',
                        }}
                      >
                        ⏹
                      </button>
                    )}

                    {/* Speed */}
                    {([1, 1.5, 2] as const).map(r => (
                      <button
                        key={r}
                        onClick={() => tts.setRate(r)}
                        title={`Скорость ${r}×`}
                        style={{
                          appearance: 'none', background: tts.rate === r ? 'var(--bg-00)' : 'none',
                          cursor: 'pointer',
                          border: `1px solid ${tts.rate === r ? 'var(--teal-dim)' : 'var(--line)'}`,
                          borderRadius: 'var(--r-sm)', padding: '3px 6px',
                          fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.04em',
                          color: tts.rate === r ? 'var(--teal)' : 'var(--ink-05)', transition: '120ms',
                        }}
                      >
                        {r}×
                      </button>
                    ))}
                  </div>
                </div>

                {tts.error && (
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--rust)', marginBottom: 6 }}>
                    {tts.error}
                  </div>
                )}
                <div className="markdown-body" style={{ fontSize: 12.5, lineHeight: 1.75, color: 'var(--ink-01)' }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{storedExplanation}</ReactMarkdown>
                </div>

                {/* Alt-angle buttons */}
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    onClick={() => generateAngle('scenario', concept, primaryQ, storedExplanation)}
                    disabled={scenarioLoading}
                    className="btn btn-sm btn-ghost"
                    style={{
                      flex: 1,
                      color: scenarioLoading ? 'var(--ink-05)' : 'var(--orchid)',
                      borderColor: scenarioLoading ? 'var(--line)' : 'var(--orchid)',
                      opacity: scenarioLoading ? 0.6 : 1,
                    }}
                  >
                    {scenarioLoading ? 'Оракул думает...' : scenarioText ? 'Обновить сценарий' : 'Сценарий →'}
                  </button>
                  <button
                    onClick={() => generateAngle('contrast', concept, primaryQ, storedExplanation)}
                    disabled={contrastLoading}
                    className="btn btn-sm btn-ghost"
                    style={{
                      flex: 1,
                      color: contrastLoading ? 'var(--ink-05)' : 'var(--amber)',
                      borderColor: contrastLoading ? 'var(--line)' : 'var(--amber)',
                      opacity: contrastLoading ? 0.6 : 1,
                    }}
                  >
                    {contrastLoading ? 'Оракул думает...' : contrastText ? 'Обновить контраст' : 'Контраст →'}
                  </button>
                </div>
                {scenarioError && (
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', marginTop: 4 }}>{scenarioError}</div>
                )}
                {contrastError && (
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', marginTop: 4 }}>{contrastError}</div>
                )}
              </div>
            )}

            {/* Scenario explanation block */}
            {scenarioText && (
              <div>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em',
                  color: 'var(--orchid)', textTransform: 'uppercase', marginBottom: 10,
                }}>
                  СЦЕНАРИЙ · ДРУГОЙ РАКУРС
                </div>
                <div className="markdown-body" style={{ fontSize: 12.5, lineHeight: 1.75, color: 'var(--ink-01)' }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{scenarioText}</ReactMarkdown>
                </div>
              </div>
            )}

            {/* Contrast explanation block */}
            {contrastText && (
              <div>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em',
                  color: 'var(--amber)', textTransform: 'uppercase', marginBottom: 10,
                }}>
                  КОНТРАСТ · ДРУГОЙ РАКУРС
                </div>
                <div className="markdown-body" style={{ fontSize: 12.5, lineHeight: 1.75, color: 'var(--ink-01)' }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{contrastText}</ReactMarkdown>
                </div>
              </div>
            )}

          </div>
        )}
      </div>

      {/* Actions — only in study tab */}
      {unlocked && tab === 'study' && (
        <div style={{ padding: '10px 20px', borderTop: '1px solid var(--line)', flexShrink: 0, display: 'flex', gap: 8, alignItems: 'center' }}>
          {mastery >= MASTERY_PRACTICED ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--teal)', letterSpacing: '0.1em' }}>
              ✓ MASTERED
            </div>
          ) : storedExplanation ? (
            <>
              {mastery < MASTERY_STUDIED && (
                <button className="btn btn-sm" onClick={() => onMark(MASTERY_STUDIED)} style={{ flex: 1, borderColor: 'var(--amber)', color: 'var(--amber)' }}>
                  Изучил(а) · +30
                </button>
              )}
              {mastery >= MASTERY_STUDIED && (
                <button className="btn btn-sm" onClick={() => onMark(MASTERY_PRACTICED)} style={{ flex: 1, borderColor: 'var(--teal)', color: 'var(--teal)' }}>
                  Освоил(а) · +70
                </button>
              )}
            </>
          ) : (
            <div style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.08em' }}>
              Получи объяснение от Оракула чтобы отметить прогресс
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Quick Review queue builder (module-level to avoid render purity checks) ───

function buildQuickReviewQueue(
  concepts: ConceptNode[],
  mastery: Record<string, number>,
): QuizQuestion[] {
  const mastered = concepts.filter(c => (mastery[c.id] ?? 0) >= MASTERY_PRACTICED);
  const picks: QuizQuestion[] = [];
  for (const c of mastered) {
    const qs = allQuizzes.filter(q => c.questionIds.some(id => q.id.startsWith(`${id}_quiz_`)));
    if (qs.length > 0) picks.push(qs[Math.floor(Math.random() * qs.length)]);
  }
  return picks.sort(() => Math.random() - 0.5);
}

// ── Main page ─────────────────────────────────────────────────────────────────

export const LabPage = () => {
  const [selectedId, setSelectedId]     = useState<string | null>(null);
  const [selectedTech, setSelectedTech] = useState<string>(AVAILABLE_TECHS[0] ?? 'react');

  const handleTechChange = (tech: string) => {
    setSelectedTech(tech);
    setSelectedId(null);
  };

  const conceptMastery        = useGameStore(s => s.conceptMastery as Record<string, number>);
  const conceptExplanations   = useGameStore(s => s.conceptExplanations as Record<string, string>);
  const setConceptMastery       = useGameStore(s => s.actions.setConceptMastery);
  const setCurrentView          = useGameStore(s => s.actions.setCurrentView);
  const addExp                  = useGameStore(s => s.actions.addExp);
  const addGold                 = useGameStore(s => s.actions.addGold);
  const addCrypto               = useGameStore(s => s.actions.addCrypto);
  const addArchiveEntry         = useGameStore(s => s.actions.addArchiveEntry);
  const incrementDailyConcepts  = useGameStore(s => s.actions.incrementDailyConcepts);
  const dailyConceptsStudied    = useGameStore(s => s.dailyConceptsStudied as number);
  const dailyConceptsDate       = useGameStore(s => s.dailyConceptsDate as string);

  const [rewardFlash, setRewardFlash] = useState<RewardFlash | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Quick Review state
  const [qrActive, setQrActive]       = useState(false);
  const [qrQueue, setQrQueue]         = useState<QuizQuestion[]>([]);
  const [qrIdx, setQrIdx]             = useState(0);
  const [qrCorrect, setQrCorrect]     = useState(0);
  const [qrSelected, setQrSelected]   = useState<Set<string>>(new Set());
  const [qrShowAnswer, setQrShowAnswer] = useState(false);

  const handleMark = useCallback((conceptId: string, tier: number, currentMastery: number, newScore: number) => {
    setConceptMastery(conceptId, newScore);
    if (newScore <= currentMastery) return;
    incrementDailyConcepts();

    let exp = 0, gold = 0, crypto = 0;
    if (newScore >= MASTERY_PRACTICED && currentMastery < MASTERY_PRACTICED) {
      exp = tier * 50; gold = tier * 100; crypto = tier * 5;

      const concept = CONCEPT_TREE.find(c => c.id === conceptId);
      if (concept) {
        const practiceQ = allQuestions.find(q => String(q.id) === concept.questionIds[0]);
        const sm2 = calcSM2(75);
        addArchiveEntry({
          id: `concept_${conceptId}_${Date.now()}`,
          date: new Date().toISOString(),
          type: 'concept',
          title: concept.label,
          category: concept.category,
          score: 75,
          details: {
            question: practiceQ?.question ?? concept.description,
            answer: (practiceQ as unknown as Record<string, string>)?.['answer'] ?? '',
          },
          nextReviewDate: sm2.nextReviewDate,
          reviewInterval: sm2.interval,
          reviewEaseFactor: sm2.easeFactor,
          reviewStreak: sm2.reviewStreak,
        });
      }
    } else if (newScore >= MASTERY_STUDIED && currentMastery < MASTERY_STUDIED) {
      exp = tier * 25; gold = tier * 50;
    }

    if (exp > 0) addExp(exp);
    if (gold > 0) addGold(gold);
    if (crypto > 0) addCrypto(crypto);

    if (exp > 0 || gold > 0 || crypto > 0) {
      if (flashTimer.current) clearTimeout(flashTimer.current);
      setRewardFlash({ exp, gold, crypto });
      flashTimer.current = setTimeout(() => setRewardFlash(null), 2500);
    }
  }, [setConceptMastery, addExp, addGold, addCrypto, addArchiveEntry, incrementDailyConcepts]);

  const DAILY_GOAL = 3;
  const todayStr   = new Date().toISOString().split('T')[0];
  const todayCount = dailyConceptsDate === todayStr ? dailyConceptsStudied : 0;

  const concepts = getConceptsByCategory(selectedTech);
  const selected = selectedId ? concepts.find(c => c.id === selectedId) : null;

  const tiers = ([1, 2, 3, 4] as const);

  const totalStudied  = concepts.filter(c => (conceptMastery[c.id] ?? 0) >= MASTERY_STUDIED).length;
  const totalMastered = concepts.filter(c => (conceptMastery[c.id] ?? 0) >= MASTERY_PRACTICED).length;

  const getNextConceptId = (currentId: string): string | null => {
    const sorted = [...concepts].sort((a, b) => a.tier - b.tier);
    const idx = sorted.findIndex(c => c.id === currentId);
    for (let i = idx + 1; i < sorted.length; i++) {
      if (isConceptUnlocked(sorted[i], conceptMastery)) return sorted[i].id;
    }
    return null;
  };

  const nextConceptId = selected ? getNextConceptId(selected.id) : null;

  const startQuickReview = () => {
    setQrQueue(buildQuickReviewQueue(concepts, conceptMastery));
    setQrIdx(0); setQrCorrect(0);
    setQrSelected(new Set()); setQrShowAnswer(false);
    setQrActive(true);
  };

  const qrCurrent = qrQueue[qrIdx];
  const qrDone    = qrQueue.length > 0 && qrIdx >= qrQueue.length;

  const qrCheck = () => {
    if (!qrCurrent || qrSelected.size === 0) return;
    const correctIds = new Set(qrCurrent.options.filter(o => o.isCorrect).map(o => o.id));
    const isOk = qrSelected.size === correctIds.size && [...qrSelected].every(id => correctIds.has(id));
    if (isOk) setQrCorrect(n => n + 1);
    setQrShowAnswer(true);
  };

  const qrNext = () => {
    setQrSelected(new Set());
    setQrShowAnswer(false);
    setQrIdx(i => i + 1);
  };

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: 'var(--bg-deepwell)' }}>

      {/* Quick Review Overlay */}
      {qrActive && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'var(--bg-deepwell)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* QR Header */}
          <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--line)', background: 'var(--bg-01)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--orchid)', fontWeight: 700, marginBottom: 2 }}>QUICK REVIEW</div>
              {!qrDone && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)' }}>{qrIdx + 1} / {qrQueue.length} · {qrCorrect} верно</div>}
            </div>
            <button className="btn btn-sm btn-ghost" onClick={() => setQrActive(false)}>✕ Закрыть</button>
          </div>

          {/* QR Progress */}
          {!qrDone && (
            <div style={{ height: 2, background: 'var(--line)', flexShrink: 0 }}>
              <div style={{ height: '100%', background: 'var(--orchid)', width: `${(qrIdx / qrQueue.length) * 100}%`, transition: '300ms ease' }} />
            </div>
          )}

          {/* QR Content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 680, width: '100%', margin: '0 auto' }}>
            {qrDone ? (
              <>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ink-05)' }}>РЕЗУЛЬТАТ</div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 48, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1, color: qrCorrect === qrQueue.length ? 'var(--teal)' : qrCorrect >= Math.ceil(qrQueue.length * 0.7) ? 'var(--amber)' : 'var(--rust)' }}>
                  {qrCorrect}/{qrQueue.length}
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-03)', lineHeight: 1.55 }}>
                  {qrCorrect === qrQueue.length ? 'Всё верно — освоенные концепты в порядке.' : qrCorrect >= Math.ceil(qrQueue.length * 0.7) ? 'Хороший результат. Повторяй регулярно.' : 'Стоит вернуться к слабым концептам.'}
                </div>
                <button className="btn btn-sm" onClick={() => setQrActive(false)} style={{ borderColor: 'var(--orchid)', color: 'var(--orchid)', marginTop: 8 }}>
                  Закрыть ✓
                </button>
              </>
            ) : qrCurrent ? (
              <>
                <div style={{ fontSize: 14, color: 'var(--ink-01)', lineHeight: 1.65, fontWeight: 500, padding: '12px 14px', background: 'var(--bg-02)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)' }}>
                  {qrCurrent.question}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {qrCurrent.options.map(opt => {
                    const sel = qrSelected.has(opt.id);
                    let bg = sel ? 'var(--bg-00)' : 'var(--bg-deepwell)';
                    let border = sel ? 'var(--orchid)' : 'var(--line)';
                    let color = sel ? 'var(--ink-00)' : 'var(--ink-02)';
                    if (qrShowAnswer) {
                      if (opt.isCorrect)   { bg = 'var(--bg-00)'; border = 'var(--teal)';  color = 'var(--teal)'; }
                      else if (sel)        { bg = 'var(--bg-00)'; border = 'var(--rust)';  color = 'var(--rust)'; }
                      else                 { color = 'var(--ink-05)'; border = 'var(--bg-01)'; }
                    }
                    return (
                      <button
                        key={opt.id}
                        disabled={qrShowAnswer}
                        onClick={() => {
                          if (qrShowAnswer) return;
                          setQrSelected(prev => {
                            const next = qrCurrent.multiSelect ? new Set(prev) : new Set<string>();
                            if (prev.has(opt.id) && qrCurrent.multiSelect) next.delete(opt.id); else next.add(opt.id);
                            return next;
                          });
                        }}
                        style={{ appearance: 'none', textAlign: 'left', cursor: qrShowAnswer ? 'default' : 'pointer', padding: '10px 13px', borderRadius: 'var(--r-sm)', background: bg, border: `1px solid ${border}`, color, fontSize: 13, lineHeight: 1.5, transition: '120ms ease' }}
                      >
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, marginRight: 8, opacity: 0.5 }}>{opt.id}</span>
                        {opt.text}
                      </button>
                    );
                  })}
                </div>
                {qrShowAnswer ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, padding: '7px 10px', borderRadius: 'var(--r-sm)', color: qrCurrent.options.filter(o => qrSelected.has(o.id)).every(o => o.isCorrect) && qrSelected.size === qrCurrent.options.filter(o => o.isCorrect).length ? 'var(--teal)' : 'var(--rust)', border: `1px solid var(--line)` }}>
                      {qrCurrent.options.filter(o => qrSelected.has(o.id)).every(o => o.isCorrect) && qrSelected.size === qrCurrent.options.filter(o => o.isCorrect).length ? '✓ Верно' : '✗ Неверно'}
                    </div>
                    <button className="btn btn-sm" onClick={qrNext} style={{ borderColor: 'var(--orchid)', color: 'var(--orchid)' }}>
                      {qrIdx < qrQueue.length - 1 ? 'Следующий →' : 'Завершить →'}
                    </button>
                  </div>
                ) : (
                  <button className="btn btn-sm" disabled={qrSelected.size === 0} onClick={qrCheck} style={{ borderColor: 'var(--orchid)', color: 'var(--orchid)', opacity: qrSelected.size === 0 ? 0.4 : 1 }}>
                    Проверить
                  </button>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{
        padding: '16px 22px',
        borderBottom: '1px solid var(--bg-00)',
        background: 'linear-gradient(180deg, var(--bg-02), var(--bg-deepwell))',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 5, fontWeight: 700 }}>
              SIM LAB · CONCEPT TREE
            </div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 700, color: 'var(--ink-00)', letterSpacing: '-0.015em', marginBottom: 3 }}>
              Дерево концептов · {TECH_LABELS[selectedTech] ?? selectedTech}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Изучи основы — разблокируй зависимости
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, flexShrink: 0 }}>
            {[
              { k: 'Сегодня',   v: `${Math.min(todayCount, DAILY_GOAL)}/${DAILY_GOAL}`, color: todayCount >= DAILY_GOAL ? 'var(--teal)' : 'var(--orchid)' },
              { k: 'Изучено',   v: `${totalStudied}/${concepts.length}`,  color: 'var(--amber)' },
              { k: 'Освоено',   v: `${totalMastered}/${concepts.length}`, color: 'var(--teal)'  },
            ].map(stat => (
              <div key={stat.k} style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--ink-05)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 2 }}>{stat.k}</div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 700, color: stat.color, letterSpacing: '-0.02em' }}>{stat.v}</div>
              </div>
            ))}
            {totalMastered > 0 && (
              <button
                className="btn btn-sm"
                onClick={startQuickReview}
                style={{ alignSelf: 'flex-start', marginTop: 2, borderColor: 'var(--orchid)', color: 'var(--orchid)' }}
              >
                Quick Review ↻
              </button>
            )}
            <button
              className="btn btn-sm btn-ghost"
              onClick={() => setCurrentView('studio')}
              style={{ alignSelf: 'flex-start', marginTop: 2 }}
            >
              ← Studio
            </button>
          </div>
        </div>
        {AVAILABLE_TECHS.length > 1 && (
          <div style={{ display: 'flex', gap: 4, marginTop: 12, flexWrap: 'wrap' }}>
            {AVAILABLE_TECHS.map(tech => (
              <button
                key={tech}
                onClick={() => handleTechChange(tech)}
                style={{
                  appearance: 'none', border: 'none', cursor: 'pointer',
                  padding: '4px 10px', borderRadius: 'var(--r-sm)',
                  fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase',
                  background: selectedTech === tech ? 'var(--teal)' : 'var(--bg-deepwell)',
                  color: selectedTech === tech ? 'var(--bg-deepwell)' : 'var(--ink-04)',
                  transition: '120ms',
                }}
              >
                {TECH_LABELS[tech] ?? tech}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Body: tree + detail panel */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Concept tree — fixed narrow column */}
        <div style={{ width: 300, flexShrink: 0, overflowY: 'auto', padding: '18px 14px', borderRight: '1px solid var(--line)' }}>
          {tiers.map(tier => {
            const meta         = TIER_META[tier];
            const tierConcepts = concepts.filter(c => c.tier === tier);
            const studiedCount = tierConcepts.filter(c => (conceptMastery[c.id] ?? 0) >= MASTERY_STUDIED).length;

            return (
              <div key={tier} style={{ marginBottom: 28 }}>
                {/* Tier header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: meta.color, fontWeight: 700, whiteSpace: 'nowrap' }}>
                    TIER {tier} · {meta.label}
                  </div>
                  <div style={{ flex: 1, height: 1, background: `${meta.color}25` }} />
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>
                    {studiedCount}/{tierConcepts.length} изучено
                  </div>
                </div>

                {/* Cards grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 5 }}>
                  {tierConcepts.map(concept => (
                    <ConceptCard
                      key={concept.id}
                      concept={concept}
                      mastery={conceptMastery[concept.id] ?? 0}
                      unlocked={isConceptUnlocked(concept, conceptMastery)}
                      selected={selectedId === concept.id}
                      onClick={() => setSelectedId(selectedId === concept.id ? null : concept.id)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail panel — takes remaining width */}
        <div style={{
          flex: 1,
          minWidth: 0,
          background: 'var(--bg-01)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {selected ? (
            <ConceptDetail
              key={selected.id}
              concept={selected}
              mastery={conceptMastery[selected.id] ?? 0}
              unlocked={isConceptUnlocked(selected, conceptMastery)}
              allMastery={conceptMastery}
              storedExplanation={conceptExplanations[selected.id]}
              onMark={score => handleMark(selected.id, selected.tier, conceptMastery[selected.id] ?? 0, score)}
              onNext={nextConceptId ? () => setSelectedId(nextConceptId) : undefined}
              rewardFlash={rewardFlash}
            />
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ink-05)' }}>
                SELECT A CONCEPT
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-04)', textAlign: 'center', lineHeight: 1.55, maxWidth: 220 }}>
                Нажми на концепт в дереве чтобы увидеть объяснение и начать изучение
              </div>
              <div style={{ marginTop: 8, padding: '8px 14px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.08em', lineHeight: 1.6 }}>
                  ○ доступен · ◉ изучен · ✓ освоен<br />
                  ⊘ заблокирован — нужны пред.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
