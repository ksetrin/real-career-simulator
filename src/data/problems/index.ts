import type { Question } from '../../shared/types';
import implementationsData from './implementations.json';
import algorithmsData from './algorithms.json';

const allProblems: Question[] = [
  ...(implementationsData as Question[]),
  ...(algorithmsData as Question[]),
];

export default allProblems;
