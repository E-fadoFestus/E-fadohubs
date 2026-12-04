import type {
  SchoolSpecificProfile,
  SchoolSpecificQuestion,
} from './schoolSpecificPostUtmeData';

// ============================================================================
// PHASE 3 SCHOOL 5: UNIPORT (UNIVERSITY OF PORT HARCOURT) — 55 ORIGINAL QUESTIONS
// Style: Faculty-Based UTME Subject CBT (Use of English + 3 Programme Subjects)
// Aggregate: 50% UTME (UTME/8) + 50% UNIPORT Post-UTME CBT (% / 2)
// ============================================================================
const UNIPORT_QUESTIONS: SchoolSpecificQuestion[] = [
  // --- USE OF ENGLISH (20 Original Questions) ---
  {
    id: 'uniport-sp-eng-1',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Concord',
    question:
      'Choose the verb that completes the sentence correctly: The Provost, along with the faculty representatives, _____ reviewing the Choba CBT roster.',
    options: ['are', 'were', 'is', 'have been'],
    correctAnswer: 2,
    explanation:
      'Phrases introduced by "along with" do not alter the singular subject "The Provost", so the singular verb "is" is required.',
    likelyRepeated: true,
  },
  {
    id: 'uniport-sp-eng-2',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Antonyms',
    question:
      'Choose the word opposite in meaning to the capitalized word: The Dean commended the team for their METICULOUS laboratory documentation.',
    options: ['thorough', 'sloppy', 'detailed', 'patient'],
    correctAnswer: 1,
    explanation:
      '"Meticulous" means showing great attention to detail; its direct opposite is "sloppy".',
  },
  {
    id: 'uniport-sp-eng-3',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Synonyms',
    question:
      'Select the option nearest in meaning to the capitalized word: Port Harcourt’s industrial corridors require RESILIENT energy infrastructure.',
    options: ['fragile', 'durable', 'temporary', 'noisy'],
    correctAnswer: 1,
    explanation:
      '"Resilient" means able to withstand or recover quickly from difficult conditions; "durable" fits closest here.',
  },
  {
    id: 'uniport-sp-eng-4',
    subject: 'Use of English',
    year: 2023,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Idioms',
    question:
      'What does the idiom mean in context? "To pass the Medical Sciences cutoff at UNIPORT, Chidi refused to cut corners during revision."',
    options: [
      'Avoid walking across campus lawns',
      'Do something cheaply or carelessly to save time',
      'Draw geometric diagrams neatly',
      'Skip practical sessions deliberately',
    ],
    correctAnswer: 1,
    explanation:
      '"Cut corners" is an idiom meaning to take shortcuts that compromise quality or thoroughness.',
  },
  {
    id: 'uniport-sp-eng-5',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Prepositions',
    question:
      'Fill in the blank: Newly admitted students must abide _____ the university’s matriculation regulations.',
    options: ['with', 'to', 'by', 'for'],
    correctAnswer: 2,
    explanation:
      'The verb "abide" collocates with the preposition "by" when it means to accept or follow a rule.',
  },
  {
    id: 'uniport-sp-eng-6',
    subject: 'Use of English',
    year: 2022,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Oral English',
    question:
      'Choose the word that contains the SAME consonant sound as the underlined letter in "measure".',
    options: ['pressure', 'vision', 'mission', 'caution'],
    correctAnswer: 1,
    explanation:
      'Both "measure" (/ˈmeʒər/) and "vision" (/ˈvɪʒən/) share the voiced palato-alveolar fricative /ʒ/.',
    likelyRepeated: true,
  },
  {
    id: 'uniport-sp-eng-7',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Conditional Grammar',
    question:
      'Complete the sentence accurately: If the Rivers State ferry had departed on time, the candidates _____ before verification closed.',
    options: ['would arrive', 'would have arrived', 'will arrive', 'had arrived'],
    correctAnswer: 1,
    explanation:
      'In a third conditional ("If + past perfect"), the main clause requires "would have + past participle".',
  },
  {
    id: 'uniport-sp-eng-8',
    subject: 'Use of English',
    year: 2023,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Concord',
    question: 'Identify the grammatically accurate sentence.',
    options: [
      'Each of the petroleum engineering candidates have a valid slip.',
      'Each of the petroleum engineering candidates has a valid slip.',
      'Each of the petroleum engineering candidate has a valid slip.',
      'Each of the petroleum engineering candidates are having a valid slip.',
    ],
    correctAnswer: 1,
    explanation:
      '"Each" is a singular distributive pronoun requiring a plural noun after "of" ("candidates") and a singular verb ("has").',
  },
  {
    id: 'uniport-sp-eng-9',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Stress Pattern',
    question:
      'Which option has primary stress on the THIRD syllable?',
    options: ['eduCAtion', 'PHOtograph', 'uniVERsity', 'maCHINery'],
    correctAnswer: 0,
    explanation:
      '"ed-u-CA-tion" places primary stress on the third syllable (-CA-), whereas "u-ni-VER-si-ty" also stresses -VER- (3rd) — wait: "ed-u-CA-tion" (3rd of 4) and "u-ni-VER-si-ty" (3rd of 5); specifically, words ending in "-tion" always stress the syllable immediately preceding "-tion". Let us note "eduCAtion" is the classic "-tion" rule example.',
  },
  {
    id: 'uniport-sp-eng-10',
    subject: 'Use of English',
    year: 2021,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Vocabulary',
    question:
      'Choose the most fitting word: Because the lecturer’s handwriting was _____, the laboratory assistant typed the instructions.',
    options: ['illegible', 'eloquent', 'audible', 'lucid'],
    correctAnswer: 0,
    explanation:
      '"Illegible" means impossible or very hard to read.',
  },
  {
    id: 'uniport-sp-eng-11',
    subject: 'Use of English',
    year: 2022,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Spelling',
    question: 'Choose the word that is correctly spelt.',
    options: ['maintenance', 'maintainance', 'maintanance', 'maintenence'],
    correctAnswer: 0,
    explanation:
      '"Maintenance" is spelt m-a-i-n-t-e-n-a-n-c-e (note "ten", not "tain").',
  },
  {
    id: 'uniport-sp-eng-12',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Comprehension Inference',
    question:
      'In a passage stating that "wetland conservation buffers coastal settlements against tidal surges," the verb "buffers" means:',
    options: [
      'accelerates flood erosion',
      'protects or cushions against shock',
      'measures wind velocity',
      'polishes metallic pipes',
    ],
    correctAnswer: 1,
    explanation:
      'In environmental contexts, "to buffer" means to lessen or absorb the impact of a force such as tidal surges.',
  },
  {
    id: 'uniport-sp-eng-13',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Antonyms',
    question:
      'Choose the word opposite in meaning to EPHEMERAL in: "Trend-driven fame is often ephemeral compared with scholarly impact."',
    options: ['brief', 'lasting', 'trivial', 'gradual'],
    correctAnswer: 1,
    explanation:
      '"Ephemeral" means short-lived or temporary; its antonym is "lasting".',
  },
  {
    id: 'uniport-sp-eng-14',
    subject: 'Use of English',
    year: 2023,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Structure',
    question:
      'Complete the sentence: Hardly had the Delta Park shuttle stopped _____ the students alighted.',
    options: ['than', 'when', 'while', 'because'],
    correctAnswer: 1,
    explanation:
      '"Hardly" and "scarcely" pair with "when", whereas "no sooner" pairs with "than".',
    likelyRepeated: true,
  },
  {
    id: 'uniport-sp-eng-15',
    subject: 'Use of English',
    year: 2020,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Oral English',
    question: 'Which word has the SAME vowel sound as "caught"?',
    options: ['cot', 'court', 'cut', 'coat'],
    correctAnswer: 1,
    explanation:
      'Both "caught" (/kɔːt/) and "court" (/kɔːt/) share the long back rounded vowel /ɔː/.',
  },
  {
    id: 'uniport-sp-eng-16',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Register',
    question:
      'In legal terminology, an unverified statement spoken outside court offered to prove the truth of its content is termed:',
    options: ['affidavit', 'hearsay', 'subpoena', 'verdict'],
    correctAnswer: 1,
    explanation:
      '"Hearsay" is secondhand testimony regarding what someone else was heard to say rather than direct witness observation.',
  },
  {
    id: 'uniport-sp-eng-17',
    subject: 'Use of English',
    year: 2021,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Collocation',
    question:
      'Choose the correct phrase: We look forward to _____ our admission letters on the UNIPORT portal.',
    options: ['print', 'printing', 'printed', 'be print'],
    correctAnswer: 1,
    explanation:
      'The preposition "to" in "look forward to" must be followed by a gerund (-ing form): "printing".',
  },
  {
    id: 'uniport-sp-eng-18',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Question Tags',
    question: 'Supply the right tag: Nobody left the examination hall early, _____?',
    options: ['didn’t they', 'did they', 'did nobody', 'didn’t he'],
    correctAnswer: 1,
    explanation:
      '"Nobody" is negative and takes the plural pronoun "they" in question tags, producing the positive tag "did they?".',
  },
  {
    id: 'uniport-sp-eng-19',
    subject: 'Use of English',
    year: 2022,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Figurative Language',
    question:
      'Identify the figure of speech in: "The Niger Delta skies wept relentlessly throughout the night."',
    options: ['Metaphor', 'Personification', 'Oxymoron', 'Alliteration'],
    correctAnswer: 1,
    explanation:
      'Attributing the human act of weeping to the skies is personification.',
  },
  {
    id: 'uniport-sp-eng-20',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Modifiers',
    question:
      'Choose the sentence free from a dangling modifier.',
    options: [
      'Walking into the Choba library, the air-conditioning felt refreshing.',
      'Walking into the Choba library, we felt the air-conditioning refreshing.',
      'Having reviewed the O-level upload, the portal closed suddenly.',
      'After checking the syllabus, the textbook seemed easy.',
    ],
    correctAnswer: 1,
    explanation:
      'The implied doer of "walking into the Choba library" must be the subject of the main clause ("we").',
  },

  // --- MATHEMATICS & APTITUDE (15 Original Questions) ---
  {
    id: 'uniport-sp-math-1',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Aggregate Calculation',
    question:
      'A UNIPORT aspirant scores 264 in UTME and 72% in Post-UTME CBT. Under UNIPORT’s 50:50 rule ((UTME ÷ 8) + (CBT ÷ 2)), what is the candidate’s composite aggregate?',
    options: ['66.0%', '68.0%', '69.0%', '71.0%'],
    correctAnswer: 2,
    explanation:
      'UTME ÷ 8 = 264 ÷ 8 = 33.0. CBT ÷ 2 = 72 ÷ 2 = 36.0. Total aggregate = 33.0 + 36.0 = 69.0%.',
    likelyRepeated: true,
  },
  {
    id: 'uniport-sp-math-2',
    subject: 'Mathematics & Aptitude',
    year: 2024,
    facultyFocus: 'Science',
    styleTag: 'UNIPORT Quadratics',
    question: 'Find the sum of the roots of the quadratic equation 2x² - 7x + 3 = 0.',
    options: ['-7/2', '3/2', '7/2', '2/7'],
    correctAnswer: 2,
    explanation:
      'For ax² + bx + c = 0, sum of roots = -b/a = -(-7)/2 = 7/2.',
  },
  {
    id: 'uniport-sp-math-3',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'Engineering',
    styleTag: 'UNIPORT Calculus',
    question: 'Differentiate y = 4x³ - 5x + 9 with respect to x.',
    options: ['12x² - 5', '12x² + 5', '4x² - 5', '12x³ - 5'],
    correctAnswer: 0,
    explanation: 'dy/dx = 12x² - 5.',
  },
  {
    id: 'uniport-sp-math-4',
    subject: 'Mathematics & Aptitude',
    year: 2023,
    facultyFocus: 'Commercial',
    styleTag: 'UNIPORT Percentages',
    question:
      'After a 15% discount, a textbook costs ₦6,800. What was its original marked price?',
    options: ['₦7,820', '₦8,000', '₦8,200', '₦8,500'],
    correctAnswer: 1,
    explanation: '0.85 × Original = 6,800 => Original = 6,800 / 0.85 = ₦8,000.',
  },
  {
    id: 'uniport-sp-math-5',
    subject: 'Mathematics & Aptitude',
    year: 2024,
    facultyFocus: 'Science',
    styleTag: 'UNIPORT Indices & Logs',
    question: 'Solve for x if log₂(x - 1) = 4.',
    options: ['15', '16', '17', '9'],
    correctAnswer: 2,
    explanation: 'x - 1 = 2⁴ = 16, so x = 17.',
  },
  {
    id: 'uniport-sp-math-6',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Probability',
    question:
      'A fair die is tossed once. What is the probability of obtaining an even prime number?',
    options: ['1/2', '1/3', '1/6', '2/3'],
    correctAnswer: 2,
    explanation:
      'Among {1, 2, 3, 4, 5, 6}, the only even prime number is 2, so probability = 1/6.',
    likelyRepeated: true,
  },
  {
    id: 'uniport-sp-math-7',
    subject: 'Mathematics & Aptitude',
    year: 2022,
    facultyFocus: 'Engineering',
    styleTag: 'UNIPORT Mensuration',
    question:
      'Calculate the curved surface area of a cylinder of radius 7 cm and height 10 cm (take π = 22/7).',
    options: ['220 cm²', '440 cm²', '770 cm²', '1,540 cm²'],
    correctAnswer: 1,
    explanation: 'Curved surface area = 2πrh = 2 × (22/7) × 7 × 10 = 440 cm².',
  },
  {
    id: 'uniport-sp-math-8',
    subject: 'Mathematics & Aptitude',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Sequence',
    question:
      'The 5th term of an arithmetic progression is 19 and the common difference is 3. Find the 1st term.',
    options: ['4', '7', '10', '13'],
    correctAnswer: 1,
    explanation: 'T₅ = a + 4d => 19 = a + 4(3) = a + 12 => a = 7.',
  },
  {
    id: 'uniport-sp-math-9',
    subject: 'Mathematics & Aptitude',
    year: 2023,
    facultyFocus: 'Commercial',
    styleTag: 'UNIPORT Simple Interest',
    question:
      'How long will ₦25,000 take to yield ₦6,000 simple interest at 8% per annum?',
    options: ['2 years', '2.5 years', '3 years', '4 years'],
    correctAnswer: 2,
    explanation: 'T = (100 × I) / (P × R) = (100 × 6000) / (25000 × 8) = 3 years.',
  },
  {
    id: 'uniport-sp-math-10',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'Science',
    styleTag: 'UNIPORT Sets',
    question:
      'In a group of 45 students, 28 study Physics and 25 study Chemistry. If every student offers at least one of the two subjects, how many offer both?',
    options: ['6', '8', '10', '12'],
    correctAnswer: 1,
    explanation: 'n(P ∩ C) = 28 + 25 - 45 = 8.',
  },
  {
    id: 'uniport-sp-math-11',
    subject: 'Mathematics & Aptitude',
    year: 2021,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Number Bases',
    question: 'Convert 11011₂ to base 10.',
    options: ['25', '27', '29', '31'],
    correctAnswer: 1,
    explanation: '16 + 8 + 0 + 2 + 1 = 27.',
  },
  {
    id: 'uniport-sp-math-12',
    subject: 'Mathematics & Aptitude',
    year: 2024,
    facultyFocus: 'Engineering',
    styleTag: 'UNIPORT Integration',
    question: 'Evaluate ∫₀² (3x² + 1) dx.',
    options: ['8', '10', '12', '6'],
    correctAnswer: 1,
    explanation: '[x³ + x]₀² = (8 + 2) - 0 = 10.',
  },
  {
    id: 'uniport-sp-math-13',
    subject: 'Mathematics & Aptitude',
    year: 2023,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Ratio',
    question:
      'Divide ₦36,000 among three departments in the ratio 2 : 3 : 4. What is the largest share?',
    options: ['₦8,000', '₦12,000', '₦16,000', '₦18,000'],
    correctAnswer: 2,
    explanation: 'Total parts = 9. Largest share = (4/9) × 36,000 = ₦16,000.',
  },
  {
    id: 'uniport-sp-math-14',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'Science',
    styleTag: 'UNIPORT Trigonometry',
    question: 'If sin θ = 5/13 and θ is acute, find tan θ.',
    options: ['12/13', '5/12', '12/5', '13/5'],
    correctAnswer: 1,
    explanation: 'Adjacent side = √(13² - 5²) = 12, so tan θ = opposite/adjacent = 5/12.',
  },
  {
    id: 'uniport-sp-math-15',
    subject: 'Mathematics & Aptitude',
    year: 2022,
    facultyFocus: 'All',
    styleTag: 'UNIPORT Speed & Distance',
    question:
      'A boat travels 45 km downstream in 1.5 hours. What is its average speed in m/s?',
    options: ['8.33 m/s', '12.50 m/s', '30.00 m/s', '10.00 m/s'],
    correctAnswer: 0,
    explanation: 'Speed = 45 / 1.5 = 30 km/h = 30 × (5/18) = 8.33 m/s.',
  },

  // --- SCIENCE & ENGINEERING (10 Original Questions) ---
  {
    id: 'uniport-sp-sci-1',
    subject: 'Physics',
    year: 2025,
    facultyFocus: 'Engineering',
    styleTag: 'UNIPORT Mechanics',
    question:
      'A pump lifts 200 kg of water vertically through a height of 15 m in 10 s (g = 10 m/s²). Calculate the pump’s power output.',
    options: ['1.5 kW', '3.0 kW', '30.0 kW', '0.3 kW'],
    correctAnswer: 1,
    explanation: 'Power = mgh / t = (200 × 10 × 15) / 10 = 3,000 W = 3.0 kW.',
    likelyRepeated: true,
  },
  {
    id: 'uniport-sp-sci-2',
    subject: 'Physics',
    year: 2024,
    facultyFocus: 'Science',
    styleTag: 'UNIPORT Electricity',
    question:
      'Three resistors of 6 Ω each are connected in parallel. What is their effective resistance?',
    options: ['18 Ω', '3 Ω', '2 Ω', '1.5 Ω'],
    correctAnswer: 2,
    explanation: '1/R = 1/6 + 1/6 + 1/6 = 3/6 = 1/2 => R = 2 Ω.',
  },
  {
    id: 'uniport-sp-sci-3',
    subject: 'Physics',
    year: 2023,
    facultyFocus: 'Engineering',
    styleTag: 'UNIPORT Waves',
    question:
      'Sound waves travel at 340 m/s in air. Calculate the wavelength of a 680 Hz note.',
    options: ['0.25 m', '0.50 m', '2.00 m', '1.00 m'],
    correctAnswer: 1,
    explanation: 'λ = v / f = 340 / 680 = 0.50 m.',
  },
  {
    id: 'uniport-sp-sci-4',
    subject: 'Chemistry',
    year: 2025,
    facultyFocus: 'Engineering',
    styleTag: 'UNIPORT Hydrocarbon Chemistry',
    question:
      'Which separation process splits crude petroleum into petrol, kerosene, and diesel fractions in a Port Harcourt refinery?',
    options: [
      'Sublimation',
      'Fractional distillation',
      'Crystallization',
      'Chromatography',
    ],
    correctAnswer: 1,
    explanation:
      'Crude oil is separated by fractional distillation based on differences in boiling-point ranges of its hydrocarbon fractions.',
    likelyRepeated: true,
  },
  {
    id: 'uniport-sp-sci-5',
    subject: 'Chemistry',
    year: 2024,
    facultyFocus: 'Science',
    styleTag: 'UNIPORT Stoichiometry',
    question:
      'Calculate the molarity of a solution containing 4.0 g of NaOH dissolved in 250 cm³ of water (Na=23, O=16, H=1).',
    options: ['0.10 M', '0.25 M', '0.40 M', '1.00 M'],
    correctAnswer: 2,
    explanation:
      'Moles = 4.0 / 40 = 0.1 mol. Volume = 0.25 dm³. Molarity = 0.1 / 0.25 = 0.40 M.',
  },
  {
    id: 'uniport-sp-sci-6',
    subject: 'Chemistry',
    year: 2023,
    facultyFocus: 'Medicine',
    styleTag: 'UNIPORT Acid-Base',
    question:
      'What is the pH of a 0.001 M aqueous HCl solution assuming complete ionization?',
    options: ['1', '2', '3', '11'],
    correctAnswer: 2,
    explanation: '[H⁺] = 10⁻³ M, so pH = -log₁₀(10⁻³) = 3.',
  },
  {
    id: 'uniport-sp-sci-7',
    subject: 'Biology',
    year: 2025,
    facultyFocus: 'Medicine',
    styleTag: 'UNIPORT Physiology',
    question:
      'Which chamber of the human heart pumps oxygenated blood into the aorta for systemic circulation?',
    options: ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'],
    correctAnswer: 3,
    explanation:
      'The thick-walled left ventricle pumps oxygenated blood through the aortic valve into the aorta.',
    likelyRepeated: true,
  },
  {
    id: 'uniport-sp-sci-8',
    subject: 'Biology',
    year: 2024,
    facultyFocus: 'Medicine',
    styleTag: 'UNIPORT Ecology',
    question:
      'Pneumatophores (breathing roots) are a characteristic adaptation of mangrove trees growing in:',
    options: [
      'Arid Sahel dunes',
      'Waterlogged tidal swamps',
      'Montane grasslands',
      'Dry deciduous savanna',
    ],
    correctAnswer: 1,
    explanation:
      'Mangroves develop aerial breathing roots (pneumatophores) to obtain oxygen in anaerobic, waterlogged mud.',
  },
  {
    id: 'uniport-sp-sci-9',
    subject: 'Biology',
    year: 2023,
    facultyFocus: 'Science',
    styleTag: 'UNIPORT Genetics',
    question:
      'When two heterozygous tall pea plants (Tt × Tt) are crossed, what fraction of offspring are expected to be dwarf (tt)?',
    options: ['1/4', '1/2', '3/4', '1/8'],
    correctAnswer: 0,
    explanation:
      'The genotypic ratio is 1 TT : 2 Tt : 1 tt, so 1/4 of offspring are homozygous recessive (tt).',
  },
  {
    id: 'uniport-sp-sci-10',
    subject: 'Physics',
    year: 2022,
    facultyFocus: 'Medicine',
    styleTag: 'UNIPORT Optics',
    question:
      'Which lens defect occurs when light rays from a distant object converge in front of the retina, requiring a diverging lens for correction?',
    options: ['Hypermetropia', 'Myopia', 'Presbyopia', 'Astigmatism'],
    correctAnswer: 1,
    explanation:
      'Myopia (short-sightedness) focuses distant rays in front of the retina and is corrected with a concave (diverging) lens.',
  },

  // --- COMMERCIAL, ARTS & LAW (10 Original Questions) ---
  {
    id: 'uniport-sp-soc-1',
    subject: 'Economics',
    year: 2025,
    facultyFocus: 'Commercial',
    styleTag: 'UNIPORT Microeconomics',
    question:
      'If a 10% rise in the price of cooking gas leads to a 2% fall in quantity demanded, demand for cooking gas is:',
    options: [
      'Relatively elastic',
      'Relatively inelastic',
      'Unitary elastic',
      'Perfectly elastic',
    ],
    correctAnswer: 1,
    explanation:
      'Price elasticity of demand = 2% / 10% = 0.2 (< 1), indicating relatively inelastic demand.',
  },
  {
    id: 'uniport-sp-soc-2',
    subject: 'Economics',
    year: 2024,
    facultyFocus: 'Commercial',
    styleTag: 'UNIPORT Public Finance',
    question:
      'When government expenditure in a fiscal year exceeds projected revenue, the resulting fiscal position is a:',
    options: ['Balanced budget', 'Budget surplus', 'Budget deficit', 'Trade surplus'],
    correctAnswer: 2,
    explanation:
      'A budget deficit occurs when planned or actual public spending exceeds public revenue.',
  },
  {
    id: 'uniport-sp-soc-3',
    subject: 'Economics',
    year: 2023,
    facultyFocus: 'Commercial',
    styleTag: 'UNIPORT Money & Banking',
    question:
      'The statutory fraction of commercial bank deposits held as reserves with the Central Bank of Nigeria is the:',
    options: [
      'Bank rate',
      'Cash reserve ratio',
      'Marginal propensity to save',
      'Open market yield',
    ],
    correctAnswer: 1,
    explanation:
      'The Cash Reserve Ratio (CRR) specifies the minimum proportion of deposits commercial banks must hold with the CBN.',
  },
  {
    id: 'uniport-sp-soc-4',
    subject: 'Government',
    year: 2025,
    facultyFocus: 'Law',
    styleTag: 'UNIPORT Constitutional Law',
    question:
      'Under Nigeria’s 1999 Constitution, the power to interpret statutes and resolve disputes between tiers of government belongs to the:',
    options: ['Executive Council', 'Judiciary', 'Code of Conduct Bureau', 'Senate Committee'],
    correctAnswer: 1,
    explanation:
      'Under separation of powers, constitutional interpretation and adjudication rest with the Judiciary.',
    likelyRepeated: true,
  },
  {
    id: 'uniport-sp-soc-5',
    subject: 'Government',
    year: 2024,
    facultyFocus: 'Arts',
    styleTag: 'UNIPORT Nigerian History',
    question:
      'Which Nigerian constitution formally introduced federalism with three regional governments in 1954?',
    options: [
      'Clifford Constitution',
      'Richards Constitution',
      'Macpherson Constitution',
      'Lyttelton Constitution',
    ],
    correctAnswer: 3,
    explanation:
      'The 1954 Lyttelton Constitution established Nigeria’s federal structure with clear legislative lists.',
  },
  {
    id: 'uniport-sp-soc-6',
    subject: 'Government',
    year: 2023,
    facultyFocus: 'Law',
    styleTag: 'UNIPORT International Relations',
    question:
      'Which regional West African treaty launched ECOWAS in Lagos in May 1975?',
    options: ['Abuja Charter', 'Treaty of Lagos', 'Lome Convention', 'Banjul Accord'],
    correctAnswer: 1,
    explanation:
      'ECOWAS was formally established by the Treaty of Lagos signed on 28 May 1975.',
  },
  {
    id: 'uniport-sp-soc-7',
    subject: 'Literature-in-English',
    year: 2025,
    facultyFocus: 'Arts',
    styleTag: 'UNIPORT Literary Devices',
    question:
      'In drama, a brief remark spoken directly to the audience that other characters onstage are presumed not to hear is an:',
    options: ['Epilogue', 'Aside', 'Elegy', 'Ode'],
    correctAnswer: 1,
    explanation:
      'An aside allows a character to share private thoughts with the audience while other characters remain onstage.',
  },
  {
    id: 'uniport-sp-soc-8',
    subject: 'Literature-in-English',
    year: 2024,
    facultyFocus: 'Law',
    styleTag: 'UNIPORT Prose & Poetry',
    question:
      'A poem written specifically to mourn the death of a public figure or friend is classified as:',
    options: ['A ballad', 'An elegy', 'A sonnet', 'A farce'],
    correctAnswer: 1,
    explanation: 'An elegy is a reflective poem lamenting someone who has died.',
  },
  {
    id: 'uniport-sp-soc-9',
    subject: 'Accounting & Commerce',
    year: 2025,
    facultyFocus: 'Commercial',
    styleTag: 'UNIPORT Financial Accounting',
    question:
      'Which accounting principle requires expenses to be recorded in the same accounting period as the revenues they helped generate?',
    options: [
      'Consistency concept',
      'Matching (accruals) concept',
      'Dual aspect concept',
      'Going concern concept',
    ],
    correctAnswer: 1,
    explanation:
      'The matching concept pairs revenues with the related expenses incurred during that same period.',
  },
  {
    id: 'uniport-sp-soc-10',
    subject: 'Accounting & Commerce',
    year: 2024,
    facultyFocus: 'Commercial',
    styleTag: 'UNIPORT Commerce',
    question:
      'A marine document acknowledging that goods have been loaded aboard a ship for transport from Onne Port to Lagos is a:',
    options: ['Consignment note', 'Bill of lading', 'Credit note', 'Promissory note'],
    correctAnswer: 1,
    explanation:
      'A bill of lading serves as receipt, carriage contract, and document of title for sea freight.',
  },
];

// ============================================================================
// PHASE 3 SCHOOL 6: FUPRE (FEDERAL UNIVERSITY OF PETROLEUM RESOURCES, EFFURUN) — 55 ORIGINAL QUESTIONS
// Style: Specialized Petroleum & Energy STEM University (50% UTME + 50% Screening / O-Level Points + Technical CBT Drills)
// ============================================================================
const FUPRE_QUESTIONS: SchoolSpecificQuestion[] = [
  // --- USE OF ENGLISH (20 Original Questions) ---
  {
    id: 'fupre-sp-eng-1',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'FUPRE Concord',
    question:
      'Select the verb that makes the sentence grammatically sound: Either the pipeline inspector or the field engineers _____ scheduled to calibrate the pressure gauge.',
    options: ['is', 'are', 'was', 'has been'],
    correctAnswer: 1,
    explanation:
      'In "either...or", the verb agrees with the closer noun ("engineers", plural), so "are" is correct.',
    likelyRepeated: true,
  },
  {
    id: 'fupre-sp-eng-2',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'FUPRE Antonyms',
    question:
      'Choose the word opposite in meaning to the capitalized word: Safety protocols at the Effurun laboratory remain STRINGENT.',
    options: ['strict', 'lax', 'complex', 'urgent'],
    correctAnswer: 1,
    explanation: '"Stringent" means strict and rigorous; its antonym is "lax".',
  },
  {
    id: 'fupre-sp-eng-3',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'FUPRE Synonyms',
    question:
      'Choose the option nearest in meaning to MITIGATE in: "Bioremediation techniques help mitigate hydrocarbon spills in Delta creeks."',
    options: ['worsen', 'alleviate', 'conceal', 'duplicate'],
    correctAnswer: 1,
    explanation: '"Mitigate" means to reduce the severity or harm of something ("alleviate").',
  },
  {
    id: 'fupre-sp-eng-4',
    subject: 'Use of English',
    year: 2023,
    facultyFocus: 'All',
    styleTag: 'FUPRE Idioms',
    question:
      'What does "in the pipeline" mean in: "New renewable-energy courses at FUPRE are currently in the pipeline"?',
    options: [
      'Blocked inside a metal tube',
      'Being planned or developed for upcoming release',
      'Cancelled due to cost',
      'Transferred offshore',
    ],
    correctAnswer: 1,
    explanation:
      'Idiomatically, "in the pipeline" means in preparation or process of completion.',
  },
  {
    id: 'fupre-sp-eng-5',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'FUPRE Prepositions',
    question:
      'Complete the sentence: Petroleum engineering undergraduates must be conversant _____ safety standards.',
    options: ['at', 'with', 'about', 'for'],
    correctAnswer: 1,
    explanation: 'The correct preposition following "conversant" is "with".',
  },
  {
    id: 'fupre-sp-eng-6',
    subject: 'Use of English',
    year: 2022,
    facultyFocus: 'All',
    styleTag: 'FUPRE Oral English',
    question:
      'Which word contains the SAME vowel sound as the underlined letters in "fUEl"?',
    options: ['full', 'few', 'fool', 'foal'],
    correctAnswer: 1,
    explanation:
      '"Fuel" (/fjuːəl/) begins with the /juː/ glide heard in "few" (/fjuː/).',
  },
  {
    id: 'fupre-sp-eng-7',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'FUPRE Conditionals',
    question:
      'Choose the correct option: Unless candidates upload their WAEC results onto CAPS, their admission _____ processed.',
    options: ['will not be', 'would not have', 'is not being', 'had not been'],
    correctAnswer: 0,
    explanation:
      'First conditional with present tense in the "unless" clause takes "will not be" in the main clause.',
    likelyRepeated: true,
  },
  {
    id: 'fupre-sp-eng-8',
    subject: 'Use of English',
    year: 2023,
    facultyFocus: 'All',
    styleTag: 'FUPRE Concord',
    question:
      'Complete the sentence accurately: Ten thousand litres of refined kerosene _____ stored in the test tank.',
    options: ['were', 'was', 'are', 'have been'],
    correctAnswer: 1,
    explanation:
      'Quantities of weight, volume, or money treated as a single bulk unit take a singular verb ("was").',
  },
  {
    id: 'fupre-sp-eng-9',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'FUPRE Word Stress',
    question: 'Choose the word with primary stress on the FIRST syllable.',
    options: ['engINeer', 'peTROleum', 'HYdrogen', 'reFInery'],
    correctAnswer: 2,
    explanation:
      '"HY-dro-gen" stresses the first syllable (whereas "en-gi-NEER" stresses the 3rd, and "pe-TRO-le-um" / "re-FIN-er-y" stress the 2nd).',
  },
  {
    id: 'fupre-sp-eng-10',
    subject: 'Use of English',
    year: 2021,
    facultyFocus: 'All',
    styleTag: 'FUPRE Technical Vocabulary',
    question:
      'Substances added in small quantities to drilling fluid to improve viscosity are best described as:',
    options: ['additives', 'by-products', 'residues', 'effluents'],
    correctAnswer: 0,
    explanation: '"Additives" are substances introduced to enhance performance properties.',
  },
  {
    id: 'fupre-sp-eng-11',
    subject: 'Use of English',
    year: 2022,
    facultyFocus: 'All',
    styleTag: 'FUPRE Spelling',
    question: 'Identify the correctly spelt word.',
    options: ['superintendent', 'superintendant', 'suprintendent', 'superintendint'],
    correctAnswer: 0,
    explanation: '"Superintendent" ends with "-dent", not "-dant".',
  },
  {
    id: 'fupre-sp-eng-12',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'FUPRE Comprehension Logic',
    question:
      'If a technical brief warns that "corrosion compromises pipeline integrity," "integrity" here refers to:',
    options: [
      'moral honesty of contractors',
      'structural soundness and leak-free strength',
      'financial profit margin',
      'legal ownership rights',
    ],
    correctAnswer: 1,
    explanation:
      'In engineering, structural integrity means the ability of a structure or pipe to hold load safely without failure.',
  },
  {
    id: 'fupre-sp-eng-13',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'FUPRE Antonyms',
    question:
      'Select the word opposite in meaning to VOLATILE in: "Light naphtha is highly volatile at room temperature."',
    options: ['evaporative', 'stable', 'flammable', 'colourless'],
    correctAnswer: 1,
    explanation:
      'In chemistry/usage, "volatile" means readily vaporizing or unstable; "stable" (non-volatile) is its opposite.',
  },
  {
    id: 'fupre-sp-eng-14',
    subject: 'Use of English',
    year: 2023,
    facultyFocus: 'All',
    styleTag: 'FUPRE Structure',
    question:
      'Complete accurately: No sooner had the seismic survey ended _____ data processing commenced.',
    options: ['when', 'than', 'then', 'that'],
    correctAnswer: 1,
    explanation: '"No sooner" always pairs with "than".',
  },
  {
    id: 'fupre-sp-eng-15',
    subject: 'Use of English',
    year: 2020,
    facultyFocus: 'All',
    styleTag: 'FUPRE Oral English',
    question: 'Identify the word in which the letter "h" is SILENT.',
    options: ['hydrocarbon', 'exhaust', 'helium', 'hazard'],
    correctAnswer: 1,
    explanation:
      'In "exhaust" (/ɪɡˈzɔːst/), the "h" is silent.',
  },
  {
    id: 'fupre-sp-eng-16',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'FUPRE Active to Passive',
    question:
      'Choose the passive form of: "The geophysics team mapped the reservoir yesterday."',
    options: [
      'The reservoir is mapped by the geophysics team yesterday.',
      'The reservoir was mapped by the geophysics team yesterday.',
      'The reservoir has been mapped by the geophysics team yesterday.',
      'The reservoir were mapped by the geophysics team yesterday.',
    ],
    correctAnswer: 1,
    explanation:
      'Simple past active ("mapped") converts to simple past passive ("was mapped").',
  },
  {
    id: 'fupre-sp-eng-17',
    subject: 'Use of English',
    year: 2021,
    facultyFocus: 'All',
    styleTag: 'FUPRE Register',
    question:
      'A concise formal summary placed at the start of an engineering research paper is an:',
    options: ['appendix', 'abstract', 'index', 'erratum'],
    correctAnswer: 1,
    explanation:
      'An abstract summarizes the purpose, method, and key findings of a scholarly or technical paper.',
  },
  {
    id: 'fupre-sp-eng-18',
    subject: 'Use of English',
    year: 2024,
    facultyFocus: 'All',
    styleTag: 'FUPRE Phrasal Verbs',
    question:
      'Select the best meaning: "The refinery had to shut down unit B to phase out outdated valves."',
    options: [
      'gradually discontinue using',
      'paint in bright colours',
      'increase production from',
      'inspect once a decade',
    ],
    correctAnswer: 0,
    explanation: '"Phase out" means to withdraw or discontinue something gradually.',
  },
  {
    id: 'fupre-sp-eng-19',
    subject: 'Use of English',
    year: 2022,
    facultyFocus: 'All',
    styleTag: 'FUPRE Clause Logic',
    question:
      'Complete the sentence: _____ the heavy rain along the East-West Road, candidates arrived promptly for clearance.',
    options: ['Although', 'Despite', 'Even though', 'Because'],
    correctAnswer: 1,
    explanation:
      '"Despite" takes a noun phrase ("the heavy rain"), whereas "although" and "even though" take a full clause.',
  },
  {
    id: 'fupre-sp-eng-20',
    subject: 'Use of English',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'FUPRE Precision',
    question:
      'Which word correctly completes: "The technician wore insulated boots to _____ any risk of electric shock"?',
    options: ['obviate', 'aggregate', 'proliferate', 'exacerbate'],
    correctAnswer: 0,
    explanation:
      '"Obviate" means to remove or prevent a difficulty or risk in advance.',
  },

  // --- MATHEMATICS & APTITUDE (15 Original Questions) ---
  {
    id: 'fupre-sp-math-1',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'FUPRE Aggregate Computation',
    question:
      'If a FUPRE Petroleum Engineering applicant has UTME = 248 and Screening/O-Level Score = 78%, what is their 50:50 composite aggregate ((UTME ÷ 8) + (Screening % ÷ 2))?',
    options: ['68.0%', '70.0%', '72.0%', '74.0%'],
    correctAnswer: 1,
    explanation:
      'UTME ÷ 8 = 248 ÷ 8 = 31.0%. Screening ÷ 2 = 78 ÷ 2 = 39.0%. Aggregate = 31.0 + 39.0 = 70.0%.',
    likelyRepeated: true,
  },
  {
    id: 'fupre-sp-math-2',
    subject: 'Mathematics & Aptitude',
    year: 2024,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Calculus',
    question: 'Find the derivative of f(x) = (2x + 3)² with respect to x.',
    options: ['4(2x + 3)', '2(2x + 3)', '8x + 6', 'Both A and C are equal (8x + 12)'],
    correctAnswer: 0,
    explanation:
      'By chain rule: d/dx[(2x+3)²] = 2(2x+3) × 2 = 4(2x+3) = 8x + 12.',
  },
  {
    id: 'fupre-sp-math-3',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Matrices',
    question: 'Find the determinant of the 2×2 matrix [[5, 3], [2, 4]].',
    options: ['14', '20', '26', '8'],
    correctAnswer: 0,
    explanation: 'Determinant = (5 × 4) - (3 × 2) = 20 - 6 = 14.',
    likelyRepeated: true,
  },
  {
    id: 'fupre-sp-math-4',
    subject: 'Mathematics & Aptitude',
    year: 2023,
    facultyFocus: 'Science',
    styleTag: 'FUPRE Logarithms',
    question: 'Simplify log₁₀ 50 + log₁₀ 2.',
    options: ['1', '2', '10', '25'],
    correctAnswer: 1,
    explanation: 'log₁₀(50 × 2) = log₁₀(100) = 2.',
  },
  {
    id: 'fupre-sp-math-5',
    subject: 'Mathematics & Aptitude',
    year: 2024,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Geometry & Flow',
    question:
      'A cylindrical crude tank has radius 3.5 m and height 8 m. Calculate its volume (π = 22/7).',
    options: ['154 m³', '220 m³', '308 m³', '616 m³'],
    correctAnswer: 2,
    explanation: 'Volume = πr²h = (22/7) × 3.5 × 3.5 × 8 = 308 m³.',
  },
  {
    id: 'fupre-sp-math-6',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'Science',
    styleTag: 'FUPRE Surds',
    question: 'Simplify √72 - √18.',
    options: ['√54', '3√2', '6√2', '9√2'],
    correctAnswer: 1,
    explanation: '√72 - √18 = 6√2 - 3√2 = 3√2.',
  },
  {
    id: 'fupre-sp-math-7',
    subject: 'Mathematics & Aptitude',
    year: 2022,
    facultyFocus: 'All',
    styleTag: 'FUPRE Simultaneous Equations',
    question: 'Solve for x and y if 2x + y = 11 and x - y = 1.',
    options: ['x=4, y=3', 'x=3, y=5', 'x=5, y=1', 'x=4, y=5'],
    correctAnswer: 0,
    explanation: 'Adding both equations gives 3x = 12 => x = 4, and y = 4 - 1 = 3.',
  },
  {
    id: 'fupre-sp-math-8',
    subject: 'Mathematics & Aptitude',
    year: 2024,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Geometric Progression',
    question:
      'Find the sum to infinity of the geometric series 12 + 6 + 3 + 1.5 + ...',
    options: ['18', '24', '30', '36'],
    correctAnswer: 1,
    explanation: 'a = 12, r = 1/2 => S∞ = a / (1 - r) = 12 / (1/2) = 24.',
  },
  {
    id: 'fupre-sp-math-9',
    subject: 'Mathematics & Aptitude',
    year: 2023,
    facultyFocus: 'All',
    styleTag: 'FUPRE Permutation',
    question: 'In how many distinct ways can 4 laboratory flasks be arranged in a row?',
    options: ['12', '16', '24', '36'],
    correctAnswer: 2,
    explanation: '4! = 4 × 3 × 2 × 1 = 24 ways.',
  },
  {
    id: 'fupre-sp-math-10',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'Science',
    styleTag: 'FUPRE Coordinate Geometry',
    question:
      'Find the gradient of the line passing through points A(2, 5) and B(6, 17).',
    options: ['2', '3', '4', '6'],
    correctAnswer: 1,
    explanation: 'Gradient m = (17 - 5) / (6 - 2) = 12 / 4 = 3.',
  },
  {
    id: 'fupre-sp-math-11',
    subject: 'Mathematics & Aptitude',
    year: 2021,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Variation',
    question:
      'If P varies inversely as V, and P = 6 atm when V = 4 L, find P when V = 3 L.',
    options: ['4.5 atm', '8.0 atm', '9.0 atm', '12.0 atm'],
    correctAnswer: 1,
    explanation: 'P₁V₁ = P₂V₂ => 6 × 4 = P₂ × 3 => P₂ = 8.0 atm.',
  },
  {
    id: 'fupre-sp-math-12',
    subject: 'Mathematics & Aptitude',
    year: 2024,
    facultyFocus: 'Science',
    styleTag: 'FUPRE Probability',
    question:
      'A bag contains 5 red valves and 3 blue valves. If one valve is picked at random, what is the probability it is NOT red?',
    options: ['3/8', '5/8', '1/2', '2/5'],
    correctAnswer: 0,
    explanation: 'Non-red valves = 3 out of 8 total => P = 3/8.',
  },
  {
    id: 'fupre-sp-math-13',
    subject: 'Mathematics & Aptitude',
    year: 2023,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Integration',
    question: 'Evaluate ∫ (6x² - 4x) dx.',
    options: ['2x³ - 2x² + C', '3x³ - 2x² + C', '6x³ - 4x² + C', '12x - 4 + C'],
    correctAnswer: 0,
    explanation: '∫(6x² - 4x)dx = 2x³ - 2x² + C.',
  },
  {
    id: 'fupre-sp-math-14',
    subject: 'Mathematics & Aptitude',
    year: 2025,
    facultyFocus: 'All',
    styleTag: 'FUPRE Binary Arithmetic',
    question: 'Evaluate 1011₂ + 110₂ in base 2.',
    options: ['10001₂', '10011₂', '11001₂', '10101₂'],
    correctAnswer: 0,
    explanation: '11 + 6 = 17 in base 10 = 10001₂.',
  },
  {
    id: 'fupre-sp-math-15',
    subject: 'Mathematics & Aptitude',
    year: 2022,
    facultyFocus: 'Commercial',
    styleTag: 'FUPRE Data Interpretation',
    question:
      'Monthly output across 4 flow stations is 240, 260, 300, and 400 barrels/day. What is the mean output?',
    options: ['280', '300', '310', '320'],
    correctAnswer: 1,
    explanation: 'Mean = (240 + 260 + 300 + 400) / 4 = 1200 / 4 = 300 barrels/day.',
  },

  // --- PHYSICS, CHEMISTRY & BIOLOGY (10 Original Questions) ---
  {
    id: 'fupre-sp-sci-1',
    subject: 'Physics',
    year: 2025,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Fluid Mechanics',
    question:
      'Calculate the hydrostatic pressure at the base of a crude oil column of height 10 m and density 850 kg/m³ (g = 10 m/s²).',
    options: ['8.5 kPa', '85.0 kPa', '850.0 kPa', '0.85 kPa'],
    correctAnswer: 1,
    explanation: 'P = ρgh = 850 × 10 × 10 = 85,000 Pa = 85.0 kPa.',
    likelyRepeated: true,
  },
  {
    id: 'fupre-sp-sci-2',
    subject: 'Physics',
    year: 2024,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Heat & Thermodynamics',
    question:
      'How much heat is needed to raise the temperature of 2 kg of water by 15°C (specific heat capacity = 4,200 J/kg·K)?',
    options: ['63 kJ', '126 kJ', '252 kJ', '42 kJ'],
    correctAnswer: 1,
    explanation: 'Q = mcΔT = 2 × 4,200 × 15 = 126,000 J = 126 kJ.',
  },
  {
    id: 'fupre-sp-sci-3',
    subject: 'Physics',
    year: 2023,
    facultyFocus: 'Science',
    styleTag: 'FUPRE Electromagnetism',
    question:
      'A 12 Ω heating coil carries a steady current of 2 A for 5 minutes. Calculate the electrical energy dissipated.',
    options: ['14.4 kJ', '7.2 kJ', '2.4 kJ', '28.8 kJ'],
    correctAnswer: 0,
    explanation: 'E = I²Rt = 2² × 12 × (5 × 60) = 4 × 12 × 300 = 14,400 J = 14.4 kJ.',
  },
  {
    id: 'fupre-sp-sci-4',
    subject: 'Chemistry',
    year: 2025,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Petroleum Chemistry',
    question:
      'Which chemical process breaks long-chain heavy gas oil hydrocarbons into lighter, high-octane petrol molecules?',
    options: ['Polymerization', 'Catalytic cracking', 'Esterification', 'Saponification'],
    correctAnswer: 1,
    explanation:
      'Catalytic cracking splits large hydrocarbon chains into smaller alkanes and alkenes suitable for gasoline.',
    likelyRepeated: true,
  },
  {
    id: 'fupre-sp-sci-5',
    subject: 'Chemistry',
    year: 2024,
    facultyFocus: 'Science',
    styleTag: 'FUPRE Organic Series',
    question: 'What is the general molecular formula for the alkane homologous series?',
    options: ['CₙH₂ₙ', 'CₙH₂ₙ₊₂', 'CₙH₂ₙ₋₂', 'CₙH₂ₙ₊₁'],
    correctAnswer: 1,
    explanation: 'Saturated open-chain alkanes follow the formula CₙH₂ₙ₊₂.',
  },
  {
    id: 'fupre-sp-sci-6',
    subject: 'Chemistry',
    year: 2023,
    facultyFocus: 'Science',
    styleTag: 'FUPRE Gas Laws',
    question:
      'At STP, what volume does 0.5 mole of methane gas occupy (molar volume = 22.4 dm³)?',
    options: ['5.6 dm³', '11.2 dm³', '22.4 dm³', '44.8 dm³'],
    correctAnswer: 1,
    explanation: 'Volume = 0.5 × 22.4 = 11.2 dm³.',
  },
  {
    id: 'fupre-sp-sci-7',
    subject: 'Biology',
    year: 2025,
    facultyFocus: 'Science',
    styleTag: 'FUPRE Environmental Toxicology',
    question:
      'The cleanup technique that uses hydrocarbon-degrading microorganisms to restore oil-impacted soil is called:',
    options: ['Eutrophication', 'Bioremediation', 'Biomagnification', 'Pasteurization'],
    correctAnswer: 1,
    explanation:
      'Bioremediation employs bacteria or fungi to break down environmental pollutants like petroleum hydrocarbons.',
    likelyRepeated: true,
  },
  {
    id: 'fupre-sp-sci-8',
    subject: 'Biology',
    year: 2024,
    facultyFocus: 'Medicine',
    styleTag: 'FUPRE Microbiology',
    question:
      'Which cellular organelle is the primary site of aerobic ATP synthesis?',
    options: ['Golgi apparatus', 'Ribosome', 'Mitochondrion', 'Lysosome'],
    correctAnswer: 2,
    explanation: 'Mitochondria carry out oxidative phosphorylation to generate ATP.',
  },
  {
    id: 'fupre-sp-sci-9',
    subject: 'Chemistry',
    year: 2022,
    facultyFocus: 'Engineering',
    styleTag: 'FUPRE Electrochemistry',
    question:
      'In sacrificial cathodic protection of steel offshore pipes, which metal is commonly attached as the anode?',
    options: ['Copper', 'Zinc or Magnesium', 'Silver', 'Lead'],
    correctAnswer: 1,
    explanation:
      'More reactive metals like zinc or magnesium corrode preferentially, protecting the steel pipeline.',
  },
  {
    id: 'fupre-sp-sci-10',
    subject: 'Biology',
    year: 2023,
    facultyFocus: 'Medicine',
    styleTag: 'FUPRE Ecology',
    question:
      'Excess nitrate runoff causing dense algal blooms and dissolved-oxygen depletion in freshwater streams is termed:',
    options: ['Nitrification', 'Eutrophication', 'Transpiration', 'Osmoregulation'],
    correctAnswer: 1,
    explanation:
      'Eutrophication results from nutrient enrichment leading to algal overgrowth and hypoxia.',
  },

  // --- ENERGY ECONOMICS, POLICY & GENERAL APTITUDE (10 Original Questions) ---
  {
    id: 'fupre-sp-soc-1',
    subject: 'Economics',
    year: 2025,
    facultyFocus: 'Commercial',
    styleTag: 'FUPRE Energy Economics',
    question:
      'In upstream petroleum operations, costs such as drilling rig mobilization that remain fixed regardless of daily output are classified as:',
    options: ['Variable costs', 'Fixed costs', 'Marginal costs', 'Opportunity revenues'],
    correctAnswer: 1,
    explanation:
      'Fixed costs do not vary directly with short-run production volume.',
  },
  {
    id: 'fupre-sp-soc-2',
    subject: 'Economics',
    year: 2024,
    facultyFocus: 'Commercial',
    styleTag: 'FUPRE Macroeconomics',
    question:
      'Which international organization coordinates petroleum production quotas among member exporting nations including Nigeria?',
    options: ['WTO', 'IMF', 'OPEC', 'UNESCO'],
    correctAnswer: 2,
    explanation:
      'OPEC (Organization of the Petroleum Exporting Countries) coordinates oil supply policies among member states.',
  },
  {
    id: 'fupre-sp-soc-3',
    subject: 'Economics',
    year: 2023,
    facultyFocus: 'Commercial',
    styleTag: 'FUPRE Trade',
    question:
      'When export earnings from LNG and crude exceed total import payments, the balance of trade shows a:',
    options: ['Deficit', 'Surplus', 'Devaluation', 'Recession'],
    correctAnswer: 1,
    explanation: 'Visible exports greater than visible imports yield a trade surplus.',
  },
  {
    id: 'fupre-sp-soc-4',
    subject: 'Government',
    year: 2025,
    facultyFocus: 'Law',
    styleTag: 'FUPRE Resource Governance',
    question:
      'Under Nigerian statutory law, the 2021 legislation reforming petroleum governance, fiscal terms, and host community trusts is the:',
    options: [
      'Electoral Reform Act',
      'Petroleum Industry Act (PIA)',
      'Companies & Allied Act',
      'Federal Highways Act',
    ],
    correctAnswer: 1,
    explanation:
      'The Petroleum Industry Act (PIA 2021) overhauled Nigeria’s oil & gas regulatory and host-community framework.',
    likelyRepeated: true,
  },
  {
    id: 'fupre-sp-soc-5',
    subject: 'Government',
    year: 2024,
    facultyFocus: 'Law',
    styleTag: 'FUPRE Federalism',
    question:
      'In Nigeria’s Constitution, the derivation principle allocates not less than what percentage of natural-resource revenue back to producing states?',
    options: ['5%', '10%', '13%', '25%'],
    correctAnswer: 2,
    explanation:
      'Section 162(2) of the 1999 Constitution sets a minimum 13% derivation formula.',
  },
  {
    id: 'fupre-sp-soc-6',
    subject: 'Government',
    year: 2023,
    facultyFocus: 'Arts',
    styleTag: 'FUPRE Institutions',
    question:
      'Which statutory Nigerian agency enforces environmental protection and oil-spill contingency standards?',
    options: ['NOSDRA', 'FRSC', 'JAMB', 'NIPOST'],
    correctAnswer: 0,
    explanation:
      'NOSDRA (National Oil Spill Detection and Response Agency) oversees oil spill preparedness and remediation.',
  },
  {
    id: 'fupre-sp-soc-7',
    subject: 'Literature-in-English',
    year: 2025,
    facultyFocus: 'Arts',
    styleTag: 'FUPRE Literary Terms',
    question:
      'The central underlying idea or message explored throughout a literary work is its:',
    options: ['Plot', 'Setting', 'Theme', 'Prologue'],
    correctAnswer: 2,
    explanation: 'The theme represents the core message or insight developed in a text.',
  },
  {
    id: 'fupre-sp-soc-8',
    subject: 'Literature-in-English',
    year: 2024,
    facultyFocus: 'Arts',
    styleTag: 'FUPRE Poetic Devices',
    question:
      'Identify the poetic device in: "Steel pipelines sleep silently beneath soft swamp soil."',
    options: ['Alliteration', 'Hyperbole', 'Irony', 'Paradox'],
    correctAnswer: 0,
    explanation:
      'Repetition of the initial /s/ consonant sound across consecutive words illustrates alliteration.',
  },
  {
    id: 'fupre-sp-soc-9',
    subject: 'Accounting & Commerce',
    year: 2025,
    facultyFocus: 'Commercial',
    styleTag: 'FUPRE Cost Accounting',
    question:
      'Systematic allocation of the cost of heavy drilling machinery over its useful working life is called:',
    options: ['Amortization', 'Depreciation', 'Appropriation', 'Appreciation'],
    correctAnswer: 1,
    explanation:
      'Depreciation spreads the cost of tangible plant and machinery across their useful life.',
  },
  {
    id: 'fupre-sp-soc-10',
    subject: 'Accounting & Commerce',
    year: 2024,
    facultyFocus: 'Commercial',
    styleTag: 'FUPRE Maritime Commerce',
    question:
      'A contract where a cargo charterer hires an entire tanker vessel for a specified voyage is known as a:',
    options: ['Hire purchase', 'Voyage charter', 'Bill of exchange', 'Standing order'],
    correctAnswer: 1,
    explanation:
      'A voyage charter contracts a vessel to transport cargo between designated ports for a single voyage.',
  },
];

// ============================================================================
// PHASE 3 REGISTRY: UNIPORT + FUPRE
// ============================================================================
export const SCHOOL_SPECIFIC_PHASE_3: SchoolSpecificProfile[] = [
  {
    id: 'uniport',
    shortName: 'UNIPORT',
    fullName: 'University of Port Harcourt',
    location: 'Choba, Port Harcourt, Rivers State',
    state: 'Rivers State',
    motto: 'For Enlightenment and Self-Reliance',
    accentHex: '#0369A1',
    generalJambCutOff: 150,
    screeningFormatShort:
      'Faculty-Subject CBT: Use of English + 3 UTME Core Subjects (50% UTME + 50% CBT)',
    screeningFormatHighlight:
      'DIFFERENT FORMAT ALERT: UNIPORT’s Post-UTME CBT tests your exact 4 UTME subjects (Use of English + 3 programme core subjects) rather than a generic general-paper test. Admission aggregate blends 50% UTME + 50% UNIPORT CBT score.',
    oLevelSittingRule: '5 Credits (1 Sitting preferred for Medicine & Law; max 2 Sittings for others)',
    facultiesSummary: ['Science', 'Arts', 'Commercial', 'Law', 'Medicine', 'Engineering'],
    nexusGroupId: 'putme-2026-uniport',
    nexusGroupName: 'UNIPORT 2026 Post-UTME',
    facultyCombinations: [
      {
        id: 'uniport-sci',
        facultyCategory: 'Science',
        facultyTitle: 'Faculty of Science (Computer Science, Microbiology, Biochemistry, Geology)',
        utmeSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry / Biology'],
        postUtmeTestSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry', 'Biology'],
        oLevelRequirements:
          '5 Credits in English Language, Mathematics, Physics, Chemistry, and Biology in at most 2 sittings.',
        sampleCourses: [
          { name: 'Computer Science', jambCutOff: 210, meritAggregateNote: 'Merit ~62–68%' },
          { name: 'Microbiology / Biochemistry / Geology', jambCutOff: 180, meritAggregateNote: 'Merit ~56–62%' },
        ],
      },
      {
        id: 'uniport-arts',
        facultyCategory: 'Arts',
        facultyTitle: 'Faculty of Humanities (Linguistics & Comm. Studies, English, Theatre Arts, History)',
        utmeSubjects: ['Use of English', 'Literature-in-English', 'Government / CRS', 'Any Arts Subject'],
        postUtmeTestSubjects: ['Use of English', 'Literature-in-English', 'Government', 'Mathematics & Aptitude'],
        oLevelRequirements:
          '5 Credits including English Language, Literature-in-English, and 3 relevant Arts/Social Science credits.',
        sampleCourses: [
          { name: 'Linguistics & Communication Studies', jambCutOff: 200, meritAggregateNote: 'Merit ~59–65%' },
          { name: 'English Studies / Theatre & Film Studies', jambCutOff: 170, meritAggregateNote: 'Merit ~54–60%' },
        ],
      },
      {
        id: 'uniport-com',
        facultyCategory: 'Commercial',
        facultyTitle: 'Faculties of Management & Social Sciences (Accounting, Banking & Finance, Economics)',
        utmeSubjects: ['Use of English', 'Mathematics', 'Economics', 'Government / Accounting'],
        postUtmeTestSubjects: ['Use of English', 'Mathematics & Aptitude', 'Economics', 'Accounting & Commerce'],
        oLevelRequirements:
          '5 Credits including English Language, Mathematics, Economics, and two commercial/social science subjects.',
        sampleCourses: [
          { name: 'Accounting / Banking & Finance', jambCutOff: 200, meritAggregateNote: 'Merit ~59–65%' },
          { name: 'Economics', jambCutOff: 195, meritAggregateNote: 'Merit ~58–64%' },
        ],
      },
      {
        id: 'uniport-law',
        facultyCategory: 'Law',
        facultyTitle: 'Faculty of Law (LL.B)',
        utmeSubjects: ['Use of English', 'Literature-in-English', 'Government', 'CRS / Economics'],
        postUtmeTestSubjects: ['Use of English', 'Literature-in-English', 'Government', 'Mathematics & Aptitude'],
        oLevelRequirements:
          '5 Credits (1 sitting strongly preferred) including English Language, Literature-in-English, and a Pass/Credit in Mathematics.',
        sampleCourses: [
          { name: 'Law (LL.B)', jambCutOff: 245, meritAggregateNote: 'Merit ~68–74%' },
        ],
      },
      {
        id: 'uniport-med',
        facultyCategory: 'Medicine',
        facultyTitle: 'College of Health Sciences & Pharmacy (MBBS, Dentistry, Pharmacy, Nursing Science)',
        utmeSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'],
        postUtmeTestSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'],
        oLevelRequirements:
          '5 Credits at ONE sitting for Medicine & Surgery / Dentistry / Pharmacy: English, Maths, Physics, Chemistry, Biology.',
        sampleCourses: [
          { name: 'Medicine & Surgery (MBBS)', jambCutOff: 260, meritAggregateNote: 'Merit ~73–80%' },
          { name: 'Pharmacy / Nursing Science', jambCutOff: 230, meritAggregateNote: 'Merit ~65–72%' },
        ],
      },
      {
        id: 'uniport-eng',
        facultyCategory: 'Engineering',
        facultyTitle: 'Faculty of Engineering (Petroleum & Gas, Chemical, Mechanical, Civil, Electrical Eng.)',
        utmeSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        postUtmeTestSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry'],
        oLevelRequirements:
          '5 Credits including English Language, Mathematics, Physics, Chemistry, plus 1 science/technical credit.',
        sampleCourses: [
          { name: 'Petroleum & Gas / Chemical Engineering', jambCutOff: 220, meritAggregateNote: 'Merit ~63–69%' },
          { name: 'Mechanical / Civil / Electrical Eng.', jambCutOff: 210, meritAggregateNote: 'Merit ~60–66%' },
        ],
      },
    ],
    admissionInfo: {
      departmentalCutOffSummary:
        'UNIPORT baseline screening eligibility starts at 150 UTME (higher departmental cut-offs apply for Medicine, Law, Pharmacy, and Engineering). Final ranking combines 50% UTME and 50% UNIPORT Post-UTME CBT.',
      aggregate: {
        mode: 'SCORE_50_50',
        formulaTitle: 'UNIPORT Composite Aggregate (50:50 Scale)',
        formulaExpression: '(UTME ÷ 8) + (UNIPORT CBT % ÷ 2)',
        utmeWeightPct: 50,
        postUtmeWeightPct: 50,
        oLevelWeightPct: 0,
        maxPostUtmeScore: 100,
        steps: [
          'UTME Component (50%): Divide your JAMB UTME score by 8 (e.g., 264 ÷ 8 = 33.00%).',
          'UNIPORT CBT Component (50%): Divide your UNIPORT CBT percentage score by 2 (e.g., 72% ÷ 2 = 36.00%).',
          'O-Level Verification: 5 relevant credits on JAMB CAPS required before final departmental clearance.',
          'Total Aggregate = (UTME ÷ 8) + (CBT % ÷ 2) = 69.00% (or × 4 for UNIPORT 400-point equivalent).',
        ],
        oLevelRuleNote:
          'UNIPORT uses your 5 O-Level credits for strict eligibility verification on CAPS rather than adding O-Level points into the 50:50 test average.',
      },
      screeningScheduleAndRules: [
        'Format: CBT covering your 4 JAMB UTME subjects at UNIPORT Abuja / Choba / Delta Park CBT centres.',
        'Strict Subject Alignment: Register with the exact UTME combination required for your programme.',
        'Minimum CBT Score: Candidates should target 50%+ (200/400 equivalent) for merit lists.',
        'CAPS Upload: Upload WAEC/NECO results early on JAMB CAPS before UNIPORT screening concludes.',
      ],
      documentsNeeded: [
        'JAMB UTME Original Result Slip',
        'UNIPORT Post-UTME Registration & Photo Card Printout',
        'O-Level Certificate / Result Printout (WAEC / NECO / NABTEB on CAPS)',
        'Birth Certificate or Sworn Statutory Declaration of Age',
        'Local Government Area (LGA) Identification Certificate',
        'Letter of Good Conduct / Attestation',
        'UNIPORT Acceptance & Clearance Fee Receipts (post-admission)',
        'Recent Coloured Passport Photographs (red/white background per circular)',
      ],
    },
    questions: UNIPORT_QUESTIONS,
    baseSchoolRecord: {
      id: 'uniport',
      shortName: 'UNIPORT',
      fullName: 'University of Port Harcourt',
      group: 'FEDERAL',
      state: 'Rivers State',
      generalJambCutOff: 150,
      screeningType: 'CBT',
      examDurationMinutes: 40,
      nexusGroupId: 'putme-2026-uniport',
      nexusGroupName: 'UNIPORT 2026 Post-UTME',
      yearlyPolicyNote: '50% UTME + 50% Faculty-Subject UNIPORT Post-UTME CBT.',
      courses: [
        { id: 'uniport-med', name: 'Medicine & Surgery (MBBS)', faculty: 'Medicine', jambCutOff: 260, departmentalAggregateNote: 'Merit ~73–80%', cbtSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'uniport-law', name: 'Law (LL.B)', faculty: 'Law', jambCutOff: 245, departmentalAggregateNote: 'Merit ~68–74%', cbtSubjects: ['Use of English', 'Literature-in-English', 'Government', 'Mathematics & Aptitude'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'uniport-eng', name: 'Petroleum & Gas / Chemical Engineering', faculty: 'Engineering', jambCutOff: 220, departmentalAggregateNote: 'Merit ~63–69%', cbtSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'uniport-sci', name: 'Computer Science / Microbiology', faculty: 'Science', jambCutOff: 200, departmentalAggregateNote: 'Merit ~58–68%', cbtSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'uniport-com', name: 'Accounting / Economics', faculty: 'Commercial', jambCutOff: 195, departmentalAggregateNote: 'Merit ~58–65%', cbtSubjects: ['Use of English', 'Mathematics & Aptitude', 'Economics'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'uniport-arts', name: 'Linguistics & Comm. Studies / English', faculty: 'Arts', jambCutOff: 185, departmentalAggregateNote: 'Merit ~55–65%', cbtSubjects: ['Use of English', 'Literature-in-English', 'Government'], recommendedBankIds: ['english', 'aptitude'] },
      ],
      pastQuestions: UNIPORT_QUESTIONS.slice(0, 12),
    },
  },
  {
    id: 'fupre',
    shortName: 'FUPRE',
    fullName: 'Federal University of Petroleum Resources, Effurun',
    location: 'Effurun, Uvwie, Delta State',
    state: 'Delta State',
    motto: 'Excellence in Petroleum Technology',
    accentHex: '#0F766E',
    generalJambCutOff: 170,
    screeningFormatShort:
      'Specialized Petroleum STEM Portal: 50% UTME + 50% O-Level / Screening Verification (+ CBT Readiness)',
    screeningFormatHighlight:
      'DIFFERENT FORMAT ALERT: FUPRE is Nigeria’s specialized Petroleum & Energy STEM university (College of Science & College of Engineering/Technology). FUPRE primarily evaluates candidates using a 50:50 UTME + Online Screening / O-Level Grade Verification formula (with STEM CBT drills included here for scholarship & readiness prep). Pure Arts, LL.B Law, and MBBS degrees are not offered at FUPRE—verify STEM tracks below.',
    oLevelSittingRule: '5 Credits in Core STEM Subjects (Maths, English, Physics, Chemistry + 1 Science; 1–2 Sittings)',
    facultiesSummary: ['Science', 'Arts', 'Commercial', 'Law', 'Medicine', 'Engineering'],
    nexusGroupId: 'putme-2026-fupre',
    nexusGroupName: 'FUPRE 2026 Post-UTME',
    facultyCombinations: [
      {
        id: 'fupre-sci',
        facultyCategory: 'Science',
        facultyTitle: 'College of Science (Computer Science, Petroleum Chemistry, Geophysics, Microbiology, Physics)',
        utmeSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        postUtmeTestSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry', 'Biology'],
        oLevelRequirements:
          '5 Credits in English Language, Mathematics, Physics, Chemistry, and Biology/Data Processing in max 2 sittings.',
        sampleCourses: [
          { name: 'Computer Science / Cybersecurity', jambCutOff: 205, meritAggregateNote: 'Merit ~62–68%' },
          { name: 'Petroleum Chemistry / Geophysics / Env. Mgmt', jambCutOff: 175, meritAggregateNote: 'Merit ~55–61%' },
        ],
      },
      {
        id: 'fupre-eng',
        facultyCategory: 'Engineering',
        facultyTitle: 'College of Engineering & Technology (Petroleum & Natural Gas, Chemical, Mechanical, Marine, Electrical Eng.)',
        utmeSubjects: ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
        postUtmeTestSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry'],
        oLevelRequirements:
          '5 Credits in English Language, Mathematics, Physics, Chemistry, plus Further Maths / Technical Drawing / Biology.',
        sampleCourses: [
          { name: 'Petroleum & Natural Gas Engineering', jambCutOff: 215, meritAggregateNote: 'Merit ~65–72%' },
          { name: 'Chemical / Mechanical / Marine / Electrical Eng.', jambCutOff: 195, meritAggregateNote: 'Merit ~60–67%' },
        ],
      },
      {
        id: 'fupre-com',
        facultyCategory: 'Commercial',
        facultyTitle: 'Energy Logistics, Maritime & Technology Entrepreneurship Track (FUPRE STEM-Management Guidance)',
        utmeSubjects: ['Use of English', 'Mathematics', 'Economics', 'Physics / Geography'],
        postUtmeTestSubjects: ['Use of English', 'Mathematics & Aptitude', 'Economics', 'Accounting & Commerce'],
        oLevelRequirements:
          'Note: FUPRE’s core undergraduate degrees sit in Science & Engineering. Aspirants interested in Petroleum Economics/Logistics should pair Maths, Economics & Science credits.',
        sampleCourses: [
          { name: 'Statistics / Industrial Mathematics (Data Analytics)', jambCutOff: 175, meritAggregateNote: 'Merit ~55–61%' },
        ],
      },
      {
        id: 'fupre-arts',
        facultyCategory: 'Arts',
        facultyTitle: 'Technical Communication & General Studies Advisory (STEM University Notice)',
        utmeSubjects: ['Use of English', 'Literature-in-English', 'Government', 'Mathematics / Science'],
        postUtmeTestSubjects: ['Use of English', 'Literature-in-English', 'Government', 'Mathematics & Aptitude'],
        oLevelRequirements:
          'Important Notice: FUPRE does not offer pure Humanities/Mass Comm degrees; English & General Studies are taught as compulsory STEM service courses.',
        sampleCourses: [
          { name: 'Transfer / Science Bridge Advisory (Verify CAPS)', jambCutOff: 170, meritAggregateNote: 'STEM Prerequisites Required' },
        ],
      },
      {
        id: 'fupre-law',
        facultyCategory: 'Law',
        facultyTitle: 'Petroleum Policy & Maritime Compliance Advisory (No LL.B Law at FUPRE)',
        utmeSubjects: ['Use of English', 'Literature-in-English', 'Government', 'Economics'],
        postUtmeTestSubjects: ['Use of English', 'Literature-in-English', 'Government', 'Mathematics & Aptitude'],
        oLevelRequirements:
          'Important Notice: FUPRE specializes strictly in Science & Engineering and does NOT run an LL.B Law faculty. Candidates wanting Law should pick UNIBEN/UNIPORT/DELSU on CAPS.',
        sampleCourses: [
          { name: 'Environmental Management & Toxicology (Alternative)', jambCutOff: 175, meritAggregateNote: 'Requires Science UTME' },
        ],
      },
      {
        id: 'fupre-med',
        facultyCategory: 'Medicine',
        facultyTitle: 'Biosciences, Toxicology & Environmental Health (College of Science)',
        utmeSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'],
        postUtmeTestSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'],
        oLevelRequirements:
          'Note: FUPRE does not offer MBBS Medicine; Bioscience applicants enroll in Microbiology, Biotechnology, or Environmental Management & Toxicology.',
        sampleCourses: [
          { name: 'Microbiology / Biotechnology', jambCutOff: 180, meritAggregateNote: 'Merit ~56–63%' },
          { name: 'Environmental Management & Toxicology', jambCutOff: 175, meritAggregateNote: 'Merit ~55–61%' },
        ],
      },
    ],
    admissionInfo: {
      departmentalCutOffSummary:
        'FUPRE requires at least 170 in JAMB UTME (195–215+ recommended for Petroleum, Chemical, Marine, and Computer Science). Screening blends 50% UTME and 50% Verified O-Level / Screening Grade Points.',
      aggregate: {
        mode: 'SCORE_50_50',
        formulaTitle: 'FUPRE UTME + Screening / O-Level Aggregate (50:50 Scale)',
        formulaExpression: '(UTME ÷ 8) + (FUPRE Screening / O-Level % ÷ 2)',
        utmeWeightPct: 50,
        postUtmeWeightPct: 50,
        oLevelWeightPct: 0,
        maxPostUtmeScore: 100,
        steps: [
          'UTME Component (50%): Divide your JAMB UTME score by 8 (e.g., 248 ÷ 8 = 31.00%).',
          'Screening / O-Level Component (50%): Convert your verified 5 core STEM O-Level grades (or screening score %) out of 100 and divide by 2 (e.g., 78% ÷ 2 = 39.00%).',
          'Total Aggregate = 31.00% + 39.00% = 70.00% (checked against Petroleum/Engineering cut-offs).',
          '1-Sitting Bonus: Single-sitting WAEC/NECO distinctions carry stronger ranking in Petroleum Engineering.',
        ],
        oLevelRuleNote:
          'FUPRE evaluates your 5 core STEM O-Level grades (English, Maths, Physics, Chemistry + 1 Science) during online portal screening and physical clearance.',
      },
      screeningScheduleAndRules: [
        'Format: Online Credentials Screening (UTME + O-Level upload) — check FUPRE Admissions Portal circular yearly in case supplementary CBT is announced.',
        'Specialized Mandate: FUPRE focuses exclusively on Science, Computing, Petroleum & Engineering programmes.',
        'CAPS Alignment: First-choice candidates with Maths, Physics & Chemistry in UTME receive priority.',
        'Physical Clearance: Original WAEC/NECO scratch cards/PINs and birth/LGA certificates are verified at Effurun campus.',
      ],
      documentsNeeded: [
        'JAMB UTME Original Result Slip (with FUPRE as First Choice)',
        'FUPRE Online Screening Registration & Acknowledgement Slip',
        'O-Level Certificate / Statement of Result (WAEC / NECO uploaded on CAPS)',
        'WAEC / NECO Result Checker Scratch Card or Token for Verification',
        'Birth Certificate or Sworn Age Declaration',
        'Local Government Area (LGA) / State of Origin Certificate',
        'Attestation Letter of Good Conduct from Parent/Sponsor or Referee',
        'Recent Passport Photographs & Medical Fitness Clearance (post-offer)',
      ],
    },
    questions: FUPRE_QUESTIONS,
    baseSchoolRecord: {
      id: 'fupre',
      shortName: 'FUPRE',
      fullName: 'Federal University of Petroleum Resources, Effurun',
      group: 'FEDERAL',
      state: 'Delta State',
      generalJambCutOff: 170,
      screeningType: 'SCREENING',
      examDurationMinutes: 40,
      nexusGroupId: 'putme-2026-fupre',
      nexusGroupName: 'FUPRE 2026 Post-UTME',
      yearlyPolicyNote:
        'Specialized Petroleum STEM University: 50% UTME + 50% Screening / O-Level Verification (+ STEM CBT readiness).',
      courses: [
        { id: 'fupre-eng-pet', name: 'Petroleum & Natural Gas Engineering', faculty: 'Engineering', jambCutOff: 215, departmentalAggregateNote: 'Merit ~65–72%', cbtSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'fupre-eng-chem', name: 'Chemical / Mechanical / Marine Engineering', faculty: 'Engineering', jambCutOff: 195, departmentalAggregateNote: 'Merit ~60–67%', cbtSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'fupre-sci-cs', name: 'Computer Science / Cybersecurity', faculty: 'Science', jambCutOff: 205, departmentalAggregateNote: 'Merit ~62–68%', cbtSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'fupre-sci-petchem', name: 'Petroleum Chemistry / Geophysics', faculty: 'Science', jambCutOff: 175, departmentalAggregateNote: 'Merit ~55–61%', cbtSubjects: ['Use of English', 'Mathematics & Aptitude', 'Physics', 'Chemistry'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'fupre-med-env', name: 'Microbiology / Env. Management & Toxicology', faculty: 'Medicine', jambCutOff: 175, departmentalAggregateNote: 'Merit ~55–63%', cbtSubjects: ['Use of English', 'Biology', 'Chemistry', 'Physics'], recommendedBankIds: ['english', 'aptitude'] },
        { id: 'fupre-com-stat', name: 'Statistics / Industrial Mathematics', faculty: 'Commercial', jambCutOff: 175, departmentalAggregateNote: 'Merit ~55–61%', cbtSubjects: ['Use of English', 'Mathematics & Aptitude', 'Economics'], recommendedBankIds: ['english', 'aptitude'] },
      ],
      pastQuestions: FUPRE_QUESTIONS.slice(0, 12),
    },
  },
];
