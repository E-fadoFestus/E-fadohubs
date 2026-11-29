import { Question } from '../examData';
import { englishTopic01 } from './englishTopics/topic01_comprehension';
import { englishTopic02 } from './englishTopics/topic02_synonyms';
import { englishTopic03 } from './englishTopics/topic03_antonyms';
import { englishTopic04 } from './englishTopics/topic04_idioms';
import { englishTopic05 } from './englishTopics/topic05_concord';
import { englishTopic06 } from './englishTopics/topic06_tenses';
import { englishTopic07 } from './englishTopics/topic07_prepositions';
import { englishTopic08 } from './englishTopics/topic08_oral_sounds';
import { englishTopic09 } from './englishTopics/topic09_stress';
import { englishTopic10 } from './englishTopics/topic10_register_tags';

export const englishQuestions: Question[] = [
  ...englishTopic01,
  ...englishTopic02,
  ...englishTopic03,
  ...englishTopic04,
  ...englishTopic05,
  ...englishTopic06,
  ...englishTopic07,
  ...englishTopic08,
  ...englishTopic09,
  ...englishTopic10,
];
