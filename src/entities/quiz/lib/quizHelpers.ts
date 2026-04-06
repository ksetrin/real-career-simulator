import type { QuizQuestion } from '../../../shared/types';

/**
 * Checks if the user's selected options exactly match the correct options for a quiz question.
 */
export function checkQuizCorrectness(question: QuizQuestion, selectedOptionIds: string[]): boolean {
  const correctOptionIds = question.options.filter(o => o.isCorrect).map(o => o.id);
  return (
    correctOptionIds.length === selectedOptionIds.length &&
    correctOptionIds.every(id => selectedOptionIds.includes(id))
  );
}
