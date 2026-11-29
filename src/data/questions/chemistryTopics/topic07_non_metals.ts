import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Non-Metals & Their Compounds';
const TAG = LIKELY_REPEATED_TAG;

export const chemistryTopic07: Question[] = [
  {
    id: 241,
    text: "Which laboratory reagent is used to dry ammonia gas (NH₃) without reacting with it?",
    options: [
      "Concentrated H₂SO₄",
      "Anhydrous CaCl₂",
      "Calcium oxide (quicklime, CaO)",
      "Phosphorus(V) oxide (P₄O₁₀)"
    ],
    correctAnswer: 2,
    explanation: "Ammonia is an alkaline gas, so it reacts with acidic drying agents (H₂SO₄, P₄O₁₀) and forms an adduct with CaCl₂ (CaCl₂·8NH₃). Basic CaO dries NH₃ cleanly.",
    speedTactic: "Alkaline NH₃ must be dried with BASIC quicklime (CaO) — never H₂SO₄ or CaCl₂!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 242,
    text: "By which method is dry ammonia gas collected in the laboratory?",
    options: [
      "Upward delivery (downward displacement of air)",
      "Downward delivery (upward displacement of air)",
      "Displacement of cold water",
      "Bubble through concentrated NaOH"
    ],
    correctAnswer: 0,
    explanation: "Ammonia (Mr = 17) is lighter than air (Mr ≈ 29) and extremely soluble in water, so it is collected by upward delivery (inverting the gas jar).",
    speedTactic: "NH₃ (17) < Air (29) and super water-soluble -> UPWARD delivery!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 243,
    text: "Which gas turns damp red litmus paper blue and gives dense white fumes with concentrated HCl vapour?",
    options: ["Hydrogen chloride", "Chlorine", "Ammonia", "Sulfur(IV) oxide"],
    correctAnswer: 2,
    explanation: "Ammonia is the only common alkaline gas (turning moist red litmus blue) and reacts with HCl gas to form solid white fumes of ammonium chloride (NH₄Cl).",
    speedTactic: "Turns red litmus blue + white fumes with HCl = AMMONIA (NH₃)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 244,
    text: "In the Contact Process for manufacturing H₂SO₄, why is SO₃ dissolved in concentrated H₂SO₄ rather than directly in water?",
    options: [
      "SO₃ is completely insoluble in water",
      "Dissolving SO₃ directly in water is violently exothermic and forms corrosive acid mist",
      "Water oxidizes SO₃ back to sulfur",
      "Concentrated H₂SO₄ acts as a bleaching agent"
    ],
    correctAnswer: 1,
    explanation: "Reaction of SO₃ with water releases massive heat, creating a dense, hard-to-condense mist of H₂SO₄ droplets. Absorbing SO₃ in 98% H₂SO₄ safely forms oleum (H₂S₂O₇), which is then diluted.",
    speedTactic: "SO₃ + water = dangerous acid fog; SO₃ + H₂SO₄ = oleum (H₂S₂O₇) safely!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 245,
    text: "Which allotrope of carbon conducts electricity and is used as an inert electrode and lubricant?",
    options: ["Diamond", "Graphite", "Charcoal", "Lampblack"],
    correctAnswer: 1,
    explanation: "In graphite, each carbon atom bonds to 3 others leaving one delocalized π-electron per atom free to carry current, while weak forces between layers allow sliding (lubrication).",
    speedTactic: "Graphite = 3 bonds + 1 free electron -> conducts electricity + slippery layers!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 246,
    text: "Why is concentrated tetraoxosulfate(VI) acid (H₂SO₄) used as a dehydrating agent on sucrose (C₁₂H₂₂O₁₁)?",
    options: [
      "It oxidizes sucrose to carbon monoxide",
      "It removes hydrogen and oxygen in a 2:1 ratio as water, leaving black carbon",
      "It dissolves sucrose without chemical change",
      "It polymerizes sucrose into starch"
    ],
    correctAnswer: 1,
    explanation: "Conc. H₂SO₄ strips the elements of water (11 H₂O) from C₁₂H₂₂O₁₁, leaving a porous black column of pure carbon (charring).",
    speedTactic: "Conc. H₂SO₄ removes H & O as H₂O -> sugar turns into black carbon!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 247,
    text: "Which gas turns acidified potassium tetraoxomanganate(VII) (KMnO₄) from purple to colourless AND acidified potassium heptaoxodichromate(VI) from orange to green?",
    options: ["CO₂", "SO₂", "N₂O", "HCl"],
    correctAnswer: 1,
    explanation: "Sulfur(IV) oxide (SO₂) is a strong reducing agent in solution: it reduces purple MnO₄⁻ to colourless Mn²⁺ and orange Cr₂O₇²⁻ to green Cr³⁺.",
    speedTactic: "SO₂ bleaches purple KMnO₄ -> colourless & turns orange K₂Cr₂O₇ -> green!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 248,
    text: "How does bleaching by chlorine differ fundamentally from bleaching by sulfur(IV) oxide (SO₂)?",
    options: [
      "Chlorine bleaches by reduction; SO₂ bleaches by oxidation",
      "Chlorine bleaches permanently by oxidation (via HOCl); SO₂ bleaches temporarily by reduction",
      "Both bleach permanently by oxidation",
      "Chlorine works without moisture whereas SO₂ requires high temperature"
    ],
    correctAnswer: 1,
    explanation: "Moist Cl₂ forms HOCl which oxidizes dyes permanently; moist SO₂ reduces dyes, which can slowly re-oxidize in air (temporary bleaching, e.g., straw turning yellow).",
    speedTactic: "Cl₂ = OXIDATION (Permanent); SO₂ = REDUCTION (Temporary)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 249,
    text: "What happens when chlorine gas is bubbled into cold, dilute sodium hydroxide solution?",
    options: [
      "NaCl and NaClO₃ are formed",
      "NaCl, NaClO (sodium oxochlorate(I)), and H₂O are formed",
      "Only NaCl and H₂ are formed",
      "No reaction occurs"
    ],
    correctAnswer: 1,
    explanation: "Cl₂ + 2NaOH (cold, dilute) -> NaCl + NaClO + H₂O. Hot concentrated NaOH instead produces NaClO₃.",
    speedTactic: "Cold dilute NaOH + Cl₂ -> NaClO (bleach); Hot conc. NaOH + Cl₂ -> NaClO₃!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 250,
    text: "Which halogen is a dark-violet volatile solid at room temperature that sublimes on gentle warming?",
    options: ["Fluorine", "Chlorine", "Bromine", "Iodine"],
    correctAnswer: 3,
    explanation: "Down Group 17: F₂ (pale yellow gas), Cl₂ (greenish-yellow gas), Br₂ (reddish-brown liquid), I₂ (shiny black/dark-violet solid that sublimes to violet vapour).",
    speedTactic: "F₂(gas) -> Cl₂(gas) -> Br₂(liquid) -> I₂(subliming dark solid)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 251,
    text: "Which reaction demonstrates that chlorine is a stronger oxidizing agent than bromine and iodine?",
    options: [
      "Cl₂ + 2KBr -> 2KCl + Br₂",
      "Br₂ + 2KCl -> 2KBr + Cl₂",
      "I₂ + 2KBr -> 2KI + Br₂",
      "Cl₂ + 2KF -> 2KCl + F₂"
    ],
    correctAnswer: 0,
    explanation: "Reactivity (oxidizing power) of halogens decreases down Group 17: F₂ > Cl₂ > Br₂ > I₂, so Cl₂ displaces Br⁻ (turning colourless KBr brown) and I⁻ from solution.",
    speedTactic: "Top halogen displaces lower halide! Cl₂ kicks out Br₂ and I₂!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 252,
    text: "In the laboratory preparation of dry chlorine from MnO₂ and concentrated HCl, why is the gas first passed through water before concentrated H₂SO₄?",
    options: [
      "To oxidize HCl into more chlorine",
      "To remove hydrogen chloride (HCl) gas impurity before drying with conc. H₂SO₄",
      "To cool the chlorine down to liquid",
      "To remove oxygen gas"
    ],
    correctAnswer: 1,
    explanation: "HCl vapour escapes along with Cl₂; passing the mixture through water dissolves highly soluble HCl while most Cl₂ passes on to be dried by conc. H₂SO₄.",
    speedTactic: "Order matters: 1st Water (removes HCl impurity) -> 2nd Conc. H₂SO₄ (dries Cl₂)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 253,
    text: "What is the main industrial process for obtaining nitrogen and oxygen gases from air?",
    options: [
      "Electrolysis of liquid water",
      "Fractional distillation of liquefied air",
      "Thermal decomposition of ammonium nitrate",
      "Passing air over heated copper"
    ],
    correctAnswer: 1,
    explanation: "Air is cleaned of CO₂ and H₂O, liquefied by compression and cooling, and separated by fractional distillation (N₂ boils at −196°C, O₂ at −183°C).",
    speedTactic: "Industrial N₂ & O₂ = Fractional distillation of liquid air (N₂ boils off first at −196°C)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 254,
    text: "Which gas is formed when copper turnings react with MODERATELY DILUTE trioxonitrate(V) acid (HNO₃)?",
    options: ["H₂", "NO (nitrogen(II) oxide)", "NH₃", "N₂O₅"],
    correctAnswer: 1,
    explanation: "3Cu + 8HNO₃(dilute) -> 3Cu(NO₃)₂ + 4H₂O + 2NO. With concentrated HNO₃, brown NO₂ gas is evolved instead. Hydrogen is not evolved because HNO₃ is a strong oxidizing acid.",
    speedTactic: "Cu + dilute HNO₃ -> colourless NO (turns brown in air); Cu + conc. HNO₃ -> brown NO₂!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 255,
    text: "Why is brown iron(II) sulfate ring formed in the 'brown ring test' for trioxonitrate(V) (NO₃⁻) ions?",
    options: [
      "Formation of iron(III) oxide",
      "Formation of the nitrosyl complex [Fe(H₂O)₅NO]²⁺ (or FeSO₄·NO) at the acid-solution junction",
      "Precipitation of iron(II) sulfide",
      "Release of brown bromine vapour"
    ],
    correctAnswer: 1,
    explanation: "Conc. H₂SO₄ sinks below the aqueous FeSO₄ + NO₃⁻ layer, releasing NO which coordinates to Fe²⁺ to form a brown ring of [Fe(H₂O)₅NO]²⁺ at the interface.",
    speedTactic: "Brown ring test (NO₃⁻): freshly made FeSO₄ + conc. H₂SO₄ -> brown FeSO₄·NO ring!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 256,
    text: "In the Ostwald process for manufacturing nitric acid (HNO₃), ammonia is first catalytically oxidized by air over heated platinum-rhodium gauze to produce:",
    options: ["N₂", "NO", "N₂O", "NH₄NO₃"],
    correctAnswer: 1,
    explanation: "4NH₃(g) + 5O₂(g) -> 4NO(g) + 6H₂O(g) at ~850–900°C over Pt/Rh catalyst. NO is then oxidized to NO₂ and absorbed in water with oxygen to give HNO₃.",
    speedTactic: "Ostwald process step 1: NH₃ + O₂ --(Pt/Rh)--> NO!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 257,
    text: "What happens when carbon(IV) oxide (CO₂) is passed continuously in EXCESS through limewater (Ca(OH)₂)?",
    options: [
      "A permanent thick white precipitate remains",
      "First a white precipitate (CaCO₃) forms, which then dissolves to a clear solution of Ca(HCO₃)₂",
      "The solution turns deep blue",
      "Calcium oxide settles out immediately"
    ],
    correctAnswer: 1,
    explanation: "Initially CO₂ + Ca(OH)₂ -> CaCO₃(s)↓ (milky) + H₂O. Excess CO₂ converts insoluble CaCO₃ into soluble calcium hydrogentrioxocarbonate(IV), Ca(HCO₃)₂.",
    speedTactic: "Little CO₂ -> milky CaCO₃; Excess CO₂ -> dissolves into clear Ca(HCO₃)₂!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 258,
    text: "Which gas is the chief cause of carbon monoxide poisoning when charcoal is burned in a poorly ventilated room?",
    options: [
      "CO₂, which freezes blood plasma",
      "CO, which binds irreversibly to haemoglobin forming carboxyhaemoglobin",
      "NO₂, which dissolves bone marrow",
      "SO₂, which precipitates red blood cells"
    ],
    correctAnswer: 1,
    explanation: "Carbon(II) oxide (CO) has ~200× higher affinity for haemoglobin than O₂, forming stable carboxyhaemoglobin and starving tissues of oxygen.",
    speedTactic: "CO binds tightly to haemoglobin -> carboxyhaemoglobin -> suffocation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 259,
    text: "What is the main component of 'water gas', an important industrial fuel and synthesis gas?",
    options: [
      "CO₂ + H₂O",
      "CO + H₂",
      "CH₄ + N₂",
      "CO + N₂"
    ],
    correctAnswer: 1,
    explanation: "Passing steam over red-hot coke yields water gas: C(s) + H₂O(g) -> CO(g) + H₂(g). Producer gas is CO + N₂.",
    speedTactic: "Water gas = CO + H₂ (from steam + hot coke); Producer gas = CO + N₂ (from air + hot coke)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 260,
    text: "Which oxide of nitrogen is neutral to litmus, supports combustion almost like oxygen, and is known as 'laughing gas'?",
    options: ["NO", "N₂O", "NO₂", "N₂O₅"],
    correctAnswer: 1,
    explanation: "Dinitrogen(I) oxide (N₂O) is a sweet-smelling neutral gas used as a mild anaesthetic; it relights a glowing splint by decomposing to N₂ and O₂.",
    speedTactic: "N₂O = laughing gas, neutral oxide, relights a glowing splint (like O₂)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 261,
    text: "In the Frasch process for mining underground sulfur, what three concentric pipes carry into/out of the sulfur bed?",
    options: [
      "Cold water, hydrogen gas, and liquid sulfur",
      "Superheated water (~170°C), compressed hot air, and molten sulfur",
      "Dilute acid, steam, and sulfur dioxide",
      "Liquid nitrogen, oxygen, and powdered sulfur"
    ],
    correctAnswer: 1,
    explanation: "Superheated water melts the sulfur underground, compressed air forces the frothy molten sulfur up the middle pipe to the surface.",
    speedTactic: "Frasch sulfur mining: Superheated water melts + Compressed air lifts molten sulfur!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 262,
    text: "Which pair of sulfur allotropes are crystalline and differ mainly in crystal shape and transition temperature (96°C)?",
    options: [
      "Plastic sulfur and colloidal sulfur",
      "Rhombic (α) sulfur and monoclinic (β) sulfur",
      "Flowers of sulfur and milk of sulfur",
      "Rhombic sulfur and amorphous sulfur"
    ],
    correctAnswer: 1,
    explanation: "Rhombic sulfur is stable below 96°C and monoclinic (needle-shaped) sulfur is stable between 96°C and 119°C; both consist of crown-shaped S₈ rings.",
    speedTactic: "Crystalline sulfur allotropes: Rhombic (<96°C) ⇌ Monoclinic (>96°C)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 263,
    text: "What is observed when hydrogen sulfide (H₂S) gas is passed through an aqueous solution of copper(II) tetraoxosulfate(VI)?",
    options: [
      "A yellow precipitate of sulfur only",
      "A black precipitate of copper(II) sulfide (CuS)",
      "The blue solution turns colourless with no precipitate",
      "A white precipitate of CuSO₄"
    ],
    correctAnswer: 1,
    explanation: "Cu²⁺(aq) + H₂S(g) -> CuS(s)↓ (black precipitate) + 2H⁺(aq). H₂S also darkens lead(II) ethanoate paper black (PbS).",
    speedTactic: "H₂S + Cu²⁺ or Pb²⁺ -> BLACK precipitate (CuS or PbS)! Rotten-egg smell!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 264,
    text: "Which halogen acid is the STRONGEST reducing agent and cannot be prepared pure by reacting its sodium salt with concentrated H₂SO₄?",
    options: ["HF", "HCl", "HBr", "HI"],
    correctAnswer: 3,
    explanation: "Reducing power of halide ions increases down the group (I⁻ > Br⁻ > Cl⁻ > F⁻). Conc. H₂SO₄ oxidizes HI into dark violet iodine (I₂) and H₂S.",
    speedTactic: "Conc. H₂SO₄ oxidizes HBr and HI (especially HI -> I₂)! Use H₃PO₄ instead!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 265,
    text: "Why is hydrogen chloride gas collected by downward delivery and NOT over water?",
    options: [
      "It reacts explosively with water",
      "It is denser than air and extremely soluble in water",
      "It is lighter than air and insoluble in water",
      "It decomposes into H₂ and Cl₂ on contact with water"
    ],
    correctAnswer: 1,
    explanation: "HCl (Mr = 36.5) is denser than air (29) and dissolves enormously in water (fountain experiment) to form hydrochloric acid.",
    speedTactic: "HCl (36.5) > Air (29) & fountain-soluble in water -> DOWNWARD delivery!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 266,
    text: "Which noble gas is most abundant in Earth's dry atmosphere (~0.93%) and is used to fill incandescent light bulbs and provide inert atmospheres for welding?",
    options: ["Helium", "Neon", "Argon", "Krypton"],
    correctAnswer: 2,
    explanation: "Argon makes up nearly 1% of dry air, making it far cheaper and more abundant than helium or neon for inert bulb filling and arc welding.",
    speedTactic: "Air = 78% N₂, 21% O₂, 0.93% ARGON (by far the #1 noble gas in air)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 267,
    text: "Temporary hardness of water is caused by dissolved ______ and can be removed by boiling.",
    options: [
      "CaSO₄ and MgSO₄",
      "Ca(HCO₃)₂ and Mg(HCO₃)₂",
      "NaCl and KCl",
      "CaCl₂ and MgCl₂"
    ],
    correctAnswer: 1,
    explanation: "Hydrogentrioxocarbonates of Ca²⁺ and Mg²⁺ decompose on boiling to insoluble carbonates (fur/scale), removing temporary hardness.",
    speedTactic: "Temporary hardness = Ca/Mg(HCO₃)₂ (removed by boiling); Permanent = Ca/Mg SO₄/Cl₂ (use Na₂CO₃ or ion-exchange)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 268,
    text: "Which compound is added to permanently hard water to precipitate Ca²⁺ and Mg²⁺ ions as insoluble carbonates?",
    options: [
      "Sodium chloride (NaCl)",
      "Sodium trioxocarbonate(IV) (washing soda, Na₂CO₃)",
      "Calcium sulfate (CaSO₄)",
      "Ammonium chloride (NH₄Cl)"
    ],
    correctAnswer: 1,
    explanation: "Na₂CO₃ provides CO₃²⁻ ions which precipitate both temporary and permanent hardness ions: Ca²⁺ + CO₃²⁻ -> CaCO₃(s)↓.",
    speedTactic: "Washing soda (Na₂CO₃) removes BOTH temporary and permanent water hardness!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 269,
    text: "Why is chlorine added in small controlled amounts during municipal water treatment?",
    options: [
      "To soften hard water",
      "To coagulate mud particles",
      "To kill harmful disease-causing bacteria (disinfection)",
      "To add fluoride for teeth"
    ],
    correctAnswer: 2,
    explanation: "Chlorination destroys pathogenic microorganisms in treated water. Alum is used for coagulation, and lime/soda for softening.",
    speedTactic: "Water treatment: Alum = coagulates dirt; Sand = filters; Cl₂ = kills germs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 270,
    text: "What happens when concentrated trioxonitrate(V) acid (HNO₃) is left exposed to sunlight in a clear glass bottle?",
    options: [
      "It turns yellow-brown due to slow decomposition forming NO₂",
      "It freezes into white crystals",
      "It turns completely blue",
      "It loses all acidity instantly"
    ],
    correctAnswer: 0,
    explanation: "4HNO₃ -> 4NO₂ + 2H₂O + O₂. Dissolved brown NO₂ gives pure conc. HNO₃ a yellow colour, which is why it is stored in dark amber bottles.",
    speedTactic: "Sunlight decomposes HNO₃ -> NO₂ (brown gas dissolves -> yellow acid) -> store in brown bottles!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 271,
    text: "Which gas is evolved when ammonium chloride (NH₄Cl) is warmed gently with calcium hydroxide (slaked lime)?",
    options: ["Hydrogen chloride", "Nitrogen", "Ammonia", "Chlorine"],
    correctAnswer: 2,
    explanation: "2NH₄Cl(s) + Ca(OH)₂(s) -> CaCl₂(s) + 2H₂O(l) + 2NH₃(g). This is the standard laboratory preparation of ammonia gas.",
    speedTactic: "Ammonium salt + Alkali (Ca(OH)₂ or NaOH) + heat -> AMMONIA gas!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 272,
    text: "Why is hydrogen gas no longer widely used in weather and passenger airships despite having the lowest density?",
    options: [
      "It diffuses too slowly",
      "It forms an explosive mixture with atmospheric oxygen",
      "It is denser than helium",
      "It turns blue in sunlight"
    ],
    correctAnswer: 1,
    explanation: "Hydrogen is highly flammable and reacts explosively with air/oxygen; non-flammable helium is preferred for airships and balloons.",
    speedTactic: "H₂ is lightest but explosive; He is slightly heavier but non-flammable (safe)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 273,
    text: "What is the purpose of passing coal gas or natural gas over iron(III) oxide or alkali scrubbers before distribution?",
    options: [
      "To add methane",
      "To remove toxic/corrosive acidic gases like H₂S and CO₂",
      "To convert carbon monoxide into diamond",
      "To raise nitrogen content"
    ],
    correctAnswer: 1,
    explanation: "Sulfur impurities such as H₂S corrode pipes and burn to acidic SO₂; removing H₂S prevents equipment damage and acid rain.",
    speedTactic: "Scrubbing H₂S/CO₂ prevents pipeline corrosion and acid-rain pollution!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 274,
    text: "What is observed when concentrated H₂SO₄ is added to blue hydrated copper(II) tetraoxosulfate(VI) crystals (CuSO₄·5H₂O)?",
    options: [
      "The crystals turn black",
      "The blue crystals turn white as water of crystallization is removed",
      "The crystals turn green",
      "Effervescence of hydrogen occurs"
    ],
    correctAnswer: 1,
    explanation: "As a powerful dehydrating agent, conc. H₂SO₄ strips the 5 moles of water of crystallization, leaving white anhydrous CuSO₄.",
    speedTactic: "Blue CuSO₄·5H₂O --(conc. H₂SO₄)--> White anhydrous CuSO₄!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 275,
    text: "In the thermal decomposition of ammonium trioxonitrate(V) (NH₄NO₃) vs ammonium trioxonitrate(III) (NH₄NO₂), the main nitrogen-containing gases formed are respectively:",
    options: [
      "N₂O and N₂",
      "NO₂ and NH₃",
      "NH₃ and NO",
      "N₂ and N₂O"
    ],
    correctAnswer: 0,
    explanation: "NH₄NO₃ -> N₂O + 2H₂O (laughing gas); NH₄NO₂ -> N₂ + 2H₂O (standard lab prep of nitrogen gas).",
    speedTactic: "NH₄NO₃ gives N₂O (more O); NH₄NO₂ gives N₂ (less O)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 276,
    text: "Which gas is a major contributor to acid rain besides sulfur(IV) oxide (SO₂)?",
    options: ["Methane (CH₄)", "Nitrogen(IV) oxide (NO₂)", "Argon (Ar)", "Helium (He)"],
    correctAnswer: 1,
    explanation: "Car engines and power plants emit NO and NO₂; NO₂ dissolves in rainwater with O₂ to form nitric acid (HNO₃), contributing alongside H₂SO₄ to acid rain.",
    speedTactic: "Acid rain culprits = SO₂ (gives H₂SO₃/H₂SO₄) + NO₂ (gives HNO₃)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 277,
    text: "When excess ammonia solution (NH₃(aq)) is added to aqueous copper(II) tetraoxosulfate(VI), what is the final appearance?",
    options: [
      "A clear colourless solution",
      "A pale blue precipitate that dissolves to give a deep royal-blue solution",
      "A brick-red precipitate",
      "A white gelatinous precipitate"
    ],
    correctAnswer: 1,
    explanation: "Initial NH₃(aq) precipitates light blue Cu(OH)₂, which dissolves in excess NH₃(aq) to form the deep royal-blue tetraamminecopper(II) complex, [Cu(NH₃)₄]²⁺.",
    speedTactic: "Cu²⁺ + excess NH₃(aq) -> DEEP ROYAL BLUE [Cu(NH₃)₄]²⁺!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 278,
    text: "Which element is stored underwater to prevent spontaneous ignition in air, whereas sodium is stored under paraffin oil?",
    options: ["Red phosphorus", "White phosphorus", "Sulfur", "Potassium"],
    correctAnswer: 1,
    explanation: "White phosphorus ignites around 30–35°C in air and does not react with water, so it is safely kept submerged under cold water.",
    speedTactic: "White phosphorus -> under WATER; Sodium/Potassium -> under PARAFFIN oil!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 279,
    text: "Which reagent distinguishes CO₂ from SO₂ cleanly?",
    options: [
      "Litmus paper",
      "Acidified potassium heptaoxodichromate(VI) (K₂Cr₂O₇) paper",
      "Limewater alone",
      "Phenolphthalein"
    ],
    correctAnswer: 1,
    explanation: "Both CO₂ and SO₂ are acidic gases that turn limewater milky initially, but only reducing SO₂ turns orange acidified K₂Cr₂O₇ paper green.",
    speedTactic: "Both turn limewater milky! Use orange K₂Cr₂O₇ -> SO₂ turns it GREEN, CO₂ gives no change!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 280,
    text: "Which silicon compound makes up ordinary quartz sand and is used as the main raw material in glass making?",
    options: [
      "Silicon carbide (SiC)",
      "Silicon(IV) oxide (silica, SiO₂)",
      "Silane (SiH₄)",
      "Silicon tetrachloride (SiCl₄)"
    ],
    correctAnswer: 1,
    explanation: "Silica (SiO₂) forms a giant covalent network crystal in quartz/sand and is fused with Na₂CO₃ and CaCO₃ to manufacture soda-lime glass.",
    speedTactic: "Sand/Quartz = giant covalent SiO₂ (melts very high, used in glass)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  }
];
