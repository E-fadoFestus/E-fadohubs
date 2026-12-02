import { Question } from './questionTypes';
import { waecEnglishQuestions, WAEC_LIKELY_REPEATED_TAG } from './waecQuestions/english';
import { waecMathematicsQuestions } from './waecQuestions/mathematics';
import { waecCivicQuestions } from './waecQuestions/civicEducation';
import { waecBiologyQuestions } from './waecQuestions/biology';
import { waecChemistryQuestions } from './waecQuestions/chemistry';
import { waecPhysicsQuestions } from './waecQuestions/physics';
import { waecEconomicsQuestions } from './waecQuestions/economics';
import { waecGovernmentQuestions } from './waecQuestions/government';
import { waecCommerceQuestions } from './waecQuestions/commerce';
import { waecAccountingQuestions } from './waecQuestions/accounting';
import { waecLiteratureQuestions } from './waecQuestions/literature';
import { waecGeographyQuestions } from './waecQuestions/geography';
import { waecAgricQuestions } from './waecQuestions/agric';
import { waecCrsQuestions } from './waecQuestions/crs';
import { waecIrsQuestions } from './waecQuestions/irs';
import { waecComputerQuestions } from './waecQuestions/computer';
import { waecFurtherMathsQuestions } from './waecQuestions/furthermaths';
import { waecHistoryQuestions } from './waecQuestions/history';

export { WAEC_LIKELY_REPEATED_TAG };
export type { Question };

export type WaecSubjectCategory = 'Core' | 'Science' | 'Commercial' | 'Arts' | 'Vocational & Tech';

export interface WaecSubject {
  id: string;
  name: string;
  category: WaecSubjectCategory;
  isCore?: boolean;
  questions: Question[];
}

export const WAEC_SUBJECTS: WaecSubject[] = [
  {
    id: 'english',
    name: 'English Language',
    category: 'Core',
    isCore: true,
    questions: waecEnglishQuestions,
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    category: 'Core',
    isCore: true,
    questions: waecMathematicsQuestions,
  },
  {
    id: 'civic',
    name: 'Civic Education',
    category: 'Core',
    isCore: true,
    questions: waecCivicQuestions,
  },
  {
    id: 'biology',
    name: 'Biology',
    category: 'Science',
    questions: waecBiologyQuestions,
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    category: 'Science',
    questions: waecChemistryQuestions,
  },
  {
    id: 'physics',
    name: 'Physics',
    category: 'Science',
    questions: waecPhysicsQuestions,
  },
  {
    id: 'furthermaths',
    name: 'Further Mathematics',
    category: 'Science',
    questions: waecFurtherMathsQuestions,
  },
  {
    id: 'agric',
    name: 'Agricultural Science',
    category: 'Science',
    questions: waecAgricQuestions,
  },
  {
    id: 'economics',
    name: 'Economics',
    category: 'Commercial',
    questions: waecEconomicsQuestions,
  },
  {
    id: 'commerce',
    name: 'Commerce',
    category: 'Commercial',
    questions: waecCommerceQuestions,
  },
  {
    id: 'accounting',
    name: 'Financial Accounting',
    category: 'Commercial',
    questions: waecAccountingQuestions,
  },
  {
    id: 'government',
    name: 'Government',
    category: 'Arts',
    questions: waecGovernmentQuestions,
  },
  {
    id: 'literature',
    name: 'Literature in English',
    category: 'Arts',
    questions: waecLiteratureQuestions,
  },
  {
    id: 'geography',
    name: 'Geography',
    category: 'Science',
    questions: waecGeographyQuestions,
  },
  {
    id: 'history',
    name: 'History',
    category: 'Arts',
    questions: waecHistoryQuestions,
  },
  {
    id: 'crs',
    name: 'Christian Religious Studies (CRS)',
    category: 'Arts',
    questions: waecCrsQuestions,
  },
  {
    id: 'irs',
    name: 'Islamic Studies (IRS)',
    category: 'Arts',
    questions: waecIrsQuestions,
  },
  {
    id: 'computer',
    name: 'Computer Studies',
    category: 'Vocational & Tech',
    questions: waecComputerQuestions,
  },
];

export const WAEC_EXAM_DATA = {
  name: 'WAEC (WASSCE)',
  subjects: WAEC_SUBJECTS,
  seminarTitle: 'WAEC WASSCE Distinction Protocol',
};

export function getWaecGrade(percentage: number): {
  grade: string;
  remark: string;
  badgeClass: string;
} {
  const pct = Math.max(0, Math.min(100, Math.round(percentage)));
  if (pct >= 75) return { grade: 'A1', remark: 'Excellent', badgeClass: 'bg-emerald-600 text-white' };
  if (pct >= 70) return { grade: 'B2', remark: 'Very Good', badgeClass: 'bg-emerald-500 text-white' };
  if (pct >= 65) return { grade: 'B3', remark: 'Good', badgeClass: 'bg-sky-600 text-white' };
  if (pct >= 60) return { grade: 'C4', remark: 'Credit', badgeClass: 'bg-sky-500 text-white' };
  if (pct >= 55) return { grade: 'C5', remark: 'Credit', badgeClass: 'bg-indigo-500 text-white' };
  if (pct >= 50) return { grade: 'C6', remark: 'Credit', badgeClass: 'bg-amber-500 text-white' };
  if (pct >= 45) return { grade: 'D7', remark: 'Pass', badgeClass: 'bg-orange-500 text-white' };
  if (pct >= 40) return { grade: 'E8', remark: 'Pass', badgeClass: 'bg-orange-700 text-white' };
  return { grade: 'F9', remark: 'Fail', badgeClass: 'bg-rose-600 text-white' };
}
