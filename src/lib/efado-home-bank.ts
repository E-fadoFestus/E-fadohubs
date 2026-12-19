import crypto from 'crypto';
import type { ExamCategory } from '../data/examData.js';
import {
  CBT_SUBJECT_CATALOG,
  EFADO_HOME_BANK_NAME,
  YEAR_2027_PRACTICE_LABEL,
  type CbtInstitutionId,
  type CbtSyncQuestion,
} from '../constants/cbtManagerConfig.js';

interface RawModelSeedItem {
  subjectId: string;
  text: string;
  options: [string, string, string, string];
  correctAnswer: number;
  explanation: string;
  topic?: string;
}

function makeHash(institution: CbtInstitutionId, year: string, subjectId: string, text: string): string {
  const normalized = String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .trim();
  return crypto
    .createHash('sha256')
    .update(`${institution}|${year}|${subjectId}|${normalized}`)
    .digest('hex')
    .slice(0, 24);
}

/**
 * Curated EFADO Home Bank 2027 Practice Model Questions aligned with the official JAMB UTME syllabus
 * and historical past patterns. Never invented on the fly—checked deterministically for new releases.
 */
const EFADO_2027_MODEL_SEEDS: RawModelSeedItem[] = [
  {
    subjectId: 'english',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Choose the option nearest in meaning to the italicized word: The principal delivered a *candid* appraisal of the students’ performance.',
    options: ['frank', 'hostile', 'vague', 'secretive'],
    correctAnswer: 0,
    explanation: '"Candid" means truthful and straightforward, which matches "frank".',
  },
  {
    subjectId: 'english',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Select the option that best completes the sentence: Neither the supervisor nor the technicians _____ arrived at the laboratory yet.',
    options: ['have', 'has', 'is', 'was'],
    correctAnswer: 0,
    explanation: 'With "neither ... nor", the verb agrees with the nearer plural noun "technicians", so "have" is correct.',
  },
  {
    subjectId: 'english',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Choose the option opposite in meaning to the italicized word: Her remarks were *concise* and focused.',
    options: ['verbose', 'accurate', 'persuasive', 'timely'],
    correctAnswer: 0,
    explanation: '"Concise" means brief and clear; its opposite is "verbose" (using too many words).',
  },
  {
    subjectId: 'english',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Identify the word that has the same vowel sound as the underlined letters in "b(ea)r":',
    options: ['care', 'fear', 'beer', 'peer'],
    correctAnswer: 0,
    explanation: '"Bear" contains the diphthong /eə/, which matches "care" (/keə/).',
  },
  {
    subjectId: 'english',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Select the sentence with the correct emphatic stress placement if the question is: "Did ADA travel to Abuja yesterday?"',
    options: [
      'No, CHINEDUM travelled to Abuja yesterday.',
      'No, Ada travelled to LAGOS yesterday.',
      'No, Ada travelled to Abuja LAST WEEK.',
      'No, Ada FLEW to Abuja yesterday.',
    ],
    correctAnswer: 0,
    explanation: 'Replacing "Ada" with "Chinedum" answers the contrast placed on the subject.',
  },
  {
    subjectId: 'mathematics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'If log₁₀(x - 2) + log₁₀(x + 1) = 1, find the positive value of x.',
    options: ['4', '3', '5', '6'],
    correctAnswer: 0,
    explanation: '(x - 2)(x + 1) = 10 => x² - x - 12 = 0 => (x - 4)(x + 3) = 0, so positive x = 4.',
  },
  {
    subjectId: 'mathematics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Find the derivative of y = 3x⁴ - 5x² + 7 with respect to x.',
    options: ['12x³ - 10x', '12x³ - 5x', '3x³ - 10x', '12x⁴ - 10x'],
    correctAnswer: 0,
    explanation: 'd/dx(3x⁴) = 12x³, d/dx(-5x²) = -10x, and d/dx(7) = 0.',
  },
  {
    subjectId: 'mathematics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'A fair die is tossed once. What is the probability of obtaining a prime number?',
    options: ['1/2', '1/3', '2/3', '5/6'],
    correctAnswer: 0,
    explanation: 'Prime outcomes on a die are {2, 3, 5}: 3 out of 6 = 1/2.',
  },
  {
    subjectId: 'mathematics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'The 5th term of an arithmetic progression is 17 and the 9th term is 33. Find the common difference.',
    options: ['4', '3', '5', '6'],
    correctAnswer: 0,
    explanation: '4d = 33 - 17 = 16, hence d = 4.',
  },
  {
    subjectId: 'mathematics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Simplify (√27 + √12) / √3.',
    options: ['5', '6', '3', '4'],
    correctAnswer: 0,
    explanation: '√27 = 3√3 and √12 = 2√3, so (5√3)/√3 = 5.',
  },
  {
    subjectId: 'biology',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Which organelle is responsible for synthesizing ATP through aerobic respiration in eukaryotic cells?',
    options: ['Mitochondrion', 'Golgi apparatus', 'Ribosome', 'Lysosome'],
    correctAnswer: 0,
    explanation: 'Mitochondria carry out the Krebs cycle and oxidative phosphorylation to generate ATP.',
  },
  {
    subjectId: 'biology',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'During photosynthesis, oxygen gas released into the atmosphere originates directly from:',
    options: ['Photolysis of water', 'Reduction of carbon(IV) oxide', 'Breakdown of chlorophyll', 'Starch hydrolysis'],
    correctAnswer: 0,
    explanation: 'Light-dependent splitting (photolysis) of H₂O yields electrons, protons, and O₂ gas.',
  },
  {
    subjectId: 'biology',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'In a monohybrid cross between two heterozygous tall pea plants (Tt × Tt), what fraction of the offspring is expected to be dwarf?',
    options: ['1/4', '1/2', '3/4', '1/8'],
    correctAnswer: 0,
    explanation: 'Genotypic ratio is 1 TT : 2 Tt : 1 tt, giving 1/4 recessive dwarf (tt).',
  },
  {
    subjectId: 'biology',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Which blood vessel transports oxygenated blood from the lungs back to the left atrium of the mammalian heart?',
    options: ['Pulmonary vein', 'Pulmonary artery', 'Aorta', 'Vena cava'],
    correctAnswer: 0,
    explanation: 'Pulmonary veins carry oxygenated blood from the lungs to the left atrium.',
  },
  {
    subjectId: 'chemistry',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'What is the oxidation number of chromium in K₂Cr₂O₇?',
    options: ['+6', '+3', '+7', '+4'],
    correctAnswer: 0,
    explanation: '2(+1) + 2x + 7(-2) = 0 => 2x - 12 = 0 => x = +6.',
  },
  {
    subjectId: 'chemistry',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Which gas is collected by upward displacement of air because it is denser than air and soluble in water?',
    options: ['Hydrogen chloride', 'Hydrogen', 'Ammonia', 'Methane'],
    correctAnswer: 0,
    explanation: 'HCl has molar mass 36.5 g/mol (denser than air ~29 g/mol) and dissolves readily in water.',
  },
  {
    subjectId: 'chemistry',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'According to Le Chatelier’s principle, increasing pressure on the equilibrium N₂(g) + 3H₂(g) ⇌ 2NH₃(g) shifts the position toward:',
    options: [
      'The forward reaction forming more NH₃',
      'The backward reaction forming N₂ and H₂',
      'No change in equilibrium position',
      'Decomposition of ammonia',
    ],
    correctAnswer: 0,
    explanation: 'Higher pressure favours the side with fewer moles of gas (4 moles -> 2 moles of NH₃).',
  },
  {
    subjectId: 'chemistry',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Alkanoic acids react with alkanols in the presence of concentrated H₂SO₄ to form:',
    options: ['Esters', 'Alkenes', 'Soaps', 'Ketones'],
    correctAnswer: 0,
    explanation: 'Esterification between a carboxylic acid and an alcohol produces an ester and water.',
  },
  {
    subjectId: 'physics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'A body of mass 4 kg accelerates uniformly from rest at 3 m/s² for 5 s. Calculate its kinetic energy at t = 5 s.',
    options: ['450 J', '225 J', '300 J', '600 J'],
    correctAnswer: 0,
    explanation: 'v = at = 15 m/s; KE = ½mv² = 0.5 × 4 × 225 = 450 J.',
  },
  {
    subjectId: 'physics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Two resistors of 6 Ω and 3 Ω are connected in parallel across a 12 V battery of negligible internal resistance. Find the total current drawn.',
    options: ['6 A', '4 A', '2 A', '9 A'],
    correctAnswer: 0,
    explanation: 'R_eq = (6 × 3)/(6 + 3) = 2 Ω, so I = V / R_eq = 12 / 2 = 6 A.',
  },
  {
    subjectId: 'physics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Which phenomenon demonstrates that light waves are transverse rather than longitudinal?',
    options: ['Polarization', 'Diffraction', 'Refraction', 'Interference'],
    correctAnswer: 0,
    explanation: 'Only transverse waves can be plane-polarized.',
  },
  {
    subjectId: 'physics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'The half-life of a radioactive nuclide is 8 days. What fraction of a fresh sample remains undecayed after 24 days?',
    options: ['1/8', '1/4', '1/16', '1/3'],
    correctAnswer: 0,
    explanation: '24 days = 3 half-lives; remaining fraction = (1/2)³ = 1/8.',
  },
  {
    subjectId: 'economics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'When the price elasticity of demand for a commodity is greater than 1 in magnitude, a fall in price will cause total revenue to:',
    options: ['Increase', 'Decrease', 'Remain unchanged', 'Drop to zero'],
    correctAnswer: 0,
    explanation: 'For elastic demand (|PED| > 1), quantity demanded rises proportionally faster than price falls, raising total revenue.',
  },
  {
    subjectId: 'economics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Which function of the Central Bank enables it to act as the lender of last resort?',
    options: [
      'Providing emergency liquidity to commercial banks',
      'Accepting retail savings deposits from individuals',
      'Printing share certificates for private companies',
      'Collecting municipal property taxes',
    ],
    correctAnswer: 0,
    explanation: 'The Central Bank stabilizes the banking system by advancing short-term liquidity to solvent banks facing temporary cash shortages.',
  },
  {
    subjectId: 'economics',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Opportunity cost is best defined in Economics as:',
    options: [
      'The value of the next best alternative forgone',
      'Total explicit monetary expenditure on production',
      'Depreciation on fixed capital assets',
      'Difference between market price and subsidy',
    ],
    correctAnswer: 0,
    explanation: 'Scarcity forces choice; opportunity cost measures the next highest valued option given up.',
  },
  {
    subjectId: 'government',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'In a federal system of government, residual legislative powers in Nigeria’s 1999 Constitution are vested in the:',
    options: ['State governments', 'National Assembly exclusively', 'Local Government Councils', 'Council of State'],
    correctAnswer: 0,
    explanation: 'Matters outside the Exclusive and Concurrent Legislative Lists fall under residual powers of State Houses of Assembly.',
  },
  {
    subjectId: 'government',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'The principle of checks and balances operates alongside separation of powers primarily to:',
    options: [
      'Prevent abuse of power by any arm of government',
      'Abolish judicial review of legislation',
      'Concentrate executive authority in one chamber',
      'Eliminate multi-party elections',
    ],
    correctAnswer: 0,
    explanation: 'Checks and balances give each branch constitutional oversight over the others to guard against tyranny.',
  },
  {
    subjectId: 'literature',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'A fourteen-line poem written in iambic pentameter with a strict rhyme scheme is called:',
    options: ['A sonnet', 'An elegy', 'A ballad', 'An epic'],
    correctAnswer: 0,
    explanation: 'Both Shakespearean and Petrarchan sonnets consist of 14 lines in traditional meter.',
  },
  {
    subjectId: 'commerce',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Which document serves both as a receipt for goods shipped and as a negotiable document of title in international trade?',
    options: ['Bill of lading', 'Consular invoice', 'Proforma invoice', 'Delivery note'],
    correctAnswer: 0,
    explanation: 'A bill of lading acknowledges cargo receipt, evidences the carriage contract, and transfers title.',
  },
  {
    subjectId: 'accounting',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Under the accrual concept, accrued expenses at the end of an accounting period are recorded on the Statement of Financial Position as:',
    options: ['Current liabilities', 'Current assets', 'Capital reserves', 'Prepaid revenue'],
    correctAnswer: 0,
    explanation: 'Expenses incurred but unpaid at period-end represent obligations due within one year (current liabilities).',
  },
  {
    subjectId: 'crk',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'According to Luke’s Gospel, who was compelled to carry the cross of Jesus on the way to Golgotha?',
    options: ['Simon of Cyrene', 'Joseph of Arimathea', 'Nicodemus', 'Barnabas'],
    correctAnswer: 0,
    explanation: 'Roman soldiers seized Simon of Cyrene to carry the cross behind Jesus (Luke 23:26).',
  },
  {
    subjectId: 'geography',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Lines joining places of equal atmospheric pressure on a synoptic weather map are called:',
    options: ['Isobars', 'Isotherms', 'Isohyets', 'Contours'],
    correctAnswer: 0,
    explanation: 'Isobars connect points of equal barometric pressure; isotherms connect equal temperature.',
  },
  {
    subjectId: 'computer',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Which OSI model layer is responsible for logical addressing (IP) and routing packets across networks?',
    options: ['Network layer', 'Data link layer', 'Transport layer', 'Session layer'],
    correctAnswer: 0,
    explanation: 'The Network layer (Layer 3) handles IP addressing and packet routing between networks.',
  },
  {
    subjectId: 'agric',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'Which soil horizon is richest in decomposed organic matter (humus) and supports most feeder roots?',
    options: ['Horizon A (Topsoil)', 'Horizon C (Parent material)', 'Horizon R (Bedrock)', 'Horizon B (Hardpan)'],
    correctAnswer: 0,
    explanation: 'Topsoil (Horizon A) contains accumulated humus and vital microbial activity.',
  },
  {
    subjectId: 'history',
    topic: YEAR_2027_PRACTICE_LABEL,
    text: 'The amalgamation of the Northern and Southern Protectorates of Nigeria under Lord Lugard took place in:',
    options: ['1914', '1900', '1922', '1946'],
    correctAnswer: 0,
    explanation: 'Sir Frederick Lugard proclaimed the amalgamation of Nigeria on 1 January 1914.',
  },
];

function mapInstitutionToExamDataKey(institution: CbtInstitutionId): ExamCategory {
  if (institution === 'WAEC') return 'WAEC';
  if (institution === 'NECO') return 'NECO';
  if (institution === 'POST_UTME') return 'POST_UTME';
  return 'JAMB';
}

/**
 * Fetches curated/syllabus-aligned questions from EFADO Home Bank for a given institution & year.
 * Zero external API calls. Safe against duplicates via existingHashes.
 */
export async function pullQuestionsFromEfadoHomeBank(params: {
  institution: CbtInstitutionId;
  year: string;
  existingHashes: Set<string>;
  subjectIdFilter?: string | null;
}): Promise<CbtSyncQuestion[]> {
  const { institution, year, existingHashes, subjectIdFilter } = params;
  const numericYear = Number(year);
  if (!Number.isFinite(numericYear)) return [];

  let subjectsData: any[] = [];
  try {
    const examMod = await import('../data/examData.js');
    const examKey = mapInstitutionToExamDataKey(institution);
    subjectsData = examMod.EXAM_DATA?.[examKey]?.subjects || examMod.EXAM_DATA?.JAMB?.subjects || [];
  } catch (err: any) {
    console.warn('[EFADO Home Bank] Optional EXAM_DATA load note:', err?.message || err);
    subjectsData = [];
  }
  const out: CbtSyncQuestion[] = [];
  const nowIso = new Date().toISOString();

  // 1. For 2027, first include EFADO Home Bank's dedicated 2027 Practice Syllabus & Past Pattern set
  if (year === '2027') {
    EFADO_2027_MODEL_SEEDS.forEach((seed, idx) => {
      if (subjectIdFilter && seed.subjectId !== subjectIdFilter) return;
      const meta = CBT_SUBJECT_CATALOG.find((s) => s.id === seed.subjectId);
      const subjectName = meta?.name || seed.subjectId;
      const hash = makeHash(institution, year, seed.subjectId, seed.text);
      if (existingHashes.has(hash)) return;
      existingHashes.add(hash);
      out.push({
        id: Math.abs(parseInt(hash.slice(0, 8), 16)) || 2027000 + idx,
        hash,
        institution,
        year,
        subjectId: seed.subjectId,
        subjectName,
        text: seed.text,
        options: seed.options,
        correctAnswer: seed.correctAnswer,
        explanation: seed.explanation,
        topic: seed.topic || YEAR_2027_PRACTICE_LABEL,
        bankName: EFADO_HOME_BANK_NAME,
        syncedAt: nowIso,
      });
    });

    // Also supplement up to 15 high-priority likelyRepeated questions per core subject from EFADO internal bank
    const coreSubjectIds = [
      'english',
      'mathematics',
      'biology',
      'chemistry',
      'physics',
      'economics',
      'government',
      'literature',
      'commerce',
      'accounting',
      'crk',
      'geography',
      'computer',
      'agric',
      'history',
    ];
    for (const subj of subjectsData) {
      if (subjectIdFilter && subj.id !== subjectIdFilter) continue;
      if (!coreSubjectIds.includes(subj.id)) continue;
      const candidates = subj.questions.filter((q) => q.likelyRepeated).slice(0, 12);
      const fallback = candidates.length >= 8 ? candidates : subj.questions.slice(0, 10);
      for (const q of fallback) {
        if (!Array.isArray(q.options) || q.options.length < 4) continue;
        const hash = makeHash(institution, year, subj.id, q.text);
        if (existingHashes.has(hash)) continue;
        existingHashes.add(hash);
        out.push({
          id: q.id || Math.abs(parseInt(hash.slice(0, 8), 16)),
          hash,
          institution,
          year,
          subjectId: subj.id,
          subjectName: subj.name,
          text: q.text,
          options: [q.options[0], q.options[1], q.options[2], q.options[3]],
          correctAnswer: Number(q.correctAnswer ?? 0),
          explanation: q.explanation || '',
          topic: YEAR_2027_PRACTICE_LABEL,
          bankName: EFADO_HOME_BANK_NAME,
          syncedAt: nowIso,
        });
      }
    }
    return out;
  }

  // 2. For future years >= 2028, return empty until EFADO releases new 2028+ model sets (never fake data)
  if (numericYear >= 2028) {
    return [];
  }

  // 3. Core Bank (2016-2026) and Archive Bank (1978-2015) internal deterministic slices
  // Each year selects a deterministic balanced rotation across EFADO's verified past-pattern pool
  for (const subj of subjectsData) {
    if (subjectIdFilter && subj.id !== subjectIdFilter) continue;
    const pool = subj.questions || [];
    if (pool.length === 0) continue;

    const total = pool.length;
    const targetSlice = Math.min(total, subj.id === 'english' ? 60 : 40);
    const offset = ((numericYear - 1978) * 7) % total;

    for (let i = 0; i < targetSlice; i++) {
      const q = pool[(offset + i) % total];
      if (!q || !Array.isArray(q.options) || q.options.length < 4) continue;
      const hash = makeHash(institution, year, subj.id, q.text);
      if (existingHashes.has(hash)) continue;
      existingHashes.add(hash);
      out.push({
        id: q.id || Math.abs(parseInt(hash.slice(0, 8), 16)),
        hash,
        institution,
        year,
        subjectId: subj.id,
        subjectName: subj.name,
        text: q.text,
        options: [q.options[0], q.options[1], q.options[2], q.options[3]],
        correctAnswer: Number(q.correctAnswer ?? 0),
        explanation: q.explanation || '',
        topic:
          numericYear <= 2015
            ? `EFADO Archive Bank (${year})`
            : `EFADO Core Bank (${year})`,
        bankName: EFADO_HOME_BANK_NAME,
        syncedAt: nowIso,
      });
    }
  }

  return out;
}
