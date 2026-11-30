import { Question } from '../questionTypes';
import { geographyTopic01 } from './geographyTopics/topic01_map_work_gis_remote_sensing';
import { geographyTopic02 } from './geographyTopics/topic02_earth_solar_system_time';
import { geographyTopic03 } from './geographyTopics/topic03_rocks_plate_tectonics_landforms';
import { geographyTopic04 } from './geographyTopics/topic04_weathering_rivers_coasts_deserts';
import { geographyTopic05 } from './geographyTopics/topic05_weather_climate_vegetation';
import { geographyTopic06 } from './geographyTopics/topic06_soils_oceans_hydrology_conservation';
import { geographyTopic07 } from './geographyTopics/topic07_population_migration_settlement';
import { geographyTopic08 } from './geographyTopics/topic08_agriculture_mining_industry_trade';
import { geographyTopic09 } from './geographyTopics/topic09_regional_geography_nigeria';
import { geographyTopic10 } from './geographyTopics/topic10_west_africa_ecowas_world_regions';

export const geographyQuestions: Question[] = [
  ...geographyTopic01,
  ...geographyTopic02,
  ...geographyTopic03,
  ...geographyTopic04,
  ...geographyTopic05,
  ...geographyTopic06,
  ...geographyTopic07,
  ...geographyTopic08,
  ...geographyTopic09,
  ...geographyTopic10
];
