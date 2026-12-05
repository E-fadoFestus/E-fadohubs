export type JobCbtSectorId = 'CORE' | 'BANKING' | 'OIL_GAS' | 'CIVIL_SERVICE';

export type JobCbtTopicCategory =
  | 'Numerical'
  | 'Verbal'
  | 'Abstract / Logical'
  | 'Situational Judgment'
  | 'General Knowledge';

export type JobCbtModeId = 'QUICK_20' | 'FULL_50';

export interface JobCbtQuestion {
  id: string;
  sector: JobCbtSectorId;
  category: JobCbtTopicCategory;
  sourcePattern: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface JobCbtSectorInfo {
  id: JobCbtSectorId;
  title: string;
  shortTitle: string;
  subtitle: string;
  organizations: string;
  passMarkRange: string;
  isFreeTrialEligible: boolean;
}

export const JOB_CBT_MODES: Record<
  JobCbtModeId,
  {
    id: JobCbtModeId;
    label: string;
    questionCount: number;
    durationMinutes: number;
    secondsPerQuestion: number;
  }
> = {
  QUICK_20: {
    id: 'QUICK_20',
    label: 'Quick Practice',
    questionCount: 20,
    durationMinutes: 15,
    secondsPerQuestion: 45,
  },
  FULL_50: {
    id: 'FULL_50',
    label: 'Full Mock',
    questionCount: 50,
    durationMinutes: 40,
    secondsPerQuestion: 48,
  },
};

export const CORE_CBT_TOPICS: JobCbtTopicCategory[] = [
  'Numerical',
  'Verbal',
  'Abstract / Logical',
  'Situational Judgment',
  'General Knowledge',
];

export const JOB_CBT_SECTORS: JobCbtSectorInfo[] = [
  {
    id: 'CORE',
    title: 'Core Job Aptitude CBT',
    shortTitle: 'Core CBT',
    subtitle: 'Numerical, Verbal, Abstract / Logical, Situational Judgment & General Knowledge',
    organizations: 'Dragnet · SHL · Kenexa · Workforce · KPMG · PwC Graduate Aptitude',
    passMarkRange: '60% – 70%',
    isFreeTrialEligible: true,
  },
  {
    id: 'BANKING',
    title: 'Banking & Finance Sector',
    shortTitle: 'Banking',
    subtitle: 'Treasury math, credit inference, risk logic, KYC & customer SJT',
    organizations: 'Access Bank · Zenith · GTBank · UBA · FirstBank · CBN',
    passMarkRange: '60% – 70%',
    isFreeTrialEligible: false,
  },
  {
    id: 'OIL_GAS',
    title: 'Oil & Gas / Energy Sector',
    shortTitle: 'Oil & Gas',
    subtitle: 'Production & refinery data, technical verbal, HSE SJT & energy policy',
    organizations: 'NNPC · Shell (SPDC) · Chevron · TotalEnergies · NLNG · ExxonMobil',
    passMarkRange: '60% – 70%',
    isFreeTrialEligible: false,
  },
  {
    id: 'CIVIL_SERVICE',
    title: 'Civil Service / Paramilitary',
    shortTitle: 'Civil Service / Paramilitary',
    subtitle: 'Public budget data, memo comprehension, ethics SJT & governance',
    organizations: 'FCSC · FIRS · Customs · Immigration · FRSC · NSCDC · Armed Forces',
    passMarkRange: '60% – 70%',
    isFreeTrialEligible: false,
  },
];

export const JOB_CBT_QUESTIONS: JobCbtQuestion[] = [
  // =========================================================================
  // 1. CORE CBT — NUMERICAL (10)
  // =========================================================================
  {
    id: 'core-num-01',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'A Lagos logistics branch recorded Q1 revenue of ₦48.0 million and Q2 revenue of ₦60.0 million. What was the percentage increase from Q1 to Q2?',
    options: ['20%', '22.5%', '25%', '30%'],
    correctIndex: 2,
    explanation:
      'Increase = 60.0 − 48.0 = ₦12.0m. Percentage increase = (12.0 / 48.0) × 100 = 25%.',
  },
  {
    id: 'core-num-02',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'An analyst converts $18,500 at an exchange rate of ₦1,520 per $1, with a 1.5% transaction fee deducted from the Naira payout. How much net Naira is received?',
    options: ['₦27,698,200', '₦27,980,200', '₦28,120,000', '₦27,450,000'],
    correctIndex: 0,
    explanation:
      'Gross Naira = 18,500 × 1,520 = ₦28,120,000. Fee = 1.5% of 28,120,000 = ₦421,800. Net payout = 28,120,000 − 421,800 = ₦27,698,200.',
  },
  {
    id: 'core-num-03',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'SHL Data Interpretation',
    question:
      'Department A has 45 staff with average monthly output of 120 units each; Department B has 30 staff with average output of 150 units each. What is the combined average output per staff across both departments?',
    options: ['130 units', '132 units', '135 units', '138 units'],
    correctIndex: 1,
    explanation:
      'Total units = (45 × 120) + (30 × 150) = 5,400 + 4,500 = 9,900. Total staff = 45 + 30 = 75. Combined average = 9,900 / 75 = 132 units.',
  },
  {
    id: 'core-num-04',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'A SaaS vendor sells a license at ₦96,000 after applying a 20% corporate discount off the list price. What is the original list price?',
    options: ['₦115,200', '₦118,000', '₦120,000', '₦124,000'],
    correctIndex: 2,
    explanation:
      '₦96,000 represents 80% of list price. Original list price = 96,000 / 0.80 = ₦120,000.',
  },
  {
    id: 'core-num-05',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'A project budget of ₦18.0 million is split among Design, Engineering, and QA in the ratio 2 : 5 : 2. How much more does Engineering receive than QA?',
    options: ['₦4.0 million', '₦5.0 million', '₦6.0 million', '₦8.0 million'],
    correctIndex: 2,
    explanation:
      'Total parts = 2 + 5 + 2 = 9. Each part = ₦18.0m / 9 = ₦2.0m. Difference between Engineering (5 parts) and QA (2 parts) = 3 parts = ₦6.0 million.',
  },
  {
    id: 'core-num-06',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'SHL Data Interpretation',
    question:
      'Monthly operating cost rose by 10% in May and then fell by 10% in June. If April cost was ₦500,000, what was the June operating cost?',
    options: ['₦495,000', '₦500,000', '₦505,000', '₦490,000'],
    correctIndex: 0,
    explanation:
      'May = 500,000 × 1.10 = ₦550,000. June = 550,000 × 0.90 = ₦495,000 (a net 1% drop).',
  },
  {
    id: 'core-num-07',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'If 6 customer support agents resolve 420 tickets in 5 hours, how many agents are needed to resolve 700 tickets in 5 hours at the same rate?',
    options: ['8 agents', '9 agents', '10 agents', '12 agents'],
    correctIndex: 2,
    explanation:
      'Over the same 5-hour window, 1 agent resolves 420 / 6 = 70 tickets. To resolve 700 tickets requires 700 / 70 = 10 agents.',
  },
  {
    id: 'core-num-08',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'SHL Data Interpretation',
    question:
      'A product costs ₦6,400 to manufacture and is sold for ₦8,000. What is the gross profit margin (as a percentage of selling price)?',
    options: ['16%', '20%', '25%', '30%'],
    correctIndex: 1,
    explanation:
      'Gross profit = 8,000 − 6,400 = ₦1,600. Gross margin = (1,600 / 8,000) × 100 = 20% (note: markup on cost is 25%, margin on selling price is 20%).',
  },
  {
    id: 'core-num-09',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'A graduate trainee saves 30% of her ₦240,000 monthly net pay. If her net pay rises by 25% and she maintains the same 30% savings rate, how much does she save monthly now?',
    options: ['₦84,000', '₦90,000', '₦96,000', '₦72,000'],
    correctIndex: 1,
    explanation:
      'New net pay = 240,000 × 1.25 = ₦300,000. Savings at 30% = 0.30 × 300,000 = ₦90,000.',
  },
  {
    id: 'core-num-10',
    sector: 'CORE',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'Quarterly sales for Regions North, West, and East were ₦14m, ₦26m, and ₦20m respectively. What angle on a pie chart represents Region West?',
    options: ['120°', '144°', '156°', '160°'],
    correctIndex: 2,
    explanation:
      'Total sales = 14 + 26 + 20 = ₦60m. Region West angle = (26 / 60) × 360° = 26 × 6° = 156°.',
  },

  // =========================================================================
  // 2. CORE CBT — VERBAL (10)
  // =========================================================================
  {
    id: 'core-verb-01',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Remote-first engineering teams report 18% fewer commute disruptions, yet onboarding new hires takes 3 weeks longer without structured buddy mentoring." Statement: Structured buddy mentoring eliminates all onboarding delays in remote-first teams.',
    options: ['True', 'False', 'Cannot Say', 'Partially True Only'],
    correctIndex: 2,
    explanation:
      'The passage notes onboarding takes 3 weeks longer without structured buddy mentoring, but does not state that mentoring eliminates ALL delays completely. Therefore: Cannot Say.',
  },
  {
    id: 'core-verb-02',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Every supplier bidding for the 2026 Tier-1 procurement framework must submit audited 2024 and 2025 financial statements and hold ISO 9001 certification." Statement: A supplier with ISO 9001 certification who only submits 2025 audited statements qualifies to bid.',
    options: ['True', 'False', 'Cannot Say', 'True if Exempted'],
    correctIndex: 1,
    explanation:
      'The rule requires BOTH 2024 AND 2025 audited statements ("must submit audited 2024 and 2025 financial statements"). Submitting only 2025 violates the rule, making the statement False.',
  },
  {
    id: 'core-verb-03',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'SHL Verbal Reasoning',
    question:
      'Passage: "Automation of invoice reconciliation reduced manual entry errors by 72% across regional offices, though exception reviews still require senior analyst sign-off." Statement: Senior analysts no longer participate in invoice workflows after automation.',
    options: ['True', 'False', 'Cannot Say', 'Indeterminate'],
    correctIndex: 1,
    explanation:
      'The passage explicitly states that "exception reviews still require senior analyst sign-off," which directly contradicts the claim that senior analysts no longer participate. False.',
  },
  {
    id: 'core-verb-04',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Select the word closest in meaning to MITIGATE as used in risk management: "The treasury desk introduced forward contracts to mitigate currency volatility."',
    options: ['Amplify', 'Alleviate', 'Prohibit', 'Postpone'],
    correctIndex: 1,
    explanation:
      'In corporate risk management, "mitigate" means to make less severe or alleviate risk/impact.',
  },
  {
    id: 'core-verb-05',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "In 2025, 64% of enterprise clients renewed multi-year contracts before Q4, compared with 51% in 2024." Statement: More enterprise clients renewed early in 2025 than in 2024 in absolute headcount.',
    options: ['True', 'False', 'Cannot Say', 'Definitely True'],
    correctIndex: 2,
    explanation:
      'Only percentages (64% vs 51%) are given without total client counts for 2024 and 2025. A higher percentage of a smaller base could mean fewer clients in absolute numbers. Cannot Say.',
  },
  {
    id: 'core-verb-06',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'SHL Verbal Reasoning',
    question:
      'Which sentence is the clearest and most concise executive summary?',
    options: [
      'Due to the fact that costs were rising, we made a decision to reduce travel.',
      'Rising travel costs prompted our decision to cut non-essential trips.',
      'In light of the situation regarding travel expenses increasing, cuts were made by us.',
      'We are currently in the process of thinking about reducing travel expenses soon.',
    ],
    correctIndex: 1,
    explanation:
      'Option B is active, concise, and unambiguous — preferred in corporate aptitude and executive writing tests.',
  },
  {
    id: 'core-verb-07',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Internal audit flagged three branches for delayed cash-count logs; none of the three branches experienced actual financial loss." Statement: Delayed cash-count logs always cause financial loss.',
    options: ['True', 'False', 'Cannot Say', 'Conditional'],
    correctIndex: 1,
    explanation:
      'Because three branches had delayed logs and NONE experienced actual loss, the universal claim "always cause financial loss" is directly disproven. False.',
  },
  {
    id: 'core-verb-08',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Choose the pair of words that best completes the sentence: "Although the quarterly forecast was ______, the operations director remained ______ about hitting delivery targets."',
    options: [
      'optimistic ... indifferent',
      'bleak ... resolute',
      'promising ... negligent',
      'ambiguous ... careless',
    ],
    correctIndex: 1,
    explanation:
      '"Although" signals contrast: a bleak forecast paired with a resolute (determined) director creates logical corporate contrast.',
  },
  {
    id: 'core-verb-09',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'SHL Verbal Reasoning',
    question:
      'Passage: "Only employees who have completed Level-2 Cybersecurity Training are granted VPN access to production servers." Statement: If Ada has VPN access to production servers, she has completed Level-2 Cybersecurity Training.',
    options: ['True', 'False', 'Cannot Say', 'Insufficient Data'],
    correctIndex: 0,
    explanation:
      '"Only employees who have completed X are granted Y" means Y implies X. Since Ada has Y (VPN access), she must have completed X. True.',
  },
  {
    id: 'core-verb-10',
    sector: 'CORE',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Select the word most opposite in meaning to PRUDENT in a corporate memo: "A prudent CFO maintains liquidity buffers ahead of tightening cycles."',
    options: ['Frugal', 'Reckless', 'Analytical', 'Vigilant'],
    correctIndex: 1,
    explanation:
      'Prudent means showing care and foresight; its direct antonym in financial decision-making is reckless.',
  },

  // =========================================================================
  // 3. CORE CBT — ABSTRACT / LOGICAL (10)
  // =========================================================================
  {
    id: 'core-log-01',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Identify the next number in the aptitude sequence: 3, 7, 15, 31, 63, ?',
    options: ['95', '125', '127', '129'],
    correctIndex: 2,
    explanation: 'Rule: multiply previous term by 2 and add 1 (63 × 2 + 1 = 127).',
  },
  {
    id: 'core-log-02',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Logical',
    question:
      'All Regional Managers attend the Monday Strategy Call. Some Treasury Analysts are Regional Managers. Which conclusion MUST follow?',
    options: [
      'All Treasury Analysts attend the Monday Strategy Call.',
      'Some Treasury Analysts attend the Monday Strategy Call.',
      'No Treasury Analyst skips the Monday Strategy Call.',
      'All attendees on the Monday Strategy Call are Treasury Analysts.',
    ],
    correctIndex: 1,
    explanation:
      'Since some Treasury Analysts are Regional Managers and all Regional Managers attend, those specific Treasury Analysts must attend.',
  },
  {
    id: 'core-log-03',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question:
      'In an aptitude pattern code, AUDIT is coded as BWEKU (alternating forward shifts of +1, +2, +1, +2, +1). Applying the same alternating +1, +2 rule to RISK gives:',
    options: ['SKTM', 'SKUL', 'SJTL', 'TJUL'],
    correctIndex: 0,
    explanation:
      'Applying +1, +2, +1, +2: R(+1)=S, I(+2)=K, S(+1)=T, K(+2)=M, giving SKTM.',
  },
  {
    id: 'core-log-04',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question:
      'Five candidates—Bola, Chidi, Damilola, Emeka, and Favour—sit for interviews in slots 1 to 5. Bola is in slot 1. Favour is immediately after Bola. Chidi is immediately before Emeka. Damilola is in slot 5. Who is in slot 4?',
    options: ['Chidi', 'Emeka', 'Favour', 'Bola'],
    correctIndex: 1,
    explanation:
      'Slot 1 = Bola, Slot 2 = Favour (immediately after Bola), Slot 5 = Damilola. Placing Chidi immediately before Emeka gives Slot 3 = Chidi and Slot 4 = Emeka.',
  },
  {
    id: 'core-log-05',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'SHL Deductive Logic',
    question:
      'Find the odd item out in this logical series: KPI, ROI, SLA, EBITDA, PDF.',
    options: ['KPI', 'ROI', 'EBITDA', 'PDF'],
    correctIndex: 3,
    explanation:
      'KPI, ROI, SLA, and EBITDA are business performance/financial metrics, whereas PDF is a document file format.',
  },
  {
    id: 'core-log-06',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question:
      'A sequence of grid symbols rotates 90° clockwise at each step while the inner dot alternates Black → White → Black → White. If Step 1 points North with a Black dot, what is Step 4?',
    options: [
      'Points East with a White dot',
      'Points West with a White dot',
      'Points South with a Black dot',
      'Points West with a Black dot',
    ],
    correctIndex: 1,
    explanation:
      'Step 1: North/Black. Step 2: East/White. Step 3: South/Black. Step 4: West/White.',
  },
  {
    id: 'core-log-07',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Logical',
    question: 'Complete the letter-number series: B2, E5, H8, K11, ?',
    options: ['M13', 'N14', 'N13', 'O15'],
    correctIndex: 1,
    explanation:
      'Letters advance by +3 (B=2, E=5, H=8, K=11, N=14) and numbers equal the alphabetical position: N14.',
  },
  {
    id: 'core-log-08',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Logical',
    question:
      'If Server X is down, then Billing Sync fails. Billing Sync did NOT fail today. What can you conclude?',
    options: [
      'Server X is definitely down.',
      'Server X is not down.',
      'Server X was restarted twice.',
      'Billing Sync will fail tomorrow.',
    ],
    correctIndex: 1,
    explanation:
      'Contrapositive rule (Modus Tollens): If P → Q and not Q, then not P. Since Billing Sync did not fail, Server X is not down.',
  },
  {
    id: 'core-log-09',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Find the missing value in the number matrix: Row 1: [4, 9, 13] | Row 2: [7, 8, 15] | Row 3: [11, ?, 25]',
    options: ['12', '13', '14', '16'],
    correctIndex: 2,
    explanation:
      'Column 1 + Column 2 = Column 3 (4+9=13, 7+8=15). Thus 11 + ? = 25 → ? = 14.',
  },
  {
    id: 'core-log-10',
    sector: 'CORE',
    category: 'Abstract / Logical',
    sourcePattern: 'SHL Deductive Logic',
    question:
      'Four directors—Tunde, Ngozi, Musa, and Kemi—each oversee one unit: Legal, HR, IT, or Audit. Tunde is not in IT or Audit. Ngozi oversees Legal. Musa is not in IT. Who oversees IT?',
    options: ['Tunde', 'Ngozi', 'Musa', 'Kemi'],
    correctIndex: 3,
    explanation:
      'Ngozi = Legal. Neither Tunde nor Musa is in IT (and Ngozi has Legal), so Kemi must oversee IT.',
  },

  // =========================================================================
  // 4. CORE CBT — SITUATIONAL JUDGMENT (10)
  // =========================================================================
  {
    id: 'core-sjt-01',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'Dragnet SJT',
    question:
      'You discover a calculation error in a board presentation 30 minutes before your manager presents it to executives. Your manager is in back-to-back calls. What is the MOST effective action?',
    options: [
      'Say nothing so you do not embarrass your manager before the meeting.',
      'Correct the slide immediately, send a concise urgent message highlighting the exact change, and stand by to brief your manager before the room opens.',
      'Email all executives directly telling them your manager’s deck has an error.',
      'Wait until after the board presentation to mention the mistake.',
    ],
    correctIndex: 1,
    explanation:
      'Proactively fixing the data, alerting your manager privately and concisely with the exact fix, protects executive credibility without undermining leadership.',
  },
  {
    id: 'core-sjt-02',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'SHL Situational Judgment',
    question:
      'Two senior colleagues give you conflicting instructions for a client deliverable due at 4:00 PM today. What should you do first?',
    options: [
      'Follow whichever colleague is louder and ignore the other.',
      'Delay the task until tomorrow when both have cooled down.',
      'Briefly bring both colleagues together (or send a short joint message) to confirm the single agreed specification before proceeding.',
      'Merge both versions randomly and hope neither notices.',
    ],
    correctIndex: 2,
    explanation:
      'Clarifying alignment quickly with both stakeholders prevents rework and meets the 4:00 PM deadline.',
  },
  {
    id: 'core-sjt-03',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'Dragnet SJT',
    question:
      'An angry enterprise client calls complaining that an onboarding ticket has been delayed for 4 days. You did not cause the delay. How should you respond?',
    options: [
      'Explain in detail which internal department messed up so the client stops blaming you.',
      'Acknowledge the frustration, apologize on behalf of the company, check live ticket status, and give a concrete time-bound update plan.',
      'Tell the client to read the SLA terms before calling again.',
      'Transfer the call immediately without taking notes.',
    ],
    correctIndex: 1,
    explanation:
      'Ownership, empathy, immediate root-status checking, and a time-bound commitment de-escalate client issues professionally.',
  },
  {
    id: 'core-sjt-04',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'SHL Situational Judgment',
    question:
      'A close teammate asks you to share your corporate login credentials for 10 minutes so they can pull an urgent report while their access is pending. What is the best response?',
    options: [
      'Share the password verbally and change it later in the evening.',
      'Decline politely per security policy, offer to pull the approved report yourself or escalate their access ticket to IT immediately.',
      'Write the password on a sticky note and leave it on their desk.',
      'Ignore their message for the rest of the day.',
    ],
    correctIndex: 1,
    explanation:
      'Never share credentials; instead remain helpful by pulling authorized data or expediting IT provisioning.',
  },
  {
    id: 'core-sjt-05',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'Dragnet SJT',
    question:
      'You have three tasks due today: (1) a client SLA issue blocking live payments, (2) formatting next month’s internal newsletter, and (3) archiving last quarter’s folders. How should you prioritize?',
    options: [
      'Complete the newsletter first because it is easiest.',
      'Resolve the live client SLA blocker first, communicate status, then handle the newsletter and archiving.',
      'Archive old folders first to clear your desk.',
      'Switch randomly between all three every 10 minutes.',
    ],
    correctIndex: 1,
    explanation:
      'Impact + urgency triage places revenue/client-blocking SLA issues at Priority 1.',
  },
  {
    id: 'core-sjt-06',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'SHL Situational Judgment',
    question:
      'During a team review, a junior colleague proposes a process improvement that overlaps with an idea you mentioned last month, and the team praises them. How do you react?',
    options: [
      'Interrupt and announce that it was originally your idea.',
      'Support the merit of the idea constructively and offer data from your earlier notes to help execute it well.',
      'Refuse to participate in implementing the project.',
      'Complain privately to HR about idea theft.',
    ],
    correctIndex: 1,
    explanation:
      'Collaborative ownership builds team velocity and leadership reputation.',
  },
  {
    id: 'core-sjt-07',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'Dragnet SJT',
    question:
      'A vendor offers you a ₦250,000 personal shopping voucher as a "thank you" right before contract renewal scoring. What should you do?',
    options: [
      'Accept it quietly as long as you still score fairly.',
      'Politely decline the voucher in line with anti-bribery policy and log/report the offer to Compliance.',
      'Ask the vendor to give it to your spouse instead.',
      'Keep it for the office party without telling anyone.',
    ],
    correctIndex: 1,
    explanation:
      'Declining and disclosing attempted inducements protects procurement integrity and your career.',
  },
  {
    id: 'core-sjt-08',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'SHL Situational Judgment',
    question:
      'Halfway through a 2-week sprint, you realize your assigned module will slip by 2 days due to an unexpected third-party API change. When do you escalate?',
    options: [
      'On the final deadline day so you have time to try fixing it alone.',
      'Immediately upon discovering the blocker, presenting the revised ETA and mitigation options to your team lead.',
      'Never mention it and submit incomplete work.',
      'Blame the QA team for testing too late.',
    ],
    correctIndex: 1,
    explanation:
      'Early transparent escalation with solution options allows teams to adjust dependencies before deadlines fail.',
  },
  {
    id: 'core-sjt-09',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'Dragnet SJT',
    question:
      'You are asked to learn a new analytics tool your team is adopting next week, even though you are already busy with daily tasks. What is the best approach?',
    options: [
      'Tell your manager you only use tools you learned in university.',
      'Block 30 focused minutes daily for the vendor quickstart guide and test it on one live sample dataset.',
      'Wait until someone else masters it and ask them to do your charts.',
      'Ignore the rollout emails until mandatory training next quarter.',
    ],
    correctIndex: 1,
    explanation:
      'Structured micro-learning paired with hands-on application demonstrates adaptability and ownership.',
  },
  {
    id: 'core-sjt-10',
    sector: 'CORE',
    category: 'Situational Judgment',
    sourcePattern: 'SHL Situational Judgment',
    question:
      'In a cross-functional meeting, a colleague makes a factual mistake about customer churn figures. How should you correct it?',
    options: [
      'Laugh and say they clearly did not read the report.',
      'Wait for a natural pause, affirm their main point, and politely share the updated verified figure from the dashboard.',
      'Let the wrong number go into the quarterly strategy unchallenged.',
      'Send a sarcastic meme in the group chat during their speech.',
    ],
    correctIndex: 1,
    explanation:
      'Correcting data respectfully preserves psychological safety while keeping decisions grounded in accurate metrics.',
  },

  // =========================================================================
  // 5. CORE CBT — GENERAL KNOWLEDGE (10)
  // =========================================================================
  {
    id: 'core-gk-01',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Dragnet General Knowledge',
    question:
      'Which Nigerian institution is primarily responsible for monetary policy, currency stability, and banking sector regulation?',
    options: [
      'Federal Ministry of Finance',
      'Central Bank of Nigeria (CBN)',
      'Securities and Exchange Commission (SEC)',
      'Corporate Affairs Commission (CAC)',
    ],
    correctIndex: 1,
    explanation:
      'The Central Bank of Nigeria (CBN) formulates monetary policy, issues currency, and regulates commercial/microfinance banks.',
  },
  {
    id: 'core-gk-02',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Job Aptitude General Knowledge',
    question: 'In business finance, what does the acronym EBITDA stand for?',
    options: [
      'Earnings Before Interest, Taxes, Depreciation, and Amortization',
      'Estimated Balance In Treasury, Debt, and Assets',
      'Equity Before Income Tax, Dividends, and Allocations',
      'External Banking Index for Trade, Debt, and Accounting',
    ],
    correctIndex: 0,
    explanation:
      'EBITDA measures core operating profitability before financing, tax, and non-cash depreciation/amortization charges.',
  },
  {
    id: 'core-gk-03',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Job Aptitude General Knowledge',
    question:
      'Which Nigerian agency administers company incorporation and business name registration nationwide?',
    options: ['NIPC', 'CAC', 'FIRS', 'SON'],
    correctIndex: 1,
    explanation:
      'The Corporate Affairs Commission (CAC) handles incorporation of companies, business names, and incorporated trustees under CAMA.',
  },
  {
    id: 'core-gk-04',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Dragnet General Knowledge',
    question:
      'What does the African Continental Free Trade Area (AfCFTA) primarily aim to achieve across member states?',
    options: [
      'Replace every African national currency with a single coin immediately',
      'Create a single continental market reducing tariffs and boosting intra-African trade',
      'Abolish all national customs agencies within 12 months',
      'Restrict African exports solely to European markets',
    ],
    correctIndex: 1,
    explanation:
      'AfCFTA progressively eliminates tariffs and non-tariff barriers to create a unified African single market for goods and services.',
  },
  {
    id: 'core-gk-05',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Job Aptitude General Knowledge',
    question:
      'In project management and service contracts, what does SLA stand for?',
    options: [
      'Standard Logistics Allocation',
      'Service Level Agreement',
      'Strategic Leadership Audit',
      'System Latency Assessment',
    ],
    correctIndex: 1,
    explanation:
      'A Service Level Agreement (SLA) defines measurable service uptime, response times, and delivery obligations between provider and client.',
  },
  {
    id: 'core-gk-06',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Dragnet General Knowledge',
    question:
      'Which data protection legislation governs the lawful processing of personal data of Nigerian residents?',
    options: [
      'Nigeria Data Protection Act (NDPA)',
      'Companies and Allied Matters Act (CAMA) only',
      'Petroleum Industry Act (PIA)',
      'Weights and Measures Act',
    ],
    correctIndex: 0,
    explanation:
      'The Nigeria Data Protection Act (NDPA 2023), enforced by the NDPC, governs personal data privacy and processing in Nigeria.',
  },
  {
    id: 'core-gk-07',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Job Aptitude General Knowledge',
    question:
      'If a central bank raises its benchmark Monetary Policy Rate (MPR) significantly, what is the immediate intended macroeconomic effect?',
    options: [
      'Make borrowing costlier to curb inflation and excess liquidity',
      'Force commercial banks to give zero-interest loans',
      'Abolish Value Added Tax (VAT)',
      'Guarantee zero exchange rate movement',
    ],
    correctIndex: 0,
    explanation:
      'Raising the policy rate tightens credit conditions, raises borrowing costs, and helps anchor inflation expectations.',
  },
  {
    id: 'core-gk-08',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Job Aptitude General Knowledge',
    question:
      'In corporate ESG reporting, what do the letters ESG represent?',
    options: [
      'Economic Growth, Strategy, and Governance',
      'Environmental, Social, and Governance',
      'Energy, Supply Chain, and Global Markets',
      'Enterprise Security and Governance',
    ],
    correctIndex: 1,
    explanation:
      'ESG stands for Environmental, Social, and Governance — the standard framework investors use to assess sustainability and ethical impact.',
  },
  {
    id: 'core-gk-09',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Dragnet General Knowledge',
    question:
      'Which Lagos deep-sea port began commercial operations to decongest Apapa and Tin Can ports?',
    options: [
      'Onne Deep Sea Port',
      'Lekki Deep Sea Port',
      'Calabar River Port',
      'Warri Inland Terminal',
    ],
    correctIndex: 1,
    explanation:
      'Lekki Deep Sea Port in Lagos State is Nigeria’s first deep-water port, handling large post-Panamax vessels.',
  },
  {
    id: 'core-gk-10',
    sector: 'CORE',
    category: 'General Knowledge',
    sourcePattern: 'Job Aptitude General Knowledge',
    question:
      'Which spreadsheet formula in Microsoft Excel looks up a value in the leftmost column of a table and returns a value in the same row from a specified column?',
    options: ['SUMIFS', 'VLOOKUP', 'COUNTBLANK', 'CONCAT'],
    correctIndex: 1,
    explanation:
      'VLOOKUP (Vertical Lookup) searches the first column of a range and returns a matching value from a chosen column index.',
  },

  // =========================================================================
  // 6. BANKING SECTOR (50 QUESTIONS)
  // =========================================================================
  {
    id: 'bank-01',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Banking Graduate Test',
    question:
      'A commercial bank grants a ₦12,000,000 SME working-capital loan at 18% simple interest per annum for 8 months. How much total interest is due at maturity?',
    options: ['₦1,240,000', '₦1,440,000', '₦1,620,000', '₦2,160,000'],
    correctIndex: 1,
    explanation:
      'Simple Interest = P × R × T = 12,000,000 × 0.18 × (8/12) = 12,000,000 × 0.12 = ₦1,440,000.',
  },
  {
    id: 'bank-02',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Banking Graduate Test',
    question:
      'A bank branch holds total customer deposits of ₦8.5 billion. If the CBN Cash Reserve Ratio (CRR) is 32%, how much cash reserve must be held with the CBN?',
    options: ['₦2.55 billion', '₦2.72 billion', '₦2.88 billion', '₦3.04 billion'],
    correctIndex: 1,
    explanation: '32% of ₦8.5 billion = 0.32 × 8.5 = ₦2.72 billion.',
  },
  {
    id: 'bank-03',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'A treasury desk buys $250,000 at ₦1,480/$ and sells it the same day at ₦1,508/$. Excluding fees, what is the trading profit?',
    options: ['₦5,500,000', '₦6,250,000', '₦7,000,000', '₦7,500,000'],
    correctIndex: 2,
    explanation: 'Spread = 1,508 − 1,480 = ₦28/$. Profit = 250,000 × 28 = ₦7,000,000.',
  },
  {
    id: 'bank-04',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Banking Graduate Test',
    question:
      'Total loan book of a bank is ₦400 billion, of which ₦18 billion is classified as Non-Performing Loans (NPL). What is the NPL ratio?',
    options: ['3.5%', '4.0%', '4.5%', '5.0%'],
    correctIndex: 2,
    explanation: 'NPL Ratio = (18 / 400) × 100 = 4.5% (within CBN’s 5% prudential threshold).',
  },
  {
    id: 'bank-05',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'A fixed deposit of ₦2,000,000 earns 10% per annum compounded annually. What is the value at the end of 2 years?',
    options: ['₦2,200,000', '₦2,400,000', '₦2,420,000', '₦2,440,000'],
    correctIndex: 2,
    explanation: 'Amount = 2,000,000 × (1.10)^2 = 2,000,000 × 1.21 = ₦2,420,000.',
  },
  {
    id: 'bank-06',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Banking Graduate Test',
    question:
      'A POS agent network processed 45,000 transactions in March at an average value of ₦16,000 each, earning a 0.5% merchant fee. How much fee revenue was generated?',
    options: ['₦3,200,000', '₦3,600,000', '₦4,000,000', '₦7,200,000'],
    correctIndex: 1,
    explanation:
      'Total volume = 45,000 × 16,000 = ₦720,000,000. Fee at 0.5% (0.005) = ₦3,600,000.',
  },
  {
    id: 'bank-07',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'Bank X generated Interest Income of ₦90bn and incurred Interest Expense of ₦36bn. What is its Net Interest Income (NII) and Net Interest Ratio of income?',
    options: ['₦54bn (60%)', '₦54bn (40%)', '₦64bn (60%)', '₦52bn (58%)'],
    correctIndex: 0,
    explanation: 'NII = 90 − 36 = ₦54bn. As a share of Interest Income: 54 / 90 = 60%.',
  },
  {
    id: 'bank-08',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Banking Graduate Test',
    question:
      'A bank’s Operating Expense is ₦42bn and Operating Income is ₦75bn. What is the Cost-to-Income Ratio (CIR)?',
    options: ['52%', '54%', '56%', '58%'],
    correctIndex: 2,
    explanation: 'Cost-to-Income Ratio = (42 / 75) × 100 = 56%.',
  },
  {
    id: 'bank-09',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Dragnet Numerical',
    question:
      'If 90-day Nigerian Treasury Bills are issued at a discount rate of 16% per annum (365-day basis), approximate the discount on a ₦10,000,000 face value bill (rounded to nearest ₦1,000).',
    options: ['₦395,000', '₦400,000', '₦380,000', '₦412,000'],
    correctIndex: 0,
    explanation:
      'Discount = 10,000,000 × 0.16 × (90 / 365) = 1,440,000 / 3.65 ≈ ₦394,521 → ₦395,000.',
  },
  {
    id: 'bank-10',
    sector: 'BANKING',
    category: 'Numerical',
    sourcePattern: 'Banking Graduate Test',
    question:
      'A retail branch opened 1,200 new accounts in Q1 and grew new account openings by 15% in Q2, then dropped by 10% in Q3. How many accounts were opened in Q3?',
    options: ['1,242', '1,260', '1,380', '1,218'],
    correctIndex: 0,
    explanation: 'Q2 = 1,200 × 1.15 = 1,380. Q3 = 1,380 × 0.90 = 1,242 accounts.',
  },
  {
    id: 'bank-11',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Tier-1 banks increased digital channel uptime to 99.4% in 2025, yet mobile app complaints rose 12% during salary-week peaks." Statement: Higher uptime completely eliminated customer complaints on mobile banking apps.',
    options: ['True', 'False', 'Cannot Say', 'Partially True'],
    correctIndex: 1,
    explanation:
      'Complaints rose 12% during salary-week peaks, contradicting the claim that complaints were eliminated. False.',
  },
  {
    id: 'bank-12',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Banking Verbal Inference',
    question:
      'Passage: "Under Tier-3 KYC rules, corporate account activation requires CAC incorporation documents, BVN/NIN of directors, and verified physical address confirmation." Statement: A sole director with a valid BVN and CAC certificate can activate a Tier-3 corporate account without address verification.',
    options: ['True', 'False', 'Cannot Say', 'True for Fintechs'],
    correctIndex: 1,
    explanation:
      'All three items—including verified physical address confirmation—are required. False.',
  },
  {
    id: 'bank-13',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Credit committees prioritize cash-flow coverage ratios over collateral valuation when underwriting fast-moving consumer goods distributors." Statement: Collateral has zero importance for credit committees lending to FMCG distributors.',
    options: ['True', 'False', 'Cannot Say', 'Always True'],
    correctIndex: 2,
    explanation:
      'Prioritizing cash-flow coverage over collateral does not mean collateral has zero importance. Cannot Say.',
  },
  {
    id: 'bank-14',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Banking Verbal Inference',
    question:
      'In credit risk memos, what does "COLLATERALIZED" mean?',
    options: [
      'Unsecured and backed only by character reference',
      'Secured by pledged assets to protect the lender against default',
      'Written off as an unrecoverable bad debt',
      'Transferred automatically to another bank',
    ],
    correctIndex: 1,
    explanation:
      'A collateralized loan is backed by specific pledged assets (property, cash, securities) that mitigate default loss.',
  },
  {
    id: 'bank-15',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Instant interbank NIP transfers settle in seconds, whereas cross-border SWIFT wires involving correspondent banks may take 24–72 hours." Statement: Every NIP transfer settles faster than any SWIFT wire involving correspondent banks.',
    options: ['True', 'False', 'Cannot Say', 'Uncertain'],
    correctIndex: 2,
    explanation:
      'Typical ranges ("seconds" vs "may take 24–72 hours") allow exceptions (e.g. failed/queued NIP vs instant pre-funded correspondent rails). Cannot Say.',
  },
  {
    id: 'bank-16',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Banking Verbal Inference',
    question:
      'Choose the most accurate synonym for SOLVENCY in prudential banking:',
    options: ['Liquidity shortage', 'Ability to meet long-term obligations', 'Branch expansion', 'Marketing spend'],
    correctIndex: 1,
    explanation:
      'Solvency measures whether a bank’s assets exceed liabilities so it can honor long-term obligations.',
  },
  {
    id: 'bank-17',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "All Relationship Managers in Commercial Banking exceeded their deposit mobilization targets in Q4; however, only half met their fee-income targets." Statement: Every Commercial Banking Relationship Manager met both deposit and fee-income targets in Q4.',
    options: ['True', 'False', 'Cannot Say', 'Depends on Branch'],
    correctIndex: 1,
    explanation:
      'Only half met fee-income targets, so not every manager met both targets. False.',
  },
  {
    id: 'bank-18',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Banking Verbal Inference',
    question:
      'Which phrase best replaces "ameliorate credit concentration risk" in a board credit policy?',
    options: [
      'Increase single-obligor exposure',
      'Reduce over-reliance on a single borrower or sector',
      'Freeze all retail savings accounts',
      'Eliminate loan documentation',
    ],
    correctIndex: 1,
    explanation:
      'Ameliorating concentration risk means diversifying exposure so no single borrower or sector dominates the loan book.',
  },
  {
    id: 'bank-19',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Automated fraud rules flag sudden high-value transfers initiated from newly linked devices." Statement: Newly linked devices triggering high-value transfers are subject to automated fraud checks.',
    options: ['True', 'False', 'Cannot Say', 'Never True'],
    correctIndex: 0,
    explanation: 'Directly paraphrased from the passage. True.',
  },
  {
    id: 'bank-20',
    sector: 'BANKING',
    category: 'Verbal',
    sourcePattern: 'Banking Verbal Inference',
    question:
      'What is the antonym of "DEFAULT" in loan servicing?',
    options: ['Delinquency', 'Fulfillment / Timely Repayment', 'Foreclosure', 'Impairment'],
    correctIndex: 1,
    explanation:
      'Default is failure to honor debt terms; fulfillment / timely repayment is its opposite.',
  },
  {
    id: 'bank-21',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'What comes next in the bank code sequence: TX12, VZ16, XB20, ZD24, ?',
    options: ['BF28', 'AF28', 'BG28', 'BE26'],
    correctIndex: 0,
    explanation:
      'First letters advance by +2 (T, V, X, Z, B); second letters wrap forward by +2 (X, Z, B, D, F); numbers increase by +4 (12, 16, 20, 24, 28). Thus BF28.',
  },
  {
    id: 'bank-22',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Banking Logical Reasoning',
    question:
      'In a vault access protocol, Officer A enters before Officer B; Officer C enters immediately after Officer B; Officer D enters last (4th). Who enters 2nd?',
    options: ['Officer A', 'Officer B', 'Officer C', 'Officer D'],
    correctIndex: 1,
    explanation: 'Order must be A (1st), B (2nd), C (3rd), D (4th). Thus Officer B enters 2nd.',
  },
  {
    id: 'bank-23',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Logical',
    question:
      'All Tier-1 Merchant Settlements require Dual Authorization. Transaction #904 did not receive Dual Authorization. Which statement is valid?',
    options: [
      'Transaction #904 is not a Tier-1 Merchant Settlement.',
      'Transaction #904 is a Tier-1 Merchant Settlement.',
      'Dual Authorization is optional for Tier-1 merchants.',
      'Transaction #904 failed due to network error.',
    ],
    correctIndex: 0,
    explanation:
      'Contrapositive: If Tier-1 → Dual Auth; since no Dual Auth, it cannot be a Tier-1 Merchant Settlement.',
  },
  {
    id: 'bank-24',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Complete the treasury yield index series: 100, 104, 112, 124, 140, ?',
    options: ['156', '160', '164', '168'],
    correctIndex: 1,
    explanation: 'Differences increase by +4 each step: +4, +8, +12, +16, +20 → 140 + 20 = 160.',
  },
  {
    id: 'bank-25',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Banking Logical Reasoning',
    question:
      'Which item does NOT belong in the payment clearing group: NIBSS NIP, RTGS, SWIFT, NEFT, FIFO?',
    options: ['NIBSS NIP', 'RTGS', 'SWIFT', 'FIFO'],
    correctIndex: 3,
    explanation:
      'NIBSS NIP, RTGS, SWIFT, and NEFT are payment clearing/settlement systems; FIFO (First-In, First-Out) is an inventory/accounting method.',
  },
  {
    id: 'bank-26',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Logical',
    question:
      'Four branches (Abuja, Kano, Port Harcourt, Ibadan) ranked 1st to 4th in deposit growth. Abuja beat Kano; Ibadan beat Port Harcourt; Kano beat Ibadan. Which branch ranked 1st?',
    options: ['Abuja', 'Kano', 'Ibadan', 'Port Harcourt'],
    correctIndex: 0,
    explanation: 'Chain: Abuja > Kano > Ibadan > Port Harcourt. Abuja ranked 1st.',
  },
  {
    id: 'bank-27',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Find the missing value: [5, 12, 60] | [7, 9, 63] | [8, ?, 96]',
    options: ['11', '12', '13', '14'],
    correctIndex: 1,
    explanation: 'First × Second = Third (5×12=60, 7×9=63). So 8 × ? = 96 → ? = 12.',
  },
  {
    id: 'bank-28',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Banking Logical Reasoning',
    question:
      'If a customer’s BVN matches AND OTP is verified, card PIN reset is approved. Today a customer’s BVN matched, yet PIN reset was declined. What must be true?',
    options: [
      'OTP was not verified.',
      'The customer has no debit card.',
      'BVN was invalid.',
      'Branch servers were offline.',
    ],
    correctIndex: 0,
    explanation:
      'Since (BVN match AND OTP verified) guarantees approval, declining when BVN matched proves OTP was not verified.',
  },
  {
    id: 'bank-29',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'What is the next term: 2, 6, 12, 20, 30, ?',
    options: ['38', '40', '42', '44'],
    correctIndex: 2,
    explanation: 'Differences are +4, +6, +8, +10, +12 → 30 + 12 = 42 (or n(n+1): 6×7=42).',
  },
  {
    id: 'bank-30',
    sector: 'BANKING',
    category: 'Abstract / Logical',
    sourcePattern: 'Banking Logical Reasoning',
    question:
      'Three tellers process checks in strict rotation: Ada, Bayo, Chuka, Ada, Bayo, Chuka... Who processes the 25th check?',
    options: ['Ada', 'Bayo', 'Chuka', 'Cannot determine'],
    correctIndex: 0,
    explanation: 'Cycle length is 3. 25 mod 3 = 1, which corresponds to the 1st teller: Ada.',
  },
  {
    id: 'bank-31',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'A high-net-worth customer rushes into the branch demanding an instant ₦25 million cash withdrawal without presenting a valid physical/digital ID, threatening to close their account. What is the BEST action?',
    options: [
      'Approve the payout immediately to keep the high-value customer happy.',
      'Calmly explain CBN KYC security rules protect their funds, verify identity via approved secondary/biometric protocols or arrange secure verification with the Branch Operations Manager.',
      'Tell the customer loudly that rules apply to everyone and walk away.',
      'Ask another customer to vouch for them.',
    ],
    correctIndex: 1,
    explanation:
      'High-value banking balances strict KYC/AML compliance with respectful, solution-oriented escalation.',
  },
  {
    id: 'bank-32',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'At end-of-day till balancing, your cash drawer is short by ₦15,000. What must you do?',
    options: [
      'Put ₦15,000 of your own cash in quietly without reporting it.',
      'Carry the discrepancy forward to tomorrow’s ledger.',
      'Report the exact shortage immediately to the Head Teller / Branch Operations Manager and recount bundled notes & transaction receipts per policy.',
      'Adjust a dormant customer’s savings balance by ₦15,000.',
    ],
    correctIndex: 2,
    explanation:
      'Immediate transparent reporting and reconciliation per bank operational control is mandatory; hiding or adjusting customer accounts is a dismissible offense.',
  },
  {
    id: 'bank-33',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'You notice a corporate client making frequent structured cash deposits just below the statutory reporting threshold across multiple branches. What should you do?',
    options: [
      'Ignore it because the deposits are below the threshold.',
      'Confront the customer at the counter and accuse them of money laundering.',
      'File an internal Suspicious Transaction Report (STR) / alert the Compliance Officer confidentially without tipping off the customer.',
      'Advise the customer how to spread deposits even more evenly.',
    ],
    correctIndex: 2,
    explanation:
      'Structuring ("smurfing") is a classic AML red flag. Staff must escalate confidentially to Compliance and NEVER tip off the customer.',
  },
  {
    id: 'bank-34',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'A colleague leaves their Finacle/core-banking workstation unlocked while going to lunch while a queue of customers watches. What is the right action?',
    options: [
      'Leave it open so they do not have to log in again.',
      'Lock their screen immediately (Win+L) and politely remind them privately about clean-desk/terminal security.',
      'Use their terminal to process your own pending approvals.',
      'Post a photo of their unlocked screen on social media.',
    ],
    correctIndex: 1,
    explanation:
      'Locking an unattended banking terminal immediately prevents unauthorized transactions and data breaches.',
  },
  {
    id: 'bank-35',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'An elderly retiree is confused by the mobile banking app and asks you to help set up a transfer. What is the safest way to assist?',
    options: [
      'Take their phone, ask for their PIN, and do everything for them.',
      'Guide them step-by-step on their own screen while they enter their private PIN out of your view, and educate them on never sharing OTPs.',
      'Write down their PIN on paper so they remember it.',
      'Tell them mobile banking is not for retirees.',
    ],
    correctIndex: 1,
    explanation:
      'Empowering the customer while keeping their PIN/OTP confidential protects both customer funds and audit compliance.',
  },
  {
    id: 'bank-36',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'A prospect promises to bring a ₦500 million fixed deposit if your branch waives mandatory credit/KYC documentation for their sister company. How do you respond?',
    options: [
      'Waive the KYC temporarily to hit your quarterly deposit target.',
      'Decline the documentation waiver politely, explain regulatory requirements, and offer expedited processing once valid KYC documents are provided.',
      'Use another customer’s CAC documents as a placeholder.',
      'Ask your colleague to sign off under their name.',
    ],
    correctIndex: 1,
    explanation:
      'Revenue targets never override CBN KYC/AML regulatory compliance.',
  },
  {
    id: 'bank-37',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'During peak Monday morning hours, the bank’s ATM dispenses cash slowly and two customers begin arguing in the banking hall. What do you do?',
    options: [
      'Watch from behind the glass until security arrives.',
      'Step in calmly, acknowledge wait times, guide one customer to an available digital/counter channel, and coordinate with ATM support/security.',
      'Close the banking hall doors immediately.',
      'Tell both customers to take their argument outside.',
    ],
    correctIndex: 1,
    explanation:
      'Proactive floor management and alternative-channel routing restores calm and preserves customer service.',
  },
  {
    id: 'bank-38',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'You are reviewing a loan file where the applicant’s audited revenue grew 40%, yet bank statements show declining monthly inflows. What is the best credit analyst action?',
    options: [
      'Approve the loan solely on the audited financials.',
      'Flag the divergence between audited revenue and actual bank inflows, request reconciliation/invoices, and adjust risk assessment accordingly.',
      'Delete the bank statements from the file.',
      'Approve half the loan without documenting the discrepancy.',
    ],
    correctIndex: 1,
    explanation:
      'Cash-flow vs accrual divergence is a critical credit underwriting check requiring reconciliation before approval.',
  },
  {
    id: 'bank-39',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'A friend asks you to look up their ex-partner’s account balance in the bank system as a favor. How do you respond?',
    options: [
      'Check quickly and tell them verbally without printing.',
      'Refuse firmly, citing strict banking confidentiality and data protection laws.',
      'Look it up and say "no comment" if it is high.',
      'Ask a teller in another branch to check instead.',
    ],
    correctIndex: 1,
    explanation:
      'Unauthorized account lookups are severe privacy and compliance violations logged by core banking audit trails.',
  },
  {
    id: 'bank-40',
    sector: 'BANKING',
    category: 'Situational Judgment',
    sourcePattern: 'Banking SJT',
    question:
      'Your team is migrating corporate clients to a new treasury portal, and several CFOs complain the layout is unfamiliar. What helps adoption MOST?',
    options: [
      'Tell them the old portal is gone and they must figure it out.',
      'Run short 15-minute guided walkthroughs with a concise one-page cheat sheet and dedicated support contact during week 1.',
      'Send a 90-page technical manual without commentary.',
      'Keep processing their instructions manually forever.',
    ],
    correctIndex: 1,
    explanation:
      'Targeted onboarding walkthroughs + concise job aids rapidly eliminate migration friction.',
  },
  {
    id: 'bank-41',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question:
      'Which Nigerian institution insures eligible bank deposits up to statutory limits to protect depositors if a bank fails?',
    options: ['CBN', 'NDIC', 'PENCOM', 'NAICOM'],
    correctIndex: 1,
    explanation:
      'The Nigeria Deposit Insurance Corporation (NDIC) provides deposit insurance and distressed-bank resolution.',
  },
  {
    id: 'bank-42',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question: 'What does BVN stand for in the Nigerian banking system?',
    options: [
      'Banking Valuation Number',
      'Bank Verification Number',
      'Biometric Vault Network',
      'Branch Validation Node',
    ],
    correctIndex: 1,
    explanation:
      'Bank Verification Number (BVN) is an 11-digit biometric identity number introduced by CBN & NIBSS.',
  },
  {
    id: 'bank-43',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question:
      'What does AML/CFT stand for in banking compliance?',
    options: [
      'Asset Management Ledger / Corporate Finance Tracking',
      'Anti-Money Laundering / Combating the Financing of Terrorism',
      'Automated Merchant Lending / Credit Facility Transfer',
      'Account Maintenance Levy / Central Funds Transfer',
    ],
    correctIndex: 1,
    explanation:
      'AML/CFT stands for Anti-Money Laundering and Combating the Financing of Terrorism.',
  },
  {
    id: 'bank-44',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question:
      'In Nigeria, which body operates the NIBSS Instant Payments (NIP) interbank transfer rails?',
    options: [
      'Nigerian Exchange Group (NGX)',
      'Nigeria Inter-Bank Settlement System (NIBSS)',
      'Debt Management Office (DMO)',
      'Federal Inland Revenue Service (FIRS)',
    ],
    correctIndex: 1,
    explanation:
      'NIBSS operates NIP, NEFT, BVN infrastructure, and central payment switching across Nigerian banks and fintechs.',
  },
  {
    id: 'bank-45',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question:
      'What is a "Letter of Credit (LC)" primarily used for in commercial banking?',
    options: [
      'Personal salary advances for junior staff',
      'Facilitating and guaranteeing payment in international/cross-border trade transactions',
      'Opening a student savings account',
      'Paying monthly electricity utility bills',
    ],
    correctIndex: 1,
    explanation:
      'A Letter of Credit is a bank undertaking guaranteeing payment to an exporter once compliant shipping documents are presented.',
  },
  {
    id: 'bank-46',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question:
      'Which ratio measures a bank’s regulatory capital relative to its risk-weighted assets?',
    options: [
      'Capital Adequacy Ratio (CAR)',
      'Price-to-Earnings Ratio (P/E)',
      'Inventory Turnover Ratio',
      'Dividend Payout Ratio',
    ],
    correctIndex: 0,
    explanation:
      'Capital Adequacy Ratio (CAR) assesses a bank’s capital buffer against credit, market, and operational risks.',
  },
  {
    id: 'bank-47',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question:
      'What is the standard length of a Nigerian NUBAN bank account number?',
    options: ['8 digits', '10 digits', '11 digits', '12 digits'],
    correctIndex: 1,
    explanation:
      'Nigeria Uniform Bank Account Number (NUBAN) is strictly a 10-digit standardized account format.',
  },
  {
    id: 'bank-48',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question:
      'In banking asset-liability management, customer deposits are recorded on the bank’s balance sheet as:',
    options: ['Assets', 'Liabilities', 'Fixed Equipment', 'Operating Expenses'],
    correctIndex: 1,
    explanation:
      'Customer deposits are owed back to depositors on demand or maturity, making them liabilities for the bank (while loans granted are assets).',
  },
  {
    id: 'bank-49',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question:
      'Which Nigerian agency manages sovereign public debt issuance such as FGN Bonds and Savings Bonds?',
    options: ['DMO (Debt Management Office)', 'NIPC', 'NEXIM', 'NERC'],
    correctIndex: 0,
    explanation:
      'The Debt Management Office (DMO) coordinates Nigeria’s domestic and external sovereign debt issuance.',
  },
  {
    id: 'bank-50',
    sector: 'BANKING',
    category: 'General Knowledge',
    sourcePattern: 'Banking Industry Knowledge',
    question:
      'What does "CASA" stand for in retail and commercial banking deposit strategy?',
    options: [
      'Credit And Settlement Authority',
      'Current Account and Savings Account',
      'Capital Allocation & Stress Audit',
      'Clearing And Swift Access',
    ],
    correctIndex: 1,
    explanation:
      'CASA (Current Account & Savings Account) deposits are low-cost core funding highly prized by commercial banks.',
  },

  // =========================================================================
  // 7. OIL & GAS SECTOR (50 QUESTIONS)
  // =========================================================================
  {
    id: 'oil-01',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'Dragnet Oil & Gas Numerical',
    question:
      'An offshore FPSO produces 85,000 barrels of crude oil per day (bpd). If scheduled maintenance reduces output by 12% for a 10-day period, how many barrels are produced during those 10 days?',
    options: ['728,000 barrels', '748,000 barrels', '765,000 barrels', '782,000 barrels'],
    correctIndex: 1,
    explanation:
      'Reduced daily output = 85,000 × 0.88 = 74,800 bpd. Over 10 days = 74,800 × 10 = 748,000 barrels.',
  },
  {
    id: 'oil-02',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'SHL Oil & Gas Data',
    question:
      'A refinery processes 120,000 barrels/day of crude oil, yielding 42% PMS (petrol), 28% AGO (diesel), and 15% Jet-A1. How many barrels of AGO are produced per day?',
    options: ['31,200 barrels', '33,600 barrels', '36,000 barrels', '50,400 barrels'],
    correctIndex: 1,
    explanation: 'AGO output = 28% of 120,000 = 0.28 × 120,000 = 33,600 barrels/day.',
  },
  {
    id: 'oil-03',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'Dragnet Oil & Gas Numerical',
    question:
      'Brent crude sells at $78/barrel and production cost (lifting + transport) is $24/barrel. For a 400,000-barrel cargo, what is the gross operating margin before royalties/taxes?',
    options: ['$19.6 million', '$20.4 million', '$21.6 million', '$22.8 million'],
    correctIndex: 2,
    explanation:
      'Margin per barrel = 78 − 24 = $54. Total = 400,000 × 54 = $21,600,000 ($21.6 million).',
  },
  {
    id: 'oil-04',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'Dragnet Oil & Gas Numerical',
    question:
      'A gas processing plant compresses 450 million standard cubic feet per day (MMscfd). If pipeline losses are 4%, how much net gas reaches the power plant daily?',
    options: ['428 MMscfd', '432 MMscfd', '436 MMscfd', '441 MMscfd'],
    correctIndex: 1,
    explanation: 'Net gas = 450 × (1 − 0.04) = 450 × 0.96 = 432 MMscfd.',
  },
  {
    id: 'oil-05',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'SHL Oil & Gas Data',
    question:
      'Under a Joint Venture (JV), Partner A holds 55% equity and Partner B holds 45%. On a quarterly cash call of $60 million, how much more does Partner A contribute than Partner B?',
    options: ['$4.5 million', '$5.0 million', '$6.0 million', '$7.5 million'],
    correctIndex: 2,
    explanation:
      'Difference in share = 55% − 45% = 10%. 10% of $60 million = $6.0 million.',
  },
  {
    id: 'oil-06',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'Dragnet Oil & Gas Numerical',
    question:
      'If 1 barrel of crude oil equals 159 liters, how many liters are contained in a 5,000-barrel storage tank filled to 80% capacity?',
    options: ['612,000 liters', '636,000 liters', '660,000 liters', '795,000 liters'],
    correctIndex: 1,
    explanation:
      'Oil volume in barrels = 5,000 × 0.80 = 4,000 barrels. In liters = 4,000 × 159 = 636,000 liters.',
  },
  {
    id: 'oil-07',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'Dragnet Oil & Gas Numerical',
    question:
      'An LNG vessel loads 145,000 cubic meters of LNG in 14.5 hours. What is the average loading rate in cubic meters per minute (rounded to nearest whole number)?',
    options: ['156 m³/min', '167 m³/min', '175 m³/min', '184 m³/min'],
    correctIndex: 1,
    explanation:
      '14.5 hours = 14.5 × 60 = 870 minutes. Rate = 145,000 / 870 ≈ 166.67 → 167 m³/min.',
  },
  {
    id: 'oil-08',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'SHL Oil & Gas Data',
    question:
      'Drilling rig daily spread cost is $180,000. Engineering optimization cuts a well’s drilling duration from 35 days to 28 days. How much cost is saved?',
    options: ['$1,080,000', '$1,180,000', '$1,260,000', '$1,440,000'],
    correctIndex: 2,
    explanation:
      'Days saved = 35 − 28 = 7 days. Cost saved = 7 × $180,000 = $1,260,000.',
  },
  {
    id: 'oil-09',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'Dragnet Oil & Gas Numerical',
    question:
      'A tank farm holds 24,000 metric tonnes of PMS. If 15 tankers each load 40 metric tonnes per day for 12 days, how many tonnes remain?',
    options: ['15,600 tonnes', '16,800 tonnes', '17,200 tonnes', '18,000 tonnes'],
    correctIndex: 1,
    explanation:
      'Dispatched = 15 × 40 × 12 = 7,200 tonnes. Remaining = 24,000 − 7,200 = 16,800 tonnes.',
  },
  {
    id: 'oil-10',
    sector: 'OIL_GAS',
    category: 'Numerical',
    sourcePattern: 'Dragnet Oil & Gas Numerical',
    question:
      'A flowstation recorded 250,000 man-hours in Q1 with 2 Lost Time Injuries (LTIs). What is the Lost Time Injury Frequency (LTIF) per 1,000,000 man-hours?',
    options: ['4.0', '6.0', '8.0', '10.0'],
    correctIndex: 2,
    explanation:
      'LTIF = (LTIs × 1,000,000) / Man-hours = (2 × 1,000,000) / 250,000 = 8.0.',
  },
  {
    id: 'oil-11',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Under the Stop Work Authority (SWA) policy, any contractor or employee on an oilfield site may halt an operation if an unmitigated hazard is observed, without fear of reprisal." Statement: Only site HSE managers are authorized to invoke Stop Work Authority.',
    options: ['True', 'False', 'Cannot Say', 'True Offshore Only'],
    correctIndex: 1,
    explanation:
      'The passage states ANY contractor or employee may halt an operation under SWA. False.',
  },
  {
    id: 'oil-12',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'SHL Oil & Gas Verbal',
    question:
      'Passage: "Deepwater offshore fields require higher upfront capital expenditure than onshore marginal fields, though peak well flow rates can be significantly higher." Statement: Every deepwater field generates higher net profit than onshore marginal fields.',
    options: ['True', 'False', 'Cannot Say', 'Always True'],
    correctIndex: 2,
    explanation:
      'Higher peak flow rates and higher capex do not automatically guarantee higher net profit for every field. Cannot Say.',
  },
  {
    id: 'oil-13',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Gas flaring reduction initiatives capture associated gas for power generation and LPG bottling while lowering carbon intensity." Statement: Capturing associated gas helps reduce gas flaring.',
    options: ['True', 'False', 'Cannot Say', 'Contradicted'],
    correctIndex: 0,
    explanation: 'Directly supported by the passage. True.',
  },
  {
    id: 'oil-14',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'Oil & Gas Verbal',
    question:
      'In petroleum engineering, what does "UPSTREAM" refer to?',
    options: [
      'Retail petrol station fuel sales',
      'Exploration, drilling, and extraction of crude oil and natural gas',
      'Cooking gas cylinder home delivery',
      'Petrochemical plastic packaging manufacturing',
    ],
    correctIndex: 1,
    explanation:
      'Upstream covers exploration and production (E&P); midstream covers transport/storage; downstream covers refining and marketing.',
  },
  {
    id: 'oil-15',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Permit-to-Work (PTW) certificates for hot work near hydrocarbon lines expire at shift end and require fresh gas testing before renewal." Statement: A hot-work PTW issued during the morning shift remains valid automatically throughout the night shift.',
    options: ['True', 'False', 'Cannot Say', 'Valid with Guard'],
    correctIndex: 1,
    explanation:
      'The passage states it expires at shift end and requires fresh gas testing before renewal. False.',
  },
  {
    id: 'oil-16',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'Oil & Gas Verbal',
    question:
      'Choose the closest meaning to "CONTINGENCY" in emergency spill response planning:',
    options: ['Permanent shutdown', 'Backup readiness plan for unexpected events', 'Routine invoicing', 'Routine shift change'],
    correctIndex: 1,
    explanation:
      'A contingency plan prepares predefined actions and equipment for emergency scenarios such as spills or blowouts.',
  },
  {
    id: 'oil-17',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Nigerian Content guidelines mandate prioritizing qualified indigenous engineering vendors where technical capacity and pricing standards are met." Statement: Foreign vendors are banned from all Nigerian oil & gas contracts.',
    options: ['True', 'False', 'Cannot Say', 'Only Offshore'],
    correctIndex: 2,
    explanation:
      'Prioritizing qualified indigenous vendors does not state that foreign vendors are banned completely. Cannot Say.',
  },
  {
    id: 'oil-18',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'SHL Oil & Gas Verbal',
    question:
      'Which statement best summarizes the purpose of a HAZOP (Hazard and Operability) study?',
    options: [
      'Systematic team review to identify process hazards and operability deviations in plant design',
      'Annual salary benchmarking for offshore divers',
      'Selecting retail branding colors for fuel pumps',
      'Auditing canteen food suppliers',
    ],
    correctIndex: 0,
    explanation:
      'HAZOP is a structured engineering technique to identify potential hazards and operability issues in industrial process systems.',
  },
  {
    id: 'oil-19',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'Dragnet Verbal',
    question:
      'Passage: "Pipeline pigging cleans wax deposits and inspects wall thickness without halting product flow." Statement: Routine pigging requires shutting down pipeline flow completely.',
    options: ['True', 'False', 'Cannot Say', 'True in Winter'],
    correctIndex: 1,
    explanation:
      'The passage explicitly says pigging inspects and cleans "without halting product flow." False.',
  },
  {
    id: 'oil-20',
    sector: 'OIL_GAS',
    category: 'Verbal',
    sourcePattern: 'Oil & Gas Verbal',
    question:
      'Select the opposite of "VOLATILE" as applied to light hydrocarbon vapors:',
    options: ['Evaporative', 'Stable / Non-evaporative', 'Combustible', 'Pressurized'],
    correctIndex: 1,
    explanation:
      'Volatile substances vaporize rapidly; the opposite is stable / non-evaporative.',
  },
  {
    id: 'oil-21',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question:
      'In a pipeline valve sequence, Valve 1 opens only if Pressure > 40 bar; Valve 2 opens only if Valve 1 is open; Flare Vent opens if Valve 2 stays closed while Pressure > 40 bar. Today Pressure = 45 bar and Valve 2 is closed. What opens?',
    options: ['Valve 2 only', 'Flare Vent', 'Neither Valve 1 nor Flare Vent', 'Both Valve 2 and Flare Vent'],
    correctIndex: 1,
    explanation:
      'Pressure > 40 bar and Valve 2 is closed directly triggers the condition for Flare Vent to open.',
  },
  {
    id: 'oil-22',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Complete the refinery batch code series: P10, R15, T20, V25, ?',
    options: ['W30', 'X30', 'X35', 'Y30'],
    correctIndex: 1,
    explanation: 'Letters jump +2 (P, R, T, V, X); numbers jump +5 (10, 15, 20, 25, 30) → X30.',
  },
  {
    id: 'oil-23',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Oil & Gas Logic',
    question:
      'Five offshore crew helicopters depart at 06:00, 07:00, 08:00, 09:00, and 10:00 for Rigs A–E. Rig C flies after Rig A and before Rig E. Rig B flies at 06:00. Rig D flies at 10:00. When does Rig C fly?',
    options: ['07:00', '08:00', '09:00', '10:00'],
    correctIndex: 1,
    explanation:
      '06:00 = B, 10:00 = D. Remaining slots 07:00, 08:00, 09:00 must hold A < C < E in order → A=07:00, C=08:00, E=09:00.',
  },
  {
    id: 'oil-24',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Find the odd term out: FPSO, BOP, LOTO, HAZOP, NIBSS.',
    options: ['FPSO', 'BOP', 'HAZOP', 'NIBSS'],
    correctIndex: 3,
    explanation:
      'FPSO, BOP, LOTO, and HAZOP are oil & gas operations/safety terms; NIBSS is a banking payment network.',
  },
  {
    id: 'oil-25',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Find the missing pressure reading: 12, 18, 27, 40.5, ?',
    options: ['54.0', '58.5', '60.75', '62.25'],
    correctIndex: 2,
    explanation: 'Each term is multiplied by 1.5: 40.5 × 1.5 = 60.75.',
  },
  {
    id: 'oil-26',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Oil & Gas Logic',
    question:
      'All Confined Space Entries require a Gas Test Certificate. Crew Beta did not obtain a Gas Test Certificate today. Which conclusion is guaranteed?',
    options: [
      'Crew Beta did not perform a Confined Space Entry today.',
      'Crew Beta performed welding outdoors.',
      'Gas detectors were broken.',
      'Crew Beta will be promoted.',
    ],
    correctIndex: 0,
    explanation:
      'Contrapositive: Confined Space Entry → Gas Test Certificate; no certificate implies no Confined Space Entry.',
  },
  {
    id: 'oil-27',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question:
      'Process flow matrix: [Crude] → (Desalter) → (Atmospheric Column) → ?. Which unit immediately follows the Atmospheric Column for heavy residue upgrading?',
    options: [
      'Vacuum Distillation Unit (VDU)',
      'Retail Fuel Dispenser',
      'Seismic Survey Vessel',
      'Wellhead Christmas Tree',
    ],
    correctIndex: 0,
    explanation:
      'In refinery process logic, atmospheric bottoms feed the Vacuum Distillation Unit (VDU).',
  },
  {
    id: 'oil-28',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Identify the next number in the sensor log: 4, 5, 9, 18, 34, ?',
    options: ['50', '55', '59', '63'],
    correctIndex: 2,
    explanation: 'Differences are squares: +1(1²), +4(2²), +9(3²), +16(4²), +25(5²) → 34 + 25 = 59.',
  },
  {
    id: 'oil-29',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Oil & Gas Logic',
    question:
      'If Compressor A trips AND Standby Compressor B fails to auto-start, Plant Load drops by 50%. Plant Load remained at 100%. What MUST be true?',
    options: [
      'Either Compressor A did not trip, or Standby Compressor B auto-started.',
      'Both compressors tripped.',
      'The power turbine caught fire.',
      'Gas supply stopped completely.',
    ],
    correctIndex: 0,
    explanation:
      'Negation of (P AND Q) is (not P OR not Q): either A did not trip or B did not fail to auto-start.',
  },
  {
    id: 'oil-30',
    sector: 'OIL_GAS',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Complete the matrix row: [3, 6, 18] | [4, 7, 28] | [9, ?, 54]',
    options: ['5', '6', '7', '8'],
    correctIndex: 1,
    explanation: 'Column 1 × Column 2 = Column 3. 9 × 6 = 54.',
  },
  {
    id: 'oil-31',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas HSE SJT',
    question:
      'During a tight turnaround schedule, a senior contractor asks you to skip Lockout/Tagout (LOTO) verification on a pump motor "just for 5 minutes" to save time. What do you do?',
    options: [
      'Agree quickly since it is only 5 minutes.',
      'Invoke Stop Work Authority immediately, refuse to bypass LOTO, and insist on full energy isolation before anyone touches the pump.',
      'Let the contractor proceed while you walk away so you are not liable.',
      'Wait until the afternoon shift to report it.',
    ],
    correctIndex: 1,
    explanation:
      'LOTO is a Life-Saving Rule in oil & gas. Schedule pressure never justifies bypassing energy isolation.',
  },
  {
    id: 'oil-32',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas HSE SJT',
    question:
      'You smell a faint trace of H₂S (hydrogen sulfide) near a separator skid, though the fixed area alarm has not sounded yet. What is your immediate response?',
    options: [
      'Walk closer to find the exact leak by smell.',
      'Alert nearby personnel, move upwind to a designated muster point, and notify the Control Room / HSE immediately.',
      'Finish your paperwork first before checking.',
      'Ignore it because only alarms matter.',
    ],
    correctIndex: 1,
    explanation:
      'H₂S rapidly deadens the sense of smell at higher concentrations and can be fatal. Evacuate upwind and alert Control Room/HSE immediately.',
  },
  {
    id: 'oil-33',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas SJT',
    question:
      'A local community liaison officer warns of rising youth tension over delayed CSR scholarship disbursements near your flowstation. What is the BEST course of action?',
    options: [
      'Dismiss the concern as outside technical operations.',
      'Escalate promptly to Community Relations & Asset Leadership with accurate facts so transparent dialogue and disbursement updates occur before disruption.',
      'Promise unapproved cash handouts personally.',
      'Tell security to block all community phone calls.',
    ],
    correctIndex: 1,
    explanation:
      'Proactive stakeholder communication prevents operational shutdowns and builds host-community trust.',
  },
  {
    id: 'oil-34',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas HSE SJT',
    question:
      'While driving a company pickup in the field, you notice your colleague in the passenger seat has unbuckled their seat belt. What should you do?',
    options: [
      'Keep driving since you are below 40 km/h.',
      'Pull over safely or pause before moving and ask them to fasten their seat belt per Journey Management rules.',
      'Say nothing to avoid sounding bossy.',
      'Only remind them if HSE is at the gate.',
    ],
    correctIndex: 1,
    explanation:
      'Road transport is one of the highest fatality risks in oil & gas; seat-belt enforcement is mandatory before moving.',
  },
  {
    id: 'oil-35',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas SJT',
    question:
      'You notice a minor oil sheen near a drain sump during routine morning rounds. It has not reached the perimeter fence. What should you do?',
    options: [
      'Wash it down with water and detergent so nobody sees it.',
      'Contain the source/sump if safe, log an environmental near-miss/spill alert, and notify Operations & HSE for proper cleanup.',
      'Wait to see if afternoon heat evaporates it.',
      'Blame yesterday’s night shift without reporting.',
    ],
    correctIndex: 1,
    explanation:
      'Early containment and transparent environmental reporting prevent major spills and regulatory sanctions.',
  },
  {
    id: 'oil-36',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas SJT',
    question:
      'Two engineering teams disagree on whether a corroded valve can wait 3 weeks or needs immediate replacement. Production targets are tight. How do you advise?',
    options: [
      'Always defer maintenance until production quota is met.',
      'Convene a quick risk-based inspection (RBI) review with wall-thickness data and Integrity Lead so asset integrity governs the decision.',
      'Flip a coin to decide.',
      'Let the vendor decide without engineering review.',
    ],
    correctIndex: 1,
    explanation:
      'Data-driven Risk-Based Inspection (RBI) ensures process safety overrides short-term production pressure.',
  },
  {
    id: 'oil-37',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas HSE SJT',
    question:
      'A scaffold crew starts erecting a 6-meter platform without wearing full-body harnesses. What should you do?',
    options: [
      'Assume they are experienced professionals and walk past.',
      'Stop the work politely, verify fall-protection gear and valid scaffold inspection tags, and involve the site supervisor.',
      'Wait until they finish building before mentioning PPE.',
      'Take a photo and leave the site.',
    ],
    correctIndex: 1,
    explanation:
      'Working at Height without fall protection is a critical Life-Saving Rule violation requiring immediate intervention.',
  },
  {
    id: 'oil-38',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas SJT',
    question:
      'A subcontractor submits an invoice containing inflated offshore allowance days that do not match the POB (Personnel On Board) manifest. What is your response?',
    options: [
      'Approve it to maintain vendor goodwill.',
      'Hold payment, cross-check against verified POB logs, and request a corrected invoice with audit documentation.',
      'Split the difference with the vendor.',
      'Pay now and adjust next year.',
    ],
    correctIndex: 1,
    explanation:
      'Cost control and audit compliance require matching contractor invoices strictly to verified POB manifests.',
  },
  {
    id: 'oil-39',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas SJT',
    question:
      'As a fresh graduate engineer on an asset team, you are given a complex P&ID (Piping & Instrumentation Diagram) task with unfamiliar symbols. What is the best action?',
    options: [
      'Guess the symbols so you look smart.',
      'Check the project legend/standards sheet, mark specific unclear tags, and ask your mentor for a targeted 10-minute review.',
      'Wait a week and say the task was impossible.',
      'Copy an unrelated unit’s diagram.',
    ],
    correctIndex: 1,
    explanation:
      'Using engineering standards first and asking targeted, prepared questions shows competence and safety discipline.',
  },
  {
    id: 'oil-40',
    sector: 'OIL_GAS',
    category: 'Situational Judgment',
    sourcePattern: 'Oil & Gas HSE SJT',
    question:
      'During helicopter pre-boarding offshore, your bag weighs 3 kg above the cabin allowance and contains an undeclared lithium power bank in checked luggage. What should you do?',
    options: [
      'Hide the power bank deeper inside your checked bag.',
      'Declare the lithium power bank, remove excess weight, and follow aviation dangerous-goods rules strictly.',
      'Argue with the helideck officer.',
      'Leave the bag unattended on the tarmac.',
    ],
    correctIndex: 1,
    explanation:
      'Offshore aviation safety strictly prohibits undeclared lithium batteries in checked baggage due to fire risk.',
  },
  {
    id: 'oil-41',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question:
      'Which landmark 2021 Nigerian legislation overhauled petroleum governance, fiscal terms, host community trusts, and commercialized NNPC into NNPC Limited?',
    options: [
      'Electric Power Sector Reform Act',
      'Petroleum Industry Act (PIA)',
      'Companies Income Tax Act',
      'Nigerian Maritime Cabotage Act',
    ],
    correctIndex: 1,
    explanation:
      'The Petroleum Industry Act (PIA 2021) created NUPRC, NMDPRA, Host Community Development Trusts, and converted NNPC into NNPC Limited.',
  },
  {
    id: 'oil-42',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question:
      'Under the PIA, which regulator oversees UPSTREAM petroleum operations in Nigeria?',
    options: ['NMDPRA', 'NUPRC', 'NERC', 'SON'],
    correctIndex: 1,
    explanation:
      'NUPRC (Nigerian Upstream Petroleum Regulatory Commission) regulates upstream; NMDPRA regulates midstream and downstream.',
  },
  {
    id: 'oil-43',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question: 'What does FPSO stand for in offshore oil & gas production?',
    options: [
      'Fuel Pipeline Safety Organization',
      'Floating Production Storage and Offloading',
      'Federal Petroleum Standards Office',
      'Fixed Platform Subsea Operations',
    ],
    correctIndex: 1,
    explanation:
      'An FPSO (Floating Production Storage and Offloading vessel) processes, stores, and offloads offshore hydrocarbons to shuttle tankers.',
  },
  {
    id: 'oil-44',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question:
      'Nigeria’s primary sweet, low-sulfur benchmark crude grade widely prized by global refineries is:',
    options: ['Bonny Light', 'Brent Heavy Sour', 'Urals Heavy', 'Athabasca Bitumen'],
    correctIndex: 0,
    explanation:
      'Bonny Light is Nigeria’s flagship light, sweet crude oil with low sulfur content and high gasoline/diesel yield.',
  },
  {
    id: 'oil-45',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question:
      'Where is the Nigeria LNG (NLNG) liquefaction plant located?',
    options: ['Bonny Island, Rivers State', 'Sokoto', 'Ajaokuta', 'Kano'],
    correctIndex: 0,
    explanation:
      'NLNG’s multi-train gas liquefaction complex operates on Bonny Island, Rivers State.',
  },
  {
    id: 'oil-46',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question:
      'What does the HSE acronym stand for in oil, gas, and industrial operations?',
    options: [
      'Hydrocarbon Supply & Engineering',
      'Health, Safety, and Environment',
      'Heavy Systems & Equipment',
      'High-Speed Exploration',
    ],
    correctIndex: 1,
    explanation: 'HSE stands for Health, Safety, and Environment.',
  },
  {
    id: 'oil-47',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question:
      'Which Nigerian government agency monitors compliance with local content requirements in the oil and gas industry?',
    options: ['NCDMB', 'NAFDAC', 'JAMB', 'NCC'],
    correctIndex: 0,
    explanation:
      'The Nigerian Content Development and Monitoring Board (NCDMB), headquartered in Yenagoa, enforces the NOGICD Act.',
  },
  {
    id: 'oil-48',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question:
      'What is the function of a Blowout Preventer (BOP) during oil and gas drilling?',
    options: [
      'Measure tanker fuel sales at depots',
      'Seal, control, and monitor oil/gas wells to prevent uncontrolled kicks or blowouts',
      'Generate electricity for staff quarters',
      'Filter drinking water offshore',
    ],
    correctIndex: 1,
    explanation:
      'A BOP is a high-pressure safety valve stack mounted at the wellhead to prevent catastrophic well blowouts.',
  },
  {
    id: 'oil-49',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question:
      'What does "API Gravity" measure for crude oil?',
    options: [
      'Software interface latency',
      'How heavy or light a petroleum liquid is compared to water',
      'Pipeline wall thickness in millimeters',
      'Total sulfur tonnage per ship',
    ],
    correctIndex: 1,
    explanation:
      'API Gravity measures crude density relative to water; higher API (>31.1°) indicates lighter, higher-value crude.',
  },
  {
    id: 'oil-50',
    sector: 'OIL_GAS',
    category: 'General Knowledge',
    sourcePattern: 'Oil & Gas Industry Knowledge',
    question:
      'In energy transition reporting, Scope 1 emissions for an oil & gas operator refer to:',
    options: [
      'Direct emissions from owned or controlled sources (flares, turbines, rigs)',
      'Emissions only from end-user cars burning petrol',
      'Employee home electricity bills',
      'Vendor office paper usage',
    ],
    correctIndex: 0,
    explanation:
      'Scope 1 covers direct greenhouse gas emissions from operations owned or controlled by the company.',
  },

  // =========================================================================
  // 8. CIVIL SERVICE / PARAMILITARY SECTOR (50 QUESTIONS)
  // =========================================================================
  {
    id: 'civ-01',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'Civil Service / Paramilitary CBT',
    question:
      'A ministry allocates ₦360 million across three zonal commands: 45% to North, 35% to South-West, and the remainder to South-East/South-South. How much goes to South-East/South-South?',
    options: ['₦64 million', '₦72 million', '₦84 million', '₦90 million'],
    correctIndex: 1,
    explanation: 'Remaining share = 100% − (45% + 35%) = 20%. 20% of ₦360m = ₦72 million.',
  },
  {
    id: 'civ-02',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'Paramilitary Recruitment CBT',
    question:
      'A patrol convoy covers 210 km in 3 hours 30 minutes. What is its average speed in km/h?',
    options: ['55 km/h', '60 km/h', '64 km/h', '68 km/h'],
    correctIndex: 1,
    explanation: '3 hours 30 minutes = 3.5 hours. Average speed = 210 / 3.5 = 60 km/h.',
  },
  {
    id: 'civ-03',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'FIRS / Civil Service CBT',
    question:
      'Out of 1,500 shortlisted applicants at a screening center, 78% passed physical & credential verification. How many candidates did NOT pass?',
    options: ['290', '315', '330', '345'],
    correctIndex: 2,
    explanation: 'Did not pass = 22% of 1,500 = 0.22 × 1,500 = 330 candidates.',
  },
  {
    id: 'civ-04',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'Civil Service CBT',
    question:
      'An agency collects ₦4.5 billion in revenue in Year 1 and targets a 12% increase in Year 2. What is the Year 2 revenue target?',
    options: ['₦4.95 billion', '₦5.04 billion', '₦5.12 billion', '₦5.40 billion'],
    correctIndex: 1,
    explanation: 'Year 2 target = 4.5 × 1.12 = ₦5.04 billion.',
  },
  {
    id: 'civ-05',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'Paramilitary Recruitment CBT',
    question:
      'A training camp has rations for 240 cadets to last 15 days. If 60 more cadets join immediately, how many days will the same rations last?',
    options: ['10 days', '11 days', '12 days', '13 days'],
    correctIndex: 2,
    explanation:
      'Total cadet-days = 240 × 15 = 3,600. With 300 cadets (240+60), days = 3,600 / 300 = 12 days.',
  },
  {
    id: 'civ-06',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'FIRS / Civil Service CBT',
    question:
      'If VAT is charged at 7.5% on a government stationery contract valued at ₦800,000 before tax, what is the VAT amount?',
    options: ['₦54,000', '₦60,000', '₦64,000', '₦75,000'],
    correctIndex: 1,
    explanation: 'VAT = 7.5% of 800,000 = 0.075 × 800,000 = ₦60,000.',
  },
  {
    id: 'civ-07',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'Civil Service CBT',
    question:
      'Four passport desks clear 180 applications per hour combined. How many hours will 6 desks take to clear 540 applications at the same individual pace?',
    options: ['1.5 hours', '2.0 hours', '2.5 hours', '3.0 hours'],
    correctIndex: 1,
    explanation:
      'Each desk clears 180 / 4 = 45 apps/hour. Six desks clear 6 × 45 = 270 apps/hour. Time for 540 = 540 / 270 = 2.0 hours.',
  },
  {
    id: 'civ-08',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'Paramilitary Recruitment CBT',
    question:
      'A border checkpoint inspects 320 trucks on Monday, 410 on Tuesday, 380 on Wednesday, and 490 on Thursday. What is the 4-day daily average?',
    options: ['385 trucks', '395 trucks', '400 trucks', '410 trucks'],
    correctIndex: 2,
    explanation: 'Sum = 320 + 410 + 380 + 490 = 1,600. Average = 1,600 / 4 = 400 trucks.',
  },
  {
    id: 'civ-09',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'Civil Service CBT',
    question:
      'A civil servant’s gross monthly salary is ₦180,000. Pension (8%) and tax (7%) are deducted. What is the net take-home pay?',
    options: ['₦150,000', '₦153,000', '₦156,000', '₦162,000'],
    correctIndex: 1,
    explanation:
      'Total deductions = 8% + 7% = 15% of 180,000 = ₦27,000. Net pay = 180,000 − 27,000 = ₦153,000.',
  },
  {
    id: 'civ-10',
    sector: 'CIVIL_SERVICE',
    category: 'Numerical',
    sourcePattern: 'Paramilitary Recruitment CBT',
    question:
      'On a command map scaled at 1 : 50,000, two patrol posts are 8 cm apart. What is the actual ground distance in kilometers?',
    options: ['2.5 km', '4.0 km', '5.0 km', '8.0 km'],
    correctIndex: 1,
    explanation:
      '8 cm × 50,000 = 400,000 cm. Since 1 km = 100,000 cm, actual distance = 400,000 / 100,000 = 4.0 km.',
  },
  {
    id: 'civ-11',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Civil Service Memo Comprehension',
    question:
      'Circular: "All officers on Grade Level 08 and above must submit annual asset declarations via the CCB portal before 31 March; failure attracts administrative query." Statement: Grade Level 07 officers are required by this circular to submit via the CCB portal before 31 March.',
    options: ['True', 'False', 'Cannot Say', 'Mandatory for GL 06 too'],
    correctIndex: 2,
    explanation:
      'The circular specifies GL 08 and above; it does not state whether GL 07 is exempted or covered by a separate rule. Cannot Say.',
  },
  {
    id: 'civ-12',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Civil Service CBT',
    question:
      'Passage: "Freedom of Information (FOI) requests must be responded to within 7 days unless statutory exemptions on national security or personal privacy apply." Statement: Every FOI request must be answered with full disclosure regardless of national security.',
    options: ['True', 'False', 'Cannot Say', 'True on Weekends'],
    correctIndex: 1,
    explanation:
      'The passage explicitly allows statutory exemptions on national security or personal privacy. False.',
  },
  {
    id: 'civ-13',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Paramilitary Verbal Reasoning',
    question:
      'Choose the word closest in meaning to "INCORRUPTIBLE" in public service:',
    options: ['Indecisive', 'Beyond bribery and dishonesty', 'Temporary', 'Subordinate'],
    correctIndex: 1,
    explanation:
      'Incorruptible means incapable of being bribed or morally compromised.',
  },
  {
    id: 'civ-14',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Civil Service CBT',
    question:
      'Passage: "Digital e-procurement reduced tender cycle times by 40% across pilot MDAs, while manual paper bids remained prone to missing annexes." Statement: Digital e-procurement shortened tender cycle times in pilot MDAs.',
    options: ['True', 'False', 'Cannot Say', 'Unproven'],
    correctIndex: 0,
    explanation: 'Directly stated: "reduced tender cycle times by 40% across pilot MDAs." True.',
  },
  {
    id: 'civ-15',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Civil Service CBT',
    question:
      'In official government correspondence, what does the phrase "THROUGH THE PERMANENT SECRETARY" on a memo heading signify?',
    options: [
      'Bypass the Permanent Secretary completely',
      'The memo must pass through the Permanent Secretary’s formal channel/endorsement before reaching the Minister',
      'Send the letter to the press first',
      'Archive the file permanently without reading',
    ],
    correctIndex: 1,
    explanation:
      'Civil service protocol ("u.f.s." / "Through") ensures hierarchical accountability through the Permanent Secretary.',
  },
  {
    id: 'civ-16',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Paramilitary Verbal Reasoning',
    question:
      'Select the word opposite in meaning to "CONFIDENTIAL" for classified security records:',
    options: ['Restricted', 'Public / Open', 'Classified', 'Encrypted'],
    correctIndex: 1,
    explanation: 'The direct opposite of confidential/restricted information is public / open.',
  },
  {
    id: 'civ-17',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Civil Service CBT',
    question:
      'Passage: "No public officer shall engage in private business that conflicts with official hours or duties." Statement: A public officer may run a full-time private contracting firm during official ministry working hours.',
    options: ['True', 'False', 'Cannot Say', 'Permitted if Quiet'],
    correctIndex: 1,
    explanation:
      'Directly prohibited by Public Service Rules cited in the passage. False.',
  },
  {
    id: 'civ-18',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Paramilitary Verbal Reasoning',
    question:
      'Which sentence uses formal official memo phrasing correctly?',
    options: [
      'Yo boss, kindly check the attached file ASAP.',
      'I am directed to forward herewith the Q2 compliance report for your kind consideration.',
      'Here is the stuff we talked about yesterday afternoon.',
      'Kindly do the needful and reply me fast.',
    ],
    correctIndex: 1,
    explanation:
      '"I am directed to forward herewith..." is standard, courteous Nigerian Civil Service official correspondence style.',
  },
  {
    id: 'civ-19',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Civil Service CBT',
    question:
      'Passage: "Border patrols equipped with biometric scanners identified 94% of forged travel documents during Q3." Statement: 6% of all travelers at the border carried forged documents.',
    options: ['True', 'False', 'Cannot Say', 'Always True'],
    correctIndex: 2,
    explanation:
      'Identifying 94% of forged documents does not tell us what percentage of all travelers carried forgeries. Cannot Say.',
  },
  {
    id: 'civ-20',
    sector: 'CIVIL_SERVICE',
    category: 'Verbal',
    sourcePattern: 'Civil Service CBT',
    question:
      'What does "JURISDICTION" mean in law enforcement and regulatory enforcement?',
    options: [
      'Personal opinion of a junior officer',
      'Official legal authority to govern, enforce, or adjudicate within a defined area or subject',
      'Annual leave entitlement',
      'Uniform tailoring specification',
    ],
    correctIndex: 1,
    explanation:
      'Jurisdiction defines the statutory territory or subject matter over which an agency or court has lawful authority.',
  },
  {
    id: 'civ-21',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Paramilitary Logic',
    question:
      'Arrange these ranks in ascending order of seniority (lowest to highest): Captain, Lieutenant, Major, Colonel.',
    options: [
      'Lieutenant → Captain → Major → Colonel',
      'Captain → Lieutenant → Major → Colonel',
      'Lieutenant → Major → Captain → Colonel',
      'Major → Lieutenant → Captain → Colonel',
    ],
    correctIndex: 0,
    explanation:
      'Standard commissioned officer progression: Lieutenant < Captain < Major < Lieutenant Colonel < Colonel.',
  },
  {
    id: 'civ-22',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Logical',
    question: 'Complete the dispatch code series: F03, H06, J09, L12, ?',
    options: ['M14', 'N15', 'N16', 'O15'],
    correctIndex: 1,
    explanation: 'Letters advance by +2 (F, H, J, L, N); numbers advance by +3 (03, 06, 09, 12, 15) → N15.',
  },
  {
    id: 'civ-23',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Paramilitary Logic',
    question:
      'A patrol officer leaves Base facing North, walks 4 km, turns East and walks 3 km. What is the shortest straight-line distance back to Base?',
    options: ['4 km', '5 km', '6 km', '7 km'],
    correctIndex: 1,
    explanation: 'By Pythagoras theorem: √(4² + 3²) = √(16 + 9) = √25 = 5 km.',
  },
  {
    id: 'civ-24',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Civil Service Logic',
    question:
      'Find the odd agency out based on primary statutory role: FRSC, NIS, NCS, NSCDC, CBN.',
    options: ['FRSC', 'NIS', 'NSCDC', 'CBN'],
    correctIndex: 3,
    explanation:
      'FRSC, NIS (Immigration), NCS (Customs), and NSCDC are uniformed paramilitary/enforcement services; CBN is the central monetary authority.',
  },
  {
    id: 'civ-25',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Logical',
    question:
      'All Federal Bills require Presidential Assent or a two-thirds National Assembly override to become law. Bill Z has neither Presidential Assent nor a two-thirds override. Therefore:',
    options: [
      'Bill Z is already an enforceable Act.',
      'Bill Z has not become law.',
      'Bill Z was drafted by Customs.',
      'The Supreme Court authored Bill Z.',
    ],
    correctIndex: 1,
    explanation:
      'Neither required pathway was satisfied, so Bill Z is not law.',
  },
  {
    id: 'civ-26',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Complete the dossier index sequence: 5, 11, 23, 47, 95, ?',
    options: ['189', '190', '191', '192'],
    correctIndex: 2,
    explanation: 'Rule: (previous × 2) + 1 → (95 × 2) + 1 = 191.',
  },
  {
    id: 'civ-27',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Paramilitary Logic',
    question:
      'In a 4-shift guard roster, Squad Alpha works Day 1, Bravo Day 2, Charlie Day 3, Delta Day 4, repeating. Which squad is on duty on Day 18?',
    options: ['Alpha', 'Bravo', 'Charlie', 'Delta'],
    correctIndex: 1,
    explanation: '18 mod 4 = 2 → Day 2 squad is Bravo.',
  },
  {
    id: 'civ-28',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Civil Service Logic',
    question:
      'Four files—W, X, Y, Z—must be approved in sequence. W is approved before X. Z is approved immediately after Y. X is approved before Y. Which file is approved LAST?',
    options: ['W', 'X', 'Y', 'Z'],
    correctIndex: 3,
    explanation: 'Order: W → X → Y → Z. Z is approved last.',
  },
  {
    id: 'civ-29',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Dragnet Abstract',
    question: 'Find the missing value: [9, 4, 5] | [15, 7, 8] | [22, 9, ?]',
    options: ['11', '12', '13', '14'],
    correctIndex: 2,
    explanation: 'Column 1 − Column 2 = Column 3 (9−4=5, 15−7=8). So 22 − 9 = 13.',
  },
  {
    id: 'civ-30',
    sector: 'CIVIL_SERVICE',
    category: 'Abstract / Logical',
    sourcePattern: 'Paramilitary Logic',
    question:
      'If Alert Level is RED, all gates lock within 2 minutes. Today a gate stayed unlocked for 10 minutes. What can you deduce?',
    options: [
      'Alert Level was not RED.',
      'Alert Level was RED.',
      'The gate guard fell asleep during RED alert.',
      'All officers resigned.',
    ],
    correctIndex: 0,
    explanation:
      'Contrapositive: RED → all gates lock within 2 mins. Since a gate stayed unlocked 10 mins, Alert Level was not RED.',
  },
  {
    id: 'civ-31',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Civil Service SJT',
    question:
      'An applicant offers you ₦50,000 in an envelope so their file gets moved ahead of 200 other citizens waiting in line. What is the right action?',
    options: [
      'Take the envelope and put it toward office refreshments.',
      'Decline the bribe firmly, process applications strictly in chronological/merit order, and report the bribery attempt per anti-corruption guidelines.',
      'Keep their file at the bottom forever as punishment.',
      'Ask a colleague to handle the envelope instead.',
    ],
    correctIndex: 1,
    explanation:
      'Zero tolerance for bribery and strict adherence to fair, chronological/merit public service rules.',
  },
  {
    id: 'civ-32',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Paramilitary SJT',
    question:
      'You receive an unverified tip on WhatsApp claiming an attack at a neighboring command while you are at a duty post. What should you do FIRST?',
    options: [
      'Forward the rumor immediately to 10 public WhatsApp groups.',
      'Report immediately through your official Duty Officer / Chain of Command for intelligence verification while maintaining post vigilance.',
      'Abandon your duty post and go home.',
      'Ignore it completely without informing your Duty Officer.',
    ],
    correctIndex: 1,
    explanation:
      'Unverified rumors must never be broadcast publicly; escalate immediately via chain of command while holding post.',
  },
  {
    id: 'civ-33',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Civil Service SJT',
    question:
      'A citizen arrives at your registry 5 minutes before closing time needing an urgent certified stamp, and all requirements are complete. What is the best service response?',
    options: [
      'Turn them away because you have already packed your desk.',
      'Assist them courteously and complete the processing per official closing rules so the citizen is served.',
      'Tell them to pay an unofficial "late fee" to get stamped.',
      'Ask them to drop their original certificate overnight with no receipt.',
    ],
    correctIndex: 1,
    explanation:
      'Serving citizens courteously within official hours upholds SERVICOM standards.',
  },
  {
    id: 'civ-34',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Civil Service SJT',
    question:
      'A journalist contacts your personal phone asking for confidential details of an ongoing disciplinary investigation in your ministry. How do you respond?',
    options: [
      'Share off-the-record details so the public knows.',
      'Decline to comment on internal/classified matters and politely refer the journalist to the agency’s authorized Spokesperson / Public Relations Unit.',
      'Send photos of the draft panel minutes.',
      'Argue angrily with the journalist.',
    ],
    correctIndex: 1,
    explanation:
      'Official Secrets Act & Public Service Rules forbid unauthorized disclosure; direct media inquiries to authorized spokespersons.',
  },
  {
    id: 'civ-35',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Paramilitary SJT',
    question:
      'While on traffic enforcement duty, a driver claiming to know a "big man" violates a one-way restriction and insists you let them go. What do you do?',
    options: [
      'Salute and wave them through to avoid trouble.',
      'Remain calm, respectful, and firm; apply the traffic law and issue the appropriate citation without intimidation or abuse.',
      'Shout and confiscate their phone.',
      'Ask for fuel money to settle it.',
    ],
    correctIndex: 1,
    explanation:
      'Professionalism combines firm, impartial enforcement of the law with courteous conduct.',
  },
  {
    id: 'civ-36',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Civil Service SJT',
    question:
      'You realize a procurement file routed to your desk for audit clearance is missing a mandatory Due Process / BPP No-Objection check. What should you do?',
    options: [
      'Sign off anyway because the contractor is waiting.',
      'Return/query the file formally citing the missing mandatory clearance so compliance is completed before disbursement.',
      'Hide the file in your drawer for 2 months.',
      'Sign using yesterday’s date.',
    ],
    correctIndex: 1,
    explanation:
      'Public financial regulations require formal audit query/return when statutory procurement clearances are missing.',
  },
  {
    id: 'civ-37',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Paramilitary SJT',
    question:
      'During a crowded disaster relief distribution, elderly citizens and pregnant women are being pushed in the queue. What is the BEST immediate action?',
    options: [
      'Shut down the distribution altogether.',
      'Establish a dedicated priority lane for vulnerable persons (elderly, pregnant women, persons with disabilities) and organize orderly queue marshaling.',
      'Throw supplies into the crowd from a truck.',
      'Ignore the queue until everyone fights it out.',
    ],
    correctIndex: 1,
    explanation:
      'Orderly crowd control and priority lanes for vulnerable persons ensure safe, humane humanitarian delivery.',
  },
  {
    id: 'civ-38',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Civil Service SJT',
    question:
      'Your supervisor is out on official assignment and an urgent inter-ministerial deadline expires in 2 hours. You have prepared the verified draft. What do you do?',
    options: [
      'Let the deadline expire without sending anything.',
      'Contact your supervisor or designated acting Director by phone/email for rapid sign-off so the ministry meets the deadline properly.',
      'Forge your supervisor’s signature.',
      'Send an unapproved draft directly to the press.',
    ],
    correctIndex: 1,
    explanation:
      'Seek rapid official clearance through designated acting authority—never miss deadlines passively or forge signatures.',
  },
  {
    id: 'civ-39',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Civil Service SJT',
    question:
      'A junior clerical officer repeatedly misfiles citizen records due to unfamiliarity with the new digital archive. How should you handle it?',
    options: [
      'Mock them in front of visitors.',
      'Coach them patiently on the indexing convention, verify their next 5 uploads, and document brief guidance.',
      'Re-do all their work silently every day without telling them.',
      'Recommend immediate dismissal on day one.',
    ],
    correctIndex: 1,
    explanation:
      'Mentoring and quality checks build lasting institutional capability.',
  },
  {
    id: 'civ-40',
    sector: 'CIVIL_SERVICE',
    category: 'Situational Judgment',
    sourcePattern: 'Paramilitary SJT',
    question:
      'A citizen faints at an immigration/passport queue due to heat and dehydration. What is your immediate priority?',
    options: [
      'Step over them and continue scanning passports.',
      'Clear space for airflow, call medical/first-aid responders immediately, administer basic safe care, and secure their personal belongings.',
      'Record a video for social media.',
      'Wait 30 minutes to see if they wake up alone.',
    ],
    correctIndex: 1,
    explanation:
      'Preserving human life and safety takes immediate priority over routine queue processing.',
  },
  {
    id: 'civ-41',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Civil Service General Knowledge',
    question:
      'Which commission is constitutionally responsible for appointments, promotions, and discipline in the Nigerian Federal Civil Service?',
    options: [
      'Federal Character Commission (FCC)',
      'Federal Civil Service Commission (FCSC)',
      'Code of Conduct Bureau (CCB)',
      'Public Complaints Commission (PCC)',
    ],
    correctIndex: 1,
    explanation:
      'The Federal Civil Service Commission (FCSC) oversees federal civil service appointments, promotions, and discipline.',
  },
  {
    id: 'civ-42',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Paramilitary General Knowledge',
    question:
      'Which Nigerian paramilitary agency is specifically mandated with road traffic management, crash prevention, and highway safety?',
    options: ['NSCDC', 'FRSC', 'NIS', 'NCS'],
    correctIndex: 1,
    explanation:
      'The Federal Road Safety Corps (FRSC) handles highway traffic safety, driver licensing standards, and rescue.',
  },
  {
    id: 'civ-43',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Civil Service General Knowledge',
    question:
      'Under the 1999 Constitution of Nigeria (as amended), the principle of Federal Character ensures:',
    options: [
      'Only Lagos and Abuja indigenes work in federal ministries',
      'Equitable representation of states and diverse groups in federal appointments',
      'Private companies pay zero corporate tax',
      'State governors appoint military service chiefs',
    ],
    correctIndex: 1,
    explanation:
      'Federal Character promotes national unity and fair representation across Nigeria’s states in public institutions.',
  },
  {
    id: 'civ-44',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Civil Service General Knowledge',
    question: 'What does SERVICOM stand for in Nigerian public service delivery?',
    options: [
      'Service Compact with All Nigerians',
      'Security Verification Commission',
      'State Revenue Collection Mechanism',
      'Senior Civil Service Committee',
    ],
    correctIndex: 0,
    explanation:
      'SERVICOM (Service Compact with All Nigerians) drives timely, transparent, citizen-centered public service delivery.',
  },
  {
    id: 'civ-45',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Paramilitary General Knowledge',
    question:
      'Which Nigerian agency guards critical national infrastructure (pipelines, power grids, telecoms) and regulates private guard companies?',
    options: [
      'Nigerian Correctional Service (NCoS)',
      'Nigeria Security and Civil Defence Corps (NSCDC)',
      'Federal Fire Service (FFS)',
      'National Directorate of Employment (NDE)',
    ],
    correctIndex: 1,
    explanation:
      'NSCDC protects critical national assets/infrastructure and licenses/supervises private guard companies.',
  },
  {
    id: 'civ-46',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Civil Service General Knowledge',
    question:
      'Which agency is Nigeria’s federal tax authority responsible for assessing and collecting CIT, VAT, and Petroleum Profits Tax?',
    options: ['EFCC', 'FIRS', 'BPP', 'PENCOM'],
    correctIndex: 1,
    explanation:
      'The Federal Inland Revenue Service (FIRS) administers federal taxes including Company Income Tax and VAT.',
  },
  {
    id: 'civ-47',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Civil Service General Knowledge',
    question:
      'What is the statutory role of the Bureau of Public Procurement (BPP) in Nigeria?',
    options: [
      'Print national passports',
      'Harmonize public procurement standards and prevent inflated contract awards',
      'Manage university admissions',
      'Enforce maritime customs tariffs',
    ],
    correctIndex: 1,
    explanation:
      'BPP regulates public procurement under the Public Procurement Act (2007) to guarantee transparency and value for money.',
  },
  {
    id: 'civ-48',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Paramilitary General Knowledge',
    question:
      'Which agency issues Nigerian international passports and manages border migration control?',
    options: [
      'Nigeria Customs Service (NCS)',
      'Nigeria Immigration Service (NIS)',
      'NDLEA',
      'NEMA',
    ],
    correctIndex: 1,
    explanation:
      'The Nigeria Immigration Service (NIS) handles passport issuance, visas, and border migration management.',
  },
  {
    id: 'civ-49',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Civil Service General Knowledge',
    question:
      'Who is the administrative head of a Nigerian Federal Ministry responsible for accounting and civil service continuity?',
    options: [
      'Permanent Secretary',
      'Senate Clerk',
      'Attorney General of a State',
      'Chief of Naval Staff',
    ],
    correctIndex: 0,
    explanation:
      'The Permanent Secretary is the Accounting Officer and chief administrative head of a federal ministry.',
  },
  {
    id: 'civ-50',
    sector: 'CIVIL_SERVICE',
    category: 'General Knowledge',
    sourcePattern: 'Civil Service General Knowledge',
    question:
      'How many Local Government Areas (LGAs) are recognized in Nigeria’s 1999 Constitution (including the 6 Area Councils of the FCT)?',
    options: ['360', '744', '774', '812'],
    correctIndex: 2,
    explanation:
      'Nigeria has 774 constitutionally recognized Local Government Areas (768 LGAs across 36 states + 6 Area Councils in FCT Abuja).',
  },
];

// Double-check runtime helper to assemble balanced, shuffled mock exams without duplicates
export function buildJobCbtQuestions(
  sector: JobCbtSectorId,
  count: number,
  coreTopicFilter: JobCbtTopicCategory | 'ALL' = 'ALL'
): JobCbtQuestion[] {
  let pool = JOB_CBT_QUESTIONS.filter((q) => q.sector === sector);
  if (sector === 'CORE' && coreTopicFilter !== 'ALL') {
    const topicPool = pool.filter((q) => q.category === coreTopicFilter);
    const otherCorePool = pool.filter((q) => q.category !== coreTopicFilter);
    // Keep chosen topic first, then supplement with remaining Core questions if count > topicPool.length
    const shuffledTopic = [...topicPool].sort(() => Math.random() - 0.5);
    const shuffledOther = [...otherCorePool].sort(() => Math.random() - 0.5);
    return [...shuffledTopic, ...shuffledOther].slice(0, count);
  }

  // Balanced interleave across categories so 20Q Quick Practice samples all 5 categories evenly
  const byCategory = new Map<JobCbtTopicCategory, JobCbtQuestion[]>();
  for (const cat of CORE_CBT_TOPICS) {
    const items = pool.filter((q) => q.category === cat).sort(() => Math.random() - 0.5);
    if (items.length > 0) byCategory.set(cat, items);
  }

  const result: JobCbtQuestion[] = [];
  let round = 0;
  while (result.length < count && round < 20) {
    let addedInRound = false;
    for (const cat of CORE_CBT_TOPICS) {
      const list = byCategory.get(cat);
      if (list && round < list.length) {
        result.push(list[round]);
        addedInRound = true;
        if (result.length >= count) break;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return result.slice(0, count);
}
