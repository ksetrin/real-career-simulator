import { useGameStore } from '../../../shared/store/useGameStore';
import { selectCurrentFocus } from '../../../entities/economy/model/economySlice';
import { filterRecentFocus } from '../../../entities/economy/lib/focusCalc';
import { MAX_FOCUS_CAPACITY, EXP_PER_LEVEL, SKILL_EXP_PER_LEVEL, TRAINING_EXP_REWARD } from '../../../shared/constants/economy';

export const useTrainingClaim = () => {
  const exp = useGameStore(s => s.exp);
  const level = useGameStore(s => s.level);
  const skills = useGameStore(s => s.skills);
  const focusHistory = useGameStore(s => s.focusHistory);
  const showLevelUp = useGameStore(s => s.showLevelUp);
  const currentFocus = useGameStore(selectCurrentFocus);

  const applyTrainingResult = useGameStore(s => s.actions.applyTrainingResult);

  const claimTraining = (isCorrect: boolean, category: string) => {
    if (currentFocus === 0) return;

    let expAfter = exp;
    let levelAfter = level;
    let levelUpState = showLevelUp;
    const newSkills = { ...skills };

    if (isCorrect) {
      expAfter += TRAINING_EXP_REWARD;
      if (expAfter >= EXP_PER_LEVEL) { expAfter -= EXP_PER_LEVEL; levelAfter += 1; levelUpState = true; }
      const sk = newSkills[category] || { level: 1, exp: 0 };
      let nExp = sk.exp + TRAINING_EXP_REWARD;
      let nLvl = sk.level;
      if (nExp >= SKILL_EXP_PER_LEVEL) { nLvl += 1; nExp -= SKILL_EXP_PER_LEVEL; }
      newSkills[category] = { level: nLvl, exp: nExp };
    }

    const newFocusHistory = [...filterRecentFocus(focusHistory), Date.now()].slice(-MAX_FOCUS_CAPACITY);

    applyTrainingResult({
      expAfter,
      levelAfter,
      showLevelUp: levelUpState,
      skills: newSkills,
      focusHistory: newFocusHistory,
    });
  };

  return { currentFocus, claimTraining };
};
