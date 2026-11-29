import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Excretion, Osmoregulation & Homeostasis';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic05: Question[] = [
  {
    id: 161,
    text: "Why is the elimination of undigested faeces (egestion) NOT considered true biological excretion?",
    options: [
      "Faeces contain only water",
      "Faeces consist mostly of undigested food residues that were never part of cellular metabolism",
      "Egestion happens only in plants",
      "Faeces contain urea made in the colon"
    ],
    correctAnswer: 1,
    explanation: "Excretion is the removal of toxic/excess METABOLIC waste products produced inside living cells (like CO₂, urea, excess salts), whereas faeces never entered body cells.",
    speedTactic: "Excretion = METABOLIC cellular waste (CO₂, urea); Egestion = UNDIGESTED gut residue!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 162,
    text: "Match each organism with its primary excretory/osmoregulatory structure: Amoeba, Flatworm (Planaria), Earthworm, and Cockroach.",
    options: [
      "Nephridia, Flame cells, Contractile vacuole, Malpighian tubules",
      "Contractile vacuole, Flame cells, Nephridia, Malpighian tubules",
      "Malpighian tubules, Contractile vacuole, Kidney, Flame cells",
      "Flame cells, Nephridia, Skin, Stomata"
    ],
    correctAnswer: 1,
    explanation: "Freshwater Amoeba uses a contractile vacuole (osmoregulation); Platyhelminthes use flame cells; Annelids (earthworm) use nephridia; Insects use Malpighian tubules.",
    speedTactic: "Amoeba=Contractile vacuole | Flatworm=Flame cell | Earthworm=Nephridia | Insect=Malpighian tubule!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 163,
    text: "What happens to the rate of pulsation of the contractile vacuole if a freshwater Amoeba is transferred into sea water?",
    options: [
      "Pulsation speeds up rapidly",
      "Pulsation slows down and eventually stops",
      "The vacuole bursts immediately",
      "It stays exactly the same"
    ],
    correctAnswer: 1,
    explanation: "In freshwater (hypotonic), water floods in constantly so the contractile vacuole pumps vigorously. In sea water (hypertonic/isotonic), water stops entering, so pulsation slows or stops.",
    speedTactic: "Freshwater Amoeba -> Sea water = less water enters -> contractile vacuole SLOWS/STOPS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 164,
    text: "In the human body, which organ actually converts toxic ammonia from excess amino acids (deamination) into UREA, and which organ filters urea out into urine?",
    options: [
      "Kidney makes urea; liver excretes it",
      "Liver produces urea (ornithine cycle); kidney filters and excretes urea in urine",
      "Spleen makes urea; lungs excrete it",
      "Pancreas makes urea; gall bladder excretes it"
    ],
    correctAnswer: 1,
    explanation: "Excess amino acids cannot be stored; the LIVER deaminates them, forming ammonia and converting it to less toxic urea, which blood carries to the KIDNEYS for excretion.",
    speedTactic: "Deamination & Urea synthesis = LIVER; Urea excretion in urine = KIDNEY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 165,
    text: "In the nephron of the mammalian kidney, which process forces water, glucose, urea, and salts from the glomerulus into Bowman's capsule while retaining plasma proteins and blood cells?",
    options: [
      "Selective reabsorption",
      "Pressure ultrafiltration",
      "Active tubular secretion",
      "Osmosis"
    ],
    correctAnswer: 1,
    explanation: "The afferent arteriole entering the glomerulus is wider than the efferent arteriole leaving it, building high hydrostatic pressure that filters small solutes across capillary pores into Bowman's capsule.",
    speedTactic: "Wider afferent -> narrower efferent = high pressure -> ULTRAFILTRATION at Bowman's capsule!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 166,
    text: "In a healthy person, 100% of filtered GLUCOSE is reabsorbed back into blood along which part of the nephron?",
    options: [
      "Bowman's capsule",
      "Proximal convoluted tubule (PCT)",
      "Loop of Henle",
      "Collecting duct"
    ],
    correctAnswer: 1,
    explanation: "The proximal convoluted tubule is lined with microvilli and abundant mitochondria to actively reabsorb all glucose, amino acids, and ~65% of water and Na⁺.",
    speedTactic: "PCT = 100% Glucose & Amino acids reabsorbed; Loop of Henle + Collecting duct = concentrates urine!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 167,
    text: "Which hormone from the posterior pituitary gland increases water permeability of the kidney's collecting ducts when blood becomes too concentrated (e.g., dehydration)?",
    options: [
      "Insulin",
      "Antidiuretic hormone (ADH / vasopressin)",
      "Adrenaline",
      "Thyroxine"
    ],
    correctAnswer: 1,
    explanation: "When osmoreceptors in the hypothalamus detect low water potential, ADH is released; it makes collecting-duct walls more permeable so more water is reabsorbed, producing small volumes of concentrated urine.",
    speedTactic: "Dry/dehydrated -> MORE ADH -> collecting duct absorbs MORE water -> small dark concentrated urine!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 168,
    text: "What happens to urine volume and ADH secretion shortly after a person drinks 1.5 litres of pure water?",
    options: [
      "ADH rises; small volume of dark urine",
      "ADH secretion falls; large volume of pale dilute urine is produced (diuresis)",
      "ADH stays maximal; kidney stops filtering",
      "Glucose appears in urine"
    ],
    correctAnswer: 1,
    explanation: "High blood water potential suppresses ADH release, leaving collecting ducts impermeable to water so excess water passes rapidly into dilute urine.",
    speedTactic: "Drink lots of water -> LESS ADH -> LESS water reabsorbed -> LOTS of dilute urine!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 169,
    text: "Presence of large amounts of GLUCOSE in a patient's urine (glucosuria) typically indicates:",
    options: [
      "Diabetes insipidus",
      "Diabetes mellitus (insulin deficiency or resistance)",
      "Malaria",
      "Scurvy"
    ],
    correctAnswer: 1,
    explanation: "In diabetes mellitus, blood glucose exceeds the kidney's renal threshold (~10 mmol/L), saturating PCT carriers so glucose spills into urine. (Diabetes insipidus is ADH deficiency causing huge dilute urine without sugar.)",
    speedTactic: "Sweet glucose urine = Diabetes MELLITUS (insulin); Huge watery sugar-free urine = Diabetes INSIPIDUS (ADH)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 170,
    text: "Which nitrogenous waste is excreted by aquatic bony fish, adult amphibians/mammals, and birds/insects/desert reptiles respectively?",
    options: [
      "Uric acid, Ammonia, Urea",
      "Ammonia (fish), Urea (mammals), Uric acid (birds/insects/reptiles)",
      "Urea, Uric acid, Ammonia",
      "Creatinine, Ammonia, Urea"
    ],
    correctAnswer: 1,
    explanation: "Ammonia is very toxic and needs abundant water (fish); urea is moderately soluble (mammals); semi-solid uric acid conserves maximum water (birds, insects, reptiles).",
    speedTactic: "Water-rich Fish = Ammonia | Land Mammal = Urea | Egg-layers/Insects saving water = Uric acid paste!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 171,
    text: "How does mammalian skin respond on a very HOT day to maintain body temperature near 37°C?",
    options: [
      "Vasoconstriction of skin arterioles and contraction of erector pili muscles",
      "Vasodilation of skin arterioles (more heat radiated) and increased sweat secretion for evaporative cooling",
      "Shivering of skeletal muscles",
      "Thickening of subcutaneous fat"
    ],
    correctAnswer: 1,
    explanation: "The hypothalamus triggers vasodilation (bringing warm blood close to the surface) and sweat glands secrete sweat whose evaporation absorbs latent heat from the skin.",
    speedTactic: "HOT -> VasoDILATION + Sweating + Hair flat; COLD -> VasoCONSTRICTION + Shivering + Hair raised!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 172,
    text: "Which region of the mammalian brain acts as the master thermostat and osmoregulatory control centre?",
    options: ["Cerebellum", "Medulla oblongata", "Hypothalamus", "Olfactory lobe"],
    correctAnswer: 2,
    explanation: "The hypothalamus monitors core blood temperature and blood osmotic pressure, coordinating shivering, sweating, vasomotor tone, and ADH secretion.",
    speedTactic: "Homeostasis boss (Temp, Water/ADH, Hunger, Thirst) = HYPOTHALAMUS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 173,
    text: "Which hormone lowers elevated blood glucose after a carbohydrate meal by stimulating liver and muscle cells to convert glucose into stored GLYCOGEN?",
    options: ["Glucagon", "Insulin", "Adrenaline", "Aldosterone"],
    correctAnswer: 1,
    explanation: "Secreted by β-cells of the pancreatic islets of Langerhans, insulin promotes glucose uptake and glycogenesis; α-cells secrete glucagon to raise low blood sugar via glycogenolysis.",
    speedTactic: "High sugar -> INSULIN (stores Glucose IN cells/glycogen); Low sugar -> GLUCAGON (glucose GONE back to blood)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 174,
    text: "What is the role of plant excretory products such as tannins, alkaloids (quinine, nicotine), gums, and calcium oxalate crystals?",
    options: [
      "They are pumped out through plant kidneys",
      "Plants store non-toxic insoluble crystals/tannins in dead bark, vacuoles, or falling leaves and shed them seasonally",
      "They are converted to urea in the phloem",
      "They evaporate through xylem"
    ],
    correctAnswer: 1,
    explanation: "Plants lack specialized excretory organs; gaseous O₂/CO₂ diffuse via stomata/lenticels, while solid/liquid metabolic wastes are stored harmlessly in bark, resin ducts, or senescent leaves before leaf-fall.",
    speedTactic: "Plant excretion: Gases via stomata/lenticels; Solids/tannins stored in bark & shed leaves!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 175,
    text: "Which part of the human skin contains sweat glands, hair follicles, sebaceous glands, nerve endings, and blood capillaries?",
    options: ["Cornified layer (stratum corneum)", "Malpighian layer", "Dermis", "Subcutaneous adipose layer only"],
    correctAnswer: 2,
    explanation: "The epidermis comprises the dead cornified layer, granular layer, and pigment-producing Malpighian layer; beneath it lies the thick living dermis housing glands, follicles, nerves, and vessels.",
    speedTactic: "Epidermis = Cornified + Granular + Malpighian (melanin); Dermis = Sweat/Oil glands + Hair roots + Vessels!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 176,
    text: "Which dark pigment synthesized in the Malpighian layer of the epidermis protects underlying cells from harmful ultraviolet (UV) radiation?",
    options: ["Keratin", "Melanin", "Haemoglobin", "Bilirubin"],
    correctAnswer: 1,
    explanation: "Melanocytes in the basal Malpighian layer produce melanin, absorbing UV radiation to prevent DNA damage and giving skin and hair their colour.",
    speedTactic: "UV shield pigment = MELANIN (Malpighian layer); Waterproof dead skin protein = KERATIN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 177,
    text: "Why is urine volume normally lower and more concentrated when a person exercises vigorously without drinking water?",
    options: [
      "Sweating reduces blood water content, triggering higher ADH secretion and maximal water reabsorption in the kidneys",
      "Sweat glands convert urea into glucose",
      "Bowman's capsule stops filtering urea",
      "The bladder absorbs water directly"
    ],
    correctAnswer: 0,
    explanation: "Heavy sweating lowers blood water potential -> hypothalamus triggers pituitary ADH release -> kidney collecting ducts conserve water -> concentrated urine.",
    speedTactic: "Sweat loss -> high blood concentration -> high ADH -> concentrated dark urine!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 178,
    text: "Which of the following is NOT a homeostatic function of the mammalian LIVER?",
    options: [
      "Regulating blood glucose via glycogenesis and glycogenolysis",
      "Deaminating excess amino acids and forming urea",
      "Producing bile and detoxifying alcohol/drugs",
      "Secreting insulin and digesting starch in the duodenum"
    ],
    correctAnswer: 3,
    explanation: "Insulin is secreted by the PANCREAS (islets of Langerhans) and amylase digests starch; the liver regulates blood glucose, makes urea/bile, stores vitamins (A, D, B₁₂)/iron, and detoxifies.",
    speedTactic: "Liver = Urea, Bile, Glucose balance, Detox, Vitamins/Fe; Pancreas = Insulin & Glucagon!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 179,
    text: "In an artificial kidney (haemodialysis machine), how are urea and excess salts removed from a patient's blood without losing blood cells or plasma proteins?",
    options: [
      "Blood is boiled until urea evaporates",
      "Blood flows past a selectively permeable dialysis membrane bathed in fresh isotonic dialysate containing normal glucose/salt concentrations and zero urea",
      "Dialysis fluid contains high urea so urea diffuses into blood",
      "White blood cells digest the urea"
    ],
    correctAnswer: 1,
    explanation: "Because dialysate matches normal plasma glucose/electrolyte levels and lacks urea, urea diffuses down its concentration gradient out of blood while large proteins and RBCs stay inside.",
    speedTactic: "Dialysis fluid = same glucose/ions as blood + ZERO urea -> only urea/wastes diffuse out!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 180,
    text: "What happens in the human kidney if a person has high blood pressure or kidney damage that breaks the glomerular basement membrane?",
    options: [
      "Plasma proteins (albumin) and red blood cells leak into the urine (proteinuria/haematuria)",
      "All glucose is excreted as starch",
      "Urea turns into uric acid",
      "Bowman's capsule expands into the liver"
    ],
    correctAnswer: 0,
    explanation: "Intact glomerular filters block large plasma proteins and blood cells; damaged filters allow protein and RBCs to escape into the filtrate and urine.",
    speedTactic: "Protein or blood in urine = damaged GLOMERULUS filter!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 181,
    text: "Which blood vessel entering the kidney carries the HIGHEST concentration of urea, and which vessel leaving carries the LOWEST concentration of urea?",
    options: [
      "Renal vein highest; renal artery lowest",
      "Renal artery highest; renal vein lowest",
      "Ureter highest; aorta lowest",
      "Hepatic vein lowest; renal artery lowest"
    ],
    correctAnswer: 1,
    explanation: "The renal artery brings urea-laden blood to the kidneys; after filtration and excretion down the ureter, cleaned blood leaves via the renal vein with minimal urea.",
    speedTactic: "Entering kidney = RENAL ARTERY (dirty/high urea); Leaving = RENAL VEIN (cleanest blood in body for urea)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 182,
    text: "Why do desert mammals like the kangaroo rat have extraordinarily LONG loops of Henle in their kidney nephrons?",
    options: [
      "To produce large volumes of watery urine",
      "To build a very steep medullary osmotic gradient that reabsorbs almost all water, excreting ultra-concentrated urine",
      "To excrete pure ammonia gas",
      "To store fat inside the kidney"
    ],
    correctAnswer: 1,
    explanation: "A longer loop of Henle creates a stronger counter-current multiplier salt gradient in the medulla, enabling maximum water conservation.",
    speedTactic: "Longer Loop of Henle = MORE water saved = ultra-concentrated urine (desert adaptation)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 183,
    text: "Which fluid carries urine from the renal pelvis of each kidney down to the urinary bladder?",
    options: ["Urethra", "Ureter", "Collecting duct", "Vas deferens"],
    correctAnswer: 1,
    explanation: "Two ureters carry urine from the kidneys to the urinary bladder by peristalsis; a single urethra empties the bladder to the outside.",
    speedTactic: "Kidneys -> URETERS (two) -> Bladder -> URETHRA (one) -> Out!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 184,
    text: "In the insect Malpighian tubule system, why is uric acid crystals excreted almost dry together with faeces?",
    options: [
      "Water is reabsorbed along the hindgut/rectum, conserving precious moisture in terrestrial insects",
      "Insects lack water in their bodies",
      "Malpighian tubules secrete hydrochloric acid",
      "Uric acid dissolves into oxygen"
    ],
    correctAnswer: 0,
    explanation: "Potassium urate and wastes enter Malpighian tubules from haemolymph; in the rectum, water and K⁺ are reclaimed leaving dry uric acid crystals.",
    speedTactic: "Insect Malpighian tubules + rectal water reabsorption = dry uric acid pellets -> saves water!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 185,
    text: "How does NEGATIVE FEEDBACK maintain homeostasis in mammals?",
    options: [
      "Any deviation from the normal set point triggers a corrective response that opposes the change and restores normal levels",
      "Any deviation is amplified further away from normal",
      "Hormones stop functioning once temperature hits 37°C",
      "Only nervous impulses operate during sleep"
    ],
    correctAnswer: 0,
    explanation: "Negative feedback reverses deviations (e.g., rising blood sugar triggers insulin to lower it; falling temperature triggers shivering/vasoconstriction to raise it).",
    speedTactic: "Negative feedback = OPPOSES change to restore normal set-point (e.g., thermostat, blood sugar)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 186,
    text: "Which hormone from the adrenal cortex increases sodium (Na⁺) reabsorption and potassium excretion in the kidney distal convoluted tubule?",
    options: ["Adrenaline", "Aldosterone", "Glucagon", "Oxytocin"],
    correctAnswer: 1,
    explanation: "Aldosterone (a mineralocorticoid) regulates blood Na⁺, K⁺, and blood pressure by stimulating Na⁺ and water retention in distal tubules.",
    speedTactic: "ADH = pure WATER balance; ALDOSTERONE = SALT (Na⁺) balance!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 187,
    text: "Which human organs serve as the FOUR principal excretory organs?",
    options: [
      "Heart, Stomach, Spleen, Pancreas",
      "Kidneys, Lungs, Skin, and Liver",
      "Colon, Small intestine, Appendix, Bladder",
      "Brain, Thyroid, Bones, Eyes"
    ],
    correctAnswer: 1,
    explanation: "Kidneys excrete urea/salts/water; lungs excrete CO₂ & water vapour; skin excretes sweat (water/salts/trace urea); liver excretes bile pigments (bilirubin from old RBCs).",
    speedTactic: "4 Excretory organs: Kidneys (urea) + Lungs (CO₂) + Skin (sweat) + Liver (bile pigments)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 188,
    text: "Why is sweating ineffective for cooling the body on a very hot AND 100% humid day?",
    options: [
      "Sweat glands close completely in humidity",
      "Air saturated with water vapour prevents sweat from evaporating, so latent heat cannot leave the skin",
      "Humidity heats up the hypothalamus directly",
      "Salt blocks all skin pores"
    ],
    correctAnswer: 1,
    explanation: "Sweat cools the body only when it EVAPORATES and takes latent heat of vaporization from the skin; saturated air blocks evaporation.",
    speedTactic: "Sweat must EVAPORATE to cool! High humidity blocks evaporation -> heat stroke risk!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 189,
    text: "In an earthworm's nephridium, what is the ciliated funnel opening into the coelomic fluid of the segment in front called?",
    options: ["Glomerulus", "Nephrostome", "Malpighian body", "Cloaca"],
    correctAnswer: 1,
    explanation: "The ciliated nephrostome draws coelomic fluid into the coiled nephridial tubule where useful salts/water are reabsorbed and waste exits through the nephridiopore.",
    speedTactic: "Earthworm nephridium funnel = NEPHROSTOME!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 190,
    text: "Which process converts stored liver GLYCOGEN back into GLUCOSE when blood sugar drops during fasting?",
    options: ["Glycogenesis", "Glycogenolysis (stimulated by glucagon)", "Deamination", "Ultrafiltration"],
    correctAnswer: 1,
    explanation: "Glucagon and adrenaline activate glycogenolysis (glycogen -> glucose) to restore blood sugar during fasting or stress.",
    speedTactic: "Genesis = making glycogen (Insulin); Lysis = splitting glycogen back to glucose (Glucagon)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 191,
    text: "What is the role of SEBUM secreted by sebaceous glands attached to mammalian hair follicles?",
    options: [
      "To cool the skin by rapid evaporation",
      "To waterproof and lubricate skin/hair and inhibit bacterial growth",
      "To transport oxygen into blood capillaries",
      "To digest dead epidermal cells"
    ],
    correctAnswer: 1,
    explanation: "Oily sebum keeps skin and hair supple, prevents excessive drying/cracking, and has mild antiseptic properties.",
    speedTactic: "Sweat gland = water/salt cooling; Sebaceous gland = oily SEBUM waterproofs & protects skin/hair!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 192,
    text: "How do the kidneys regulate blood pH alongside water and urea balance?",
    options: [
      "By pumping red blood cells into urine",
      "By selectively secreting H⁺ ions and reabsorbing/regenerating HCO₃⁻ ions",
      "By neutralizing blood with bile salts",
      "By releasing CO₂ directly out of the urethra"
    ],
    correctAnswer: 1,
    explanation: "Renal tubule cells excrete excess H⁺ (or NH₄⁺) and conserve HCO₃⁻ buffer when blood becomes acidic, keeping plasma pH tightly around 7.35–7.45.",
    speedTactic: "Kidney pH control: secretes H⁺ + saves HCO₃⁻!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 193,
    text: "Where do bilirubin and biliverdin (bile pigments excreted in faeces via bile) originate?",
    options: [
      "Breakdown of excess starch in the stomach",
      "Breakdown of haemoglobin from worn-out red blood cells in the liver and spleen",
      "Synthesis of vitamin D in skin",
      "Ultrafiltration in the kidney"
    ],
    correctAnswer: 1,
    explanation: "Aged red blood cells (~120 days) are destroyed by macrophages in liver/spleen; iron is recycled while the haem ring becomes bilirubin excreted in bile.",
    speedTactic: "Old RBC haemoglobin -> iron saved + haem turned into BILE PIGMENTS (bilirubin)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 194,
    text: "What causes 'goosebumps' and standing body hairs when a mammal feels cold?",
    options: [
      "Contraction of erector pili muscles attached to hair follicles, trapping a thicker insulating layer of warm air",
      "Relaxation of sweat glands",
      "Swelling of fat cells",
      "Vasodilation of capillaries"
    ],
    correctAnswer: 0,
    explanation: "Sympathetic nerves stimulate erector pili muscles to contract, pulling hairs upright to trap still air (very effective insulation in furry mammals).",
    speedTactic: "Cold -> ERECTOR PILI contract -> hairs stand up -> trap insulating warm air!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 195,
    text: "In a healthy human urine sample, which substance is present in significant concentration alongside water and mineral salts, while protein and glucose are absent?",
    options: ["Urea", "Starch", "Glycogen", "Haemoglobin"],
    correctAnswer: 0,
    explanation: "Normal urine is ~95% water, ~2% urea, and ~2% mineral salts/creatinine/uric acid, with zero glucose or plasma protein.",
    speedTactic: "Healthy urine = Water + UREA + Salts (NO glucose, NO protein, NO RBCs)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 196,
    text: "Which part of the human kidney contains the renal pyramids and most of the loops of Henle and collecting ducts?",
    options: ["Renal cortex", "Renal medulla", "Ureter", "Renal capsule"],
    correctAnswer: 1,
    explanation: "The outer cortex houses glomeruli, Bowman's capsules, and convoluted tubules; the inner medulla contains cone-shaped renal pyramids made of loops of Henle and collecting ducts.",
    speedTactic: "Outer CORTEX = Bowman's + PCT/DCT; Inner MEDULLA = Loops of Henle + Collecting ducts!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 197,
    text: "Why does drinking alcohol increase urine output even when the body needs water?",
    options: [
      "Alcohol stimulates massive ADH release",
      "Alcohol inhibits ADH secretion from the pituitary gland, reducing water reabsorption in collecting ducts",
      "Alcohol turns into water in the bladder",
      "Alcohol destroys glomeruli permanently after one sip"
    ],
    correctAnswer: 1,
    explanation: "Alcohol (ethanol) acts as a diuretic by suppressing hypothalamic/pituitary release of ADH, causing excess water loss and dehydration.",
    speedTactic: "Alcohol BLOCKS ADH -> collecting ducts stay shut to water -> frequent dilute urine!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 198,
    text: "Which excretory waste gas of cellular respiration in green plants is reused directly in daylight for photosynthesis?",
    options: ["Nitrogen", "Carbon(IV) oxide (CO₂)", "Methane", "Ammonia"],
    correctAnswer: 1,
    explanation: "During bright light, CO₂ released by plant mitochondria is immediately fixed in chloroplasts, while excess O₂ diffuses out as a photosynthetic waste.",
    speedTactic: "Daytime plant recycling: Respiration CO₂ -> reused in Photosynthesis!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 199,
    text: "Which metabolic waste builds up dangerously in the blood during acute kidney failure (uraemia)?",
    options: ["Glucose", "Urea and potassium/creatinine", "Oxygen", "Glycogen"],
    correctAnswer: 1,
    explanation: "Failure of glomerular filtration causes nitrogenous wastes (urea, creatinine) and excess K⁺/water to accumulate in blood, requiring dialysis or kidney transplant.",
    speedTactic: "Kidney failure = UREA & toxins build up in blood -> treated by HAEMODIALYSIS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 200,
    text: "How do bony marine fish maintain internal water balance when living in salty seawater that is hypertonic to their body fluids?",
    options: [
      "They drink seawater continuously, actively excrete excess Na⁺/Cl⁻ across their gills, and produce tiny volumes of concentrated urine",
      "They never drink water and excrete huge volumes of dilute urine",
      "They absorb freshwater through their scales",
      "They store seawater in a contractile vacuole"
    ],
    correctAnswer: 0,
    explanation: "Marine teleosts lose water osmotically to seawater, so they drink seawater, pump out excess salt via gill chloride cells, and conserve water via sparse glomeruli.",
    speedTactic: "Marine fish = drinks seawater + pumps salt out of gills + tiny urine; Freshwater fish = never drinks + huge dilute urine!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  }
];
