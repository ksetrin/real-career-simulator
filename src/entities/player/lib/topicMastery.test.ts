import { describe, it, expect } from 'vitest';
import type { ArchiveEntry, GradeId } from '../../../shared/types';
import {
  categoryProvenTier,
  selectTopicMastery,
  countProvenAtGrade,
} from './topicMastery';

const log = (over: Partial<ArchiveEntry>): ArchiveEntry => ({
  id: Math.random().toString(36),
  date: new Date().toISOString(),
  type: 'legendary',
  title: 't',
  category: 'react',
  score: 85,
  details: {},
  ...over,
});

describe('categoryProvenTier', () => {
  it('is 0 with no evidence', () => {
    expect(categoryProvenTier([], 'react')).toBe(0);
  });

  it('a closed-book passing answer proves its full demonstrated tier', () => {
    const logs = [log({ category: 'react', score: 88, demonstratedGrade: 'middle' })];
    expect(categoryProvenTier(logs, 'react')).toBe(3); // middle = tier 3
  });

  it('discounts Concept Tree (open-book) evidence', () => {
    // senior (tier 4) × 0.6 = 2.4 → floor 2 (junior)
    const logs = [log({ category: 'react', type: 'concept', score: 90, demonstratedGrade: 'senior' })];
    expect(categoryProvenTier(logs, 'react')).toBe(2);
  });

  it('ignores answers below the passing threshold', () => {
    const logs = [log({ category: 'react', score: 50, demonstratedGrade: 'senior' })];
    expect(categoryProvenTier(logs, 'react')).toBe(0);
  });

  it('ignores answers without a demonstrated grade', () => {
    const logs = [log({ category: 'react', score: 95 })];
    expect(categoryProvenTier(logs, 'react')).toBe(0);
  });

  it('takes the best evidence across answers', () => {
    const logs = [
      log({ category: 'react', score: 80, demonstratedGrade: 'intern' }),
      log({ category: 'react', score: 80, demonstratedGrade: 'senior' }),
    ];
    expect(categoryProvenTier(logs, 'react')).toBe(4);
  });
});

describe('selectTopicMastery', () => {
  it('reports proven grade and recognises levels above your rank via bestRawGrade', () => {
    const logs = [
      log({ category: 'react', type: 'concept', score: 90, demonstratedGrade: 'senior' }),
    ];
    const [m] = selectTopicMastery(logs, ['react']);
    expect(m.provenGrade).toBe('junior');     // discounted
    expect(m.bestRawGrade).toBe('senior');     // raw recognition
    expect(m.evidenceCount).toBe(1);
  });

  it('returns null proven grade for untouched categories', () => {
    const [m] = selectTopicMastery([], ['css']);
    expect(m.provenGrade).toBeNull();
    expect(m.provenTier).toBe(0);
  });
});

describe('countProvenAtGrade', () => {
  it('counts categories proven at or above the target grade', () => {
    const logs = [
      log({ category: 'react', score: 85, demonstratedGrade: 'junior' }),
      log({ category: 'css', score: 85, demonstratedGrade: 'intern' }),
    ];
    const mastery = selectTopicMastery(logs, ['react', 'css']);
    expect(countProvenAtGrade(mastery, 'intern' as GradeId)).toBe(2);
    expect(countProvenAtGrade(mastery, 'junior' as GradeId)).toBe(1);
  });
});
