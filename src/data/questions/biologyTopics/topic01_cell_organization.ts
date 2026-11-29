import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Cell Structure, Organization & Transport';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic01: Question[] = [
  {
    id: 1,
    text: "Which cell organelle is responsible for packaging, modifying, and sorting proteins and lipids into secretory vesicles?",
    options: ["Ribosome", "Golgi apparatus", "Lysosome", "Centriole"],
    correctAnswer: 1,
    explanation: "The Golgi apparatus receives proteins/lipids from the endoplasmic reticulum, modifies them (e.g., glycosylation), and packages them into vesicles for secretion or delivery.",
    speedTactic: "Golgi = 'Post Office' of the cell (packages & ships in vesicles)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 2,
    text: "Which pair of structures is found in typical PLANT cells but ABSENT in higher ANIMAL cells?",
    options: [
      "Mitochondria and plasma membrane",
      "Cellulose cell wall and chloroplasts",
      "Nucleus and ribosomes",
      "Endoplasmic reticulum and cytoplasm"
    ],
    correctAnswer: 1,
    explanation: "Higher plant cells possess a rigid cellulose cell wall, plastids (such as chloroplasts), and a large central vacuole, whereas animal cells lack cell walls and chloroplasts.",
    speedTactic: "Plant-only classics: Cellulose Cell Wall + Chloroplasts + Large Central Vacuole!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 3,
    text: "What happens to a red blood cell (erythrocyte) when it is placed inside distilled water?",
    options: [
      "It shrinks and becomes crenated",
      "Water enters by osmosis, causing it to swell and burst (haemolysis)",
      "It becomes turgid without bursting because of its cell wall",
      "No net movement of water occurs"
    ],
    correctAnswer: 1,
    explanation: "Distilled water is hypotonic relative to red blood cell cytoplasm. Water rushes in by osmosis, and since animal cells lack a cell wall, the membrane ruptures (haemolysis).",
    speedTactic: "Animal cell + hypotonic (pure water) -> swells & bursts (HAEMOLYSIS); hypertonic -> shrinks (CRENATION)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 4,
    text: "When a living epidermal plant cell is immersed in a concentrated sucrose solution, the cytoplasm pulls away from the cell wall. This phenomenon is known as:",
    options: ["Turgidity", "Haemolysis", "Plasmolysis", "Pinocytosis"],
    correctAnswer: 2,
    explanation: "In a hypertonic solution, water leaves the plant cell vacuole by osmosis, shrinking the protoplast away from the rigid cell wall — a process called plasmolysis.",
    speedTactic: "Plant cell in hypertonic salt/sugar -> water exits -> protoplast shrinks off wall = PLASMOLYSIS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 5,
    text: "Which organelle contains powerful hydrolytic enzymes used to digest worn-out cell parts and engulfed bacteria?",
    options: ["Peroxisome", "Lysosome", "Nucleolus", "Smooth ER"],
    correctAnswer: 1,
    explanation: "Lysosomes are membrane-bound sacs of digestive (hydrolytic) enzymes that break down macromolecules, damaged organelles (autophagy), and pathogens.",
    speedTactic: "Lysosome = 'Suicide bag / Recycling stomach' packed with digestive enzymes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 6,
    text: "Which feature distinguishes a prokaryotic cell (e.g., bacterium) from a eukaryotic cell?",
    options: [
      "Presence of DNA",
      "Absence of a membrane-bound nucleus and membrane-bound organelles",
      "Presence of ribosomes",
      "Presence of a cell membrane"
    ],
    correctAnswer: 1,
    explanation: "Prokaryotes possess naked circular DNA in a nucleoid region without a nuclear envelope and lack membrane-bound organelles like mitochondria or ER.",
    speedTactic: "Pro-karyote = 'Before kernel (nucleus)' -> NO nuclear membrane, NO mitochondria/ER!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 7,
    text: "Which of the following represents an ORGAN level of biological organization?",
    options: ["Blood", "Onion bulb / Heart", "Sperm cell", "Nervous system"],
    correctAnswer: 1,
    explanation: "An onion bulb (modified shoot/leaf structure) and a mammalian heart consist of several different tissues coordinated to carry out specific functions, placing them at the organ level.",
    speedTactic: "Levels: Cell -> Tissue (blood, xylem) -> Organ (leaf, heart, onion bulb) -> System -> Organism!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 8,
    text: "In the fluid mosaic model of the plasma membrane, the basic structural bilayer is made of:",
    options: [
      "Cellulose fibres",
      "Phospholipids with embedded proteins",
      "Chitin sheets",
      "Pure glycogen chains"
    ],
    correctAnswer: 1,
    explanation: "Singer and Nicolson's fluid mosaic model describes a flexible phospholipid bilayer with hydrophilic heads facing outward, hydrophobic tails inward, and proteins floating within it.",
    speedTactic: "Cell membrane = Phospholipid bilayer + Mosaic of proteins!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 9,
    text: "Which transport process moves mineral ions into root hair cells AGAINST a concentration gradient and directly requires ATP?",
    options: ["Simple diffusion", "Osmosis", "Active transport", "Facilitated diffusion"],
    correctAnswer: 2,
    explanation: "Active transport uses carrier proteins and metabolic energy (ATP from respiration) to pump solutes from lower to higher concentration.",
    speedTactic: "UPHILL (low -> high conc.) + needs ATP/respiration = ACTIVE TRANSPORT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 10,
    text: "Why does a plant cell NOT burst when placed in pure distilled water?",
    options: [
      "Its membrane is impermeable to water",
      "Its rigid cellulose cell wall exerts an inward wall pressure that balances turgor pressure",
      "Its mitochondria pump water out continuously",
      "Its nucleus absorbs all excess water"
    ],
    correctAnswer: 1,
    explanation: "As water enters by osmosis, the vacuole swells and pushes cytoplasm against the tough cellulose cell wall; the wall pushes back equally, halting further net water entry (full turgidity).",
    speedTactic: "Turgid plant cell doesn't burst because the CELL WALL pushes back!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 11,
    text: "Which structure inside the nucleus is the site of ribosomal RNA (rRNA) synthesis and ribosome assembly?",
    options: ["Chromatin", "Nucleolus", "Nuclear pore", "Centrosome"],
    correctAnswer: 1,
    explanation: "The dense spherical nucleolus within the nucleus transcribes rRNA and assembles ribosomal subunits before they exit via nuclear pores.",
    speedTactic: "Nucleolus = Ribosome factory inside the nucleus!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 12,
    text: "What is the total magnification of a compound light microscope when using a ×10 eyepiece lens and a ×40 objective lens?",
    options: ["×50", "×400", "×4", "×1040"],
    correctAnswer: 1,
    explanation: "Total magnification = Eyepiece magnification × Objective magnification = 10 × 40 = ×400.",
    speedTactic: "Total magnification = MULTIPLY eyepiece × objective (10 × 40 = ×400)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 13,
    text: "Which cell organelle is directly involved in organizing spindle fibres during cell division in animal cells?",
    options: ["Centriole", "Golgi body", "Vacuole", "Chloroplast"],
    correctAnswer: 0,
    explanation: "Centrioles (found in centrosomes of animal cells) migrate to opposite poles during prophase and nucleate microtubules that form the mitotic/meiotic spindle.",
    speedTactic: "Animal cell spindle organizer = CENTRIOLE (absent in most higher plant cells)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 14,
    text: "Which scientist first observed dead cork compartments under a microscope in 1665 and coined the term 'cell'?",
    options: ["Anton van Leeuwenhoek", "Robert Hooke", "Matthias Schleiden", "Robert Brown"],
    correctAnswer: 1,
    explanation: "Robert Hooke observed honeycomb-like cavities in thin cork slices in 1665 and named them 'cells'. Robert Brown discovered the nucleus (1831).",
    speedTactic: "Hooke = coined 'Cell' (1665 cork); Leeuwenhoek = living microbes; Brown = Nucleus!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 15,
    text: "What is the main structural difference between Rough Endoplasmic Reticulum (RER) and Smooth Endoplasmic Reticulum (SER)?",
    options: [
      "RER has ribosomes attached for protein synthesis; SER lacks ribosomes and synthesizes lipids/steroids",
      "SER contains chlorophyll; RER does not",
      "RER is only in prokaryotes; SER is only in eukaryotes",
      "SER synthesizes DNA while RER digests starch"
    ],
    correctAnswer: 0,
    explanation: "Rough ER is studded with 80S ribosomes that translate secretory and membrane proteins, while Smooth ER lacks ribosomes and handles lipid/steroid synthesis and detoxification.",
    speedTactic: "Rough ER = Ribosomes = Proteins; Smooth ER = No ribosomes = Lipids/Detox!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 16,
    text: "Which of the following is an example of a COLONY of similar cells rather than a true multicellular tissue?",
    options: ["Hydra", "Volvox", "Paramecium", "Earthworm"],
    correctAnswer: 1,
    explanation: "Volvox exists as a hollow spherical colony of thousands of flagellated cells joined by cytoplasmic strands, whereas Paramecium is unicellular and Hydra/Earthworm have tissues/organs.",
    speedTactic: "Single cell = Amoeba/Paramecium; Filament = Spirogyra; Colony = Volvox/Pandorina!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 17,
    text: "In an osmosis experiment with a peeled raw yam tuber cup containing strong sugar solution placed in a beaker of water, what happens after 2 hours?",
    options: [
      "The sugar solution level inside the yam cup drops",
      "The sugar solution level inside the yam cup rises",
      "Sugar crystals appear in the beaker only",
      "No change occurs because yam cells are dead"
    ],
    correctAnswer: 1,
    explanation: "Living yam parenchyma acts as a differentially permeable membrane; water moves from the beaker (higher water potential) into the concentrated sugar cavity (lower water potential), raising the level.",
    speedTactic: "Water ALWAYS moves toward the MORE concentrated (salt/sugar) side -> level inside yam RISES!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 18,
    text: "Why would boiling the yam tuber before repeating the osmosis experiment stop the rise of liquid inside the cavity?",
    options: [
      "Boiling turns sugar into starch",
      "Boiling kills the yam cells and denatures cell membranes, destroying selective permeability",
      "Boiling dissolves the cell walls completely",
      "Boiling reverses gravity"
    ],
    correctAnswer: 1,
    explanation: "Osmosis requires a living semi-permeable membrane. Heat denatures membrane proteins and disrupts the lipid bilayer, making boiled tissue freely permeable.",
    speedTactic: "Boiled tissue = dead denatured membranes -> NO osmosis!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 19,
    text: "Which biological process explains how scent from a perfume bottle spreads across a closed classroom?",
    options: ["Osmosis", "Diffusion", "Active transport", "Transpiration pull"],
    correctAnswer: 1,
    explanation: "Perfume vapour molecules move randomly from a region of high concentration near the bottle to regions of lower concentration throughout the room by diffusion.",
    speedTactic: "Gas/solute spreading from High -> Low without a membrane = DIFFUSION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 20,
    text: "In a plant cell, which membrane immediately surrounds the large central cell-sap vacuole?",
    options: ["Plasmalemma", "Tonoplast", "Middle lamella", "Nuclear envelope"],
    correctAnswer: 1,
    explanation: "The vacuole of a plant cell is bounded by a single selectively permeable membrane called the tonoplast.",
    speedTactic: "Vacuole membrane = TONOPLAST!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 21,
    text: "Which folded inner structure of the mitochondrion vastly increases surface area for ATP synthesis during aerobic respiration?",
    options: ["Thylakoids", "Cristae", "Grana", "Cisternae"],
    correctAnswer: 1,
    explanation: "The inner mitochondrial membrane folds inward to form cristae studded with ATP synthase and electron transport chain complexes.",
    speedTactic: "Mitochondria folds = CRISTAE; Chloroplast stacks = GRANA; ER/Golgi sacs = CISTERNAE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 22,
    text: "Which plant tissue consists of living elongated cells with unevenly thickened cellulose corners that provide flexible mechanical support to young stems?",
    options: ["Parenchyma", "Collenchyma", "Sclerenchyma", "Xylem vessel"],
    correctAnswer: 1,
    explanation: "Collenchyma cells are living and reinforced at the corners with extra cellulose/pectin, supporting growing herbaceous stems and petioles without restricting growth.",
    speedTactic: "Living flexible support (corners thickened) = COLLENCHYMA; Dead rigid lignin = SCLERENCHYMA!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 23,
    text: "If a 0.9% NaCl solution is isotonic to mammalian blood cells, what happens if blood cells are placed in 5% NaCl solution?",
    options: [
      "Haemolysis (bursting)",
      "Crenation (shrinking and wrinkling)",
      "Turgidity",
      "Mitosis"
    ],
    correctAnswer: 1,
    explanation: "5% NaCl is hypertonic to 0.9% cytoplasm, so water exits the red blood cells by osmosis, causing them to shrink and develop scalloped edges (crenation).",
    speedTactic: "5% > 0.9% (hypertonic) -> water leaves RBC -> shrinks/wrinkles = CRENATION!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 24,
    text: "Which cells in mammalian blood contain NO nucleus when mature, maximizing space for haemoglobin?",
    options: [
      "Lymphocytes",
      "Mature erythrocytes (red blood cells)",
      "Neutrophils",
      "Monocytes"
    ],
    correctAnswer: 1,
    explanation: "Mature mammalian red blood cells lose their nucleus and mitochondria during maturation, creating a biconcave shape packed with oxygen-carrying haemoglobin.",
    speedTactic: "Mature mammalian RBC = enucleated (no nucleus) + biconcave disc!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 25,
    text: "Which organelle has its own circular DNA and 70S ribosomes, supporting the endosymbiotic theory?",
    options: [
      "Lysosome and Golgi body",
      "Mitochondrion and Chloroplast",
      "Vacuole and Peroxisome",
      "Centriole and Nucleolus"
    ],
    correctAnswer: 1,
    explanation: "Both mitochondria and chloroplasts contain small circular DNA and prokaryotic-type 70S ribosomes and divide independently by binary fission.",
    speedTactic: "Semi-autonomous organelles with own DNA: Mitochondria + Chloroplasts!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 26,
    text: "The cytoplasmic strands passing through tiny pores in adjacent plant cell walls to allow direct cell-to-cell communication are called:",
    options: ["Cilia", "Plasmodesmata", "Pseudopodia", "Desmosomes"],
    correctAnswer: 1,
    explanation: "Plasmodesmata bridge adjacent plant cell walls, creating the symplast pathway for water, ions, and signalling molecules.",
    speedTactic: "Plant cell-wall bridges = PLASMODESMATA!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 27,
    text: "Which process describes a white blood cell (macrophage) engulfing a whole bacterium by extending pseudopodia around it?",
    options: ["Osmosis", "Phagocytosis", "Exocytosis", "Plasmolysis"],
    correctAnswer: 1,
    explanation: "Phagocytosis ('cell eating') is a form of active endocytosis in which solid particles or microbes are surrounded by membrane extensions to form a phagosome.",
    speedTactic: "Cell eating solid microbes = PHAGOCYTOSIS; Cell drinking droplets = PINOCYTOSIS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 28,
    text: "Which level of organization does a mammalian KIDNEY belong to, and which level does EPITHELIUM belong to?",
    options: [
      "Kidney = Tissue; Epithelium = Organ",
      "Kidney = Organ; Epithelium = Tissue",
      "Kidney = System; Epithelium = Cell",
      "Both are Organelles"
    ],
    correctAnswer: 1,
    explanation: "Epithelium is a sheet of similar cells performing lining/protective functions (tissue), while a kidney combines epithelial, connective, muscle, and nervous tissues (organ).",
    speedTactic: "Epithelium = Tissue; Kidney/Skin/Leaf = Organ!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 29,
    text: "Why does wilting occur in herbaceous plants during hot, dry afternoons?",
    options: [
      "Cellulose cell walls dissolve in sunlight",
      "Water loss by transpiration exceeds absorption, causing loss of turgor pressure (flaccidity)",
      "Active transport pumps water out of leaves",
      "Chloroplasts convert water into starch"
    ],
    correctAnswer: 1,
    explanation: "Herbaceous plants rely on turgid parenchyma cells for upright posture; when transpiration outpaces root uptake, cells lose water, become flaccid, and droop.",
    speedTactic: "Wilting = cells become FLACCID from losing turgor pressure!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 30,
    text: "Which stain is commonly used to highlight the cell nucleus blue-black or dark purple under a light microscope?",
    options: [
      "Methylene blue or acetocarmine",
      "Benedict's solution",
      "Fehling's reagent",
      "Limewater"
    ],
    correctAnswer: 0,
    explanation: "Basic dyes such as methylene blue, haematoxylin, and acetocarmine bind strongly to negatively charged DNA in the nucleus.",
    speedTactic: "Stain nuclei -> Methylene blue / Acetocarmine; Stain starch -> Iodine!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 31,
    text: "What is the main disadvantage of having a very LARGE cell size (low surface-area-to-volume ratio)?",
    options: [
      "Too much ATP is wasted on mitosis",
      "Diffusion of oxygen, nutrients, and wastes to and from the cell centre becomes too slow",
      "The nucleus shrinks until it disappears",
      "Water cannot cross the cell membrane"
    ],
    correctAnswer: 1,
    explanation: "As radius increases, volume grows much faster (r³) than surface area (r²), so a single giant cell cannot exchange materials rapidly enough by diffusion alone.",
    speedTactic: "Small cells = HIGH SA:V ratio = fast diffusion!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 32,
    text: "Which statement is a core postulate of the modern Cell Theory formulated by Schleiden, Schwann, and Virchow?",
    options: [
      "Cells arise spontaneously from non-living mud",
      "All living organisms are composed of cells, and all cells arise from pre-existing cells",
      "Only animals have cells while plants have fibres",
      "Viruses are typical cells with mitochondria"
    ],
    correctAnswer: 1,
    explanation: "Cell Theory states that the cell is the basic unit of life, all organisms consist of one or more cells, and every cell originates from a pre-existing cell by division.",
    speedTactic: "Cell Theory (Schleiden, Schwann, Virchow): All life is cellular + cells come from existing cells!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 33,
    text: "Which plant organelle stores water, dissolved mineral salts, sugars, and water-soluble anthocyanin pigments?",
    options: ["Chloroplast", "Central vacuole", "Amyloplast", "Ribosome"],
    correctAnswer: 1,
    explanation: "The central vacuole holds cell sap (water, ions, wastes, and pigments such as anthocyanins) and maintains turgor pressure.",
    speedTactic: "Plant storage + turgor + anthocyanin pigment = Central Vacuole!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 34,
    text: "Which organelle is particularly abundant in flight muscle cells of birds and sperm midpieces?",
    options: ["Lysosomes", "Mitochondria", "Golgi bodies", "Leucoplasts"],
    correctAnswer: 1,
    explanation: "Cells with high continuous ATP demand—such as flight muscles, heart muscle, kidney tubule cells, and sperm midpieces—are packed with mitochondria.",
    speedTactic: "High energy / movement (muscle, sperm, kidney pump) = packed with MITOCHONDRIA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 35,
    text: "In an experiment, a strip of fresh potato weighs 5.0 g before being placed in 1.0 M sucrose solution and 4.1 g after 1 hour. What happened?",
    options: [
      "Water entered the potato by active transport",
      "Water moved out of the potato cells into the hypertonic sucrose solution by osmosis",
      "Sucrose moved into the potato and converted to cellulose",
      "The potato cells burst"
    ],
    correctAnswer: 1,
    explanation: "Loss of mass (5.0 g -> 4.1 g) shows water exited the potato cells into the surrounding hypertonic sugar solution by osmosis.",
    speedTactic: "Mass DECREASED -> water went OUT -> external solution was HYPERTONIC!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 36,
    text: "At what external concentration is a potato strip said to be ISOTONIC with the bathing sucrose solution?",
    options: [
      "The concentration where the potato gains the maximum mass",
      "The concentration where the potato shows zero percentage change in mass or length",
      "Pure distilled water",
      "The concentration where plasmolysis is 100%"
    ],
    correctAnswer: 1,
    explanation: "At the isotonic point, water potential inside and outside the cells is equal, so net water movement is zero and mass/length stays unchanged.",
    speedTactic: "0% change in mass/length = ISOTONIC point!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 37,
    text: "Which non-photosynthetic plastid stores starch grains in underground organs such as yam tubers and cassava roots?",
    options: ["Chloroplast", "Chromoplast", "Leucoplast (amyloplast)", "Tonoplast"],
    correctAnswer: 2,
    explanation: "Leucoplasts (specifically amyloplasts) are colourless plastids found in roots, tubers, and seeds that synthesize and store starch.",
    speedTactic: "Green = Chloroplast; Coloured flower/fruit = Chromoplast; Colourless starch store = Leucoplast/Amyloplast!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 38,
    text: "How does facilitated diffusion differ from simple diffusion across a cell membrane?",
    options: [
      "Facilitated diffusion moves solutes against the gradient using ATP",
      "Facilitated diffusion moves solutes down their gradient using specific channel or carrier proteins without ATP",
      "Facilitated diffusion only transports water",
      "Simple diffusion requires protein pumps"
    ],
    correctAnswer: 1,
    explanation: "Both simple and facilitated diffusion are passive (down concentration gradient, zero ATP), but facilitated diffusion uses transmembrane channel/carrier proteins for polar ions and glucose.",
    speedTactic: "Facilitated diffusion = PASSIVE (no ATP, high -> low) + helped by membrane protein!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 39,
    text: "Why is a red blood cell described as a specialized cell rather than an organism?",
    options: [
      "It can survive and reproduce independently in pond water",
      "It performs a specialized gas-transport role inside a multicellular body and cannot live independently",
      "It possesses a contractile vacuole",
      "It contains chloroplasts"
    ],
    correctAnswer: 1,
    explanation: "A specialized cell in a multicellular organism depends on other tissues and systems for nutrition, excretion, and survival, unlike free-living unicells such as Amoeba.",
    speedTactic: "Free-living cell (Amoeba) = whole organism; Tissue cell (RBC/neuron) = specialized & dependent!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 40,
    text: "Which cementing layer rich in calcium pectate binds adjacent plant cell walls together?",
    options: ["Secondary cell wall", "Middle lamella", "Plasma membrane", "Capsid"],
    correctAnswer: 1,
    explanation: "The middle lamella lies between the primary cell walls of neighbouring plant cells and glues them together with pectin (calcium and magnesium pectates).",
    speedTactic: "Plant cell glue between walls = MIDDLE LAMELLA (pectin)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  }
];
