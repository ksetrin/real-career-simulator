import type { QuizQuestion } from '../../shared/types';

import jsQuiz from './javascript.json';
import tsQuiz from './typescript.json';
import reactQuiz from './react.json';
import rnQuiz from './react_native.json';
import cssQuiz from './css.json';
import webQuiz from './web_basics.json';
import archQuiz from './architecture.json';
import testQuiz from './testing.json';
import perfQuiz from './performance.json';

const allQuizzes: QuizQuestion[] = [
  ...(jsQuiz as QuizQuestion[]),
  ...(tsQuiz as QuizQuestion[]),
  ...(reactQuiz as QuizQuestion[]),
  ...(rnQuiz as QuizQuestion[]),
  ...(cssQuiz as QuizQuestion[]),
  ...(webQuiz as QuizQuestion[]),
  ...(archQuiz as QuizQuestion[]),
  ...(testQuiz as QuizQuestion[]),
  ...(perfQuiz as QuizQuestion[]),
];

export default allQuizzes;
