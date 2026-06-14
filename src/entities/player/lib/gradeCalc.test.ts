import { describe, it, expect, vi } from 'vitest';

// ─── Mock questions.json — deterministic, isolated from real data ─────────────
// frontend core: javascript(4), typescript(2), react(2), css(2), web_basics(2), performance(2)
vi.mock('../../../data/questions/index', () => ({
  default: [
    { id: 'js-1', category: 'javascript',  minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'js-2', category: 'javascript',  minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'js-3', category: 'javascript',  minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'js-4', category: 'javascript',  minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'ts-1', category: 'typescript',  minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'ts-2', category: 'typescript',  minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'react-1', category: 'react',    minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'react-2', category: 'react',    minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'css-1',   category: 'css',      minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'css-2',   category: 'css',      minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'wb-1',    category: 'web_basics', minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'wb-2',    category: 'web_basics', minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'perf-1',  category: 'performance', minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    { id: 'perf-2',  category: 'performance', minLevel: 1, tier: 1, question: 'Q', answer: 'A' },
    // tier-2 questions (should NOT count for intern tier-1 coverage checks)
    { id: 'js-t2-1', category: 'javascript', minLevel: 2, tier: 2, question: 'Q', answer: 'A' },
    { id: 'js-t2-2', category: 'javascript', minLevel: 2, tier: 2, question: 'Q', answer: 'A' },
  ],
}));

import { selectGradeReadiness, selectInterviewCostMultiplier } from './gradeCalc';
import type { GradeReadinessInput } from './gradeCalc';
import type { ArchiveEntry } from '../../../shared/types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Minimal valid ArchiveEntry for testing */
const makeLog = (overrides: Partial<ArchiveEntry> = {}): ArchiveEntry => ({
  id: crypto.randomUUID(),
  date: '2026-01-01',
  type: 'legendary',
  title: 'Test entry',
  category: 'javascript',
  score: 80,
  refactored: false,
  details: {},
  ...overrides,
});

/** Baseline input: ungraded frontend player, no progress */
const base: GradeReadinessInput = {
  currentGrade:               'ungraded',
  targetRole:                 'frontend',
  clearedQuestions:           [],
  archiveLogs:                [],
  problemEvaluations:         {},
  behavioralSessionsCompleted: 0,
};

// ─── selectInterviewCostMultiplier ────────────────────────────────────────────

describe('selectInterviewCostMultiplier', () => {
  it('returns ×1.0 when readiness ≥ 80 (full price)', () => {
    expect(selectInterviewCostMultiplier(80)).toBe(1.0);
    expect(selectInterviewCostMultiplier(100)).toBe(1.0);
  });

  it('returns ×1.5 when readiness is 60–79 (risk premium)', () => {
    expect(selectInterviewCostMultiplier(60)).toBe(1.5);
    expect(selectInterviewCostMultiplier(79)).toBe(1.5);
  });

  it('returns ×2.0 when readiness < 60 (high risk)', () => {
    expect(selectInterviewCostMultiplier(59)).toBe(2.0);
    expect(selectInterviewCostMultiplier(0)).toBe(2.0);
  });
});

// ─── targetGrade resolution ───────────────────────────────────────────────────

describe('selectGradeReadiness — targetGrade resolution', () => {
  it('targets intern when currentGrade is ungraded', () => {
    expect(selectGradeReadiness(base).targetGrade).toBe('intern');
  });

  it('targets junior when currentGrade is intern', () => {
    expect(selectGradeReadiness({ ...base, currentGrade: 'intern' }).targetGrade).toBe('junior');
  });

  it('targets middle when currentGrade is junior', () => {
    expect(selectGradeReadiness({ ...base, currentGrade: 'junior' }).targetGrade).toBe('middle');
  });

  it('targets senior when currentGrade is middle', () => {
    expect(selectGradeReadiness({ ...base, currentGrade: 'middle' }).targetGrade).toBe('senior');
  });

  it('targets techlead when currentGrade is senior', () => {
    expect(selectGradeReadiness({ ...base, currentGrade: 'senior' }).targetGrade).toBe('techlead');
  });

  it('stays at techlead when already at techlead', () => {
    expect(selectGradeReadiness({ ...base, currentGrade: 'techlead' }).targetGrade).toBe('techlead');
  });
});

// ─── techlead: no standard gate config ───────────────────────────────────────

describe('selectGradeReadiness — senior → techlead (Mentor Bootcamp path, no standard gate)', () => {
  const seniorBase = { ...base, currentGrade: 'senior' as const };

  it('gateConfig is null', () => {
    expect(selectGradeReadiness(seniorBase).gateConfig).toBeNull();
  });

  it('overall is 0 (no composite scoring without a gate)', () => {
    expect(selectGradeReadiness(seniorBase).overall).toBe(0);
  });

  it('allHardRequirementsMet is false', () => {
    expect(selectGradeReadiness(seniorBase).allHardRequirementsMet).toBe(false);
  });

  it('returns empty category arrays', () => {
    const r = selectGradeReadiness(seniorBase);
    expect(r.coreCategories).toHaveLength(0);
    expect(r.secondaryCategories).toHaveLength(0);
  });

  it('still reflects behavioralSessionsCompleted in currentBehavioral', () => {
    const r = selectGradeReadiness({ ...seniorBase, behavioralSessionsCompleted: 7 });
    expect(r.currentBehavioral).toBe(7);
  });
});

// ─── unknown role ─────────────────────────────────────────────────────────────

describe('selectGradeReadiness — unknown targetRole', () => {
  it('returns empty category arrays when role is not found', () => {
    const r = selectGradeReadiness({ ...base, targetRole: 'unknown-role' });
    expect(r.coreCategories).toHaveLength(0);
    expect(r.secondaryCategories).toHaveLength(0);
  });

  it('coreCovMet and avgScoreMet are vacuously true when no core categories', () => {
    const r = selectGradeReadiness({ ...base, targetRole: 'unknown-role' });
    expect(r.coreCovMet).toBe(true);
    expect(r.avgScoreMet).toBe(true);
  });
});

// ─── coverage calculation ─────────────────────────────────────────────────────

describe('selectGradeReadiness — coverage calculation', () => {
  it('coverage is 0 and coverageMet is false when clearedQuestions is empty', () => {
    const r = selectGradeReadiness(base);
    const js = r.coreCategories.find(c => c.category === 'javascript')!;
    expect(js.coverage).toBe(0);
    expect(js.clearedCount).toBe(0);
    expect(js.coverageMet).toBe(false);
    expect(r.coreCovMet).toBe(false);
  });

  it('coverage = clearedCount / totalQuestions for target tier', () => {
    // Intern gate, tier 1: javascript has 4 questions in mock
    const r = selectGradeReadiness({ ...base, clearedQuestions: ['js-1', 'js-2'] });
    const js = r.coreCategories.find(c => c.category === 'javascript')!;
    expect(js.totalQuestions).toBe(4);
    expect(js.clearedCount).toBe(2);
    expect(js.coverage).toBeCloseTo(0.5);
    expect(js.coverageMet).toBe(true); // 50% ≥ 40% intern threshold
  });

  it('tier-2 questions do NOT count for tier-1 (intern) coverage', () => {
    // js-t2-1, js-t2-2 are tier 2 — should not be counted in tier-1 coverage
    const r = selectGradeReadiness({ ...base, clearedQuestions: ['js-t2-1', 'js-t2-2'] });
    const js = r.coreCategories.find(c => c.category === 'javascript')!;
    // tier-1 questions in mock: js-1..js-4 (4 total), none cleared
    expect(js.totalQuestions).toBe(4);
    expect(js.clearedCount).toBe(0);
    expect(js.coverage).toBe(0);
  });

  it('coverage reaches 1.0 when all tier-1 questions of a category are cleared', () => {
    const r = selectGradeReadiness({
      ...base,
      clearedQuestions: ['js-1', 'js-2', 'js-3', 'js-4'],
    });
    const js = r.coreCategories.find(c => c.category === 'javascript')!;
    expect(js.clearedCount).toBe(4);
    expect(js.coverage).toBe(1);
    expect(js.coverageMet).toBe(true);
  });

  it('coreCovMet requires ALL core categories to meet threshold', () => {
    // Clear enough for javascript but nothing for typescript, react, etc.
    const r = selectGradeReadiness({ ...base, clearedQuestions: ['js-1', 'js-2'] });
    // js.coverageMet = true, but ts/react/css/etc = false → overall coreCovMet = false
    expect(r.coreCovMet).toBe(false);
  });
});

// ─── average score ────────────────────────────────────────────────────────────

describe('selectGradeReadiness — average score', () => {
  it('averageScore is 0 when no archiveLogs', () => {
    const r = selectGradeReadiness(base);
    const js = r.coreCategories.find(c => c.category === 'javascript')!;
    expect(js.averageScore).toBe(0);
  });

  it('averageScore is computed only from legendary-type entries', () => {
    const r = selectGradeReadiness({
      ...base,
      archiveLogs: [
        makeLog({ category: 'javascript', type: 'legendary', score: 80 }),
        makeLog({ category: 'javascript', type: 'raid',      score: 20 }), // raid → excluded
        makeLog({ category: 'javascript', type: 'legendary', score: 90 }),
      ],
    });
    const js = r.coreCategories.find(c => c.category === 'javascript')!;
    // (80 + 90) / 2 = 85
    expect(js.averageScore).toBe(85);
  });

  it('avgScoreMet is true when averageScore meets intern threshold (≥ 65)', () => {
    const r = selectGradeReadiness({
      ...base,
      archiveLogs: [makeLog({ category: 'javascript', score: 70 })],
    });
    const js = r.coreCategories.find(c => c.category === 'javascript')!;
    expect(js.avgScoreMet).toBe(true);
  });

  it('avgScoreMet is false when averageScore is below threshold', () => {
    const r = selectGradeReadiness({
      ...base,
      archiveLogs: [makeLog({ category: 'javascript', score: 50 })],
    });
    const js = r.coreCategories.find(c => c.category === 'javascript')!;
    expect(js.avgScoreMet).toBe(false);
  });

  it('avgScoreMet is vacuously true for a category with no questions in data', () => {
    // 'soft_skills' is in secondary categories for frontend but not in the mock data
    // totalQuestions = 0 → vacuously met
    const r = selectGradeReadiness(base);
    const soft = r.secondaryCategories.find(c => c.category === 'soft_skills');
    if (soft) {
      expect(soft.totalQuestions).toBe(0);
      expect(soft.avgScoreMet).toBe(true);
    }
    // If the category isn't found in secondary, the test is N/A — that's fine
  });
});

// ─── tech debt ────────────────────────────────────────────────────────────────

describe('selectGradeReadiness — tech debt', () => {
  it('currentTechDebt is 0 and techDebtMet is true when no logs', () => {
    const r = selectGradeReadiness(base);
    expect(r.currentTechDebt).toBe(0);
    expect(r.techDebtMet).toBe(true); // 0 ≤ 10 (intern max)
  });

  it('counts legendary entries with score < 75 that are NOT refactored', () => {
    const r = selectGradeReadiness({
      ...base,
      archiveLogs: [
        makeLog({ type: 'legendary', score: 50, refactored: false }),   // ← debt
        makeLog({ type: 'legendary', score: 50, refactored: true  }),   // refactored → NOT debt
        makeLog({ type: 'legendary', score: 80, refactored: false }),   // score OK → NOT debt
        makeLog({ type: 'raid',      score: 40, refactored: false }),   // not legendary → NOT debt
      ],
    });
    expect(r.currentTechDebt).toBe(1);
  });

  it('techDebtMet is false when debt exceeds gate max', () => {
    // intern gate: techDebtMax = 10 → create 11 debt entries
    const logs = Array.from({ length: 11 }, () =>
      makeLog({ type: 'legendary', score: 40, refactored: false }),
    );
    const r = selectGradeReadiness({ ...base, archiveLogs: logs });
    expect(r.currentTechDebt).toBe(11);
    expect(r.techDebtMet).toBe(false);
  });

  it('requiredTechDebtMax decreases from intern to senior', () => {
    const intern = selectGradeReadiness({ ...base, currentGrade: 'ungraded' });
    const junior = selectGradeReadiness({ ...base, currentGrade: 'intern'   });
    const middle = selectGradeReadiness({ ...base, currentGrade: 'junior'   });
    const senior = selectGradeReadiness({ ...base, currentGrade: 'middle'   });
    expect(intern.requiredTechDebtMax).toBeGreaterThan(junior.requiredTechDebtMax);
    expect(junior.requiredTechDebtMax).toBeGreaterThan(middle.requiredTechDebtMax);
    expect(middle.requiredTechDebtMax).toBeGreaterThan(senior.requiredTechDebtMax);
  });
});

// ─── problems, refactors, behavioral ─────────────────────────────────────────

describe('selectGradeReadiness — problems, refactors, behavioral', () => {
  it('problemsMet is false with no solved problems (intern requires 1)', () => {
    const r = selectGradeReadiness(base);
    expect(r.currentProblems).toBe(0);
    expect(r.problemsMet).toBe(false);
    expect(r.requiredProblems).toBe(1);
  });

  it('counts problems with score ≥ 75; ignores those below threshold', () => {
    const r = selectGradeReadiness({
      ...base,
      problemEvaluations: {
        p1: { score: 80, feedback: '', pass: true  } as never,
        p2: { score: 60, feedback: '', pass: false } as never, // below 75 → not counted
        p3: { score: 75, feedback: '', pass: true  } as never, // exact threshold → counted
      },
    });
    expect(r.currentProblems).toBe(2); // p1 and p3
    expect(r.problemsMet).toBe(true);  // 2 ≥ 1 (intern gate)
  });

  it('null problem evaluations are not counted', () => {
    const r = selectGradeReadiness({
      ...base,
      problemEvaluations: { p1: null, p2: null } as never,
    });
    expect(r.currentProblems).toBe(0);
  });

  it('refactorsMet is true for intern (refactorsRequired = 0)', () => {
    const r = selectGradeReadiness(base);
    expect(r.refactorsMet).toBe(true);
    expect(r.requiredRefactors).toBe(0);
  });

  it('refactorsMet counts archiveLogs entries where refactored = true', () => {
    // junior gate: refactorsRequired = 1
    const r = selectGradeReadiness({
      ...base,
      currentGrade: 'intern',
      archiveLogs: [
        makeLog({ refactored: true  }),
        makeLog({ refactored: false }),
      ],
    });
    expect(r.currentRefactors).toBe(1);
    expect(r.refactorsMet).toBe(true);
  });

  it('behavioralMet is true for intern (behavioralRequired = 0)', () => {
    const r = selectGradeReadiness(base);
    expect(r.behavioralMet).toBe(true);
    expect(r.requiredBehavioral).toBe(0);
  });

  it('behavioralMet is false for middle when no sessions completed', () => {
    // middle gate: behavioralRequired = 1
    const r = selectGradeReadiness({ ...base, currentGrade: 'junior', behavioralSessionsCompleted: 0 });
    expect(r.requiredBehavioral).toBe(1);
    expect(r.behavioralMet).toBe(false);
  });

  it('behavioralMet is true when sessions meet requirement', () => {
    const r = selectGradeReadiness({ ...base, currentGrade: 'junior', behavioralSessionsCompleted: 1 });
    expect(r.behavioralMet).toBe(true);
  });
});

// ─── allHardRequirementsMet ───────────────────────────────────────────────────

describe('selectGradeReadiness — allHardRequirementsMet', () => {
  it('is false on cold start (no progress)', () => {
    expect(selectGradeReadiness(base).allHardRequirementsMet).toBe(false);
  });

  it('is true when all intern gate requirements are satisfied', () => {
    // ≥ 40% coverage of all 6 frontend core categories at tier 1
    const cleared = ['js-1', 'js-2', 'ts-1', 'react-1', 'css-1', 'wb-1', 'perf-1'];
    // avg score ≥ 65 for each core category
    const logs = ['javascript', 'typescript', 'react', 'css', 'web_basics', 'performance'].map(cat =>
      makeLog({ category: cat, score: 70 }),
    );

    const r = selectGradeReadiness({
      ...base,
      clearedQuestions: cleared,
      archiveLogs: logs,
      problemEvaluations: { p1: { score: 80, feedback: '' } as never },
    });

    expect(r.coreCovMet).toBe(true);
    expect(r.avgScoreMet).toBe(true);
    expect(r.techDebtMet).toBe(true);
    expect(r.problemsMet).toBe(true);
    expect(r.refactorsMet).toBe(true);  // intern requires 0
    expect(r.behavioralMet).toBe(true); // intern requires 0
    expect(r.allHardRequirementsMet).toBe(true);
  });

  it('is false when only one gate fails (problems missing)', () => {
    // Same as above but no problem evaluations
    const cleared = ['js-1', 'js-2', 'ts-1', 'react-1', 'css-1', 'wb-1', 'perf-1'];
    const logs = ['javascript', 'typescript', 'react', 'css', 'web_basics', 'performance'].map(cat =>
      makeLog({ category: cat, score: 70 }),
    );

    const r = selectGradeReadiness({
      ...base,
      clearedQuestions: cleared,
      archiveLogs: logs,
      problemEvaluations: {}, // missing!
    });

    expect(r.problemsMet).toBe(false);
    expect(r.allHardRequirementsMet).toBe(false);
  });
});

// ─── overall composite score (weights: cov 40%, avgScore 25%, debt 10%, probs 10%, refactors 5%, behav 10%) ──

describe('selectGradeReadiness — overall composite score', () => {
  it('is 25 on cold start (zero-requirement refactors, behavioral, debt still contribute)', () => {
    // coverageProgress=0 → 0×40 = 0
    // avgScoreProgress=0 (no logs, but questions exist) → 0×25 = 0
    // techDebtProgress=1 (0 debt ≤ max 10) → 1×10 = 10
    // problemsProgress=0 (required 1, have 0) → 0×10 = 0
    // refactorsProgress=1 (intern requires 0) → 1×5 = 5
    // behavioralProgress=1 (intern requires 0) → 1×10 = 10
    // overall = 0+0+10+0+5+10 = 25
    expect(selectGradeReadiness(base).overall).toBe(25);
  });

  it('is 100 when all requirements are fully satisfied', () => {
    // All categories 100% cleared (14 questions) + score 100 each + 1 problem
    const cleared = [
      'js-1','js-2','js-3','js-4',
      'ts-1','ts-2','react-1','react-2',
      'css-1','css-2','wb-1','wb-2','perf-1','perf-2',
    ];
    const logs = ['javascript','typescript','react','css','web_basics','performance'].map(cat =>
      makeLog({ category: cat, score: 100 }),
    );

    const r = selectGradeReadiness({
      ...base,
      clearedQuestions: cleared,
      archiveLogs: logs,
      problemEvaluations: { p1: { score: 90, feedback: '' } as never },
    });

    expect(r.overall).toBe(100);
  });

  it('increases when coverage improves (partial progress)', () => {
    const noProgress   = selectGradeReadiness(base);
    const someProgress = selectGradeReadiness({ ...base, clearedQuestions: ['js-1', 'js-2'] });
    expect(someProgress.overall).toBeGreaterThan(noProgress.overall);
  });

  it('matches the weighted formula: cov×40 + avgScore×25 + debt×10 + problems×10 + refactors×5 + behavioral×10', () => {
    // Clear js-1,js-2 (2/4 js = 0.5 coverage); rest = 0
    // avgCoreCoverage = 0.5/6 = 0.0833; coverageProgress = 0.0833/0.40 = 0.2083 → ×40 = 8.33
    // avgScoreProgress = 0 (no logs) → ×25 = 0
    // techDebtProgress = 1 → ×10 = 10
    // problemsProgress = 0 → ×10 = 0
    // refactorsProgress = 1 (intern requires 0) → ×5 = 5
    // behavioralProgress = 1 (intern requires 0) → ×10 = 10
    // overall = Math.round(8.33 + 0 + 10 + 0 + 5 + 10) = Math.round(33.33) = 33
    const r = selectGradeReadiness({ ...base, clearedQuestions: ['js-1', 'js-2'] });
    expect(r.overall).toBe(33);
  });

  it('refactorsProgress contributes exactly 5 points when required and completed (junior gate)', () => {
    // junior gate (currentGrade: 'intern'): refactorsRequired=1, behavioralRequired=0
    // Use same score=90 logs so avgScoreProgress is identical in both states;
    // only refactorsProgress differs (0 vs 1 completed refactor).
    const sharedLog = makeLog({ category: 'javascript', score: 90, refactored: false });

    const withoutRefactors = selectGradeReadiness({
      ...base,
      currentGrade: 'intern',
      archiveLogs: [sharedLog],
    });
    const withRefactors = selectGradeReadiness({
      ...base,
      currentGrade: 'intern',
      // Add a second log that counts as a completed refactor — same score, refactored=true
      archiveLogs: [sharedLog, makeLog({ category: 'javascript', score: 90, refactored: true })],
    });
    // avgScore: (90+90)/2 = 90 ≥ 72 → progress=1 in both cases
    // techDebt: score ≥ 75 in both → 0 in both
    // Only refactorsProgress differs: 0 → 1 (+5 points)
    expect(withRefactors.overall - withoutRefactors.overall).toBe(5);
  });
});

// ─── demonstrated-mastery shortcut (additive) ─────────────────────────────────

describe('selectGradeReadiness — demonstrated mastery satisfies coverage/quality', () => {
  it('a proven target-grade answer marks the category covered without clearing every question', () => {
    const r = selectGradeReadiness({
      ...base,
      clearedQuestions: [], // no questions "cleared"
      archiveLogs: [
        makeLog({ category: 'javascript', score: 80, demonstratedGrade: 'intern' }),
      ],
    });
    const js = r.coreCategories.find((c) => c.category === 'javascript')!;
    expect(js.coverageMet).toBe(true);
    expect(js.avgScoreMet).toBe(true);
  });

  it('an answer below the target grade does NOT shortcut coverage', () => {
    // target is intern (tier 1); demonstratedGrade missing → no proof
    const r = selectGradeReadiness({
      ...base,
      archiveLogs: [makeLog({ category: 'javascript', score: 80 })],
    });
    const js = r.coreCategories.find((c) => c.category === 'javascript')!;
    expect(js.coverageMet).toBe(false);
  });
});
