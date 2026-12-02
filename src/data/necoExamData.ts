import { Question } from './questionTypes';
import { necoEnglishQuestions, NECO_LIKELY_REPEATED_TAG } from './necoQuestions/english';
import { necoMathematicsQuestions } from './necoQuestions/mathematics';
import { necoCivicQuestions } from './necoQuestions/civicEducation';
import { necoBiologyQuestions } from './necoQuestions/biology';
import { necoChemistryQuestions } from './necoQuestions/chemistry';
import { necoPhysicsQuestions } from './necoQuestions/physics';
import { necoEconomicsQuestions } from './necoQuestions/economics';
import { necoGovernmentQuestions } from './necoQuestions/government';
import { necoCommerceQuestions } from './necoQuestions/commerce';
import { necoAccountingQuestions } from './necoQuestions/accounting';
import { necoLiteratureQuestions } from './necoQuestions/literature';
import { necoGeographyQuestions } from './necoQuestions/geography';
import { necoAgricQuestions } from './necoQuestions/agric';
import { necoCrsQuestions } from './necoQuestions/crs';
import { necoIrsQuestions } from './necoQuestions/irs';
import { necoComputerQuestions } from './necoQuestions/computer';
import { necoFurtherMathsQuestions } from './necoQuestions/furthermaths';
import { necoHistoryQuestions } from './necoQuestions/history';

export { NECO_LIKELY_REPEATED_TAG };
export type { Question };

export type NecoSubjectCategory = 'Core' | 'Science' | 'Commercial' | 'Arts' | 'Vocational & Tech';

export interface NecoSubject {
  id: string;
  name: string;
  category: NecoSubjectCategory;
  isCore?: boolean;
  questions: Question[];
}

export const NECO_SUBJECTS: NecoSubject[] = [
  {
    id: 'english',
    name: 'English Language',
    category: 'Core',
    isCore: true,
    questions: necoEnglishQuestions,
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    category: 'Core',
    isCore: true,
    questions: necoMathematicsQuestions,
  },
  {
    id: 'civic',
    name: 'Civic Education',
    category: 'Core',
    isCore: true,
    questions: necoCivicQuestions,
  },
  {
    id: 'biology',
    name: 'Biology',
    category: 'Science',
    questions: necoBiologyQuestions,
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    category: 'Science',
    questions: necoChemistryQuestions,
  },
  {
    id: 'physics',
    name: 'Physics',
    category: 'Science',
    questions: necoPhysicsQuestions,
  },
  {
    id: 'furthermaths',
    name: 'Further Mathematics',
    category: 'Science',
    questions: necoFurtherMathsQuestions,
  },
  {
    id: 'agric',
    name: 'Agricultural Science',
    category: 'Science',
    questions: necoAgricQuestions,
  },
  {
    id: 'economics',
    name: 'Economics',
    category: 'Commercial',
    questions: necoEconomicsQuestions,
  },
  {
    id: 'commerce',
    name: 'Commerce',
    category: 'Commercial',
    questions: necoCommerceQuestions,
  },
  {
    id: 'accounting',
    name: 'Financial Accounting',
    category: 'Commercial',
    questions: necoAccountingQuestions,
  },
  {
    id: 'government',
    name: 'Government',
    category: 'Arts',
    questions: necoGovernmentQuestions,
  },
  {
    id: 'literature',
    name: 'Literature in English',
    category: 'Arts',
    questions: necoLiteratureQuestions,
  },
  {
    id: 'geography',
    name: 'Geography',
    category: 'Science',
    questions: necoGeographyQuestions,
  },
  {
    id: 'history',
    name: 'History',
    category: 'Arts',
    questions: necoHistoryQuestions,
  },
  {
    id: 'crs',
    name: 'Christian Religious Studies (CRS)',
    category: 'Arts',
    questions: necoCrsQuestions,
  },
  {
    id: 'irs',
    name: 'Islamic Studies (IRS)',
    category: 'Arts',
    questions: necoIrsQuestions,
  },
  {
    id: 'computer',
    name: 'Computer Studies',
    category: 'Vocational & Tech',
    questions: necoComputerQuestions,
  },
];

export const NECO_EXAM_DATA = {
  name: 'NECO (SSCE)',
  subjects: NECO_SUBJECTS,
  seminarTitle: 'NECO SSCE Distinction Protocol',
};

export function getNecoGrade(percentage: number): {
  grade: string;
  remark: string;
  badgeClass: string;
} {
  const pct = Math.max(0, Math.min(100, Math.round(percentage)));
  if (pct >= 75) return { grade: 'A1', remark: 'Distinction', badgeClass: 'bg-violet-700 text-white' };
  if (pct >= 70) return { grade: 'B2', remark: 'Very Good', badgeClass: 'bg-indigo-600 text-white' };
  if (pct >= 65) return { grade: 'B3', remark: 'Good', badgeClass: 'bg-sky-600 text-white' };
  if (pct >= 60) return { grade: 'C4', remark: 'Credit', badgeClass: 'bg-sky-500 text-white' };
  if (pct >= 55) return { grade: 'C5', remark: 'Credit', badgeClass: 'bg-purple-600 text-white' };
  if (pct >= 50) return { grade: 'C6', remark: 'Credit', badgeClass: 'bg-amber-500 text-white' };
  if (pct >= 45) return { grade: 'D7', remark: 'Pass', badgeClass: 'bg-orange-500 text-white' };
  if (pct >= 40) return { grade: 'E8', remark: 'Pass', badgeClass: 'bg-orange-700 text-white' };
  return { grade: 'F9', remark: 'Fail', badgeClass: 'bg-rose-600 text-white' };
}
