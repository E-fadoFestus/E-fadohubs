import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Nutrition, Photosynthesis, Food Tests & Enzymes';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic03: Question[] = [
  {
    id: 81,
    text: "During the light-dependent stage of photosynthesis inside chloroplast grana, what causes the splitting of water molecules (photolysis) and what gas is released?",
    options: [
      "Carbon dioxide splits water releasing hydrogen",
      "Light energy absorbed by chlorophyll splits water releasing oxygen gas (O₂)",
      "ATP splits glucose releasing carbon dioxide",
      "Dark enzymes split water releasing nitrogen"
    ],
    correctAnswer: 1,
    explanation: "In the light reaction (thylakoid membranes), light energy excites chlorophyll electrons and splits water (2H₂O -> 4H⁺ + 4e⁻ + O₂), releasing oxygen as a by-product and generating ATP + NADPH.",
    speedTactic: "Light stage (Grana) = Photolysis of H₂O -> O₂ gas + ATP + NADPH; Dark stage (Stroma) = CO₂ -> Sugar!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 82,
    text: "In which part of the chloroplast does the light-independent stage (Calvin cycle) occur to fix carbon(IV) oxide into carbohydrates?",
    options: ["Thylakoid lumen", "Stroma", "Outer membrane", "Cristae"],
    correctAnswer: 1,
    explanation: "Enzymes of the Calvin cycle (including RuBisCO) reside in the watery stroma of the chloroplast, using ATP and NADPH from the light stage to reduce CO₂ into glucose.",
    speedTactic: "Light stage = GRANA (thylakoids); Dark stage (Calvin cycle) = STROMA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 83,
    text: "When testing a green leaf for starch, why is the leaf first boiled in water and then heated in ethanol inside a water bath?",
    options: [
      "Water dissolves starch; ethanol turns starch blue",
      "Boiling water kills cells and bursts starch grains; hot ethanol removes green chlorophyll so iodine colour is visible",
      "Ethanol adds glucose to the leaf",
      "Boiling water supplies oxygen for photosynthesis"
    ],
    correctAnswer: 1,
    explanation: "Boiling stops enzymatic reactions and softens membranes; warm ethanol decolourizes the leaf by extracting chlorophyll (heated in a water bath because ethanol is flammable).",
    speedTactic: "Starch leaf test: 1. Boil water (kill/soften) -> 2. Hot ethanol in water bath (remove chlorophyll) -> 3. Warm water rinse -> 4. Iodine (blue-black)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 84,
    text: "In an experiment to prove that carbon(IV) oxide is necessary for photosynthesis, a potted plant leaf is enclosed in a conical flask containing:",
    options: [
      "Limewater only",
      "Sodium hydroxide (NaOH) or potassium hydroxide (KOH) solution",
      "Concentrated sulfuric acid",
      "Sodium chloride solution"
    ],
    correctAnswer: 1,
    explanation: "Strong alkalis like KOH or NaOH (soda lime) absorb CO₂ inside the flask; when tested with iodine afterward, the enclosed leaf lacks starch while the control leaf turns blue-black.",
    speedTactic: "Soda lime / KOH / NaOH = absorbs CO₂ in photosynthesis experiments!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 85,
    text: "A plant growing in soil deficient in MAGNESIUM ions (Mg²⁺) develops yellowing between leaf veins (chlorosis) because magnesium is:",
    options: [
      "Required to form cellulose",
      "The central metal atom in the chlorophyll molecule",
      "Used to open guard cells directly",
      "Needed only for root hair growth"
    ],
    correctAnswer: 1,
    explanation: "Each chlorophyll molecule has a Mg²⁺ ion at the centre of its porphyrin ring. Nitrogen and iron deficiencies also cause chlorosis, while phosphorus deficiency stunts roots and gives purplish leaves.",
    speedTactic: "Mg²⁺ = heart of CHLOROPHYLL (lack -> yellow chlorosis); NO₃⁻ = proteins/DNA (stunted + yellow)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 86,
    text: "When a food extract is boiled with Benedict's (or Fehling's) solution and changes from blue through green/yellow to a brick-red precipitate, the food contains:",
    options: ["Starch", "Reducing sugar (e.g., glucose, maltose)", "Protein", "Lipids"],
    correctAnswer: 1,
    explanation: "Reducing sugars reduce blue Cu²⁺ ions in alkaline Benedict's/Fehling's reagent to insoluble brick-red copper(I) oxide (Cu₂O) upon heating.",
    speedTactic: "Benedict's / Fehling's + heat -> BRICK-RED ppt = REDUCING SUGAR!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 87,
    text: "What reagent combination is used in the Biuret test for PROTEINS, and what is the positive colour change?",
    options: [
      "Iodine solution -> blue-black",
      "Dilute NaOH followed by 1% CuSO₄ solution -> violet/purple colour",
      "Millon's reagent -> green precipitate",
      "Sudan III -> black ring"
    ],
    correctAnswer: 1,
    explanation: "In the Biuret test, peptide bonds (–CONH–) coordinate with Cu²⁺ ions in alkaline solution (NaOH + CuSO₄) to produce a violet/purple colour without heating.",
    speedTactic: "Biuret (NaOH + CuSO₄, cold) -> VIOLET/PURPLE = Protein!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 88,
    text: "Which food test identifies FATS AND OILS by forming a milky white emulsion when ethanol is mixed with water?",
    options: [
      "Biuret test",
      "Ethanol emulsion test (or Sudan III red stain / translucent paper spot)",
      "Fehling's test",
      "Iodine test"
    ],
    correctAnswer: 1,
    explanation: "Lipids dissolve in ethanol but are insoluble in water; pouring the ethanolic extract into cold water precipitates tiny lipid droplets as a cloudy white emulsion (Sudan III stains them red).",
    speedTactic: "Fats/Oils: Ethanol + Water -> CLOUDY WHITE EMULSION (or Sudan III -> Red layer)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 89,
    text: "Which digestive enzyme works best in the strongly acidic environment (pH ~2) of the human stomach?",
    options: ["Salivary amylase (ptyalin)", "Pepsin", "Trypsin", "Pancreatic lipase"],
    correctAnswer: 1,
    explanation: "Gastric HCl activates pepsinogen to pepsin and provides its optimum pH (~1.5–2.5) to hydrolyse proteins into shorter polypeptides (peptones). Salivary amylase is inactivated in the stomach.",
    speedTactic: "Stomach (pH 2) = PEPSIN (proteins -> peptones) + RENNIN (curdles milk in babies)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 90,
    text: "What is the primary function of BILE, produced by the liver and stored in the gall bladder?",
    options: [
      "It contains amylase to digest starch",
      "It neutralizes acidic chyme and emulsifies large fat globules into tiny droplets to increase surface area for lipase",
      "It converts glucose into glycogen inside the mouth",
      "It digests proteins into amino acids"
    ],
    correctAnswer: 1,
    explanation: "Bile contains NO digestive enzymes; its alkaline HCO₃⁻ neutralizes stomach acid and its bile salts physically break fat globules into tiny droplets (emulsification) for rapid lipase action.",
    speedTactic: "Bile has ZERO enzymes! It EMULSIFIES fats + neutralizes HCl chyme!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 91,
    text: "Which final end-products of digestion are absorbed directly into the lacteals (lymphatic capillaries) of intestinal villi rather than blood capillaries?",
    options: [
      "Glucose and amino acids",
      "Fatty acids and glycerol (recombined as chylomicrons)",
      "Mineral salts and vitamin C",
      "Fructose and galactose"
    ],
    correctAnswer: 1,
    explanation: "Monosaccharides and amino acids enter villus blood capillaries (flowing via hepatic portal vein to the liver), whereas long-chain fatty acids and glycerol enter the central lacteal lymph vessel.",
    speedTactic: "Blood capillaries = Glucose + Amino acids; LACTEAL = Fatty acids + Glycerol!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 92,
    text: "What is the normal permanent human adult dental formula (one side of upper/lower jaw)?",
    options: [
      "I 2/2, C 1/1, P 2/2, M 3/3 (Total = 32)",
      "I 2/2, C 1/1, P 2/2, M 2/2 (Total = 28)",
      "I 3/3, C 1/1, P 4/4, M 2/2 (Total = 40)",
      "I 0/3, C 0/1, P 3/3, M 3/3 (Total = 32)"
    ],
    correctAnswer: 0,
    explanation: "Half-jaw counts in adult humans: 2 incisors, 1 canine, 2 premolars, 3 molars top and bottom = 16 × 2 = 32 teeth total.",
    speedTactic: "Human adult = 2-1-2-3 / 2-1-2-3 = 16 × 2 = 32 teeth!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 93,
    text: "Which tooth adaptations characterize a HERBIVORE such as a goat or cow?",
    options: [
      "Large curved pointed canines and carnassial teeth",
      "A toothless gap (diastema), horny pad in place of upper incisors, and broad ridged molars for grinding cellulose",
      "All teeth identical and cone-shaped",
      "Only incisors and no molars"
    ],
    correctAnswer: 1,
    explanation: "Herbivores have a diastema separating cropping incisors from flat, continuously growing ridged cheek teeth used for grinding tough vegetation.",
    speedTactic: "Herbivore = DIASTEMA + horny pad + flat grinding molars; Carnivore = sharp CANINES + CARNASSIALS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 94,
    text: "Which vitamin deficiency causes SCURVY (bleeding gums and slow wound healing), and which causes NIGHT BLINDNESS?",
    options: [
      "Scurvy = Vitamin D; Night blindness = Vitamin K",
      "Scurvy = Vitamin C (ascorbic acid); Night blindness = Vitamin A (retinol)",
      "Scurvy = Vitamin B₁; Night blindness = Vitamin E",
      "Scurvy = Vitamin A; Night blindness = Vitamin C"
    ],
    correctAnswer: 1,
    explanation: "Vitamin C maintains collagen in gums and blood vessels (deficiency -> scurvy); Vitamin A forms retinal pigment in rod cells (deficiency -> night blindness).",
    speedTactic: "Vit A = Eyes (Night blindness); Vit B₁ = Beriberi; Vit C = Gums (Scurvy); Vit D = Bones (Rickets); Vit K = Clotting!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 95,
    text: "Deficiency of the mineral IODINE in the human diet causes enlargement of the thyroid gland known as:",
    options: ["Anaemia", "Goitre", "Kwashiorkor", "Pellagra"],
    correctAnswer: 1,
    explanation: "Iodine is essential for synthesizing thyroxine; when dietary iodine is deficient, the thyroid gland enlarges trying to compensate, producing a goitre.",
    speedTactic: "Iodine lack -> Goitre; Iron lack -> Anaemia; Protein lack in child -> Kwashiorkor!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 96,
    text: "Why does heating an enzyme solution to 80°C permanently stop enzyme activity even after cooling back to 37°C?",
    options: [
      "All substrate molecules evaporate at 80°C",
      "High heat breaks hydrogen/ionic bonds, denaturing the 3D shape of the enzyme's active site irreversibly",
      "The enzyme freezes solid",
      "Enzymes turn into carbohydrates above 60°C"
    ],
    correctAnswer: 1,
    explanation: "Enzymes are globular proteins whose catalytic active sites depend on precise folding; excessive heat denatures the protein irreversibly (unlike cold, which only slows collisions).",
    speedTactic: "Too COLD = enzyme sleeps (reversible); Too HOT (>60°C) = DENATURED active site (permanent)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 97,
    text: "Which enzyme in pancreatic juice digests STARCH into MALTOSE in the duodenum, and which brush-border enzyme converts MALTOSE into GLUCOSE?",
    options: [
      "Pepsin and erepsin",
      "Pancreatic amylase and maltase",
      "Lipase and sucrase",
      "Rennin and lactase"
    ],
    correctAnswer: 1,
    explanation: "Amylase (salivary and pancreatic) hydrolyses starch -> maltose; intestinal maltase then hydrolyses maltose -> two glucose molecules.",
    speedTactic: "Starch --(Amylase)--> Maltose --(Maltase)--> Glucose!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 98,
    text: "Which trace element is required to synthesize haemoglobin in red blood cells, and what disorder results from its deficiency?",
    options: [
      "Calcium; rickets",
      "Iron (Fe²⁺); iron-deficiency anaemia",
      "Potassium; beri-beri",
      "Sodium; goitre"
    ],
    correctAnswer: 1,
    explanation: "Each of the four haem groups in haemoglobin binds an Fe²⁺ ion to carry O₂; low iron leads to reduced haemoglobin and anaemia.",
    speedTactic: "Haemoglobin = IRON (lack -> Anaemia); Chlorophyll = MAGNESIUM (lack -> Chlorosis)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 99,
    text: "In the 'lock-and-key' hypothesis of enzyme action, what do the 'lock' and the 'key' represent?",
    options: [
      "Lock = substrate; Key = product",
      "Lock = enzyme's specific active site; Key = complementary substrate molecule",
      "Lock = coenzyme; Key = inhibitor",
      "Lock = product; Key = ATP"
    ],
    correctAnswer: 1,
    explanation: "Proposed by Emil Fischer, only a substrate whose 3D geometry matches the enzyme's specific active site (like a key fitting a lock) forms an enzyme–substrate complex.",
    speedTactic: "Enzyme active site = LOCK; Specific Substrate = KEY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 100,
    text: "How do carnivorous/insectivorous plants like Sundew (Drosera) and Pitcher plant (Nepenthes) obtain extra NITROGEN in waterlogged bog soils?",
    options: [
      "They cannot photosynthesize so they eat insects for glucose",
      "They photosynthesize normally but trap and digest insects to absorb nitrogenous amino acids",
      "They absorb nitrogen gas directly through stomata",
      "They lack roots and absorb urea from rainfall"
    ],
    correctAnswer: 1,
    explanation: "Insectivorous plants are green autotrophs that make carbohydrates by photosynthesis, but digest insects using protease enzymes to supplement scarce soil nitrates.",
    speedTactic: "Pitcher/Sundew/Venus flytrap still photosynthesize! They eat bugs for NITROGEN (proteins)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 101,
    text: "Which organisms exhibit SAPROPHYTIC nutrition?",
    options: [
      "Tapeworm and Dodder plant (Cuscuta)",
      "Mushroom, Rhizopus (bread mould), and saprotrophic bacteria",
      "Spirogyra and moss",
      "Mosquito and tick"
    ],
    correctAnswer: 1,
    explanation: "Saprophytes secrete digestive enzymes onto dead and decaying organic matter externally and absorb the soluble products, recycling nutrients in ecosystems.",
    speedTactic: "Saprophyte = feeds on DEAD/DECAYING organic matter (Fungi + decay bacteria)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 102,
    text: "Why is a variegated leaf (partly green, partly white/yellow) ideal for demonstrating that chlorophyll is essential for photosynthesis?",
    options: [
      "The white parts lack stomata",
      "Both parts receive light, water, and CO₂ equally, yet only the green chlorophyll-containing zones turn blue-black with iodine",
      "The green parts contain starch before the experiment even begins",
      "White patches absorb excess CO₂"
    ],
    correctAnswer: 1,
    explanation: "After destarching in darkness for 48 hours and exposing to sunlight, only the green patches containing chlorophyll synthesize starch and stain blue-black with iodine.",
    speedTactic: "Variegated leaf = tests CHLOROPHYLL; Black paper strip = tests LIGHT; KOH flask = tests CO₂!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 103,
    text: "Before testing a potted plant for photosynthesis, why is it kept in a dark cupboard for 24–48 hours?",
    options: [
      "To kill bacteria on the leaves",
      "To destarch the leaves so any starch found later was newly made during the experiment",
      "To convert cellulose into chlorophyll",
      "To close the roots"
    ],
    correctAnswer: 1,
    explanation: "Darkness halts photosynthesis while respiration uses up or translocates existing leaf starch, ensuring a clean baseline ('destarching').",
    speedTactic: "48h in dark = DESTARCHING (clears old starch before starting experiment)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 104,
    text: "Which nutrient is the major component of roughage (dietary fibre) and why is it vital in the human diet despite providing zero energy?",
    options: [
      "Glycogen; builds muscle fibres",
      "Cellulose; absorbs water and stimulates peristalsis to prevent constipation",
      "Lactose; strengthens tooth enamel",
      "Cholesterol; prevents scurvy"
    ],
    correctAnswer: 1,
    explanation: "Plant cell-wall cellulose passes undigested to the colon, adding bulk that enables intestinal muscles to push faeces smoothly (peristalsis).",
    speedTactic: "Roughage = indigestible CELLULOSE -> stimulates peristalsis -> prevents constipation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 105,
    text: "In a classic pondweed (Elodea) experiment counting oxygen bubbles per minute, why does the bubble rate stop increasing above a certain light intensity when temperature and CO₂ are low?",
    options: [
      "Oxygen kills the pondweed",
      "Another factor—such as CO₂ concentration or temperature—has become the limiting factor",
      "Chlorophyll turns completely red",
      "Water stops entering the stem"
    ],
    correctAnswer: 1,
    explanation: "By Blackman's Law of Limiting Factors, once light is saturated, the rate is capped by whichever factor (usually CO₂ or temperature) is in shortest supply.",
    speedTactic: "Curve levels off = another factor (CO₂ or Temp) became the LIMITING FACTOR!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 106,
    text: "Where in the human digestive tract does digestion of LIPIDS (fats) mainly begin and finish?",
    options: [
      "Mouth",
      "Stomach",
      "Duodenum / Small intestine (by bile + pancreatic & intestinal lipase)",
      "Large intestine (colon)"
    ],
    correctAnswer: 2,
    explanation: "Mouth digests starch slightly (ptyalin); stomach begins protein digestion (pepsin); the small intestine digests all three macronutrients, especially fats via bile salts + lipase.",
    speedTactic: "Starch starts in Mouth; Protein starts in Stomach; Fat digestion happens in Small Intestine (Duodenum)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 107,
    text: "Which structural features make the mammalian ILEUM highly adapted for rapid absorption of digested food?",
    options: [
      "Thick muscular wall and zero blood vessels",
      "Extreme length, folded wall, millions of finger-like villi and microvilli, one-cell-thick epithelium, rich capillary and lacteal network",
      "Presence of hydrochloric acid glands",
      "Hard keratin lining"
    ],
    correctAnswer: 1,
    explanation: "Length + folds + villi + microvilli maximize surface area; a single-cell epithelium shortens diffusion distance; capillaries and lacteals maintain steep concentration gradients.",
    speedTactic: "Ileum absorption = Huge surface area (villi + microvilli) + 1-cell thin + Rich blood/lacteals!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 108,
    text: "What is the biochemical difference between KWASHIORKOR and MARASMUS in children?",
    options: [
      "Kwashiorkor is severe protein deficiency (oedema/swollen belly, reddish hair); marasmus is overall deficiency of both calories and protein (severe wasting)",
      "Marasmus is vitamin C deficiency; kwashiorkor is excess sugar",
      "Both are caused by mosquito bites",
      "Kwashiorkor only affects elderly adults"
    ],
    correctAnswer: 0,
    explanation: "Kwashiorkor occurs when weaned toddlers eat starchy low-protein diets (oedema, distended belly); marasmus reflects total starvation (extreme emaciation without oedema).",
    speedTactic: "Kwashiorkor = PROTEIN lack (swollen belly/oedema); Marasmus = TOTAL calorie+protein lack (skin & bones)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 109,
    text: "Which gas is absorbed by green plants from the atmosphere for photosynthesis and which mineral ion enters via root hairs to build amino acids?",
    options: [
      "CO₂ and Nitrate (NO₃⁻)",
      "O₂ and Chloride (Cl⁻)",
      "N₂ and Carbonate (CO₃²⁻)",
      "CO and Sulfate (SO₄²⁻)"
    ],
    correctAnswer: 0,
    explanation: "Plants take in CO₂ through stomata for carbohydrate synthesis and absorb NO₃⁻ (and NH₄⁺) from soil water to synthesize amino acids and proteins.",
    speedTactic: "Carbon from air CO₂; Nitrogen for proteins from soil NO₃⁻ (not air N₂ directly, unless legumes have Rhizobium)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 110,
    text: "Why is a non-reducing sugar like SUCROSE boiled with dilute HCl and then neutralized with NaHCO₃ before warming with Benedict's solution?",
    options: [
      "To evaporate all water",
      "HCl hydrolyses sucrose into reducing monosaccharides (glucose + fructose), and NaHCO₃ neutralizes the acid because Benedict's requires alkaline conditions",
      "To convert sucrose into starch",
      "To precipitate protein impurities"
    ],
    correctAnswer: 1,
    explanation: "Sucrose will not reduce Benedict's reagent directly. Acid hydrolysis splits it into glucose and fructose, and alkaline neutralization restores the pH needed for Benedict's test.",
    speedTactic: "Non-reducing sugar (Sucrose): 1. Boil + dil. HCl (splits to glucose+fructose) -> 2. Neutralize + NaHCO₃ -> 3. Benedict's = brick-red!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 111,
    text: "Which enzyme in the intestine converts inactive trypsinogen from the pancreas into active TRYPSIN?",
    options: ["Pepsin", "Enterokinase (enteropeptidase)", "Rennin", "Maltase"],
    correctAnswer: 1,
    explanation: "Enterokinase secreted by the duodenal wall cleaves trypsinogen into active trypsin, which in turn activates chymotrypsinogen and digests proteins in alkaline chyme.",
    speedTactic: "Trypsinogen --(Enterokinase)--> Trypsin (alkaline duodenum)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 112,
    text: "What is the primary role of CHEMOSYNTHETIC bacteria (such as Nitrosomonas and Nitrobacter) in soil?",
    options: [
      "They capture sunlight using chlorophyll",
      "They oxidize inorganic chemicals (like NH₃ or NO₂⁻) to release energy for synthesizing their own organic food from CO₂",
      "They live inside plant leaves as parasites",
      "They break down cellulose inside cow rumens"
    ],
    correctAnswer: 1,
    explanation: "Chemoautotrophs obtain energy by oxidizing inorganic molecules (NH₄⁺ -> NO₂⁻ -> NO₃⁻, H₂S -> S) instead of using light energy.",
    speedTactic: "Chemosynthesis = makes food from CO₂ using CHEMICAL oxidation energy (no light, no chlorophyll)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 113,
    text: "Which leaf layer contains tightly packed, column-shaped cells loaded with chloroplasts to maximize light absorption?",
    options: [
      "Upper epidermis",
      "Palisade mesophyll",
      "Spongy mesophyll",
      "Lower cuticle"
    ],
    correctAnswer: 1,
    explanation: "Palisade mesophyll lies directly beneath the transparent upper epidermis and holds the highest concentration of chloroplasts for photosynthesis.",
    speedTactic: "Top photosynthesizer in leaf = PALISADE MESOPHYLL (most chloroplasts)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 114,
    text: "Which cells surround each stoma on the leaf epidermis and control its opening and closing?",
    options: ["Palisade cells", "Guard cells", "Companion cells", "Root hair cells"],
    correctAnswer: 1,
    explanation: "Bean-shaped guard cells contain chloroplasts; when they pump in K⁺ ions and absorb water by osmosis, they become turgid and bow outward, opening the stomatal pore.",
    speedTactic: "Stoma gatekeepers = GUARD CELLS (turgid = open; flaccid = closed)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 115,
    text: "Why does starch yield a blue-black colour with iodine solution while glycogen gives a reddish-brown colour?",
    options: [
      "Amylose in starch forms a helical coil that traps iodine molecules",
      "Starch contains nitrogen atoms",
      "Glycogen is an amino acid polymer",
      "Iodine oxidizes starch to CO₂"
    ],
    correctAnswer: 0,
    explanation: "Unbranched helical amylose chains in starch trap triiodide ions inside their coil, creating the characteristic blue-black charge-transfer complex.",
    speedTactic: "Starch + Iodine -> BLUE-BLACK; Glycogen + Iodine -> Red-brown!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 116,
    text: "Which component of pancreatic juice hydrolyses emulsified fats into fatty acids and glycerol?",
    options: ["Amylase", "Lipase (steapsin)", "Trypsin", "Lactase"],
    correctAnswer: 1,
    explanation: "Pancreatic lipase catalyses the breakdown of triglyceride lipids into fatty acids and glycerol (or monoglycerides).",
    speedTactic: "Lipids --(Lipase)--> Fatty acids + Glycerol!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 117,
    text: "Which part of a carnivorous mammal's skull has enlarged, blade-like cheek teeth specialized for shearing meat off bone?",
    options: ["Diastema", "Carnassial teeth (modified last upper premolar and first lower molar)", "Horny pad", "Incisors only"],
    correctAnswer: 1,
    explanation: "Carnivores like dogs and lions possess scissor-like carnassial teeth that slice flesh cleanly alongside long piercing canines.",
    speedTactic: "Carnivores slice flesh with CARNASSIAL teeth + grip prey with CANINES!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 118,
    text: "How is digested cellulose utilized in ruminant animals such as cattle, goats, and sheep?",
    options: [
      "Their own salivary glands secrete cellulase",
      "Symbiotic bacteria and protozoa in the rumen secrete cellulase to ferment cellulose into usable volatile fatty acids and sugars",
      "Their stomach HCl dissolves cellulose directly",
      "They do not digest cellulose at all"
    ],
    correctAnswer: 1,
    explanation: "Vertebrates cannot synthesize cellulase; ruminants house mutualistic microbes in the rumen/reticulum that break down cellulose before cud is re-chewed.",
    speedTactic: "Ruminants rely on RUMEN MICROBES to make cellulase!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 119,
    text: "Which structure prevents food and liquid from entering the windpipe (trachea) during swallowing?",
    options: ["Uvula", "Epiglottis", "Oesophagus", "Glottis"],
    correctAnswer: 1,
    explanation: "During swallowing, the larynx rises and the leaf-shaped cartilaginous flap called the epiglottis folds over the glottis, directing the bolus into the oesophagus.",
    speedTactic: "Trachea lid during swallowing = EPIGLOTTIS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 120,
    text: "Which vitamin is essential for synthesis of prothrombin and other blood-clotting factors in the liver?",
    options: ["Vitamin A", "Vitamin D", "Vitamin E", "Vitamin K"],
    correctAnswer: 3,
    explanation: "Vitamin K (phylloquinone, partly produced by gut bacteria) is required for hepatic production of clotting factors including prothrombin.",
    speedTactic: "K for Koagulation (clotting) = VITAMIN K!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
