import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateRaidWithOracle } from '../../../shared/api/oracle';
import type { ArchiveEntry, Offer } from '../../../shared/types';
import { generateOffer } from '../../../entities/raid/model/raidSlice';
import { selectSkillEffects } from '../../../entities/skills/model/skillsSlice';

export const useSubmitRaid = () => {
  const raidCurrentIdx = useGameStore(s => s.raidCurrentIdx);
  const raidQuestions = useGameStore(s => s.raidQuestions);
  const raidAnswers = useGameStore(s => s.raidAnswers);
  const raidUserAnswer = useGameStore(s => s.raidUserAnswer);
  const targetCompanyId = useGameStore(s => s.targetCompanyId);
  const exp = useGameStore(s => s.exp);
  const level = useGameStore(s => s.level);
  const crystals = useGameStore(s => s.crystals);
  const offers = useGameStore(s => s.offers);
  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);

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

    try {
      const result = await evaluateRaidWithOracle(
        raidQuestions,
        newAnswers,
        activeProviders,
        providerKeys,
        providers,
        unlockedSkills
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
      let newCrystals = crystals;
      const newOffers = [...offers];
      let rolled: Offer | null = null;

      if (result.score >= 80) {
        const diff = targetCompanyId
          ? (targetCompanyId === 'startup' ? 'junior' : targetCompanyId === 'fintech' ? 'senior' : 'architect')
          : (level < 5 ? 'junior' : level < 10 ? 'senior' : 'architect');

        const skillEffects = selectSkillEffects(unlockedSkills);
        rolled = generateOffer(diff, targetCompanyId, skillEffects.rarityBoost);
        newOffers.push(rolled);
        newExp += 100;
        if (newExp >= 100) { newExp -= 100; newLevel += 1; }
        newCrystals += 5;
      } else {
        newExp = (newExp + 10) % 100;
      }

      applyRaidResult({
        result,
        entry,
        raidAnswers: newAnswers,
        exp: newExp,
        level: newLevel,
        crystals: newCrystals,
        offers: newOffers,
        rolledOffer: rolled,
      });
      recordTelemetry(result.providerId, result.tokens, result.score);
    } catch {
      setRaidState('inactive');
    }
  };

  return { submitRaidQuestion };
};

