import { Icons } from '../shared/ui/Icons';
import { useRef, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';
import { SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD } from '../shared/constants/economy';
import { ROLES } from '../shared/constants/roles';
import { GRADE_LABELS } from '../shared/constants/gradeSystem';
import { SKILLS_CONFIG } from '../entities/skills';
import { useGameStore } from '../shared/store/useGameStore';
import { useSessionStore } from '../shared/store/useSessionStore';
import { selectCurrentFocus } from '../entities/economy/model/economySlice';
import { selectCurrentQuestion } from '../entities/player/model/playerSlice';
import { FACTION_CATS } from '../shared/constants/factions';

import { useEvaluateAnswer } from '../features/evaluate-answer/model/useEvaluateAnswer';
import { FocusIndicator } from '../entities/economy/ui/FocusIndicator';
import { CategorySelector } from '../features/toggle-category/ui/CategorySelector';
import './arena.css';

// ─────────────────────────────────────────────
const ArenaLeft = ({
  totalRounds,
  currentRound,
  onSetTotalRounds,
}: {
  totalRounds: number;
  currentRound: number;
  onSetTotalRounds: (n: number) => void;
}) => {
  const targetRole          = useGameStore(s => s.targetRole);
  const pressureModeEnabled = useGameStore(s => s.pressureModeEnabled);
  const selectedCategories  = useGameStore(s => s.selectedCategories);
  const raidTickets         = useGameStore(s => s.raidTickets);
  const setPressureModeEnabled = useGameStore(s => s.actions.setPressureModeEnabled);
  const setSelectedCategories  = useGameStore(s => s.actions.setSelectedCategories);
  const startRaid              = useGameStore(s => s.actions.startRaid);
  const skipCurrentQuestion    = useGameStore(s => s.actions.skipCurrentQuestion);
  const setCurrentView         = useGameStore(s => s.actions.setCurrentView);

  const activeRole = ROLES.find(r => r.id === targetRole) ?? null;
  const isTargetModeActive = activeRole
    ? activeRole.categories.every(c => selectedCategories.includes(c)) && selectedCategories.length === activeRole.categories.length
    : false;

  return (
    <div className="scroll" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>

      {/* Session config */}
      <div className="rail-card">
        <div className="rt">
          <span>СЕССИЯ · РАУНДЫ</span>
          <span className="grow" />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-04)' }}>
            {currentRound}/{totalRounds}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
          {([4, 8, 16] as const).map(n => (
            <button
              key={n}
              className={`btn btn-sm ${totalRounds === n ? 'btn-amber' : 'btn-ghost'}`}
              style={{ flex: 1, justifyContent: 'center', opacity: currentRound > 1 ? 0.45 : 1 }}
              onClick={() => { if (currentRound === 1) onSetTotalRounds(n); }}
              disabled={currentRound > 1}
            >
              {n}
            </button>
          ))}
        </div>
        {currentRound > 1 && (
          <div style={{ marginTop: 6 }}>
            <div style={{ height: 4, background: 'var(--bg-deepwell)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${((currentRound - 1) / totalRounds) * 100}%`, background: 'var(--teal)', transition: 'width 0.5s ease' }} />
            </div>
          </div>
        )}
      </div>

      {/* Filter — Categories & Tiers */}
      <CategorySelector />

      {/* Target role mode */}
      {activeRole && (
        <div className="rail-card">
          <div className="rt"><span>ЦЕЛЕВОЙ РЕЖИМ</span><span className="grow" /></div>
          <button
            onClick={() => setSelectedCategories(isTargetModeActive ? [] : activeRole.categories)}
            className={`btn btn-sm ${isTargetModeActive ? 'btn-amber' : 'btn-ghost'}`}
            style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}
          >
            {isTargetModeActive ? '★ ' : ''}{activeRole.label}
            {isTargetModeActive ? ' · Активен' : ' · Активировать'}
          </button>
        </div>
      )}

      {/* Pressure mode */}
      <div className="rail-card" style={{ borderLeft: pressureModeEnabled ? '3px solid var(--rust)' : '3px solid var(--line)', padding: 0, overflow: 'hidden' }}>
        {pressureModeEnabled && <div className="warning-stripes thin" />}
        <div style={{ padding: '11px 13px' }}>
          <div className="rt" style={{ marginBottom: 8 }}>
            <span style={{ color: pressureModeEnabled ? 'var(--rust)' : 'var(--ink-04)' }}>
              {pressureModeEnabled ? 'PRESSURE MODE · ARMED' : 'PRESSURE MODE · OFF'}
            </span>
            <span className="grow" />
            <span className={`dot${pressureModeEnabled ? ' rust live' : ''}`} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-04)', marginBottom: 8 }}>
            {pressureModeEnabled ? '×1.5 к наградам · таймер 60с активен' : 'Включи для стресс-тренировки и бонусных наград'}
          </div>
          <button onClick={() => setPressureModeEnabled(!pressureModeEnabled)} className={`btn btn-sm ${pressureModeEnabled ? 'btn-rust' : 'btn-ghost'}`} style={{ width: '100%', justifyContent: 'center' }}>
            {pressureModeEnabled ? 'Отключить' : 'Включить Pressure Mode'}
          </button>
        </div>
      </div>

      {/* Skip + Raid */}
      <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={skipCurrentQuestion}>
        Пропустить вопрос ›
      </button>

      {raidTickets > 0 ? (
        <button className="btn btn-rust" style={{ width: '100%', justifyContent: 'center' }} onClick={startRaid}>
          Boss Raid (доступно тикетов: {raidTickets})
        </button>
      ) : (
        <button
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center', opacity: 0.6, fontSize: 11 }}
          onClick={() => setCurrentView('tavern')}
        >
          Boss Raid · купить тикеты в Tavern ›
        </button>
      )}

    </div>
  );
};

// ─────────────────────────────────────────────
// Right panel — Oracle results
// ─────────────────────────────────────────────
const ArenaRight = ({
  isAnalyzing, evaluation, expInfo, oracleError,
}: {
  isAnalyzing:  boolean;
  evaluation:   ReturnType<typeof useEvaluateAnswer>['evaluation'];
  expInfo:      ReturnType<typeof useEvaluateAnswer>['expInfo'];
  oracleError:  string | null;
}) => {
  const unlockedSkills = useGameStore(s => s.unlockedSkills);

  const matrixExpBonus = SKILLS_CONFIG
    .filter(s => s.effect.type === 'EXP_BOOST' && unlockedSkills.includes(s.id))
    .reduce((acc, s) => acc + s.effect.value, 0);

  return (
  <div className="scroll" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>

    {/* Oracle status */}
    {!evaluation && (
      <div className="rail-card">
        <div className="rt">
          <span>ORACLE · АНАЛИЗ</span>
          <span className="grow" />
          <span className={`dot${isAnalyzing ? ' amber live' : ''}`} />
        </div>

        {!isAnalyzing && !oracleError && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
            {[
              { ts: '--', tag: 'SYS',  msg: 'Oracle · Groq · llama-3.3-70b' },
              { ts: '--', tag: 'SYS',  msg: 'Ожидание развёртывания ответа' },
              { ts: '--', tag: 'INFO', msg: 'Отправь ответ, чтобы начать анализ' },
            ].map((l, i) => (
              <div key={i} className="log sys" style={{ opacity: 0.6 }}>
                <span className="ts">{l.ts}</span><span className="tag">{l.tag}</span><span className="msg">{l.msg}</span>
              </div>
            ))}
          </div>
        )}

        {isAnalyzing && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
            <div className="log sys">
              <span className="ts">now</span><span className="tag">SYS</span><span className="msg" style={{ animation: 'blink 1.4s steps(2) infinite' }}>Разбор токенов ответа...</span>
            </div>
            <div className="log sys">
              <span className="ts">···</span><span className="tag" style={{ color: 'var(--amber)' }}>EVAL</span><span className="msg" style={{ color: 'var(--amber)', animation: 'blink 1.4s steps(2) infinite' }}>Oracle анализирует ответ</span>
            </div>
          </div>
        )}

        {oracleError && (
          <div className="verdict-box crit" style={{ marginTop: 8 }}>
            <div className="k">Ошибка</div>
            <div className="v rust" style={{ fontSize: 11 }}>{oracleError}</div>
          </div>
        )}
      </div>
    )}

    {evaluation && (
      <>
        {/* Rubric · 4 dimensions */}
        {evaluation.rubric && (
          <div className="rail-card">
            <div className="rt">
              <span>РУБРИКА · 4 ИЗМЕРЕНИЯ</span>
              <span className="grow" />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 700, color: 'var(--teal)' }}>{evaluation.score}</span>
            </div>
            {evaluation.demonstratedGrade && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, padding: '6px 10px', background: 'var(--bg-00)', border: '1px solid var(--line-soft)', borderRadius: 'var(--r-sm)' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-05)' }}>Уровень ответа</span>
                <span className="grow" style={{ flex: 1 }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--amber)' }}>
                  {GRADE_LABELS[evaluation.demonstratedGrade].toUpperCase()}
                </span>
              </div>
            )}
            <div className="rubric" style={{ marginTop: 8 }}>
              {[
                { key: 'correctness', label: 'Точность',     val: evaluation.rubric.correctness },
                { key: 'examples',    label: 'Примеры',      val: evaluation.rubric.examples },
                { key: 'tradeoffs',   label: 'Компромиссы',  val: evaluation.rubric.tradeoffs },
                { key: 'depth',       label: 'Глубина',      val: evaluation.rubric.depth },
              ].map(dim => {
                const pct = dim.val;
                const status = pct >= 85 ? 'ok' : pct >= 70 ? 'warn' : 'crit';
                return (
                  <div key={dim.key} className={`dim ${status}`}>
                    <div className="nm"><span>{dim.label}</span><span className="v">{pct}%</span></div>
                    <div className="bar"><div className="f" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* EXP info */}
        {expInfo && expInfo.multiplier > 1 && (
          <div className="rail-card">
            <div className="rt"><span>РАЗБИВКА EXP</span></div>
            <div className="kv-grid" style={{ marginTop: 6 }}>
              <span className="k">База</span><span className="v">{expInfo.baseExp} xp</span>
              {matrixExpBonus > 0 && (
                <>
                  <span className="k" style={{ color: 'var(--amber)', paddingLeft: 8 }}>↳ Навыки Matrix</span>
                  <span className="v amber">+{(matrixExpBonus * 100).toFixed(0)}%</span>
                </>
              )}
              <span className="k">Множитель</span><span className="v amber">×{expInfo.multiplier.toFixed(2)}</span>
              <span className="k">Итого</span><span className="v teal">+{expInfo.finalExp} xp</span>
            </div>
          </div>
        )}
      </>
    )}
  </div>
  );
};

// ─────────────────────────────────────────────
// Center — question + answer
// ─────────────────────────────────────────────
const ArenaCenter = ({
  isAnalyzing, evaluation, handleEvaluate, handleClaim, mentorExplanation,
  isHintLoading, hintText, handleGetHint, handleIDontKnow,
  currentRound, totalRounds, sessionXP, sessionFails, showSessionSummary, onRestartSession,
}: {
  isAnalyzing: boolean;
  evaluation: ReturnType<typeof useEvaluateAnswer>['evaluation'];
  handleEvaluate: () => void;
  handleClaim: () => void;
  mentorExplanation: string | null;
  isHintLoading: boolean;
  hintText: string | null;
  handleGetHint: () => void;
  handleIDontKnow: () => void;
  currentRound: number;
  totalRounds: number;
  sessionXP: number;
  sessionFails: number;
  showSessionSummary: boolean;
  onRestartSession: () => void;
}) => {

  const currentFocus     = useGameStore(selectCurrentFocus);
  const crypto           = useGameStore(s => s.crypto);
  const buyFocus         = useGameStore(s => s.actions.buyFocus);
  const currentQuestion  = useGameStore(selectCurrentQuestion);
  const userAnswer       = useGameStore(s => s.userAnswer);
  const clearedQuestions = useGameStore(s => s.clearedQuestions);
  const pressureModeEnabled = useGameStore(s => s.pressureModeEnabled);
  const currentQuestionId   = useGameStore(s => s.currentQuestionId);
  const setCurrentView      = useGameStore(s => s.actions.setCurrentView);
  const setUserAnswer       = useGameStore(s => s.actions.setUserAnswer);
  const rollNextQuestion    = useGameStore(s => s.actions.rollNextQuestion);
  const skipCurrentQuestion = useGameStore(s => s.actions.skipCurrentQuestion);


  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);

  const [timeLeft, setTimeLeft] = useState<number | null>(() =>
    !pressureModeEnabled || evaluation ? null : 60,
  );
  const [prevTrigger, setPrevTrigger] = useState({ currentQuestionId, pressureModeEnabled, hasEval: !!evaluation });

  const trigger = { currentQuestionId, pressureModeEnabled, hasEval: !!evaluation };
  if (trigger.currentQuestionId !== prevTrigger.currentQuestionId ||
      trigger.pressureModeEnabled !== prevTrigger.pressureModeEnabled ||
      trigger.hasEval !== prevTrigger.hasEval) {
    setPrevTrigger(trigger);
    setTimeLeft(!trigger.pressureModeEnabled || trigger.hasEval ? null : 60);
  }

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!pressureModeEnabled || evaluation) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 1) { if (timerRef.current) clearInterval(timerRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [currentQuestionId, pressureModeEnabled, evaluation]);

  useEffect(() => {
    if (currentQuestionId === null) rollNextQuestion();
  }, [currentQuestionId, rollNextQuestion]);


  const isCleared = currentQuestion
    ? clearedQuestions.includes(currentQuestion.id.toString())
    : false;

  // ─── Focus empty state ───
  if (currentFocus <= 0) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <FocusIndicator
          description="Ресурс фокуса исчерпан. Вы можете восстановить его за Crypto или подождать."
          crypto={crypto}
          buyFocus={buyFocus}
          onVisitTavern={() => setCurrentView('tavern')}
        />
      </div>
    );
  }

  if (showSessionSummary) {
    return (
      <div className="arena-main" style={{ justifyContent: 'center', alignItems: 'center', background: 'var(--bg-deepwell)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '40px 28px' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.2em', color: 'var(--teal)', fontWeight: 700 }}>СЕССИЯ ЗАВЕРШЕНА</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 52, fontWeight: 700, color: 'var(--amber)', lineHeight: 1 }}>
            {totalRounds}<span style={{ fontSize: 24, color: 'var(--ink-04)' }}>/{totalRounds}</span>
          </div>
          <div className="kv-grid" style={{ width: '100%', maxWidth: 260, gap: '6px 16px' }}>
            <span className="k">Раунды</span><span className="v teal">{totalRounds}</span>
            <span className="k">XP за сессию</span><span className="v amber">+{sessionXP}</span>
            <span className="k">Провалы</span>
            <span className="v" style={{ color: sessionFails > 0 ? 'var(--rust)' : 'var(--teal)' }}>{sessionFails}</span>
            <span className="k">Процент успеха</span>
            <span className="v">{Math.round(((totalRounds - sessionFails) / totalRounds) * 100)}%</span>
          </div>
          <button className="cta-jumbo" onClick={onRestartSession} style={{ marginTop: 8 }}>
            Новая сессия <span className="arrow">›</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="arena-main">

      {/* ─── qbar ─── */}
      <div className="qbar corner-ticks">
        <div>
          <div className="qmeta">
            <span className="cat">▣ {currentQuestion?.topic ?? '—'}</span>
            <span className="div">/</span>
            <span>Q № {currentQuestion?.id ?? '—'} · L {currentQuestion?.minLevel ?? '?'}</span>
            <span className="div">/</span>
            <span>−1 ⚡ отправка</span>
            {!isCleared && (
              <>
                <span className="div">/</span>
                <span style={{ color: 'var(--orchid)' }}>первое прохождение · +50 ◈</span>
              </>
            )}
          </div>
          <div className="q">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{currentQuestion?.question ?? 'Загрузка...'}</ReactMarkdown>
          </div>

          {/* Hint button inside qbar below question text */}
          {!evaluation && currentQuestion && (
            <div style={{ marginTop: 12 }}>
              {!hintText ? (
                <button
                  className="btn btn-xs btn-ghost"
                  onClick={handleGetHint}
                  disabled={isHintLoading || isAnalyzing}
                  style={{
                    fontFamily: 'var(--font-mono)', fontSize: 10,
                    color: 'var(--amber)', borderColor: 'var(--amber-dim)', background: 'var(--amber-bed)',
                    padding: '5px 10px', borderRadius: 'var(--r-sm)',
                    opacity: (isHintLoading || isAnalyzing) ? 0.6 : 1,
                  }}
                >
                  {isHintLoading ? (
                    <><span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}><Icons.Spinner /></span> Думаем...</>
                  ) : (
                    <><Icons.Brain /> Получить подсказку</>
                  )}
                </button>
              ) : (
                <div style={{
                  background: 'linear-gradient(90deg, color-mix(in srgb, var(--bg-01) 35%, transparent), var(--bg-02))',
                  border: '1px solid var(--amber-faint)', borderLeft: '3px solid var(--amber)',
                  borderRadius: 'var(--r-sm)', padding: '11px 14px',
                  fontSize: 13, color: 'var(--ink-02)', lineHeight: 1.5,
                  boxShadow: '0 0 12px var(--amber-glow)',
                }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--amber)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: 4 }}>
                    <Icons.Brain /> НАВОДЯЩАЯ ПОДСКАЗКА
                  </div>
                  {hintText}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="stamps">
          {pressureModeEnabled && timeLeft !== null && (
            <span className={`stamp ${timeLeft <= 15 ? 'crit' : timeLeft <= 30 ? 'warn' : 'property'}`} style={{ animation: timeLeft <= 15 ? 'blink 0.8s steps(2) infinite' : undefined }}>
              {timeLeft === 0 ? 'TIME UP' : `PRESSURE · 00:${timeLeft.toString().padStart(2, '0')}`}
            </span>
          )}
          {isCleared && <span className="stamp approved">CLEARED</span>}
        </div>
      </div>

      {/* ─── Answer + Results Stage ─── */}
      <div className="answer-stage" style={{ gridTemplateColumns: '1fr' }}>
        
        {/* Editor or Result feedback */}
        {!evaluation ? (
          <div className="editor" style={{ borderRight: 'none' }}>
            <div className="editor-tab">
              <span className="tab on">▣ ТЕКСТ</span>
              <span className="tab">▷ ГОЛОС</span>
              <span className="grow" />
              <span className="stat">{userAnswer.length} симв.</span>
            </div>
            
            <VoiceTextarea
              value={userAnswer}
              onChangeValue={setUserAnswer}
              placeholder="Напишите ответ на русском или английском...
              
Советы:
• Объясни концепт своими словами
• Добавь конкретный пример кода или сценарий
• Укажи trade-offs и альтернативы"
              disabled={isAnalyzing}
              containerStyle={{ flex: 1, display: 'flex', flexDirection: 'column' }}
              style={{ flex: 1, minHeight: '100%', resize: 'none' }}
              className="field vault-input"
            />
            
            <div className="editor-actions">
              <div className="meter">
                <div className="row"><span className="dot" /><span>Oracle · Groq · llama-3.3-70b</span></div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 16, position: 'relative', zIndex: 2 }}>
            {/* Score reveal */}
            <div className="score-reveal" style={{ borderColor: evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal-dim)' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'var(--amber-dim)' : 'var(--rust-dim)' }}>
              <div className="kh" style={{ color: evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal)' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'var(--amber)' : 'var(--rust)' }}>
                ВЕРДИКТ ORACLE
              </div>
              <div className="num" style={{ color: evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal)' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'var(--amber)' : 'var(--rust)' }}>
                {evaluation.score}
              </div>
              <div className="tier" style={{ color: evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal)' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'var(--amber)' : 'var(--rust)' }}>
                {evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'EXCELLENT · APPROVED' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'ACCEPTABLE · PASS' : 'FAILED · ARCHIVED'}
              </div>
            </div>

            {/* User Answer */}
            {userAnswer && (
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.15em', color: 'var(--ink-05)', textTransform: 'uppercase', marginBottom: 6 }}>ВАШ ОТВЕТ</div>
                <div style={{ fontSize: 13, color: 'var(--ink-02)', lineHeight: 1.65, padding: '10px 12px', background: 'var(--bg-deepwell)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', whiteSpace: 'pre-wrap' }}>
                  {userAnswer}
                </div>
              </div>
            )}

            {/* Oracle Feedback */}
            <div style={{ background: 'var(--bg-00)', border: '1px solid var(--line)', borderLeft: `3px solid ${evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal)' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'var(--amber)' : 'var(--rust)'}`, borderRadius: 'var(--r-md)', padding: '14px 18px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--ink-04)', fontWeight: 700, marginBottom: 8 }}>
                ● ОТЗЫВ ORACLE
              </div>
              <div className="markdown-body" style={{ fontFamily: 'var(--font-sans)', fontSize: 14.5, color: 'var(--ink-01)', lineHeight: 1.65 }}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{evaluation.feedback}</ReactMarkdown>
              </div>
            </div>

            {/* Tech Lead Explanation */}
            {mentorExplanation && (
              <div style={{ background: 'linear-gradient(180deg, color-mix(in srgb, var(--bg-01) 25%, transparent), var(--bg-01))', border: '1px solid var(--amber-faint)', borderLeft: '3px solid var(--amber)', borderRadius: 'var(--r-md)', padding: '14px 18px', boxShadow: '0 0 14px var(--amber-glow)' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--amber)', fontWeight: 700, marginBottom: 8 }}>
                  ● ОБЪЯСНЕНИЕ TECH LEAD
                </div>
                <div className="markdown-body" style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--ink-02)', lineHeight: 1.65 }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{mentorExplanation}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Bottom Action ─── */}
      <div className="arena-action" style={{ gridTemplateColumns: !evaluation ? '1fr auto auto auto' : '1fr auto' }}>
        <div className="progress">
          <div className="pl">
            <span>РАУНД <b>{currentRound} / {totalRounds}</b></span>
            <span>·</span>
            <span>XP СЕССИИ <b className="teal">+{sessionXP}</b></span>
            {sessionFails > 0 && (
              <><span>·</span><span className="rust" style={{ color: 'var(--rust)' }}>ПРОВАЛЫ <b>{sessionFails}</b></span></>
            )}
          </div>
          <div className="track" style={{ width: 200 }}><div className="fill" style={{ width: `${((currentRound - 1) / totalRounds) * 100}%` }} /></div>
        </div>

        {!evaluation ? (
          <>
            <button className="btn btn-ghost btn-tall" style={{ flexShrink: 0 }} onClick={skipCurrentQuestion} disabled={isAnalyzing || isHintLoading}>
              пропустить · −0.5 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            </button>
            <button className="btn btn-tall" style={{ flexShrink: 0, color: 'var(--rust)', borderColor: 'var(--rust-dim)', background: 'var(--rust-bed)' }} onClick={handleIDontKnow} disabled={isAnalyzing || isHintLoading}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/></svg>
              Я не знаю
            </button>
            <button className="cta-jumbo" style={{ flex: 1, justifyContent: 'center' }} onClick={handleEvaluate} disabled={isAnalyzing || isHintLoading || !userAnswer.trim()}>
              {isAnalyzing ? 'Oracle анализирует...' : 'Отправить Oracle'} {!isAnalyzing && <span className="arrow">›</span>}
            </button>
          </>
        ) : (
          <button className="cta-jumbo" style={{ flex: 1, justifyContent: 'center' }} onClick={handleClaim}>
            Забрать EXP и дальше <span className="arrow">›</span>
          </button>
        )}
      </div>

    </div>
  );
};

// ─────────────────────────────────────────────
// Main export — wires panels
// ─────────────────────────────────────────────
export const ArenaPage = () => {
  const defaultSessionRounds = useGameStore(s => s.defaultSessionRounds);
  const [totalRounds, setTotalRounds] = useState<number>(() => defaultSessionRounds ?? 8);
  const [currentRound, setCurrentRound] = useState(1);
  const [sessionXP, setSessionXP] = useState(0);
  const [sessionFails, setSessionFails] = useState(0);
  const [showSessionSummary, setShowSessionSummary] = useState(false);

  const faction = useGameStore(s => s.faction);
  const selectedCategories = useGameStore(s => s.selectedCategories);
  const setSelectedCategories = useGameStore(s => s.actions.setSelectedCategories);

  useEffect(() => {
    if (faction && selectedCategories.length === 0) {
      const cats = FACTION_CATS[faction as keyof typeof FACTION_CATS] ?? [];
      if (cats.length > 0) {
        setSelectedCategories(cats);
      }
    }
  }, [faction, selectedCategories, setSelectedCategories]);

  const {
    isAnalyzing,
    evaluation,
    error: oracleError,
    expInfo,
    handleEvaluate,
    handleClaim,
    isHintLoading,
    hintText,
    handleGetHint,
    handleIDontKnow
  } = useEvaluateAnswer();
  
  const mentorExplanation = useSessionStore(s => s.mentorExplanation);

  const handleClaimWithSession = () => {
    const xpGained = expInfo?.finalExp ?? 0;
    const isFail = (evaluation?.score ?? 101) < SCORE_ACCEPTABLE_THRESHOLD;
    handleClaim();
    setSessionXP(prev => prev + xpGained);
    if (isFail) setSessionFails(prev => prev + 1);
    if (currentRound >= totalRounds) {
      setShowSessionSummary(true);
    } else {
      setCurrentRound(prev => prev + 1);
    }
  };

  const handleRestartSession = () => {
    setCurrentRound(1);
    setSessionXP(0);
    setSessionFails(0);
    setShowSessionSummary(false);
  };

  return (
    <PanelLayout
      leftLabel="Arena · Управление"
      rightLabel="Oracle · Результаты"
      left={
        <ArenaLeft
          totalRounds={totalRounds}
          currentRound={currentRound}
          onSetTotalRounds={setTotalRounds}
        />
      }
      right={
        <ArenaRight
          isAnalyzing={isAnalyzing}
          evaluation={evaluation}
          expInfo={expInfo}
          oracleError={oracleError}
        />
      }
    >
      <ArenaCenter
        isAnalyzing={isAnalyzing}
        evaluation={evaluation}
        handleEvaluate={handleEvaluate}
        handleClaim={handleClaimWithSession}
        mentorExplanation={mentorExplanation}
        isHintLoading={isHintLoading}
        hintText={hintText}
        handleGetHint={handleGetHint}
        handleIDontKnow={handleIDontKnow}
        currentRound={currentRound}
        totalRounds={totalRounds}
        sessionXP={sessionXP}
        sessionFails={sessionFails}
        showSessionSummary={showSessionSummary}
        onRestartSession={handleRestartSession}
      />
    </PanelLayout>
  );
};
