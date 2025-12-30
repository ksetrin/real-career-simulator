import type { QuizQuestion } from '../../shared/types';

// Root — newly generated
import aiQuiz from './ai.json';
import algoQuiz from './algorithms.json';
import archQuiz from './architecture.json';
import cssQuiz from './css.json';
import dbQuiz from './databases.json';
import devopsQuiz from './devops.json';

// Archive — previous versions used as fallback while regeneration is in progress
import jsQuiz from './archive/javascript2.json';
import tsQuiz from './archive/typescript.json';
import reactQuiz from './archive/react.json';
import rnQuiz from './archive/react_native.json';
import webQuiz from './archive/web_basics.json';
import testQuiz from './archive/testing.json';
import perfQuiz from './archive/performance.json';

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
  ...(aiQuiz as QuizQuestion[]),
  ...(algoQuiz as QuizQuestion[]),
  ...(dbQuiz as QuizQuestion[]),
  ...(devopsQuiz as QuizQuestion[]),
];

export default allQuizzes;
