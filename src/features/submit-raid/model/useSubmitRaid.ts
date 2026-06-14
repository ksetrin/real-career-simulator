import { useGameStore } from '../../../shared/store/useGameStore';
import { useSessionStore } from '../../../shared/store/useSessionStore';
import { evaluateRaidWithOracle } from '../../../shared/api/oracle';
import { COMPANY_CERTIFIES_GRADE, getTargetGrade } from '../../../shared/constants/gradeSystem';
import type { ArchiveEntry, Offer } from '../../../shared/types';
import { generateOffer } from '../../../entities/raid/model/raidSlice';
import { selectSkillEffects } from '../../../entities/skills/model/skillsSlice';
import {
  EXP_PER_LEVEL,
  RAID_WIN_SCORE_THRESHOLD,
  RAID_WIN_EXP_REWARD,
  RAID_LOSS_EXP_REWARD,
  RAID_WIN_GOLD_REWARD,
} from '../../../shared/constants/economy';

export const useSubmitRaid = () => {
  const raidCurrentIdx = useGameStore(s => s.raidCurrentIdx);
  const raidQuestions = useGameStore(s => s.raidQuestions);
  const raidAnswers = useGameStore(s => s.raidAnswers);
  const raidUserAnswer = useGameStore(s => s.raidUserAnswer);
  const targetCompanyId = useGameStore(s => s.targetCompanyId);
  const exp = useGameStore(s => s.exp);
  const level = useGameStore(s => s.level);
  const gold = useGameStore(s => s.gold);
  const offers = useGameStore(s => s.offers);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);
  const currentGrade = useGameStore(s => s.currentGrade);

  const advanceRaid = useGameStore(s => s.actions.advanceRaid);
  const beginRaidEvaluation = useGameStore(s => s.actions.beginRaidEvaluation);
  const applyRaidResult = useGameStore(s => s.actions.applyRaidResult);
  const setRaidState = useGameStore(s => s.actions.setRaidState);
  const recordTelemetry = useGameStore(s => s.actions.recordTelemetry);

  const submitRaidQuestion = async () => {
    const newAnswers = [...raidAnswers, raidUserAnswer];

    if (raidCurrentIdx < raidQuestions.length - 1) {
      advanceRaid(newAnswers);
      return;
    }

    beginRaidEvaluation(newAnswers);

    // Certification raids are judged at the grade the company certifies;
    // open-market raids use the player's next target grade.
    const raidTargetGrade =
      (targetCompanyId && COMPANY_CERTIFIES_GRADE[targetCompanyId]) || getTargetGrade(currentGrade);

    try {
      const result = await evaluateRaidWithOracle(
        raidQuestions,
        newAnswers,
        activeProviders,
        providerKeys,
        providers,
        unlockedSkills,
        raidTargetGrade
      );

      const entry: ArchiveEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type: 'raid',
        title: targetCompanyId ? 'Company Interview Result' : 'Boss Raid Result',
        score: result.score,
        details: { questions: raidQuestions, answers: newAnswers, feedback: result.feedback },
      };

      let newExp = exp;
      let newLevel = level;
      let newGold = gold;
      const newOffers = [...offers];
      let rolled: Offer | null = null;

      if (result.score >= RAID_WIN_SCORE_THRESHOLD) {
        const diff = targetCompanyId
          ? (targetCompanyId === 'startup' ? 'junior' : targetCompanyId === 'fintech' ? 'senior' : 'architect')
          : (level < 5 ? 'junior' : level < 10 ? 'senior' : 'architect');

        const skillEffects = selectSkillEffects(unlockedSkills);
        rolled = generateOffer(diff, targetCompanyId, skillEffects.rarityBoost);
        newOffers.push(rolled);
        newExp += RAID_WIN_EXP_REWARD;
        if (newExp >= EXP_PER_LEVEL) { newExp -= EXP_PER_LEVEL; newLevel += 1; }
        newGold += RAID_WIN_GOLD_REWARD;
      } else {
        newExp = (newExp + RAID_LOSS_EXP_REWARD) % EXP_PER_LEVEL;
      }

      applyRaidResult({
        result,
        entry,
        raidAnswers: newAnswers,
        exp: newExp,
        level: newLevel,
        gold: newGold,
        offers: newOffers,
        rolledOffer: rolled,
      });
      useSessionStore.getState().setRaidResult(result);
      recordTelemetry(result.providerId, result.tokens, result.score);
    } catch {
      setRaidState('inactive');
    }
  };

  return { submitRaidQuestion };
};
