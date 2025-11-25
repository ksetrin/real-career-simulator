import type { Evaluation, Question } from '../types';

const ORACLE_URL = 'http://localhost:1234/v1/chat/completions';

export const evaluateWithOracle = async (
  question: string,
  correctAnswer: string,
  userAnswer: string,
  oracleUrl: string = ORACLE_URL
): Promise<Evaluation> => {
  const response = await fetch(oracleUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'local-model',
      messages: [
        { 
          role: 'system', 
          content: 'Ты — строгий технический интервьюер. Кандидат отвечает голосом через Speech-to-Text. Строго игнорируй фонетические ошибки распознавания (например, \'реактор\' вместо \'React\'), опечатки и отсутствие пунктуации. Оценивай исключительно техническую суть. Верни ТОЛЬКО валидный JSON без маркдауна: {"score": number, "feedback": "краткий комментарий на русском"}. Шкала score от 0 до 100.' 
        },
        { 
          role: 'user', 
          content: `Вопрос: ${question}\nЭталон: ${correctAnswer}\nОтвет кандидата: ${userAnswer}` 
        }
      ],
      temperature: 0.3
    })
  });

  if (!response.ok) throw new Error('Offline');
  
  const data = await response.json();
  const cleanJson = data.choices[0].message.content.replace(/```json|```/g, '').trim();
  return JSON.parse(cleanJson);
};

export const evaluateRaidWithOracle = async (
  questions: Question[],
  answers: string[],
  oracleUrl: string = ORACLE_URL
): Promise<Evaluation> => {
  const batchPrompt = questions.map((q, i) => `Q${i+1}: ${q.question}\nAns${i+1}: ${answers[i]}`).join('\n\n');
  
  const response = await fetch(oracleUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'local-model',
      messages: [
        { 
          role: 'system', 
          content: 'Ты — Техлид. Оцени мок-интервью кандидата. Кандидат отвечает голосом через Speech-to-Text. Строго игнорируй фонетические ошибки распознавания (например, \'реактор\' вместо \'React\'), опечатки и отсутствие пунктуации. Оценивай исключительно техническую суть. Кандидат ответил на 3 вопроса. Оцени его общие знания от 0 до 100 и дай один общий жесткий фидбек. Верни ТОЛЬКО JSON: {"score": number, "feedback": "текст"}.' 
        },
        { role: 'user', content: batchPrompt }
      ],
      temperature: 0.5
    })
  });

  if (!response.ok) throw new Error('Offline');
  
  const data = await response.json();
  const cleanJson = data.choices[0].message.content.replace(/```json|```/g, '').trim();
  return JSON.parse(cleanJson);
};
