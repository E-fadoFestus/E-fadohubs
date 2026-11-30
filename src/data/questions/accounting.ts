import { Question } from '../questionTypes';
import { accountingTopic01 } from './accountingTopics/topic01_nature_concepts';
import { accountingTopic02 } from './accountingTopics/topic02_source_docs_books_original_entry';
import { accountingTopic03 } from './accountingTopics/topic03_ledger_trial_balance_errors';
import { accountingTopic04 } from './accountingTopics/topic04_final_accounts';
import { accountingTopic05 } from './accountingTopics/topic05_control_accounts_bank_recon';
import { accountingTopic06 } from './accountingTopics/topic06_depreciation_provisions_accruals';
import { accountingTopic07 } from './accountingTopics/topic07_partnership_accounts';
import { accountingTopic08 } from './accountingTopics/topic08_company_accounts';
import { accountingTopic09 } from './accountingTopics/topic09_public_sector_cost_budgeting';
import { accountingTopic10 } from './accountingTopics/topic10_jamb_mixed_likely_repeated';

export const accountingQuestions: Question[] = [
  ...accountingTopic01,
  ...accountingTopic02,
  ...accountingTopic03,
  ...accountingTopic04,
  ...accountingTopic05,
  ...accountingTopic06,
  ...accountingTopic07,
  ...accountingTopic08,
  ...accountingTopic09,
  ...accountingTopic10,
];
