import { Question } from '../questionTypes';
import { WAEC_LIKELY_REPEATED_TAG } from './english';

export const waecGovernmentQuestions: Question[] = [
  {
    id: 8001,
    text: 'Which feature is essential to a true federal system of government?',
    options: [
      'Absence of a written constitution',
      'Constitutional division of powers between central and component units',
      'Fusion of executive and judiciary in one ruler',
      'Single-tier local administration only'
    ],
    correctAnswer: 1,
    topic: 'Federalism',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Federalism divides sovereign powers constitutionally across exclusive, concurrent, and residual lists.',
    speedTactic: 'Division of powers in a written, rigid constitution = Federalism.',
  },
  {
    id: 8002,
    text: 'In the pre-colonial Oyo Empire, which council of chiefs served as the kingmaker and checked the powers of the Alaafin?',
    options: ['Ogboni', 'Oyomesi', 'Ekpe', 'Uzama'],
    correctAnswer: 1,
    topic: 'Pre-Colonial Administration in Nigeria',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'The Oyomesi (headed by the Bashorun) acted as cabinet and checked the Alaafin, while the Ogboni mediated.',
    speedTactic: 'Oyo -> Oyomesi (headed by Bashorun); Benin -> Uzama.',
  },
  {
    id: 8003,
    text: 'Which Nigerian constitution formally introduced federalism with three regions (North, West, East)?',
    options: [
      'Clifford Constitution of 1922',
      'Richards Constitution of 1946',
      'Macpherson Constitution of 1951',
      'Lyttleton Constitution of 1954'
    ],
    correctAnswer: 3,
    topic: 'Constitutional Development in Nigeria',
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'The 1954 Lyttleton Constitution established true federalism in Nigeria, while Clifford 1922 introduced the elective principle.',
    speedTactic: '1922 = Elective principle; 1946 = Regionalism; 1954 = True Federalism.',
  },
  {
    id: 8004,
    text: 'The British policy of Indirect Rule succeeded most prominently in Northern Nigeria because of:',
    options: [
      'Absence of any taxation system',
      'Well-organized centralized emirate administrative and tax structure',
      'Complete lack of traditional rulers',
      'Widespread use of warrant chiefs'
    ],
    correctAnswer: 1,
    topic: 'Colonial Administration',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Lord Lugard utilized the existing centralized Hausa-Fulani emirate hierarchy and tax system for Indirect Rule.',
    speedTactic: 'North = Centralized Emirates (high success); East = Warrant Chiefs (Aba Women\'s Riot).',
  },
  {
    id: 8005,
    text: 'The primary purpose of the principle of Separation of Powers as propounded by Montesquieu is to:',
    options: [
      'Increase election campaign expenses',
      'Prevent tyranny and protect citizens\' liberty through checks and balances',
      'Eliminate opposition parties from parliament',
      'Give the judiciary power to collect taxes'
    ],
    correctAnswer: 1,
    topic: 'Principles of Government',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Separating executive, legislative, and judicial powers prevents concentration of authority and protects freedom.',
    speedTactic: 'Separation of powers = prevent dictatorship / protect liberty.',
  },
  {
    id: 8006,
    text: 'Which Nigerian military regime created the first 12 states in 1967?',
    options: [
      'Major-General Aguiyi-Ironsi',
      'General Yakubu Gowon',
      'General Murtala Mohammed',
      'General Ibrahim Babangida'
    ],
    correctAnswer: 1,
    topic: 'Military Rule in Nigeria',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'General Yakubu Gowon divided Nigeria\'s four regions into 12 states in May 1967; Murtala increased it to 19 in 1976.',
    speedTactic: '12 states (1967) = Gowon; 19 states (1976) = Murtala.',
  },
  {
    id: 8007,
    text: 'Unlike a pressure group, the main objective of a political party is to:',
    options: [
      'Win elections and control the machinery of government',
      'Protect trade union wages without contesting elections',
      'Organize charitable community sanitation',
      'Draft judicial court judgments'
    ],
    correctAnswer: 0,
    topic: 'Political Parties & Pressure Groups',
    difficulty: 'Easy',
    explanation: 'Political parties contest elections to form government, whereas pressure groups seek to influence policy from outside.',
    speedTactic: 'Political party = capture power; Pressure group = influence policy.',
  },
  {
    id: 8008,
    text: 'Where is the headquarters of the Economic Community of West African States (ECOWAS) located?',
    options: ['Accra, Ghana', 'Abuja, Nigeria', 'Dakar, Senegal', 'Lomé, Togo'],
    correctAnswer: 1,
    topic: 'International Organizations',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'ECOWAS (founded by the 1975 Treaty of Lagos) has its Commission headquarters in Abuja, Nigeria.',
    speedTactic: 'ECOWAS HQ = Abuja; African Union HQ = Addis Ababa.',
  },
  {
    id: 8009,
    text: 'In a parliamentary system of government, the Prime Minister is:',
    options: [
      'Head of State only',
      'Both Head of Government and leader of the majority party in parliament',
      'Appointed permanently by the Supreme Court',
      'Forbidden from sitting in the legislature'
    ],
    correctAnswer: 1,
    topic: 'Systems of Government',
    difficulty: 'Medium',
    explanation: 'In a parliamentary system (like Britain and Nigeria\'s First Republic), the Prime Minister is Head of Government and a member of parliament.',
    speedTactic: 'Parliamentary = Prime Minister (Head of Govt) + Ceremonial President/Monarch (Head of State).',
  },
  {
    id: 8010,
    text: 'The 1929 Aba Women\'s Riot in Eastern Nigeria was sparked mainly by:',
    options: [
      'Disputes over railway ticket prices',
      'Fear of direct taxation of women under the Warrant Chief system',
      'Demand for immediate independence in 1930',
      'Opposition to cocoa pricing'
    ],
    correctAnswer: 1,
    topic: 'Colonialism & Nationalism',
    difficulty: 'Easy',
    explanation: 'Women in Eastern Nigeria protested against rumoured taxation and abuses by colonial Warrant Chiefs.',
    speedTactic: '1929 Aba Women\'s Riot = protest against taxation & Warrant Chiefs.',
  },
];
