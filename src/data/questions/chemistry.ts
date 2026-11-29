import { Question } from '../questionTypes';
import { chemistryTopic01 } from './chemistryTopics/topic01_separation_stoichiometry';
import { chemistryTopic02 } from './chemistryTopics/topic02_atomic_bonding';
import { chemistryTopic03 } from './chemistryTopics/topic03_gas_laws_states';
import { chemistryTopic04 } from './chemistryTopics/topic04_acids_bases_salts';
import { chemistryTopic05 } from './chemistryTopics/topic05_redox_electrolysis';
import { chemistryTopic06 } from './chemistryTopics/topic06_energetics_kinetics';
import { chemistryTopic07 } from './chemistryTopics/topic07_non_metals';
import { chemistryTopic08 } from './chemistryTopics/topic08_metals_extraction';
import { chemistryTopic09 } from './chemistryTopics/topic09_organic_hydrocarbons';
import { chemistryTopic10 } from './chemistryTopics/topic10_functional_groups';

export const chemistryQuestions: Question[] = [
  ...chemistryTopic01,
  ...chemistryTopic02,
  ...chemistryTopic03,
  ...chemistryTopic04,
  ...chemistryTopic05,
  ...chemistryTopic06,
  ...chemistryTopic07,
  ...chemistryTopic08,
  ...chemistryTopic09,
  ...chemistryTopic10,
];
