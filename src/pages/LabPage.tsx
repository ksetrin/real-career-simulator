import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useGameStore } from '../shared/store/useGameStore';
import { useSessionStore } from '../shared/store/useSessionStore';
import {
  CONCEPT_TREE,
  MASTERY_STUDIED,
  MASTERY_PRACTICED,
  isConceptUnlocked,
  getConceptsByCategory,
  type ConceptNode,
} from '../data/conceptTree';
import allQuestions from '../data/questions/index';
import allQuizzes from '../data/quiz';
import type { Question, QuizQuestion, ArchiveEntry } from '../shared/types';
import { SCORE_ACCEPTABLE_THRESHOLD } from '../shared/constants/economy';
import { useLabExplanation } from '../features/lab-explanation/model/useLabExplanation';
import { useLabExam } from '../features/lab-explanation/model/useLabExam';
import { useQuizExplanation } from '../features/lab-explanation/model/useQuizExplanation';
import { useLabTts } from '../features/lab-explanation/model/useLabTts';
import { useLabAltExplanation } from '../features/lab-explanation/model/useLabAltExplanation';
import { useLabFollowUp } from '../features/lab-explanation/model/useLabFollowUp';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';
import { QuizCard, checkQuizCorrectness } from '../entities/quiz';

function getYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

const TIER_META = {
  1: { label: 'Основы',   color: 'var(--teal)',   dim: 'var(--teal-dim)'   },
  2: { label: 'Ядро',         color: 'var(--amber)',  dim: 'var(--amber-dim)'  },
  3: { label: 'Средний', color: 'var(--orchid)', dim: 'var(--orchid-dim)' },
  4: { label: 'Продвинутый', color: 'var(--hazard)', dim: 'var(--amber-dim)' },
} as const;

const TECH_LABELS: Record<string, string> = {
  react:         'React',
  javascript:    'JavaScript',
  typescript:    'TypeScript',
  css:           'CSS',
  node:          'Node.js',
  databases:     'Базы данных',
  algorithms:    'Алгоритмы',
  devops:        'DevOps',
  testing:       'Тестирование',
  architecture:  'Архитектура',
  next:          'Next.js',
  web_basics:    'Основы веба',
  react_native:  'React Native',
  performance:   'Производительность',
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
  const status = mastery >= MASTERY_PRACTICED ? 'mastered' : mastery >= MASTERY_STUDIED ? 'studied' : 'none';
  const statusIcon = !unlocked ? '⊘' : status === 'mastered' ? '✓' : status === 'studied' ? '◉' : '○';
  const cls = ['concept-node', selected ? 'active' : '', !unlocked ? 'locked' : '', status !== 'none' && !selected ? 'done' : ''].filter(Boolean).join(' ');
  return (
    <button disabled={!unlocked} onClick={onClick} className={cls}>
      <span className="node-check">{statusIcon}</span>
      <span className="node-name">{concept.label}</span>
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
  tab: Tab;
  setTab: (t: Tab) => void;
  /** True when the player has already passed this concept on the Arena */
  proven: boolean;
  /** Launch this concept's question on the Arena to prove it */
  onProve: () => void;
}

const ConceptDetail = ({ concept, mastery, unlocked, allMastery, storedExplanation, onMark, onNext, tab, setTab, proven, onProve }: DetailProps) => {
  // Store values for persistence
  const userInput = useGameStore(s => s.conceptSelfAssessments[concept.id] ?? '');
  const setConceptSelfAssessment = useGameStore(s => s.actions.setConceptSelfAssessment);
  const addConceptSelfAssessmentHistoryEntry = useGameStore(s => s.actions.addConceptSelfAssessmentHistoryEntry);
  const selfHistoryRaw = useGameStore(s => (s.conceptSelfAssessmentHistory as Record<string, Array<{date: string; text: string}>> | undefined)?.[concept.id]);
  const selfHistory = selfHistoryRaw ?? [];

  const quizState = useGameStore(s => s.conceptQuizStates[concept.id]);
  const setConceptQuizState = useGameStore(s => s.actions.setConceptQuizState);
  const addArchiveEntry = useGameStore(s => s.actions.addArchiveEntry);

  const examResult = useGameStore(s => s.conceptExamResults[concept.id]);

  const [examAnswer, setExamAnswer]     = useState('');
  const [examAttempt, setExamAttempt]   = useState(0);

  const tier = TIER_META[concept.tier];
  const { generate, loading, error }                          = useLabExplanation();
  const { evaluate: examEval, loading: examLoading,
          error: examError, reset: resetExam } = useLabExam();
  const { explain: explainQuiz, explanation: quizExplanation,
          loading: quizExplLoading, reset: resetQuizExpl }         = useQuizExplanation();
  const tts                                                        = useLabTts();
  const { generateAngle, scenarioText, contrastText, scenarioLoading, contrastLoading, scenarioError, contrastError } = useLabAltExplanation();
  const { input: followUpInput, setInput: setFollowUpInput, answer: followUpAnswer, loading: followUpLoading, error: followUpError, ask: askFollowUp, reset: resetFollowUp } = useLabFollowUp();

  useEffect(() => {
    resetFollowUp();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [concept.id]);

  const handleFollowUp = useCallback(async () => {
    if (!followUpInput.trim() || !storedExplanation) return;
    await askFollowUp(concept.id, concept.label, storedExplanation, followUpInput.trim(), userInput);
  }, [followUpInput, storedExplanation, askFollowUp, concept.id, concept.label, userInput]);

  const examQId = concept.questionIds[examAttempt % concept.questionIds.length];
  const primaryQ: Question | undefined = allQuestions.find(q => String(q.id) === examQId);

  // Retrieve/initialize shuffled quiz questions list stable to store
  const rawQuizzes = useMemo(() => {
    return allQuizzes.filter(q =>
      concept.questionIds.some(qId => q.id.startsWith(`${qId}_quiz_`))
    );
  }, [concept]);

  const conceptQuizzes = useMemo(() => {
    if (!quizState || !quizState.questionIds || quizState.questionIds.length === 0) {
      // Create a stable randomized order
      // eslint-disable-next-line react-hooks/purity
      const shuffled = [...rawQuizzes].sort(() => Math.random() - 0.5);
      return shuffled;
    }
    return quizState.questionIds
      .map(id => rawQuizzes.find(q => q.id === id))
      .filter(Boolean) as QuizQuestion[];
  }, [rawQuizzes, quizState]);

  const quizIdx = quizState?.quizIdx ?? 0;
  const results = quizState?.results ?? [];
  const showAnswer = quizState?.showAnswer ?? false;
  const selectedOptsList = useMemo(() => quizState?.selectedOpts ?? [], [quizState?.selectedOpts]);
  const selectedOpts = useMemo(() => new Set<string>(selectedOptsList), [selectedOptsList]);
  const answersHistory = quizState?.answersHistory ?? [];

  const currentQuiz = conceptQuizzes[quizIdx];
  const quizDone    = conceptQuizzes.length > 0 && quizIdx === conceptQuizzes.length;
  const quizScore   = results.filter(Boolean).length;


  const handleOptionToggle = (optId: string, multi: boolean) => {
    if (showAnswer) return;
    const nextOpts = [...selectedOptsList];
    if (multi) {
      const idx = nextOpts.indexOf(optId);
      if (idx !== -1) {
        nextOpts.splice(idx, 1);
      } else {
        nextOpts.push(optId);
      }
    } else {
      nextOpts.length = 0;
      nextOpts.push(optId);
    }
    setConceptQuizState(concept.id, {
      questionIds: conceptQuizzes.map(q => q.id),
      quizIdx,
      results,
      selectedOpts: nextOpts,
      showAnswer,
      answersHistory,
    });
  };

  const handleCheck = () => {
    if (selectedOpts.size === 0 || !currentQuiz) return;
    const isCorrect = checkQuizCorrectness(currentQuiz, selectedOptsList);
    setConceptQuizState(concept.id, {
      questionIds: conceptQuizzes.map(q => q.id),
      quizIdx,
      results: [...results, isCorrect],
      selectedOpts: selectedOptsList,
      showAnswer: true,
      answersHistory: [...answersHistory, selectedOptsList],
    });
  };

  const handleNext = () => {
    resetQuizExpl();
    const isLastQuestion = quizIdx === conceptQuizzes.length - 1;
    if (isLastQuestion && results.length === conceptQuizzes.length) {
      const score = Math.round(results.filter(Boolean).length / results.length * 100);
      const summary = conceptQuizzes.map((q, i) => {
        const sel = (answersHistory[i] ?? [])
          .map(id => q.options.find(o => o.id === id)?.text ?? id)
          .join(', ');
        const ok = results[i];
        return `${ok ? '✓' : '✕'} ${sel}${!ok ? ` → ${q.options.filter(o => o.isCorrect).map(o => o.text).join(', ')}` : ''}`;
      }).join('\n');
      addArchiveEntry({
        id: `cquiz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: new Date().toISOString(),
        type: 'training',
        title: `${concept.label} Quiz`,
        category: TECH_LABELS[concept.category] || concept.category,
        score,
        details: {
          question: concept.label,
          userAnswer: summary,
        },
      });
    }
    setConceptQuizState(concept.id, {
      questionIds: conceptQuizzes.map(q => q.id),
      quizIdx: quizIdx + 1,
      results,
      selectedOpts: [],
      showAnswer: false,
      answersHistory,
    });
  };

  const handleRestart = () => {
    resetQuizExpl();
    const shuffled = [...rawQuizzes].sort(() => Math.random() - 0.5);
    setConceptQuizState(concept.id, {
      questionIds: shuffled.map(q => q.id),
      quizIdx: 0,
      results: [],
      selectedOpts: [],
      showAnswer: false,
      answersHistory: [],
    });
  };

  const handleExamSubmit = useCallback(async () => {
    if (!primaryQ || !examAnswer.trim()) return;
    const ev = await examEval(
      concept.id,
      primaryQ.question,
      examAnswer,
    );
    if (ev && ev.score >= 55) {
      // Lab exam is open-book preparation → grants "studied", not "mastered".
      // True mastery is earned by proving the concept on the Arena.
      onMark(MASTERY_STUDIED);
    }
  }, [concept.id, primaryQ, examAnswer, examEval, onMark]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* Scrollable content */}
      <div className="detail-scroll">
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
                <div style={{ fontSize: 13, color: 'var(--ink-03)', lineHeight: 1.55 }}>
                  {quizScore === conceptQuizzes.length
                    ? 'Все ответы верны.'
                    : quizScore >= Math.ceil(conceptQuizzes.length * 0.7)
                    ? 'Хороший результат — концепт в целом понятен.'
                    : 'Перечитай объяснение Оракула и попробуй снова.'}
                </div>
                {/* Per-question breakdown */}
                {answersHistory.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.18em', color: 'var(--ink-05)', textTransform: 'uppercase' }}>РАЗБОР ОТВЕТОВ</div>
                    {conceptQuizzes.map((q, i) => {
                      const selected = answersHistory[i] ?? [];
                      const isOk = results[i];
                      return (
                        <div key={q.id} style={{
                          border: `1px solid ${isOk ? 'var(--teal-dim)' : 'var(--rust-dim)'}`,
                          borderRadius: 'var(--r-sm)',
                          padding: '10px 12px',
                          background: 'var(--bg-deepwell)',
                        }}>
                          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink-01)', marginBottom: 6, lineHeight: 1.45 }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: isOk ? 'var(--teal)' : 'var(--rust)', marginRight: 6 }}>{isOk ? '✓' : '✕'}</span>
                            {q.question}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            {q.options.map(opt => {
                              const wasSelected = selected.includes(opt.id);
                              if (!wasSelected && !opt.isCorrect) return null;
                              return (
                                <div key={opt.id} style={{
                                  fontFamily: 'var(--font-mono)', fontSize: 9, lineHeight: 1.4,
                                  color: opt.isCorrect ? 'var(--teal)' : 'var(--rust)',
                                }}>
                                  {wasSelected ? (opt.isCorrect ? '✓ ' : '✕ ') : '→ '}
                                  {opt.text}
                                  {!wasSelected && opt.isCorrect && (
                                    <span style={{ color: 'var(--ink-05)', marginLeft: 6 }}>(правильный)</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {quizScore >= Math.ceil(conceptQuizzes.length * 0.7) && mastery < MASTERY_STUDIED && (
                  <button className="btn btn-sm" onClick={() => onMark(MASTERY_STUDIED)} style={{ borderColor: 'var(--amber)', color: 'var(--amber)' }}>
                    Отметить как изучено · +30
                  </button>
                )}
                {quizScore === conceptQuizzes.length && mastery >= MASTERY_STUDIED && !proven && (
                  <button className="btn btn-sm" onClick={onProve} style={{ borderColor: 'var(--teal)', color: 'var(--teal)' }}>
                    Готов? Докажи на Арене →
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
              <QuizCard
                question={currentQuiz}
                selectedOptionIds={selectedOptsList}
                isVerified={showAnswer}
                isCorrect={results[quizIdx]}
                explanation={quizExplanation}
                isExplaining={quizExplLoading}
                onOptionToggle={(optId) => handleOptionToggle(optId, currentQuiz.multiSelect)}
                onVerify={handleCheck}
                onExplain={() => {
                  const wrongText   = currentQuiz.options.filter(o => selectedOpts.has(o.id)).map(o => o.text).join(', ');
                  const correctText = currentQuiz.options.filter(o => o.isCorrect).map(o => o.text).join(', ');
                  explainQuiz(currentQuiz.question, wrongText, correctText);
                }}
                onNext={handleNext}
                currentIndex={quizIdx + 1}
                totalQuestions={conceptQuizzes.length}
                categoryLabel={TECH_LABELS[concept.category] || concept.category}
                nextButtonText={quizIdx < conceptQuizzes.length - 1 ? 'Следующий вопрос →' : 'Завершить квиз →'}
              />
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

                {examResult.rubric && (
                  <div className="rail-card">
                    <div className="rt">
                      <span>RUBRIC · 4 DIMENSIONS</span>
                      <span className="grow" />
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 700, color: 'var(--teal)' }}>{examResult.score}</span>
                    </div>
                    <div className="rubric" style={{ marginTop: 8 }}>
                      {[
                        { key: 'correctness', label: 'Точность',    val: examResult.rubric.correctness },
                        { key: 'examples',    label: 'Примеры',     val: examResult.rubric.examples },
                        { key: 'tradeoffs',   label: 'Компромиссы', val: examResult.rubric.tradeoffs },
                        { key: 'depth',       label: 'Глубина',     val: examResult.rubric.depth },
                      ].map(dim => {
                        const status = dim.val >= 85 ? 'ok' : dim.val >= 70 ? 'warn' : 'crit';
                        return (
                          <div key={dim.key} className={`dim ${status}`}>
                            <div className="nm"><span>{dim.label}</span><span className="v">{dim.val}%</span></div>
                            <div className="bar"><div className="f" style={{ width: `${dim.val}%` }} /></div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {examResult.score >= 55 && (
                  <div style={{
                    padding: '8px 12px', borderRadius: 'var(--r-sm)',
                    background: 'var(--bg-00)', border: '1px solid var(--teal-dim)',
                    fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--teal)', letterSpacing: '0.08em',
                  }}>
                    ✓ Interview-Ready — ответ засчитан
                  </div>
                )}

                {examResult.userAnswer && (
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 6 }}>ВАШ ОТВЕТ</div>
                    <div style={{ fontSize: 13, color: 'var(--ink-02)', lineHeight: 1.65, padding: '10px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', whiteSpace: 'pre-wrap' }}>
                      {examResult.userAnswer}
                    </div>
                  </div>
                )}

                {examResult.feedback && (
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 6 }}>РАЗБОР ОТВЕТА</div>
                    <div className="markdown-body" style={{ fontSize: 14, color: 'var(--ink-02)', lineHeight: 1.65, padding: '10px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)' }}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{examResult.feedback}</ReactMarkdown>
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
                    <div className="markdown-body" style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--ink-01)' }}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{examResult.mentorExplanation}</ReactMarkdown>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={() => { resetExam(concept.id); setExamAnswer(''); setExamAttempt(a => a + 1); }}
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
          <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>

            {concept.requires.length > 0 && (
              <div>
                <span className="section-label" style={{ marginTop: 0 }}>ПРЕДПОСЫЛКИ</span>
                <div className="prereq-list">
                  {concept.requires.map(reqId => {
                    const req  = CONCEPT_TREE.find(c => c.id === reqId);
                    const done = (allMastery[reqId] ?? 0) >= MASTERY_STUDIED;
                    return (
                      <div key={reqId} className={`prereq-chip${done ? ' done' : ''}`}>
                        {done && <span className="prereq-check">✓</span>}
                        <span>{req?.label ?? reqId}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {primaryQ && (
              <div>
                <span className="section-label" style={{ marginTop: 0 }}>ВОПРОС ДЛЯ ПРАКТИКИ</span>
                <div className="practice-q">{primaryQ.question}</div>
              </div>
            )}

            {concept.links && concept.links.some(l => getYouTubeId(l)) && (
              <div>
                <span className="section-label" style={{ marginTop: 0 }}>ВИДЕО</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {concept.links.map((url, i) => {
                    const vid = getYouTubeId(url);
                    if (!vid) return null;
                    return (
                      <div key={i} style={{ position: 'relative', width: '100%', paddingBottom: '56.25%', borderRadius: 'var(--r-sm)', overflow: 'hidden', border: '1px solid var(--line)' }}>
                        <iframe
                          src={`https://www.youtube.com/embed/${vid}`}
                          title={`video-${i}`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <span className="section-label" style={{ marginTop: 0 }}>
                ЧТО ВЫ ЗНАЕТЕ?{' '}
                <span style={{ color: 'var(--ink-05)', fontSize: 8, letterSpacing: '.08em', fontFamily: 'var(--font-mono)', textTransform: 'none' }}>
                  Напиши своё понимание — Оракул адаптирует. Можно оставить пустым.
                </span>
              </span>
              <VoiceTextarea
                value={userInput}
                onChangeValue={text => setConceptSelfAssessment(concept.id, text)}
                placeholder="Я знаю что... / Не уверен в... / Совсем не понимаю..."
                rows={3}
                style={{
                  width: '100%', boxSizing: 'border-box', resize: 'vertical', minHeight: 72,
                  background: 'var(--bg-00)', border: '1px solid var(--line)',
                  borderRadius: 'var(--r-sm)', color: 'var(--ink-01)',
                  fontFamily: 'var(--font-sans)', fontSize: 13,
                  padding: '12px 14px', outline: 'none', transition: '80ms',
                }}
              />
              {selfHistory.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.12em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 4 }}>
                    ИСТОРИЯ · ЧТО ВЫ ЗНАЛИ
                  </div>
                  {[...selfHistory].reverse().slice(0, 5).map((entry, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, padding: '4px 0', borderTop: '1px dashed var(--line-soft)', alignItems: 'flex-start' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', flexShrink: 0, marginTop: 1 }}>
                        {new Date(entry.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                      </span>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--ink-04)', lineHeight: 1.4 }}>
                        {entry.text.length > 120 ? entry.text.slice(0, 120) + '…' : entry.text}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <button
                className="update-btn"
                onClick={() => {
                  if (userInput.trim()) {
                    addConceptSelfAssessmentHistoryEntry(concept.id, { date: new Date().toISOString(), text: userInput });
                  }
                  generate(concept, primaryQ, userInput);
                }}
                disabled={loading}
                style={{ borderColor: tier.dim, color: tier.color, background: `color-mix(in srgb, ${tier.color} 10%, transparent)`, opacity: loading ? 0.6 : 1 }}
              >
                {loading ? 'Оракул думает...' : storedExplanation ? 'Обновить объяснение' : 'Получить объяснение от Оракула'}
              </button>
              {error && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', marginTop: 6 }}>{error}</div>}
            </div>

            {storedExplanation && (
              <div>
                <div className="expl-controls">
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '.12em', color: 'var(--ink-05)', textTransform: 'uppercase' }}>ОБЪЯСНЕНИЕ ОРАКУЛА</span>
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
                  {tts.isActive && (
                    <button onClick={tts.stop} title="Остановить" style={{ appearance: 'none', background: 'none', cursor: 'pointer', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', padding: '3px 7px', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-04)', transition: '120ms' }}>⏹</button>
                  )}
                  {([1, 1.5, 2] as const).map(r => (
                    <button key={r} onClick={() => tts.setRate(r)} title={`Скорость ${r}×`} style={{ appearance: 'none', background: tts.rate === r ? 'var(--bg-00)' : 'none', cursor: 'pointer', border: `1px solid ${tts.rate === r ? 'var(--teal-dim)' : 'var(--line)'}`, borderRadius: 'var(--r-sm)', padding: '3px 6px', fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.04em', color: tts.rate === r ? 'var(--teal)' : 'var(--ink-05)', transition: '120ms' }}>{r}×</button>
                  ))}
                </div>
                {tts.error && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--rust)', marginBottom: 6 }}>{tts.error}</div>}
                <div className="expl-body">
                  <div className="markdown-body" style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--ink-01)' }}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{storedExplanation}</ReactMarkdown>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button onClick={() => generateAngle('scenario', concept, primaryQ, storedExplanation)} disabled={scenarioLoading} className="act-btn" style={{ flex: 1, color: scenarioLoading ? 'var(--ink-05)' : 'var(--orchid)', borderColor: scenarioLoading ? 'var(--line)' : 'var(--orchid-dim)', opacity: scenarioLoading ? 0.6 : 1 }}>
                    {scenarioLoading ? 'Оракул думает...' : scenarioText ? 'Обновить сценарий' : 'Сценарий →'}
                  </button>
                  <button onClick={() => generateAngle('contrast', concept, primaryQ, storedExplanation)} disabled={contrastLoading} className="act-btn" style={{ flex: 1, color: contrastLoading ? 'var(--ink-05)' : 'var(--amber)', borderColor: contrastLoading ? 'var(--line)' : 'var(--amber-dim)', opacity: contrastLoading ? 0.6 : 1 }}>
                    {contrastLoading ? 'Оракул думает...' : contrastText ? 'Обновить контраст' : 'Контраст →'}
                  </button>
                </div>
                {scenarioError && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', marginTop: 4 }}>{scenarioError}</div>}
                {contrastError && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', marginTop: 4 }}>{contrastError}</div>}

                <div style={{ marginTop: 14, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                  <span className="section-label" style={{ marginTop: 0 }}>УТОЧНЯЮЩИЙ ВОПРОС</span>
                  <textarea
                    value={followUpInput}
                    onChange={e => setFollowUpInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void handleFollowUp(); } }}
                    placeholder="Что непонятно из объяснения?"
                    rows={2}
                    style={{
                      width: '100%', boxSizing: 'border-box', resize: 'none',
                      background: 'var(--bg-00)', border: '1px solid var(--line)',
                      borderRadius: 'var(--r-sm)', color: 'var(--ink-01)',
                      fontFamily: 'var(--font-sans)', fontSize: 12,
                      padding: '8px 10px', outline: 'none',
                    }}
                  />
                  <button
                    onClick={() => void handleFollowUp()}
                    disabled={followUpLoading || !followUpInput.trim()}
                    className="update-btn"
                    style={{ marginTop: 6, borderColor: 'var(--teal-dim)', color: followUpLoading || !followUpInput.trim() ? 'var(--ink-05)' : 'var(--teal)', opacity: followUpLoading || !followUpInput.trim() ? 0.5 : 1 }}
                  >
                    {followUpLoading ? 'Оракул думает...' : 'Уточнить у Оракула'}
                  </button>
                  {followUpError && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', marginTop: 6 }}>{followUpError}</div>}
                  {followUpAnswer && (
                    <div style={{ marginTop: 10, padding: '10px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--teal-dim)', borderRadius: 'var(--r-sm)' }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.12em', color: 'var(--teal)', textTransform: 'uppercase', marginBottom: 6 }}>ОТВЕТ ОРАКУЛА</div>
                      <div className="markdown-body" style={{ fontSize: 13, lineHeight: 1.65, color: 'var(--ink-01)' }}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{followUpAnswer}</ReactMarkdown>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {scenarioText && (
              <div>
                <span className="section-label" style={{ marginTop: 0, color: 'var(--orchid)' }}>СЦЕНАРИЙ · ДРУГОЙ РАКУРС</span>
                <div className="expl-body">
                  <div className="markdown-body" style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--ink-01)' }}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{scenarioText}</ReactMarkdown>
                  </div>
                </div>
              </div>
            )}

            {contrastText && (
              <div>
                <span className="section-label" style={{ marginTop: 0, color: 'var(--amber)' }}>КОНТРАСТ · ДРУГОЙ РАКУРС</span>
                <div className="expl-body">
                  <div className="markdown-body" style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--ink-01)' }}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{contrastText}</ReactMarkdown>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}
      </div>

      {/* Actions — only in study tab */}
      {unlocked && tab === 'study' && (
        <div className="detail-actions">
          {proven ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--teal)', letterSpacing: '0.1em' }}>
              ✓ ДОКАЗАНО НА АРЕНЕ
            </div>
          ) : storedExplanation ? (
            mastery < MASTERY_STUDIED ? (
              <button className="act-btn primary" onClick={() => onMark(MASTERY_STUDIED)} style={{ flex: 1 }}>
                ИЗУЧИЛ(А) · +30
              </button>
            ) : (
              <button className="act-btn" onClick={onProve} style={{ flex: 1, borderColor: 'var(--teal-dim)', color: 'var(--teal)', background: 'color-mix(in srgb, var(--teal) 10%, transparent)' }}>
                Докажи на Арене → (1 вопрос, твой уровень)
              </button>
            )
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

// ── Proven check: a concept is truly mastered only by passing it on the Arena ─
// (closed-book). Concept Tree is preparation; the Arena is the proof.
function isConceptProven(concept: ConceptNode, archiveLogs: ArchiveEntry[]): boolean {
  return archiveLogs.some(
    (e) =>
      e.type === 'legendary' &&
      e.questionId != null &&
      concept.questionIds.includes(String(e.questionId)) &&
      e.score >= SCORE_ACCEPTABLE_THRESHOLD,
  );
}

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
  const pendingLabCategory    = useGameStore(s => s.pendingLabCategory);
  const setPendingLabCategory = useGameStore(s => s.actions.setPendingLabCategory);

  const [selectedId, setSelectedId]     = useState<string | null>(null);
  const [selectedTech, setSelectedTech] = useState<string>(() => {
    if (pendingLabCategory && AVAILABLE_TECHS.includes(pendingLabCategory)) return pendingLabCategory;
    return AVAILABLE_TECHS[0] ?? 'react';
  });

  // Apply pending category once on mount, then clear it
  useEffect(() => {
    if (pendingLabCategory && AVAILABLE_TECHS.includes(pendingLabCategory)) {
      setPendingLabCategory(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTechChange = (tech: string) => {
    setSelectedTech(tech);
    setSelectedId(null);
  };

  const conceptMastery        = useGameStore(s => s.conceptMastery as Record<string, number>);
  const conceptExplanations   = useSessionStore(s => s.conceptExplanations as Record<string, string>);
  const setConceptMastery       = useGameStore(s => s.actions.setConceptMastery);
  const setCurrentView          = useGameStore(s => s.actions.setCurrentView);
  const setCurrentQuestionId    = useGameStore(s => s.actions.setCurrentQuestionId);
  const archiveLogs             = useGameStore(s => s.archiveLogs);

  // Launch a concept's question on the Arena to prove it (closed-book, your level).
  const launchConceptOnArena = useCallback((concept: ConceptNode) => {
    const qId = concept.questionIds[0];
    if (qId) setCurrentQuestionId(String(qId));
    setCurrentView('arena');
  }, [setCurrentQuestionId, setCurrentView]);

  // Keep the tree's "mastered" state in sync with Arena proof (no extra rewards —
  // the Arena already paid out; this just reflects the truth in the Lab).
  useEffect(() => {
    for (const c of CONCEPT_TREE) {
      if ((conceptMastery[c.id] ?? 0) < MASTERY_PRACTICED && isConceptProven(c, archiveLogs)) {
        setConceptMastery(c.id, MASTERY_PRACTICED);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [archiveLogs]);
  const addExp                  = useGameStore(s => s.actions.addExp);
  const addGold                 = useGameStore(s => s.actions.addGold);
  const addCrypto               = useGameStore(s => s.actions.addCrypto);
  const addArchiveEntryQR       = useGameStore(s => s.actions.addArchiveEntry);
  const incrementDailyConcepts  = useGameStore(s => s.actions.incrementDailyConcepts);
  const dailyConceptsStudied    = useGameStore(s => s.dailyConceptsStudied as number);
  const dailyConceptsDate       = useGameStore(s => s.dailyConceptsDate as string);

  const [rewardFlash, setRewardFlash] = useState<RewardFlash | null>(null);
  const [tabState, setTabState] = useState<{ id: string | null; tab: Tab }>({ id: null, tab: 'study' });
  const activeTab   = tabState.id === selectedId ? tabState.tab : 'study';
  const setActiveTab = (tab: Tab) => setTabState({ id: selectedId, tab });
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Quick Review state
  const [qrActive, setQrActive]         = useState(false);
  const [qrQueue, setQrQueue]           = useState<QuizQuestion[]>([]);
  const [qrIdx, setQrIdx]               = useState(0);
  const [qrCorrect, setQrCorrect]       = useState(0);
  const [qrSelected, setQrSelected]     = useState<string[]>([]);
  const [qrShowAnswer, setQrShowAnswer] = useState(false);
  const [qrIsCorrect, setQrIsCorrect]   = useState(false);

  const handleMark = useCallback((conceptId: string, tier: number, currentMastery: number, newScore: number) => {
    setConceptMastery(conceptId, newScore);
    if (newScore <= currentMastery) return;
    incrementDailyConcepts();

    let exp = 0, gold = 0, crypto = 0;
    if (newScore >= MASTERY_PRACTICED && currentMastery < MASTERY_PRACTICED) {
      exp = tier * 50; gold = tier * 100; crypto = tier * 5;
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
  }, [setConceptMastery, addExp, addGold, addCrypto, incrementDailyConcepts]);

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

  const quizCount = selected
    ? allQuizzes.filter(q => selected.questionIds.some(qId => q.id.startsWith(`${qId}_quiz_`))).length
    : 0;
  const selectedUnlocked = selected ? isConceptUnlocked(selected, conceptMastery) : false;

  const startQuickReview = () => {
    setQrQueue(buildQuickReviewQueue(concepts, conceptMastery));
    setQrIdx(0); setQrCorrect(0);
    setQrSelected([]); setQrShowAnswer(false); setQrIsCorrect(false);
    setQrActive(true);
  };

  const qrCurrent = qrQueue[qrIdx];
  const qrDone    = qrQueue.length > 0 && qrIdx >= qrQueue.length;

  const qrCheck = () => {
    if (!qrCurrent || qrSelected.length === 0) return;
    const isOk = checkQuizCorrectness(qrCurrent, qrSelected);
    if (isOk) setQrCorrect(n => n + 1);
    setQrIsCorrect(isOk);
    setQrShowAnswer(true);
    const selectedText = qrSelected
      .map(id => qrCurrent.options.find(o => o.id === id)?.text ?? id)
      .join(', ');
    const correctText = qrCurrent.options.filter(o => o.isCorrect).map(o => o.text).join(', ');
    addArchiveEntryQR({
      id: `qr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: new Date().toISOString(),
      type: 'training',
      title: qrCurrent.question.length > 70 ? qrCurrent.question.slice(0, 70) + '…' : qrCurrent.question,
      category: qrCurrent.category || 'Quick Review',
      score: isOk ? 100 : 0,
      details: {
        question: qrCurrent.question,
        userAnswer: selectedText,
        answer: correctText,
        feedback: isOk ? 'Верно' : `Правильный ответ: ${correctText}`,
      },
    });
  };

  const qrNext = () => {
    setQrSelected([]);
    setQrShowAnswer(false);
    setQrIsCorrect(false);
    setQrIdx(i => i + 1);
  };

  // Concepts studied here but never proven on the Arena → the "stop studying" signal.
  const studiedNotProven = CONCEPT_TREE.filter(
    (c) => (conceptMastery[c.id] ?? 0) >= MASTERY_STUDIED && !isConceptProven(c, archiveLogs),
  );

  return (
    <div className="layout" style={{ overflow: 'hidden', gridTemplateColumns: '1fr' }}>
      <main className="panel center" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>

        {/* Panel Head */}
        <div className="panel-head">
          <button className="btn btn-ghost btn-sm" onClick={() => setCurrentView('studio')} style={{ marginRight: 6 }}>← Studio</button>
          <span className="label">Concept Tree</span>
          <span className="sub">· подготовка · докажи на Арене</span>
          <span className="grow"></span>
          {totalMastered > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={startQuickReview} style={{ fontSize: 9, letterSpacing: '.1em', color: 'var(--teal)', borderColor: 'var(--teal-dim)' }}>
              БЫСТРЫЙ ПОВТОР ↻
            </button>
          )}
        </div>

        {/* "Stop studying — go prove" signal: Concept Tree is prep, not rank progress */}
        {studiedNotProven.length >= 2 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 20px', background: 'var(--amber-bed)', borderBottom: '1px solid var(--amber-dim)', flexShrink: 0 }}>
            <div style={{ flex: 1, fontSize: 12, color: 'var(--ink-02)', lineHeight: 1.4 }}>
              <strong style={{ color: 'var(--amber)' }}>Подготовлено {studiedNotProven.length} тем — но не доказано.</strong>{' '}
              Concept Tree — это подготовка, а не прогресс ранга. Грейд растёт, когда ты доказываешь знания на Арене.
            </div>
            <button className="btn btn-amber btn-sm" style={{ flexShrink: 0 }} onClick={() => launchConceptOnArena(studiedNotProven[0])}>
              Доказать «{studiedNotProven[0].label}» →
            </button>
          </div>
        )}

      {/* Quick Review Overlay */}
      {qrActive && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'var(--bg-deepwell)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* QR Header */}
          <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--line)', background: 'var(--bg-01)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--orchid)', fontWeight: 700, marginBottom: 2 }}>БЫСТРЫЙ ПОВТОР</div>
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
              <QuizCard
                question={qrCurrent}
                selectedOptionIds={qrSelected}
                isVerified={qrShowAnswer}
                isCorrect={qrIsCorrect}
                explanation={null}
                isExplaining={false}
                onOptionToggle={(id) => {
                  if (qrShowAnswer) return;
                  if (qrCurrent.multiSelect) {
                    setQrSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
                  } else {
                    setQrSelected([id]);
                  }
                }}
                onVerify={qrCheck}
                onNext={qrNext}
                nextButtonText={qrIdx < qrQueue.length - 1 ? 'Следующий →' : 'Завершить →'}
                currentIndex={qrIdx + 1}
                totalQuestions={qrQueue.length}
              />
            ) : null}
          </div>
        </div>
      )}

      {/* Discipline tabs */}
      {AVAILABLE_TECHS.length > 1 && (
        <div className="disc-bar">
          {AVAILABLE_TECHS.map(tech => (
            <button key={tech} className={`disc-tab${selectedTech === tech ? ' on' : ''}`} onClick={() => handleTechChange(tech)}>
              {TECH_LABELS[tech] ?? tech}
            </button>
          ))}
        </div>
      )}

      {/* Body: tree + detail panel */}
      <div className="concept-body">

        {/* Concept tree — fixed narrow column */}
        <div className="tree-sidebar">
          {tiers.map(tier => {
            const meta         = TIER_META[tier];
            const tierConcepts = concepts.filter(c => c.tier === tier);
            const studiedCount = tierConcepts.filter(c => (conceptMastery[c.id] ?? 0) >= MASTERY_STUDIED).length;
            return (
              <div key={tier} className="tier-section">
                <div className="tier-header">
                  <div className="tier-dot" style={{ background: meta.color }} />
                  <span className="tier-label">УРОВЕНЬ {tier} · {meta.label}</span>
                  <span className="tier-done-tag" style={{ color: studiedCount === tierConcepts.length ? 'var(--teal)' : 'var(--ink-05)' }}>
                    {studiedCount}/{tierConcepts.length}{studiedCount === tierConcepts.length ? ' ✓' : ''}
                  </span>
                </div>
                <div className="tier-nodes">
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

        {/* Detail panel — center content */}
        <div className="concept-detail">
          {selectedUnlocked && selected && (
            <div className="detail-tabs">
              {([
                { id: 'study' as Tab, label: 'Изучение',            color: 'var(--teal)' },
                { id: 'quiz'  as Tab, label: `Квиз · ${quizCount}`, color: 'var(--orchid)' },
                { id: 'exam'  as Tab, label: 'Экзамен',             color: 'var(--amber)' },
              ]).map(t => (
                <button
                  key={t.id}
                  className={`detail-tab${activeTab === t.id ? ' on' : ''}`}
                  onClick={() => setActiveTab(t.id)}
                  style={{ color: activeTab === t.id ? t.color : undefined, borderBottomColor: activeTab === t.id ? t.color : undefined }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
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
              tab={activeTab}
              setTab={setActiveTab}
              proven={isConceptProven(selected, archiveLogs)}
              onProve={() => launchConceptOnArena(selected)}
            />
          ) : (
            <div className="empty-state">
              <div style={{ fontSize: 32, opacity: 0.25 }}>⊘</div>
              <p>Выбери концепт из дерева →</p>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.08em', lineHeight: 1.6, textAlign: 'center' }}>
                ○ доступен · ◉ изучен · ✓ освоен<br />
                ⊘ заблокирован — нужны пред.
              </div>
            </div>
          )}
        </div>

        {/* Right panel — concept info + tabs */}
        <div className="concept-info">
          {/* General info moved from top header */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', background: 'var(--bg-01)', flexShrink: 0 }}>
            <div className="tree-title" style={{ fontSize: 14, marginBottom: 4, lineHeight: 1.3 }}>Дерево концептов<br/>{TECH_LABELS[selectedTech] ?? selectedTech}</div>
            <div className="tree-sub" style={{ marginBottom: 14, fontSize: 9 }}>автор: oracle · разложил зависимости</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 8px' }}>
              <div className="tree-ctr">
                <span className="cn teal" style={{ color: todayCount >= DAILY_GOAL ? 'var(--teal)' : 'var(--orchid)' }}>{Math.min(todayCount, DAILY_GOAL)}/{DAILY_GOAL}</span>
                <span className="cl">Сегодня</span>
              </div>
              <div className="tree-ctr"><span className="cn amber">{totalStudied}</span><span className="cl">Изучено</span></div>
              <div className="tree-ctr"><span className="cn teal">{totalMastered}</span><span className="cl">Освоено</span></div>
              <div className="tree-ctr"><span className="cn">{concepts.length}</span><span className="cl">Всего</span></div>
            </div>
          </div>

          {/* Oracle Evaluation Criteria Note */}
          <div style={{ padding: '14px 20px', background: 'var(--bg-deepwell)', borderBottom: '1px solid var(--line)', flexShrink: 0 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--amber)', textTransform: 'uppercase', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              Критерии оценки
            </div>
            <div style={{ fontSize: 11, color: 'var(--ink-03)', lineHeight: 1.45 }}>
              Оракул оценивает <b>понимание</b>, а не заученные термины. Практический пример ценится выше академической полноты. Опечатки от распознавания голоса игнорируются.
            </div>
          </div>

          {selected ? (
            <>
              <div className="detail-head">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="detail-breadcrumb">
                    {(TECH_LABELS[selected.category] ?? selected.category).toUpperCase()} · УРОВЕНЬ {selected.tier} · {TIER_META[selected.tier].label.toUpperCase()}
                  </div>
                  <div className="detail-title">{selected.label}</div>
                  <div className="detail-subtitle">{selected.description}</div>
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
                <div className={`readiness-badge${(conceptMastery[selected.id] ?? 0) >= MASTERY_PRACTICED ? ' done' : (conceptMastery[selected.id] ?? 0) >= MASTERY_STUDIED ? ' studying' : ''}`}>
                  {(conceptMastery[selected.id] ?? 0) >= MASTERY_PRACTICED ? 'ОСВОЕНО ✓' : (conceptMastery[selected.id] ?? 0) >= MASTERY_STUDIED ? '#ИЗУЧЕНИЕ' : 'НЕ НАЧАТО'}
                </div>
              </div>
            </>
          ) : (
            <div className="concept-info-empty" style={{ flex: 1 }}>
              ⊘<br />Выбери концепт<br />из дерева
            </div>
          )}
        </div>
      </div>
      </main>
    </div>
  );
};
