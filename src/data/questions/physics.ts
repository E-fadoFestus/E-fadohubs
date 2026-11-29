import { Question } from '../questionTypes';
import { physicsTopic01 } from './physicsTopics/topic01_measurements_vectors';
import { physicsTopic02 } from './physicsTopics/topic02_motion_newton';
import { physicsTopic03 } from './physicsTopics/topic03_work_energy_machines';
import { physicsTopic04 } from './physicsTopics/topic04_pressure_liquids';
import { physicsTopic05 } from './physicsTopics/topic05_heat_gas_laws';
import { physicsTopic06 } from './physicsTopics/topic06_waves_sound';
import { physicsTopic07 } from './physicsTopics/topic07_optics';
import { physicsTopic08 } from './physicsTopics/topic08_electrostatics_circuits';
import { physicsTopic09 } from './physicsTopics/topic09_magnetism_ac';
import { physicsTopic10 } from './physicsTopics/topic10_atomic_nuclear';

export const physicsQuestions: Question[] = [
  ...physicsTopic01,
  ...physicsTopic02,
  ...physicsTopic03,
  ...physicsTopic04,
  ...physicsTopic05,
  ...physicsTopic06,
  ...physicsTopic07,
  ...physicsTopic08,
  ...physicsTopic09,
  ...physicsTopic10,
];
