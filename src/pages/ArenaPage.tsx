import { Icons } from '../shared/ui/Icons';
import { useRef, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';
import { SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD } from '../shared/constants/economy';
import { ROLES } from '../shared/constants/roles';
import { SKILLS_CONFIG } from '../entities/skills';
import { useGameStore } from '../shared/store/useGameStore';
import { selectCurrentFocus } from '../entities/economy/model/economySlice';
import { selectCurrentQuestion } from '../entities/player/model/playerSlice';

import { useEvaluateAnswer } from '../features/evaluate-answer/model/useEvaluateAnswer';
import { FocusIndicator } from '../entities/economy/ui/FocusIndicator';
import { CategorySelector } from '../features/toggle-category/ui/CategorySelector';

// ─────────────────────────────────────────────
// Left panel — controls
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
    <div className="scroll" style={{ padding: '12px 14px' }}>

      {/* Session config */}
      <div className="rail-card">
        <div className="rt">
          <span>SESSION · ROUNDS</span>
          <span className="grow" />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: currentRound > 1 ? 'var(--teal)' : 'var(--ink-04)' }}>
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

      {/* Pressure mode — with warning-stripes when armed */}
      <div className="rail-card" style={{ borderLeft: pressureModeEnabled ? '3px solid var(--rust)' : '3px solid transparent', padding: 0, overflow: 'hidden' }}>
        {pressureModeEnabled && <div className="warning-stripes thin" />}
        <div style={{ padding: '11px 13px' }}>
          <div className="rt" style={{ marginBottom: 8 }}>
            <span style={{ color: pressureModeEnabled ? 'var(--rust)' : 'var(--ink-04)' }}>
              {pressureModeEnabled ? 'PRESSURE MODE · ARMED · 60s' : 'PRESSURE MODE · OFF'}
            </span>
            <span className="grow" />
            <span className={`dot${pressureModeEnabled ? ' rust live' : ''}`} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-04)', marginBottom: 8 }}>
            {pressureModeEnabled ? '×1.5 rewards · 60s timer active' : 'Enable for stress training & bonus rewards'}
          </div>
          <button onClick={() => setPressureModeEnabled(!pressureModeEnabled)} className={`btn btn-sm ${pressureModeEnabled ? 'btn-rust' : 'btn-ghost'}`} style={{ width: '100%', justifyContent: 'center' }}>
            {pressureModeEnabled ? 'Disarm' : 'Arm Pressure Mode'}
          </button>
        </div>
      </div>

      {/* Target role mode */}
      {activeRole && (
        <div className="rail-card">
          <div className="rt"><span>TARGET MODE</span><span className="grow" /></div>
          <button
            onClick={() => setSelectedCategories(isTargetModeActive ? [] : activeRole.categories)}
            className={`btn btn-sm ${isTargetModeActive ? 'btn-amber' : 'btn-ghost'}`}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {isTargetModeActive ? '★ ' : ''}{activeRole.label}
            {isTargetModeActive ? ' · Active' : ' · Activate'}
          </button>
        </div>
      )}

      {/* Skip + Raid */}
      <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={skipCurrentQuestion}>
        Skip question ›
      </button>

      {raidTickets > 0 ? (
        <button className="btn btn-rust" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} onClick={startRaid}>
          Boss Raid ({raidTickets} tkt available)
        </button>
      ) : (
        <button
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center', marginTop: 4, opacity: 0.6, fontSize: 11 }}
          onClick={() => setCurrentView('tavern')}
        >
          Boss Raid · Buy tickets in Tavern ›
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
  <div className="scroll" style={{ padding: '12px 14px' }}>

    {/* Oracle status — shown only while idle or analyzing (hidden once result is ready) */}
    {!evaluation && (
      <div className="rail-card">
        <div className="rt">
          <span>ORACLE · ANALYSIS</span>
          <span className="grow" />
          <span className={`dot${isAnalyzing ? ' amber live' : ''}`} />
        </div>

        {!isAnalyzing && !oracleError && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {[
              { ts: '--', tag: 'SYS',  msg: 'Oracle · groq · llama-3.3-70b' },
              { ts: '--', tag: 'SYS',  msg: 'Awaiting response deployment' },
              { ts: '--', tag: 'INFO', msg: 'Submit answer to begin analysis' },
            ].map((l, i) => (
              <div key={i} className="log sys" style={{ opacity: 0.6 }}>
                <span className="ts">{l.ts}</span>
                <span className="tag">{l.tag}</span>
                <span className="msg">{l.msg}</span>
              </div>
            ))}
          </div>
        )}

        {isAnalyzing && (
          <div>
            <div className="log sys" style={{ marginBottom: 4 }}>
              <span className="ts">now</span>
              <span className="tag">SYS</span>
              <span className="msg" style={{ animation: 'blink 1.4s steps(2) infinite' }}>Parsing response tokens...</span>
            </div>
            <div className="log sys">
              <span className="ts">···</span>
              <span className="tag">EVAL</span>
              <span className="msg" style={{ color: 'var(--amber)', animation: 'blink 1.4s steps(2) infinite' }}>Oracle analyzing response</span>
            </div>
          </div>
        )}

        {oracleError && (
          <div className="verdict-box crit" style={{ marginTop: 4 }}>
            <div className="k">Error</div>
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
              <span>RUBRIC · 4 DIMENSIONS</span>
              <span className="grow" />
              <span className="dot" style={{ background: 'var(--teal)', width: 6, height: 6 }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
              {[
                { key: 'correctness', label: 'Точность',     weight: '35%', val: evaluation.rubric.correctness },
                { key: 'examples',    label: 'Примеры',      weight: '25%', val: evaluation.rubric.examples },
                { key: 'tradeoffs',   label: 'Компромиссы',  weight: '25%', val: evaluation.rubric.tradeoffs },
                { key: 'depth',       label: 'Глубина',      weight: '15%', val: evaluation.rubric.depth },
              ].map(dim => {
                const pct = dim.val;
                const colorValue = pct >= 85 ? 'var(--teal)' : pct >= 70 ? 'var(--hazard)' : 'var(--rust)';
                const colorDim   = pct >= 85 ? 'var(--teal-dim)' : pct >= 70 ? 'var(--amber-dim)' : 'var(--rust-dim)';
                return (
                  <div key={dim.key} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9.5 }}>
                      <span style={{ color: 'var(--ink-02)', fontWeight: 600 }}>{dim.label} <span style={{ color: 'var(--ink-05)', fontWeight: 400 }}>({dim.weight})</span></span>
                      <span style={{ color: colorValue, fontWeight: 700 }}>{pct}%</span>
                    </div>
                    <div style={{ height: 8, background: 'var(--bg-deepwell)', border: '1px solid var(--line-soft)', borderRadius: 'var(--r-sm)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${colorDim}, ${colorValue})`, transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* EXP info */}
        {expInfo && expInfo.multiplier > 1 && (
          <div className="rail-card">
            <div className="rt"><span>EXP BREAKDOWN</span></div>
            <div className="kv-grid">
              <span className="k">Base</span><span className="v">{expInfo.baseExp} xp</span>
              {matrixExpBonus > 0 && (
                <>
                  <span className="k" style={{ color: 'var(--amber)', paddingLeft: 8 }}>↳ Matrix skills</span>
                  <span className="v amber">+{(matrixExpBonus * 100).toFixed(0)}%</span>
                </>
              )}
              <span className="k">Multiplier</span><span className="v amber">×{expInfo.multiplier.toFixed(2)}</span>
              <span className="k">Total</span><span className="v teal">+{expInfo.finalExp} xp</span>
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
  isAnalyzing, evaluation, oracleError, handleEvaluate, handleClaim, mentorExplanation,
  isHintLoading, hintText, hintError, handleGetHint, handleIDontKnow,
  currentRound, totalRounds, sessionXP, sessionFails, showSessionSummary, onRestartSession,
}: {
  isAnalyzing: boolean;
  evaluation: ReturnType<typeof useEvaluateAnswer>['evaluation'];
  oracleError: string | null;
  handleEvaluate: () => void;
  handleClaim: () => void;
  mentorExplanation: string | null;
  isHintLoading: boolean;
  hintText: string | null;
  hintError: string | null;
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* qbar — question + meta */}
      <div style={{
        padding: '14px 22px 12px',
        borderBottom: '1px solid var(--bg-00)',
        boxShadow: 'inset 0 -1px 0 var(--line-soft)',
        background: 'linear-gradient(180deg, var(--bg-01), var(--bg-deepwell))',
        flexShrink: 0,
      }}>
        {/* Meta row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <span className="pill-tag amber">{currentQuestion?.topic ?? '—'}</span>
          <span className="pill-tag">Tier {currentQuestion?.minLevel ?? '?'}</span>
          {isCleared
            ? <span className="stamp approved" style={{ fontSize: 8, padding: '1px 6px', transform: 'rotate(-2deg)' }}>Cleared</span>
            : <span className="stamp" style={{ fontSize: 8, padding: '1px 6px', transform: 'rotate(-1deg)', color: 'var(--orchid)', borderColor: 'var(--orchid)' }}>First Clear +50</span>
          }
          <span style={{ flex: 1 }} />
          {pressureModeEnabled && timeLeft !== null && (
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
              color: timeLeft <= 15 ? 'var(--rust)' : timeLeft <= 30 ? 'var(--hazard)' : 'var(--ink-03)',
              letterSpacing: '0.12em',
              animation: timeLeft <= 15 ? 'blink 0.8s steps(2) infinite' : undefined,
            }}>
              {timeLeft === 0 ? 'TIME UP' : `${timeLeft}s`}
            </span>
          )}
        </div>

        {/* Question text */}
        <div style={{
          fontFamily: 'var(--font-sans)', fontSize: 17, fontWeight: 500,
          lineHeight: 1.4, color: 'var(--ink-00)', letterSpacing: '-0.005em',
          maxWidth: '80ch',
        }}>
          {currentQuestion?.question ?? 'Loading question...'}
        </div>

        {/* Hint Section */}
        {!evaluation && currentQuestion && (
          <div style={{ marginTop: 12 }}>
            {!hintText ? (
              <button
                className="btn btn-xs btn-ghost"
                onClick={handleGetHint}
                disabled={isHintLoading || isAnalyzing}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  color: 'var(--amber)',
                  borderColor: 'var(--amber-dim)',
                  background: 'var(--amber-bed)',
                  padding: '5px 10px',
                  borderRadius: 'var(--r-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                  opacity: (isHintLoading || isAnalyzing) ? 0.6 : 1,
                }}
              >
                {isHintLoading ? (
                  <>
                    <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}><Icons.Spinner /></span>
                    Думаем над подсказкой...
                  </>
                ) : (
                  <><Icons.Brain /> Получить подсказку</>
                )}
              </button>
            ) : (
              <div style={{
                background: 'linear-gradient(90deg, color-mix(in srgb, var(--bg-01) 35%, transparent), var(--bg-02))',
                border: '1px solid var(--amber-faint)',
                borderLeft: '3px solid var(--amber)',
                borderRadius: 'var(--r-sm)',
                padding: '11px 14px',
                fontSize: 13,
                color: 'var(--ink-02)',
                lineHeight: 1.5,
                boxShadow: '0 0 12px var(--amber-glow)',
              }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--amber)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: 4 }}>
                  <Icons.Brain /> НАВОДЯЩАЯ ПОДСКАЗКА
                </div>
                {hintText}
              </div>
            )}
            {hintError && (
              <div style={{ color: 'var(--rust)', fontSize: 11, marginTop: 4 }}>
                {hintError}
              </div>
            )}
          </div>
        )}

        {pressureModeEnabled && <div className="warning-stripes thin" style={{ marginTop: 10, marginLeft: -22, marginRight: -22, opacity: 0.6 }} />}
      </div>

      {/* Session strip */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
        padding: '5px 22px', borderBottom: '1px solid var(--line-soft)',
        background: 'var(--bg-02)', fontFamily: 'var(--font-mono)', fontSize: 9.5,
      }}>
        <span style={{ color: 'var(--ink-05)' }}>ROUND</span>
        <span style={{ color: 'var(--amber)', fontWeight: 700 }}>{currentRound}<span style={{ color: 'var(--ink-05)', fontWeight: 400 }}>/{totalRounds}</span></span>
        <span style={{ color: 'var(--line-soft)' }}>·</span>
        <span style={{ color: 'var(--ink-05)' }}>XP</span>
        <span style={{ color: 'var(--teal)', fontWeight: 700 }}>+{sessionXP}</span>
        {sessionFails > 0 && (
          <><span style={{ color: 'var(--line-soft)' }}>·</span>
          <span style={{ color: 'var(--rust)', fontWeight: 700 }}>FAILS {sessionFails}</span></>
        )}
        <span style={{ flex: 1 }} />
        <div style={{ width: 56, height: 3, background: 'var(--bg-deepwell)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${((currentRound - 1) / totalRounds) * 100}%`, background: 'var(--teal)', transition: 'width 0.5s ease' }} />
        </div>
      </div>

      {/* Answer area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
        {showSessionSummary ? (
          /* Session complete overlay */
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 28px', gap: 24 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.2em', color: 'var(--teal)', fontWeight: 700 }}>SESSION COMPLETE</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 52, fontWeight: 700, color: 'var(--amber)', lineHeight: 1 }}>
              {totalRounds}<span style={{ fontSize: 24, color: 'var(--ink-04)' }}>/{totalRounds}</span>
            </div>
            <div className="kv-grid" style={{ width: '100%', maxWidth: 260, gap: '6px 16px' }}>
              <span className="k">Rounds</span><span className="v teal">{totalRounds}</span>
              <span className="k">Session XP</span><span className="v amber">+{sessionXP}</span>
              <span className="k">Fails</span>
              <span className="v" style={{ color: sessionFails > 0 ? 'var(--rust)' : 'var(--teal)' }}>{sessionFails}</span>
              <span className="k">Pass rate</span>
              <span className="v">{Math.round(((totalRounds - sessionFails) / totalRounds) * 100)}%</span>
            </div>
            <button className="cta-jumbo" onClick={onRestartSession} style={{ marginTop: 8 }}>
              New Session <span className="arrow">›</span>
            </button>
          </div>
        ) : !evaluation ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 22px', gap: 12, overflow: 'auto' }}>

            {/* Editor tab bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
              {[
                { label: '▣ TYPED', active: true },
                { label: '▷ VOICE', active: false },
                { label: '{ } CODE', active: false },
              ].map(tab => (
                <div key={tab.label} style={{
                  padding: '5px 10px',
                  fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase' as const,
                  color: tab.active ? 'var(--amber)' : 'var(--ink-05)',
                  background: tab.active ? 'var(--amber-bed)' : 'transparent',
                  border: `1px solid ${tab.active ? 'var(--amber-dim)' : 'transparent'}`,
                  borderBottom: tab.active ? '1px solid var(--amber-dim)' : '1px solid var(--line)',
                  borderRadius: tab.active ? 'var(--r-sm) var(--r-sm) 0 0' : 0,
                  fontWeight: tab.active ? 700 : 400,
                }}>
                  {tab.label}
                </div>
              ))}
              <div style={{ flex: 1, borderBottom: '1px solid var(--line)' }} />
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', letterSpacing: '0.06em', borderBottom: '1px solid var(--line)', padding: '5px 0' }}>
                {userAnswer.length} ch
              </div>
            </div>

            {/* Textarea + voice */}
            <VoiceTextarea
              value={userAnswer}
              onChangeValue={setUserAnswer}
              placeholder="Твой ответ..."
              disabled={isAnalyzing}
              containerStyle={{ flex: 1 }}
              style={{ minHeight: 160 }}
            />

            {oracleError && (
              <div className="verdict-box crit" style={{ flexShrink: 0 }}>
                <div className="k">Error</div>
                <div className="v" style={{ color: 'var(--rust)', fontSize: 12 }}>
                  Oracle: {oracleError}
                </div>
              </div>
            )}

            {/* Submit + skip row */}
            <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
              <button
                className="btn btn-ghost btn-tall"
                onClick={skipCurrentQuestion}
                disabled={isAnalyzing || isHintLoading}
                style={{ flexShrink: 0 }}
              >
                skip · −0.5 <Icons.Energy />
              </button>
              
              <button
                className="btn btn-ghost btn-tall"
                onClick={handleIDontKnow}
                disabled={isAnalyzing || isHintLoading}
                style={{
                  flexShrink: 0,
                  color: 'var(--rust)',
                  borderColor: 'var(--rust-dim)',
                  background: 'var(--rust-bed)',
                  transition: '100ms ease',
                  cursor: 'pointer',
                  opacity: (isAnalyzing || isHintLoading) ? 0.6 : 1,
                }}
              >
                <Icons.Help /> Я не знаю
              </button>

              <button
                className="cta-jumbo"
                onClick={handleEvaluate}
                disabled={isAnalyzing || isHintLoading || !userAnswer.trim()}
                style={{ flex: 1, justifyContent: 'center', opacity: (isAnalyzing || isHintLoading || !userAnswer.trim()) ? 0.4 : 1 }}
              >
                {isAnalyzing ? 'Oracle is analyzing...' : 'Submit to Oracle'}
                {!isAnalyzing && <span className="arrow">›</span>}
              </button>
            </div>
          </div>
        ) : (
          /* Result state — feedback + expert explanation in center */
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Score + verdict row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
              <div
                className={`score lg ${evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'ok' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'warn' : 'crit'}`}
                style={{ fontSize: 48, minWidth: 88, padding: '10px 18px', flexShrink: 0 }}
              >
                {evaluation.score}
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' as const, fontWeight: 700,
                  color: evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal)' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'var(--hazard)' : 'var(--rust)',
                  marginBottom: 6 }}>
                  {evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'Excellent · Oracle Approved' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'Acceptable · Pass' : 'Failed · Answer Archived'}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {evaluation.score >= SCORE_PERFECT_THRESHOLD
                    ? <span className="stamp approved" style={{ fontSize: 9 }}>Graded</span>
                    : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD
                      ? <span className="stamp warn" style={{ fontSize: 9 }}>Pass</span>
                      : <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--rust)', letterSpacing: '0.08em' }}>Saved to Archive · refactor for +10 ◈</span>
                  }
                </div>
              </div>
            </div>

            {/* Your Answer */}
            <div style={{
              background: 'var(--bg-03)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--r-md)',
              padding: '14px 18px',
              flexShrink: 0,
            }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', fontWeight: 700, marginBottom: 8 }}>
                ● YOUR ANSWER
              </div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 13.5, color: 'var(--ink-02)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {userAnswer}
              </div>
            </div>

            {/* Oracle Feedback — always visible, prominent */}
            <div style={{
              background: 'var(--bg-00)',
              border: '1px solid var(--line)',
              borderLeft: `3px solid ${evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal)' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'var(--hazard)' : 'var(--rust)'}`,
              borderRadius: 'var(--r-md)',
              padding: '14px 18px',
              flexShrink: 0,
            }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--ink-04)', fontWeight: 700, marginBottom: 8 }}>
                ● ORACLE FEEDBACK
              </div>
              <div className="markdown-body" style={{ fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink-01)', lineHeight: 1.65 }}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{evaluation.feedback}</ReactMarkdown>
              </div>
            </div>

            {/* Expert explanation — the main educational block */}
            {mentorExplanation && (
              <div style={{
                background: 'linear-gradient(180deg, color-mix(in srgb, var(--bg-01) 25%, transparent), var(--bg-01))',
                border: '1px solid var(--amber-faint)',
                borderLeft: '3px solid var(--amber)',
                borderRadius: 'var(--r-md)',
                padding: '14px 18px',
                flexShrink: 0,
                boxShadow: '0 0 14px var(--amber-glow)',
              }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--amber)', fontWeight: 700, marginBottom: 8 }}>
                  ● TECH LEAD'S EXPLANATION
                </div>
                <div className="markdown-body" style={{ fontFamily: 'var(--font-sans)', fontSize: 14.5, color: 'var(--ink-02)', lineHeight: 1.7 }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{mentorExplanation}</ReactMarkdown>
                </div>
              </div>
            )}

            {/* Claim */}
            <button className="cta-jumbo" onClick={handleClaim} style={{ alignSelf: 'flex-start', flexShrink: 0 }}>
              Claim EXP &amp; Next <span className="arrow">›</span>
            </button>
          </div>
        )}
      </div>

      {/* Oracle panel proxy — pass state to right */}
      {/* State is passed via prop-drilling through ArenaPage */}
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

  const {
    isAnalyzing,
    evaluation,
    error: oracleError,
    expInfo,
    handleEvaluate,
    handleClaim,
    isHintLoading,
    hintText,
    hintError,
    handleGetHint,
    handleIDontKnow
  } = useEvaluateAnswer();
  
  const mentorExplanation = useGameStore(s => s.mentorExplanation);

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
      leftLabel="Arena · Controls"
      rightLabel="Oracle · Results"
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
        oracleError={oracleError}
        handleEvaluate={handleEvaluate}
        handleClaim={handleClaimWithSession}
        mentorExplanation={mentorExplanation}
        isHintLoading={isHintLoading}
        hintText={hintText}
        hintError={hintError}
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
