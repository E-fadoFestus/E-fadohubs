import { Question } from '../questionTypes';
import { literatureTopic01 } from './literatureTopics/topic01_general_principles_genres';
import { literatureTopic02 } from './literatureTopics/topic02_figures_of_speech_devices';
import { literatureTopic03 } from './literatureTopics/topic03_drama_elements_techniques';
import { literatureTopic04 } from './literatureTopics/topic04_prose_narrative_craft';
import { literatureTopic05 } from './literatureTopics/topic05_poetry_forms_prosody';
import { literatureTopic06 } from './literatureTopics/topic06_literary_terms_movements';
import { literatureTopic07 } from './literatureTopics/topic07_shakespeare_classical_drama';
import { literatureTopic08 } from './literatureTopics/topic08_african_non_african_prose';
import { literatureTopic09 } from './literatureTopics/topic09_african_non_african_drama';
import { literatureTopic10 } from './literatureTopics/topic10_african_non_african_poetry_unseen';

export const literatureQuestions: Question[] = [
  ...literatureTopic01,
  ...literatureTopic02,
  ...literatureTopic03,
  ...literatureTopic04,
  ...literatureTopic05,
  ...literatureTopic06,
  ...literatureTopic07,
  ...literatureTopic08,
  ...literatureTopic09,
  ...literatureTopic10,
];
