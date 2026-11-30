import { Question } from '../questionTypes';
import { commerceTopic01 } from './commerceTopics/topic01_intro_business_env';
import { commerceTopic02 } from './commerceTopics/topic02_trade_home_foreign_aids';
import { commerceTopic03 } from './commerceTopics/topic03_business_units';
import { commerceTopic04 } from './commerceTopics/topic04_marketing_advertising_sales_promo';
import { commerceTopic05 } from './commerceTopics/topic05_money_banking_insurance_stock_exchange';
import { commerceTopic06 } from './commerceTopics/topic06_transport_communication_warehousing';
import { commerceTopic07 } from './commerceTopics/topic07_consumer_protection_law_regulation';
import { commerceTopic08 } from './commerceTopics/topic08_purchase_sales_documents';
import { commerceTopic09 } from './commerceTopics/topic09_ecommerce_entrepreneurship_management';
import { commerceTopic10 } from './commerceTopics/topic10_jamb_mixed_likely_repeated';

export const commerceQuestions: Question[] = [
  ...commerceTopic01,
  ...commerceTopic02,
  ...commerceTopic03,
  ...commerceTopic04,
  ...commerceTopic05,
  ...commerceTopic06,
  ...commerceTopic07,
  ...commerceTopic08,
  ...commerceTopic09,
  ...commerceTopic10,
];
