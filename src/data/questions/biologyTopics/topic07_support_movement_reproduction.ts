import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Support, Movement & Reproduction in Plants and Animals';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic07: Question[] = [
  {
    id: 241,
    text: "Which pair of joints correctly illustrates a HINGE joint and a BALL-AND-SOCKET joint in the human skeleton?",
    options: [
      "Hinge: shoulder and hip; Ball-and-socket: elbow and knee",
      "Hinge: elbow and knee (1-plane movement); Ball-and-socket: shoulder and hip (all planes)",
      "Hinge: skull sutures; Ball-and-socket: atlas-axis",
      "Hinge: wrist; Ball-and-socket: ankle"
    ],
    correctAnswer: 1,
    explanation: "Elbow and knee joints act like door hinges (180° flexion/extension in one plane); shoulder (glenoid) and hip (acetabulum) joints rotate freely in three dimensions.",
    speedTactic: "Hinge = Elbow/Knee (1 plane); Ball-and-Socket = Shoulder/Hip (360°); Pivot = Neck (Atlas/Axis)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 242,
    text: "Which two bones form the first two cervical vertebrae that allow nodding ('yes') and shaking ('no') of the mammalian head?",
    options: [
      "Lumbar and sacral vertebrae",
      "Atlas (1st) and Axis (2nd, with odontoid process)",
      "Thoracic and caudal vertebrae",
      "Clavicle and scapula"
    ],
    correctAnswer: 1,
    explanation: "The atlas supports the skull (nodding 'yes'), while the odontoid peg of the axis acts as a pivot around which the atlas + skull turn ('no').",
    speedTactic: "1st neck bone = ATLAS (holds globe/head -> 'yes'); 2nd = AXIS (odontoid peg -> 'no')!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 243,
    text: "Which dense fibrous connective tissue attaches MUSCLE to BONE, and which attaches BONE to BONE across a joint?",
    options: [
      "Ligament attaches muscle to bone; tendon attaches bone to bone",
      "Tendon attaches muscle to bone (inelastic); ligament attaches bone to bone (slightly elastic)",
      "Cartilage attaches muscle to bone",
      "Synovial fluid connects muscle directly to cartilage"
    ],
    correctAnswer: 1,
    explanation: "Inelastic collagen tendons transmit muscle pull directly to bone; tough elastic ligaments stabilize joints by holding bones together without dislocation.",
    speedTactic: "Tendon = Muscle-to-Bone; Ligament = Bone-to-Bone (BLB)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 244,
    text: "How do the biceps and triceps muscles act as an ANTAGONISTIC pair when bending (flexing) the human forearm at the elbow?",
    options: [
      "Both biceps and triceps contract simultaneously",
      "Biceps (flexor) contracts while triceps (extensor) relaxes",
      "Triceps contracts while biceps relaxes",
      "Both muscles relax completely"
    ],
    correctAnswer: 1,
    explanation: "Because muscles can only pull (contract) and cannot push, they work in opposing pairs: contracting biceps pulls the radius up while triceps relaxes.",
    speedTactic: "Bending arm: Biceps CONTRACTS, Triceps RELAXES; Straightening: Triceps CONTRACTS, Biceps RELAXES!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 245,
    text: "What are the functions of SYNOVIAL FLUID and ARTICULAR CARTILAGE inside a freely movable (synovial) joint?",
    options: [
      "Cartilage produces red blood cells; fluid dissolves bone",
      "Synovial fluid lubricates the joint to minimize friction; smooth hyaline cartilage cushions bone ends and absorbs shock",
      "Both fuse the bones rigidly together",
      "Synovial fluid transmits nerve impulses"
    ],
    correctAnswer: 1,
    explanation: "Hyaline cartilage covers articulating bone surfaces to prevent bone-on-bone grinding, while synovial fluid lubricates and nourishes the cartilage.",
    speedTactic: "Synovial fluid = oil/lubricant; Articular cartilage = smooth shock pad!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 246,
    text: "Which plant tissue provides rigid, dead, heavily LIGNIFIED mechanical support (e.g., hard shells of palm kernels and pear grit) compared with flexible living collenchyma?",
    options: ["Parenchyma", "Sclerenchyma (fibres and sclereids)", "Phloem sieve tube", "Epidermis"],
    correctAnswer: 1,
    explanation: "Sclerenchyma cells deposit thick uniform walls of lignin and die at maturity, giving woody toughness and tensile strength.",
    speedTactic: "Parenchyma = soft packing; Collenchyma = living flexible corners; SCLERENCHYMA = dead hard LIGNIN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 247,
    text: "Why is MEIOSIS essential in sexual reproduction, whereas MITOSIS is used for growth and tissue repair?",
    options: [
      "Mitosis halves chromosome number; meiosis doubles it",
      "Meiosis halves the diploid (2n) chromosome number to haploid (n) gametes and creates genetic variation via crossing over; mitosis produces identical 2n daughter cells",
      "Mitosis occurs only in ovaries and testes",
      "Meiosis produces identical clones"
    ],
    correctAnswer: 1,
    explanation: "Without meiosis halving 2n -> n in gametes, chromosome number would double every generation upon fertilization. Crossing over in Prophase I also shuffles alleles.",
    speedTactic: "Mitosis = 2n -> two identical 2n cells (growth/repair); Meiosis = 2n -> four varied n gametes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 248,
    text: "During which stage of MITOSIS do sister chromatids align singly along the cell's equator, and during which stage do they separate to opposite poles?",
    options: [
      "Prophase (align); Telophase (separate)",
      "Metaphase (align at equator); Anaphase (centromeres split and chromatids move Apart)",
      "Anaphase (align); Metaphase (separate)",
      "Interphase (align); Prophase (separate)"
    ],
    correctAnswer: 1,
    explanation: "PMAT sequence: Prophase (condense), Metaphase (Middle/equator), Anaphase (Apart to poles), Telophase (Two new nuclei).",
    speedTactic: "M = Middle (Metaphase); A = Apart (Anaphase); T = Two nuclei (Telophase)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 249,
    text: "What happens during CROSSING OVER at Prophase I of meiosis?",
    options: [
      "Spindle fibres dissolve",
      "Non-sister chromatids of homologous chromosomes exchange corresponding DNA segments at chiasmata, generating new gene combinations",
      "Centrioles replicate twice",
      "The cell wall splits down the middle"
    ],
    correctAnswer: 1,
    explanation: "Synapsis pairs homologous chromosomes into bivalents; breakage and rejoining at chiasmata swaps alleles, producing genetic recombination in gametes.",
    speedTactic: "Crossing over (chiasmata) happens in PROPHASE I of meiosis -> creates genetic variation!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 250,
    text: "Which part of a complete flower produces pollen grains, and which part matures into a SEED after fertilization?",
    options: [
      "Sepal makes pollen; petal becomes seed",
      "Anther makes pollen; ovule becomes seed (while ovary becomes fruit)",
      "Stigma makes pollen; filament becomes fruit",
      "Ovary makes pollen; style becomes seed"
    ],
    correctAnswer: 1,
    explanation: "After pollination and double fertilization, the fertilized ovule develops into the seed, the integuments into the seed coat (testa), and the ovary wall into the fruit (pericarp).",
    speedTactic: "Ovule -> SEED; Ovary -> FRUIT; Integuments -> Testa; Anther -> Pollen!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 251,
    text: "Which set of floral characteristics belongs to a WIND-POLLINATED flower (such as maize or guinea grass) rather than an insect-pollinated flower?",
    options: [
      "Large brightly coloured petals, sweet scent, nectar, and sticky spiky pollen",
      "Small dull green/inconspicuous petals, no scent/nectar, long hanging anthers, feathery protruding stigmas, and abundant light dry smooth pollen",
      "Tubular red petals with deep nectaries",
      "Large solitary flowers blooming only at night"
    ],
    correctAnswer: 1,
    explanation: "Wind-pollinated flowers waste no energy on petals or nectar; they expose versatile anthers to breezes and catch airborne pollen on large feathery stigmas.",
    speedTactic: "Wind flower = Dull/small + No nectar + Feathery stigma + Light smooth pollen!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 252,
    text: "In DOUBLE FERTILIZATION unique to flowering plants (angiosperms), what do the two male gametes from the pollen tube fuse with inside the embryo sac?",
    options: [
      "Both fuse with the egg cell to form twins",
      "One fuses with the haploid egg cell to form the diploid zygote (2n); the second fuses with the two polar nuclei to form the triploid endosperm nucleus (3n)",
      "One fuses with a sepal; one with a petal",
      "One fuses with a synergid; one evaporates"
    ],
    correctAnswer: 1,
    explanation: "Double fertilization forms both the embryo (2n zygote) and the nutritive endosperm tissue (3n primary endosperm nucleus) that feeds the developing embryo.",
    speedTactic: "Double fertilization: 1st sperm + Egg = 2n Zygote; 2nd sperm + 2 Polar nuclei = 3n Endosperm!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 253,
    text: "Which dispersal agent scatters fruits/seeds possessing silky pappus hairs (Tridax) or papery wings (Combretum), vs hooks/barbs (Desmodium, Bidens)?",
    options: [
      "Water scatters wings; wind scatters hooks",
      "Wind scatters parachutes/wings (Tridax, Combretum); animals scatter hooked/fleshy fruits (Desmodium, mango)",
      "Explosive mechanism scatters coconuts",
      "Animals scatter Tridax pappus hairs"
    ],
    correctAnswer: 1,
    explanation: "Light hairy parachutes (Tridax) and wings catch air currents; hooks cling to fur/clothing; fibrous spongy husks (coconut) float on water; dry dehiscent pods (cowpea, pride of Barbados) split explosively.",
    speedTactic: "Parachute/Wing = WIND; Hooks/Juicy = ANIMAL; Air-filled husk = WATER (coconut); Twisting dry pod = EXPLOSIVE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 254,
    text: "How does EPIGEAL germination (e.g., cowpea, castor oil) differ from HYPOGEAL germination (e.g., maize, guinea corn)?",
    options: [
      "In epigeal germination, the hypocotyl elongates and pushes the cotyledons ABOVE the soil surface; in hypogeal germination, the epicotyl elongates leaving cotyledons UNDERGROUND",
      "In hypogeal germination, cotyledons rise high into the air",
      "Epigeal germination happens only without water",
      "Monocots never germinate hypogeally"
    ],
    correctAnswer: 0,
    explanation: "'Epi-' = above earth (cowpea cotyledons rise out of soil and turn green briefly); 'Hypo-' = below earth (maize cotyledon/scutellum remains underground).",
    speedTactic: "EPIgeal (cowpea) = cotyledons pushed ABOVE soil by hypocotyl; HYPOgeal (maize) = stay BELOW soil!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 255,
    text: "Which THREE external environmental factors are universally required for viable non-dormant seeds to germinate?",
    options: [
      "Sunlight, soil minerals, and carbon dioxide",
      "Water (moisture), Oxygen, and suitable Warmth (optimum temperature)",
      "Nitrogen gas, darkness, and frost",
      "Fertilizer, chlorophyll, and wind"
    ],
    correctAnswer: 1,
    explanation: "Water activates enzymes and softens the testa; oxygen drives aerobic respiration for ATP; suitable warmth allows enzyme catalysis. Most seeds do NOT require light or soil to germinate.",
    speedTactic: "Germination needs WOW: Water + Oxygen + Warmth (soil & sunlight NOT needed to sprout)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 256,
    text: "Which vegetative propagation structure describes an underground swollen STEM tuber (e.g., Irish potato, yam) vs a swollen ROOT tuber (e.g., cassava, sweet potato)?",
    options: [
      "Stem tubers possess axillary buds ('eyes') and scale leaves; root tubers lack nodes and axillary buds",
      "Root tubers have eyes and scale leaves",
      "Yam is a tap root while cassava is a rhizome",
      "Neither stores starch"
    ],
    correctAnswer: 0,
    explanation: "Yam and Irish potato are modified stems bearing nodes, scale scars, and buds ('eyes') that sprout shoots; cassava is a swollen adventitious root without eyes.",
    speedTactic: "Yam/Irish potato = STEM tuber (has 'eyes'/buds); Cassava/Sweet potato = ROOT tuber; Onion = BULB; Ginger = RHIZOME; Cocoyam = CORM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 257,
    text: "Where does FERTILIZATION normally take place in the human female reproductive system?",
    options: [
      "Ovary",
      "Upper oviduct (Fallopian tube)",
      "Uterus (womb) cavity",
      "Vagina"
    ],
    correctAnswer: 1,
    explanation: "After ovulation, the secondary oocyte is swept into the Fallopian tube where sperm fertilizes it; the resulting zygote divides into a blastocyst as it travels down to implant in the uterus.",
    speedTactic: "Fertilization = OVIDUCT (Fallopian tube); Implantation = UTERUS wall (endometrium)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 258,
    text: "During a typical 28-day human menstrual cycle, around which day does OVULATION occur, and which hormone surge directly triggers it?",
    options: [
      "Day 1; Progesterone surge",
      "Day 14; Luteinizing hormone (LH) surge from the anterior pituitary",
      "Day 28; FSH drop",
      "Day 5; Oxytocin surge"
    ],
    correctAnswer: 1,
    explanation: "Rising oestrogen from the maturing Graafian follicle triggers a sharp LH surge around day 14, causing the follicle to rupture and release an ovum.",
    speedTactic: "Ovulation = ~Day 14, triggered by LH SURGE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 259,
    text: "What is the primary function of the PLACENTA and UMBILICAL CORD during mammalian pregnancy?",
    options: [
      "Mixing maternal and foetal blood directly together",
      "Allowing exchange of O₂, glucose, amino acids, antibodies (to foetus) and CO₂, urea (from foetus) across membranes WITHOUT mixing maternal and foetal blood",
      "Pumping air into the foetal lungs",
      "Digesting milk inside the womb"
    ],
    correctAnswer: 1,
    explanation: "Maternal and foetal capillaries sit very close inside chorionic villi of the placenta; their blood never mixes directly (protecting the foetus from maternal blood pressure and mismatched blood types).",
    speedTactic: "Placenta exchanges O₂/food/wastes/antibodies — maternal & foetal blood NEVER mix directly!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 260,
    text: "Why is human sperm production (spermatogenesis) located in testes suspended outside the abdominal cavity inside the SCROTUM?",
    options: [
      "To be closer to the bladder",
      "Because viable sperm development requires a temperature ~2–3°C cooler than core body temperature (37°C)",
      "To increase blood pressure in the testes",
      "To expose sperm to sunlight"
    ],
    correctAnswer: 1,
    explanation: "High abdominal temperature (37°C) impairs sperm maturation and motility; the external scrotal sac keeps testes around 34–35°C.",
    speedTactic: "Scrotum hangs outside -> keeps testes 2–3°C COOLER than 37°C for healthy sperm!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 261,
    text: "What is the role of the ACROSOME at the tip of a mammalian sperm head?",
    options: [
      "Contains mitochondria to swim",
      "Contains hydrolytic enzymes (hyaluronidase/acrosin) that digest through the protective egg coat (zona pellucida)",
      "Stores haploid chromosomes",
      "Secretes testosterone"
    ],
    correctAnswer: 1,
    explanation: "When the sperm reaches the ovum, the acrosome releases lytic enzymes to penetrate follicle cells and the zona pellucida so fertilization can occur.",
    speedTactic: "Sperm parts: Acrosome = enzyme drill tip; Head nucleus = n DNA; Midpiece = mitochondria; Tail = flagellum!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 262,
    text: "Which floral adaptation prevents self-pollination by having the anthers and stigma mature at DIFFERENT times (e.g., protandry in sunflower or protogyny)?",
    options: ["Cleistogamy", "Dichogamy", "Parthenocarpy", "Guttation"],
    correctAnswer: 1,
    explanation: "Dichogamy separates anther dehiscence and stigma receptivity in time (protandry = stamens mature first; protogyny = carpels mature first), promoting cross-pollination.",
    speedTactic: "Stamens & carpels mature at different times = DICHOGAMY (Protandry/Protogyny) -> forces cross-pollination!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 263,
    text: "How are identical (monozygotic) twins formed vs fraternal (dizygotic) twins?",
    options: [
      "Identical: two eggs fertilized by two sperm; Fraternal: one egg split into two",
      "Identical: one fertilized zygote splits into two identical embryos (same sex & DNA); Fraternal: two separate eggs fertilized by two separate sperm",
      "Identical twins always have different blood groups",
      "Fraternal twins always share one single placenta and identical DNA"
    ],
    correctAnswer: 1,
    explanation: "Monozygotic twins come from 1 zygote dividing early -> genetically identical and always the same sex. Dizygotic twins arise from double ovulation -> no more alike than ordinary siblings.",
    speedTactic: "Identical = 1 egg + 1 sperm -> splits (100% same DNA, same sex); Fraternal = 2 eggs + 2 sperm!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 264,
    text: "Which structure in the axial skeleton protects the spinal cord and is divided into cervical, thoracic, lumbar, sacral, and caudal regions?",
    options: ["Sternum", "Vertebral column (backbone)", "Pelvic girdle", "Pectoral girdle"],
    correctAnswer: 1,
    explanation: "Each vertebra encloses a neural canal around the spinal cord; the thoracic vertebrae also articulate with ribs forming the protective ribcage.",
    speedTactic: "Axial = Skull + Vertebral column + Ribs/Sternum; Appendicular = Limbs + Pectoral/Pelvic girdles!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 265,
    text: "Which distinguishing feature marks a THORACIC vertebra in a mammal?",
    options: [
      "Two vertebrarterial canals in the transverse processes",
      "A very long, backward-sloping neural spine and facets for articulating with ribs",
      "Massive transverse processes and large centrum for bearing waist weight without rib facets",
      "Fused flat triangle with no centrum"
    ],
    correctAnswer: 1,
    explanation: "Cervical vertebrae have vertebrarterial canals for vertebral arteries; thoracic vertebrae have long neural spines + rib facets; lumbar vertebrae have large centra + long forward/outward transverse processes.",
    speedTactic: "Cervical = holes in transverse process; Thoracic = LONG neural spine + rib facets; Lumbar = BIG centrum!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 266,
    text: "How do insects grow inside a rigid non-living chitinous exoskeleton?",
    options: [
      "The chitin stretches continuously like rubber",
      "They periodically shed the old exoskeleton (ecdysis / moulting), expand while soft, and harden a new larger cuticle",
      "They dissolve their legs and regrow them",
      "They never grow after hatching"
    ],
    correctAnswer: 1,
    explanation: "Arthropods exhibit discontinuous step-wise growth via ecdysis (moulting), regulated by ecdysone and juvenile hormones.",
    speedTactic: "Arthropod step-growth by shedding shell = ECDYSIS (moulting)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 267,
    text: "What is the role of AMNIOTIC FLUID inside the amnion surrounding a developing mammalian or reptilian embryo?",
    options: [
      "Supplying oxygen directly from mother's lungs",
      "Cushioning the embryo against mechanical shock, preventing drying out, and allowing free movement at uniform temperature",
      "Digesting waste urea into protein",
      "Forming the mother's milk"
    ],
    correctAnswer: 1,
    explanation: "Amniotic fluid acts as a protective hydraulic cushion and thermal buffer around the foetus inside the amniotic sac.",
    speedTactic: "Amniotic fluid = water-bag SHOCK ABSORBER + prevents drying/sticking!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 268,
    text: "Which artificial vegetative propagation technique joins a desirable shoot bud or twig (SCION) onto the rooted stem base (STOCK) of a hardy related plant (e.g., citrus/mango)?",
    options: ["Layering", "Grafting (or budding)", "Tissue culture", "Pollination"],
    correctAnswer: 1,
    explanation: "In grafting/budding, vascular cambia of scion and stock are aligned and bound together so the hardy rootstock nourishes the superior fruit-bearing scion.",
    speedTactic: "Bottom rooted plant = STOCK; Top prized fruit twig = SCION -> GRAFTING!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 269,
    text: "What is the main agricultural advantage of vegetative (asexual) propagation compared with growing crops from seeds?",
    options: [
      "It produces maximum genetic variation for breeding",
      "Offspring are genetically identical clones preserving desired yield/flavour traits and mature much faster",
      "Plants become completely immune to all viruses",
      "It always produces larger seeds"
    ],
    correctAnswer: 1,
    explanation: "Clonal propagation ensures uniform high quality (e.g., seedless oranges, sweet mangoes, cassava stems) and skips slow seedling stages, though lack of genetic diversity increases disease vulnerability.",
    speedTactic: "Vegetative pros = True-to-type clones + Faster harvest; Con = All die together if one disease hits!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 270,
    text: "Which part of a dicot seed stores food for the developing embryo in cowpea/beans (non-endospermic), vs in maize (endospermic)?",
    options: [
      "Cowpea: endosperm; Maize: cotyledons",
      "Cowpea: thick fleshy cotyledons; Maize: endosperm (absorbed via single scutellum)",
      "Both store food only in the testa",
      "Neither stores any starch or protein"
    ],
    correctAnswer: 1,
    explanation: "In non-endospermic dicots like bean/cowpea, cotyledons absorb the endosperm before maturity and swell with starch/protein; maize retains a large starchy endosperm.",
    speedTactic: "Cowpea/Bean food store = 2 fat COTYLEDONS; Maize food store = ENDOSPERM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 271,
    text: "Which structure protects a germinating monocot shoot tip (plumule) as it pushes upward through abrasive soil particles?",
    options: ["Coleorhiza", "Coleoptile", "Micropyle", "Hilum"],
    correctAnswer: 1,
    explanation: "In grasses/maize, the hollow sheath covering the plumule is the coleoptile, while the sheath protecting the radicle is the coleorhiza.",
    speedTactic: "COLEO-PTILE = Plumule sheath; COLEO-RHIZA = Radicle/Root sheath!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 272,
    text: "What are the tiny pores in the seed coat (testa) through which water and oxygen enter a seed at the start of germination, and the scar showing where it detached from the fruit?",
    options: [
      "Hilum (pore) and Micropyle (scar)",
      "Micropyle (pore) and Hilum (scar)",
      "Radicle (pore) and Plumule (scar)",
      "Stoma (pore) and Lenticel (scar)"
    ],
    correctAnswer: 1,
    explanation: "Water enters through the tiny micropyle hole (originally where the pollen tube entered the ovule), while the hilum is the scar left by the seed stalk (funicle).",
    speedTactic: "MICROpyLe = MICRO hole (water/pollen tube); HILUM = belly-button scar!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 273,
    text: "Which type of fruit develops from an ovary WITHOUT fertilization (naturally seedless, e.g., banana or pineapple), and what plant hormone induces it commercially?",
    options: [
      "Apomixis; abscisic acid",
      "Parthenocarpy; auxin or gibberellin",
      "Vivipary; ethene",
      "Self-pollination; cytokinin"
    ],
    correctAnswer: 1,
    explanation: "Parthenocarpic fruits form seedless fleshy pericarps without ovule fertilization; spraying flowers with auxins or gibberellins induces seedless tomatoes and grapes.",
    speedTactic: "Seedless fruit without fertilization = PARTHENOCARPY (auxin/GA)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 274,
    text: "Classify the following fruits accurately: Tomato (succulent, many seeds embedded in fleshy mesocarp/endocarp), Mango (hard stony endocarp around one seed), and Pea pod (splits along two seams).",
    options: [
      "Tomato = Drupe; Mango = Berry; Pea = Caryopsis",
      "Tomato = Berry; Mango = Drupe; Pea = Legume (dehiscent pod)",
      "Tomato = Achene; Mango = Pome; Pea = Nut",
      "All three are aggregate fruits"
    ],
    correctAnswer: 1,
    explanation: "Berries (tomato, orange, guava) have fleshy pericarp without a single stone; drupes (mango, coconut, oil palm) have a stony pit/endocarp; legumes split along two sutures.",
    speedTactic: "Stony pit = DRUPE (Mango/Coconut); Soft throughout = BERRY (Tomato/Guava); 2-seam dry pod = LEGUME!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 275,
    text: "Which birth-control method physically prevents BOTH pregnancy AND transmission of sexually transmitted infections (STIs) such as HIV?",
    options: [
      "Oral contraceptive pills",
      "Male or female condom (barrier method)",
      "Intrauterine device (IUD)",
      "Vasectomy / Tubal ligation"
    ],
    correctAnswer: 1,
    explanation: "Hormonal pills, IUDs, and sterilization prevent pregnancy but do not block body fluids; latex/polyurethane condoms provide dual protection against fertilization and STIs.",
    speedTactic: "Blocks BOTH pregnancy & HIV/STIs = CONDOM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 276,
    text: "In human males, which two accessory glands contribute alkaline nutrient-rich fluid (fructose, buffers) to form semen alongside sperm?",
    options: [
      "Adrenal and thyroid glands",
      "Seminal vesicles and prostate gland (plus Cowper's bulbourethral glands)",
      "Pituitary and pineal glands",
      "Sweat and sebaceous glands"
    ],
    correctAnswer: 1,
    explanation: "Seminal vesicles secrete fructose-rich fluid for sperm ATP; the prostate secretes alkaline fluid to neutralize vaginal acidity; Cowper's glands lubricate the urethra.",
    speedTactic: "Semen fluids = Seminal vesicles (fructose) + Prostate (alkaline) + Cowper's (mucus)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 277,
    text: "Which bone in the human forearm lies on the THUMB side and rotates around the ulna during turning of the palm?",
    options: ["Humerus", "Radius", "Ulna", "Femur"],
    correctAnswer: 1,
    explanation: "In the anatomical forearm, the radius sits laterally on the thumb side while the ulna (with olecranon process forming the elbow tip) sits on the little-finger side.",
    speedTactic: "Thumb side = RADIUS (rotates); Little-finger/elbow-point side = ULNA!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 278,
    text: "Which skeleton type supports an earthworm during burrowing via alternating contractions of circular and longitudinal body-wall muscles?",
    options: [
      "Chitinous exoskeleton",
      "Hydrostatic skeleton (incompressible coelomic fluid)",
      "Calcified endoskeleton",
      "Cartilaginous vertebral column"
    ],
    correctAnswer: 1,
    explanation: "Because coelomic fluid cannot be compressed, contracting circular muscles makes segments long and thin while contracting longitudinal muscles makes them short and fat.",
    speedTactic: "Earthworm/Hydra/Nematode = HYDROSTATIC skeleton (fluid pressure + muscles)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 279,
    text: "Which pair of hormones regulates OOGENESIS and ovulation in the ovarian cycle, secreted by the anterior pituitary?",
    options: [
      "Insulin and glucagon",
      "Follicle-stimulating hormone (FSH) and Luteinizing hormone (LH)",
      "ADH and oxytocin",
      "Adrenaline and thyroxine"
    ],
    correctAnswer: 1,
    explanation: "FSH stimulates follicle growth and oestrogen secretion; the LH surge triggers ovulation and transforms the ruptured follicle into the progesterone-secreting corpus luteum.",
    speedTactic: "Pituitary cycle drivers: FSH (grows Follicle -> Oestrogen) + LH (triggers ovulation -> Corpus Luteum -> Progesterone)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 280,
    text: "In an inverted S-shaped (sigmoid) growth curve of a young plant or animal, during which phase is absolute growth rate FASTEST?",
    options: [
      "Lag phase",
      "Exponential / Log phase",
      "Stationary phase",
      "Senescence (death) phase"
    ],
    correctAnswer: 1,
    explanation: "Growth starts slowly (lag), accelerates steeply when cells divide rapidly without limiting constraints (log/exponential phase), then slows to a plateau (stationary phase).",
    speedTactic: "Sigmoid curve steepest slope = LOG (exponential) phase!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  }
];
