import { Question } from '../examData';
import { mathsTopic01 } from './mathsTopics/topic01_indices';
import { mathsTopic02 } from './mathsTopics/topic02_logarithms';
import { mathsTopic03 } from './mathsTopics/topic03_quadratic';
import { mathsTopic04 } from './mathsTopics/topic04_trigonometry';
import { mathsTopic05 } from './mathsTopics/topic05_probability';
import { mathsTopic06 } from './mathsTopics/topic06_statistics';
import { mathsTopic07 } from './mathsTopics/topic07_geometry';
import { mathsTopic08 } from './mathsTopics/topic08_mensuration';
import { mathsTopic09 } from './mathsTopics/topic09_number_bases';
import { mathsTopic10 } from './mathsTopics/topic10_variation';

export const mathematicsQuestions: Question[] = [
  ...mathsTopic01,
  ...mathsTopic02,
  ...mathsTopic03,
  ...mathsTopic04,
  ...mathsTopic05,
  ...mathsTopic06,
  ...mathsTopic07,
  ...mathsTopic08,
  ...mathsTopic09,
  ...mathsTopic10,
];
