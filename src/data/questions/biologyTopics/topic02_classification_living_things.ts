import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Classification, Viruses, Bacteria & Lower Organisms';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic02: Question[] = [
  {
    id: 41,
    text: "Which taxonomic sequence correctly arranges the seven major classification ranks from LARGEST (most inclusive) to SMALLEST (most specific)?",
    options: [
      "Kingdom -> Phylum -> Class -> Order -> Family -> Genus -> Species",
      "Kingdom -> Class -> Phylum -> Order -> Family -> Genus -> Species",
      "Phylum -> Kingdom -> Order -> Class -> Genus -> Family -> Species",
      "Kingdom -> Order -> Phylum -> Family -> Class -> Genus -> Species"
    ],
    correctAnswer: 0,
    explanation: "Standard Linnaean hierarchy runs: Kingdom -> Phylum (Division in plants) -> Class -> Order -> Family -> Genus -> Species.",
    speedTactic: "King Philip Came Over For Good Soup -> K-P-C-O-F-G-S!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 42,
    text: "In Carl Linnaeus's binomial nomenclature, how is the scientific name of maize written correctly?",
    options: [
      "zea Mays",
      "Zea mays (italicized or underlined separately)",
      "ZEA MAYS",
      "Zea Mays"
    ],
    correctAnswer: 1,
    explanation: "Binomial names use Genus capitalized + species lowercase, italicized in print or separately underlined when handwritten: Zea mays.",
    speedTactic: "Genus = Capital initial; species = lowercase initial; italicize or underline separately!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 43,
    text: "Why are viruses placed at the borderline between living and non-living things?",
    options: [
      "They respire anaerobically in soil",
      "They lack cellular machinery and can be crystallized like chemicals outside a host, yet replicate inside living host cells",
      "They possess cellulose cell walls and mitochondria",
      "They undergo binary fission in distilled water"
    ],
    correctAnswer: 1,
    explanation: "Outside a host, viruses are inert nucleoprotein particles (DNA or RNA inside a protein capsid) that can crystallize; inside a host cell they hijack metabolism to replicate.",
    speedTactic: "Viruses = crystallize outside host (non-living) + replicate with DNA/RNA inside host (living)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 44,
    text: "Which organism shows BOTH plant-like and animal-like characteristics, possessing chloroplasts as well as a flagellum and eyespot (stigma)?",
    options: ["Amoeba proteus", "Paramecium caudatum", "Euglena viridis", "Plasmodium falciparum"],
    correctAnswer: 2,
    explanation: "Euglena is a unicellular protist that photosynthesizes in light using chloroplasts (plant-like) and swims via a flagellum, feeds holozoically/saprophytically in the dark, and lacks a cell wall (animal-like).",
    speedTactic: "Euglena = Flagellum + Eyespot + Pellicle (animal) + Chloroplasts (plant)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 45,
    text: "To which kingdom do mushrooms, yeast, and bread mould (Rhizopus) belong, and what forms their cell wall?",
    options: [
      "Plantae; cellulose",
      "Fungi; chitin",
      "Protista; silica",
      "Monera; peptidoglycan"
    ],
    correctAnswer: 1,
    explanation: "Fungi are non-photosynthetic heterotrophs (saprophytic or parasitic) whose cell walls are made of chitin and whose storage carbohydrate is glycogen.",
    speedTactic: "Fungi = NO chlorophyll + CHITIN cell wall + GLYCOGEN storage (like animals)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 46,
    text: "How do mosses and liverworts (Bryophytes) differ from ferns (Pteridophytes)?",
    options: [
      "Bryophytes produce seeds while ferns produce spores",
      "Bryophytes lack true roots, stems, leaves, and vascular tissues (xylem/phloem), whereas ferns have them",
      "Ferns lack chlorophyll",
      "Bryophytes are woody flowering trees"
    ],
    correctAnswer: 1,
    explanation: "Bryophytes are non-vascular plants anchored by simple rhizoids; pteridophytes (ferns) possess true roots, underground stems (rhizomes), fronds, and vascular xylem/phloem.",
    speedTactic: "Bryophytes (moss) = NO vascular tissues, rhizoids only; Pteridophytes (fern) = Vascular, still spore-bearing!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 47,
    text: "How do Gymnosperms (e.g., pines, cycads) differ fundamentally from Angiosperms (flowering plants)?",
    options: [
      "Gymnosperms have seeds enclosed inside fruits; angiosperms have naked seeds",
      "Gymnosperms bear naked seeds on cones (no ovary/fruit); angiosperms enclose seeds inside fruits",
      "Gymnosperms lack vascular tissue",
      "Angiosperms reproduce only by spores"
    ],
    correctAnswer: 1,
    explanation: "Gymnosperm means 'naked seed' — ovules sit exposed on cone scales; angiosperms enclose ovules inside an ovary that matures into a fruit.",
    speedTactic: "Gymno = NAKED seed (cones); Angio = COVERED seed (flowers -> fruits)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 48,
    text: "Which combination of features correctly identifies a MONOCOTYLEDON plant (e.g., maize, oil palm) compared with a DICOTYLEDON (e.g., cowpea, hibiscus)?",
    options: [
      "Two cotyledons, net-veined leaves, tap root, vascular bundles in a ring",
      "One cotyledon, parallel-veined leaves, fibrous root system, scattered vascular bundles",
      "One cotyledon, net-veined leaves, tap root, cambium present",
      "Floral parts in fours or fives, parallel venation"
    ],
    correctAnswer: 1,
    explanation: "Monocots have 1 cotyledon, parallel leaf veins, fibrous roots, scattered stem vascular bundles (no cambium), and floral parts in multiples of 3.",
    speedTactic: "Monocot = 1 cotyledon, Parallel veins, Fibrous root, Scattered bundles, 3s; Dicot = 2, Net, Tap, Ring, 4s/5s!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 49,
    text: "Which group of invertebrates possesses jointed appendages, a chitinous exoskeleton, and a segmented body?",
    options: ["Annelida", "Mollusca", "Arthropoda", "Platyhelminthes"],
    correctAnswer: 2,
    explanation: "Arthropoda ('jointed feet')—including insects, arachnids, crustaceans, and myriapods—is the largest animal phylum, characterized by jointed legs and a chitin exoskeleton.",
    speedTactic: "Arthropoda = Jointed legs + Chitin exoskeleton (Insects, Spiders, Crabs, Centipedes)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 50,
    text: "How can an INSECT (class Insecta) be distinguished reliably from an ARACHNID (class Arachnida, e.g., spider, scorpion)?",
    options: [
      "Insects have 4 pairs of legs and 2 body regions; arachnids have 3 pairs of legs and 3 body regions",
      "Insects have 3 body divisions (head, thorax, abdomen), 3 pairs of legs, and antennae; arachnids have 2 body divisions, 4 pairs of legs, and NO antennae",
      "Arachnids always have two pairs of wings",
      "Insects lack an exoskeleton"
    ],
    correctAnswer: 1,
    explanation: "Insects have Head–Thorax–Abdomen, 6 legs, 1 pair of antennae, and usually wings; arachnids have Cephalothorax–Abdomen, 8 legs, and zero antennae or wings.",
    speedTactic: "Insect = 3 parts + 6 legs + antennae; Spider/Scorpion = 2 parts + 8 legs + NO antennae!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 51,
    text: "Which class of vertebrates has moist, scaleless vascular skin used partly for cutaneous respiration and undergoes metamorphosis with an aquatic larval (tadpole) stage?",
    options: ["Pisces", "Amphibia", "Reptilia", "Aves"],
    correctAnswer: 1,
    explanation: "Amphibians (frogs, toads, salamanders) lay shell-less eggs in water, breathe via gills as tadpoles, and use lungs + moist skin as adults.",
    speedTactic: "Amphibia = dual life (water tadpole -> land adult) + moist scaleless skin!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 52,
    text: "Which two classes of vertebrates are HOMOIOTHERMIC (warm-blooded / endothermic)?",
    options: [
      "Pisces and Amphibia",
      "Reptilia and Aves",
      "Aves (birds) and Mammalia",
      "Amphibia and Mammalia"
    ],
    correctAnswer: 2,
    explanation: "Only birds (Aves) and mammals (Mammalia) maintain a constant internal body temperature independently of ambient temperature; fish, amphibians, and reptiles are poikilothermic.",
    speedTactic: "Warm-blooded (homoiothermic) = BIRDS + MAMMALS only!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 53,
    text: "Which reproductive feature is unique to MAMMALS compared with reptiles and birds (with the sole exception of egg-laying monotremes)?",
    options: [
      "Internal fertilization",
      "Presence of hair/fur and mammary glands secreting milk, plus a muscular diaphragm",
      "Presence of a backbone",
      "Four-chambered heart"
    ],
    correctAnswer: 1,
    explanation: "Both birds and mammals have 4-chambered hearts and internal fertilization, but hair/fur, milk-producing mammary glands, pinnae, and a muscular diaphragm define mammals.",
    speedTactic: "Mammal exclusives: Mammary glands (milk) + Hair/Fur + Diaphragm + 3 ear ossicles!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 54,
    text: "Which organelle does Paramecium use for locomotion and sweeping food particles into its oral groove?",
    options: ["Pseudopodia", "Flagella", "Cilia", "Tentacles"],
    correctAnswer: 2,
    explanation: "Paramecium is a ciliate covered in thousands of coordinated hair-like cilia used for rapid swimming and feeding.",
    speedTactic: "Amoeba = Pseudopodia; Euglena = Flagellum; Paramecium = Cilia!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 55,
    text: "Which protozoan causes human malaria, and what is its biological vector?",
    options: [
      "Trypanosoma; tsetse fly",
      "Plasmodium; female Anopheles mosquito",
      "Entamoeba; housefly",
      "Schistosoma; freshwater snail"
    ],
    correctAnswer: 1,
    explanation: "Malaria is caused by the sporozoan Plasmodium (e.g., P. falciparum) transmitted by the bite of an infected female Anopheles mosquito.",
    speedTactic: "Malaria = Plasmodium via female Anopheles; Sleeping sickness = Trypanosoma via Tsetse fly!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 56,
    text: "In the filamentous green alga Spirogyra, what is the characteristic shape of its chloroplast and its method of sexual reproduction?",
    options: [
      "Cup-shaped chloroplast; budding",
      "Spiral ribbon-shaped chloroplast; conjugation",
      "Star-shaped chloroplast; binary fission",
      "No chloroplast; spore formation"
    ],
    correctAnswer: 1,
    explanation: "Spirogyra gets its name from its helical, ribbon-like chloroplast dotted with pyrenoids, and reproduces sexually by scalariform or lateral conjugation.",
    speedTactic: "Spirogyra = SPIRAL chloroplast + CONJUGATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 57,
    text: "To which phylum do earthworms and leeches belong, and what type of body symmetry and cavity do they exhibit?",
    options: [
      "Nematoda; radial, acoelomate",
      "Annelida; bilateral symmetry, metameric segmentation, true coelom",
      "Platyhelminthes; bilateral, acoelomate",
      "Cnidaria; radial, gastrovascular cavity"
    ],
    correctAnswer: 1,
    explanation: "Annelids are segmented worms with a true fluid-filled coelom acting as a hydrostatic skeleton and chaetae (bristles) for locomotion (in earthworms).",
    speedTactic: "Earthworm = Annelida (metamerically segmented + true coelom + chaetae)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 58,
    text: "Which phylum includes flatworms such as tapeworms (Taenia) and liver flukes (Fasciola)?",
    options: ["Nematoda", "Platyhelminthes", "Annelida", "Mollusca"],
    correctAnswer: 1,
    explanation: "Platyhelminthes are dorso-ventrally flattened, acoelomate worms with bilateral symmetry and flame cells for osmoregulation.",
    speedTactic: "Platy = FLAT (Tapeworm, Planaria, Liver fluke) -> Platyhelminthes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 59,
    text: "How does a tapeworm (Taenia solium) obtain digested nutrients inside the human small intestine despite having no mouth or alimentary canal?",
    options: [
      "By photosynthesis",
      "By absorbing pre-digested nutrients directly across its body cuticle/tegument",
      "By engulfing red blood cells with pseudopodia",
      "Through tracheoles"
    ],
    correctAnswer: 1,
    explanation: "Living bathed in digested chyme inside the host's small intestine, the tapeworm absorbs soluble nutrients across its thin microvillous tegument.",
    speedTactic: "Tapeworm lives in host gut -> NO digestive system needed -> absorbs nutrients across body surface!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 60,
    text: "Which organisms belong to Kingdom Monera?",
    options: [
      "Amoeba and Chlamydomonas",
      "Bacteria and cyanobacteria (blue-green algae)",
      "Yeasts and Rhizopus",
      "Mosses and liverworts"
    ],
    correctAnswer: 1,
    explanation: "Kingdom Monera encompasses all prokaryotes—true bacteria and cyanobacteria—characterized by absence of a nuclear membrane.",
    speedTactic: "Monera = ALL Prokaryotes (Bacteria + Cyanobacteria)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 61,
    text: "What are the spore-producing structures borne in brownish clusters (sori) on the underside of mature fern fronds?",
    options: ["Antheridia", "Sporangia", "Strobili", "Flowers"],
    correctAnswer: 1,
    explanation: "Clusters of sporangia called sori develop under fertile fern fronds (sporophylls) and release haploid spores when mature.",
    speedTactic: "Fern leaf underside brown spots = SORI containing SPORANGIA!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 62,
    text: "Which arthropod class has TWO pairs of legs per trunk segment and a rounded cylindrical body (e.g., millipede)?",
    options: ["Chilopoda (centipedes)", "Diplopoda (millipedes)", "Crustacea", "Insecta"],
    correctAnswer: 1,
    explanation: "Diplopoda ('double feet') have 2 pairs of legs per diplosegment and are herbivorous/detritivorous, whereas centipedes (Chilopoda) have 1 pair per segment and poison claws.",
    speedTactic: "DIplopoda = 2 pairs legs/segment (Millipede); Chilopoda = 1 pair/segment (Centipede)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 63,
    text: "Which phylum includes soft-bodied unsegmented animals typically possessing a muscular foot, visceral hump, mantle, and often a calcareous shell (e.g., snail, squid)?",
    options: ["Echinodermata", "Mollusca", "Cnidaria", "Arthropoda"],
    correctAnswer: 1,
    explanation: "Molluscs (snails, clams, octopuses) share a body plan of head-foot, visceral mass, and shell-secreting mantle.",
    speedTactic: "Mantle + Muscular foot + Radula + Shell = MOLLUSCA (Snail, Mussel, Octopus)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 64,
    text: "Which type of symmetry is displayed by adult Hydra, jellyfish, and sea anemones (Phylum Cnidaria / Coelenterata)?",
    options: ["Asymmetry", "Bilateral symmetry", "Radial symmetry", "Spherical symmetry"],
    correctAnswer: 2,
    explanation: "Cnidarians are diploblastic aquatic animals with radial symmetry, tentacles armed with stinging nematocysts (cnidocytes), and a single mouth/anus opening.",
    speedTactic: "Cnidaria (Hydra/Jellyfish) + adult Echinoderms (Starfish) = RADIAL symmetry!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 65,
    text: "What defines two organisms as belonging to the SAME species?",
    options: [
      "They live in the same forest habitat",
      "They share similar fur colour",
      "They can interbreed naturally to produce fertile offspring",
      "They eat the same type of food"
    ],
    correctAnswer: 2,
    explanation: "Under the biological species concept, members of a species share fundamental structural/genetic traits and interbreed to yield viable, fertile offspring (e.g., horse × donkey gives sterile mule, so separate species).",
    speedTactic: "Same Species = Interbreed -> FERTILE offspring!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 66,
    text: "Which bacterial shape describes rod-shaped bacteria such as Escherichia coli and Bacillus anthracis?",
    options: ["Coccus", "Bacillus", "Spirillum", "Vibrio"],
    correctAnswer: 1,
    explanation: "Cocci are spherical, bacilli are rod-shaped, spirilla are spiral, and vibrios are comma-shaped (e.g., Vibrio cholerae).",
    speedTactic: "Coccus = Circle (sphere); Bacillus = Bar (rod); Vibrio = Comma!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 67,
    text: "In Rhizopus (bread mould), which structures anchor the fungus into the bread and secrete extracellular enzymes to digest starch?",
    options: ["Sporangiophores", "Rhizoids", "Stolons", "Conidia"],
    correctAnswer: 1,
    explanation: "Rhizoids penetrate the bread substrate, secrete digestive enzymes (extracellular saprophytic digestion), and absorb soluble glucose and amino acids.",
    speedTactic: "Rhizopus parts: Stolon = horizontal bridge; Rhizoid = enzyme-secreting rootlet; Sporangiophore = spore stalk!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 68,
    text: "Which protozoan causes African sleeping sickness (trypanosomiasis) in humans and nagana in cattle?",
    options: [
      "Plasmodium vivax",
      "Trypanosoma brucei",
      "Leishmania donovani",
      "Entamoeba histolytica"
    ],
    correctAnswer: 1,
    explanation: "Trypanosoma is a flagellated blood parasite transmitted by the blood-sucking tsetse fly (Glossina).",
    speedTactic: "Tsetse fly -> Trypanosoma -> Sleeping sickness!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 69,
    text: "Which plant division shows a dominant, independent photosynthetic GAMETOPHYTE generation while the sporophyte remains attached to and dependent on it?",
    options: [
      "Pteridophyta (ferns)",
      "Bryophyta (mosses and liverworts)",
      "Gymnospermae",
      "Angiospermae"
    ],
    correctAnswer: 1,
    explanation: "In mosses, the leafy green plant is the haploid gametophyte; from ferns up to angiosperms, the leafy plant is the diploid sporophyte.",
    speedTactic: "ONLY Bryophytes (mosses) have a dominant GAMETOPHYTE; ferns & seed plants = dominant SPOROPHYTE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 70,
    text: "How are bony fishes (Osteichthyes, e.g., Tilapia) distinguished externally from cartilaginous fishes (Chondrichthyes, e.g., Shark)?",
    options: [
      "Bony fishes have gill slits uncovered by an operculum and a ventral mouth",
      "Bony fishes have an operculum covering gills, a terminal mouth, and swim bladder; sharks have exposed gill slits, ventral mouth, and placoid scales",
      "Sharks have a bony swim bladder",
      "Bony fishes lack fins"
    ],
    correctAnswer: 1,
    explanation: "Tilapia (bony fish) has overlapping cycloid scales, an operculum (gill cover), terminal mouth, and buoyancy swim bladder; sharks have exposed gill slits and no swim bladder.",
    speedTactic: "Tilapia = Operculum + Swim bladder + Terminal mouth; Shark = Naked gill slits + Ventral mouth!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 71,
    text: "Which fungal species reproduces asexually by budding and is widely used in baking and brewing (anaerobic fermentation)?",
    options: ["Rhizopus stolonifer", "Saccharomyces cerevisiae (yeast)", "Penicillium", "Agaricus"],
    correctAnswer: 1,
    explanation: "Yeast is a unicellular fungus that reproduces asexually by budding and ferments sugars to ethanol and CO₂.",
    speedTactic: "Unicellular budding fungus for bread & beer = YEAST (Saccharomyces)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 72,
    text: "Which life-cycle stages occur in a butterfly (COMPLETE metamorphosis) vs a grasshopper/cockroach (INCOMPLETE metamorphosis)?",
    options: [
      "Butterfly: Egg -> Nymph -> Adult; Grasshopper: Egg -> Larva -> Pupa -> Adult",
      "Butterfly: Egg -> Larva -> Pupa -> Adult; Grasshopper: Egg -> Nymph -> Adult",
      "Both go through a pupal stage",
      "Neither undergoes moulting (ecdysis)"
    ],
    correctAnswer: 1,
    explanation: "Holometabolous (complete) insects like butterflies, mosquitoes, and houseflies pass through a non-feeding pupa; hemimetabolous (incomplete) insects hatch as wingless nymphs resembling small adults.",
    speedTactic: "Complete (4 stages, has Pupa) = Butterfly/Mosquito/Housefly; Incomplete (3 stages, Nymph) = Grasshopper/Cockroach!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 73,
    text: "Which structural adaptation in reptiles (e.g., lizards, snakes) enabled complete independence from water for reproduction compared with amphibians?",
    options: [
      "Moist slimy skin",
      "Internal fertilization and shelled amniotic (cleidoic) eggs laid on land, plus dry scaly skin",
      "External fertilization in ponds",
      "Presence of gills in juveniles"
    ],
    correctAnswer: 1,
    explanation: "Dry keratinized epidermal scales prevent desiccation, while internal fertilization and waterproof leathery/calcareous shelled eggs protect embryos on dry land.",
    speedTactic: "Reptiles conquered dry land via Dry scales + Internal fertilization + Shelled amniotic egg!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 74,
    text: "Which of the following mammals lays shelled eggs instead of giving birth to live young (placental mammals)?",
    options: ["Kangaroo", "Duck-billed platypus (monotreme)", "Bat", "Whale"],
    correctAnswer: 1,
    explanation: "Monotremes (platypus and echidna) are oviparous egg-laying mammals that still possess hair and feed hatchlings with milk.",
    speedTactic: "Egg-laying mammals = Monotremes (Platypus & Spiny anteater/Echidna)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 75,
    text: "Which class of invertebrates exclusively inhabits marine environments, exhibits pentaradial symmetry as adults, and moves via a water vascular system with tube feet?",
    options: ["Mollusca", "Echinodermata (e.g., starfish)", "Crustacea", "Annelida"],
    correctAnswer: 1,
    explanation: "Echinoderms ('spiny-skinned') such as starfish and sea urchins have calcareous ossicles, pentaradial symmetry, and hydraulic tube feet.",
    speedTactic: "Marine + Spiny skin + 5-part radial + Tube feet = ECHINODERMATA (Starfish)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 76,
    text: "What are lichens, often found growing as crusty patches on tree bark and bare rocks?",
    options: [
      "Parasitic worms on trees",
      "A mutualistic symbiotic association between a fungus and an alga (or cyanobacterium)",
      "Purely moss gametophytes",
      "Colonies of viruses"
    ],
    correctAnswer: 1,
    explanation: "In a lichen, the photosynthetic alga provides organic sugars while the fungal hyphae supply water, mineral salts, and physical protection.",
    speedTactic: "Lichen = FUNGUS + ALGA mutualism (pioneer colonizer & SO₂ air-pollution indicator)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 77,
    text: "Which organism is a unicellular green alga that moves with two anterior flagella and contains a single cup-shaped chloroplast?",
    options: ["Spirogyra", "Chlamydomonas", "Volvox", "Mucor"],
    correctAnswer: 1,
    explanation: "Chlamydomonas is a motile single-celled green alga with 2 flagella, a cellulose wall, contractile vacuoles, an eyespot, and a cup-shaped chloroplast.",
    speedTactic: "2 flagella + cup-shaped chloroplast = CHLAMYDOMONAS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 78,
    text: "Which human disease is caused by a VIRUS rather than a bacterium?",
    options: ["Cholera", "Tuberculosis", "Measles / HIV-AIDS", "Typhoid fever"],
    correctAnswer: 2,
    explanation: "Cholera (Vibrio cholerae), tuberculosis (Mycobacterium tuberculosis), and typhoid (Salmonella typhi) are bacterial; measles, polio, influenza, and HIV are viral.",
    speedTactic: "Viral = Measles, Polio, HIV, Ebola, COVID-19; Bacterial = Cholera, TB, Typhoid, Tetanus!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 79,
    text: "Why are roundworms (Phylum Nematoda, e.g., Ascaris lumbricoides) described as pseudocoelomates?",
    options: [
      "They have metameric segmentation",
      "Their body cavity is not completely lined on all sides by mesoderm",
      "They have a branched gastrovascular cavity",
      "They possess a chitinous shell"
    ],
    correctAnswer: 1,
    explanation: "Nematodes have an unsegmented cylindrical body covered by a tough cuticle and a false body cavity (pseudocoel) lacking complete mesodermal lining.",
    speedTactic: "Flatworm = Acoelomate; Roundworm (Ascaris) = Pseudocoelomate; Earthworm = True Coelomate!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 80,
    text: "Which chordate feature is replaced by the vertebral column (backbone) in adult vertebrates?",
    options: ["Pharyngeal gill slits", "Notochord", "Dorsal hollow nerve cord", "Post-anal tail"],
    correctAnswer: 1,
    explanation: "All chordates possess a flexible dorsal supporting rod called the notochord in embryos; in vertebrates, it becomes surrounded and largely replaced by segmented vertebrae.",
    speedTactic: "Embryonic NOTOCHORD -> replaced by VERTEBRAL COLUMN in vertebrates!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
