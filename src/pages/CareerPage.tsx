import { useEffect, useState } from 'react';
import { useGameStore } from '../shared/store/useGameStore';
import { useSessionStore } from '../shared/store/useSessionStore';
import { COMPANIES } from '../shared/constants';
import questionsData from '../data/questions/index';
import type { Question } from '../shared/types';
import { COMPANY_CERTIFIES_GRADE, GRADE_ORDER, GRADE_TIER } from '../shared/constants/gradeSystem';
import { selectGradeReadiness, selectInterviewCostMultiplier } from '../entities/player/lib/gradeCalc';
import { GradeGateChecklist } from '../entities/player/ui/GradeGateChecklist';
import { GradeBadge } from '../entities/player/ui/GradeBadge';
import { PanelLayout } from '../widgets/VaultShell/PanelLayout';
import type { Offer } from '../shared/types';

// Dev helper — keep for QA
const useDevHelper = () => {
  useEffect(() => {
    const win = window as typeof globalThis & { addTestOffer?: (rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary') => void };
    win.addTestOffer = (rarity) => {
      const names: Record<string, string> = { Legendary: 'GigaCorp Quantum', Epic: 'Goldman FinTech', Rare: 'CryptoVault Inc', Common: 'Stealth AI Startup' };
      const mults: Record<string, { exp: number; gold: number; debt: number }> = {
        Common: { exp: 1.2, gold: 1.2, debt: 0 }, Rare: { exp: 1.55, gold: 1.45, debt: 1 },
        Epic: { exp: 2.10, gold: 1.95, debt: 3 }, Legendary: { exp: 3.25, gold: 2.80, debt: 5 },
      };
      const m = mults[rarity];
      const o: Offer = { id: crypto.randomUUID(), companyName: names[rarity], rarity, multipliers: { exp: m.exp, gold: m.gold }, techDebtPenalty: m.debt };
      useGameStore.getState().actions.addOffer(o);
    };
    return () => { delete win.addTestOffer; };
  }, []);
};

const allCareerQuestions = questionsData as Question[];

const RARITY_COLOR: Record<string, string> = {
  Legendary: 'var(--amber)',
  Epic:      'var(--orchid)',
  Rare:      'var(--teal)',
  Common:    'var(--ink-04)',
};

const OfferCard = ({ offer, isActive, onEquip, onRemove }: {
  offer: Offer; isActive: boolean;
  onEquip: () => void; onRemove: () => void;
}) => (
  <div className={`contract-card ${isActive ? 'equip' : ''} ${offer.rarity === 'Epic' || offer.rarity === 'Legendary' ? 'rare' : ''}`} style={isActive ? undefined : { borderLeftColor: RARITY_COLOR[offer.rarity] }}>
    <div className="id">
      {isActive ? '▣ EQUIPPED' : `▣ ${offer.rarity.toUpperCase()}`}
    </div>
    <div className="nm">
      {offer.companyName.split(' ')[0]} <em>{offer.companyName.split(' ').slice(1).join(' ')}</em>
    </div>
    <div className="effects">
      <div className="e"><span className="k">XP</span><span className="v amber">×{offer.multipliers.exp.toFixed(2)}</span></div>
      <div className="e"><span className="k">Gold</span><span className="v amber">×{offer.multipliers.gold.toFixed(2)}</span></div>
      <div className="e"><span className="k">Долг</span><span className={`v${offer.techDebtPenalty > 0 ? ' rust' : ''}`}>+{offer.techDebtPenalty}/нед</span></div>
    </div>
    <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
      {!isActive && <button className="btn btn-amber btn-sm" onClick={onEquip}>Экипировать</button>}
      {isActive  && <button className="btn btn-ghost btn-sm" onClick={onRemove}>Снять</button>}
      {!isActive && <button className="btn btn-rust btn-sm" onClick={onRemove}>Отклонить</button>}
    </div>
  </div>
);

// Left panel — offers + recovery
const CareerLeft = () => {
  const offers              = useGameStore(s => s.offers);
  const activeOffer         = useGameStore(s => s.activeOffer);
  const archiveLogs         = useGameStore(s => s.archiveLogs);
  const rejectedInterviews  = useGameStore(s => s.rejectedInterviews);
  const equipOffer          = useGameStore(s => s.actions.equipOffer);
  const removeOffer         = useGameStore(s => s.actions.removeOffer);
  const claimRecoveryRefund = useGameStore(s => s.actions.claimRecoveryRefund);

  const activeRejections = rejectedInterviews.filter(r => !r.refundClaimed);

  return (
    <div className="scroll" style={{ padding: 0 }}>
      <div className="left-sect">
        <div className="h"><span>СТАТУС ЗАНЯТОСТИ</span></div>
        {activeOffer ? (
          <div className="contract-card equip">
            <div className="id">▣ EQUIPPED</div>
            <div className="nm">{activeOffer.companyName.split(' ')[0]} <em>{activeOffer.companyName.split(' ').slice(1).join(' ')}</em></div>
            <div className="effects">
              <div className="e"><span className="k">XP</span><span className="v amber">×{activeOffer.multipliers.exp.toFixed(2)}</span></div>
              <div className="e"><span className="k">Gold</span><span className="v amber">×{activeOffer.multipliers.gold.toFixed(2)}</span></div>
              <div className="e"><span className="k">Долг</span><span className={`v${activeOffer.techDebtPenalty > 0 ? ' rust' : ''}`}>+{activeOffer.techDebtPenalty}/нед</span></div>
            </div>
          </div>
        ) : (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--ink-05)', letterSpacing: '0.06em', lineHeight: 1.5 }}>
            Фрилансер · нет активного контракта.<br/>
            Пройди интервью, чтобы получить оффер.
          </div>
        )}
      </div>

      {offers.length > 0 && (
        <div className="left-sect">
          <div className="h">ИНВЕНТАРЬ · ХРАНИТСЯ {offers.length}</div>
          <div className="contracts-list">
            {offers.map(o => (
              <OfferCard
                key={o.id}
                offer={o}
                isActive={activeOffer?.id === o.id}
                onEquip={() => equipOffer(o.id)}
                onRemove={() => removeOffer(o.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Recovery Mode — one card per pending rejection ── */}
      {activeRejections.map(r => {
        const passedIds = r.recoveryQuestionIds.filter(qId =>
          archiveLogs.some(log => String(log.questionId) === qId && log.score >= 75),
        );
        const allPassed   = passedIds.length === r.recoveryQuestionIds.length;
        const refundAmount = Math.floor(r.entryCost * 0.5);

        return (
          <div key={r.companyId} className="left-sect">
            <div className="h">ВОССТАНОВЛЕНИЕ · РАЗБОР</div>
            <div style={{ padding: '10px 12px', background: 'var(--rust-bed)', border: '1px solid var(--rust-dim)', borderRadius: 'var(--r-sm)' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', color: 'var(--rust)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6 }}>
                ⚠ {r.companyName} · {r.score} · REJECTED
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.4, marginBottom: 8 }}>
                Не хватило {r.weakestCategory}. Разблокировано {r.recoveryQuestionIds.length} прицельных вопросов на восстановление — пройди их и получи {refundAmount} ◈ возврата.
              </div>

              {/* Progress tracker */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 10 }}>
                {r.recoveryQuestionIds.map((qId, i) => {
                  const isPassed = archiveLogs.some(log => String(log.questionId) === qId && log.score >= 75);
                  const q        = allCareerQuestions.find(q => String(q.id) === qId);
                  const label    = q ? q.question.slice(0, 55) + (q.question.length > 55 ? '…' : '') : `Q-${qId}`;
                  return (
                    <div key={qId} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                      <div style={{
                        flexShrink: 0, width: 14, height: 14, borderRadius: '50%', marginTop: 1,
                        background: isPassed ? 'var(--teal)' : 'var(--bg-deepwell)',
                        border: `1px solid ${isPassed ? 'var(--teal-dim)' : 'var(--line-soft)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 8, color: isPassed ? 'var(--bg-00)' : 'var(--ink-05)', fontWeight: 700
                      }}>
                        {isPassed ? '✓' : String(i + 1)}
                      </div>
                      <span style={{
                        fontFamily: 'var(--font-mono)', fontSize: 9.5, lineHeight: 1.4,
                        color: isPassed ? 'var(--teal)' : 'var(--ink-03)',
                        letterSpacing: '0.02em',
                      }}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                className="btn btn-rust btn-sm"
                onClick={() => allPassed && claimRecoveryRefund(r.companyId)}
                disabled={!allPassed}
                style={{ width: '100%', justifyContent: 'center', opacity: allPassed ? 1 : 0.5 }}
              >
                {allPassed ? `Забрать возврат +${refundAmount} ◈ ✓` : `Восстановление: ${passedIds.length}/${r.recoveryQuestionIds.length} ›`}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Center — companies
const CareerCenter = () => {
  const gold            = useGameStore(s => s.gold);
  const level           = useGameStore(s => s.level);
  const raidTickets     = useGameStore(s => s.raidTickets);
  const startCompanyRaid = useGameStore(s => s.actions.startCompanyRaid);

  // Grade system
  const currentGrade               = useGameStore(s => s.currentGrade);
  const targetRole                 = useGameStore(s => s.targetRole);
  const clearedQuestions           = useGameStore(s => s.clearedQuestions);
  const archiveLogs                = useGameStore(s => s.archiveLogs);
  const problemEvaluations         = useSessionStore(s => s.problemEvaluations);
  const behavioralSessionsCompleted = useGameStore(s => s.behavioralSessionsCompleted);

  const readiness = selectGradeReadiness({
    currentGrade, targetRole, clearedQuestions, archiveLogs,
    problemEvaluations, behavioralSessionsCompleted,
  });

  const nextCertCompanyId = Object.keys(COMPANY_CERTIFIES_GRADE).find(id => COMPANY_CERTIFIES_GRADE[id] === readiness.targetGrade);
  const nextCertCompany = nextCertCompanyId ? COMPANIES.find(c => c.id === nextCertCompanyId) : null;
  const costMultiplier = selectInterviewCostMultiplier(readiness.overall);

  const [targetRoleName] = targetRole.split('-').map(s => s.toUpperCase());

  // Split companies into grade gates and open market
  const certCompanies = GRADE_ORDER.filter(g => g !== 'ungraded').map(g => Object.keys(COMPANY_CERTIFIES_GRADE).find(k => COMPANY_CERTIFIES_GRADE[k] === g)).map(id => COMPANIES.find(c => c.id === id)).filter(Boolean) as typeof COMPANIES;
  const openMarketCompanies = COMPANIES.filter(c => !certCompanies.find(cc => cc.id === c.id));

  return (
    <div className="career-main">

      {/* ── Career Header ── */}
      <div className="career-head">
        <div>
          <h1>Career · Реальные интервью <GradeBadge grade={currentGrade} roleId={targetRole} /></h1>
          <div className="meta">
            Грейд = подтверждённый уровень самостоятельности. Сертификация через <b>5 эталонных компаний</b> · вне их — <b>open market</b> для оффер-контрактов.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-04)', textAlign: 'right' }}>
            <div>Билеты <b style={{ color: 'var(--orchid)', fontSize: 18 }}>{raidTickets} 🎟</b></div>
            <div style={{ fontSize: 8.5, color: 'var(--ink-05)' }}>+1 за 24ч</div>
          </div>
        </div>
        <a href="#cert" className="cta-jumbo" style={{ textDecoration: 'none' }}>Дальше к сертификации <span className="arrow">›</span></a>
      </div>

      {/* ── GRADE LADDER STRIP ── */}
      <div className="glad-wrap">
        <div className="glh">
          <span>▸ ЛЕСТНИЦА ГРЕЙДОВ · ПРОГРЕСС СЕРТИФИКАЦИИ</span>
          <span className="ln"></span>
          <span className="role-pill">роль <b>{targetRoleName}</b> · закреплено на {currentGrade}</span>
        </div>
        <div className="glad">
          <div className="rail"></div>
          <div className="rail-fill" style={{ width: `${Math.min(100, Math.max(0, ((GRADE_TIER[currentGrade] - 1) / 4) * 100))}%` }}></div>

          {GRADE_ORDER.filter(g => g !== 'ungraded').map((grade, idx) => {
            const compId = Object.keys(COMPANY_CERTIFIES_GRADE).find(k => COMPANY_CERTIFIES_GRADE[k] === grade);
            const comp = COMPANIES.find(c => c.id === compId);
            
            const isCert = GRADE_TIER[currentGrade] > GRADE_TIER[grade];
            const isCurrent = currentGrade === grade;
            const isNext = readiness.targetGrade === grade;
            const isLocked = !isCert && !isCurrent && !isNext;

            const stateClass = isCert ? 'cert' : isCurrent ? 'current' : isNext ? 'next' : 'locked';

            return (
              <div key={grade} className={`gnode ${stateClass}`}>
                <div className="disc">
                  {isCert ? '' : isNext ? '' : isLocked ? '' : grade[0].toUpperCase()}
                  {isCurrent && <span className="num">{idx + 1}</span>}
                </div>
                <div className="gn">{grade}</div>
                <div className="gco">{comp?.name || 'Неизвестно'}</div>
                <div className="gtier">слож. {comp?.difficulty || idx + 1} · {comp?.questionsCount || 0} вопр. · {comp?.cost || 0} ◈</div>
                <div className="gdate">
                  {isCert ? '✓ CERTIFIED' : isCurrent ? '★ CURRENT' : isNext ? `◌ READI ${readiness.overall}%` : `🔒 LOCKED`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="career-scroll">

        {/* ── NEXT CERT HERO ── */}
        {nextCertCompany && (
          <div className="career-section" id="cert">
            <h2><span>◌ СЛЕДУЮЩАЯ СЕРТИФИКАЦИЯ · <span className="rust">{readiness.targetGrade.toUpperCase()}</span></span><span className="ln"></span><span className="stat">SOFT-GATE · ПОДАТЬ ЗАЯВКУ МОЖНО В ЛЮБОМ СЛУЧАЕ</span></h2>

            <div className="cert-hero">
              <div className="ch-top">
                <div className="ch-logo">⛬</div>
                <div className="ch-tt">
                  <div className="kicker">▼ ГРЕЙД-ГЕЙТ · УРОВЕНЬ {GRADE_TIER[readiness.targetGrade]} · СЛОЖНОСТЬ {nextCertCompany.difficulty}</div>
                  <h2>Сертификация {readiness.targetGrade.charAt(0).toUpperCase() + readiness.targetGrade.slice(1)} · {nextCertCompany.name}</h2>
                  <div className="sub">{nextCertCompany.questionsCount} вопросов · {nextCertCompany.description}</div>
                </div>
                <div className="ch-status">
                  <div className="lbl">ГОТОВНОСТЬ</div>
                  <div className="v">{readiness.overall}<span className="u">%</span></div>
                  <div className="verdict" style={{ background: readiness.overall >= 80 ? 'var(--teal-bed)' : readiness.overall >= 60 ? 'var(--hazard-bed)' : 'var(--rust-bed)', color: readiness.overall >= 80 ? 'var(--teal)' : readiness.overall >= 60 ? 'var(--hazard)' : 'var(--rust)', borderColor: readiness.overall >= 80 ? 'var(--teal-dim)' : readiness.overall >= 60 ? 'var(--hazard-dim)' : 'var(--rust-dim)' }}>
                    {readiness.overall >= 80 ? 'HIGH CHANCE' : readiness.overall >= 60 ? 'RISKY' : 'LOW CHANCE'}
                  </div>
                </div>
              </div>

              <div className="ch-body">
                <GradeGateChecklist readiness={readiness} variant="hero" />

                <div className="ch-action">
                  <div className="row">
                    <span className="k">Взнос за вход</span>
                    <span className="v">
                      {costMultiplier > 1.0 && <span className="strike">{nextCertCompany.cost} ◈</span>}
                      <span className={costMultiplier > 1.5 ? 'rust' : costMultiplier > 1.0 ? 'hazard' : 'teal'}>{Math.ceil(nextCertCompany.cost * costMultiplier)} ◈</span>
                    </span>
                  </div>
                  <div className="row">
                    <span className="k">Множитель · готовность &lt; 60%</span>
                    <span className={`v ${costMultiplier > 1.5 ? 'rust' : costMultiplier > 1.0 ? 'hazard' : 'teal'}`}>× {costMultiplier.toFixed(1)}</span>
                  </div>
                  <div className="row">
                    <span className="k">Порог прохождения</span>
                    <span className="v teal">ср. ≥ 80</span>
                  </div>

                  {!readiness.allHardRequirementsMet && (
                    <div className="warn">
                      <span className="wic">!</span>
                      <div>
                        <b>Не выполнены жёсткие требования.</b><br/>
                        Ты всё ещё можешь попробовать пройти интервью, но шансы ниже, а взнос умножается.
                      </div>
                    </div>
                  )}

                  <div className="btns">
                    <button
                      className="btn btn-submit"
                      disabled={gold < Math.ceil(nextCertCompany.cost * costMultiplier)}
                      onClick={() => startCompanyRaid(nextCertCompany.id, Math.ceil(nextCertCompany.cost * costMultiplier))}
                      style={{ width: '100%', opacity: gold < Math.ceil(nextCertCompany.cost * costMultiplier) ? 0.5 : 1 }}
                    >
                      {gold < Math.ceil(nextCertCompany.cost * costMultiplier) ? 'Недостаточно золота' : 'Отправить и войти в рейд ›'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── CERTIFICATION PATH ── */}
        <div className="career-section">
          <h2><span>ПУТЬ СЕРТИФИКАЦИИ · 5 ГРЕЙД-ГЕЙТОВ</span><span className="ln"></span><span className="stat">{GRADE_TIER[currentGrade] - 1} ✓ · 1 ◌ · {5 - Math.max(1, GRADE_TIER[currentGrade])} 🔒</span></h2>
          <div className="cpath">
            {certCompanies.map((comp) => {
              const grade = COMPANY_CERTIFIES_GRADE[comp.id];
              const isCertified = GRADE_TIER[currentGrade] > GRADE_TIER[grade];
              const isCurrent = GRADE_TIER[currentGrade] === GRADE_TIER[grade];
              const isNext = readiness.targetGrade === grade;

              const stateClass = isCertified ? 'cert' : isCurrent ? 'cur' : isNext ? 'next' : 'lock';

              return (
                <div key={comp.id} className={`cpcard ${stateClass}`}>
                  <div className="cph">
                    <span className={`tn ${stateClass}`}>{grade[0].toUpperCase()}</span>
                    <span>УРОВЕНЬ {GRADE_TIER[grade]} · {grade.toUpperCase()}</span>
                    <span className="grow"></span>
                  </div>
                  <div className="cnm">{comp.name}</div>
                  <div className="cco">{comp.questionsCount} вопр. · {comp.cost} ◈</div>
                  <div className="cfee">
                    {isCertified || isCurrent ? <span className="lb">certified</span> : isNext ? <span className="lb">readi {readiness.overall}%</span> : <span className="lb">locked</span>}
                  </div>
                  <span className="stamp-lite">
                    {isCertified ? '✓ certified' : isCurrent ? '★ current' : isNext ? '◌ pending' : '🔒 locked'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── OPEN MARKET ── */}
        <div className="career-section">
          <h2><span>● LIVE · ВЫЛАЗКИ НА OPEN MARKET</span><span className="ln"></span><span className="stat">ТОЛЬКО ОФФЕРЫ · БЕЗ ИЗМЕНЕНИЯ ГРЕЙДА</span></h2>
          <div className="company-grid">
            {openMarketCompanies.map(comp => {
              // Level gate — hard lock for prestige companies
              const levelRequired = comp.requiredLevel ?? 0;
              const levelLocked   = levelRequired > 0 && level < levelRequired;
              const canAfford     = gold >= comp.cost;

              // tier style logic
              const tierLabel = comp.difficulty >= 5 ? 'L+' : comp.difficulty >= 4 ? 'SR' : comp.difficulty >= 3 ? 'MID' : comp.difficulty >= 2 ? 'JR' : 'INT';
              const tierClass = tierLabel === 'L+' ? 'lvl-l' : tierLabel === 'SR' ? 'lvl-s' : tierLabel === 'MID' ? 'lvl-m' : 'lvl-j';

              // Logo mapping
              const logoText = comp.name[0];
              let logoClass = '';
              if (comp.name.toLowerCase().includes('google')) logoClass = 'google';
              else if (comp.name.toLowerCase().includes('meta')) logoClass = 'meta';
              else if (comp.name.toLowerCase().includes('yandex')) logoClass = 'yandex';
              else if (comp.name.toLowerCase().includes('avito')) logoClass = 'avito';
              else if (comp.name.toLowerCase().includes('sber')) logoClass = 'sber';
              else if (comp.name.toLowerCase().includes('ozon')) logoClass = 'ozon';
              else if (comp.name.toLowerCase().includes('kaspersky')) logoClass = 'kasp';
              else if (comp.name.toLowerCase().includes('vk')) logoClass = 'vk';
              else if (comp.name.toLowerCase().includes('t-bank')) logoClass = 't-bank';

              return (
                <article key={comp.id} className={`co ${levelLocked ? 'locked' : 'active'}`}>
                  <div className="head">
                    <div className={`logo ${logoClass}`}>{logoText}</div>
                    <div className="nm">
                      <h3>{comp.name}</h3>
                      <div className="role">{tierLabel} · слож. {comp.difficulty}/5</div>
                    </div>
                    <span className={`tier ${tierClass}`}>{tierLabel}</span>
                  </div>
                  <div className="readi">
                    <span className="lb">ГОТОВ.</span>
                    <div className="track teal" style={{ gridColumn: 'span 1' }}>
                      <div className="fill" style={{ width: `${readiness.overall}%` }}></div>
                    </div>
                    <span className="v teal">{readiness.overall}</span>
                  </div>
                  <div className="grid">
                    <span className="k">Вопросы</span><span className="v">{comp.questionsCount}</span>
                    <span className="k">Взнос</span><span className="v">{comp.cost} ◈</span>
                    <span className="k">Оффер · XP</span><span className="v amber">×{comp.offerMultiplier.toFixed(2)}</span>
                    <span className="k">Треб. уровень</span><span className="v">{levelRequired > 0 ? `L ${levelRequired}` : 'Нет'}</span>
                  </div>
                  <div className="ft">
                    <span className="cost">
                      {levelLocked ? `требуется L${levelRequired}` : `цена · 1 🎟 + ${comp.cost} ◈`}
                    </span>
                    <button
                      className="btn btn-teal"
                      disabled={levelLocked || !canAfford || raidTickets <= 0}
                      onClick={() => startCompanyRaid(comp.id, comp.cost)}
                      style={{ opacity: (levelLocked || !canAfford || raidTickets <= 0) ? 0.5 : 1 }}
                    >
                      {levelLocked ? 'заблокировано' : 'подать заявку ›'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};

// Right panel — grade readiness checklist + tips
const CareerRight = () => {
  const currentGrade               = useGameStore(s => s.currentGrade);
  const targetRole                 = useGameStore(s => s.targetRole);
  const clearedQuestions           = useGameStore(s => s.clearedQuestions);
  const archiveLogs                = useGameStore(s => s.archiveLogs);
  const problemEvaluations         = useSessionStore(s => s.problemEvaluations);
  const behavioralSessionsCompleted = useGameStore(s => s.behavioralSessionsCompleted);

  const [showHelp, setShowHelp] = useState(false);

  const readiness = selectGradeReadiness({
    currentGrade, targetRole, clearedQuestions, archiveLogs,
    problemEvaluations, behavioralSessionsCompleted,
  });

  return (
    <div className="scroll" style={{ padding: 0 }}>
      {/* Grade readiness checklist — self-contained rail-card, no outer wrapper */}
      {readiness.gateConfig && (
        <GradeGateChecklist readiness={readiness} variant="sidebar" />
      )}

      {/* Offer rarities */}
      <div className="rail-card" style={{ marginTop: 14 }}>
        <div className="rt"><span>РЕДКОСТЬ ОФФЕРОВ</span></div>
        <div className="kv-grid">
          <span className="k" style={{ color: 'var(--amber)' }}>Legendary</span><span className="v amber">×3.5 EXP</span>
          <span className="k" style={{ color: 'var(--orchid)' }}>Epic</span>     <span className="v" style={{ color: 'var(--orchid)' }}>×2.10 EXP</span>
          <span className="k" style={{ color: 'var(--teal)' }}>Rare</span>      <span className="v teal">×1.55 EXP</span>
          <span className="k">Common</span>    <span className="v">×1.20 EXP</span>
        </div>
      </div>

      <div className="rail-card" style={{ marginTop: 14, borderLeft: '3px solid var(--rust)' }}>
        <div className="rt"><span style={{ color: 'var(--rust)' }}>Предупреждение о долге</span></div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-03)', lineHeight: 1.55 }}>
          Редкие офферы (Epic, Legendary) начисляют техдолг каждую неделю. Следи за балансом в Архиве.
        </div>
      </div>

      <div className="instruction" style={{ margin: '14px 14px 0', cursor: 'pointer' }} onClick={() => setShowHelp(!showHelp)}>
        <div className="lbl" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
          <span>{showHelp ? '▾' : '▸'} Мягкие гейты</span>
          <span style={{ fontSize: 9, opacity: 0.6 }}>{showHelp ? '[ СВЕРНУТЬ ]' : '[ РАЗВЕРНУТЬ ]'}</span>
        </div>
        {showHelp && (
          <div className="body" style={{ marginTop: 8 }} onClick={e => e.stopPropagation()}>
            Низкая готовность увеличивает стоимость входа (<em>×1.5</em> при 60–79%, <em>×2.0</em> при &lt;60%). Кнопка никогда не блокируется.
          </div>
        )}
      </div>
    </div>
  );
};

export const CareerPage = () => {
  useDevHelper();
  return (
    <PanelLayout
      leftLabel="Offers · Контракты"
      rightLabel="Готовность к грейду · Инспектор"
      left={<CareerLeft />}
      right={<CareerRight />}
    >
      <CareerCenter />
    </PanelLayout>
  );
};
