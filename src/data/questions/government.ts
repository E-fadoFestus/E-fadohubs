import { Question } from '../questionTypes';
import { governmentTopic01 } from './governmentTopics/topic01_concepts_forms_systems';
import { governmentTopic02 } from './governmentTopics/topic02_constitution_rule_of_law';
import { governmentTopic03 } from './governmentTopics/topic03_organs_citizenship_parties';
import { governmentTopic04 } from './governmentTopics/topic04_electoral_civil_service';
import { governmentTopic05 } from './governmentTopics/topic05_precolonial_colonial_nigeria';
import { governmentTopic06 } from './governmentTopics/topic06_constitutional_dev_nigeria';
import { governmentTopic07 } from './governmentTopics/topic07_post_independence_federalism';
import { governmentTopic08 } from './governmentTopics/topic08_military_rule_democratization';
import { governmentTopic09 } from './governmentTopics/topic09_foreign_policy_nigeria';
import { governmentTopic10 } from './governmentTopics/topic10_international_orgs';

export const governmentQuestions: Question[] = [
  ...governmentTopic01,
  ...governmentTopic02,
  ...governmentTopic03,
  ...governmentTopic04,
  ...governmentTopic05,
  ...governmentTopic06,
  ...governmentTopic07,
  ...governmentTopic08,
  ...governmentTopic09,
  ...governmentTopic10,
];
