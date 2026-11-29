import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Organic Chemistry: Hydrocarbons & Isomerism';
const TAG = LIKELY_REPEATED_TAG;

export const chemistryTopic09: Question[] = [
  {
    id: 321,
    text: "What are the general molecular formulas of alkanes, alkenes, and alkynes (non-cyclic, one double/triple bond) respectively?",
    options: [
      "CₙH₂ₙ₊₂, CₙH₂ₙ, CₙH₂ₙ₋₂",
      "CₙH₂ₙ, CₙH₂ₙ₊₂, CₙH₂ₙ₋₂",
      "CₙH₂ₙ₊₂, CₙH₂ₙ₋₂, CₙH₂ₙ",
      "CₙH₂ₙ₋₂, CₙH₂ₙ, CₙH₂ₙ₊₂"
    ],
    correctAnswer: 0,
    explanation: "Each degree of unsaturation removes 2 hydrogens: alkanes CₙH₂ₙ₊₂ -> alkenes CₙH₂ₙ -> alkynes CₙH₂ₙ₋₂.",
    speedTactic: "Drop 2 H each step: Alkane (+2) -> Alkene (0) -> Alkyne (−2)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 322,
    text: "What is the correct IUPAC name for CH₃–CH(CH₃)–CH₂–CH₃?",
    options: ["2-methylbutane", "3-methylbutane", "Pentane", "2-ethylpropane"],
    correctAnswer: 0,
    explanation: "The longest continuous chain has 4 carbons (butane). Numbering from the end nearer the methyl branch puts it at C-2: 2-methylbutane.",
    speedTactic: "Longest chain = 4 (butane); number from closer end -> methyl on C-2 = 2-methylbutane!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 323,
    text: "How many structural isomers exist for the alkane with molecular formula C₅H₁₂?",
    options: ["2", "3", "4", "5"],
    correctAnswer: 1,
    explanation: "C₅H₁₂ has 3 structural isomers: pentane, 2-methylbutane, and 2,2-dimethylpropane.",
    speedTactic: "Alkane isomer counts to memorize: C₄=2, C₅=3, C₆=5!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 324,
    text: "Which chemical test cleanly distinguishes an unsaturated hydrocarbon (like ethene) from a saturated hydrocarbon (like ethane)?",
    options: [
      "Ethene decolourizes reddish-brown bromine water (Br₂/H₂O) rapidly in the dark; ethane does not",
      "Ethane decolourizes bromine water rapidly in the dark; ethene does not",
      "Ethene burns with a blue flame; ethane does not burn",
      "Ethane turns limewater milky immediately"
    ],
    correctAnswer: 0,
    explanation: "Alkenes undergo rapid electrophilic addition across the C=C double bond with bromine water, discharging its reddish-brown colour without requiring UV light.",
    speedTactic: "Unsaturated (C=C or C≡C) decolourizes Br₂ water AND purple KMnO₄ immediately!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 325,
    text: "What type of carbon hybridization and H–C–H bond angle exist in methane (CH₄), ethene (C₂H₄), and ethyne (C₂H₂) respectively?",
    options: [
      "sp³ (109.5°), sp² (120°), sp (180°)",
      "sp (180°), sp² (120°), sp³ (109.5°)",
      "sp² (120°), sp³ (109.5°), sp (180°)",
      "sp³ (90°), sp² (109.5°), sp (120°)"
    ],
    correctAnswer: 0,
    explanation: "Single-bonded C is sp³ tetrahedral (109.5°), double-bonded C is sp² trigonal planar (120°), and triple-bonded C is sp linear (180°).",
    speedTactic: "Alkane = sp³ (109.5°), Alkene = sp² (120°), Alkyne = sp (180°)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 326,
    text: "What is the characteristic reaction type of ALKANES vs ALKENES?",
    options: [
      "Alkanes undergo addition; alkenes undergo substitution",
      "Alkanes undergo free-radical substitution; alkenes undergo electrophilic addition",
      "Both undergo only elimination",
      "Alkanes undergo polymerization; alkenes do not react"
    ],
    correctAnswer: 1,
    explanation: "Saturated alkanes have only C–C and C–H σ-bonds and undergo substitution (e.g., CH₄ + Cl₂ under UV light); alkenes have an exposed π-bond so they undergo addition.",
    speedTactic: "Alkanes (saturated) -> SUBSTITUTION; Alkenes/Alkynes (unsaturated) -> ADDITION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 327,
    text: "According to Markovnikov's rule, what is the major product when HBr adds to propene (CH₃–CH=CH₂)?",
    options: [
      "1-bromopropane",
      "2-bromopropane",
      "1,2-dibromopropane",
      "Bromomethane"
    ],
    correctAnswer: 1,
    explanation: "In unsymmetrical alkene addition, H⁺ attaches to the double-bonded carbon already carrying more hydrogens (C-1), leaving Br⁻ to attach to the more substituted C-2 -> 2-bromopropane.",
    speedTactic: "Markovnikov: 'The rich get richer' — H goes to C with MORE H's, so Br goes to middle C -> 2-bromopropane!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 328,
    text: "How is ethyne (acetylene, C₂H₂) conveniently prepared in the laboratory?",
    options: [
      "Dehydrating ethanol with conc. H₂SO₄ at 170°C",
      "Reacting calcium dicarbide (CaC₂) with cold water",
      "Heating sodium ethanoate with soda lime",
      "Cracking kerosene over alumina"
    ],
    correctAnswer: 1,
    explanation: "CaC₂(s) + 2H₂O(l) -> Ca(OH)₂(aq) + C₂H₂(g). Dehydration of ethanol at 170°C gives ethene, while sodium ethanoate + soda lime gives methane.",
    speedTactic: "CaC₂ + H₂O -> ETHYNE; Ethanol + conc. H₂SO₄ (170°C) -> ETHENE; CH₃COONa + soda lime -> METHANE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 329,
    text: "Which gas reacts with ammoniacal copper(I) chloride solution to give a reddish-brown precipitate (Cu₂C₂), distinguishing terminal alkynes from alkenes?",
    options: ["Ethane", "Ethene", "Ethyne", "Benzene"],
    correctAnswer: 2,
    explanation: "Terminal alkynes (R–C≡C–H, like ethyne) have an acidic ≡C–H proton that reacts with ammoniacal CuCl to precipitate red-brown copper(I) dicarbide (Cu₂C₂) and with AgNO₃ to give white Ag₂C₂.",
    speedTactic: "Ammoniacal CuCl (red ppt) or AgNO₃ (white ppt) = terminal ALKYNE test (ethyne)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 330,
    text: "In the petroleum industry, what is the purpose of 'cracking' long-chain alkanes such as C₁₆H₃₄?",
    options: [
      "To convert petrol into heavy bitumen",
      "To break heavy fractions into smaller petrol-range alkanes and useful alkenes (e.g., ethene)",
      "To remove sulfur from natural gas",
      "To increase the boiling point of crude oil"
    ],
    correctAnswer: 1,
    explanation: "Thermal or catalytic cracking breaks large low-demand molecules into high-demand branched alkanes (petrol) and reactive alkenes for plastics/petrochemicals.",
    speedTactic: "Cracking = Large heavy oil -> Small petrol alkanes + Alkenes (ethene/propene)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 331,
    text: "If one mole of decane (C₁₀H₂₂) undergoes cracking to give octane (C₈H₁₈) and one other molecule, what is the other molecule?",
    options: ["Ethane (C₂H₆)", "Ethene (C₂H₄)", "Ethyne (C₂H₂)", "Propene (C₃H₆)"],
    correctAnswer: 1,
    explanation: "Balance atoms: C₁₀H₂₂ -> C₈H₁₈ + C₂H₄. Cracking of an alkane produces a smaller alkane plus an alkene.",
    speedTactic: "Subtract atoms: C₁₀ − C₈ = C₂; H₂₂ − H₁₈ = H₄ -> C₂H₄ (ethene)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 332,
    text: "What does the 'octane number' of petrol (gasoline) measure?",
    options: [
      "The percentage of pure octane by mass",
      "Its resistance to premature ignition ('knocking') in an internal combustion engine",
      "Its boiling point in degrees Celsius",
      "The amount of sulfur dissolved in the fuel"
    ],
    correctAnswer: 1,
    explanation: "Octane rating benchmarks anti-knock performance against 2,2,4-trimethylpentane (iso-octane = 100) and heptane (= 0). Branched/aromatic hydrocarbons burn smoothly without knocking.",
    speedTactic: "Higher octane number = smoother burning, LESS knocking! (Iso-octane=100, Heptane=0)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 333,
    text: "Which process converts straight-chain alkanes from naphtha into branched-chain alkanes and aromatic hydrocarbons to boost petrol's octane rating?",
    options: ["Polymerization", "Catalytic reforming", "Fractional crystallization", "Hydrogenation"],
    correctAnswer: 1,
    explanation: "Catalytic reforming (over Pt/Al₂O₃) isomerizes straight chains into branched isomers and cyclizes/dehydrogenates alkanes to high-octane aromatics like benzene and toluene.",
    speedTactic: "Reforming = straight chains -> branched & aromatic rings -> higher octane number!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 334,
    text: "Why does benzene (C₆H₆) undergo electrophilic SUBSTITUTION (e.g., nitration) rather than addition like alkenes, despite having formula C₆H₆?",
    options: [
      "Benzene has no π-electrons",
      "Its six π-electrons are delocalized over the ring, giving exceptional aromatic resonance stability",
      "Benzene is an ionic solid",
      "Benzene contains only sp³ carbon atoms"
    ],
    correctAnswer: 1,
    explanation: "Addition would destroy benzene's stable delocalized 6-π-electron aromatic ring, whereas substitution preserves aromaticity.",
    speedTactic: "Benzene keeps its delocalized aromatic ring intact -> SUBSTITUTION, not addition!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 335,
    text: "Which compound exhibits geometric (cis–trans) isomerism?",
    options: [
      "Ethene (CH₂=CH₂)",
      "Propene (CH₃–CH=CH₂)",
      "But-2-ene (CH₃–CH=CH–CH₃)",
      "But-1-ene (CH₂=CH–CH₂–CH₃)"
    ],
    correctAnswer: 2,
    explanation: "Cis–trans isomerism requires restricted rotation around C=C AND two different groups on BOTH double-bonded carbons. Only but-2-ene has H and CH₃ on each C=C carbon.",
    speedTactic: "Geometric (cis/trans) check: BOTH ends of C=C must have two DIFFERENT groups -> but-2-ene!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 336,
    text: "What is the IUPAC name of CH₃–C(CH₃)=CH–CH₃?",
    options: [
      "2-methylbut-2-ene",
      "3-methylbut-2-ene",
      "2-methylbut-1-ene",
      "2-ethylpropene"
    ],
    correctAnswer: 0,
    explanation: "Number the 4-carbon chain to give the C=C bond the lowest number (C-2 from either end), then give the methyl substituent the lower locant (C-2 rather than C-3): 2-methylbut-2-ene.",
    speedTactic: "Double bond is at C-2 either way; break tie by giving methyl C-2 -> 2-methylbut-2-ene!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 337,
    text: "What are the correct fractions obtained from fractional distillation of crude petroleum in order of INCREASING boiling point?",
    options: [
      "Bitumen < Diesel < Kerosene < Petrol",
      "Refinery gas < Petrol < Kerosene < Diesel < Bitumen",
      "Kerosene < Petrol < Diesel < Refinery gas",
      "Petrol < Refinery gas < Lubricating oil < Diesel"
    ],
    correctAnswer: 1,
    explanation: "Smaller molecules boil lowest and rise to the top of the fractionating column: gases (C1–C4) < petrol (C5–C10) < kerosene (C11–C14) < diesel (C15–C20) < bitumen residue.",
    speedTactic: "Top to bottom of tower (low BP -> high BP): Gas -> Petrol -> Kerosene -> Diesel -> Lub oil -> Bitumen!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 338,
    text: "Successive members of any homologous series differ from one another by a constant unit of:",
    options: ["–CH₃", "–CH₂–", "–OH", "–C₂H₄–"],
    correctAnswer: 1,
    explanation: "Adjacent homologues differ by one methylene group (–CH₂–), corresponding to a molar mass difference of 14 g/mol.",
    speedTactic: "Homologous step = –CH₂– (mass +14 g/mol)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 339,
    text: "How many moles of O₂ are required for the complete combustion of 1 mole of propane (C₃H₈)?",
    options: ["3 moles", "4 moles", "5 moles", "6 moles"],
    correctAnswer: 2,
    explanation: "C₃H₈ + 5O₂ -> 3CO₂ + 4H₂O. Oxygen needed = 3(2) + 4(1) = 10 O atoms = 5 O₂ molecules.",
    speedTactic: "Formula for CₓHᵧ + O₂: O₂ moles = x + y/4 = 3 + 8/4 = 5!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 340,
    text: "Which mixture of gases gives an extremely hot oxy-acetylene flame (~3000°C) used for cutting and welding steel?",
    options: [
      "Methane and nitrogen",
      "Ethyne (acetylene) and pure oxygen",
      "Ethene and carbon dioxide",
      "Propane and argon"
    ],
    correctAnswer: 1,
    explanation: "Complete combustion of ethyne in pure oxygen releases massive heat (2C₂H₂ + 5O₂ -> 4CO₂ + 2H₂O), reaching temperatures around 3000°C.",
    speedTactic: "Welding flame = Oxy-acetylene (Ethyne + O₂)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 341,
    text: "Which organic product is formed when ethanol is heated with EXCESS concentrated H₂SO₄ at 170–180°C?",
    options: ["Ethane", "Ethene", "Ethoxyethane (diethyl ether)", "Ethanoic acid"],
    correctAnswer: 1,
    explanation: "At 170°C with excess conc. H₂SO₄, ethanol undergoes intramolecular dehydration: CH₃CH₂OH -> CH₂=CH₂ + H₂O. At 140°C with excess ethanol, ethoxyethane forms instead.",
    speedTactic: "Ethanol + conc. H₂SO₄: 170°C -> ETHENE; 140°C (excess ethanol) -> ETHOXYETHANE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 342,
    text: "How many sigma (σ) and pi (π) bonds are present in a single molecule of ethyne (H–C≡C–H)?",
    options: [
      "2 σ and 3 π",
      "3 σ and 2 π",
      "4 σ and 1 π",
      "5 σ and 0 π"
    ],
    correctAnswer: 1,
    explanation: "Every single bond is 1 σ (two C–H bonds = 2 σ), and the C≡C triple bond consists of 1 σ and 2 π bonds, totaling 3 σ and 2 π bonds.",
    speedTactic: "Single=1σ, Double=1σ+1π, Triple=1σ+2π -> H–C≡C–H has 3σ + 2π!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 343,
    text: "What is the main product when methane reacts with chlorine in the presence of diffused sunlight (1:1 molar ratio)?",
    options: [
      "Chloromethane (CH₃Cl) and HCl",
      "Dichloromethane and hydrogen gas",
      "Carbon and HCl only",
      "1,2-dichloroethane"
    ],
    correctAnswer: 0,
    explanation: "CH₄ + Cl₂ --(UV)--> CH₃Cl + HCl. Note that the inorganic by-product of alkane halogenation is HCl, NOT H₂.",
    speedTactic: "Substitution gives CH₃Cl + HCl (never H₂!). Excess Cl₂ goes all the way to CCl₄!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 344,
    text: "Which statement explains why ethene is described as a planar molecule whereas ethane is not?",
    options: [
      "Ethene has only two carbon atoms",
      "The sp² carbons in ethene and the C=C π-bond lock all six atoms in one flat plane",
      "Ethane contains ionic bonds",
      "Ethene is soluble in water"
    ],
    correctAnswer: 1,
    explanation: "Each sp² carbon in ethene is trigonal planar (120°), and sideways p-orbital overlap forming the π-bond forces all 6 atoms to remain coplanar.",
    speedTactic: "C=C π-overlap prevents rotation & locks all 6 atoms of ethene flat in 1 plane!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 345,
    text: "Which hydrocarbon burns with the SMOKIEST, most luminous sooty flame in air?",
    options: ["Methane (CH₄)", "Ethane (C₂H₆)", "Ethene (C₂H₄)", "Benzene (C₆H₆) or Ethyne (C₂H₂)"],
    correctAnswer: 3,
    explanation: "Hydrocarbons with a high carbon-to-hydrogen mass ratio (like ethyne 92.3% C and benzene 92.3% C) undergo incomplete combustion in limited air, producing heavy soot.",
    speedTactic: "Higher % carbon (alkynes/aromatics) -> smokier, sootier flame!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 346,
    text: "What product is formed when ethene gas is bubbled into cold, alkaline potassium tetraoxomanganate(VII) (Baeyer's reagent)?",
    options: [
      "Ethane",
      "Ethane-1,2-diol (HO–CH₂–CH₂–OH) and brown MnO₂",
      "Ethanoic acid only",
      "Chloroethane"
    ],
    correctAnswer: 1,
    explanation: "Cold dilute KMnO₄ oxidizes the C=C bond across both carbons to form a vicinal diol (ethane-1,2-diol), discharging purple MnO₄⁻.",
    speedTactic: "Alkene + cold KMnO₄ -> DIOL (adds –OH to both carbons of C=C)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 347,
    text: "Which pair of compounds are FUNCTIONAL GROUP isomers of each other?",
    options: [
      "Butane and 2-methylpropane",
      "Ethanol (CH₃CH₂OH) and methoxymethane (CH₃OCH₃)",
      "Propane and propene",
      "But-1-ene and but-2-ene"
    ],
    correctAnswer: 1,
    explanation: "Ethanol and methoxymethane share the same molecular formula (C₂H₆O) but belong to different homologous series (alkanol vs alkoxyalkane/ether).",
    speedTactic: "Same formula C₂H₆O, different functional group (–OH vs –O–) = functional group isomers!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 348,
    text: "What type of isomerism is illustrated by 1-chloropropane (CH₃CH₂CH₂Cl) and 2-chloropropane (CH₃CHClCH₃)?",
    options: [
      "Chain isomerism",
      "Position isomerism",
      "Functional group isomerism",
      "Optical isomerism"
    ],
    correctAnswer: 1,
    explanation: "Both share the same 3-carbon skeleton and –Cl functional group, differing only in the position (C-1 vs C-2) of the chloro substituent.",
    speedTactic: "Same carbon chain + same functional group, just moved locant (1 vs 2) = POSITION isomerism!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 349,
    text: "When ethyne reacts with EXCESS hydrogen gas in the presence of finely divided nickel catalyst at ~180°C, what is the final product?",
    options: ["Ethene", "Ethane", "Benzene", "Methane"],
    correctAnswer: 1,
    explanation: "Catalytic hydrogenation adds 2 moles of H₂ stepwise: C₂H₂ + H₂ -> C₂H₄, then C₂H₄ + H₂ -> C₂H₆ (ethane).",
    speedTactic: "Alkyne + excess H₂ / Ni -> goes all the way to ALKANE (ethane)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 350,
    text: "Which product forms when ethyne polymerizes inside a red-hot iron or quartz tube (~500°C)?",
    options: ["Polyethene", "Benzene (C₆H₆)", "Cyclohexane", "Polyvinyl chloride"],
    correctAnswer: 1,
    explanation: "Three molecules of ethyne undergo cyclic trimerization at red heat: 3C₂H₂ -> C₆H₆ (benzene).",
    speedTactic: "3 C₂H₂ --(red-hot tube)--> Benzene (C₆H₆)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 351,
    text: "Why is methane prepared in the laboratory by heating anhydrous sodium ethanoate with soda lime (NaOH + CaO) instead of pure NaOH alone?",
    options: [
      "CaO reacts with methane to purify it",
      "CaO prevents deliquescent NaOH from absorbing moisture and etching the glass test tube",
      "Pure NaOH yields ethyne instead",
      "CaO acts as an oxidizing agent"
    ],
    correctAnswer: 1,
    explanation: "Soda lime is non-deliquescent and much less corrosive to hot glass than fused NaOH alone while still supplying NaOH for decarboxylation.",
    speedTactic: "Soda lime (NaOH + CaO) stays dry and protects the glass tube from NaOH etching!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 352,
    text: "What is the IUPAC name of CH₃–CH=CH–CH₂–Br?",
    options: [
      "1-bromobut-2-ene",
      "4-bromobut-2-ene",
      "2-bromobut-3-ene",
      "1-bromobutane"
    ],
    correctAnswer: 0,
    explanation: "In alkenes, the C=C double bond gets priority; here C=C is at C-2 from either end, so we number from the right to give the bromo substituent the lower number (1): 1-bromobut-2-ene.",
    speedTactic: "C=C is C-2 both ways -> number from Br side so Br = 1 -> 1-bromobut-2-ene!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 353,
    text: "Which class of compounds has the same empirical formula CH₂ and reacts rapidly with cold bromine without light?",
    options: ["Alkanes", "Alkenes", "Alkynes", "Arenes"],
    correctAnswer: 1,
    explanation: "All alkenes (CₙH₂ₙ) share empirical formula CH₂ and undergo rapid electrophilic addition with bromine in the dark.",
    speedTactic: "Empirical formula CH₂ + rapid addition = ALKENES (CₙH₂ₙ)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 354,
    text: "An organic hydrocarbon contains 85.7% carbon and 14.3% hydrogen by mass, and its vapour density is 21. What is its molecular formula? (C=12, H=1)",
    options: ["C₂H₄", "C₃H₆", "C₄H₈", "C₃H₈"],
    correctAnswer: 1,
    explanation: "Moles C = 85.7/12 = 7.14; moles H = 14.3/1 = 14.3 -> ratio 1:2 -> empirical formula CH₂ (mass 14). Molar mass = 2 × VD = 42. n = 42/14 = 3 -> C₃H₆.",
    speedTactic: "M = 2 × VD = 42; CH₂ = 14 -> 42/14 = 3 -> C₃H₆ (propene)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 355,
    text: "What happens to the boiling points of straight-chain alkanes as the number of carbon atoms increases from methane to octane?",
    options: [
      "They decrease steadily",
      "They increase steadily due to stronger van der Waals dispersion forces",
      "They remain identical",
      "They alternate randomly"
    ],
    correctAnswer: 1,
    explanation: "Larger molecular mass and surface area strengthen instantaneous dipole-induced dipole (van der Waals) attractions, requiring more thermal energy to vaporize.",
    speedTactic: "Longer carbon chain = stronger van der Waals forces = HIGHER boiling point!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 356,
    text: "Among the three isomers of C₅H₁₂, which has the LOWEST boiling point?",
    options: [
      "Pentane (straight chain)",
      "2-methylbutane",
      "2,2-dimethylpropane (spherical)",
      "All three have the exact same boiling point"
    ],
    correctAnswer: 2,
    explanation: "Chain branching makes molecules more compact/spherical, reducing contact surface area and weakening intermolecular van der Waals forces, thus lowering the boiling point.",
    speedTactic: "More branching = more ball-shaped = less surface contact = LOWER boiling point!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 357,
    text: "Which organic intermediate is formed first when ethene reacts with cold concentrated H₂SO₄?",
    options: [
      "Ethyl hydrogentetraoxosulfate(VI) (CH₃CH₂OSO₃H)",
      "1,2-dibromoethane",
      "Ethanal",
      "Sodium ethanoate"
    ],
    correctAnswer: 0,
    explanation: "H₂SO₄ adds across the C=C bond forming CH₃CH₂OSO₃H; subsequent warming with water hydrolyses this ester to ethanol.",
    speedTactic: "Ethene + cold conc. H₂SO₄ -> CH₃CH₂OSO₃H --(+H₂O, boil)--> Ethanol!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 358,
    text: "What is the product when benzene reacts with concentrated HNO₃ in the presence of concentrated H₂SO₄ at 50–55°C?",
    options: [
      "Aminobenzene (aniline)",
      "Nitrobenzene (C₆H₅NO₂)",
      "1,2-dinitrocyclohexane",
      "Benzoic acid"
    ],
    correctAnswer: 1,
    explanation: "Conc. H₂SO₄ generates the nitronium electrophile NO₂⁺, which substitutes onto the benzene ring to yield pale-yellow oily nitrobenzene.",
    speedTactic: "Benzene + conc. HNO₃/H₂SO₄ (55°C) -> NITROBENZENE (NO₂⁺ electrophile)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 359,
    text: "Which carbon atom configuration is required for a molecule to exhibit OPTICAL isomerism (chirality)?",
    options: [
      "A carbon doubly bonded to oxygen",
      "An asymmetric (chiral) carbon attached to four DIFFERENT atoms or groups",
      "Two carbon atoms joined by a triple bond",
      "A carbon ring with alternating double bonds"
    ],
    correctAnswer: 1,
    explanation: "A carbon bonded to four distinct groups lacks a plane of symmetry and exists as a pair of non-superimposable mirror images (enantiomers) that rotate plane-polarized light.",
    speedTactic: "Optical isomerism = CHIRAL carbon bonded to 4 DIFFERENT groups!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 360,
    text: "Which gas is the primary hydrocarbon component of compressed natural gas (CNG) and biogas?",
    options: ["Propane", "Butane", "Methane", "Ethene"],
    correctAnswer: 2,
    explanation: "Natural gas (and anaerobic biogas from organic waste) consists predominantly (typically 70–95%) of methane, CH₄.",
    speedTactic: "Natural gas / Biogas / Marsh gas = METHANE (CH₄)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
