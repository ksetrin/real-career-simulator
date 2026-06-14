import { describe, it, expect } from 'vitest';
import { selectRankRoadmap, type RankRoadmapInput } from './careerPath';

const baseInput: RankRoadmapInput = {
  currentGrade: 'ungraded',
  targetRole: 'frontend',
  clearedQuestions: [],
  archiveLogs: [],
  problemEvaluations: {},
  behavioralSessionsCompleted: 0,
  faction: null,
  legendaryAnswerCount: 0,
};

describe('selectRankRoadmap', () => {
  it('targets Intern for an ungraded player', () => {
    expect(selectRankRoadmap(baseInput).targetGrade).toBe('intern');
  });

  it('a fresh player starts on the warm-up step', () => {
    const r = selectRankRoadmap(baseInput);
    expect(r.steps[0].id).toBe('warmup');
    expect(r.activeIdx).toBe(0);
    expect(r.allDone).toBe(false);
    expect(r.steps[0].current).toBe(0);
    expect(r.steps[0].target).toBe(3);
  });

  it('always ends with the certification interview step', () => {
    const r = selectRankRoadmap(baseInput);
    expect(r.steps[r.steps.length - 1].id).toBe('certify');
  });

  it('answering 3+ questions completes the warm-up and advances the active step', () => {
    const r = selectRankRoadmap({ ...baseInput, legendaryAnswerCount: 5 });
    expect(r.steps[0].done).toBe(true);
    expect(r.activeIdx).toBeGreaterThan(0);
  });

  it('omits Intern-irrelevant steps (no behavioral/refactor at Intern gate)', () => {
    const ids = selectRankRoadmap(baseInput).steps.map((s) => s.id);
    expect(ids).not.toContain('behavioral');
    expect(ids).not.toContain('refactors');
    expect(ids).toContain('problems'); // Intern requires 1 problem
  });
});
