import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Alkanols, Alkanoic Acids, Esters & Polymers';
const TAG = LIKELY_REPEATED_TAG;

export const chemistryTopic10: Question[] = [
  {
    id: 361,
    text: "Why does ethanol (C₂H₅OH, Mr = 46) have a much higher boiling point (78°C) than propane (C₃H₈, Mr = 44, b.p. −42°C)?",
    options: [
      "Ethanol has stronger covalent C–C bonds",
      "Ethanol molecules form strong intermolecular hydrogen bonds via their –OH groups",
      "Propane is an ionic gas",
      "Ethanol has a much higher molar mass"
    ],
    correctAnswer: 1,
    explanation: "Although their molar masses are nearly equal, ethanol's polar –OH groups form intermolecular hydrogen bonds, requiring far more energy to separate molecules than propane's weak dispersion forces.",
    speedTactic: "Alkanol/Acid unusually high BP & water solubility = INTERMOLECULAR HYDROGEN BONDING!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 362,
    text: "What type of alcohol is 2-methylpropan-2-ol, (CH₃)₃C–OH?",
    options: [
      "Primary (1°) alkanol",
      "Secondary (2°) alkanol",
      "Tertiary (3°) alkanol",
      "Dihydric alkanol"
    ],
    correctAnswer: 2,
    explanation: "The carbon carrying the –OH group is attached directly to three other carbon atoms (three methyl groups), making it a tertiary (3°) alkanol.",
    speedTactic: "Count C atoms attached to the C–OH carbon: 1=Primary, 2=Secondary, 3=Tertiary!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 363,
    text: "When a SECONDARY alkanol (such as propan-2-ol) is warmed with acidified potassium heptaoxodichromate(VI) (K₂Cr₂O₇/H⁺), what is formed?",
    options: [
      "An alkanoic acid",
      "An alkanone (ketone) and the solution turns from orange to green",
      "An alkane",
      "No oxidation reaction occurs"
    ],
    correctAnswer: 1,
    explanation: "1° alkanols oxidize -> alkanal -> alkanoic acid; 2° alkanols oxidize -> alkanone (ketone); 3° alkanols resist mild oxidation by acidified K₂Cr₂O₇.",
    speedTactic: "Oxidation ladder: 1° -> Aldehyde -> Acid; 2° -> Ketone; 3° -> NO reaction!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 364,
    text: "Which alcohol does NOT decolorize warm acidified KMnO₄ or turn acidified K₂Cr₂O₇ green?",
    options: [
      "Ethanol",
      "Propan-1-ol",
      "Propan-2-ol",
      "2-methylpropan-2-ol"
    ],
    correctAnswer: 3,
    explanation: "2-methylpropan-2-ol is a tertiary (3°) alkanol: the C–OH carbon lacks any hydrogen atom, so mild oxidizing agents cannot oxidize it.",
    speedTactic: "Resists K₂Cr₂O₇/KMnO₄ oxidation = TERTIARY (3°) alkanol!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 365,
    text: "In the fermentation of glucose (C₆H₁₂O₆) by yeast enzyme zymase to produce ethanol, what gas is evolved alongside ethanol?",
    options: ["Hydrogen", "Oxygen", "Carbon(IV) oxide (CO₂)", "Methane"],
    correctAnswer: 2,
    explanation: "C₆H₁₂O₆(aq) --(zymase)--> 2C₂H₅OH(aq) + 2CO₂(g). Notice 1 mole of glucose yields 2 moles of ethanol and 2 moles of CO₂.",
    speedTactic: "Fermentation: Glucose --(zymase, ~30°C, anaerobic)--> 2 Ethanol + 2 CO₂!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 366,
    text: "What happens when metallic sodium is dropped into pure dry ethanol?",
    options: [
      "No reaction takes place",
      "Effervescence of hydrogen gas occurs and sodium ethoxide (CH₃CH₂ONa) forms",
      "Ethene gas is liberated",
      "Ethanoic acid precipitates"
    ],
    correctAnswer: 1,
    explanation: "2C₂H₅OH + 2Na -> 2C₂H₅ONa + H₂(g). This test distinguishes alkanols (–OH) from ethers or hydrocarbons.",
    speedTactic: "Alkanol + Na -> H₂ gas + Sodium alkoxide (classic –OH group test)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 367,
    text: "Which pleasant fruity-smelling ester is formed when ethanol reacts with ethanoic acid in the presence of a few drops of concentrated H₂SO₄?",
    options: [
      "Methyl ethanoate",
      "Ethyl ethanoate (CH₃COOC₂H₅)",
      "Propyl methanoate",
      "Ethyl methanoate"
    ],
    correctAnswer: 1,
    explanation: "CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O. Conc. H₂SO₄ acts as both acid catalyst and dehydrating agent to shift equilibrium toward the ester.",
    speedTactic: "Name the alcohol part first (-yl), acid part second (-oate): Ethanol + Ethanoic acid -> ETHYL ETHANOATE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 368,
    text: "What is the IUPAC name of the ester CH₃CH₂COOCH₃?",
    options: [
      "Ethyl methanoate",
      "Methyl propanoate",
      "Propyl methanoate",
      "Methyl ethanoate"
    ],
    correctAnswer: 1,
    explanation: "The –OCH₃ group comes from methanol ('methyl') and the CH₃CH₂COO– acyl group has 3 carbons ('propanoate'), so the ester is methyl propanoate.",
    speedTactic: "Split at the single-bonded O: alkyl side (–CH₃ = Methyl) + carbonyl side (3 C's = Propanoate) -> Methyl propanoate!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 369,
    text: "Alkaline hydrolysis of fats and oils (glyceryl esters of long-chain fatty acids) using hot NaOH or KOH is called:",
    options: [
      "Esterification",
      "Saponification",
      "Cracking",
      "Fermentation"
    ],
    correctAnswer: 1,
    explanation: "Saponification hydrolyses natural triglycerides with alkali to yield soap (sodium/potassium salts of fatty acids) and glycerol (propane-1,2,3-triol).",
    speedTactic: "Fat/Oil + NaOH -> SOAP + Glycerol = SAPONIFICATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 370,
    text: "How are liquid vegetable oils (unsaturated) converted commercially into solid margarine (saturated)?",
    options: [
      "Hydrolysis with steam",
      "Catalytic hydrogenation using H₂ over finely divided nickel at ~180°C",
      "Oxidation with acidified KMnO₄",
      "Boiling with sodium hydroxide"
    ],
    correctAnswer: 1,
    explanation: "Hydrogen adds across C=C double bonds in liquid vegetable oils over a Ni catalyst, raising the melting point to produce semi-solid margarine.",
    speedTactic: "Oil -> Margarine = HYDROGENATION (H₂ + Ni catalyst at ~180°C)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 371,
    text: "Which reagent easily distinguishes ethanoic acid (CH₃COOH) from ethanol (C₂H₅OH)?",
    options: [
      "Metallic sodium",
      "Sodium trioxocarbonate(IV) (Na₂CO₃) or NaHCO₃ solution",
      "Water",
      "Bromine water"
    ],
    correctAnswer: 1,
    explanation: "Both react with Na to release H₂, but ONLY carboxylic acids (like CH₃COOH) are acidic enough to liberate CO₂ effervescence from Na₂CO₃ or NaHCO₃.",
    speedTactic: "Acid vs Alcohol: both react with Na! Use NaHCO₃/Na₂CO₃ -> fizzing CO₂ ONLY with carboxylic acid!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 372,
    text: "Why do soaps form scum with hard water whereas synthetic detergents do NOT?",
    options: [
      "Detergents do not dissolve in water",
      "Calcium and magnesium salts of soaps are insoluble (scum), while Ca²⁺/Mg²⁺ salts of detergents remain soluble",
      "Soaps are strong oxidizing agents",
      "Detergents contain sodium hydroxide"
    ],
    correctAnswer: 1,
    explanation: "Hard water contains Ca²⁺ and Mg²⁺ ions that precipitate stearate ions from soap as greasy scum, whereas alkylbenzene sulfonate ions in detergents remain soluble.",
    speedTactic: "Soap + hard water = insoluble Ca/Mg scum; Detergent + hard water = stays soluble, no scum!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 373,
    text: "Which statement distinguishes ADDITION polymerization from CONDENSATION polymerization?",
    options: [
      "Addition polymerization loses H₂O; condensation does not",
      "Addition joins unsaturated monomers (like ethene) with no small molecule lost; condensation joins monomers while eliminating a small molecule like H₂O or HCl",
      "Condensation only uses alkanes",
      "Addition always produces proteins"
    ],
    correctAnswer: 1,
    explanation: "In addition polymerization (e.g., polyethene, PVC), C=C bonds open and add with 100% atom economy; condensation (e.g., nylon, Terylene, proteins) eliminates H₂O or HCl per link.",
    speedTactic: "Addition = C=C monomers, NO by-product; Condensation = two functional groups, kicks out H₂O/HCl!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 374,
    text: "Which pair of monomers undergo condensation polymerization to form Nylon-6,6?",
    options: [
      "Ethene and propene",
      "Hexane-1,6-diamine and hexanedioic acid (adipic acid)",
      "Ethane-1,2-diol and benzene-1,4-dicarboxylic acid",
      "Glucose and fructose"
    ],
    correctAnswer: 1,
    explanation: "Nylon-6,6 is a polyamide formed from 6-carbon diamine (hexane-1,6-diamine) and 6-carbon dicarboxylic acid (hexanedioic acid), releasing H₂O.",
    speedTactic: "Nylon = POLYAMIDE (diamine + dioic acid); Terylene = POLYESTER (diol + dioic acid)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 375,
    text: "What type of synthetic polymer is Terylene (Dacron / PET), formed from ethane-1,2-diol and benzene-1,4-dicarboxylic acid?",
    options: ["Polyamide", "Polyester", "Polyalkene", "Polypeptide"],
    correctAnswer: 1,
    explanation: "Condensation between a diol (–OH) and a dicarboxylic acid (–COOH) forms repeating ester (–COO–) linkages, making Terylene a polyester.",
    speedTactic: "Diol + Dioic acid = Ester links -> POLYESTER (Terylene)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 376,
    text: "Which monomer polymerizes by addition to form polyvinyl chloride (PVC), widely used for electrical cable insulation and water pipes?",
    options: [
      "Tetrafluoroethene (CF₂=CF₂)",
      "Chloroethene (vinyl chloride, CH₂=CHCl)",
      "Phenylethene (styrene)",
      "Propene"
    ],
    correctAnswer: 1,
    explanation: "Polymerizing chloroethene (CH₂=CHCl) yields polychloroethene (PVC), –[CH₂–CHCl]ₙ–.",
    speedTactic: "PVC = Poly(Vinyl Chloride) = Poly(Chloroethene) from CH₂=CHCl!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 377,
    text: "Which reagent is used to distinguish between an ALKANAL (aldehyde, e.g., ethanal) and an ALKANONE (ketone, e.g., propanone)?",
    options: [
      "Bromine water",
      "Fehling's solution or Tollens' reagent (ammoniacal AgNO₃)",
      "Sodium hydroxide alone",
      "Concentrated H₂SO₄"
    ],
    correctAnswer: 1,
    explanation: "Aldehydes are easily oxidized and reduce Fehling's solution to a brick-red Cu₂O precipitate and Tollens' reagent to a silver mirror; ketones give no reaction.",
    speedTactic: "Aldehyde vs Ketone: Aldehyde gives SILVER MIRROR (Tollens) & BRICK-RED ppt (Fehling); Ketone = zero!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 378,
    text: "Which compound reacts with iodine and aqueous NaOH (iodoform test) to yield a pale-yellow crystalline precipitate with an antiseptic smell (CHI₃)?",
    options: [
      "Methanol (CH₃OH)",
      "Ethanol (CH₃CH₂OH) or Ethanal (CH₃CHO)",
      "Propan-1-ol (CH₃CH₂CH₂OH)",
      "Methanoic acid (HCOOH)"
    ],
    correctAnswer: 1,
    explanation: "The iodoform test is positive for compounds containing CH₃–C(=O)– or CH₃–CH(OH)– groups; among primary alcohols, ONLY ethanol gives yellow triiodomethane (CHI₃).",
    speedTactic: "Positive Iodoform (yellow CHI₃) = CH₃CO– or CH₃CH(OH)– -> Ethanol & Propan-2-ol pass; Methanol fails!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 379,
    text: "What is the functional linkage that joins amino acid monomers together inside a natural protein (polypeptide)?",
    options: [
      "Glycosidic bond (–C–O–C–)",
      "Peptide (amide) bond (–CONH–)",
      "Ester bond (–COO–)",
      "Ether bond (–O–)"
    ],
    correctAnswer: 1,
    explanation: "The –COOH of one amino acid condenses with the –NH₂ of the next, eliminating H₂O to form a peptide (amide) linkage, –CO–NH–.",
    speedTactic: "Proteins = Peptide/Amide bond (–CONH–); Starch/Cellulose = Glycosidic; Fats = Ester!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 380,
    text: "Complete acid hydrolysis of starch ((C₆H₁₀O₅)ₙ) yields which simple reducing sugar?",
    options: ["Sucrose", "Glucose", "Fructose only", "Ethanol"],
    correctAnswer: 1,
    explanation: "Starch is a polymer of α-glucose units; boiling with dilute mineral acid breaks every glycosidic bond to produce glucose (C₆H₁₂O₆).",
    speedTactic: "Starch + H₂O/H⁺ (boil) -> GLUCOSE (C₆H₁₂O₆)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 381,
    text: "Which disaccharide is a NON-REDUCING sugar and therefore does NOT form a brick-red precipitate when boiled directly with Fehling's solution?",
    options: ["Maltose", "Lactose", "Sucrose", "Glucose"],
    correctAnswer: 2,
    explanation: "In sucrose, both anomeric carbons of glucose and fructose are locked in the glycosidic bond, so it cannot reduce Cu²⁺ unless first hydrolysed with dilute acid.",
    speedTactic: "The famous NON-REDUCING sugar = SUCROSE (table sugar)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 382,
    text: "What is 'vulcanization' of natural rubber?",
    options: [
      "Dissolving rubber in petrol",
      "Heating natural rubber with sulfur to form cross-links between polymer chains, increasing strength and elasticity",
      "Cooling rubber to −50°C",
      "Reacting rubber with sodium hydroxide"
    ],
    correctAnswer: 1,
    explanation: "Sulfur forms covalent disulfide (–S–S–) cross-links across C=C bonds in polyisoprene chains, making rubber harder, less tacky, and far more durable for tyres.",
    speedTactic: "Vulcanization = Rubber + SULFUR + heat -> cross-links -> tough tyres!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 383,
    text: "What is the main difference between THERMOPLASTICS (e.g., polyethene, PVC) and THERMOSETTING plastics (e.g., Bakelite)?",
    options: [
      "Thermoplastics soften repeatedly on heating and can be remoulded; thermosets form rigid 3D cross-linked networks that do not soften on reheating",
      "Thermosets melt easily on gentle warming whereas thermoplastics never melt",
      "Thermoplastics are natural proteins",
      "Thermosets dissolve easily in cold water"
    ],
    correctAnswer: 0,
    explanation: "Thermoplastics have linear chains held by weak intermolecular forces so they melt and remould; thermosets have permanent covalent cross-links so they char rather than melt.",
    speedTactic: "ThermoPLASTIC = melts & remoulds (polyethene); ThermoSET = permanently SET by cross-links (Bakelite)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 384,
    text: "In the industrial distillation of fermented liquor (wash, ~10% ethanol), why can simple distillation not produce 100% pure ethanol beyond ~95.6%?",
    options: [
      "Ethanol decomposes at 78°C",
      "Ethanol and water form a constant-boiling azeotropic mixture at 95.6% ethanol",
      "Water freezes inside the condenser",
      "CO₂ blocks the condenser"
    ],
    correctAnswer: 1,
    explanation: "95.6% ethanol + 4.4% water boils as an azeotrope at 78.15°C; removing the remaining water requires a drying agent like CaO (quicklime) or benzene azeotropic distillation.",
    speedTactic: "95.6% ethanol = rectified spirit (azeotrope); use quicklime (CaO) to get 100% absolute ethanol!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 385,
    text: "What is 'methylated spirit' (denatured alcohol)?",
    options: [
      "100% pure methanol",
      "Ethanol mixed with toxic methanol (and pyridine/violet dye) to make it unfit for drinking without tax",
      "A mixture of methane and water",
      "Ethanoic acid dissolved in ethanol"
    ],
    correctAnswer: 1,
    explanation: "Industrial ethanol is rendered poisonous/unpalatable by adding ~5–10% methanol and colouring dye so it can be sold tax-free for laboratory/solvent uses.",
    speedTactic: "Methylated spirit = Ethanol spiked with toxic methanol + dye (solvent/burner fuel)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 386,
    text: "Which reagent confirms the presence of starch in food chemistry by turning it deep blue-black?",
    options: [
      "Fehling's solution",
      "Iodine in potassium iodide solution (I₂/KI)",
      "Biuret reagent",
      "Sudan III dye"
    ],
    correctAnswer: 1,
    explanation: "Iodine molecules fit inside the helical amylose chains of starch to form an intense blue-black complex.",
    speedTactic: "Starch + Iodine -> BLUE-BLACK; Protein + Biuret -> VIOLET/PURPLE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 387,
    text: "When 46 g of ethanol (C₂H₅OH, Mr = 46) reacts completely with excess ethanoic acid (60 g, Mr = 60), what is the theoretical maximum mass of ethyl ethanoate (CH₃COOC₂H₅, Mr = 88) obtained?",
    options: ["44 g", "60 g", "88 g", "106 g"],
    correctAnswer: 2,
    explanation: "46 g ethanol = 1 mol; 60 g ethanoic acid = 1 mol. In a 1:1 reaction, theoretical yield = 1 mol of ethyl ethanoate = 88 g.",
    speedTactic: "1 mol ethanol + 1 mol ethanoic acid -> 1 mol ethyl ethanoate (88 g)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 388,
    text: "What is the IUPAC name of the compound CH₃–CH(OH)–CH₂–CH₃?",
    options: [
      "Butan-1-ol",
      "Butan-2-ol",
      "2-methylpropan-1-ol",
      "Butanone"
    ],
    correctAnswer: 1,
    explanation: "Number the 4-carbon chain from the end closer to the –OH group so it gets locant 2: butan-2-ol.",
    speedTactic: "4 carbons + –OH on C-2 = butan-2-ol!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 389,
    text: "Why is ethanoic acid (CH₃COOH) a much stronger acid in water than ethanol (CH₃CH₂OH)?",
    options: [
      "Ethanoic acid has more hydrogen atoms",
      "The ethanoate ion (CH₃COO⁻) is stabilized by resonance delocalization over two oxygen atoms",
      "Ethanol cannot form hydrogen bonds",
      "Ethanoic acid has a lower molar mass"
    ],
    correctAnswer: 1,
    explanation: "Loss of H⁺ from ethanoic acid leaves CH₃COO⁻, whose negative charge is delocalized across both electronegative oxygen atoms, stabilizing the conjugate base.",
    speedTactic: "Resonance stabilization of CH₃COO⁻ makes carboxylic acids far more acidic than alcohols!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 390,
    text: "Which compound is produced when ethanol is oxidized completely by acidified potassium tetraoxomanganate(VII) under reflux?",
    options: ["Ethene", "Ethanal only", "Ethanoic acid (CH₃COOH)", "Methane"],
    correctAnswer: 2,
    explanation: "Refluxing ethanol with excess oxidizing agent (KMnO₄/H⁺ or K₂Cr₂O₇/H⁺) oxidizes it first to ethanal and then completely to ethanoic acid.",
    speedTactic: "Distil immediately -> Ethanal; Reflux with excess oxidant -> Ethanoic acid!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 391,
    text: "Which trihydric alcohol (triol) is obtained alongside soap during saponification and is used in cosmetics and explosives (nitroglycerine)?",
    options: [
      "Ethane-1,2-diol",
      "Propane-1,2,3-triol (glycerol)",
      "Methanol",
      "Phenol"
    ],
    correctAnswer: 1,
    explanation: "Fats and oils are triesters of glycerol (propane-1,2,3-triol); alkaline hydrolysis releases glycerol as a valuable sweet-tasting, hygroscopic by-product.",
    speedTactic: "Triglyceride + NaOH -> Soap + GLYCEROL (propane-1,2,3-triol)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 392,
    text: "What is the functional group present in all amino acids?",
    options: [
      "–OH and –CHO",
      "–NH₂ (amino) and –COOH (carboxyl)",
      "–COOR and –Cl",
      "–C≡N and –NO₂"
    ],
    correctAnswer: 1,
    explanation: "Amino acids are bifunctional molecules containing both a basic amino group (–NH₂) and an acidic carboxyl group (–COOH), allowing them to act as amphoteric zwitterions.",
    speedTactic: "AMINO (–NH₂) + ACID (–COOH) -> Zwitterion (both + and − charges)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 393,
    text: "In an esterification reaction CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O, why does adding concentrated H₂SO₄ improve the yield of ester?",
    options: [
      "It acts as an oxidizing agent",
      "It catalyzes the reaction AND absorbs the H₂O formed, shifting equilibrium right",
      "It precipitates ethyl ethanoate",
      "It converts ethanol into ethene"
    ],
    correctAnswer: 1,
    explanation: "Removing product water shifts the reversible esterification equilibrium toward the ester according to Le Chatelier's Principle, in addition to H⁺ catalysis.",
    speedTactic: "Conc. H₂SO₄ in esterification = Catalyst + Dehydrator (removes H₂O -> higher yield)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 394,
    text: "Which synthetic polymer is non-stick, chemically inert, and used to coat frying pans (Teflon)?",
    options: [
      "Polystyrene",
      "Polytetrafluoroethene (PTFE)",
      "Polypropene",
      "Nylon-6"
    ],
    correctAnswer: 1,
    explanation: "Polymerization of tetrafluoroethene (CF₂=CF₂) yields PTFE (Teflon), whose strong C–F bonds confer heat and chemical resistance plus low friction.",
    speedTactic: "Teflon (non-stick pans) = PTFE from CF₂=CF₂!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 395,
    text: "What happens when concentrated HNO₃ is warmed with a protein (such as egg albumin)?",
    options: [
      "The protein turns bright yellow (xanthoproteic test)",
      "The protein turns brick-red",
      "Blue-black colour appears",
      "Hydrogen gas evolves"
    ],
    correctAnswer: 0,
    explanation: "Nitration of benzene rings in aromatic amino acids (tyrosine/phenylalanine) gives a yellow colouration, deepening to orange upon adding NH₃(aq).",
    speedTactic: "Protein + conc. HNO₃ -> YELLOW (xanthoproteic test — same reason conc. HNO₃ stains skin yellow)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 396,
    text: "Which class of organic compounds has the general formula R–CO–R' (where R and R' are alkyl or aryl groups)?",
    options: ["Alkanals (aldehydes)", "Alkanones (ketones)", "Esters", "Ethers"],
    correctAnswer: 1,
    explanation: "Alkanones (ketones) contain a carbonyl (C=O) bonded to two carbon groups (R–CO–R'), whereas aldehydes have at least one H (R–CHO).",
    speedTactic: "R–CHO = Aldehyde; R–CO–R' = Ketone; R–COO–R' = Ester; R–O–R' = Ether!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 397,
    text: "Which statement explains why alkanoic acids like ethanoic acid can form dimers in the vapour phase or in non-polar solvents?",
    options: [
      "They polymerize by addition",
      "Two acid molecules pair up through two strong intermolecular hydrogen bonds between their –COOH groups",
      "They contain triple bonds",
      "They ionize completely in benzene"
    ],
    correctAnswer: 1,
    explanation: "Each –COOH group has both a hydrogen-bond donor (–OH) and acceptor (C=O), allowing two molecules to lock into a cyclic hydrogen-bonded dimer (apparent Mr = 120 for ethanoic acid).",
    speedTactic: "CH₃COOH dimers in benzene/vapour via 2 H-bonds -> apparent molar mass doubles (60 -> 120)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 398,
    text: "What is the main organic product when ethyl ethanoate (CH₃COOC₂H₅) is refluxed with dilute hydrochloric acid?",
    options: [
      "Sodium ethanoate and ethane",
      "Ethanoic acid and ethanol",
      "Ethene and carbon dioxide",
      "Ethanal and methanol"
    ],
    correctAnswer: 1,
    explanation: "Acid hydrolysis of an ester is the reverse of esterification, regenerating the parent carboxylic acid (CH₃COOH) and alcohol (C₂H₅OH).",
    speedTactic: "Acid hydrolysis of ester = exact reverse of esterification -> Acid + Alcohol!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 399,
    text: "Which natural carbohydrate is the structural polysaccharide of plant cell walls and cannot be digested by humans?",
    options: ["Glycogen", "Starch", "Cellulose", "Maltose"],
    correctAnswer: 2,
    explanation: "Cellulose consists of β-glucose chains linked by β-1,4-glycosidic bonds; humans lack cellulase enzymes to hydrolyse these bonds, so cellulose acts as dietary fibre.",
    speedTactic: "Plant cell walls = CELLULOSE (β-glucose polymer; indigestible fibre)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 400,
    text: "Which gas is produced when concentrated ethanoic acid reacts with magnesium ribbon?",
    options: ["Oxygen", "Carbon dioxide", "Hydrogen", "Methane"],
    correctAnswer: 2,
    explanation: "2CH₃COOH(aq) + Mg(s) -> (CH₃COO)₂Mg(aq) + H₂(g). Like mineral acids, carboxylic acids react with reactive metals to liberate hydrogen gas.",
    speedTactic: "Carboxylic acid + active metal (Mg/Zn) -> Salt + HYDROGEN gas!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
