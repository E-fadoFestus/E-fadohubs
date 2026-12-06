export type CbtSectorCode = 'JAMB' | 'WAEC' | 'NECO' | 'POSTUTME' | 'JOB';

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

export const CBT_SECTOR_PIN_CONFIGS: Record<CbtSectorCode, CbtSectorConfig> = {
  JAMB: {
    sectorCode: 'JAMB',
    sectorName: 'JAMB',
    displaySectorName: 'JAMB',
    modalTitle: 'BUY NEW PIN - EFADO JAMB CBT PIN PLANS',
    pinPlansBadge: 'EFADO JAMB CBT PIN PLANS',
    pinFormatLabel: 'EFADO-JAMB-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-JAMB-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-JAMB PIN',
    supportAskText: 'Get an official EFADO JAMB CBT PIN from EFADO Support Desk or an authorized school / tutorial centre vendor.',
    twelveMonthLabel: '12 Months of JAMB Mock / Practice',
    subtitle: 'Unlock unlimited JAMB CBT Mock, Likely Repeated Topics, Past Questions & Admissions Tools.',
    activateSuccessText: 'JAMB CBT Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-JAMB-XXXX-XXXX PIN to unlock this device',
    centreDashboardTitle: 'JAMB Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your JAMB Centre PIN to view registered students and remaining seats',
    studentNoun: 'Student',
    pinPrefix: 'EFADO-JAMB-',
    pinRegex: /^EFADO-JAMB-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/,
    apiBasePath: '/api/jamb-pins',
    accentTheme: 'emerald',
  },
  WAEC: {
    sectorCode: 'WAEC',
    sectorName: 'WAEC',
    displaySectorName: 'WAEC',
    modalTitle: 'BUY NEW PIN - EFADO WAEC CBT PIN PLANS',
    pinPlansBadge: 'EFADO WAEC CBT PIN PLANS',
    pinFormatLabel: 'EFADO-WAEC-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-WAEC-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-WAEC PIN',
    supportAskText: 'Get an official EFADO WAEC CBT PIN from EFADO Support Desk or an authorized school / tutorial centre vendor.',
    twelveMonthLabel: '12 Months of WAEC Mock / Practice',
    subtitle: 'Unlock full WAEC Objective & Theory, Likely Repeated Topics, Syllabus Topics, and WAEC Timed CBT.',
    activateSuccessText: 'WAEC CBT Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-WAEC-XXXX-XXXX PIN to unlock this device',
    centreDashboardTitle: 'WAEC Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your WAEC Centre PIN to view registered students and remaining seats',
    studentNoun: 'Student',
    pinPrefix: 'EFADO-WAEC-',
    pinRegex: /^EFADO-WAEC-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/,
    apiBasePath: '/api/waec-pins',
    accentTheme: 'indigo',
  },
  NECO: {
    sectorCode: 'NECO',
    sectorName: 'NECO',
    displaySectorName: 'NECO',
    modalTitle: 'BUY NEW PIN - EFADO NECO CBT PIN PLANS',
    pinPlansBadge: 'EFADO NECO CBT PIN PLANS',
    pinFormatLabel: 'EFADO-NECO-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-NECO-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-NECO PIN',
    supportAskText: 'Get an official EFADO NECO CBT PIN from EFADO Support Desk or an authorized school / tutorial centre vendor.',
    twelveMonthLabel: '12 Months of NECO Mock / Practice',
    subtitle: 'Unlock full NECO Objective & Theory, Likely Repeated Topics, Syllabus Topics, and NECO Timed CBT.',
    activateSuccessText: 'NECO CBT Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-NECO-XXXX-XXXX PIN to unlock this device',
    centreDashboardTitle: 'NECO Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your NECO Centre PIN to view registered students and remaining seats',
    studentNoun: 'Student',
    pinPrefix: 'EFADO-NECO-',
    pinRegex: /^EFADO-NECO-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/,
    apiBasePath: '/api/neco-pins',
    accentTheme: 'violet',
  },
  POSTUTME: {
    sectorCode: 'POSTUTME',
    sectorName: 'POST UTME',
    displaySectorName: 'POST UTME',
    modalTitle: 'BUY NEW PIN - EFADO POST UTME CBT PIN PLANS',
    pinPlansBadge: 'EFADO POST UTME CBT PIN PLANS',
    pinFormatLabel: 'EFADO-POSTUTME-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-POSTUTME-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-POSTUTME PIN',
    supportAskText: 'Get an official EFADO POST UTME CBT PIN from EFADO Support Desk or an authorized school / tutorial centre vendor.',
    twelveMonthLabel: '12 Months of POST UTME Mock / Practice',
    subtitle: 'After your 1 free test, get unlimited access to all 36 Federal, State & Polytechnic CBT exams and 2020-2025 past questions.',
    activateSuccessText: 'POST UTME Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-POSTUTME-XXXX-XXXX PIN to unlock this device',
    centreDashboardTitle: 'POST UTME Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your POST UTME Centre PIN to view registered aspirants and remaining seats',
    studentNoun: 'Aspirant',
    pinPrefix: 'EFADO-POSTUTME-',
    pinRegex: /^EFADO-POSTUTME-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/,
    legacyPinRegex: /^EFADO-PUTM-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/,
    apiBasePath: '/api/post-utme-pins',
    accentTheme: 'emerald',
  },
  JOB: {
    sectorCode: 'JOB',
    sectorName: 'Job Interview',
    displaySectorName: 'JOB INTERVIEW',
    modalTitle: 'BUY NEW PIN - EFADO JOB INTERVIEW CBT PIN PLANS',
    pinPlansBadge: 'EFADO JOB INTERVIEW CBT PIN PLANS',
    pinFormatLabel: 'EFADO-JOB-XXXX-XXXX PIN',
    pinPlaceholder: 'EFADO-JOB-XXXX-XXXX',
    vendorAskText: 'Ask for EFADO-JOB PIN',
    supportAskText: 'Get an official EFADO JOB INTERVIEW CBT PIN from EFADO Support Desk or an authorized training centre vendor.',
    twelveMonthLabel: '12 Months of Job Interview Mock / Practice',
    subtitle: 'Unlock unlimited Core Job CBT + Banking, Oil & Gas, and Civil Service / Paramilitary timed aptitude tests & interview prep.',
    activateSuccessText: 'Job Interview & CBT Unlocked! Welcome.',
    enterPinSubtitle: 'Enter your official EFADO-JOB-XXXX-XXXX PIN to unlock this device',
    centreDashboardTitle: 'Job CBT Centre Owner Dashboard',
    centreDashboardSubtitle: 'Enter your Job CBT Centre PIN to view registered candidates and remaining seats',
    studentNoun: 'Candidate',
    pinPrefix: 'EFADO-JOB-',
    pinRegex: /^EFADO-JOB-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/,
    apiBasePath: '/api/job-pins',
    accentTheme: 'slate',
  },
};

export function normalizeCbtSectorCode(raw: unknown): CbtSectorCode | null {
  const clean = String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[\s_-]+/g, '');
  if (clean === 'JAMB') return 'JAMB';
  if (clean === 'WAEC') return 'WAEC';
  if (clean === 'NECO') return 'NECO';
  if (clean === 'POSTUTME' || clean === 'PUTM') return 'POSTUTME';
  if (clean === 'JOB' || clean === 'JOBINTERVIEW' || clean === 'JOBCBT' || clean === 'JOBINTERVIEWCBT') {
    return 'JOB';
  }
  return null;
}

export function detectCbtSectorFromPinFormat(rawPin: string): CbtSectorCode | null {
  const cleaned = String(rawPin || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .trim();
  const compact = cleaned.replace(/-/g, '');
  if (cleaned.startsWith('EFADO-JAMB-') || compact.startsWith('EFADOJAMB')) return 'JAMB';
  if (cleaned.startsWith('EFADO-WAEC-') || compact.startsWith('EFADOWAEC')) return 'WAEC';
  if (cleaned.startsWith('EFADO-NECO-') || compact.startsWith('EFADONECO')) return 'NECO';
  if (
    cleaned.startsWith('EFADO-POSTUTME-') ||
    cleaned.startsWith('EFADO-PUTM-') ||
    compact.startsWith('EFADOPOSTUTME') ||
    compact.startsWith('EFADOPUTM')
  ) {
    return 'POSTUTME';
  }
  if (cleaned.startsWith('EFADO-JOB-') || compact.startsWith('EFADOJOB')) return 'JOB';
  return null;
}

export function buildCrossSectorPinErrorMessage(
  pinSector: CbtSectorCode,
  targetSector: CbtSectorCode
): string {
  const pinLabel = CBT_SECTOR_PIN_CONFIGS[pinSector].sectorName;
  const targetLabel = CBT_SECTOR_PIN_CONFIGS[targetSector].sectorName;
  return `This is a ${pinLabel} PIN. Please buy a ${targetLabel} PIN to open ${targetLabel}.`;
}
