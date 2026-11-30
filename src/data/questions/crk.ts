import { Question } from '../questionTypes';
import { crsTopic01 } from './crsTopics/topic01_creation_covenant_patriarchs';
import { crsTopic02 } from './crsTopics/topic02_leadership_judges_monarchy';
import { crsTopic03 } from './crsTopics/topic03_solomon_divided_kingdom_reforms';
import { crsTopic04 } from './crsTopics/topic04_exile_return_prophets';
import { crsTopic05 } from './crsTopics/topic05_birth_baptism_temptation_disciples';
import { crsTopic06 } from './crsTopics/topic06_sermon_parables_miracles';
import { crsTopic07 } from './crsTopics/topic07_passion_crucifixion_resurrection';
import { crsTopic08 } from './crsTopics/topic08_early_church_acts_apostles';
import { crsTopic09 } from './crsTopics/topic09_paul_conversion_missionary_journeys';
import { crsTopic10 } from './crsTopics/topic10_epistles_christian_living';

export const crkQuestions: Question[] = [
  ...crsTopic01,
  ...crsTopic02,
  ...crsTopic03,
  ...crsTopic04,
  ...crsTopic05,
  ...crsTopic06,
  ...crsTopic07,
  ...crsTopic08,
  ...crsTopic09,
  ...crsTopic10
];
