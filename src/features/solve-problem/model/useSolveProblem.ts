import { useState, useCallback, useEffect } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import { selectCurrentFocus } from '../../../entities/economy/model/economySlice';
import type { Evaluation, Question } from '../../../shared/types';
import problemsData from '../../../data/problems';
import { getCurrentEvent } from '../../../entities/player/lib/weeklyEvent';

const PROBLEMS = problemsData as Question[];

const REWARD_PERFECT = 15;
const REWARD_PASS = 5;

const pickRandom = (tier: 'all' | 1 | 2 | 3 | 4, exclude?: string): Question => {
  let pool = PROBLEMS;
  if (tier !== 'all') {
    pool = PROBLEMS.filter(p => p.minLevel === tier);
  }
  if (exclude) {
    const temp = pool.filter(p => String(p.id) !== exclude);
    if (temp.length > 0) {
      pool = temp;
    }
  }
  return pool[Math.floor(Math.random() * pool.length)] ?? PROBLEMS[0];
};

export const useSolveProblem = () => {
  const [selectedTier, setSelectedTier] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [problem, setProblem] = useState<Question>(() => pickRandom('all'));
  const [userCode, setUserCode] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Persistent problem storage in Zustand playerSlice
  const problemCodes = useGameStore(s => s.problemCodes);
  const problemEvaluations = useGameStore(s => s.problemEvaluations);
  const setProblemCode = useGameStore(s => s.actions.setProblemCode);
  const setProblemEvaluation = useGameStore(s => s.actions.setProblemEvaluation);

  const currentFocus = useGameStore(selectCurrentFocus);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);

  const consumeFocus = useGameStore(s => s.actions.consumeFocus);
  const addGold = useGameStore(s => s.actions.addGold);
  const recordTelemetry = useGameStore(s => s.actions.recordTelemetry);

  const [consoleOutput, setConsoleOutput] = useState<string[] | null>(null);

  // Synchronize state with store when problem changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUserCode(problemCodes[problem.id] ?? '');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEvaluation(problemEvaluations[problem.id] ?? null);
    setError(null);
    setConsoleOutput(null);
  }, [problem.id, problemCodes, problemEvaluations]);

  const handleUserCodeChange = useCallback((code: string) => {
    setUserCode(code);
    setProblemCode(String(problem.id), code);
  }, [problem.id, setProblemCode]);

  const availableProblems = PROBLEMS.filter(p => selectedTier === 'all' || p.minLevel === selectedTier);

  const changeTier = useCallback((tier: 'all' | 1 | 2 | 3 | 4) => {
    setSelectedTier(tier);
    const available = PROBLEMS.filter(p => tier === 'all' || p.minLevel === tier);
    setProblem(available[0] ?? PROBLEMS[0]);
  }, []);

  const nextProblem = useCallback(() => {
    const available = PROBLEMS.filter(p => selectedTier === 'all' || p.minLevel === selectedTier);
    if (available.length === 0) return;
    const curIdx = available.findIndex(p => String(p.id) === String(problem.id));
    const nextIdx = (curIdx + 1) % available.length;
    setProblem(available[nextIdx] ?? available[0] ?? PROBLEMS[0]);
  }, [selectedTier, problem.id]);

  const handleEvaluate = async () => {
    if (!userCode.trim() || currentFocus === 0) return;
    consumeFocus();
    setIsAnalyzing(true);
    setError(null);
    setConsoleOutput(null);
    try {
      const result = await evaluateWithOracle(
        problem.question,
        problem.answer,
        userCode,
        activeProviders,
        providerKeys,
        providers,
        unlockedSkills,
      );
      setEvaluation(result);
      setProblemEvaluation(String(problem.id), result);
      recordTelemetry(result.providerId, result.tokens, result.score);
    } catch {
      setError('All Oracle connections failed. Configure a provider in Settings.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRunCode = useCallback(() => {
    const logs: string[] = [];
    const customConsole = {
      log: (...args: unknown[]) => {
        logs.push(args.map(arg => {
          if (arg === null) return 'null';
          if (arg === undefined) return 'undefined';
          if (typeof arg === 'object') {
            try {
              return JSON.stringify(arg, null, 2);
            } catch {
              return '[Circular Object]';
            }
          }
          return String(arg);
        }).join(' '));
      },
      error: (...args: unknown[]) => {
        logs.push('❌ ' + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' '));
      },
      warn: (...args: unknown[]) => {
        logs.push('⚠️ ' + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' '));
      }
    };

    try {
      const runner = new Function('console', `
        try {
          ${userCode}
        } catch (e) {
          console.error(e.message);
        }
      `);
      runner(customConsole);
    } catch (e: unknown) {
      const err = e as Error;
      logs.push('❌ Syntax Error: ' + err.message);
    }

    if (logs.length === 0) {
      logs.push('Execution completed with no logs. Use console.log() to print outputs.');
    }
    setConsoleOutput(logs);
  }, [userCode]);

  const handleClaim = useCallback(() => {
    if (!evaluation) return;
    const baseReward = evaluation.score >= 90 ? REWARD_PERFECT : evaluation.score >= 75 ? REWARD_PASS : 0;
    const eventMultiplier = getCurrentEvent().cryptoMultiplier;
    const finalReward = baseReward > 0 ? Math.round(baseReward * eventMultiplier) : 0;
    if (finalReward > 0) addGold(finalReward);
    nextProblem();
  }, [evaluation, addGold, nextProblem]);

  return {
    problem,
    setProblem,
    availableProblems,
    userCode,
    setUserCode: handleUserCodeChange,
    isAnalyzing,
    evaluation,
    error,
    currentFocus,
    handleEvaluate,
    handleClaim,
    nextProblem,
    selectedTier,
    changeTier,
    totalProblems: availableProblems.length,
    consoleOutput,
    setConsoleOutput,
    handleRunCode,
  };
};

