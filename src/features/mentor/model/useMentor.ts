import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { evaluateWithOracle } from '../../../shared/api/oracle';
import { MENTEE_ANSWERS } from '../data/menteeAnswers';
import type { MenteeSubmission } from '../data/menteeAnswers';

export type MentorPhase = 'idle' | 'reviewing' | 'evaluating' | 'result';

export interface MentorResult {
  score: number;
  feedback: string;
  mentorXP: number;
}

const pickRandom = (): MenteeSubmission => {
  return MENTEE_ANSWERS[Math.floor(Math.random() * MENTEE_ANSWERS.length)];
};

export const useMentor = () => {
  const [phase, setPhase] = useState<MentorPhase>('idle');
  const [currentSubmission, setCurrentSubmission] = useState<MenteeSubmission | null>(null);
  const [mentorFeedback, setMentorFeedback] = useState('');
  const [result, setResult] = useState<MentorResult | null>(null);
  const [totalMentorXP, setTotalMentorXP] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const unlockedSkills = useGameStore(s => s.unlockedSkills);
  const addGold = useGameStore(s => s.actions.addGold);
  const unlockSkill = useGameStore(s => s.actions.unlockSkill);
  const addArchiveEntry = useGameStore(s => s.actions.addArchiveEntry);

  const loadNext = useCallback(() => {
    setCurrentSubmission(pickRandom());
    setMentorFeedback('');
    setResult(null);
    setError(null);
    setPhase('reviewing');
  }, []);

  const loadSpecific = useCallback((submission: MenteeSubmission) => {
    setCurrentSubmission(submission);
    setMentorFeedback('');
    setResult(null);
    setError(null);
    setPhase('reviewing');
  }, []);

  const submit = useCallback(async () => {
    if (!currentSubmission || !mentorFeedback.trim() || phase === 'evaluating') return;
    setPhase('evaluating');
    setError(null);

    const systemPrompt = `Ты — Главный Ментор. Оцени качество фидбека, который дал ментор студенту.
Вопрос был: ${currentSubmission.question}
Ответ студента: ${currentSubmission.menteeAnswer}
Фидбек ментора: ${mentorFeedback}

Оцени от 0 до 100: конструктивность, точность, поддерживающий тон, конкретность советов.
Верни ТОЛЬКО JSON без маркдауна: {"score": number, "feedback": "что хорошо/плохо в фидбеке ментора", "mentorXP": число от 5 до 25}`;

    try {
      // We use evaluateWithOracle but treat question/correctAnswer/userAnswer as the full prompt
      // by packing everything into userAnswer and using a neutral question/answer
      const evaluation = await evaluateWithOracle(
        currentSubmission.question,
        systemPrompt,
        mentorFeedback,
        activeProviders,
        providerKeys,
        providers,
        unlockedSkills,
      );

      const rawScore = typeof evaluation.score === 'number' ? evaluation.score : 50;
      const clampedScore = Math.max(0, Math.min(100, rawScore));
      const earnedXP = Math.floor(clampedScore / 4);

      // Parse mentorXP from feedback field if oracle embeds it
      let mentorXP = earnedXP;
      try {
        const feedbackText = evaluation.feedback || evaluation.mentorExplanation || '';
        const xpMatch = feedbackText.match(/"mentorXP"\s*:\s*(\d+)/);
        if (xpMatch) mentorXP = Math.max(5, Math.min(25, parseInt(xpMatch[1], 10)));
      } catch {
        // keep earnedXP
      }

      const mentorResult: MentorResult = {
        score: clampedScore,
        feedback: evaluation.feedback || evaluation.mentorExplanation || 'Оценка получена.',
        mentorXP,
      };

      setResult(mentorResult);
      setTotalMentorXP(prev => prev + mentorXP);
      setReviewCount(prev => prev + 1);

      if (clampedScore >= 70) {
        addGold(5);
        if (!unlockedSkills.includes('mentor_level_1')) {
          unlockSkill('mentor_level_1');
        }
      }
      if (clampedScore >= 85) {
        addGold(10);
      }

      addArchiveEntry({
        id: `mentor-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'mentor',
        title: currentSubmission.question.length > 70 ? currentSubmission.question.slice(0, 70) + '…' : currentSubmission.question,
        category: currentSubmission.category,
        score: clampedScore,
        details: {
          question: currentSubmission.question,
          userAnswer: mentorFeedback,
          feedback: mentorResult.feedback,
        },
      });
      setPhase('result');
    } catch {
      setError('Не удалось подключиться к Oracle. Проверь настройки провайдера.');
      setPhase('reviewing');
    }
  }, [currentSubmission, mentorFeedback, phase, activeProviders, providerKeys, providers, unlockedSkills, addGold, unlockSkill, addArchiveEntry]);

  const reset = useCallback(() => {
    setPhase('idle');
    setCurrentSubmission(null);
    setMentorFeedback('');
    setResult(null);
    setError(null);
  }, []);

  return {
    phase,
    currentSubmission,
    mentorFeedback,
    setMentorFeedback,
    result,
    totalMentorXP,
    reviewCount,
    error,
    loadNext,
    loadSpecific,
    submit,
    reset,
  };
};
