import { Question } from '../questionTypes';
import { economicsTopic01 } from './economicsTopics/topic01_basic_concepts_systems';
import { economicsTopic02 } from './economicsTopics/topic02_demand_supply_elasticity';
import { economicsTopic03 } from './economicsTopics/topic03_utility_consumer_behaviour';
import { economicsTopic04 } from './economicsTopics/topic04_production_division_labour';
import { economicsTopic05 } from './economicsTopics/topic05_cost_revenue_market_structures';
import { economicsTopic06 } from './economicsTopics/topic06_business_orgs_agriculture_industry';
import { economicsTopic07 } from './economicsTopics/topic07_money_banking_inflation';
import { economicsTopic08 } from './economicsTopics/topic08_national_income_fiscal_policy';
import { economicsTopic09 } from './economicsTopics/topic09_international_trade_bop';
import { economicsTopic10 } from './economicsTopics/topic10_growth_development_applied_stats';

export const economicsQuestions: Question[] = [
  ...economicsTopic01,
  ...economicsTopic02,
  ...economicsTopic03,
  ...economicsTopic04,
  ...economicsTopic05,
  ...economicsTopic06,
  ...economicsTopic07,
  ...economicsTopic08,
  ...economicsTopic09,
  ...economicsTopic10,
];
