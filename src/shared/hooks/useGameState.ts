import { useState, useEffect, useMemo, useCallback } from 'react';
import questionsData from '../../data/questions.json';
import type { 
  Question, 
  Evaluation, 
  Skills, 
  ArchiveEntry, 
  RaidState, 
  ViewType,
  LLMProvider,
  TelemetryState
} from '../types';
import { 
  DEFAULT_SKILLS, 
  ARTIFACTS,
  COMPANIES
} from '../constants';
import {
  MAX_FOCUS_CAPACITY,
  FOCUS_WINDOW_MS,
  SCORE_PERFECT_THRESHOLD,
  SCORE_ACCEPTABLE_THRESHOLD,
  CRYSTAL_REWARD_PERFECT,
  CRYSTAL_REWARD_ACCEPTABLE,
  TECH_DEBT_THRESHOLD,
  TECH_DEBT_FORGIVENESS_COUNT,
  REFACTOR_CRYSTAL_REWARD,
  FIRST_CLEAR_CRYSTAL_BONUS,
  JUNIOR_BASE_PRODUCTION_RATE,
  JUNIOR_UPGRADE_BASE_COST,
  JUNIOR_UPGRADE_COST_MULTIPLIER
} from '../constants/economy';
import { 
  evaluateWithOracle, 
  evaluateRaidWithOracle 
} from '../api/oracle';

const allQuestions = questionsData as Question[];

export type GameState = ReturnType<typeof useGameState>;

export function useGameState() {
  // --- Navigation ---
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');

  // --- Provider State ---
  const [providers, setProviders] = useState<LLMProvider[]>(() => {
    const saved = localStorage.getItem('iid_dynamic_providers');
    try {
      const parsed = saved ? JSON.parse(saved) : null;
      if (parsed && Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {}
    return [{ 
      id: 'groq', 
      name: 'Groq', 
      baseUrl: 'https://api.groq.com/openai/v1/chat/completions', 
      defaultModel: 'qwen/qwen3-32b', 
      requiresKey: true 
    }];
  });

  const [providerKeys, setProviderKeysState] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('iid_provider_keys');
    try { return saved ? JSON.parse(saved) : {}; } catch { return {}; }
  });

  const [activeProviders, setActiveProviders] = useState<string[]>(() => {
    const saved = localStorage.getItem('iid_active_providers');
    try { return saved ? JSON.parse(saved) : ['groq']; } catch { return ['groq']; }
  });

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
  const [focusHistory, setFocusHistory] = useState<number[]>(() => {
    const saved = localStorage.getItem('iid_focus_history');
    try {
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed)) return parsed;
    } catch {}
    return [];
  });
  const [streak, setStreak] = useState(() => parseInt(localStorage.getItem('iid_streak') || '1', 10));
  const [lastPlayedDate, setLastPlayedDate] = useState(() => localStorage.getItem('iid_last_date') || '');

  // --- Economy ---
  const [crystals, setCrystals] = useState(() => parseInt(localStorage.getItem('iid_crystals') || '0', 10));
  const [raidTickets, setRaidTickets] = useState(() => parseInt(localStorage.getItem('iid_raid_tickets') || '0', 10));

  // --- Wave 22 states ---
  const [clearedQuestions, setClearedQuestions] = useState<string[]>(() => {
    const saved = localStorage.getItem('iid_cleared_questions');
    try { return saved ? JSON.parse(saved) : []; } catch { return []; }
  });

  const [juniorLevel, setJuniorLevel] = useState<number>(() => {
    const saved = localStorage.getItem('iid_junior_level');
    return saved ? parseInt(saved, 10) : 1;
  });

  const [lastClaimTimestamp, setLastClaimTimestamp] = useState<number>(() => {
    const saved = localStorage.getItem('iid_last_claim_timestamp');
    return saved ? parseInt(saved, 10) : Date.now();
  });

  // --- Artifacts ---
  const [inventory, setInventory] = useState<string[]>(() => {
    const saved = localStorage.getItem('iid_inventory');
    try { return saved ? JSON.parse(saved) : []; } catch { return []; }
  });

  // --- Archive ---
  const [archiveLogs, setArchiveLogs] = useState<ArchiveEntry[]>(() => {
    const saved = localStorage.getItem('iid_archive');
    try { return saved ? JSON.parse(saved) : []; } catch { return []; }
  });
  const [selectedLog, setSelectedLog] = useState<ArchiveEntry | null>(null);

  // --- Career Mode (Offers) ---
  const [offers, setOffers] = useState<string[]>(() => {
    const saved = localStorage.getItem('iid_offers');
    try { return saved ? JSON.parse(saved) : []; } catch { return []; }
  });

  // --- Raid State ---
  const [raidState, setRaidState] = useState<RaidState>('inactive');
  const [raidQuestions, setRaidQuestions] = useState<Question[]>([]);
  const [raidAnswers, setRaidAnswers] = useState<string[]>([]);
  const [raidCurrentIdx, setRaidCurrentIdx] = useState(0);
  const [raidResult, setRaidResult] = useState<Evaluation | null>(null);
  const [raidUserAnswer, setRaidUserAnswer] = useState('');
  const [targetCompanyId, setTargetCompanyId] = useState<string | null>(null);

  // --- Telemetry ---
  const [telemetry, setTelemetry] = useState<TelemetryState>(() => {
    const saved = localStorage.getItem('iid_telemetry');
    try {
      const parsed = saved ? JSON.parse(saved) : null;
      if (parsed) return parsed;
    } catch {}
    return {
      totalEffectiveTokens: 0,
      providerTokens: {},
      milestones: [],
      affinities: []
    };
  });

  // --- Arena State ---
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);

  // --- Daily Reset Engine ---
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (lastPlayedDate !== today) {
      if (lastPlayedDate) {
        const lastDate = new Date(lastPlayedDate);
        const diffDays = Math.ceil(Math.abs(new Date().getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) setStreak(prev => prev + 1); 
        else if (diffDays > 1) setStreak(1);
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
    localStorage.setItem('iid_focus_history', JSON.stringify(focusHistory));
    localStorage.setItem('iid_streak', streak.toString());
    localStorage.setItem('iid_last_date', lastPlayedDate);
    localStorage.setItem('iid_skills', JSON.stringify(skills));
    localStorage.setItem('iid_crystals', crystals.toString());
    localStorage.setItem('iid_inventory', JSON.stringify(inventory));
    localStorage.setItem('iid_raid_tickets', raidTickets.toString());
    localStorage.setItem('iid_archive', JSON.stringify(archiveLogs));
    localStorage.setItem('iid_offers', JSON.stringify(offers));
    localStorage.setItem('iid_provider_keys', JSON.stringify(providerKeys));
    localStorage.setItem('iid_active_providers', JSON.stringify(activeProviders));
    localStorage.setItem('iid_dynamic_providers', JSON.stringify(providers));
    localStorage.setItem('iid_telemetry', JSON.stringify(telemetry));
    localStorage.setItem('iid_cleared_questions', JSON.stringify(clearedQuestions));
    localStorage.setItem('iid_junior_level', juniorLevel.toString());
    localStorage.setItem('iid_last_claim_timestamp', lastClaimTimestamp.toString());
  }, [exp, level, currentIdx, focusHistory, streak, lastPlayedDate, skills, crystals, inventory, raidTickets, archiveLogs, offers, providerKeys, activeProviders, providers, telemetry, clearedQuestions, juniorLevel, lastClaimTimestamp]);

  // --- Provider Mutators ---
  const setProviderKey = useCallback((providerId: string, key: string) => {
    setProviderKeysState(prev => ({ ...prev, [providerId]: key }));
  }, []);

  const addProvider = useCallback((provider: LLMProvider) => {
    const id = crypto.randomUUID();
    setProviders(prev => [...prev, { ...provider, id }]);
  }, []);

  const updateProvider = useCallback((id: string, updatedFields: Partial<LLMProvider>) => {
    setProviders(prev => prev.map(p => p.id === id ? { ...p, ...updatedFields } : p));
  }, []);

  const deleteProvider = useCallback((id: string) => {
    setProviders(prev => prev.filter(p => p.id !== id));
    setActiveProviders(prev => prev.filter(pId => pId !== id));
  }, []);

  // --- Focus Capacity & Tech Debt Configurations & States ---
  const [refactorEvaluation, setRefactorEvaluation] = useState<Evaluation | null>(null);
  const [isRefactoringAnalyzing, setIsRefactoringAnalyzing] = useState(false);
  const [refactorError, setRefactorError] = useState<string | null>(null);

  const currentFocus = useMemo(() => {
    const now = Date.now();
    const recent = focusHistory.filter(t => now - t < FOCUS_WINDOW_MS);
    return Math.max(0, MAX_FOCUS_CAPACITY - recent.length);
  }, [focusHistory]);

  const unclaimedCrystals = useMemo(() => {
    const hoursPassed = Math.min(12, (Date.now() - lastClaimTimestamp) / 3600000);
    return Math.floor(hoursPassed * JUNIOR_BASE_PRODUCTION_RATE * juniorLevel);
  }, [lastClaimTimestamp, juniorLevel]);

  const claimIdleCrystals = useCallback(() => {
    const hoursPassed = Math.min(12, (Date.now() - lastClaimTimestamp) / 3600000);
    const amount = Math.floor(hoursPassed * JUNIOR_BASE_PRODUCTION_RATE * juniorLevel);
    
    setCrystals(prev => prev + amount);
    setLastClaimTimestamp(Date.now());
  }, [lastClaimTimestamp, juniorLevel]);

  const upgradeJuniors = useCallback(() => {
    const cost = Math.round(JUNIOR_UPGRADE_BASE_COST * Math.pow(JUNIOR_UPGRADE_COST_MULTIPLIER, juniorLevel));
    let success = false;
    
    setCrystals(prev => {
      if (prev >= cost) {
        success = true;
        // Claim passive income first to prevent math exploits
        const hoursPassed = Math.min(12, (Date.now() - lastClaimTimestamp) / 3600000);
        const unclaimed = Math.floor(hoursPassed * JUNIOR_BASE_PRODUCTION_RATE * juniorLevel);
        return prev - cost + unclaimed;
      }
      return prev;
    });
    
    if (success) {
      setLastClaimTimestamp(Date.now());
      setJuniorLevel(lvl => lvl + 1);
    }
  }, [juniorLevel, lastClaimTimestamp]);

  const consumeFocus = useCallback(() => {
    const now = Date.now();
    setFocusHistory(prev => {
      const recent = prev.filter(t => now - t < FOCUS_WINDOW_MS);
      return [...recent, now].slice(-MAX_FOCUS_CAPACITY);
    });
  }, []);

  const resetFocus = useCallback((count: number) => {
    setFocusHistory(prev => {
      const sorted = [...prev].sort((a, b) => a - b);
      return sorted.slice(count);
    });
  }, []);

  const burnArchiveEntry = useCallback((id: string) => {
    setArchiveLogs(prev => prev.filter(log => log.id !== id));
  }, []);

  const refactorArchiveEntry = useCallback((id: string) => {
    setArchiveLogs(prev => prev.map(log => log.id === id ? { ...log, refactored: true } : log));
  }, []);

  const forgiveTechDebt = useCallback(() => {
    setArchiveLogs(prev => {
      const unRefactored = prev
        .filter(log => log.type !== 'raid' && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, TECH_DEBT_FORGIVENESS_COUNT);
      
      const unRefactoredIds = new Set(unRefactored.map(log => log.id));
      return prev.filter(log => !unRefactoredIds.has(log.id));
    });
  }, []);


  const techDebt = useMemo(() => {
    const now = Date.now();
    return archiveLogs.filter(log => {
      if (log.type === 'raid') return false;
      const ageMs = now - new Date(log.date).getTime();
      const isOld = ageMs > 24 * 60 * 60 * 1000; // 24 hours
      return isOld && log.score < SCORE_PERFECT_THRESHOLD && !log.refactored;
    }).length;
  }, [archiveLogs]);

  const recordTelemetry = useCallback((providerId: string | undefined, rawTokens: number | undefined, score: number) => {
    if (!providerId || rawTokens === undefined) return;
    const providerName = providers.find(p => p.id === providerId)?.name || providerId;
    const effectiveTokens = Math.floor(rawTokens * (score / 100));
    
    if (effectiveTokens === 0 && rawTokens > 0 && score === 0) {
      // 0-score answers yield 0 effective tokens
    }

    setTelemetry(prev => {
      const newTotal = prev.totalEffectiveTokens + effectiveTokens;
      const newProviderTokens = { ...prev.providerTokens };
      newProviderTokens[providerId] = (newProviderTokens[providerId] || 0) + effectiveTokens;
      
      const newMilestones = [...prev.milestones];
      if (newTotal >= 10000 && !newMilestones.includes('Neophyte Node')) newMilestones.push('Neophyte Node');
      if (newTotal >= 50000 && !newMilestones.includes('Data Weaver')) newMilestones.push('Data Weaver');
      if (newTotal >= 250000 && !newMilestones.includes('Oracle Incarnate')) newMilestones.push('Oracle Incarnate');
      
      const newAffinities = [...prev.affinities];
      const affinityStr = `${providerName} Whisperer`;
      if (newProviderTokens[providerId] >= 20000 && !newAffinities.includes(affinityStr)) {
        newAffinities.push(affinityStr);
      }
      
      return {
        totalEffectiveTokens: newTotal,
        providerTokens: newProviderTokens,
        milestones: newMilestones,
        affinities: newAffinities
      };
    });
  }, [providers]);

  const refactorEvaluate = useCallback(async (logId: string, newAnswer: string) => {
    const log = archiveLogs.find(l => l.id === logId);
    if (!log || !log.details.question || !log.details.answer) return;
    
    setIsRefactoringAnalyzing(true);
    setRefactorError(null);
    setRefactorEvaluation(null);

    try {
      const result = await evaluateWithOracle(
        log.details.question,
        log.details.answer,
        newAnswer,
        activeProviders,
        providerKeys,
        providers
      );
      
      setRefactorEvaluation(result);
      recordTelemetry(result.providerId, result.tokens, result.score);

      if (result.score >= SCORE_PERFECT_THRESHOLD) {
        setArchiveLogs(prev => prev.map(item => 
          item.id === logId 
            ? { 
                ...item, 
                refactored: true, 
                score: result.score, 
                details: { 
                  ...item.details, 
                  userAnswer: newAnswer, 
                  feedback: result.feedback 
                } 
              } 
            : item
        ));
        setCrystals(prev => prev + REFACTOR_CRYSTAL_REWARD);
      }
    } catch (err) {
      setRefactorError('All Oracle connections failed. Configure a provider in Settings.');
    } finally {
      setIsRefactoringAnalyzing(false);
    }
  }, [archiveLogs, activeProviders, providerKeys, providers, recordTelemetry]);

  // --- Helpers ---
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

    offers.forEach(offerId => {
      const company = COMPANIES.find(c => c.id === offerId);
      if (company) {
        multiplier *= company.offerMultiplier;
      }
    });

    const finalExp = Math.round(baseExp * multiplier);
    return { baseExp, multiplier, finalExp };
  };

  // --- Actions ---
  const handleEvaluate = async () => {
    const currentQuestion = availableQuestions[currentIdx];
    if (!userAnswer.trim() || currentFocus === 0) return;
    
    setIsAnalyzing(true); 
    setError(null); 
    setEvaluation(null);
    
    try {
      const result = await evaluateWithOracle(
        currentQuestion.question,
        currentQuestion.answer,
        userAnswer,
        activeProviders,
        providerKeys,
        providers
      );
      setEvaluation(result);
      recordTelemetry(result.providerId, result.tokens, result.score);
    } catch (err) {
      setError('All Oracle connections failed. Configure a provider in Settings.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClaim = () => {
    const expInfo = calculateExpInfo();
    const curQ = availableQuestions[currentIdx];
    if (!expInfo || !curQ || !evaluation) return;
    
    const { finalExp } = expInfo;
    const category = curQ.category;

    // Archive Logging (Log all so they rot unless score >= 90)
    const newEntry: ArchiveEntry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      type: 'legendary',
      title: curQ.topic,
      score: evaluation.score,
      details: {
        question: curQ.question,
        answer: curQ.answer,
        userAnswer: userAnswer,
        feedback: evaluation.feedback
      }
    };
    setArchiveLogs(prev => [newEntry, ...prev]);

    // Global EXP/Level
    const newGlobalExp = exp + finalExp;
    if (newGlobalExp >= 100) { 
      setExp(newGlobalExp - 100); 
      setLevel(prev => prev + 1); 
      setShowLevelUp(true); 
    } else { 
      setExp(newGlobalExp); 
    }

    // Skills
    setSkills(prev => {
      const s = prev[category] || { level: 1, exp: 0 };
      let nExp = s.exp + finalExp;
      let nLvl = s.level;
      if (nExp >= 100) { nLvl += 1; nExp -= 100; }
      return { ...prev, [category]: { level: nLvl, exp: nExp } };
    });

    // Rebalanced Crystal Drops & Tech Debt Penalty
    if (techDebt < TECH_DEBT_THRESHOLD) {
      if (evaluation.score >= SCORE_PERFECT_THRESHOLD) {
        setClearedQuestions(prev => {
          const qIdStr = curQ.id.toString();
          if (!prev.includes(qIdStr)) {
            setCrystals(c => c + FIRST_CLEAR_CRYSTAL_BONUS);
            return [...prev, qIdStr];
          } else {
            setCrystals(c => c + CRYSTAL_REWARD_PERFECT);
            return prev;
          }
        });
      } else if (evaluation.score >= SCORE_ACCEPTABLE_THRESHOLD) {
        setCrystals(prev => prev + CRYSTAL_REWARD_ACCEPTABLE);
      }
    }
    
    consumeFocus();
    setUserAnswer(''); 
    setEvaluation(null);
    setCurrentIdx(prev => (prev + 1) % availableQuestions.length);
  };

  const handleTrainingClaim = (isCorrect: boolean, category: string) => {
    if (currentFocus === 0) return;

    if (isCorrect) {
      // Global EXP/Level
      const newGlobalExp = exp + 5;
      if (newGlobalExp >= 100) { 
        setExp(newGlobalExp - 100); 
        setLevel(prev => prev + 1); 
        setShowLevelUp(true); 
      } else { 
        setExp(newGlobalExp); 
      }

      // Skills
      setSkills(prev => {
        const s = prev[category] || { level: 1, exp: 0 };
        let nExp = s.exp + 5;
        let nLvl = s.level;
        if (nExp >= 100) { nLvl += 1; nExp -= 100; }
        return { ...prev, [category]: { level: nLvl, exp: nExp } };
      });
    }

    consumeFocus();
  };

  const startRaid = () => {
    if (raidTickets <= 0) return;
    const hardQs = allQuestions
      .filter(q => q.minLevel >= 2)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    
    setRaidQuestions(hardQs);
    setRaidAnswers([]);
    setRaidCurrentIdx(0);
    setRaidUserAnswer('');
    setTargetCompanyId(null);
    setRaidState('active');
    setRaidTickets(prev => prev - 1);
  };

  const startCompanyRaid = (companyId: string) => {
    const company = COMPANIES.find(c => c.id === companyId);
    if (!company || crystals < company.cost) return;

    const companyQs = allQuestions
      .filter(q => q.minLevel >= company.difficulty - 1 && q.minLevel <= company.difficulty + 1)
      .sort(() => 0.5 - Math.random())
      .slice(0, company.questionsCount);

    setRaidQuestions(companyQs.length > 0 ? companyQs : allQuestions.slice(0, company.questionsCount));
    setRaidAnswers([]);
    setRaidCurrentIdx(0);
    setRaidUserAnswer('');
    setTargetCompanyId(companyId);
    setRaidState('active');
    setCrystals(prev => prev - company.cost);
  };

  const submitRaidQuestion = async () => {
    const newAnswers = [...raidAnswers, raidUserAnswer];
    setRaidAnswers(newAnswers);
    setRaidUserAnswer('');
    
    if (raidCurrentIdx < raidQuestions.length - 1) {
      setRaidCurrentIdx(prev => prev + 1);
    } else {
      setRaidState('evaluating');
      try {
        const result = await evaluateRaidWithOracle(
          raidQuestions,
          newAnswers,
          activeProviders,
          providerKeys,
          providers
        );
        setRaidResult(result);
        setRaidState('result');
        recordTelemetry(result.providerId, result.tokens, result.score);
        
        // Archive Logging (Raid)
        const newEntry: ArchiveEntry = {
          id: crypto.randomUUID(),
          date: new Date().toISOString(),
          type: 'raid',
          title: targetCompanyId ? `Company Interview Result` : 'Boss Raid Result',
          score: result.score,
          details: {
            questions: raidQuestions,
            answers: newAnswers,
            feedback: result.feedback
          }
        };
        setArchiveLogs(prev => [newEntry, ...prev]);

        // Raid Loot
        if (result.score >= 80) {
          if (targetCompanyId && !offers.includes(targetCompanyId)) {
            setOffers(prev => [...prev, targetCompanyId!]);
          }

          const newGlobalExp = exp + 100;
          if (newGlobalExp >= 100) { 
            setExp(newGlobalExp - 100); 
            setLevel(prev => prev + 1); 
          } else { 
            setExp(newGlobalExp); 
          }
          setCrystals(prev => prev + 5);
        } else {
          setExp(prev => (prev + 10) % 100);
        }
      } catch (err) {
        setError('All Oracle connections failed.');
        setRaidState('inactive');
      }
    }
  };

  return {
    // State
    currentView,
    setCurrentView,
    exp,
    level,
    skills,
    streak,
    crystals,
    raidTickets,
    inventory,
    archiveLogs,
    selectedLog,
    setSelectedLog,
    raidState,
    setRaidState,
    raidQuestions,
    raidCurrentIdx,
    raidResult,
    raidUserAnswer,
    setRaidUserAnswer,
    userAnswer,
    setUserAnswer,
    isAnalyzing,
    evaluation,
    error,
    showLevelUp,
    setShowLevelUp,
    availableQuestions,
    currentIdx,

    // Provider State & Mutators
    providers,
    providerKeys,
    activeProviders,
    setActiveProviders,
    setProviderKey,
    addProvider,
    updateProvider,
    deleteProvider,
    telemetry,
    recordTelemetry,
    
    // Computed
    currentQuestion: availableQuestions[currentIdx] || availableQuestions[0],
    expInfo: calculateExpInfo(),
    offers,
    targetCompanyId,
    
    // Actions
    handleEvaluate,
    handleClaim,
    handleTrainingClaim,
    startRaid,
    startCompanyRaid,
    submitRaidQuestion,
    setCrystals,
    setRaidTickets,
    setInventory,
    focusHistory,
    currentFocus,
    resetFocus,
    burnArchiveEntry,
    refactorArchiveEntry,
    forgiveTechDebt,
    refactorEvaluate,
    refactorEvaluation,
    isRefactoringAnalyzing,
    refactorError,
    setRefactorEvaluation,
    techDebt,

    // Wave 22 passive economy & seed funding exports
    clearedQuestions,
    juniorLevel,
    lastClaimTimestamp,
    unclaimedCrystals,
    claimIdleCrystals,
    upgradeJuniors
  };
}
