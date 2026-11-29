import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Coordination, Nervous System, Sense Organs & Hormones';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic06: Question[] = [
  {
    id: 201,
    text: "Which part of the human brain coordinates voluntary muscular balance, posture, and fine motor precision (e.g., riding a bicycle)?",
    options: ["Cerebrum", "Cerebellum", "Medulla oblongata", "Olfactory lobe"],
    correctAnswer: 1,
    explanation: "The cerebellum receives proprioceptive feedback from muscles/inner ear to smooth out voluntary movements, maintain posture, and coordinate balance.",
    speedTactic: "Cerebellum = Balance + Posture + Smooth movement (alcohol impairs it -> staggering)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 202,
    text: "Which region of the hindbrain regulates involuntary vital activities such as breathing rate, heart rate, blood pressure, swallowing, and sneezing?",
    options: ["Cerebral cortex", "Cerebellum", "Medulla oblongata", "Corpus callosum"],
    correctAnswer: 2,
    explanation: "The medulla oblongata houses the cardiac, vasomotor, and respiratory centres essential for automatic survival functions.",
    speedTactic: "Medulla oblongata = Automatic life support (Heart rate, Breathing, Swallowing)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 203,
    text: "What is the correct sequence of structures along a simple spinal REFLEX ARC when a hand touches a hot iron?",
    options: [
      "Effector -> Motor neuron -> Relay neuron -> Sensory neuron -> Receptor",
      "Receptor -> Sensory neuron -> Relay (intermediate) neuron -> Motor neuron -> Effector",
      "Sensory neuron -> Receptor -> Brain -> Motor neuron -> Muscle",
      "Motor neuron -> Receptor -> Relay neuron -> Effector"
    ],
    correctAnswer: 1,
    explanation: "Thermoreceptors detect heat -> sensory neuron enters dorsal root -> relay neuron in spinal grey matter -> motor neuron exits ventral root -> effector muscle withdraws hand.",
    speedTactic: "R-S-R-M-E: Receptor -> Sensory -> Relay (spinal cord) -> Motor -> Effector!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 204,
    text: "How is a nerve impulse transmitted across the microscopic gap (synaptic cleft) from one neuron to the next?",
    options: [
      "By direct electrical sparks jumping across the gap",
      "By release of chemical neurotransmitters (e.g., acetylcholine) from synaptic vesicles that diffuse across and bind to receptors on the postsynaptic membrane",
      "By red blood cells carrying ions across",
      "By osmosis of water molecules"
    ],
    correctAnswer: 1,
    explanation: "Arrival of an action potential triggers Ca²⁺ influx and exocytosis of neurotransmitter vesicles into the cleft, ensuring strictly ONE-WAY transmission.",
    speedTactic: "Synapse = CHEMICAL messenger (neurotransmitter) + ensures ONE-WAY impulse flow!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 205,
    text: "What is the function of the MYELIN SHEATH wrapped around peripheral motor and sensory axons by Schwann cells?",
    options: [
      "It produces neurotransmitters inside the axon",
      "It insulates the axon electrically and greatly speeds up impulse conduction (saltatory conduction between nodes of Ranvier)",
      "It digests damaged neurons",
      "It pumps oxygen into the cell body"
    ],
    correctAnswer: 1,
    explanation: "Fatty myelin insulation prevents ionic leakage so action potentials jump rapidly from one Node of Ranvier to the next.",
    speedTactic: "Myelin sheath = fatty insulator -> impulse jumps Node to Node -> SUPER FAST!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 206,
    text: "Which part of the human EYE adjusts the amount of light entering through the pupil in dim vs bright conditions?",
    options: ["Cornea", "Iris (circular and radial muscles)", "Retina", "Suspensory ligament"],
    correctAnswer: 1,
    explanation: "In bright light, circular iris muscles contract (radial relax) constricting the pupil; in dim light, radial muscles contract dilating the pupil to admit more light.",
    speedTactic: "Bright light -> Circular muscles contract -> Small pupil; Dim light -> Radial muscles contract -> Wide pupil!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 207,
    text: "How does the eye focus on a NEAR object (accommodation)?",
    options: [
      "Ciliary muscles relax, suspensory ligaments tighten, and the lens flattens",
      "Ciliary muscles contract, suspensory ligaments slacken, and the elastic lens becomes thicker and more convex",
      "The cornea moves backward toward the retina",
      "The pupil turns milky white"
    ],
    correctAnswer: 1,
    explanation: "Viewing close objects requires stronger refraction: circular ciliary muscles contract (shrinking ring diameter), loosening suspensory ligaments so the flexible lens bulges into a rounder convex shape.",
    speedTactic: "NEAR view = Ciliary CONTRACT, Ligaments SLACKEN, Lens THICK/ROUND; FAR = Relax, Tight, Thin!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 208,
    text: "A student sees nearby textbook words clearly but distant chalkboard writing appears blurred because the image focuses IN FRONT of the retina. Name the eye defect and its corrective lens.",
    options: [
      "Hypermetropia (long-sightedness); convex (converging) lens",
      "Myopia (short-sightedness); concave (diverging) lens",
      "Astigmatism; cylindrical lens",
      "Presbyopia; bifocal lens"
    ],
    correctAnswer: 1,
    explanation: "In myopia (eyeball too long or lens too strong), distant rays focus before reaching the retina. A diverging (concave) spectacle lens spreads rays outward so they focus cleanly on the retina.",
    speedTactic: "Short-sighted (Myopia, focus in front) -> conCAVE lens; Long-sighted (Hypermetropia, focus behind) -> conVEX lens!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 209,
    text: "Which retinal photoreceptors function best in DIM light for black-and-white vision, and which provide sharp COLOUR vision in bright light?",
    options: [
      "Cones for dim light; rods for colour",
      "Rods (rhodopsin) for dim light; cones (iodopsin) for bright-light colour vision (concentrated at the fovea)",
      "Optic nerve fibres for colour; blind spot for dim light",
      "Choroid cells for both"
    ],
    correctAnswer: 1,
    explanation: "Rods are highly sensitive to low light (using vitamin-A-derived rhodopsin); cones (red, green, blue types) cluster in the fovea centralis for acute daytime colour vision.",
    speedTactic: "CONES = Colour (fovea, bright); RODS = Dim/night black-and-white (Vitamin A)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 210,
    text: "Which part of the mammalian EAR converts mechanical fluid vibrations into electrical nerve impulses for hearing?",
    options: [
      "Semicircular canals",
      "Cochlea (Organ of Corti)",
      "Eustachian tube",
      "Pinna"
    ],
    correctAnswer: 1,
    explanation: "Sound vibrations transmitted by the three ear ossicles (malleus, incus, stapes) enter the oval window and vibrate cochlear fluid, bending sensory hair cells in the Organ of Corti.",
    speedTactic: "Cochlea = HEARING; Semicircular canals + Utriculus/Sacculus = BALANCE & posture!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 211,
    text: "What is the role of the EUSTACHIAN TUBE connecting the middle ear cavity to the pharynx (back of throat)?",
    options: [
      "Amplifying sound waves 20 times",
      "Equalizing air pressure on both sides of the eardrum (tympanic membrane)",
      "Detecting rotational head movement",
      "Secreting earwax"
    ],
    correctAnswer: 1,
    explanation: "Swallowing or yawning opens the Eustachian tube so middle-ear pressure matches external atmospheric pressure, preventing painful bulging of the eardrum during altitude changes.",
    speedTactic: "Eustachian tube = EQUALIZES air pressure across eardrum (why ears 'pop' in aeroplanes)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 212,
    text: "Which endocrine gland is called the 'master gland' because it secretes tropic hormones (TSH, ACTH, FSH, LH) that regulate other endocrine glands?",
    options: ["Thyroid gland", "Pituitary gland (hypophysis)", "Adrenal medulla", "Parathyroid gland"],
    correctAnswer: 1,
    explanation: "Located at the base of the brain under hypothalamic control, the anterior pituitary regulates the thyroid, adrenal cortex, and gonads in addition to secreting growth hormone.",
    speedTactic: "Master gland = PITUITARY (controlled in turn by the Hypothalamus)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 213,
    text: "Which hormone prepares the body for 'fight or flight' emergencies by accelerating heart rate, dilating bronchioles, and converting liver glycogen to blood glucose?",
    options: ["Thyroxine", "Adrenaline (epinephrine)", "Prolactin", "Oestrogen"],
    correctAnswer: 1,
    explanation: "Secreted rapidly by the adrenal medulla during stress or fear, adrenaline boosts heart output, blood flow to muscles, and glucose availability while inhibiting gut digestion.",
    speedTactic: "Emergency 'Fight or Flight' hormone = ADRENALINE (from Adrenal Medulla)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 214,
    text: "What is the consequence of severe THYROXINE deficiency during early childhood vs oversecretion in adulthood?",
    options: [
      "Childhood deficiency -> gigantism; adult excess -> dwarfism",
      "Childhood deficiency -> cretinism (stunted physical & mental growth); adult excess -> exophthalmic goitre (high metabolic rate, bulging eyes)",
      "Childhood deficiency -> diabetes; adult excess -> scurvy",
      "Both cause night blindness"
    ],
    correctAnswer: 1,
    explanation: "Thyroxine controls basal metabolic rate and brain/skeletal maturation; congenital deficiency leads to cretinism, while hyperthyroidism elevates metabolism and heart rate.",
    speedTactic: "Thyroxine lack in baby = CRETINISM (pituitary GH lack = dwarfism); adult thyroxine lack = myxoedema!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 215,
    text: "Which plant growth hormone (phytohormone) accumulates on the SHADED side of a young shoot tip, causing cells there to elongate faster and bend the shoot toward light (positive phototropism)?",
    options: ["Abscisic acid", "Auxin (indole-3-acetic acid, IAA)", "Ethylene (ethene)", "Cytokinin"],
    correctAnswer: 1,
    explanation: "Unilateral light causes auxin (IAA) produced at the coleoptile tip to migrate to the shaded side, stimulating cell elongation there in shoots (note: high auxin INHIBITS elongation in roots!).",
    speedTactic: "Auxin (IAA): stimulates SHOOT elongation on dark side -> bends TOWARD light; in ROOTS it inhibits lower side -> bends DOWN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 216,
    text: "What is the key difference between a TROPIC movement (tropism) and a NASTIC movement in plants?",
    options: [
      "Tropisms are directional growth responses to the direction of stimulus; nastic movements are non-directional responses to stimulus intensity (e.g., Mimosa pudica folding leaves on touch)",
      "Nastic movements depend on sunlight direction only",
      "Tropisms happen in milliseconds without growth",
      "Only roots show nastic movements"
    ],
    correctAnswer: 0,
    explanation: "Phototropism and geotropism orient growth toward or away from a stimulus direction, whereas Mimosa pudica leaflets fold the same way regardless of which direction they are touched (turgor change).",
    speedTactic: "Tropism = DIRECTIONAL growth (slow); Nastic = NON-DIRECTIONAL turgor move (fast, e.g. Mimosa)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 217,
    text: "Which gaseous plant hormone triggers fruit ripening (e.g., bananas turning yellow) and promotes abscission (leaf fall)?",
    options: ["Gibberellin", "Ethene (ethylene)", "Auxin", "Florigen"],
    correctAnswer: 1,
    explanation: "Ethene gas accelerates respiration climacteric and softens cell walls during fruit ripening, and triggers abscission layer formation with abscisic acid.",
    speedTactic: "Ripening gas = ETHENE; Dormancy/Stomata-closer = ABSCISIC ACID (ABA); Stem bolting/germination = GIBBERELLIN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 218,
    text: "How does hormonal coordination differ from nervous coordination in mammals?",
    options: [
      "Hormonal messages travel slowly via blood with longer-lasting, widespread effects; nervous impulses travel rapidly along neurons with brief, localized effects",
      "Hormones travel through axons",
      "Nervous impulses dissolve in lymph",
      "Hormones act faster than reflex arcs"
    ],
    correctAnswer: 0,
    explanation: "Nerves use electrical action potentials along specific pathways (milliseconds, targeted); endocrine glands secrete chemical hormones into blood (slower, prolonged, widespread target organs).",
    speedTactic: "Nervous = Electrical/Fast/Brief/Targeted; Hormonal = Blood/Slower/Long-lasting/Widespread!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 219,
    text: "Which eye defect occurs when the cornea or lens has an uneven curvature (not perfectly spherical), causing blurred vision in certain planes?",
    options: ["Myopia", "Astigmatism (corrected by cylindrical lenses)", "Colour blindness", "Cataract"],
    correctAnswer: 1,
    explanation: "In astigmatism, vertical and horizontal light rays focus at different depths; custom-ground cylindrical lenses equalize refraction across meridians.",
    speedTactic: "Uneven cornea curve = ASTIGMATISM -> CYLINDRICAL lens!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 220,
    text: "Why is the 'blind spot' on the human retina completely insensitive to light?",
    options: [
      "It is covered by the iris",
      "It is the point where optic nerve fibres and blood vessels exit the eye, lacking rods and cones",
      "It contains only green cones",
      "It has too much melanin"
    ],
    correctAnswer: 1,
    explanation: "At the optic disc (blind spot), axons of retinal ganglion cells bundle together to leave as the optic nerve, leaving zero photoreceptor cells.",
    speedTactic: "Blind spot = optic nerve exit -> ZERO rods & cones; Yellow spot (Fovea) = sharpest vision (packed with cones)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 221,
    text: "In a seedling placed horizontally on a rotating KLINOSTAT in darkness, why do the plumule (shoot) and radicle (root) continue growing straight horizontally instead of curving?",
    options: [
      "Gravity disappears inside a klinostat",
      "Slow continuous rotation exposes all sides equally to gravity so auxin stays evenly distributed",
      "The klinostat destroys all auxin",
      "Roots lose sensitivity to gravity in darkness"
    ],
    correctAnswer: 1,
    explanation: "Rotating the horizontal seedling cancels any unilateral gravitational stimulus; auxin remains uniform on upper and lower sides, proving gravity causes the bending in a stationary control.",
    speedTactic: "Klinostat = equalizes gravity on all sides -> plant grows STRAIGHT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 222,
    text: "Which part of the mammalian inner ear detects static head position relative to gravity vs dynamic angular acceleration (turning/spinning)?",
    options: [
      "Cochlea detects both",
      "Utriculus & sacculus (otolith organs) detect static gravity/tilt; semicircular canals detect rotational movement",
      "Tympanic membrane detects tilt",
      "Pinna detects gravity"
    ],
    correctAnswer: 1,
    explanation: "Calcium carbonate otoliths in the utricle and saccule shift with head tilt, whereas fluid inertia inside the three mutually perpendicular semicircular canals detects rotation.",
    speedTactic: "Head tilt (static) = Utriculus/Sacculus; Spinning/Rotation = 3 Semicircular canals!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 223,
    text: "Which branch of the autonomic nervous system dominates during calm rest and digestion ('rest and digest'), slowing heart rate and stimulating peristalsis?",
    options: [
      "Sympathetic nervous system",
      "Parasympathetic nervous system (via vagus nerve)",
      "Somatic motor system",
      "Sensory dorsal root"
    ],
    correctAnswer: 1,
    explanation: "Sympathetic nerves accelerate heart rate and dilate pupils/bronchi during stress; parasympathetic nerves (releasing acetylcholine) restore normal calm digestion and slow heart rate.",
    speedTactic: "Sympathetic = Stress/Speed up heart; Parasympathetic = Peace/Digestion/Slow heart!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 224,
    text: "Which hormone secreted by the anterior pituitary stimulates milk production after childbirth, and which posterior pituitary hormone stimulates milk ejection and uterine contractions during labour?",
    options: [
      "Oxytocin makes milk; Prolactin ejects it",
      "Prolactin stimulates milk synthesis; Oxytocin stimulates milk ejection & uterine contractions",
      "Progesterone makes milk; LH ejects it",
      "ADH stimulates uterine labour"
    ],
    correctAnswer: 1,
    explanation: "Prolactin drives mammary alveoli to synthesize milk, while oxytocin triggers smooth-muscle contraction of uterine walls during delivery and myoepithelial cells during suckling.",
    speedTactic: "PROlactin = PROduces milk; OXYtocin = pushes baby/milk OUT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 225,
    text: "What is the protective function of the three MENINGES and cerebrospinal fluid surrounding the human brain and spinal cord?",
    options: [
      "Conducting sound waves to the ear",
      "Shock absorption, mechanical cushioning, nutrient supply, and protection against pathogens",
      "Producing red blood cells",
      "Storing glycogen"
    ],
    correctAnswer: 1,
    explanation: "The dura mater, arachnoid, and pia mater plus fluid inside the subarachnoid space cushion the delicate CNS against impact inside the bony cranium and vertebrae.",
    speedTactic: "Meninges + CSF = shock-absorbing cushion around Brain & Spinal cord!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 226,
    text: "Which hormone regulates calcium ion (Ca²⁺) levels in mammalian blood by raising blood Ca²⁺ when it drops too low?",
    options: [
      "Insulin",
      "Parathyroid hormone (parathormone, PTH)",
      "Thyroxine",
      "Oestrogen"
    ],
    correctAnswer: 1,
    explanation: "Four tiny parathyroid glands behind the thyroid secrete PTH to increase bone Ca²⁺ release, kidney Ca²⁺ reabsorption, and gut absorption (antagonized by thyroid calcitonin).",
    speedTactic: "Blood Ca²⁺ too low -> PARATHORMONE raises it; Calcitonin lowers it!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 227,
    text: "Which part of the human cerebrum connects the left and right cerebral hemispheres so they communicate continuously?",
    options: ["Pons Varolii", "Corpus callosum", "Thalamus", "Hypothalamus"],
    correctAnswer: 1,
    explanation: "The corpus callosum is a thick band of myelinated nerve fibres bridging the two cerebral hemispheres.",
    speedTactic: "Bridge between Left & Right brain hemispheres = CORPUS CALLOSUM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 228,
    text: "Why does the dark vascular middle coat of the eye (the CHOROID) contain dense black melanin pigment?",
    options: [
      "To bend light rays more strongly",
      "To nourish the retina via blood vessels and absorb stray light to prevent internal reflection",
      "To secrete aqueous humour",
      "To focus near objects"
    ],
    correctAnswer: 1,
    explanation: "Dark melanin in the choroid eliminates internal light scattering (like black paint inside a camera) so images on the retina remain crisp.",
    speedTactic: "Choroid = Blood supply + Black anti-glare lining!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 229,
    text: "Which type of conditioned behaviour was demonstrated by Ivan Pavlov when dogs salivated at the sound of a bell alone?",
    options: [
      "Simple innate spinal reflex",
      "Conditioned reflex (learned association)",
      "Taxis",
      "Tropism"
    ],
    correctAnswer: 1,
    explanation: "By repeatedly pairing a neutral stimulus (bell) with food (unconditioned stimulus), the dog learned a conditioned reflex to salivate to the bell alone.",
    speedTactic: "Pavlov's dog + bell = CONDITIONED REFLEX (acquired/learned, involves cerebral cortex)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 230,
    text: "Which directional movement of a WHOLE motile organism (such as Euglena swimming toward moderate light or woodlice moving away from light into damp shade) is described as:",
    options: ["Tropism", "Taxis (tactic movement)", "Nastic movement", "Geotropism"],
    correctAnswer: 1,
    explanation: "Taxis is directional locomotion of a whole motile organism/gamete toward (+) or away from (−) a stimulus (e.g., Euglena = positive phototaxis; earthworm = negative phototaxis).",
    speedTactic: "Whole organism/sperm moves directionally = TAXIS; Plant organ grows directionally = TROPISM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 231,
    text: "In the human spinal cord cross-section, how is grey matter (neuron cell bodies) arranged relative to white matter (myelinated axons)?",
    options: [
      "Grey matter is on the outside and white matter inside",
      "An H-shaped (butterfly) core of grey matter lies INSIDE surrounded by outer white matter",
      "Both are mixed randomly",
      "The spinal cord contains only white matter"
    ],
    correctAnswer: 1,
    explanation: "In the brain cerebrum, grey matter forms the outer cortex; in the spinal cord, the arrangement reverses—inner H-shaped grey matter surrounded by outer white tracts.",
    speedTactic: "Brain = Grey OUT, White IN; Spinal cord = White OUT, H-shaped Grey IN!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 232,
    text: "Which plant hormone is sprayed commercially as a selective weedkiller (e.g., 2,4-D) to kill broad-leaved dicot weeds in cereal/maize farms?",
    options: [
      "Synthetic auxin",
      "Abscisic acid",
      "Gibberellin",
      "Cytokinin"
    ],
    correctAnswer: 0,
    explanation: "High concentrations of synthetic auxin (2,4-D) overstimulate abnormal growth in broad-leaved dicot weeds until they exhaust food reserves and die, leaving narrow-leaved monocot cereals unharmed.",
    speedTactic: "Synthetic Auxin (2,4-D) = kills broad-leaf dicot weeds, spares grass/maize crops!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 233,
    text: "Which taste zones/buds are housed in papillae on the tongue, and how do smell and taste receptors classify together?",
    options: [
      "Mechanoreceptors",
      "Chemoreceptors (detecting dissolved chemicals)",
      "Photoreceptors",
      "Thermoreceptors"
    ],
    correctAnswer: 1,
    explanation: "Olfactory cells (nose) and gustatory taste buds (tongue) are chemoreceptors stimulated by molecules dissolved in mucus or saliva.",
    speedTactic: "Taste & Smell = CHEMORECEPTORS (require substances to dissolve first)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 234,
    text: "What happens to a plant shoot tip if it is cut off completely before illuminating from one side?",
    options: [
      "It bends sharply toward light faster",
      "It neither elongates nor bends toward light because the auxin-producing apex is removed",
      "It grows downward into the soil",
      "Leaves immediately turn red"
    ],
    correctAnswer: 1,
    explanation: "Boysen-Jensen and Went showed auxin is produced in the apical meristem tip; removing the tip stops upward growth and phototropic curvature unless replaced with an auxin-soaked agar block.",
    speedTactic: "No tip (or opaque cap on tip) = no phototropic bending; tip on agar block restores bending!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 235,
    text: "Which fluid fills the chamber in front of the eye's lens (maintaining corneal shape and nourishing the avascular cornea/lens) vs behind the lens?",
    options: [
      "Vitreous humour in front; aqueous humour behind",
      "Watery aqueous humour in front; jelly-like vitreous humour behind",
      "Lymph in front; blood behind",
      "Perilymph in both chambers"
    ],
    correctAnswer: 1,
    explanation: "Aqueous humour lies between cornea and lens; the large posterior cavity holds transparent gel-like vitreous humour that presses the retina smoothly against the choroid.",
    speedTactic: "Front = AQUEOUS (watery); Back = VITREOUS (glassy jelly holding eyeball round)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 236,
    text: "Which type of neuron conducts electrical impulses FROM sensory receptors INWARD to the central nervous system?",
    options: [
      "Motor (efferent) neuron",
      "Sensory (afferent) neuron",
      "Relay (interneuron)",
      "Schwann cell"
    ],
    correctAnswer: 1,
    explanation: "Afferent/sensory neurons carry impulses from sense organs toward brain/spinal cord; efferent/motor neurons carry commands outward to muscles/glands.",
    speedTactic: "Afferent = Arrives at CNS (Sensory); Efferent = Exits CNS (Motor)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 237,
    text: "Which plant hormone breaks seed dormancy and causes rapid stem elongation ('bolting') in rosette plants?",
    options: ["Abscisic acid", "Gibberellin", "Ethene", "Tannin"],
    correctAnswer: 1,
    explanation: "Gibberellins (GA₃) activate α-amylase gene expression in germinating cereal grains and elongate internodes in dwarf/rosette stems.",
    speedTactic: "GIBBERELLIN = Germination (activates amylase) + Giant stem elongation!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 238,
    text: "What happens when a person experiences clouding of the eye's normally transparent crystalline lens in old age?",
    options: ["Glaucoma", "Cataract", "Night blindness", "Astigmatism"],
    correctAnswer: 1,
    explanation: "A cataract is opacity of the lens due to denatured lens proteins, treated surgically by replacing the cloudy lens with an artificial intraocular lens.",
    speedTactic: "Cloudy lens = CATARACT; High eye fluid pressure = GLAUCOMA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 239,
    text: "Which hormone maintains a thickened, vascular uterine lining (endometrium) throughout pregnancy and prevents premature uterine contractions?",
    options: ["FSH", "Progesterone", "Adrenaline", "Luteinizing hormone"],
    correctAnswer: 1,
    explanation: "Secreted first by the corpus luteum and later by the placenta, progesterone sustains the secretory endometrium and inhibits FSH/LH and uterine contractions.",
    speedTactic: "PROgesterone = PRO-pregnancy hormone (keeps womb lining thick & calm)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 240,
    text: "What are the three tiny bones (ear ossicles) in the mammalian middle ear listed in order from eardrum to oval window?",
    options: [
      "Stapes -> Incus -> Malleus",
      "Malleus (hammer) -> Incus (anvil) -> Stapes (stirrup)",
      "Incus -> Malleus -> Cochlea",
      "Pinna -> Stapes -> Oval window"
    ],
    correctAnswer: 1,
    explanation: "Remember MIS (Hammer -> Anvil -> Stirrup): Malleus contacts the eardrum, pivots on Incus, and Stapes presses against the oval window to amplify vibrations.",
    speedTactic: "Ear ossicles order: M-I-S (Malleus -> Incus -> Stapes; Hammer -> Anvil -> Stirrup)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
