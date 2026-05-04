import type { QuizQuestion } from '../../shared/types';

import aiQuiz from './ai.json';
import algoQuiz from './algorithms.json';
import archQuiz from './architecture.json';
import cssQuiz from './css.json';
import dbQuiz from './databases.json';
import devopsQuiz from './devops.json';
import jsQuiz from './javascript.json';
import nextQuiz from './next.json';
import nodeQuiz from './node.json';
import perfQuiz from './performance.json';
import reactQuiz from './react.json';
import rnQuiz from './react_native.json';
import securQuiz from './security.json';
import softQuiz from './soft_skills.json';
import systemQuiz from './system_design.json';
import testQuiz from './testing.json';
import tsQuiz from './typescript.json';
import vueQuiz from './vue.json';
import webQuiz from './web_basics.json';
import dataEngineeringQuiz from './data_engineering.json';

const allQuizzes: QuizQuestion[] = [
  ...(aiQuiz as QuizQuestion[]),
  ...(algoQuiz as QuizQuestion[]),
  ...(archQuiz as QuizQuestion[]),
  ...(cssQuiz as QuizQuestion[]),
  ...(dbQuiz as QuizQuestion[]),
  ...(devopsQuiz as QuizQuestion[]),
  ...(jsQuiz as QuizQuestion[]),
  ...(nextQuiz as QuizQuestion[]),
  ...(nodeQuiz as QuizQuestion[]),
  ...(perfQuiz as QuizQuestion[]),
  ...(reactQuiz as QuizQuestion[]),
  ...(rnQuiz as QuizQuestion[]),
  ...(securQuiz as QuizQuestion[]),
  ...(softQuiz as QuizQuestion[]),
  ...(systemQuiz as QuizQuestion[]),
  ...(testQuiz as QuizQuestion[]),
  ...(tsQuiz as QuizQuestion[]),
  ...(vueQuiz as QuizQuestion[]),
  ...(webQuiz as QuizQuestion[]),
  ...(dataEngineeringQuiz as QuizQuestion[]),
];

export default allQuizzes;
