import { POST_UTME_QUESTION_BANKS, type PostUtmeQuestion } from './postUtmeQuestionBank';

export type PostUtmeInstitutionGroup = 'FEDERAL' | 'STATE' | 'POLYTECHNIC';
export type PostUtmeScreeningMode = 'CBT' | 'SCREENING' | 'HYBRID';

export interface PostUtmeCourse {
  id: string;
  name: string;
  faculty: string;
  jambCutOff: number;
  departmentalAggregateNote: string;
  cbtSubjects: string[];
  recommendedBankIds: string[];
}

export interface PostUtmeSchool {
  id: string;
  shortName: string;
  fullName: string;
  group: PostUtmeInstitutionGroup;
  state: string;
  screeningType: PostUtmeScreeningMode;
  yearlyPolicyNote: string;
  generalJambCutOff: number;
  examDurationMinutes: number;
  nexusGroupId: string;
  nexusGroupName: string;
  courses: PostUtmeCourse[];
  pastQuestions: PostUtmeQuestion[];
}

export interface PostUtmeSuccessStory {
  id: string;
  studentName: string;
  school: string;
  course: string;
  scoreText: string;
  quote: string;
  year: number;
}

export const POST_UTME_SUCCESS_STORIES: PostUtmeSuccessStory[] = [
  {
    id: 'story-unilag',
    studentName: 'Toluwanimi Adeyemi',
    school: 'UNILAG',
    course: 'Computer Science',
    scoreText: '82 / 100 Post-UTME',
    quote: 'I scored 82 in UNILAG Post-UTME with e-fado. The 30-minute timed CBT drills matched exam speed!',
    year: 2025,
  },
  {
    id: 'story-lasu',
    studentName: 'Chidinma Okafor',
    school: 'LASU',
    course: 'Law (LL.B)',
    scoreText: '286 JAMB • Admitted First Batch',
    quote: 'The LASU cut-off mark calculator and EFADO Nexus aspirant alerts helped me lock Law without stress.',
    year: 2025,
  },
  {
    id: 'story-yabatech',
    studentName: 'Ibrahim Musa',
    school: 'YABATECH',
    course: 'Electrical / Electronic Engineering',
    scoreText: '78% Screening CBT',
    quote: 'Practising 2020-2025 past questions offline on e-fado made my YABATECH screening super easy.',
    year: 2025,
  },
];

function makeUniCourses(baseCut: number, isTechOrAgri = false): PostUtmeCourse[] {
  if (isTechOrAgri) {
    return [
      {
        id: 'computer-science',
        name: 'Computer Science & Software Engineering',
        faculty: 'Computing / Sciences',
        jambCutOff: baseCut + 20,
        departmentalAggregateNote: 'Merit target 66%+ aggregate',
        cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        recommendedBankIds: ['english', 'mathematics', 'sciences', 'aptitude'],
      },
      {
        id: 'civil-engineering',
        name: 'Civil & Structural Engineering',
        faculty: 'Engineering',
        jambCutOff: baseCut + 15,
        departmentalAggregateNote: 'Merit target 62%+ aggregate',
        cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        recommendedBankIds: ['english', 'mathematics', 'sciences'],
      },
      {
        id: 'electrical-engineering',
        name: 'Electrical & Electronics Engineering',
        faculty: 'Engineering',
        jambCutOff: baseCut + 20,
        departmentalAggregateNote: 'Merit target 65%+ aggregate',
        cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        recommendedBankIds: ['english', 'mathematics', 'sciences'],
      },
      {
        id: 'architecture',
        name: 'Architecture & Environmental Design',
        faculty: 'Environmental Technology',
        jambCutOff: baseCut + 10,
        departmentalAggregateNote: 'Merit target 60%+ aggregate',
        cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'Aptitude'],
        recommendedBankIds: ['english', 'mathematics', 'aptitude', 'sciences'],
      },
      {
        id: 'biochemistry',
        name: 'Biochemistry / Biotechnology',
        faculty: 'Life Sciences',
        jambCutOff: baseCut,
        departmentalAggregateNote: 'Merit target 58%+ aggregate',
        cbtSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'],
        recommendedBankIds: ['english', 'sciences', 'aptitude'],
      },
      {
        id: 'agric-economics',
        name: 'Agricultural Economics & Agribusiness',
        faculty: 'Agriculture / Management',
        jambCutOff: baseCut - 10,
        departmentalAggregateNote: 'Merit target 52%+ aggregate',
        cbtSubjects: ['Use of English', 'Economics', 'Mathematics', 'Biology/Agric'],
        recommendedBankIds: ['english', 'commercial_arts', 'mathematics', 'aptitude'],
      },
    ];
  }

  return [
    {
      id: 'medicine',
      name: 'Medicine & Surgery (MBBS)',
      faculty: 'Clinical Sciences',
      jambCutOff: Math.max(250, baseCut + 60),
      departmentalAggregateNote: 'Competitive merit 75%+ aggregate',
      cbtSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'],
      recommendedBankIds: ['english', 'sciences', 'aptitude'],
    },
    {
      id: 'nursing',
      name: 'Nursing Science (B.NSc)',
      faculty: 'Health Sciences',
      jambCutOff: Math.max(230, baseCut + 45),
      departmentalAggregateNote: 'Merit target 70%+ aggregate',
      cbtSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'],
      recommendedBankIds: ['english', 'sciences', 'aptitude'],
    },
    {
      id: 'law',
      name: 'Law (LL.B)',
      faculty: 'Law',
      jambCutOff: Math.max(230, baseCut + 45),
      departmentalAggregateNote: 'Merit target 70%+ aggregate',
      cbtSubjects: ['Use of English', 'Literature', 'Government', 'Aptitude'],
      recommendedBankIds: ['english', 'commercial_arts', 'aptitude'],
    },
    {
      id: 'computer-science',
      name: 'Computer Science',
      faculty: 'Physical / Computing Sciences',
      jambCutOff: baseCut + 25,
      departmentalAggregateNote: 'Merit target 66%+ aggregate',
      cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'General Paper'],
      recommendedBankIds: ['english', 'mathematics', 'sciences', 'aptitude'],
    },
    {
      id: 'accounting',
      name: 'Accounting & Finance',
      faculty: 'Management Sciences',
      jambCutOff: baseCut + 15,
      departmentalAggregateNote: 'Merit target 62%+ aggregate',
      cbtSubjects: ['Use of English', 'Mathematics', 'Economics', 'Aptitude'],
      recommendedBankIds: ['english', 'commercial_arts', 'mathematics', 'aptitude'],
    },
    {
      id: 'mass-comm',
      name: 'Mass Communication',
      faculty: 'Social Sciences / Arts',
      jambCutOff: baseCut + 15,
      departmentalAggregateNote: 'Merit target 62%+ aggregate',
      cbtSubjects: ['Use of English', 'Government', 'Literature', 'Current Affairs'],
      recommendedBankIds: ['english', 'commercial_arts', 'aptitude'],
    },
    {
      id: 'economics',
      name: 'Economics',
      faculty: 'Social Sciences',
      jambCutOff: baseCut + 10,
      departmentalAggregateNote: 'Merit target 60%+ aggregate',
      cbtSubjects: ['Use of English', 'Economics', 'Mathematics', 'Government'],
      recommendedBankIds: ['english', 'commercial_arts', 'mathematics'],
    },
  ];
}

function makePolyCourses(baseCut: number, isPetroleum = false): PostUtmeCourse[] {
  if (isPetroleum) {
    return [
      {
        id: 'pet-eng',
        name: 'ND Petroleum & Gas Engineering Technology',
        faculty: 'Petroleum Engineering',
        jambCutOff: baseCut + 30,
        departmentalAggregateNote: 'Merit target 62%+ screening score',
        cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        recommendedBankIds: ['english', 'mathematics', 'sciences'],
      },
      {
        id: 'mech-eng',
        name: 'ND Mechanical & Offshore Engineering Tech',
        faculty: 'Engineering',
        jambCutOff: baseCut + 20,
        departmentalAggregateNote: 'Merit target 58%+ screening score',
        cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        recommendedBankIds: ['english', 'mathematics', 'sciences'],
      },
      {
        id: 'env-safety',
        name: 'ND Industrial Safety & Environmental Tech',
        faculty: 'Science & Safety',
        jambCutOff: baseCut + 10,
        departmentalAggregateNote: 'Merit target 55%+ screening score',
        cbtSubjects: ['Use of English', 'Biology/Chemistry', 'Aptitude', 'Mathematics'],
        recommendedBankIds: ['english', 'sciences', 'aptitude'],
      },
      {
        id: 'slt',
        name: 'ND Science Laboratory Technology',
        faculty: 'Applied Sciences',
        jambCutOff: baseCut + 10,
        departmentalAggregateNote: 'Merit target 55%+ screening score',
        cbtSubjects: ['Use of English', 'Chemistry', 'Biology', 'Physics'],
        recommendedBankIds: ['english', 'sciences'],
      },
      {
        id: 'computer-sci',
        name: 'ND Computer Science',
        faculty: 'Computing & Information Tech',
        jambCutOff: baseCut + 20,
        departmentalAggregateNote: 'Merit target 58%+ screening score',
        cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'Aptitude'],
        recommendedBankIds: ['english', 'mathematics', 'aptitude'],
      },
    ];
  }

  return [
    {
      id: 'computer-sci',
      name: 'ND Computer Science',
      faculty: 'School of Technology / Computing',
      jambCutOff: baseCut + 20,
      departmentalAggregateNote: 'Merit target 58%+ aggregate',
      cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'Aptitude'],
      recommendedBankIds: ['english', 'mathematics', 'aptitude', 'sciences'],
    },
    {
      id: 'electrical-eng',
      name: 'ND Electrical / Electronic Engineering',
      faculty: 'School of Engineering',
      jambCutOff: baseCut + 20,
      departmentalAggregateNote: 'Merit target 58%+ aggregate',
      cbtSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
      recommendedBankIds: ['english', 'mathematics', 'sciences'],
    },
    {
      id: 'accountancy',
      name: 'ND Accountancy',
      faculty: 'School of Management & Business',
      jambCutOff: baseCut + 15,
      departmentalAggregateNote: 'Merit target 55%+ aggregate',
      cbtSubjects: ['Use of English', 'Mathematics', 'Economics', 'Aptitude'],
      recommendedBankIds: ['english', 'commercial_arts', 'mathematics', 'aptitude'],
    },
    {
      id: 'mass-comm',
      name: 'ND Mass Communication',
      faculty: 'School of Liberal / Communication Studies',
      jambCutOff: baseCut + 15,
      departmentalAggregateNote: 'Merit target 55%+ aggregate',
      cbtSubjects: ['Use of English', 'Government', 'Literature', 'Current Affairs'],
      recommendedBankIds: ['english', 'commercial_arts', 'aptitude'],
    },
    {
      id: 'slt',
      name: 'ND Science Laboratory Technology',
      faculty: 'School of Applied Sciences',
      jambCutOff: baseCut + 10,
      departmentalAggregateNote: 'Merit target 54%+ aggregate',
      cbtSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'],
      recommendedBankIds: ['english', 'sciences', 'aptitude'],
    },
    {
      id: 'bus-admin',
      name: 'ND Business Administration & Management',
      faculty: 'School of Management & Business',
      jambCutOff: baseCut,
      departmentalAggregateNote: 'Merit target 50%+ aggregate',
      cbtSubjects: ['Use of English', 'Economics', 'Mathematics', 'Aptitude'],
      recommendedBankIds: ['english', 'commercial_arts', 'aptitude'],
    },
  ];
}

function buildSchoolSpecificQuestions(
  shortName: string,
  state: string,
  generalCut: number,
  screeningType: PostUtmeScreeningMode
): PostUtmeQuestion[] {
  const slug = shortName.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const modeLabel =
    screeningType === 'CBT'
      ? 'Computer-Based Post-UTME exam'
      : screeningType === 'SCREENING'
      ? 'O-Level + UTME Point Screening (subject to yearly Senate policy)'
      : 'Hybrid CBT & O-Level Screening';

  return [
    {
      id: `${slug}-pq-2025`,
      year: 2025,
      subject: `${shortName} Screening Focus`,
      question: `Which statement accurately describes ${shortName} admission preparation for candidates targeting ${generalCut}+ JAMB UTME?`,
      options: [
        `Uploading verified O-Level grades to JAMB CAPS + excelling in ${shortName} ${modeLabel}`,
        'Ignoring JAMB CAPS portal completely',
        'Submitting handwritten letters without UTME score',
        'Waiting until matriculation day before choosing a course',
      ],
      correctAnswer: 0,
      explanation: `${shortName} verifies uploaded O-Level results on JAMB CAPS alongside its ${modeLabel}.`,
      likelyRepeated: true,
    },
    {
      id: `${slug}-pq-2024`,
      year: 2024,
      subject: 'Current Affairs & Verbal',
      question: `${shortName} is located primarily in which Nigerian state/region, and requires which primary Post-UTME paper across departments?`,
      options: [
        `${state} • Use of English + Core UTME/Aptitude`,
        'Outside Nigeria • French only',
        `${state} • Swimming practical only`,
        'None of the above',
      ],
      correctAnswer: 0,
      explanation: `${shortName} is situated in ${state}, and Use of English plus core departmental/aptitude reasoning is compulsory across faculties.`,
      likelyRepeated: true,
    },
    {
      id: `${slug}-pq-2023`,
      year: 2023,
      subject: 'Quantitative & Aggregate',
      question: `A ${shortName} candidate scores 260/400 in JAMB and 80% in Post-UTME practice. Using a balanced 50:50 composite (UTME/8 + Post-UTME/2), what is the aggregate score?`,
      options: ['68.5%', '72.5%', '75.0%', '80.0%'],
      correctAnswer: 1,
      explanation: '(260 ÷ 8) + (80 ÷ 2) = 32.5 + 40.0 = 72.5%.',
    },
    {
      id: `${slug}-pq-2022`,
      year: 2022,
      subject: 'Use of English',
      question: `[${shortName} Past Paper] Choose the option nearest in meaning to PRUDENT: A prudent ${shortName} aspirant starts past-question drills early.`,
      options: ['reckless', 'wise and cautious', 'confused', 'reluctant'],
      correctAnswer: 1,
      explanation: 'Prudent means acting with careful thought and foresight for the future.',
    },
    {
      id: `${slug}-pq-2021`,
      year: 2021,
      subject: 'Aptitude & Reasoning',
      question: `[${shortName} Past Paper] If 5 study modules take 45 minutes in CBT mode, how long should an aspirant spend per question in a 30-question, 20-minute ${shortName} test?`,
      options: ['20 seconds', '40 seconds', '60 seconds', '90 seconds'],
      correctAnswer: 1,
      explanation: '20 minutes = 1,200 seconds. 1,200 ÷ 30 questions = 40 seconds per question.',
      likelyRepeated: true,
    },
    {
      id: `${slug}-pq-2020`,
      year: 2020,
      subject: 'General Knowledge',
      question: `[${shortName} 2020 Ref] Which requirement is mandatory before final admission clearance at ${shortName}?`,
      options: [
        'Minimum of 5 O-Level credits including English (and Maths where required) in not more than 2 sittings',
        'No O-Level result required',
        'Only primary school testimonial',
        'Submitting UTME slip without subject pass',
      ],
      correctAnswer: 0,
      explanation: 'Nigerian tertiary institutions mandate at least 5 relevant O-Level credits including English Language (and Mathematics per course).',
    },
  ];
}

function createSchool(params: {
  id: string;
  shortName: string;
  fullName: string;
  group: PostUtmeInstitutionGroup;
  state: string;
  screeningType: PostUtmeScreeningMode;
  yearlyPolicyNote: string;
  generalJambCutOff: number;
  examDurationMinutes?: number;
  isTechOrAgri?: boolean;
  isPetroleum?: boolean;
}): PostUtmeSchool {
  const courses =
    params.group === 'POLYTECHNIC'
      ? makePolyCourses(params.generalJambCutOff, params.isPetroleum)
      : makeUniCourses(params.generalJambCutOff, params.isTechOrAgri);

  return {
    id: params.id,
    shortName: params.shortName,
    fullName: params.fullName,
    group: params.group,
    state: params.state,
    screeningType: params.screeningType,
    yearlyPolicyNote: params.yearlyPolicyNote,
    generalJambCutOff: params.generalJambCutOff,
    examDurationMinutes: params.examDurationMinutes ?? 20,
    nexusGroupId: `putme-2026-${params.id}`,
    nexusGroupName: `${params.shortName} Post-UTME 2026`,
    courses,
    pastQuestions: buildSchoolSpecificQuestions(
      params.shortName,
      params.state,
      params.generalJambCutOff,
      params.screeningType
    ),
  };
}

export const POST_UTME_SCHOOLS: PostUtmeSchool[] = [
  // =========================================================================
  // GROUP A — FEDERAL UNIVERSITIES (15)
  // =========================================================================
  createSchool({
    id: 'unilag',
    shortName: 'UNILAG',
    fullName: 'University of Lagos (Akoka)',
    group: 'FEDERAL',
    state: 'Lagos State',
    screeningType: 'CBT',
    yearlyPolicyNote: '50% UTME + 30% Online Post-UTME CBT (English, Maths, General Paper) + 20% O-Level (strictly 1 sitting).',
    generalJambCutOff: 200,
    examDurationMinutes: 25,
  }),
  createSchool({
    id: 'ui',
    shortName: 'UI',
    fullName: 'University of Ibadan',
    group: 'FEDERAL',
    state: 'Oyo State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'Computer-Based Test in core 4 JAMB subjects; aggregate combines 50% UTME and 50% Post-UTME score.',
    generalJambCutOff: 200,
    examDurationMinutes: 25,
  }),
  createSchool({
    id: 'unn',
    shortName: 'UNN',
    fullName: 'University of Nigeria, Nsukka',
    group: 'FEDERAL',
    state: 'Enugu State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'Alternates between CBT screening and O-Level + UTME composite point grading depending on Senate directive.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'oau',
    shortName: 'OAU',
    fullName: 'Obafemi Awolowo University, Ile-Ife',
    group: 'FEDERAL',
    state: 'Osun State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'Aptitude CBT + O-Level grade points weighting; high accuracy in speed-timed tests is essential.',
    generalJambCutOff: 200,
    examDurationMinutes: 25,
  }),
  createSchool({
    id: 'abu',
    shortName: 'ABU',
    fullName: 'Ahmadu Bello University, Zaria',
    group: 'FEDERAL',
    state: 'Kaduna State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'Physical/CBT Post-UTME aptitude verification using core UTME subject combinations.',
    generalJambCutOff: 180,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'unilorin',
    shortName: 'UNILORIN',
    fullName: 'University of Ilorin',
    group: 'FEDERAL',
    state: 'Kwara State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'Fast-paced General Aptitude & English CBT screening; Better by Far merit weighting.',
    generalJambCutOff: 180,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'uniport',
    shortName: 'UNIPORT',
    fullName: 'University of Port Harcourt',
    group: 'FEDERAL',
    state: 'Rivers State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'CBT screening on faculty-specific subjects; requires minimum 5 relevant credits on CAPS.',
    generalJambCutOff: 150,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'futa',
    shortName: 'FUTA',
    fullName: 'Federal University of Technology, Akure',
    group: 'FEDERAL',
    state: 'Ondo State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'Science & Engineering screening prioritizing Mathematics, Physics, Chemistry, and English.',
    generalJambCutOff: 180,
    examDurationMinutes: 20,
    isTechOrAgri: true,
  }),
  createSchool({
    id: 'futminna',
    shortName: 'FUTMINNA',
    fullName: 'Federal University of Technology, Minna',
    group: 'FEDERAL',
    state: 'Niger State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'UPET CBT test covering English, Mathematics, and Science/Technology reasoning.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
    isTechOrAgri: true,
  }),
  createSchool({
    id: 'futo',
    shortName: 'FUTO',
    fullName: 'Federal University of Technology, Owerri',
    group: 'FEDERAL',
    state: 'Imo State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online aptitude/O-Level screening combining JAMB score (60%) and O-Level points (40%).',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
    isTechOrAgri: true,
  }),
  createSchool({
    id: 'uniben',
    shortName: 'UNIBEN',
    fullName: 'University of Benin',
    group: 'FEDERAL',
    state: 'Edo State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'PUDE CBT screening in Benin City using English, Maths/Core faculty subjects & Aptitude.',
    generalJambCutOff: 200,
    examDurationMinutes: 25,
  }),
  createSchool({
    id: 'unizik',
    shortName: 'UNIZIK',
    fullName: 'Nnamdi Azikiwe University, Awka',
    group: 'FEDERAL',
    state: 'Anambra State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'Uses either weighted O-Level screening or CBT depending on the annual Senate announcement.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'unijos',
    shortName: 'UNIJOS',
    fullName: 'University of Jos',
    group: 'FEDERAL',
    state: 'Plateau State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online document/O-Level point screening with strict Departmental UTME cut-off verification.',
    generalJambCutOff: 180,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'buk',
    shortName: 'BUK',
    fullName: 'Bayero University, Kano',
    group: 'FEDERAL',
    state: 'Kano State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'BUKAT CBT / Online Screening tailored by faculty subject cluster and O-Level merit.',
    generalJambCutOff: 180,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'funaab',
    shortName: 'FUNAAB',
    fullName: 'Federal University of Agriculture, Abeokuta',
    group: 'FEDERAL',
    state: 'Ogun State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'Aggregate computes 60% UTME + O-Level grading / Aptitude CBT for Engineering & Sciences.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
    isTechOrAgri: true,
  }),

  // =========================================================================
  // GROUP B — STATE UNIVERSITIES (13)
  // =========================================================================
  createSchool({
    id: 'lasu',
    shortName: 'LASU',
    fullName: 'Lagos State University (Ojo)',
    group: 'STATE',
    state: 'Lagos State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online point-based screening (50% UTME + 50% best 5 O-Level grades). Minimum 195 UTME benchmark.',
    generalJambCutOff: 195,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'rsu',
    shortName: 'RSU',
    fullName: 'Rivers State University (Nkpolu-Oroworukwo)',
    group: 'STATE',
    state: 'Rivers State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'Mandatory CBT screening inside RSU ICT centre across core UTME subjects.',
    generalJambCutOff: 190,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'delsu',
    shortName: 'DELSU',
    fullName: 'Delta State University, Abraka',
    group: 'STATE',
    state: 'Delta State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'Abraka/Oleh Post-UTME aptitude CBT prioritizing English, Current Affairs & departmental basics.',
    generalJambCutOff: 170,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'oou',
    shortName: 'OOU',
    fullName: 'Olabisi Onabanjo University, Ago-Iwoye',
    group: 'STATE',
    state: 'Ogun State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'Online/Campus Post-UTME CBT test plus O-Level credit upload verification.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'eksu',
    shortName: 'EKSU',
    fullName: 'Ekiti State University, Ado-Ekiti',
    group: 'STATE',
    state: 'Ekiti State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online screening portal combining UTME score and verified WAEC/NECO grades.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'lautech',
    shortName: 'LAUTECH',
    fullName: 'Ladoke Akintola University of Technology, Ogbomoso',
    group: 'STATE',
    state: 'Oyo State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'Tech & Medical screening combining UTME + O-Level grades or short aptitude test.',
    generalJambCutOff: 170,
    examDurationMinutes: 20,
    isTechOrAgri: true,
  }),
  createSchool({
    id: 'imsu',
    shortName: 'IMSU',
    fullName: 'Imo State University, Owerri',
    group: 'STATE',
    state: 'Imo State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Aptitude/O-Level credential screening; competitive departments check 220+ UTME.',
    generalJambCutOff: 170,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'bsu',
    shortName: 'BSU',
    fullName: 'Benue State University, Makurdi',
    group: 'STATE',
    state: 'Benue State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'Faculty screening & CBT aptitude assessment for Health, Law, and Sciences.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'kwasu',
    shortName: 'KWASU',
    fullName: 'Kwara State University, Malete',
    group: 'STATE',
    state: 'Kwara State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Fast pre-admission online screening based on UTME score and O-Level verification.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'esut',
    shortName: 'ESUT',
    fullName: 'Enugu State University of Science & Technology',
    group: 'STATE',
    state: 'Enugu State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online screening calculating aggregate from UTME and verified O-Level grades.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'absu',
    shortName: 'ABSU',
    fullName: 'Abia State University, Uturu',
    group: 'STATE',
    state: 'Abia State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'Post-UTME aptitude test / screening in Uturu, Umuahia, and Aba centres.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'uniosun',
    shortName: 'UNIOSUN',
    fullName: 'Osun State University, Osogbo',
    group: 'STATE',
    state: 'Osun State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online point screening + mandatory voice/O-Level verification for Medicine, Law & Engineering.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'aau',
    shortName: 'AAU',
    fullName: 'Ambrose Alli University, Ekpoma',
    group: 'STATE',
    state: 'Edo State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online credential screening and departmental UTME benchmark evaluation.',
    generalJambCutOff: 160,
    examDurationMinutes: 20,
  }),

  // =========================================================================
  // GROUP C — POLYTECHNICS & SPECIALIZED (8)
  // =========================================================================
  createSchool({
    id: 'yabatech',
    shortName: 'YABATECH',
    fullName: 'Yaba College of Technology, Lagos',
    group: 'POLYTECHNIC',
    state: 'Lagos State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'ND screening / CBT aggregate test covering English, Maths, and Current Affairs (150+ JAMB).',
    generalJambCutOff: 150,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'poly-ibadan',
    shortName: 'The Polytechnic Ibadan',
    fullName: 'The Polytechnic, Ibadan',
    group: 'POLYTECHNIC',
    state: 'Oyo State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'Campus/Online Post-UTME CBT test for ND Full-Time applicants across all schools.',
    generalJambCutOff: 150,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'fedpoly-ilaro',
    shortName: 'Federal Polytechnic Ilaro',
    fullName: 'Federal Polytechnic, Ilaro',
    group: 'POLYTECHNIC',
    state: 'Ogun State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'Online O-Level + UTME screening or CBT as announced by Management.',
    generalJambCutOff: 150,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'auchi-poly',
    shortName: 'Auchi Poly',
    fullName: 'Auchi Polytechnic, Auchi',
    group: 'POLYTECHNIC',
    state: 'Edo State',
    screeningType: 'HYBRID',
    yearlyPolicyNote: 'ND Admission screening based on UTME subjects, O-Level upload & aptitude verification.',
    generalJambCutOff: 150,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'fedpoly-nekede',
    shortName: 'Federal Polytechnic Nekede',
    fullName: 'Federal Polytechnic, Nekede (Owerri)',
    group: 'POLYTECHNIC',
    state: 'Imo State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online Post-UTME ND screening portal checking UTME & O-Level passes.',
    generalJambCutOff: 150,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'fedpoly-ado',
    shortName: 'Federal Polytechnic Ado-Ekiti',
    fullName: 'Federal Polytechnic, Ado-Ekiti',
    group: 'POLYTECHNIC',
    state: 'Ekiti State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online ND screening using UTME subject scores & O-Level grades.',
    generalJambCutOff: 140,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'kadpoly',
    shortName: 'KADPOLY',
    fullName: 'Kaduna Polytechnic, Kaduna',
    group: 'POLYTECHNIC',
    state: 'Kaduna State',
    screeningType: 'SCREENING',
    yearlyPolicyNote: 'Online & physical ND screening based on JAMB score and 5 O-Level credits.',
    generalJambCutOff: 140,
    examDurationMinutes: 20,
  }),
  createSchool({
    id: 'pti',
    shortName: 'PTI',
    fullName: 'Petroleum Training Institute, Effurun',
    group: 'POLYTECHNIC',
    state: 'Delta State',
    screeningType: 'CBT',
    yearlyPolicyNote: 'Specialized oil & gas technical entrance screening CBT (Maths, Physics, Chemistry, English).',
    generalJambCutOff: 150,
    examDurationMinutes: 25,
    isPetroleum: true,
  }),
];

export function buildExamQuestionsForSchoolCourse(
  school: PostUtmeSchool,
  course: PostUtmeCourse,
  extraBanks?: typeof POST_UTME_QUESTION_BANKS,
  maxCount = 20
): PostUtmeQuestion[] {
  const banks = extraBanks && extraBanks.length > 0 ? extraBanks : POST_UTME_QUESTION_BANKS;
  const collected: PostUtmeQuestion[] = [...school.pastQuestions];
  const seenIds = new Set(collected.map((q) => q.id));

  for (const bankId of course.recommendedBankIds) {
    const bank = banks.find((b) => b.id === bankId);
    if (!bank) continue;
    for (const q of bank.questions) {
      if (!seenIds.has(q.id)) {
        seenIds.add(q.id);
        collected.push(q);
      }
    }
  }

  // Top up from remaining banks if needed
  for (const bank of banks) {
    for (const q of bank.questions) {
      if (!seenIds.has(q.id)) {
        seenIds.add(q.id);
        collected.push(q);
      }
    }
  }

  return collected.slice(0, maxCount);
}

export function getAllPastQuestionsForSchool(
  school: PostUtmeSchool,
  course?: PostUtmeCourse | null,
  extraBanks?: typeof POST_UTME_QUESTION_BANKS
): PostUtmeQuestion[] {
  const targetCourse = course || school.courses[0];
  return buildExamQuestionsForSchoolCourse(school, targetCourse, extraBanks, 50);
}
