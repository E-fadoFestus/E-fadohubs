import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Cellular Respiration & Transport Systems';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic04: Question[] = [
  {
    id: 121,
    text: "What are the net products of ANAEROBIC respiration of glucose in yeast cells vs fatigued human skeletal muscle?",
    options: [
      "Yeast: lactic acid + CO₂; Muscle: ethanol only",
      "Yeast: ethanol + CO₂ (+ 2 ATP); Muscle: lactic acid (+ 2 ATP, no CO₂)",
      "Both produce 38 ATP and water",
      "Yeast: oxygen + ethanol; Muscle: CO₂ + water"
    ],
    correctAnswer: 1,
    explanation: "Alcoholic fermentation in yeast produces ethanol + CO₂; lactic fermentation in strenuous muscle produces lactic acid (causing muscle cramp/oxygen debt) with no CO₂.",
    speedTactic: "Yeast = Ethanol + CO₂ (2 ATP); Muscle = Lactic acid ONLY (2 ATP); Aerobic = CO₂ + H₂O (36–38 ATP)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 122,
    text: "In which part of a eukaryotic cell does GLYCOLYSIS take place, and does it require oxygen?",
    options: [
      "Mitochondrial matrix; requires oxygen",
      "Cytoplasm (cytosol); does NOT require oxygen",
      "Chloroplast stroma; requires light",
      "Nucleolus; requires CO₂"
    ],
    correctAnswer: 1,
    explanation: "Glycolysis splits 6-carbon glucose into two 3-carbon pyruvate molecules inside the cytoplasm, yielding net 2 ATP + 2 NADH anaerobically.",
    speedTactic: "Glycolysis = CYTOPLASM + NO O₂ needed; Krebs/ETC = MITOCHONDRIA + O₂ needed!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 123,
    text: "What is the Respiratory Quotient (RQ = volume of CO₂ evolved ÷ volume of O₂ consumed) for complete aerobic oxidation of pure glucose (C₆H₁₂O₆)?",
    options: ["0.7", "0.85", "1.0", "1.4"],
    correctAnswer: 2,
    explanation: "C₆H₁₂O₆ + 6O₂ -> 6CO₂ + 6H₂O. RQ = 6 CO₂ / 6 O₂ = 1.0 (fats ≈ 0.7, proteins ≈ 0.8–0.9).",
    speedTactic: "RQ values: Carbohydrate = 1.0, Protein ≈ 0.8–0.9, Fat ≈ 0.7!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 124,
    text: "During human INHALATION (breathing in), what changes occur to the diaphragm, external intercostal muscles, and thoracic volume?",
    options: [
      "Diaphragm relaxes upward; ribs drop; chest pressure rises",
      "Diaphragm contracts and flattens; external intercostals pull ribs upward & outward; volume increases and pressure drops below atmospheric",
      "Diaphragm flattens while ribs move inward",
      "Internal intercostals contract forcefully at rest"
    ],
    correctAnswer: 1,
    explanation: "Contracting the diaphragm and external intercostal muscles expands thoracic volume; by Boyle's Law, lung pressure drops below atmospheric pressure so air rushes in.",
    speedTactic: "Inhale = muscles CONTRACT -> Ribs UP/OUT + Diaphragm FLATTENS -> Volume UP, Pressure DOWN -> air enters!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 125,
    text: "Which respiratory structures are used respectively by an INSECT (grasshopper), a TADPOLE/FISH, and an EARTHWORM?",
    options: [
      "Lungs, trachea, book gills",
      "Tracheal system (spiracles + tracheoles), gills, and moist vascular skin",
      "Gills, skin, spiracles",
      "Malpighian tubules, alveoli, nephridia"
    ],
    correctAnswer: 1,
    explanation: "Insects deliver air directly to tissues via spiracles and branching tracheoles; fish/tadpoles use gills (counter-current exchange); earthworms breathe across moist capillary-rich skin.",
    speedTactic: "Insect = Trachea/Spiracles; Fish = Gills; Earthworm = Moist skin; Mammal = Alveoli!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 126,
    text: "Why is the left ventricular wall of the mammalian heart roughly three times thicker than the right ventricular wall?",
    options: [
      "It holds three times as much blood",
      "It must pump oxygenated blood at very high pressure to the entire systemic body, whereas the right ventricle pumps only to nearby lungs",
      "It receives blood directly from the vena cava",
      "It prevents backflow into the pulmonary vein"
    ],
    correctAnswer: 1,
    explanation: "The right ventricle pumps deoxygenated blood a short distance at low pressure to the lungs; the left ventricle must generate high systemic pressure through the aorta to reach head and toes.",
    speedTactic: "Left ventricle = thickest wall -> pumps high-pressure blood via AORTA to WHOLE BODY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 127,
    text: "Which blood vessel carries OXYGENATED blood from the lungs to the left atrium, and which carries DEOXYGENATED blood from the right ventricle to the lungs?",
    options: [
      "Pulmonary artery carries oxygenated; pulmonary vein carries deoxygenated",
      "Pulmonary vein carries oxygenated; pulmonary artery carries deoxygenated",
      "Aorta carries deoxygenated; vena cava carries oxygenated",
      "Hepatic portal vein carries oxygenated to the lungs"
    ],
    correctAnswer: 1,
    explanation: "Remember 'Artery = Away from heart', 'Vein = In to heart'. The pulmonary artery leaves the heart carrying deoxygenated blood to the lungs; the pulmonary vein returns oxygenated blood from the lungs.",
    speedTactic: "A = Away from heart; V = into heart. Pulmonary = exception to O₂ rule (P. Artery = deoxygenated, P. Vein = oxygenated)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 128,
    text: "What is the special function of the HEPATIC PORTAL VEIN in mammals?",
    options: [
      "Carries oxygenated blood from heart to kidneys",
      "Carries nutrient-rich blood (glucose and amino acids) from the small intestine directly to the liver before entering general circulation",
      "Drains bile from the liver to the duodenum",
      "Returns blood from the brain to the right atrium"
    ],
    correctAnswer: 1,
    explanation: "Unlike normal veins going straight to the vena cava, the hepatic portal vein links intestinal capillaries to liver sinusoids so the liver regulates blood glucose and detoxifies absorbed substances first.",
    speedTactic: "Hepatic portal vein: Intestine -> LIVER (regulates sugar/toxins first)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 129,
    text: "Which heart valve guards the opening between the LEFT atrium and LEFT ventricle?",
    options: [
      "Tricuspid valve",
      "Bicuspid (mitral) valve",
      "Pulmonary semilunar valve",
      "Aortic semilunar valve"
    ],
    correctAnswer: 1,
    explanation: "The bicuspid (mitral) valve prevents backflow from the left ventricle into the left atrium; the tricuspid valve guards the right atrioventricular opening.",
    speedTactic: "Right = TRIcuspid ('R' & 'T' or 'Try before you Buy'); Left = BIcuspid (Mitral)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 130,
    text: "What causes the 'lub-dup' sounds heard through a stethoscope during each heartbeat?",
    options: [
      "Blood rushing out of the lungs",
      "Closure of the atrioventricular valves ('lub') followed by closure of the semilunar valves ('dup')",
      "Opening of the vena cava",
      "Contraction of the diaphragm"
    ],
    correctAnswer: 1,
    explanation: "'Lub' (S1) marks the slamming shut of AV valves (tricuspid & bicuspid) at ventricular systole; 'dup' (S2) marks the closing of aortic and pulmonary semilunar valves at diastole.",
    speedTactic: "Heart sounds = VALVES CLOSING! Lub = AV valves shut; Dup = Semilunar valves shut!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 131,
    text: "How do VEINS differ structurally from ARTERIES of comparable size?",
    options: [
      "Veins have thicker muscular walls and no valves",
      "Veins have thinner walls, wider lumens, and pocket valves to prevent backflow at low blood pressure",
      "Arteries have wider lumens and pocket valves along their length",
      "Only veins carry blood away from the heart"
    ],
    correctAnswer: 1,
    explanation: "Arteries carry high-pressure pulsing blood and have thick elastic/muscular walls with narrow lumens; veins carry low-pressure blood back to the heart and rely on wider lumens and semi-lunar pocket valves.",
    speedTactic: "Artery = Thick wall + Narrow lumen + High pressure + No valves; Vein = Thin wall + Wide lumen + Valves!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 132,
    text: "Which blood components initiate blood clotting at a wound by releasing thromboplastin to convert prothrombin into thrombin (requiring Ca²⁺)?",
    options: [
      "Erythrocytes",
      "Platelets (thrombocytes)",
      "Lymphocytes",
      "Eosinophils"
    ],
    correctAnswer: 1,
    explanation: "Platelets clump at injured vessels and release thromboplastin, triggering conversion of prothrombin -> thrombin (needs Ca²⁺ & Vitamin K), which converts soluble fibrinogen -> insoluble fibrin threads.",
    speedTactic: "Clotting cascade: Platelets -> Thromboplastin (+Ca²⁺) -> Prothrombin to Thrombin -> Fibrinogen to FIBRIN mesh!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 133,
    text: "In mammalian blood, how is MOST carbon(IV) oxide (CO₂) transported from respiring tissues back to the lungs?",
    options: [
      "Bound tightly to haemoglobin as carboxyhaemoglobin",
      "Dissolved in plasma as hydrogencarbonate ions (HCO₃⁻)",
      "As tiny gas bubbles inside platelets",
      "Bound to fibrinogen"
    ],
    correctAnswer: 1,
    explanation: "About 70–85% of CO₂ reacts with water inside RBCs (catalyzed by carbonic anhydrase) to form H₂CO₃, which dissociates into H⁺ and HCO₃⁻ carried in plasma.",
    speedTactic: "O₂ -> Oxyhaemoglobin (RBC); Most CO₂ -> HCO₃⁻ ions in plasma (~70–85%)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 134,
    text: "Which vascular tissue transports water and dissolved mineral salts UPWARD from roots to leaves, and which transports manufactured organic food (sucrose) both up and down?",
    options: [
      "Phloem transports water; xylem transports sucrose",
      "Xylem transports water & minerals; phloem (sieve tubes) translocates sucrose & amino acids",
      "Cambium transports water; pith transports sucrose",
      "Cortex transports both equally"
    ],
    correctAnswer: 1,
    explanation: "Dead, lignified xylem vessels carry water/minerals upward by transpiration pull and root pressure; living phloem sieve-tube elements (assisted by companion cells) translocate organic food.",
    speedTactic: "Xylem = Water/Minerals UP (dead lignified); PHloem = PHood (sucrose) UP & DOWN (living sieve tubes)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 135,
    text: "In a 'ringing' (girdling) experiment where a ring of bark containing PHLOEM is stripped from a woody stem leaving XYLEM intact, what happens after several days?",
    options: [
      "The leaves immediately wilt from lack of water",
      "The bark swells just ABOVE the cut ring because downward translocation of sugar is blocked",
      "The stem swells below the ring while the roots grow rapidly",
      "Both leaves and bark die instantly"
    ],
    correctAnswer: 1,
    explanation: "Xylem in the inner wood still supplies water to leaves, so leaves stay turgid; however, sugars flowing down from leaves accumulate above the cut, causing swelling above the ring.",
    speedTactic: "Bark ring removed = Phloem cut -> sugar piles up ABOVE the ring -> swelling ABOVE cut!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 136,
    text: "Which instrument measures the rate of water uptake (used to estimate rate of transpiration) in a cut leafy shoot?",
    options: ["Anemometer", "Potometer", "Hygrometer", "Respirometer"],
    correctAnswer: 1,
    explanation: "A potometer tracks the distance moved by an air bubble along a capillary tube over time as the leafy shoot draws up water to replace transpirational loss.",
    speedTactic: "Transpiration/water uptake = POTOMETER; Humidity = Hygrometer; Wind speed = Anemometer!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 137,
    text: "Which combination of environmental conditions produces the HIGHEST rate of transpiration from a plant's leaves?",
    options: [
      "Cold, still, and humid air",
      "Warm, windy, bright light, and low relative humidity",
      "Dark, calm, and saturated air",
      "Submerged in cold water"
    ],
    correctAnswer: 1,
    explanation: "Light opens stomata; warmth increases evaporation; low humidity steepens the water vapour gradient; wind blows away the humid boundary layer around leaves.",
    speedTactic: "Max transpiration = HOT + DRY (low humidity) + WINDY + BRIGHT LIGHT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 138,
    text: "What happens when a single-celled organism like Amoeba has a high surface-area-to-volume ratio compared with an earthworm or mammal?",
    options: [
      "Amoeba needs a double-circulation heart",
      "Amoeba relies on simple diffusion across its cell surface for O₂ and CO₂ without a circulatory system",
      "Amoeba breathes using lungs",
      "Amoeba lacks any gas exchange"
    ],
    correctAnswer: 1,
    explanation: "Because every point inside Amoeba is micrometres from the surrounding water, simple diffusion meets all gas-exchange needs; large multicellular animals need specialized circulatory systems.",
    speedTactic: "Small unicells (high SA:V) = simple diffusion; Large animals (low SA:V) = heart + blood vessels!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 139,
    text: "Which part of a germinated bean seed experiment inside a thermos flask causes a thermometer reading to rise compared with boiled seeds?",
    options: [
      "Photosynthesis by the seeds",
      "Heat energy released during aerobic cellular respiration in living germinating seeds",
      "Evaporation of disinfectant",
      "Absorption of CO₂ by soda lime"
    ],
    correctAnswer: 1,
    explanation: "Respiration is exothermic—part of the chemical energy from glucose oxidation escapes as heat; boiled/dead seeds serve as control and show no temperature rise.",
    speedTactic: "Living germinating seeds + thermos flask -> temperature RISES (heat from respiration)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 140,
    text: "In a respirometer containing germinating seeds and potassium hydroxide (KOH) pellets, why does the coloured liquid in the manometer move TOWARD the seeds?",
    options: [
      "The seeds release nitrogen gas",
      "The seeds consume O₂ while the CO₂ they produce is absorbed by KOH, reducing gas volume inside the tube",
      "KOH releases oxygen gas",
      "Water condenses on the thermometer"
    ],
    correctAnswer: 1,
    explanation: "KOH absorbs all evolved CO₂, so the net drop in gas volume inside the chamber equals the volume of O₂ consumed by aerobic respiration, pulling the indicator drop inward.",
    speedTactic: "KOH absorbs CO₂ -> remaining volume drop = O₂ CONSUMED -> liquid moves INWARD!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 141,
    text: "Why is fish blood circulation called a SINGLE circulation whereas mammalian circulation is a DOUBLE circulation?",
    options: [
      "Fish lack red blood cells",
      "In fish, blood passes through the heart only ONCE per complete circuit (heart -> gills -> body -> heart); in mammals it passes through the heart TWICE (pulmonary + systemic)",
      "Fish have four ventricles",
      "Mammalian blood never passes through capillaries"
    ],
    correctAnswer: 1,
    explanation: "A two-chambered fish heart pumps blood to gills and straight onward to body tissues at low pressure; mammals boost blood pressure twice via separate right (lungs) and left (body) heart pumps.",
    speedTactic: "Fish = 2 chambers, 1 trip through heart (Single); Mammal = 4 chambers, 2 trips (Double)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 142,
    text: "Which white blood cells produce specific ANTIBODIES against foreign antigens?",
    options: ["Neutrophils (phagocytes)", "Lymphocytes (B-cells)", "Erythrocytes", "Platelets"],
    correctAnswer: 1,
    explanation: "Phagocytes (neutrophils and monocytes/macrophages) engulf pathogens directly, whereas B-lymphocytes secrete specific immunoglobulins (antibodies) that neutralize antigens.",
    speedTactic: "Phagocytes = ENGULF microbes; Lymphocytes = make ANTIBODIES!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 143,
    text: "What is the natural pacemaker of the mammalian heart located in the wall of the right atrium?",
    options: [
      "Atrioventricular node (AVN)",
      "Sinoatrial node (SAN)",
      "Purkinje fibres",
      "Bundle of His"
    ],
    correctAnswer: 1,
    explanation: "The sinoatrial node (SAN) spontaneously generates rhythmic electrical impulses that initiate each atrial contraction and spread via the AVN to the ventricles (myogenic heartbeat).",
    speedTactic: "Heart pacemaker = SA NODE (Right Atrium) -> AV Node -> Bundle of His -> Purkinje!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 144,
    text: "Which root-stem-leaf adaptation enables continuous upward movement of water through tall trees without snapping the water column?",
    options: [
      "Root pressure alone",
      "Cohesion-tension (transpiration pull): strong hydrogen bonding between water molecules (cohesion) and adhesion to narrow lignified xylem walls",
      "Active pumping by companion cells",
      "Osmosis inside phloem sieve plates"
    ],
    correctAnswer: 1,
    explanation: "Evaporation from leaf mesophyll creates negative tension that pulls an unbroken column of cohesive water molecules upward through narrow xylem vessels.",
    speedTactic: "Tall trees pull water up via COHESION-TENSION + TRANSPIRATION PULL!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 145,
    text: "Exudation of liquid water droplets from leaf-tip hydathodes on cool, humid mornings when root pressure is high and transpiration is near zero is called:",
    options: ["Transpiration", "Guttation", "Plasmolysis", "Wilting"],
    correctAnswer: 1,
    explanation: "Unlike transpiration (water vapour via stomata), guttation pushes liquid sap droplets out through specialized leaf-margin pores (hydathodes) due to positive root pressure.",
    speedTactic: "Vapour through stomata = Transpiration; LIQUID drops at dawn via hydathodes = GUTTATION!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 146,
    text: "Which type of blood vessel has walls only ONE endothelial cell thick, allowing direct exchange of oxygen, glucose, and urea with tissue fluid?",
    options: ["Arterioles", "Capillaries", "Venules", "Aorta"],
    correctAnswer: 1,
    explanation: "Capillaries lack smooth muscle and elastic coats; their single-cell squamous endothelium provides an ultra-short diffusion pathway between blood and tissues.",
    speedTactic: "Exchange vessel (1 cell thick) = CAPILLARY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 147,
    text: "Why is inhalation of carbon monoxide (CO) from car exhausts or charcoal stoves fatal even in a room containing normal oxygen?",
    options: [
      "CO turns blood acidic",
      "CO binds irreversibly to haemoglobin ~200× more strongly than O₂, preventing oxygen transport",
      "CO dissolves alveolar walls instantly",
      "CO freezes blood platelets"
    ],
    correctAnswer: 1,
    explanation: "Carbon monoxide forms stable carboxyhaemoglobin, blocking oxygen binding sites and causing fatal cellular hypoxia.",
    speedTactic: "CO + Haemoglobin -> Carboxyhaemoglobin (locks out O₂)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 148,
    text: "In an insect, why does an OPEN circulatory system (haemolymph pumped by a dorsal tubular heart) still support rapid flight muscle metabolism?",
    options: [
      "Insect haemolymph contains abundant haemoglobin",
      "Oxygen does not travel in insect blood—it is delivered directly to cells as gas through branching tracheoles",
      "Insects do not respire aerobically",
      "Insects breathe through their wings"
    ],
    correctAnswer: 1,
    explanation: "Insects separate gas transport (tracheal air tubes straight to mitochondria) from nutrient transport (open haemolymph), so sluggish haemolymph pressure never limits O₂ supply.",
    speedTactic: "Insect open blood carries food/hormones ONLY; O₂ goes directly via TRACHEOLES!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 149,
    text: "Which plant structures on woody stems allow gaseous exchange between internal living cortex cells and outside air across waterproof cork?",
    options: ["Stomata", "Lenticels", "Hydathodes", "Root hairs"],
    correctAnswer: 1,
    explanation: "Lenticels are raised, loosely packed cork pores on woody stems and roots that stay permanently open for O₂/CO₂ diffusion.",
    speedTactic: "Leaf gas pores = Stomata; Woody bark gas pores = LENTICELS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 150,
    text: "Which feature of mammalian alveoli maximizes the rate of gaseous exchange between inhaled air and pulmonary capillaries?",
    options: [
      "Thick dry keratin walls and low blood supply",
      "Huge combined surface area, moist 1-cell-thick alveolar and capillary walls, and rich capillary network maintaining steep gradients",
      "Presence of cilia inside alveoli",
      "Rigidity caused by cartilage rings"
    ],
    correctAnswer: 1,
    explanation: "Millions of moist, thin-walled alveoli wrapped in dense capillary beds keep diffusion distance minimal (~0.5 µm) and concentration gradients steep.",
    speedTactic: "Alveoli = Huge SA + Moist film + 1-cell thin + Steep gradient via blood flow!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 151,
    text: "After a 100 m sprint, why does an athlete continue breathing deeply and rapidly for several minutes?",
    options: [
      "To cool down the heart muscle",
      "To repay the 'oxygen debt' by supplying O₂ to oxidize accumulated lactic acid in the liver",
      "To synthesize more starch in muscles",
      "To expel nitrogen gas"
    ],
    correctAnswer: 1,
    explanation: "During sprinting, muscles respire anaerobically and accumulate lactic acid; post-exercise panting supplies extra oxygen to convert lactic acid back to pyruvate/glucose/CO₂ in the liver.",
    speedTactic: "Panting after sprint = repaying OXYGEN DEBT (clearing lactic acid in liver)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 152,
    text: "Which cell lacks a nucleus at maturity yet performs rapid translocation of sugars under the metabolic control of its adjacent NUCLEATED cell?",
    options: [
      "Xylem vessel element; tracheid",
      "Phloem sieve tube element; companion cell",
      "Palisade cell; guard cell",
      "Root hair cell; endodermis"
    ],
    correctAnswer: 1,
    explanation: "Mature sieve tube elements lose their nuclei and vacuoles to leave open cytoplasm channels through sieve plates; adjacent companion cells pack mitochondria and supply ATP.",
    speedTactic: "Sieve tube (no nucleus) + Companion cell (nucleus + lots of mitochondria) = PHLOEM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 153,
    text: "In the cross-section of a young dicotyledonous ROOT vs a young dicotyledonous STEM, how are xylem and phloem arranged?",
    options: [
      "Root: scattered bundles; Stem: star-shaped central xylem",
      "Root: star/cross-shaped central xylem with phloem between arms; Stem: vascular bundles arranged in a peripheral ring (phloem outside, xylem inside)",
      "Both have identical scattered arrangements",
      "Root lacks xylem completely"
    ],
    correctAnswer: 1,
    explanation: "Dicot roots show a central X-shaped/star stele (resisting pulling forces), whereas dicot stems arrange collateral bundles in a ring (resisting bending).",
    speedTactic: "Dicot Root = Central Star/X xylem; Dicot Stem = Ring of bundles (Phloem out, Xylem in)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 154,
    text: "Why is lymph returned slowly from body tissues back into the bloodstream near the neck (subclavian veins)?",
    options: [
      "Lymph is pumped by a dedicated thoracic heart in humans",
      "Tissue fluid drained into blind-ended lymph capillaries is squeezed along valved lymph vessels by skeletal muscle contractions",
      "Lymph moves by gravity from head to feet",
      "Arteries push lymph directly"
    ],
    correctAnswer: 1,
    explanation: "Excess tissue fluid enters lymphatic vessels; skeletal muscle movements compress vessels fitted with one-way valves until lymph re-enters the subclavian veins.",
    speedTactic: "Lymph flows via skeletal muscle squeezing + one-way valves -> back to subclavian veins!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 155,
    text: "Which test reagent turns from colourless (or pale pink) to milky white when shaken with exhaled air?",
    options: [
      "Cobalt(II) chloride paper",
      "Limewater (calcium hydroxide solution)",
      "Acidified KMnO₄",
      "Iodine solution"
    ],
    correctAnswer: 1,
    explanation: "Exhaled air contains ~4% CO₂ (compared with 0.04% inhaled), rapidly turning clear limewater milky due to insoluble CaCO₃ precipitation.",
    speedTactic: "Exhaled air (~4% CO₂) turns LIMEWATER milky + turns blue CoCl₂ paper PINK (moisture)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 156,
    text: "Why does anaerobic respiration yield far less ATP per glucose molecule (2 ATP) than aerobic respiration (36–38 ATP)?",
    options: [
      "Anaerobic respiration uses fructose instead of glucose",
      "Glucose is only partially oxidized (to ethanol or lactic acid), leaving most chemical energy locked inside those products",
      "Carbon dioxide absorbs all ATP",
      "Mitochondria destroy ATP when oxygen is absent"
    ],
    correctAnswer: 1,
    explanation: "Without oxygen as the final electron acceptor, the Krebs cycle and oxidative phosphorylation cannot run, leaving significant energy untapped in ethanol/lactate.",
    speedTactic: "Anaerobic = incomplete breakdown (energy still trapped in ethanol/lactic acid) -> only 2 ATP!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 157,
    text: "Which blood vessel supplies oxygenated blood directly to the muscular wall of the heart itself?",
    options: [
      "Pulmonary vein",
      "Coronary artery",
      "Carotid artery",
      "Renal artery"
    ],
    correctAnswer: 1,
    explanation: "Coronary arteries branch off the base of the aorta to nourish the myocardium; blockage of a coronary artery causes a myocardial infarction (heart attack).",
    speedTactic: "Heart muscle blood supply = CORONARY arteries; Kidney = RENAL; Liver = HEPATIC!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 158,
    text: "In a fish gill, why does blood flow through gill lamellae capillaries in the OPPOSITE direction to water passing over the gills (counter-current flow)?",
    options: [
      "To cool the fish down",
      "To maintain a favourable oxygen concentration gradient across the entire length of the lamella, extracting >80% of dissolved O₂",
      "To prevent salt from entering the mouth",
      "To push food toward the stomach"
    ],
    correctAnswer: 1,
    explanation: "Counter-current exchange ensures water always meets blood with slightly lower O₂ concentration, preventing equilibrium and maximizing O₂ uptake.",
    speedTactic: "Fish gills use COUNTER-CURRENT flow -> keeps O₂ gradient steady -> >80% O₂ extraction!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 159,
    text: "Which structure prevents dust and bacteria from reaching the human lungs by sweeping mucus upward from the trachea toward the throat?",
    options: [
      "Alveolar macrophages only",
      "Ciliated epithelium and mucus-secreting goblet cells lining the trachea and bronchi",
      "Cartilage C-rings",
      "Diaphragm fibres"
    ],
    correctAnswer: 1,
    explanation: "Goblet cells secrete sticky mucus that traps inhaled particles, while rhythmic beating of cilia moves the mucus escalator up to the pharynx to be swallowed.",
    speedTactic: "Trachea cleaner: Goblet cells (sticky mucus) + Ciliated cells (sweep upward)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 160,
    text: "Which plant tissue strip shows water moving up a cut balsam stem when placed in red eosin dye?",
    options: [
      "Only the outer epidermis",
      "Only the XYLEM vessels stain bright red",
      "Only the phloem sieve tubes stain bright red",
      "Only the pith cells stain bright red"
    ],
    correctAnswer: 1,
    explanation: "Under microscopic sectioning after standing in eosin dye, red colour appears strictly inside xylem vessel walls and lumens, proving xylem conducts water upward.",
    speedTactic: "Eosin red dye in stem -> stains XYLEM ONLY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
