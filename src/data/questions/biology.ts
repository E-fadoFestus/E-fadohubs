import { Question } from '../questionTypes';
import { biologyTopic01 } from './biologyTopics/topic01_cell_organization';
import { biologyTopic02 } from './biologyTopics/topic02_classification_living_things';
import { biologyTopic03 } from './biologyTopics/topic03_nutrition_enzymes';
import { biologyTopic04 } from './biologyTopics/topic04_respiration_transport';
import { biologyTopic05 } from './biologyTopics/topic05_excretion_homeostasis';
import { biologyTopic06 } from './biologyTopics/topic06_nervous_hormonal_senses';
import { biologyTopic07 } from './biologyTopics/topic07_support_movement_reproduction';
import { biologyTopic08 } from './biologyTopics/topic08_ecology_ecosystems';
import { biologyTopic09 } from './biologyTopics/topic09_genetics_heredity';
import { biologyTopic10 } from './biologyTopics/topic10_variation_evolution';

export const biologyQuestions: Question[] = [
  ...biologyTopic01,
  ...biologyTopic02,
  ...biologyTopic03,
  ...biologyTopic04,
  ...biologyTopic05,
  ...biologyTopic06,
  ...biologyTopic07,
  ...biologyTopic08,
  ...biologyTopic09,
  ...biologyTopic10,
];
