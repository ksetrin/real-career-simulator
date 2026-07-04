import { useState, useCallback, useEffect } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { useSessionStore } from '../../../shared/store/useSessionStore';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import { getTargetGrade, GRADE_TIER } from '../../../shared/constants/gradeSystem';
import { selectCurrentFocus } from '../../../entities/economy/model/economySlice';
import type { Evaluation, Question } from '../../../shared/types';
import problemsData from '../../../data/problems';
import { getCurrentEvent } from '../../../entities/player/lib/weeklyEvent';

const PROBLEMS = problemsData as Question[];
const MAX_PROBLEM_TIER = 4;

const REWARD_PERFECT = 15;
const REWARD_PASS = 5;

const pickRandom = (tier: 'all' | 1 | 2 | 3 | 4, maxUnlockedTier: number, exclude?: string): Question => {
  let pool = tier === 'all'
    ? PROBLEMS.filter(p => p.minLevel <= maxUnlockedTier)
    : PROBLEMS.filter(p => p.minLevel === tier);
  if (exclude) {
    const temp = pool.filter(p => String(p.id) !== exclude);
    if (temp.length > 0) {
      pool = temp;
    }
  }
  return pool[Math.floor(Math.random() * pool.length)] ?? PROBLEMS[0];
};

interface TestResult {
  description: string;
  expression: string;
  got: unknown;
  expected: unknown;
  passed: boolean;
  error: boolean;
}

interface TestCase {
  expression: string;
  expected: unknown;
  description: string;
}

const TEST_CASES: Record<string, TestCase[]> = {
  algo_064: [
    { expression: "fizzBuzz(3)", expected: ["1", "2", "Fizz"], description: "n = 3 (Fizz check)" },
    { expression: "fizzBuzz(5)", expected: ["1", "2", "Fizz", "4", "Buzz"], description: "n = 5 (Buzz check)" },
    { expression: "fizzBuzz(15)[14]", expected: "FizzBuzz", description: "n = 15 (FizzBuzz check)" }
  ],
  algo_065: [
    { expression: "isPalindrome('abba')", expected: true, description: "'abba' -> true" },
    { expression: "isPalindrome('hello')", expected: false, description: "'hello' -> false" },
    { expression: "isPalindrome('А роза упала на лапу Азора')", expected: true, description: "Cyrillic & Spaces -> true" }
  ],
  algo_066: [
    { expression: "fibonacci(0)", expected: 0, description: "0th Fib" },
    { expression: "fibonacci(1)", expected: 1, description: "1st Fib" },
    { expression: "fibonacci(6)", expected: 8, description: "6th Fib" }
  ],
  algo_067: [
    { expression: "unique([1, 2, 2, 3, 1])", expected: [1, 2, 3], description: "Numeric array with duplicates" },
    { expression: "unique(['a', 'b', 'a'])", expected: ["a", "b"], description: "String array with duplicates" }
  ],
  js_056: [
    { expression: "countShips([[1,0,1],[1,0,1],[0,0,1]])", expected: 3, description: "Standard grid (3 ships)" },
    { expression: "countShips([[0,0],[0,0]])", expected: 0, description: "Empty grid" }
  ],
  js_057: [
    {
      expression: `(() => {
        const cache = new LRUCache(2);
        cache.put(1, 1);
        cache.put(2, 2);
        const r1 = cache.get(1);
        cache.put(3, 3);
        const r2 = cache.get(2);
        return r1 === 1 && r2 === -1;
      })()`,
      expected: true,
      description: "LRU Eviction correctness"
    }
  ],
  js_058: [
    {
      expression: `(async () => {
        let calls = 0;
        const fn = async () => { calls++; if (calls < 2) throw new Error('fail'); return 'ok'; };
        const res = await retry(fn, 2, 1);
        return res === 'ok' && calls === 2;
      })()`,
      expected: true,
      description: "Exponential Backoff retry"
    }
  ],
  js_059: [
    {
      expression: `(async () => {
        const timeout = (i: number) => new Promise(resolve => setTimeout(() => resolve(i * 2), 1));
        const res = await asyncPool(2, [1, 2, 3], timeout);
        return JSON.stringify(res) === '[2,4,6]';
      })()`,
      expected: true,
      description: "Async limit execution"
    }
  ],
  js_060: [
    { expression: "toRanges([1,4,5,2,3,9,8,11,0])", expected: "0-5,8-9,11", description: "VK complex list" },
    { expression: "toRanges([1,3,5])", expected: "1,3,5", description: "Sparse list" }
  ],
  js_061: [
    { expression: "deepEqual({a: 1, b: {c: 2}}, {a: 1, b: {c: 2}})", expected: true, description: "Nested structures equality" },
    { expression: "deepEqual({a: 1}, {a: 2})", expected: false, description: "Simple mismatch" }
  ],
  algo_062: [
    { expression: "isAnagram('silent', 'listen')", expected: true, description: "'silent' & 'listen'" },
    { expression: "isAnagram('hello', 'world')", expected: false, description: "'hello' & 'world'" }
  ],
  algo_063: [
    { expression: "flattenObject({a: {b: 1, c: {d: 2}}})", expected: {"a.b": 1, "a.c.d": 2}, description: "Multi-depth flattening" }
  ]
};

export const useSolveProblem = () => {
  const currentGrade = useGameStore(s => s.currentGrade);
  const maxUnlockedTier = Math.min(MAX_PROBLEM_TIER, GRADE_TIER[currentGrade] + 1);

  const [selectedTier, setSelectedTier] = useState<'all' | 1 | 2 | 3 | 4>('all');
  const [problem, setProblem] = useState<Question>(() => pickRandom('all', maxUnlockedTier));
  const [userCode, setUserCode] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const problemCodes = useGameStore(s => s.problemCodes);
  const problemEvaluations = useSessionStore(s => s.problemEvaluations);
  const setProblemCode = useGameStore(s => s.actions.setProblemCode);

  const currentFocus = useGameStore(selectCurrentFocus);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);

  const setProblemEvaluation = useSessionStore(s => s.setProblemEvaluation);
  const consumeFocus = useGameStore(s => s.actions.consumeFocus);
  const addGold = useGameStore(s => s.actions.addGold);
  const recordTelemetry = useGameStore(s => s.actions.recordTelemetry);
  const addArchiveEntry = useGameStore(s => s.actions.addArchiveEntry);

  const [consoleOutput, setConsoleOutput] = useState<string[] | null>(null);
  const [testResults, setTestResults] = useState<TestResult[] | null>(null);
  const [activeTab, setActiveTab] = useState<'console' | 'tests'>('tests');

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUserCode(problemCodes[problem.id] ?? '');
    setEvaluation(problemEvaluations[problem.id] ?? null);
    setError(null);
    setConsoleOutput(null);
    setTestResults(null);
    setActiveTab('tests');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem.id]);

  const handleUserCodeChange = useCallback((code: string) => {
    setUserCode(code);
    setProblemCode(String(problem.id), code);
  }, [problem.id, setProblemCode]);

  const availableProblems = PROBLEMS.filter(p => selectedTier === 'all' || p.minLevel === selectedTier);

  const changeTier = useCallback((tier: 'all' | 1 | 2 | 3 | 4) => {
    if (tier !== 'all' && tier > maxUnlockedTier) return;
    setSelectedTier(tier);
    const available = tier === 'all'
      ? PROBLEMS.filter(p => p.minLevel <= maxUnlockedTier)
      : PROBLEMS.filter(p => p.minLevel === tier);
    setProblem(available[0] ?? PROBLEMS[0]);
  }, [maxUnlockedTier]);

  const selectProblem = useCallback((p: Question) => {
    if (p.minLevel > maxUnlockedTier) return;
    setProblem(p);
  }, [maxUnlockedTier]);

  const nextProblem = useCallback(() => {
    setProblem(prev => pickRandom(selectedTier, maxUnlockedTier, String(prev.id)));
  }, [selectedTier, maxUnlockedTier]);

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
        getTargetGrade(currentGrade),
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

  const handleRunCode = useCallback(async () => {
    const logs: string[] = [];
    const customConsole = {
      log: (...args: unknown[]) => {
        logs.push(args.map(arg => {
          if (arg === null) return 'null';
          if (arg === undefined) return 'undefined';
          if (typeof arg === 'object') {
            try { return JSON.stringify(arg, null, 2); } catch { return '[Circular Object]'; }
          }
          return String(arg);
        }).join(' '));
      },
      error: (...args: unknown[]) => {
        logs.push('[ERR] ' + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' '));
      },
      warn: (...args: unknown[]) => {
        logs.push('[WARN] ' + args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : String(arg)).join(' '));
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
      logs.push('[ERR] Syntax Error: ' + err.message);
    }

    if (logs.length === 0) {
      logs.push('Execution completed with no logs. Use console.log() to print outputs.');
    }
    setConsoleOutput(logs);

    const currentTests = TEST_CASES[problem.id] || [];
    if (currentTests.length === 0) {
      setTestResults(null);
      setActiveTab('console');
      return;
    }

    try {
      const asyncRunner = new Function('console', `
        return (async () => {
          ${userCode}

          const res = [];
          ${currentTests.map((tc) => `
            try {
              const val = await (${tc.expression});
              const expectedStr = ${JSON.stringify(JSON.stringify(tc.expected))};
              const gotStr = JSON.stringify(val);
              const passed = gotStr === expectedStr;
              res.push({
                description: ${JSON.stringify(tc.description)},
                expression: ${JSON.stringify(tc.expression)},
                got: val,
                expected: ${JSON.stringify(tc.expected)},
                passed,
                error: false
              });
            } catch (err) {
              res.push({
                description: ${JSON.stringify(tc.description)},
                expression: ${JSON.stringify(tc.expression)},
                got: err.message,
                expected: ${JSON.stringify(tc.expected)},
                passed: false,
                error: true
              });
            }
          `).join('\n')}
          return res;
        })();
      `);

      const testCasesOut = await asyncRunner(customConsole) as TestResult[];
      setTestResults(testCasesOut);
      setActiveTab('tests');
      
      const allPassed = testCasesOut.every(tc => tc.passed);
      import('../../../shared/utils/soundEffects').then(({ sound }) => {
        if (allPassed) {
          sound.playSuccess();
        } else {
          sound.playFailure();
        }
      });
    } catch (e: unknown) {
      const err = e as Error;
      setTestResults([{
        description: 'Code execution error',
        expression: 'Bootstrap',
        got: err.message as unknown,
        expected: 'Successful compilation' as unknown,
        passed: false,
        error: true
      }]);
      setActiveTab('tests');
      import('../../../shared/utils/soundEffects').then(({ sound }) => sound.playFailure());
    }
  }, [userCode, problem.id]);

  const handleClaim = useCallback(() => {
    if (!evaluation) return;
    const baseReward = evaluation.score >= 90 ? REWARD_PERFECT : evaluation.score >= 75 ? REWARD_PASS : 0;
    const eventMultiplier = getCurrentEvent().cryptoMultiplier;
    const finalReward = baseReward > 0 ? Math.round(baseReward * eventMultiplier) : 0;
    if (finalReward > 0) addGold(finalReward);
    addArchiveEntry({
      id: `problem-${String(problem.id)}-${Date.now()}`,
      date: new Date().toISOString(),
      type: 'training',
      title: problem.topic || problem.question.slice(0, 60),
      category: problem.category,
      score: evaluation.score,
      details: {
        question: problem.question,
        userAnswer: userCode,
        feedback: evaluation.feedback,
      },
    });
    nextProblem();
  }, [evaluation, addGold, addArchiveEntry, problem, userCode, nextProblem]);

  return {
    problem,
    setProblem: selectProblem,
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
    maxUnlockedTier,
    totalProblems: availableProblems.length,
    consoleOutput,
    setConsoleOutput,
    handleRunCode,
    testResults,
    activeTab,
    setActiveTab,
  };
};
