import type { Question } from '../../shared/types';

import jsQuestions from './javascript.json';
import tsQuestions from './typescript.json';
import reactQuestions from './react.json';
import rnQuestions from './react_native.json';
import cssQuestions from './css.json';
import webQuestions from './web_basics.json';
import archQuestions from './architecture.json';
import perfQuestions from './performance.json';
import testQuestions from './testing.json';
import softQuestions from './soft_skills.json';
import sdQuestions from './system_design.json';
import aiQuestions from './ai.json';

const allQuestions: Question[] = [
  ...(jsQuestions as Question[]),
  ...(tsQuestions as Question[]),
  ...(reactQuestions as Question[]),
  ...(rnQuestions as Question[]),
  ...(cssQuestions as Question[]),
  ...(webQuestions as Question[]),
  ...(archQuestions as Question[]),
  ...(perfQuestions as Question[]),
  ...(testQuestions as Question[]),
  ...(softQuestions as Question[]),
  ...(sdQuestions as Question[]),
  ...(aiQuestions as Question[]),
];

export default allQuestions;
