import { useState } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import { sound } from '../../../shared/utils/soundEffects';
import type { SkillNode } from '../../../entities/skills';

export interface SkillChallengeResult {
  score: number;
  feedback: string;
  passed: boolean;
}

export const useSkillChallenge = (skill: SkillNode | null) => {
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys    = useGameStore(s => s.providerKeys);
  const providers       = useGameStore(s => s.providers);
  const unlockSkill     = useGameStore(s => s.actions.unlockSkill);

  const [userAnswer,  setUserAnswer]  = useState('');
  const [isGrading,   setIsGrading]   = useState(false);
  const [gradeResult, setGradeResult] = useState<SkillChallengeResult | null>(null);
  const [gradeError,  setGradeError]  = useState<string | null>(null);

  const reset = () => {
    setUserAnswer('');
    setGradeResult(null);
    setGradeError(null);
    setIsGrading(false);
  };

  const handleGrade = async () => {
    if (!skill || !userAnswer.trim()) return;
    setIsGrading(true);
    setGradeError(null);
    setGradeResult(null);
    try {
      const result = await evaluateWithOracle(
        skill.curriculum.challengeQuestion,
        'An elegant, technically sound engineering solution explaining core concepts clearly.',
        userAnswer,
        activeProviders,
        providerKeys,
        providers,
      );
      const passed = result.score >= 80;
      setGradeResult({ score: result.score, feedback: result.feedback || 'No feedback.', passed });
      if (passed) {
        unlockSkill(skill.id);
        sound.playUnlock();
      }
    } catch {
      setGradeError('All Oracle connections failed. Check provider settings or use QA bypass.');
    } finally {
      setIsGrading(false);
    }
  };

  const handleQABypass = () => {
    if (!skill) return;
    unlockSkill(skill.id);
    sound.playUnlock();
    setGradeResult({ score: 100, feedback: '[QA BYPASS] Unlocked instantly.', passed: true });
  };

  return {
    userAnswer, setUserAnswer,
    isGrading,
    gradeResult,
    gradeError,
    reset,
    handleGrade,
    handleQABypass,
  };
};
