export type CbtSectorCode = 'JAMB' | 'WAEC' | 'NECO' | 'POSTUTME' | 'POSTUTME_UNI' | 'POSTUTME_POLY' | 'JOB';

export type CanonicalAdminSectorCode = 'JAMB' | 'POSTUTME_UNI' | 'POSTUTME_POLY' | 'WAEC' | 'NECO' | 'JOB';

export interface CbtSectorPackageItem {
  id: string;
  priceNgn: number;
  durationDays: number;
  label: string;
  isBundle?: boolean;
  originalPriceNgn?: number;
  savingsBadge?: string;
}

export interface CbtCentrePackageItem {
  id: string;
  priceNgn: number;
  maxStudents: number;
  durationDays: number;
  label: string;
}

export interface CbtSectorConfig {
  sectorCode: CbtSectorCode;
  sectorName: string;
  displaySectorName: string;
  portalTitle: string;
  activateModalTitle: string;
  modalTitle: string;
  pinPlansBadge: string;
  pinFormatLabel: string;
  pinPlaceholder: string;
  vendorAskText: string;
  supportAskText: string;
  twelveMonthLabel: string;
  subtitle: string;
  activateSuccessText: string;
  enterPinSubtitle: string;
  centreDashboardTitle: string;
  centreDashboardSubtitle: string;
  studentNoun: string;
  pinPrefix: string;
  pinRegex: RegExp;
  legacyPinRegex?: RegExp;
  apiBasePath: string;
  accentTheme: 'emerald' | 'indigo' | 'violet' | 'slate';
}

const PIN_CHAR = '[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]';

export const CBT_SECTOR_PIN_CONFIGS: Record<CbtSectorCode, CbtSectorConfig> = {
  JAMB: {
    sectorCode: 'JAMB',
    sectorName: 'JAMB',
    displaySectorName: 'JAMB',
    portalTitle: 'JAMB PIN PORTAL',
    activateModalTitle: 'ACTIVATE JAMB PIN',
    modalTitle: 'BUY NEW PIN - EFADO JAMB CBT PIN PLANS',
    pinPlansBadge: 'EFADO JAMB CBT PIN PLANS',
    pinFormatLabel: 'EFADO-JAMB-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-JAMB-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-JAMB PIN',
    supportAskText: 'Get an official EFADO JAMB CBT PIN from EFADO Support Desk or an authorized school / tutorial centre vendor.',
    twelveMonthLabel: '12 Months of JAMB Mock / Practice',
    subtitle: 'Unlock unlimited JAMB CBT Mock, Likely Repeated Topics, Past Questions & Admissions Tools.',
    activateSuccessText: 'JAMB CBT Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-JAMB-XXXX-XXXX PIN',
    centreDashboardTitle: 'JAMB Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your JAMB Centre PIN to view registered students and remaining seats',
    studentNoun: 'Student',
    pinPrefix: 'EFADO-JAMB-',
    pinRegex: new RegExp(`^EFADO-JAMB-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    apiBasePath: '/api/jamb-pins',
    accentTheme: 'emerald',
  },
  POSTUTME_UNI: {
    sectorCode: 'POSTUTME_UNI',
    sectorName: 'Post-UTME University',
    displaySectorName: 'POST-UTME UNIVERSITY',
    portalTitle: 'POST-UTME UNIVERSITY PIN PORTAL',
    activateModalTitle: 'ACTIVATE POST-UTME UNIVERSITY PIN',
    modalTitle: 'BUY NEW PIN - EFADO POST-UTME UNIVERSITY PIN PLANS',
    pinPlansBadge: 'EFADO POST-UTME UNIVERSITY PIN PLANS',
    pinFormatLabel: 'EFADO-PUTME-UNI-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-PUTME-UNI-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-PUTME-UNI PIN',
    supportAskText: 'Get an official EFADO Post-UTME University PIN from EFADO Support Desk or an authorized vendor.',
    twelveMonthLabel: '12 Months of Post-UTME University Practice',
    subtitle: 'Unlock unlimited Federal & State University Post-UTME CBT exams and past questions.',
    activateSuccessText: 'Post-UTME University CBT Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-PUTME-UNI-XXXX-XXXX PIN',
    centreDashboardTitle: 'Post-UTME University Centre Dashboard',
    centreDashboardSubtitle: 'Enter your Post-UTME Centre PIN to view registered aspirants and remaining seats',
    studentNoun: 'Aspirant',
    pinPrefix: 'EFADO-PUTME-UNI-',
    pinRegex: new RegExp(`^EFADO-PUTME-UNI-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    legacyPinRegex: new RegExp(`^EFADO-(POSTUTME|PUTM)-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    apiBasePath: '/api/post-utme-pins',
    accentTheme: 'emerald',
  },
  POSTUTME_POLY: {
    sectorCode: 'POSTUTME_POLY',
    sectorName: 'Post-UTME Polytechnic',
    displaySectorName: 'POST-UTME POLYTECHNIC',
    portalTitle: 'POST-UTME POLYTECHNIC PIN PORTAL',
    activateModalTitle: 'ACTIVATE POST-UTME POLYTECHNIC PIN',
    modalTitle: 'BUY NEW PIN - EFADO POST-UTME POLYTECHNIC PIN PLANS',
    pinPlansBadge: 'EFADO POST-UTME POLYTECHNIC PIN PLANS',
    pinFormatLabel: 'EFADO-PUTME-POLY-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-PUTME-POLY-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-PUTME-POLY PIN',
    supportAskText: 'Get an official EFADO Post-UTME Polytechnic PIN from EFADO Support Desk or an authorized vendor.',
    twelveMonthLabel: '12 Months of Post-UTME Polytechnic Practice',
    subtitle: 'Unlock unlimited Federal & State Polytechnic Post-UTME CBT exams and past questions.',
    activateSuccessText: 'Post-UTME Polytechnic CBT Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-PUTME-POLY-XXXX-XXXX PIN',
    centreDashboardTitle: 'Post-UTME Polytechnic Centre Dashboard',
    centreDashboardSubtitle: 'Enter your Post-UTME Polytechnic Centre PIN to view registered aspirants and remaining seats',
    studentNoun: 'Aspirant',
    pinPrefix: 'EFADO-PUTME-POLY-',
    pinRegex: new RegExp(`^EFADO-PUTME-POLY-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    legacyPinRegex: new RegExp(`^EFADO-(POSTUTME|PUTM)-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    apiBasePath: '/api/post-utme-pins',
    accentTheme: 'emerald',
  },
  POSTUTME: {
    sectorCode: 'POSTUTME',
    sectorName: 'POST UTME',
    displaySectorName: 'POST UTME',
    portalTitle: 'POST-UTME PIN PORTAL',
    activateModalTitle: 'ACTIVATE POST-UTME PIN',
    modalTitle: 'BUY NEW PIN - EFADO POST UTME CBT PIN PLANS',
    pinPlansBadge: 'EFADO POST UTME CBT PIN PLANS',
    pinFormatLabel: 'EFADO-PUTME-UNI-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-PUTME-UNI-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-PUTME PIN',
    supportAskText: 'Get an official EFADO POST UTME CBT PIN from EFADO Support Desk or an authorized school / tutorial centre vendor.',
    twelveMonthLabel: '12 Months of POST UTME Mock / Practice',
    subtitle: 'After your 1 free test, get unlimited access to all 36 Federal, State & Polytechnic CBT exams and 2020-2025 past questions.',
    activateSuccessText: 'POST UTME Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-PUTME-UNI-XXXX-XXXX or EFADO-PUTME-POLY-XXXX-XXXX PIN',
    centreDashboardTitle: 'POST UTME Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your POST UTME Centre PIN to view registered aspirants and remaining seats',
    studentNoun: 'Aspirant',
    pinPrefix: 'EFADO-PUTME-UNI-',
    pinRegex: new RegExp(`^EFADO-(PUTME-UNI|PUTME-POLY|POSTUTME|PUTM)-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    legacyPinRegex: new RegExp(`^EFADO-(POSTUTME|PUTM)-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    apiBasePath: '/api/post-utme-pins',
    accentTheme: 'emerald',
  },
  WAEC: {
    sectorCode: 'WAEC',
    sectorName: 'WAEC',
    displaySectorName: 'WAEC',
    portalTitle: 'WAEC PIN PORTAL',
    activateModalTitle: 'ACTIVATE WAEC PIN',
    modalTitle: 'BUY NEW PIN - EFADO WAEC CBT PIN PLANS',
    pinPlansBadge: 'EFADO WAEC CBT PIN PLANS',
    pinFormatLabel: 'EFADO-WAEC-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-WAEC-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-WAEC PIN',
    supportAskText: 'Get an official EFADO WAEC CBT PIN from EFADO Support Desk or an authorized school / tutorial centre vendor.',
    twelveMonthLabel: '12 Months of WAEC Mock / Practice',
    subtitle: 'Unlock full WAEC Objective & Theory, Likely Repeated Topics, Syllabus Topics, and WAEC Timed CBT.',
    activateSuccessText: 'WAEC CBT Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-WAEC-XXXX-XXXX PIN',
    centreDashboardTitle: 'WAEC Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your WAEC Centre PIN to view registered students and remaining seats',
    studentNoun: 'Student',
    pinPrefix: 'EFADO-WAEC-',
    pinRegex: new RegExp(`^EFADO-WAEC-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    apiBasePath: '/api/waec-pins',
    accentTheme: 'indigo',
  },
  NECO: {
    sectorCode: 'NECO',
    sectorName: 'NECO',
    displaySectorName: 'NECO',
    portalTitle: 'NECO PIN PORTAL',
    activateModalTitle: 'ACTIVATE NECO PIN',
    modalTitle: 'BUY NEW PIN - EFADO NECO CBT PIN PLANS',
    pinPlansBadge: 'EFADO NECO CBT PIN PLANS',
    pinFormatLabel: 'EFADO-NECO-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-NECO-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-NECO PIN',
    supportAskText: 'Get an official EFADO NECO CBT PIN from EFADO Support Desk or an authorized school / tutorial centre vendor.',
    twelveMonthLabel: '12 Months of NECO Mock / Practice',
    subtitle: 'Unlock full NECO Objective & Theory, Likely Repeated Topics, Syllabus Topics, and NECO Timed CBT.',
    activateSuccessText: 'NECO CBT Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-NECO-XXXX-XXXX PIN',
    centreDashboardTitle: 'NECO Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your NECO Centre PIN to view registered students and remaining seats',
    studentNoun: 'Student',
    pinPrefix: 'EFADO-NECO-',
    pinRegex: new RegExp(`^EFADO-NECO-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    apiBasePath: '/api/neco-pins',
    accentTheme: 'violet',
  },
  JOB: {
    sectorCode: 'JOB',
    sectorName: 'EFADO JOB CBT HUB',
    displaySectorName: 'EFADO JOB CBT HUB',
    portalTitle: 'JOB CBT HUB PIN PORTAL',
    activateModalTitle: 'ACTIVATE JOB CBT PIN',
    modalTitle: 'BUY NEW PIN - EFADO JOB CBT HUB PIN PLANS',
    pinPlansBadge: 'EFADO JOB CBT HUB PIN PLANS',
    pinFormatLabel: 'EFADO-JOB INTERVIEW-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-JOB INTERVIEW-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-JOB INTERVIEW PIN',
    supportAskText: 'Get an official EFADO JOB INTERVIEW CBT PIN from EFADO Support Desk or an authorized training centre vendor.',
    twelveMonthLabel: '12 Months of Job Interview Mock / Practice',
    subtitle: 'Unlock unlimited Core Job CBT + Banking, Oil & Gas, Civil Service, Tech & Interview Prep timed aptitude tests.',
    activateSuccessText: 'Job CBT Hub Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-JOB INTERVIEW-XXXX-XXXX PIN',
    centreDashboardTitle: 'Job CBT Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your Job CBT Centre PIN to view registered candidates and remaining seats',
    studentNoun: 'Candidate',
    pinPrefix: 'EFADO-JOB INTERVIEW-',
    pinRegex: new RegExp(`^EFADO-JOB INTERVIEW-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    legacyPinRegex: new RegExp(`^EFADO-JOB-${PIN_CHAR}{4}-${PIN_CHAR}{4}$`),
    apiBasePath: '/api/job-pins',
    accentTheme: 'slate',
  },
};

export const ADMIN_PIN_SECTORS: Array<{
  id: CanonicalAdminSectorCode;
  label: string;
  portalTitle: string;
  collection: string;
  pinFormatExample: string;
}> = [
  {
    id: 'JAMB',
    label: 'JAMB',
    portalTitle: 'JAMB PIN PORTAL',
    collection: 'jamb_cbt_pins',
    pinFormatExample: 'EFADO-JAMB-XXXX-XXXX',
  },
  {
    id: 'POSTUTME_UNI',
    label: 'Post-UTME University',
    portalTitle: 'POST-UTME UNIVERSITY PIN PORTAL',
    collection: 'post_utme_cbt_pins',
    pinFormatExample: 'EFADO-PUTME-UNI-XXXX-XXXX',
  },
  {
    id: 'POSTUTME_POLY',
    label: 'Post-UTME Polytechnic',
    portalTitle: 'POST-UTME POLYTECHNIC PIN PORTAL',
    collection: 'post_utme_cbt_pins',
    pinFormatExample: 'EFADO-PUTME-POLY-XXXX-XXXX',
  },
  {
    id: 'WAEC',
    label: 'WAEC',
    portalTitle: 'WAEC PIN PORTAL',
    collection: 'waec_cbt_pins',
    pinFormatExample: 'EFADO-WAEC-XXXX-XXXX',
  },
  {
    id: 'NECO',
    label: 'NECO',
    portalTitle: 'NECO PIN PORTAL',
    collection: 'neco_cbt_pins',
    pinFormatExample: 'EFADO-NECO-XXXX-XXXX',
  },
  {
    id: 'JOB',
    label: 'EFADO JOB CBT HUB',
    portalTitle: 'JOB CBT HUB PIN PORTAL',
    collection: 'job_cbt_pins',
    pinFormatExample: 'EFADO-JOB INTERVIEW-XXXX-XXXX',
  },
];

export function normalizeCbtSectorCode(raw: unknown): CbtSectorCode | null {
  const clean = String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[\s_-]+/g, '');
  if (clean === 'JAMB') return 'JAMB';
  if (clean === 'WAEC') return 'WAEC';
  if (clean === 'NECO') return 'NECO';
  if (clean === 'POSTUTMEUNI' || clean === 'PUTMEUNI' || clean === 'POSTUTMEUNIVERSITY') {
    return 'POSTUTME_UNI';
  }
  if (clean === 'POSTUTMEPOLY' || clean === 'PUTMEPOLY' || clean === 'POSTUTMEPOLYTECHNIC') {
    return 'POSTUTME_POLY';
  }
  if (clean === 'POSTUTME' || clean === 'PUTM' || clean === 'PUTME') return 'POSTUTME';
  if (clean === 'JOB' || clean === 'JOBINTERVIEW' || clean === 'JOBCBT' || clean === 'EFADOJOBCBTHUB' || clean === 'JOBINTERVIEWCBT') {
    return 'JOB';
  }
  return null;
}

export function normalizePinWithSectorPreserved(rawPin: string): string {
  const upperCollapsed = String(rawPin || '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .replace(/[^A-Z0-9-\s]/g, '')
    .trim();

  const compact = upperCollapsed.replace(/[\s-]+/g, '');
  if (compact.startsWith('EFADOJAMB') && compact.length === 17) {
    return `EFADO-JAMB-${compact.slice(9, 13)}-${compact.slice(13, 17)}`;
  }
  if (compact.startsWith('EFADOWAEC') && compact.length === 17) {
    return `EFADO-WAEC-${compact.slice(9, 13)}-${compact.slice(13, 17)}`;
  }
  if (compact.startsWith('EFADONECO') && compact.length === 17) {
    return `EFADO-NECO-${compact.slice(9, 13)}-${compact.slice(13, 17)}`;
  }
  if (compact.startsWith('EFADOPUTMEUNI') && compact.length === 21) {
    return `EFADO-PUTME-UNI-${compact.slice(13, 17)}-${compact.slice(17, 21)}`;
  }
  if (compact.startsWith('EFADOPUTMEPOLY') && compact.length === 22) {
    return `EFADO-PUTME-POLY-${compact.slice(14, 18)}-${compact.slice(18, 22)}`;
  }
  if (compact.startsWith('EFADOPOSTUTME') && compact.length === 21) {
    return `EFADO-POSTUTME-${compact.slice(13, 17)}-${compact.slice(17, 21)}`;
  }
  if (compact.startsWith('EFADOPUTM') && compact.length === 17) {
    return `EFADO-PUTM-${compact.slice(9, 13)}-${compact.slice(13, 17)}`;
  }
  if (compact.startsWith('EFADOJOBINTERVIEW') && compact.length === 25) {
    return `EFADO-JOB INTERVIEW-${compact.slice(17, 21)}-${compact.slice(21, 25)}`;
  }
  if (compact.startsWith('EFADOJOB') && compact.length === 16) {
    return `EFADO-JOB-${compact.slice(8, 12)}-${compact.slice(12, 16)}`;
  }
  return upperCollapsed;
}

export function detectCbtSectorFromPinFormat(rawPin: string): CbtSectorCode | null {
  const cleaned = normalizePinWithSectorPreserved(rawPin);
  const compact = cleaned.replace(/[\s-]+/g, '');
  if (cleaned.startsWith('EFADO-JAMB-') || compact.startsWith('EFADOJAMB')) return 'JAMB';
  if (cleaned.startsWith('EFADO-WAEC-') || compact.startsWith('EFADOWAEC')) return 'WAEC';
  if (cleaned.startsWith('EFADO-NECO-') || compact.startsWith('EFADONECO')) return 'NECO';
  if (cleaned.startsWith('EFADO-PUTME-UNI-') || compact.startsWith('EFADOPUTMEUNI')) return 'POSTUTME_UNI';
  if (cleaned.startsWith('EFADO-PUTME-POLY-') || compact.startsWith('EFADOPUTMEPOLY')) return 'POSTUTME_POLY';
  if (
    cleaned.startsWith('EFADO-POSTUTME-') ||
    cleaned.startsWith('EFADO-PUTM-') ||
    compact.startsWith('EFADOPOSTUTME') ||
    compact.startsWith('EFADOPUTM')
  ) {
    return 'POSTUTME';
  }
  if (
    cleaned.startsWith('EFADO-JOB INTERVIEW-') ||
    cleaned.startsWith('EFADO-JOB-') ||
    compact.startsWith('EFADOJOBINTERVIEW') ||
    compact.startsWith('EFADOJOB')
  ) {
    return 'JOB';
  }
  return null;
}

export function isSectorCompatible(pinSector: CbtSectorCode | null, targetSector: CbtSectorCode): boolean {
  if (!pinSector) return false;
  if (pinSector === targetSector) return true;
  // Legacy generic POSTUTME PIN opens either University or Polytechnic if it wasn't scoped,
  // whereas EFADO-PUTME-UNI only opens POSTUTME_UNI and EFADO-PUTME-POLY only opens POSTUTME_POLY.
  if (targetSector === 'POSTUTME' && (pinSector === 'POSTUTME_UNI' || pinSector === 'POSTUTME_POLY')) {
    return true;
  }
  if ((targetSector === 'POSTUTME_UNI' || targetSector === 'POSTUTME_POLY') && pinSector === 'POSTUTME') {
    return true;
  }
  return false;
}

export function buildCrossSectorPinErrorMessage(
  pinSector: CbtSectorCode,
  targetSector: CbtSectorCode
): string {
  const pinLabel = CBT_SECTOR_PIN_CONFIGS[pinSector].sectorName;
  const targetLabel = CBT_SECTOR_PIN_CONFIGS[targetSector].sectorName;
  return `This is a ${pinLabel} PIN and cannot open ${targetLabel}. Please buy a ${targetLabel} PIN.`;
}

export function formatRemainingDuration(msLeft: number): {
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  timeRemainingLabel: string;
} {
  if (!Number.isFinite(msLeft) || msLeft <= 0) {
    return {
      daysRemaining: 0,
      hoursRemaining: 0,
      minutesRemaining: 0,
      timeRemainingLabel: 'Expired',
    };
  }

  const minutesRemaining = Math.max(1, Math.ceil(msLeft / 60_000));
  const hoursRemaining = Math.max(1, Math.ceil(msLeft / 3_600_000));
  const daysRemaining = Math.ceil(msLeft / 86_400_000);

  if (msLeft < 3_600_000) {
    return {
      daysRemaining: 0,
      hoursRemaining: 0,
      minutesRemaining,
      timeRemainingLabel: minutesRemaining === 1 ? '1 minute' : `${minutesRemaining} minutes`,
    };
  }

  if (msLeft < 86_400_000) {
    return {
      daysRemaining: 0,
      hoursRemaining,
      minutesRemaining,
      timeRemainingLabel: hoursRemaining === 1 ? '1 hour' : `${hoursRemaining} hours`,
    };
  }

  return {
    daysRemaining,
    hoursRemaining,
    minutesRemaining,
    timeRemainingLabel: daysRemaining === 1 ? '1 day' : `${daysRemaining} days`,
  };
}

