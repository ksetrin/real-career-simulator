import { Icons } from '../shared/ui/Icons';
/* eslint-disable react-hooks/purity */
import { useRef, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import { VoiceTextarea } from '../features/voice-input/ui/VoiceTextarea';
import { TECH_DEBT_THRESHOLD, SCORE_PERFECT_THRESHOLD, SCORE_ACCEPTABLE_THRESHOLD, MAX_FOCUS_CAPACITY, EXP_PER_LEVEL } from '../shared/constants/economy';
import { ROLES } from '../shared/constants/roles';
import { CATEGORY_LABELS } from '../shared/constants';
import { SKILLS_CONFIG } from '../entities/skills';
import { useGameStore } from '../shared/store/useGameStore';
import { selectCurrentFocus } from '../entities/economy/model/economySlice';
import { selectCurrentQuestion } from '../entities/player/model/playerSlice';
import { selectTechDebt } from '../entities/archive/model/archiveSlice';
import { useEvaluateAnswer } from '../features/evaluate-answer/model/useEvaluateAnswer';
import { FocusIndicator } from '../entities/economy/ui/FocusIndicator';
import { getCurrentEvent } from '../entities/player/lib/weeklyEvent';
import { CategorySelector } from '../features/toggle-category/ui/CategorySelector';
import type { Skills, Offer, ArchiveEntry } from '../shared/types';

// ─────────────────────────────────────────────
// Left panel — controls
// ─────────────────────────────────────────────
const ArenaLeft = ({ evaluation }: { evaluation: ReturnType<typeof useEvaluateAnswer>['evaluation'] }) => {
  const targetRole          = useGameStore(s => s.targetRole);
  const pressureModeEnabled = useGameStore(s => s.pressureModeEnabled);
  const selectedCategories  = useGameStore(s => s.selectedCategories);
  const raidTickets         = useGameStore(s => s.raidTickets);
  const currentFocus        = useGameStore(selectCurrentFocus);
  const currentQuestion     = useGameStore(selectCurrentQuestion);
  const clearedQuestions    = useGameStore(s => s.clearedQuestions);
  const archiveLogs         = useGameStore(s => s.archiveLogs) as ArchiveEntry[];

  const setPressureModeEnabled = useGameStore(s => s.actions.setPressureModeEnabled);
  const setSelectedCategories  = useGameStore(s => s.actions.setSelectedCategories);
  const startRaid              = useGameStore(s => s.actions.startRaid);
  const skipCurrentQuestion    = useGameStore(s => s.actions.skipCurrentQuestion);
  const setCurrentView         = useGameStore(s => s.actions.setCurrentView);

  const activeRole = ROLES.find(r => r.id === targetRole) ?? null;
  const isTargetModeActive = activeRole
    ? activeRole.categories.every(c => selectedCategories.includes(c)) && selectedCategories.length === activeRole.categories.length
    : false;

  const isCleared = currentQuestion
    ? clearedQuestions.includes(currentQuestion.id.toString())
    : false;

  return (
    <div className="scroll" style={{ padding: '12px 14px' }}>

      {/* Question meta */}
      {currentQuestion && (
        <div className="rail-card">
          <div className="rt"><span>CURRENT · QUESTION</span><span className="grow" /></div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' as const, marginBottom: 6 }}>
            {currentQuestion.topic}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
            <span className="pill-tag">Tier {currentQuestion.minLevel}</span>
            {isCleared
              ? <span className="pill-tag teal">Cleared</span>
              : <span className="pill-tag amber">First Clear +50</span>
            }
          </div>
        </div>
      )}

      {/* Rubric Widget */}
      {currentQuestion && (
        <div className="rail-card">
          <div className="rt">
            <span>RUBRIC · 4 DIMENSIONS</span>
            <span className="grow" />
            <span className="dot" style={{ background: evaluation?.rubric ? 'var(--teal)' : 'var(--ink-05)', width: 6, height: 6 }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
            {[
              { key: 'correctness', label: 'Точность', weight: '35%', val: evaluation?.rubric?.correctness },
              { key: 'examples', label: 'Примеры', weight: '25%', val: evaluation?.rubric?.examples },
              { key: 'tradeoffs', label: 'Компромиссы', weight: '25%', val: evaluation?.rubric?.tradeoffs },
              { key: 'depth', label: 'Глубина', weight: '15%', val: evaluation?.rubric?.depth },
            ].map(dim => {
              const hasVal = typeof dim.val === 'number';
              const percent = typeof dim.val === 'number' ? dim.val : 0;
              const colorValue = percent >= 85 ? 'var(--teal)' : percent >= 70 ? 'var(--hazard)' : 'var(--rust)';
              const colorDim = percent >= 85 ? 'var(--teal-dim)' : percent >= 70 ? 'var(--amber-dim)' : 'var(--rust-dim)';

              return (
                <div key={dim.key} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-03)' }}>
                    <span style={{ color: 'var(--ink-02)', fontWeight: 600 }}>{dim.label} <span style={{ color: 'var(--ink-05)', fontWeight: 400 }}>({dim.weight})</span></span>
                    <span style={{ color: hasVal ? colorValue : 'var(--ink-05)', fontWeight: 700 }}>
                      {hasVal ? `${dim.val}%` : '——'}
                    </span>
                  </div>
                  <div style={{
                    height: 8,
                    background: hasVal ? 'var(--bg-deepwell)' : 'transparent',
                    border: hasVal ? '1px solid var(--line-soft)' : '1px dashed var(--line)',
                    borderRadius: 'var(--r-sm)',
                    overflow: 'hidden',
                    position: 'relative'
                  }}>
                    {hasVal && (
                      <div style={{
                        height: '100%',
                        width: `${percent}%`,
                        background: `linear-gradient(90deg, ${colorDim}, ${colorValue})`,
                        transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
                      }} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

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

      {/* Focus meter */}
      <div className="rail-card">
        <div className="rt">
          <span>FOCUS</span>
          <span className="grow" />
          <span className={`pill${currentFocus < 5 ? ' rust' : ''}`} style={{ color: currentFocus < 5 ? 'var(--rust)' : 'var(--amber)', borderColor: currentFocus < 5 ? 'var(--rust-dim)' : 'var(--amber-faint)', background: currentFocus < 5 ? 'var(--rust-bed)' : 'var(--amber-bed)' }}>
            {currentFocus} ep
          </span>
        </div>
        <div className={`track${currentFocus < 5 ? ' rust' : ''}`}>
          <div className="fill" style={{ width: `${(currentFocus / MAX_FOCUS_CAPACITY) * 100}%` }} />
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', marginTop: 4 }}>
          {currentFocus} / {MAX_FOCUS_CAPACITY} · −1 ep per answer · +1 every 4h
        </div>
      </div>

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

      {/* SRS · Review Queue */}
      {(() => {
        const candidates = archiveLogs
          .filter(e => e.score < 75 && !e.refactored && e.type !== 'raid')
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 3);
        if (candidates.length === 0) return null;
        return (
          <div className="rail-card" style={{ marginTop: 4 }}>
            <div className="rt">
              <span>SRS · REVIEW QUEUE</span>
              <span className="grow" />
              <span style={{ color: 'var(--rust)', fontFamily: 'var(--font-mono)', fontSize: 9 }}>{candidates.length} pending</span>
            </div>
            {candidates.map((c: ArchiveEntry) => {
              const age = Math.floor((Date.now() - new Date(c.date).getTime()) / 86400000);
              const label = (c.title ?? '').length > 35 ? (c.title ?? '').slice(0, 35) + '…' : (c.title ?? '');
              return (
                <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '28px 1fr auto', gap: 8, alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--line-soft)' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: age > 2 ? 'var(--rust)' : 'var(--hazard)', textAlign: 'center' as const }}>{age > 0 ? `-${age}d` : '0h'}</span>
                  <span style={{ fontSize: 11, color: 'var(--ink-02)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{label}</span>
                  <span className={`score sm ${c.score >= 75 ? 'warn' : 'crit'}`}>{c.score}</span>
                </div>
              );
            })}
          </div>
        );
      })()}

    </div>
  );
};

// ─────────────────────────────────────────────
// Right panel — Oracle results
// ─────────────────────────────────────────────
const ArenaRight = ({
  isAnalyzing, evaluation, expInfo, mentorExplanation, techDebt, oracleError, onClaim, skills, currentQuestion,
}: {
  isAnalyzing:        boolean;
  evaluation:         ReturnType<typeof useEvaluateAnswer>['evaluation'];
  expInfo:            ReturnType<typeof useEvaluateAnswer>['expInfo'];
  mentorExplanation:  string | null;
  techDebt:           number;
  oracleError:        string | null;
  onClaim:            () => void;
  skills:             Skills;
  currentQuestion:    ReturnType<typeof selectCurrentQuestion>;
}) => {
  const activeOffer         = useGameStore(s => s.activeOffer) as Offer | null;
  const pressureModeEnabled = useGameStore(s => s.pressureModeEnabled);
  const unlockedSkills      = useGameStore(s => s.unlockedSkills);
  const event               = getCurrentEvent();

  const matrixExpBonus = SKILLS_CONFIG
    .filter(s => s.effect.type === 'EXP_BOOST' && unlockedSkills.includes(s.id))
    .reduce((acc, s) => acc + s.effect.value, 0);

  return (
  <div className="scroll" style={{ padding: '12px 14px' }}>

    <div className="instruction">
      <div className="lbl">▸ How Arena Works</div>
      <div className="body">
        Отвечай на вопросы → Oracle оценивает → получаешь <em>EXP + Gold</em>. Ответы с оценкой &lt; 90 создают <em>Tech Debt</em> через 24h. Держи фокус на слабых категориях — они блокируют рост.
      </div>
    </div>

    {/* Oracle status */}
    <div className="rail-card">
      <div className="rt">
        <span>ORACLE · ANALYSIS</span>
        <span className="grow" />
        <span className={`dot${isAnalyzing ? ' amber live' : evaluation ? ' teal' : ''}`} />
      </div>

      {!evaluation && !isAnalyzing && !oracleError && (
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

    {evaluation && (
      <>
        {/* Score */}
        <div className="rail-card">
          <div className="rt"><span>VERDICT</span><span className="grow" /></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <span
              className={`score lg ${evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'ok' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'warn' : 'crit'}`}
            >
              {evaluation.score}
            </span>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase' as const, marginBottom: 2,
                color: evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'var(--teal)' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'var(--hazard)' : 'var(--rust)' }}>
                {evaluation.score >= SCORE_PERFECT_THRESHOLD ? 'Excellent' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? 'Acceptable' : 'Failed'}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: 'var(--ink-05)', letterSpacing: '0.06em' }}>
                {evaluation.score >= SCORE_PERFECT_THRESHOLD ? '+50 ₿ first-clear / +5 ₿ repeat' : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD ? '+2 ◈' : '0 ◈ · added to debt queue'}
              </div>
            </div>
          </div>
          {/* Stamps */}
          <div style={{ display: 'flex', gap: 8 }}>
            {techDebt >= TECH_DEBT_THRESHOLD
              ? <span className="stamp void" style={{ fontSize: 9, padding: '2px 7px' }}>DEBT LOCKED</span>
              : evaluation.score >= SCORE_PERFECT_THRESHOLD
                ? <span className="stamp approved" style={{ fontSize: 9, padding: '2px 7px' }}>GRADED</span>
                : evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD
                  ? <span className="stamp warn" style={{ fontSize: 9, padding: '2px 7px', transform: 'rotate(-2deg)' }}>PASS</span>
                  : <span style={{ fontSize: 10, color: 'var(--rust)', fontFamily: 'var(--font-mono)' }}>Answer saved to Archive · refactor later</span>
            }
          </div>
        </div>

        {/* Feedback */}
        <div className="rail-card">
          <div className="rt"><span>ORACLE FEEDBACK</span></div>
          <div style={{ fontSize: 12, color: 'var(--ink-02)', lineHeight: 1.55 }}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{evaluation.feedback}</ReactMarkdown>
          </div>
        </div>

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

        {/* Category Mastery */}
        {(() => {
          const catKey = currentQuestion?.category ?? '';
          const catData = skills?.[catKey];
          if (!catData) return null;
          const catLabel = (CATEGORY_LABELS as Record<string, string>)[catKey] ?? catKey;
          const expPct = Math.min(100, Math.round((catData.exp / EXP_PER_LEVEL) * 100));
          return (
            <div className="rail-card">
              <div className="rt"><span>CATEGORY MASTERY</span><span className="grow" /></div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: 'var(--amber)', lineHeight: 1 }}>
                  L{catData.level}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-04)', letterSpacing: '0.1em', textTransform: 'uppercase' as const }}>
                  {catLabel}
                </span>
              </div>
              <div className="track">
                <div className="fill" style={{ width: `${expPct}%` }} />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--ink-05)', marginTop: 4 }}>
                {catData.exp} / {EXP_PER_LEVEL} xp · next level at {EXP_PER_LEVEL} xp
              </div>
            </div>
          );
        })()}

        {/* Loadout · stacked cards */}
        <div className="rail-card">
          <div className="rt"><span>LOADOUT · APPLIED</span><span className="grow" /></div>
          <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 5 }}>
            {activeOffer ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 10px', background: 'var(--amber-bed)', border: '1px solid var(--amber-faint)', borderRadius: 'var(--r-sm)', fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                <span style={{ color: 'var(--amber-dim)', textTransform: 'uppercase' as const }}>▣ {activeOffer.companyName}</span>
                <span style={{ color: 'var(--amber)', fontWeight: 700 }}>×{activeOffer.multipliers.exp.toFixed(2)} xp · ×{activeOffer.multipliers.gold.toFixed(2)} ◈</span>
              </div>
            ) : (
              <div style={{ padding: '7px 10px', background: 'var(--bg-00)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-05)' }}>
                ▣ No contract active
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 10px', background: 'color-mix(in srgb, var(--bg-01) 50%, transparent)', border: '1px solid var(--rust-dim)', borderRadius: 'var(--r-sm)', fontFamily: 'var(--font-mono)', fontSize: 10 }}>
              <span style={{ color: 'var(--hazard)', textTransform: 'uppercase' as const }}>Event · {event.name}</span>
              <span style={{ color: 'var(--hazard)', fontWeight: 700 }}>×{event.cryptoMultiplier.toFixed(1)} ₿</span>
            </div>
            {pressureModeEnabled && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 10px', background: 'var(--rust-bed)', border: '1px solid var(--rust-dim)', borderRadius: 'var(--r-sm)', fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                <span style={{ color: 'var(--amber-dim)', textTransform: 'uppercase' as const }}><Icons.Energy /> Pressure · armed</span>
                <span style={{ color: 'var(--rust)', fontWeight: 700 }}>×1.50 all</span>
              </div>
            )}
          </div>
        </div>

        {/* Reward Projected */}
        {!evaluation && (
          <div className="rail-card">
            <div className="rt"><span>REWARD · PROJECTED</span><span className="grow" /></div>
            <div style={{ background: 'linear-gradient(180deg, var(--bg-01), var(--bg-02))', border: '1px solid var(--amber-faint)', borderRadius: 'var(--r-sm)', padding: '10px 12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '3px 12px', fontFamily: 'var(--font-mono)', fontSize: 10, fontVariantNumeric: 'tabular-nums' as const, color: 'var(--ink-03)' }}>
                <span>base ₿</span><span style={{ color: 'var(--ink-01)' }}>~60</span>
                {activeOffer && <><span>× contract {activeOffer.multipliers.gold.toFixed(2)}</span><span style={{ color: 'var(--ink-01)' }}>~{Math.round(60 * activeOffer.multipliers.gold)}</span></>}
                <span>× event {event.cryptoMultiplier.toFixed(1)}</span><span style={{ color: 'var(--ink-01)' }}>~{Math.round(60 * (activeOffer?.multipliers.gold ?? 1) * event.cryptoMultiplier)}</span>
                {pressureModeEnabled && <><span>× pressure 1.50</span><span style={{ color: 'var(--ink-01)' }}>~{Math.round(60 * (activeOffer?.multipliers.gold ?? 1) * event.cryptoMultiplier * 1.5)}</span></>}
                <span style={{ marginTop: 6, paddingTop: 6, borderTop: '1px dashed var(--line)', color: 'var(--amber)', letterSpacing: '0.1em', textTransform: 'uppercase' as const, fontWeight: 700 }}>final ₿</span>
                <span style={{ marginTop: 6, paddingTop: 6, borderTop: '1px dashed var(--line)', color: 'var(--amber)', fontSize: 13, fontWeight: 700, textShadow: '0 0 6px var(--amber-glow)' }}>
                  +{Math.round(60 * (activeOffer?.multipliers.gold ?? 1) * event.cryptoMultiplier * (pressureModeEnabled ? 1.5 : 1))}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Mentor explanation */}
        {mentorExplanation && (
          <div className="instruction">
            <div className="lbl">Tech Lead's Note</div>
            <div className="body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{mentorExplanation}</ReactMarkdown>
            </div>
          </div>
        )}

        {/* Claim button */}
        <button className="cta-jumbo" style={{ width: '100%', justifyContent: 'center' }} onClick={onClaim}>
          Claim EXP &amp; Next <span className="arrow">›</span>
        </button>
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

      {/* Answer area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
        {!evaluation ? (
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
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink-01)', lineHeight: 1.65 }}>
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
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: 14.5, color: 'var(--ink-02)', lineHeight: 1.7 }}>
                  <ReactMarkdown>{mentorExplanation}</ReactMarkdown>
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
  
  const techDebt          = useGameStore(selectTechDebt);
  const mentorExplanation = useGameStore(s => s.mentorExplanation);
  const skills            = useGameStore(s => s.skills) as Skills;
  const currentQuestion   = useGameStore(selectCurrentQuestion);

  return (
    <PanelLayout
      leftLabel="Arena · Controls"
      rightLabel="Oracle · Results"
      left={<ArenaLeft evaluation={evaluation} />}
      right={
        <ArenaRight
          isAnalyzing={isAnalyzing}
          evaluation={evaluation}
          expInfo={expInfo}
          mentorExplanation={mentorExplanation}
          techDebt={techDebt}
          oracleError={oracleError}
          onClaim={handleClaim}
          skills={skills}
          currentQuestion={currentQuestion}
        />
      }
    >
      <ArenaCenter
        isAnalyzing={isAnalyzing}
        evaluation={evaluation}
        oracleError={oracleError}
        handleEvaluate={handleEvaluate}
        handleClaim={handleClaim}
        mentorExplanation={mentorExplanation}
        isHintLoading={isHintLoading}
        hintText={hintText}
        hintError={hintError}
        handleGetHint={handleGetHint}
        handleIDontKnow={handleIDontKnow}
      />
    </PanelLayout>
  );
};
