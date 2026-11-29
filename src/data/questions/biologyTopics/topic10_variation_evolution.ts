import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Variation, Adaptation & Evolution';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic10: Question[] = [
  {
    id: 361,
    text: "Which of the following human traits illustrates DISCONTINUOUS variation rather than continuous variation?",
    options: [
      "Adult height",
      "Body weight",
      "ABO blood group and ability to roll the tongue",
      "Skin colour tone"
    ],
    correctAnswer: 2,
    explanation: "Discontinuous variation falls into distinct, non-overlapping categories (A, B, AB, O; tongue roller vs non-roller) controlled by one or few genes with little environmental effect.",
    speedTactic: "Discontinuous = Clear categories, NO intermediates (Blood group, Fingerprints, Tongue rolling); Continuous = Bell curve (Height, Weight, Skin tone)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 362,
    text: "What causes CONTINUOUS variation (such as height, grain yield, or leaf length) to display a smooth bell-shaped normal distribution curve?",
    options: [
      "A single lethal gene",
      "Polygenic inheritance (many genes with small additive effects) combined with environmental factors (nutrition, light)",
      "Total absence of genes",
      "Cloning only"
    ],
    correctAnswer: 1,
    explanation: "Traits governed by multiple gene pairs (polygenes) and shaped by diet, climate, and exercise grade smoothly from one extreme to another.",
    speedTactic: "Continuous bell curve = MANY genes (polygenic) + ENVIRONMENT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 363,
    text: "Which four main fingerprint patterns are used as permanent examples of discontinuous morphological variation in forensic identification?",
    options: [
      "Oval, square, triangle, star",
      "Arch, loop, whorl, and compound",
      "Linear, spiral, branched, beaded",
      "Smooth, rough, scaly, hairy"
    ],
    correctAnswer: 1,
    explanation: "Human epidermal ridge patterns (arch, loop, whorl, compound) never change throughout life and differ even between identical twins.",
    speedTactic: "4 Fingerprint classes: ARCH, LOOP, WHORL, COMPOUND!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 364,
    text: "How did Jean-Baptiste Lamarck's theory of evolution (use and disuse / inheritance of acquired characters) differ from Charles Darwin's theory of Natural Selection?",
    options: [
      "Lamarck claimed acquired traits gained during an organism's lifetime (like a stretched giraffe neck) are inherited; Darwin proposed pre-existing heritable variations that aid survival are selected over generations",
      "Darwin claimed giraffes stretched their necks by willpower and passed it on",
      "Lamarck discovered DNA mutations",
      "Both theories were identical"
    ],
    correctAnswer: 0,
    explanation: "Experiments (such as Weismann cutting mice tails for 20 generations) disproved Lamarck because somatic modifications do not alter gamete DNA; Darwin's selection acts on heritable variation.",
    speedTactic: "Lamarck = Use/Disuse + Acquired traits inherited (disproved); Darwin = Natural Selection of heritable variation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 365,
    text: "Which five steps summarize Charles Darwin's mechanism of evolution by NATURAL SELECTION?",
    options: [
      "Mutation -> Cloning -> Extinction -> Creation -> Migration",
      "Overproduction of offspring -> Struggle for existence -> Heritable variation -> Survival of the fittest -> Differential reproduction passing advantageous alleles to offspring",
      "Use of organs -> Stretching -> Inheritance -> Instant speciation",
      "Random survival without competition"
    ],
    correctAnswer: 1,
    explanation: "Populations overproduce offspring -> resources are limited -> competition -> individuals with favourable heritable traits survive and reproduce more successfully.",
    speedTactic: "Darwin: Overproduce -> Struggle -> Variation -> Fittest survive -> Pass genes on!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 366,
    text: "In industrial melanism of the peppered moth (Biston betularia) in soot-blackened Victorian England, why did the dark melanic form rapidly outnumber the pale speckled form?",
    options: [
      "Coal smoke dyed pale moths black directly",
      "Predatory birds easily spotted and ate pale moths on soot-darkened tree bark while camouflaged dark moths survived and reproduced more",
      "Dark moths ate coal dust as food",
      "Pale moths migrated to Africa"
    ],
    correctAnswer: 1,
    explanation: "Visual bird predation shifted selection pressure: on clean lichen-covered bark pale moths had camouflage; on soot-blackened bark dark mutants survived best.",
    speedTactic: "Peppered moth = classic textbook proof of NATURAL SELECTION via bird predation & camouflage!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 367,
    text: "Why do bacteria rapidly evolve resistance when patients stop taking antibiotic courses halfway or overuse antibiotics?",
    options: [
      "Antibiotics teach individual bacteria how to build thick walls",
      "Pre-existing resistant mutant bacteria survive antibiotic exposure and multiply unchecked without competition, passing resistance genes on",
      "Antibiotics turn into bacterial vitamins",
      "Viruses eat all susceptible bacteria"
    ],
    correctAnswer: 1,
    explanation: "Antibiotics do NOT create the mutation—they act as a selective agent killing susceptible bacteria while rare pre-existing resistant variants survive and dominate.",
    speedTactic: "Antibiotic kills weak bacteria -> pre-existing RESISTANT mutants survive & multiply = Natural Selection!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 368,
    text: "Which combination of structural adaptations enables XEROPHYTES (desert plants like cactus and Euphorbia) to survive severe drought?",
    options: [
      "Broad thin leaves with stomata on the upper surface and zero cuticle",
      "Leaves reduced to spines, thick waxy cuticle, sunken stomata, swollen water-storing succulent stems, and extensive shallow/deep root systems",
      "Large air-filled aerenchyma and floating leaves",
      "Poorly developed xylem and weak roots"
    ],
    correctAnswer: 1,
    explanation: "Reducing leaves to spines cuts transpiring surface area and deters herbivores; green fleshy stems take over photosynthesis and water storage, shielded by thick wax and sunken stomata.",
    speedTactic: "Desert Xerophyte = Spines + Thick waxy cuticle + Sunken stomata + Succulent stem!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 369,
    text: "Which anatomical adaptation helps HYDROPHYTES (aquatic plants like water lily, Nymphaea, and water lettuce) float and carry oxygen down to submerged roots?",
    options: [
      "Thick woody bark and spines",
      "Large air spaces (aerenchyma) in stems/petioles, poorly developed xylem, and stomata restricted to the UPPER epidermis of floating leaves",
      "Sunken stomata on the submerged underside",
      "Deep tap roots 10 m long"
    ],
    correctAnswer: 1,
    explanation: "Spongy aerenchyma provides buoyancy and an internal O₂ airway to anoxic mud roots; floating leaves keep stomata strictly on the upper air-facing surface.",
    speedTactic: "Hydrophyte (Water lily) = AERENCHYMA (air spaces for floating/O₂) + Stomata on TOP leaf surface ONLY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 370,
    text: "What is the evolutionary significance of HOMOLOGOUS STRUCTURES such as the pentadactyl (5-digit) forelimb shared by a human arm, whale flipper, bat wing, and bird wing?",
    options: [
      "They prove all four organisms evolved independently from rocks",
      "Same basic bone plan modified for different functions indicates DIVERGENT evolution from a common tetrapod ancestor",
      "They have identical functions and totally different embryonic origins",
      "They are vestigial organs with no function"
    ],
    correctAnswer: 1,
    explanation: "Homologous structures share common ancestry and bone anatomy (humerus–radius/ulna–carpals–phalanges) despite diverging into grasping, swimming, and flying functions.",
    speedTactic: "Same structure/origin, different job (Human arm / Bat wing / Whale flipper) = HOMOLOGOUS -> Divergent evolution!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 371,
    text: "How do ANALOGOUS STRUCTURES (such as a butterfly wing and a bird wing, or shark fin and dolphin flipper) arise?",
    options: [
      "Divergent evolution from a shared winged ancestor",
      "CONVERGENT evolution: unrelated lineages independently evolve similar-looking tools for similar environments/functions",
      "Lamarckian stretching",
      "Vestigial degeneration"
    ],
    correctAnswer: 1,
    explanation: "Insect wings (chitinous membrane folds) and bird wings (feathered pentadactyl bones) share no winged common ancestor but converged on aerodynamic flight.",
    speedTactic: "Different structure/origin, SAME job (Bird wing vs Bee wing) = ANALOGOUS -> Convergent evolution!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 372,
    text: "Which human structures are considered VESTIGIAL ORGANS—reduced remnants of structures that were fully functional in ancestral mammals?",
    options: [
      "Heart and kidneys",
      "Vermiform appendix, coccyx (tailbone), wisdom teeth, and ear-wiggling muscles",
      "Lungs and liver",
      "Optic nerve and retina"
    ],
    correctAnswer: 1,
    explanation: "Vestigial organs like the appendix (reduced cellulose-digesting caecum), coccyx (fused tail remnant), and pelvic spurs in whales/pythons provide strong anatomical evidence of evolutionary descent.",
    speedTactic: "Vestigial = shrunken evolutionary leftovers (Appendix, Coccyx tailbone, Wisdom teeth)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 373,
    text: "In BATESIAN MIMICRY, how does a harmless edible hoverfly or viceroy-like butterfly gain protection from birds?",
    options: [
      "By stinging birds violently",
      "By evolving warning colouration closely resembling a toxic or stinging species (like a wasp), tricking predators into avoiding it",
      "By turning invisible at night",
      "By living underground"
    ],
    correctAnswer: 1,
    explanation: "A palatable mimic copies the bright black-and-yellow warning pattern of a dangerous/distasteful model so experienced predators avoid both.",
    speedTactic: "Harmless animal copies dangerous/poisonous lookalike (Hoverfly copies Wasp) = MIMICRY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 374,
    text: "How does COUNTER-SHADING camouflage protect open-water fish (e.g., mackerel/tilapia) and some snakes?",
    options: [
      "Bright neon stripes attract predators",
      "A dark dorsal back blends with deep dark water when viewed from above, while a pale silvery-white belly blends with bright sky when viewed from below",
      "Transparent skin glows in the dark",
      "Flashing red fins blind birds"
    ],
    correctAnswer: 1,
    explanation: "Counter-shading eliminates strong contrast against both aerial predators looking downward and deeper predators looking upward.",
    speedTactic: "Dark top + Light belly in fish = COUNTER-SHADING camouflage!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 375,
    text: "Which bird beak and foot adaptations correspond respectively to a NECTAR-FEEDER (sunbird), a RAPTOR/PREDATOR (eagle/hawk), and a WADING BIRD (heron/egret)?",
    options: [
      "Eagle: long slender beak + webbed feet",
      "Sunbird: long slender curved beak; Eagle: sharp hooked tearing beak & grasping talons; Heron: long dagger-like beak & long stilt-like wading legs",
      "Heron: short thick seed-crushing beak",
      "Sunbird: flat broad filtering bill"
    ],
    correctAnswer: 1,
    explanation: "Bird bills and feet mirror diet and locomotion: curved nectar probe (sunbird), hooked meat-tearing beak + talons (eagle), flat straining bill + webbed feet (duck), cone seed-crusher (weaver).",
    speedTactic: "Hook/Talons = Eagle; Flat bill/Webbed feet = Duck; Long thin curve = Sunbird; Stilt legs = Heron!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 376,
    text: "Which evolutionary evidence is provided by FOSSILS preserved in sequential sedimentary rock strata?",
    options: [
      "Modern mammals existed before simple bacteria",
      "Older deeper rock layers contain simpler ancient forms while younger upper layers reveal increasing complexity and transitional links (e.g., Archaeopteryx between reptiles and birds)",
      "Fossils prove species never change over millions of years",
      "Fossils form only inside molten lava"
    ],
    correctAnswer: 1,
    explanation: "The fossil record traces chronological progression from simple prokaryotes -> invertebrates -> fishes -> amphibians -> reptiles -> birds/mammals, including transitional fossils like Archaeopteryx.",
    speedTactic: "Deeper rock = older/simpler fossils; Archaeopteryx (teeth+tail+feathers) = reptile-to-bird link!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 377,
    text: "What are the FOUR social castes normally found in a honeybee or termite colony (examples of division of labour and polymorphism)?",
    options: [
      "Only males and larvae",
      "Queen (fertile female), King/Drones (fertile males), Workers (sterile females/both sexes in termites), and Soldiers (in termites)",
      "Predators and decomposers only",
      "Workers only"
    ],
    correctAnswer: 1,
    explanation: "Social insects display morphological polymorphism tied to caste duties: reproduction (queen + drones/king), foraging/nursing (workers), and colony defence (soldiers in termites/ants).",
    speedTactic: "Social insects (Bee/Termite/Ant) = Queen (lays eggs) + Drones/King (mate) + Workers (+ Soldiers in termites)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 378,
    text: "What is ADAPTIVE RADIATION, famously illustrated by Darwin's finches across the Galápagos Islands?",
    options: [
      "Extinction of all birds on an island",
      "Rapid evolution of a single ancestral species into multiple diverse species adapted to distinct ecological niches (different beak shapes for seeds, insects, cactus)",
      "Emission of gamma rays by plants",
      "Movement of fish onto land without changing anatomy"
    ],
    correctAnswer: 1,
    explanation: "Isolated on islands with varied food niches, one ancestral mainland finch diverged into seed-crushing, insect-probing, and bud-eating species.",
    speedTactic: "1 ancestor -> many niche-specialized species (Darwin's finches) = ADAPTIVE RADIATION!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 379,
    text: "In a population of snakes, why do BOTH bright warning colours (aposematic colouration in coral snakes) and cryptic brown-leaf patterns (camouflaged vipers) enhance survival?",
    options: [
      "Both make snakes invisible at night",
      "Cryptic patterns hide ambush predators from prey/hawks; bright warning colours advertise venom so predators stay away",
      "Bright colours warm up snakes faster",
      "Neither affects predation"
    ],
    correctAnswer: 1,
    explanation: "Warning (aposematic) colouration signals toxicity/venom to learned predators, whereas cryptic camouflage blends seamlessly with leaf litter.",
    speedTactic: "Hide in background = Camouflage (Cryptic); Bright 'Don't eat me, I'm toxic!' = Warning (Aposematic)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 380,
    text: "Which cellular/biochemical evidence strongly supports the common ancestry of ALL living organisms on Earth?",
    options: [
      "Every organism has wings",
      "Universal use of DNA/RNA, the nearly identical triplet genetic code, ATP as energy currency, and shared respiratory enzymes like cytochrome c",
      "Every organism has identical bone counts",
      "All organisms live in oceans"
    ],
    correctAnswer: 1,
    explanation: "From bacteria to humans, organisms share the same 4-base genetic alphabet, ATP, ribosomes, and homologous protein sequences whose similarity reflects evolutionary closeness.",
    speedTactic: "Biochemical proof of evolution: Universal DNA + Genetic Code + ATP + Cytochrome c similarity!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 381,
    text: "Which behavioural adaptation enables desert animals such as lungfish, snails, or desert frogs to survive prolonged hot dry droughts in a dormant state?",
    options: ["Hibernation", "Aestivation", "Migration", "Phototropism"],
    correctAnswer: 1,
    explanation: "Hibernation is winter cold dormancy; aestivation is summer/dry-season dormancy with lowered metabolic rate inside a mud cocoon or sealed shell.",
    speedTactic: "Cold winter sleep = HIBERNATION; Hot dry-season sleep (mud lungfish/snail) = AESTIVATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 382,
    text: "What happens when a small sample of individuals gets isolated on a remote island, causing random shifts in allele frequencies independent of natural selection?",
    options: [
      "Genetic drift (Founder effect)",
      "Artificial selection",
      "Lamarckian inheritance",
      "Stabilizing selection"
    ],
    correctAnswer: 0,
    explanation: "Genetic drift is random chance fluctuation in allele frequencies in small populations (including the founder effect and population bottlenecks).",
    speedTactic: "Random luck in small/isolated populations (no selection) = GENETIC DRIFT / Founder effect!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 383,
    text: "Which type of natural selection favours AVERAGE phenotypes and eliminates extreme variants (e.g., human birth weight—very tiny and very large babies have higher mortality)?",
    options: [
      "Directional selection",
      "Stabilizing selection",
      "Disruptive selection",
      "Artificial selection"
    ],
    correctAnswer: 1,
    explanation: "Stabilizing selection narrows the curve around the optimal mean; directional selection shifts the mean toward one extreme (e.g., darker moths in pollution); disruptive splits into two peaks.",
    speedTactic: "Favours middle = STABILIZING; Shifts one way = DIRECTIONAL; Favours both extremes = DISRUPTIVE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 384,
    text: "Why are chameleons, flatfish, and stick insects successful at avoiding predators?",
    options: [
      "They run faster than cheetahs",
      "Camouflage / protective colouration and body-shape mimicry match their background surroundings",
      "They produce lethal venom",
      "They fly above trees"
    ],
    correctAnswer: 1,
    explanation: "Chameleons alter skin chromatophores to match foliage, while stick insects resemble twigs in both shape and stillness.",
    speedTactic: "Matching surroundings (Chameleon/Stick insect) = CAMOUFLAGE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 385,
    text: "What is SPECIATION, and what barrier initiates ALLOPATRIC speciation most commonly?",
    options: [
      "Extinction of all plants; light barriers",
      "Formation of new distinct species that can no longer interbreed; initiated by GEOGRAPHICAL isolation (mountains, oceans, rivers) followed by separate selection & reproductive isolation",
      "Artificial cloning of cows",
      "Seasonal migration of birds"
    ],
    correctAnswer: 1,
    explanation: "When a physical barrier splits a population, gene flow stops; each subpopulation diverges genetically through mutation and natural selection until they can no longer interbreed even if reunited.",
    speedTactic: "Allopatric speciation: Geographical barrier splits population -> independent evolution -> reproductive isolation!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 386,
    text: "Which anatomical comparison in VERTEBRATE EMBRYOLOGY supports evolution from a shared aquatic vertebrate ancestor?",
    options: [
      "Adult humans have feathers",
      "Early embryos of fish, reptiles, birds, and mammals all possess pharyngeal gill pouches/slits and a post-anal tail",
      "Mammal embryos lack a notochord",
      "Bird embryos have mammary glands"
    ],
    correctAnswer: 1,
    explanation: "Despite diverging widely as adults, early vertebrate embryos share conserved developmental traits (pharyngeal arches/pouches, notochord, dorsal nerve cord, tail).",
    speedTactic: "Embryology clue: Early fish, bird & human embryos ALL show pharyngeal gill pouches + post-anal tail!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 387,
    text: "Which mouthpart adaptation characterizes a female Anopheles mosquito vs a butterfly vs a cockroach?",
    options: [
      "Mosquito: biting/chewing mandibles; Butterfly: piercing stylets",
      "Mosquito: piercing and sucking proboscis; Butterfly: coiled siphoning proboscis; Cockroach: biting and chewing mandibles",
      "Cockroach: sponging labella",
      "Butterfly: crushing molars"
    ],
    correctAnswer: 1,
    explanation: "Insect mouthparts show classic adaptive modification: piercing-sucking (mosquito/aphid), coiled siphoning tube (butterfly/moth), sponging/lapping (housefly), biting-chewing (grasshopper/cockroach).",
    speedTactic: "Mosquito = Pierce & suck | Butterfly = Coiled siphon | Housefly = Sponge | Grasshopper/Cockroach = Bite & chew!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 388,
    text: "How does a camel or desert rodent (e.g., kangaroo rat) adapt physiologically to arid desert life without drinking free water for weeks?",
    options: [
      "Sweating profusely all day",
      "Producing very concentrated urine and dry faeces, utilizing metabolic water from fat oxidation, and tolerating slight body temperature rises before sweating",
      "Excreting liquid ammonia",
      "Breathing through wet gills"
    ],
    correctAnswer: 1,
    explanation: "Desert mammals minimize water loss via long loops of Henle, dry faecal pellets, nocturnal burrowing, and oxidizing fat (which yields >1 g of metabolic water per gram of fat).",
    speedTactic: "Desert animal tricks: Long Loop of Henle (concentrated urine) + Dry faeces + Metabolic water from fat!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 389,
    text: "Which type of variation is caused purely by environmental influences (such as tanned skin or muscular build from weightlifting) and CANNOT be inherited?",
    options: [
      "Heritable genetic variation",
      "Non-heritable somatic (environmental) variation",
      "Chromosomal translocation",
      "Discontinuous blood-group variation"
    ],
    correctAnswer: 1,
    explanation: "Phenotypic changes acquired by exercise, diet, injury, or tanning affect somatic cells only, not germ-cell DNA, so they are not passed on biologically.",
    speedTactic: "Muscles, scars, tanned skin = ENVIRONMENTAL/NON-HERITABLE variation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 390,
    text: "What is the role of VARIATION inside any wild population facing sudden climate change or a new lethal pathogen?",
    options: [
      "Variation makes the entire population weaker",
      "Genetic variation increases the chance that at least some individuals carry alleles suited to survive the new conditions and prevent extinction",
      "Variation prevents sexual reproduction",
      "Variation eliminates mutations"
    ],
    correctAnswer: 1,
    explanation: "A genetically uniform clone risks total wipeout if conditions shift; heritable diversity acts as raw material for natural selection and species survival.",
    speedTactic: "Variation = survival insurance against changing environments/diseases + raw material for evolution!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 391,
    text: "Which plant adaptation helps climbers like yam and passionflower reach sunlight above crowded forest undergrowth without wasting energy building thick woody trunks?",
    options: [
      "Buttress roots",
      "Twining stems, tendrils, or hooks exhibiting thigmotropism (response to touch)",
      "Thick sunken stomata",
      "Submerged aerenchyma"
    ],
    correctAnswer: 1,
    explanation: "Tendrils coil rapidly upon touching a support (thigmotropism), hoisting thin climbing stems upward into canopy light.",
    speedTactic: "Climbing plants wrap around stakes via THIGMOTROPISM (touch response -> tendrils/twining)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 392,
    text: "Why do tall tropical rainforest trees (such as mahogany and silk-cotton tree) develop huge triangular BUTTRESS ROOTS around the base of their trunks?",
    options: [
      "To store starch underground",
      "To provide extra mechanical anchorage and stability in shallow, wet rainforest soils for massive top-heavy trunks",
      "To trap insects for nitrogen",
      "To float on floodwater"
    ],
    correctAnswer: 1,
    explanation: "Because rainforest nutrients sit in the top few centimetres of soil, roots spread shallowly rather than deeply; wide plank-like buttresses brace giant trees against windstorms.",
    speedTactic: "Tall rainforest trees + shallow wet soil = BUTTRESS ROOTS for wide mechanical support!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 393,
    text: "In an experiment measuring variation in lengths of 200 cowpea pods, plotting length intervals on the x-axis against number of pods on the y-axis produces what shape of graph?",
    options: [
      "Discrete separate bars with gaps",
      "A symmetrical bell-shaped normal distribution curve",
      "A straight horizontal line",
      "An inverted triangle"
    ],
    correctAnswer: 1,
    explanation: "Pod length is a quantitative continuous trait; most pods cluster around the mean while progressively fewer appear at the shortest and longest tails.",
    speedTactic: "Height / Weight / Pod length / Leaf size -> Bell-shaped NORMAL CURVE (Continuous variation)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 394,
    text: "How does ARTIFICIAL SELECTION (selective breeding by humans for high-milk cows or disease-resistant maize) differ from NATURAL SELECTION?",
    options: [
      "Artificial selection does not involve genetics",
      "Humans choose which individuals breed to enhance traits useful to humans (often fast), whereas environmental survival pressures drive natural selection",
      "Natural selection works faster in 2 years",
      "Artificial selection uses only radiation"
    ],
    correctAnswer: 1,
    explanation: "Both operate on heritable variation, but selective breeding chooses traits desired by farmers (yield, wool, speed) rather than wild fitness.",
    speedTactic: "Artificial selection = HUMANS pick breeders; Natural selection = NATURE/ENVIRONMENT picks survivors!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 395,
    text: "Which behavioural/structural adaptation protects the giant African snail, tortoise, and pangolin when threatened by predators?",
    options: [
      "Bioluminescence",
      "Hard protective shell or overlapping keratin scales into which soft body parts retract",
      "High-speed flight",
      "Mimicking a bee"
    ],
    correctAnswer: 1,
    explanation: "Calcareous shells (snail), bony carapace/plastron (tortoise), and rolling into an armoured ball of sharp keratin scales (pangolin) deter predators mechanically.",
    speedTactic: "Snail/Tortoise/Pangolin = Mechanical armour defence!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 396,
    text: "Why do birds, whales, and wildebeests undertake seasonal MIGRATION?",
    options: [
      "To change their chromosome number",
      "To escape harsh seasonal food shortages or freezing weather and reach favourable breeding/feeding grounds",
      "To undergo metamorphosis",
      "To avoid photosynthesis"
    ],
    correctAnswer: 1,
    explanation: "Migration is a cyclic behavioural adaptation that tracks seasonal abundance of food, water, and safe nesting sites.",
    speedTactic: "Seasonal migration = escaping food shortage/harsh weather + reaching breeding grounds!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 397,
    text: "Which feature of the chameleon's anatomy is specifically adapted for catching insects accurately from a branch without moving its body?",
    options: [
      "Webbed toes",
      "Independently swivelling turret eyes (binocular lock-on), long sticky projectile tongue, grasping zygodactyl feet, and prehensile tail",
      "Sharp canine teeth",
      "Gills behind the head"
    ],
    correctAnswer: 1,
    explanation: "Chameleons scan 360° independently, judge distance precisely with both eyes before firing a sticky tongue longer than their body, while clinging with fused-toe feet and a prehensile tail.",
    speedTactic: "Chameleon = Camouflage + 360° turret eyes + Sticky catapult tongue + Prehensile tail!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 398,
    text: "Which mechanism explains why two distinct lizard species living on the SAME island cannot interbreed even when they meet?",
    options: [
      "Photosynthetic isolation",
      "Reproductive isolation (different courtship displays, incompatible genitalia, different breeding seasons, or hybrid sterility)",
      "Identical DNA sequences",
      "Lack of sunlight"
    ],
    correctAnswer: 1,
    explanation: "Reproductive isolating mechanisms (behavioural, temporal, mechanical, or post-zygotic sterility) maintain species boundaries.",
    speedTactic: "Cannot interbreed when meeting = REPRODUCTIVE ISOLATION (defines separate species)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 399,
    text: "Which polar mammal adaptations reduce heat loss to freezing Arctic environments (Bergmann's and Allen's rules)?",
    options: [
      "Huge thin ears and zero body fat",
      "Compact large body with short ears/tail (minimizing SA:V ratio), thick subcutaneous blubber/fat, and dense insulating fur",
      "Continuous sweating",
      "Moist scaleless skin"
    ],
    correctAnswer: 1,
    explanation: "Small extremities and large rounded bodies minimize surface-area-to-volume ratio for heat loss, reinforced by thick blubber and trapped air inside fur.",
    speedTactic: "Arctic cold survival = Small ears + Compact body (low SA:V) + Thick blubber & fur!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 400,
    text: "What are the two ultimate raw sources of NEW genetic variation upon which natural selection acts in sexually reproducing organisms?",
    options: [
      "Mitosis and vegetative budding",
      "Mutation (new alleles) and sexual genetic recombination (crossing over, independent assortment, random fertilization)",
      "Exercise and high-protein diet",
      "Aestivation and migration"
    ],
    correctAnswer: 1,
    explanation: "Mutation is the ONLY source of brand-new alleles; meiosis (crossing over + independent assortment) and random mating continually shuffle those alleles into novel combinations.",
    speedTactic: "New alleles = MUTATION; Shuffling alleles = MEIOSIS (crossing over + assortment) + Random Fertilization!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
