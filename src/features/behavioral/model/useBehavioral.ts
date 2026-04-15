import { useState, useCallback } from 'react';
import { useGameStore } from '../../../shared/store/useGameStore';
import { extractJSONFromLLMResponse } from '../../../shared/api/parser';
import type { LLMProvider } from '../../../shared/types';

const BEHAVIORAL_QUESTIONS = [
  'Расскажите о ситуации, когда вы не согласились с решением команды',
  'Опишите случай, когда вы провалили дедлайн',
  'Расскажите о самом сложном техническом решении, которое вам приходилось принимать',
  'Опишите конфликт с коллегой и как вы его решили',
  'Расскажите о ситуации, когда вы взяли на себя лидерство без формальных полномочий',
  'Опишите момент, когда вы учились на своей ошибке',
  'Расскажите о проекте, которым вы особенно гордитесь',
  'Опишите ситуацию, когда вам пришлось работать с трудным заказчиком или стейкхолдером',
  'Расскажите о случае, когда вам нужно было быстро освоить новую технологию',
  'Опишите ситуацию, когда требования изменились в середине проекта',
  'Расскажите о самом сложном баге, который вам пришлось дебажить',
  'Опишите случай, когда вы не справились с задачей и как вышли из ситуации',
  'Расскажите о ситуации, когда вы приняли решение без достаточной информации',
  'Опишите момент, когда вы должны были дать сложный фидбек коллеге',
  'Расскажите о ситуации, когда вы успешно расставили приоритеты при нескольких срочных задачах',
  'Опишите случай, когда ваша идея была отвергнута и как вы с этим справились',
  'Расскажите о проекте с жёсткими ограничениями ресурсов и сроков',
  'Опишите ситуацию, когда вы наставляли junior-разработчика',
  'Расскажите о случае, когда вы успешно убедили команду изменить технический подход',
  'Опишите момент, когда вам пришлось балансировать между качеством и скоростью доставки',
  'Расскажите о ситуации, когда вы работали в условиях неопределённости',
  'Опишите случай успешного взаимодействия между несколькими командами',
];

const SYSTEM_PROMPT = `Ты — HR-директор BigTech. Оцени ответ по методу STAR от 0 до 100.
Situation: конкретна ли ситуация?
Task: чётко ли сформулирована задача?
Action: конкретные ли действия? Показана ли инициатива?
Result: измеримый ли результат?
Верни JSON: {"score": number, "feedback": "разбор по STAR", "starScores": {"situation": 0, "task": 0, "action": 0, "result": 0}}`;

interface StarScores {
  situation: number;
  task: number;
  action: number;
  result: number;
}

interface BehavioralResult {
  score: number;
  feedback: string;
  starScores: StarScores;
}

async function callOracle(
  question: string,
  situation: string,
  task: string,
  action: string,
  result: string,
  activeProviders: string[],
  providerKeys: Record<string, string>,
  providers: LLMProvider[],
): Promise<BehavioralResult> {
  const userContent = `Вопрос: ${question}\n\nSituation: ${situation}\n\nTask: ${task}\n\nAction: ${action}\n\nResult: ${result}`;

  for (const providerId of activeProviders) {
    const provider = providers.find(p => p.id === providerId);
    if (!provider) continue;
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (provider.requiresKey && providerKeys[provider.id]) {
        headers['Authorization'] = `Bearer ${providerKeys[provider.id]}`;
      }
      const response = await fetch(provider.baseUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: provider.defaultModel,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userContent },
          ],
          temperature: 0.3,
        }),
      });
      if (!response.ok) continue;
      const data = await response.json() as { choices: Array<{ message: { content: string } }> };
      const content = data.choices[0].message.content;
      const json = extractJSONFromLLMResponse(content) as unknown as BehavioralResult;
      const starScores: StarScores = {
        situation: json.starScores?.situation ?? 0,
        task: json.starScores?.task ?? 0,
        action: json.starScores?.action ?? 0,
        result: json.starScores?.result ?? 0,
      };
      return { score: json.score ?? 0, feedback: json.feedback ?? '', starScores };
    } catch {
      // try next provider
    }
  }
  throw new Error('All Oracle connections failed.');
}

type Phase = 'answering' | 'evaluating' | 'result';

export const useBehavioral = () => {
  const [questionIdx, setQuestionIdx] = useState(() => Math.floor(Math.random() * BEHAVIORAL_QUESTIONS.length));
  const [situation, setSituation] = useState('');
  const [task, setTask] = useState('');
  const [action, setAction] = useState('');
  const [resultText, setResultText] = useState('');
  const [phase, setPhase] = useState<Phase>('answering');
  const [evalResult, setEvalResult] = useState<BehavioralResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeProviders = useGameStore(s => s.activeProviders);
  const providerKeys = useGameStore(s => s.providerKeys);
  const providers = useGameStore(s => s.providers);
  const addGold = useGameStore(s => s.actions.addGold);
  const unlockSkill = useGameStore(s => s.actions.unlockSkill);
  const addArchiveEntry = useGameStore(s => s.actions.addArchiveEntry);

  const currentQuestion = BEHAVIORAL_QUESTIONS[questionIdx];

  const nextQuestion = useCallback(() => {
    const next = (questionIdx + 1) % BEHAVIORAL_QUESTIONS.length;
    setQuestionIdx(next);
    setSituation('');
    setTask('');
    setAction('');
    setResultText('');
    setEvalResult(null);
    setError(null);
    setPhase('answering');
  }, [questionIdx]);

  const canSubmit = situation.trim().length > 0 && task.trim().length > 0 && action.trim().length > 0 && resultText.trim().length > 0;

  const submit = useCallback(async () => {
    if (!canSubmit) return;
    setPhase('evaluating');
    setError(null);
    try {
      const res = await callOracle(
        currentQuestion,
        situation,
        task,
        action,
        resultText,
        activeProviders,
        providerKeys,
        providers,
      );
      setEvalResult(res);
      addArchiveEntry({
        id: `behavioral-${Date.now()}`,
        date: new Date().toISOString(),
        type: 'behavioral',
        title: currentQuestion.length > 70 ? currentQuestion.slice(0, 70) + '…' : currentQuestion,
        category: 'Behavioral',
        score: res.score,
        details: {
          question: currentQuestion,
          userAnswer: `S: ${situation}\n\nT: ${task}\n\nA: ${action}\n\nR: ${resultText}`,
          feedback: res.feedback,
        },
      });
      if (res.score >= 85) {
        addGold(20);
        unlockSkill('behavioral_expert');
      } else if (res.score >= 70) {
        addGold(10);
      }
      setPhase('result');
    } catch {
      setError('Oracle connection failed.');
      setPhase('answering');
    }
  }, [canSubmit, currentQuestion, situation, task, action, resultText, activeProviders, providerKeys, providers, addGold, unlockSkill, addArchiveEntry]);

  const reset = useCallback(() => {
    setSituation('');
    setTask('');
    setAction('');
    setResultText('');
    setEvalResult(null);
    setError(null);
    setPhase('answering');
  }, []);

  return {
    currentQuestion,
    questionIdx,
    totalQuestions: BEHAVIORAL_QUESTIONS.length,
    situation, setSituation,
    task, setTask,
    action, setAction,
    resultText, setResultText,
    phase,
    evalResult,
    error,
    canSubmit,
    nextQuestion,
    submit,
    reset,
  };
};
