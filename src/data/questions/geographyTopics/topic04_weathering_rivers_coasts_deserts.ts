import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Weathering, Mass Wasting, Fluvial, Karst, Coastal, Glacial & Aeolian Landforms';
const TAG = LIKELY_REPEATED_TAG;

export const geographyTopic04: Question[] = [
  {
    id: 121,
    text: "What fundamental difference separates 'weathering' from 'erosion'?",
    options: [
      "Erosion breaks rocks chemically without moving them",
      "Weathering requires fast-flowing rivers",
      "Weathering breaks down or decomposes rock IN SITU (in place) without major transport, whereas erosion involves picking up and removing rock debris by moving agents (water, wind, ice, waves)",
      "Weathering only occurs in deserts; erosion only in oceans"
    ],
    correctAnswer: 2,
    explanation: "Denudation includes weathering (in-place disintegration/decomposition), mass wasting (gravity movement), and erosion/transportation.",
    speedTactic: "Weathering = Break down IN SITU (stationary); Erosion = Detach + TRANSPORT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 122,
    text: "Which physical weathering process peels thin curved outer layers off exposed granitic inselbergs (such as Olumo Rock or Zuma Rock) due to repeated daily heating and cooling or pressure release?",
    options: [
      "Solution",
      "Carbonation",
      "Hydrolysis",
      "Exfoliation (onion-skin weathering)"
    ],
    correctAnswer: 3,
    explanation: "Outer rock skins expand by day and contract by night (plus unloading after overlying rock erodes), flaking off in curved shells like onion skins—creating smooth exfoliation domes.",
    speedTactic: "Onion-skin peeling on granite domes = EXFOLIATION (Mechanical/Physical weathering)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 123,
    text: "In cold mountain climates where temperatures oscillate above and below 0°C, what physical weathering mechanism splits angular rocks into scree slopes?",
    options: [
      "Frost action (freeze–thaw / frost shattering)",
      "Oxidation",
      "Carbonation",
      "Hydration"
    ],
    correctAnswer: 0,
    explanation: "Water entering rock cracks freezes and expands by roughly 9%, exerting enormous wedging pressure until sharp angular rock fragments break off.",
    speedTactic: "Water expands ~9% upon freezing in joints -> FROST SHATTERING -> Angular scree/talus!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 124,
    text: "Which chemical weathering reaction is most responsible for turning granite feldspar into soft clay minerals (kaolin) in hot, humid tropical rainforests?",
    options: [
      "Exfoliation",
      "Hydrolysis",
      "Frost wedging",
      "Abrasion"
    ],
    correctAnswer: 1,
    explanation: "Hydrolysis (reaction between mineral ions and H⁺/OH⁻ ions of water) decomposes silicate minerals like feldspar into kaolinite clay, weakening granite deeply in tropical climates.",
    speedTactic: "Feldspar + Water -> Kaolin clay = HYDROLYSIS (dominant in humid tropics)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 125,
    text: "How does 'carbonation' shape limestone (karst) regions?",
    options: [
      "Wind polishes limestone surfaces",
      "Rainwater freezes inside limestone cracks",
      "Iron rusts into red dust",
      "Rainwater absorbs atmospheric CO₂ to form weak carbonic acid (H₂CO₃), dissolving insoluble calcium carbonate into soluble calcium bicarbonate"
    ],
    correctAnswer: 3,
    explanation: "Carbonation dissolves limestone along joints and bedding planes, carving grikes, sinkholes, caverns, and underground rivers.",
    speedTactic: "Limestone + Weak carbonic acid -> Dissolves = CARBONATION (creates Karst features)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 126,
    text: "What gives tropical laterite and red iron-rich soils their reddish-brown rust colour?",
    options: [
      "Oxidation (oxygen combining with iron-bearing minerals in moist air/water)",
      "Carbonation",
      "Attrition",
      "Soil creep"
    ],
    correctAnswer: 0,
    explanation: "Oxidation converts ferrous iron compounds into ferric oxides (rust), staining rocks and tropical soils red or yellow-brown and weakening rock structure.",
    speedTactic: "Oxygen + Iron minerals = OXIDATION (reddish-brown rust colour)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 127,
    text: "Distinguish between 'soil creep' and 'landslides/mudflows' in mass wasting.",
    options: [
      "Soil creep is rapid; landslides take centuries",
      "Soil creep is an imperceptibly slow downslope movement of soil particles (evidenced by tilted fences and curved tree trunks), whereas landslides/mudflows are sudden rapid slope failures",
      "Mudflows occur only in dry deserts",
      "Soil creep occurs without gravity"
    ],
    correctAnswer: 1,
    explanation: "All mass wasting moves regolith downslope under gravity: slow (soil creep, solifluction) vs rapid (earthflows, mudflows, slumps, rockslides).",
    speedTactic: "Tilted poles & bent tree bases = Slow SOIL CREEP; Saturated sudden rush = MUDFLOW/LANDSLIDE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 128,
    text: "Contrast the four processes of river erosion: hydraulic action, corrasion (abrasion), attrition, and solution.",
    options: [
      "Hydraulic action evaporates river water",
      "Attrition dissolves limestone chemically",
      "Hydraulic action = force of moving water loosening bank particles; Corrasion/Abrasion = load grinding the channel bed/banks; Attrition = pebbles colliding and rounding each other; Solution = chemical dissolving",
      "Corrasion is bouncing pebbles downstream"
    ],
    correctAnswer: 2,
    explanation: "Note the precision: ABRASION/CORRASION wears down the RIVER BED/BANKS using rock tools; ATTRITION wears down the ROCK LOAD ITSELF into smaller, rounder pebbles.",
    speedTactic: "Abrasion = Tools grind bed; Attrition = Pebbles knock each other rounder; Hydraulic = Water force!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 129,
    text: "In what four ways does a river transport its eroded sediment load downstream?",
    options: [
      "Traction (rolling heavy boulders), Saltation (bouncing pebbles), Suspension (carrying fine silt/clay afloat), and Solution (dissolved minerals)",
      "Evaporation, condensation, infiltration, and runoff",
      "Folding, faulting, vulcanicity, and uplift",
      "Deflation, abrasion, plucking, and calving"
    ],
    correctAnswer: 0,
    explanation: "Heavy bedload rolls (traction) or hops (saltation), fine particles stay buoyed by turbulence (suspension—giving floodwaters brown colour), and soluble salts travel invisibly (solution).",
    speedTactic: "River Transport: Traction (roll), Saltation (hop/bounce), Suspension (float), Solution (dissolved)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 130,
    text: "Which combination of landforms characterizes the UPPER (youthful) course of a river?",
    options: [
      "Ox-bow lakes, floodplains, and deltas",
      "Deep V-shaped valleys, interlocking spurs, rapids, waterfalls, gorges, and potholes",
      "Braided channels and natural levees",
      "Estuaries and tidal mudflats"
    ],
    correctAnswer: 1,
    explanation: "Steep gradient drives vertical downcutting (corrasion), carving narrow V-valleys, potholes, interlocking spurs, and waterfalls/gorges.",
    speedTactic: "Upper Course = Vertical erosion -> V-valley, Interlocking spurs, Waterfalls, Gorges, Potholes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 131,
    text: "How does a waterfall migrate upstream to carve a steep-sided river gorge?",
    options: [
      "Tectonic earthquakes split the riverbed daily",
      "Soft caprock floats downstream",
      "Plunge-pool swirling undercuts softer underlying rock beneath a resistant hard caprock ledge until the overhang collapses repeatedly upstream",
      "Glaciers push the waterfall backward"
    ],
    correctAnswer: 2,
    explanation: "Classic waterfall formation (e.g., Niagara, Victoria Falls, Gurara Falls): hard caprock overlying soft rock gets undercut at the plunge pool, collapsing and retreating upstream to leave a narrow gorge.",
    speedTactic: "Hard cap over soft rock -> Undercut plunge pool -> Overhang collapses -> Waterfall retreats leaving GORGE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 132,
    text: "In the middle and lower courses of a meandering river, where does erosion occur vs deposition along a bend?",
    options: [
      "Erosion on the inner bank; deposition on the outer bank",
      "Both occur equally on the river bed",
      "No erosion happens in meanders",
      "Erosion (undercutting) occurs on the OUTER concave river cliff where current is fastest; deposition forms a slip-off slope (point bar) on the INNER convex bank where current is slowest"
    ],
    correctAnswer: 3,
    explanation: "Helical flow throws fastest water against the outer bend (carving a steep river cliff) and deposits sand/gravel along the slack inner bend (slip-off slope).",
    speedTactic: "Meander Outer Bend = Fast flow -> EROSION (River cliff); Inner Bend = Slow -> DEPOSITION (Slip-off slope)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 133,
    text: "How is an 'ox-bow lake' created on a mature floodplain?",
    options: [
      "A waterfall plunges into soft clay",
      "Lateral erosion narrows the neck of an exaggerated meander until floodwaters cut straight through; sediment seals off the abandoned bend into a crescent-shaped lake",
      "Tidal bores drown a river estuary",
      "Wind hollows out a desert basin"
    ],
    correctAnswer: 1,
    explanation: "Stages: Meander grows -> Neck narrows -> Flood breakthrough (cut-off) -> Silt seals ends -> Crescent ox-bow lake (eventually silting into a meander scar).",
    speedTactic: "Meander neck cut-off during flood + silt sealing = OX-BOW LAKE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 134,
    text: "What are 'natural levees' and how do they form along a lower-course floodplain?",
    options: [
      "Coral reefs at river mouths",
      "Concrete dams built by farmers",
      "Raised riverbanks built naturally when overflowing floodwaters lose velocity immediately outside the channel and drop their coarsest silt/sand right along the banks",
      "Sunken fault trenches"
    ],
    correctAnswer: 2,
    explanation: "Each flood deposits coarse material near the channel edge (building raised levees) and finer mud farther across the floodplain.",
    speedTactic: "Overflowing flood loses speed at bank edge -> Drops coarse silt -> NATURAL LEVEES!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 135,
    text: "Which set of conditions is ESSENTIAL for a large delta (such as the Niger Delta or Nile Delta) to grow at a river mouth?",
    options: [
      "High tidal range, deep offshore trench, and small sediment load",
      "Fast vertical waterfall at the coast",
      "Absence of distributaries",
      "Heavy river sediment load, shallow coastal shelf, gentle/weak tides and currents that do not sweep silt away faster than deposition, and shelter from strong waves"
    ],
    correctAnswer: 3,
    explanation: "When a heavily silt-laden river enters calm, shallow sea water, flocculation and slowing currents deposit fan-shaped sediments crisscrossed by distributaries (Arcuate = Niger/Nile; Bird's-foot = Mississippi).",
    speedTactic: "Delta Conditions = High silt load + Shallow sea + Weak tides/currents! (Niger/Nile = Arcuate delta)",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 136,
    text: "How does 'river rejuvenation' (triggered by uplift of the land or sea-level fall) modify an old mature valley?",
    options: [
      "Renewed vertical downcutting creates 'incised meanders', river terraces, and a sharp break of slope called a knickpoint",
      "It stops all river flow",
      "It converts deltas into glaciers",
      "It turns the valley into a sand dune"
    ],
    correctAnswer: 0,
    explanation: "When base level drops, a meandering river gains fresh potential energy and cuts vertically into its own floodplain—forming paired terraces, entrenched/ingrown meanders, and knickpoint waterfalls.",
    speedTactic: "Rejuvenation (base-level drop) -> KNICKPOINT + River Terraces + Incised Meanders!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 137,
    text: "In a limestone karst cavern, how do you tell a STALACTITE from a STALAGMITE?",
    options: [
      "Stalagmites form only outside caves",
      "Stalactites grow upward from the floor; stalagmites hang from the ceiling",
      "Stalactites hang downward from the cavern ceiling (holding 'tight' to the roof), while stalagmites grow upward from the cavern floor (often meeting to form a pillar/column)",
      "Stalactites are made of granite"
    ],
    correctAnswer: 2,
    explanation: "Dripping calcium bicarbonate loses CO₂ and precipitates calcite downward from roof cracks (stalactite) and upward where drops splash on the cave floor (stalagmite).",
    speedTactic: "StalaCtite = Ceiling (holds Tight); StalaGmite = Ground (grows up) -> Meet = Pillar!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 138,
    text: "On the surface of a bare limestone pavement in a karst region, what are the flat limestone blocks separated by deep dissolved fissures called?",
    options: [
      "Yardangs and zeugens",
      "Horsts and grabens",
      "Eskers and drumlins",
      "Clints (flat blocks) and Grikes (deep solution fissures)"
    ],
    correctAnswer: 3,
    explanation: "Carbonic acid widens rectangular joints into deep trenches (grikes), leaving tabular blocks (clints) standing between them.",
    speedTactic: "Limestone pavement: CLINTS = Blocks; GRIKES = Dissolved fissures!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 139,
    text: "Why is surface drainage notably scarce in well-developed limestone karst regions (such as the Yorkshire Dales or Guangxi)?",
    options: [
      "Highly jointed, permeable limestone lets rainwater sink quickly through swallow holes (dolines) into underground cave channels before re-emerging as springs",
      "High winds evaporate every drop instantly",
      "Limestone blocks water penetration completely",
      "Karst regions receive zero rainfall"
    ],
    correctAnswer: 0,
    explanation: "Joint permeability plus carbonation channels rivers underground, leaving dry surface valleys above cavernous subterranean streams.",
    speedTactic: "Karst surface lacks rivers -> Water disappears down SWALLOW HOLES into underground caverns!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 140,
    text: "Along an exposed rocky headland, what is the classic sequence of marine erosional landforms carved by waves from crack to isolated pillar?",
    options: [
      "Spit -> Tombolo -> Lagoon -> Beach",
      "Crack/Notch -> Sea Cave -> Sea Arch -> Sea Stack -> Sea Stump",
      "Delta -> Levee -> Floodplain -> Gorge",
      "Barchan -> Deflation hollow -> Mesa"
    ],
    correctAnswer: 1,
    explanation: "Wave refraction concentrates energy on headlands: cracks widen into caves -> break through headland into an arch -> arch roof collapses leaving a stack -> eroded stack shrinks to a stump.",
    speedTactic: "Headland Erosion Sequence: Crack -> Cave -> Arch -> Stack -> Stump!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 141,
    text: "What coastal depositional landform develops when 'longshore drift' carries sand/shingle past a sharp bend in the coastline or across an estuary mouth, ending in a curved hook?",
    options: [
      "Wave-cut platform",
      "Sea cliff",
      "Blowhole",
      "Spit (and if it grows completely across a bay to join the opposite headland, a bay bar)"
    ],
    correctAnswer: 3,
    explanation: "Oblique swash moves sediment diagonally up the beach and perpendicular backwash pulls it down, zig-zagging material along the shore (longshore drift) to build spits, bars, and tombolos.",
    speedTactic: "Longshore drift across bay: Attached at one end = SPIT; Joins island to mainland = TOMBOLO; Seals bay = BAR!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 142,
    text: "What distinguishes a 'tombolo' from a coastal 'lagoon'?",
    options: [
      "A tombolo is a sand/shingle bar connecting an offshore island to the mainland, whereas a lagoon is a shallow body of coastal water enclosed behind a barrier bar or coral reef (e.g., Lagos Lagoon)",
      "A tombolo is a volcanic crater lake",
      "A lagoon is a rocky sea arch",
      "Both are glacial features"
    ],
    correctAnswer: 0,
    explanation: "Nigeria's coastline around Lagos is classic for sandbars enclosing brackish lagoons (Lagos Lagoon, Lekki Lagoon).",
    speedTactic: "Tombolo = Sand bridge linking island to shore; Lagoon = Enclosed coastal water behind barrier/bar!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 143,
    text: "How do 'constructive waves' differ from 'destructive waves' on a coastline?",
    options: [
      "Destructive waves have stronger swash than backwash",
      "Constructive waves have long wavelengths, low height, and strong swash > weak backwash (building beaches), whereas destructive waves are steep, high-frequency plunges with strong backwash > swash (eroding beaches)",
      "Constructive waves carve sea cliffs",
      "Destructive waves build wide sandbars"
    ],
    correctAnswer: 1,
    explanation: "Swash pushes sand up the beach; backwash drags it back down. When swash dominates (constructive), beaches grow; when backwash dominates (destructive storm waves), beaches erode.",
    speedTactic: "Constructive = Swash > Backwash (builds beach); Destructive = Backwash > Swash (erodes beach)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 144,
    text: "Distinguish a 'ria' coast from a 'fiord (fjord)' coast—both formed by post-glacial sea-level rise submerging coastal valleys.",
    options: [
      "A ria is a drowned U-shaped glacial valley; a fiord is a drowned river valley",
      "Both are formed purely by coral reefs",
      "A ria is a drowned V-shaped unglaciated river valley (shallow mouth deepening seaward), whereas a fiord is a drowned U-shaped steep-walled glacial trough (with a shallow rock threshold/sill at its mouth)",
      "Rias occur only in Antarctica"
    ],
    correctAnswer: 2,
    explanation: "Rias (e.g., Sierra Leone River estuary / SW England) are branching drowned river valleys; Fiords (Norway, Chile, New Zealand) are steep-sided drowned glacial troughs.",
    speedTactic: "Ria = Drowned V-river valley; Fiord = Drowned U-glacial trough!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 145,
    text: "In an arid desert, how do 'barchan' sand dunes differ in shape and wind condition from 'seif (longitudinal)' dunes?",
    options: [
      "Barchans are crescent-shaped dunes whose horns point DOWNWIND under a steady unidirectional wind and limited sand, whereas seifs are long narrow sword-like ridges aligned parallel to prevailing bi-directional winds",
      "Barchans form under water",
      "Seifs never migrate",
      "Barchans are straight ridges; seifs are crescentic"
    ],
    correctAnswer: 0,
    explanation: "Remember: a barchan's steep concave slip-face and two pointed horns face DOWNWIND; seif ('sword') dunes run hundreds of kilometres parallel to wind direction.",
    speedTactic: "Barchan = Crescent, horns point DOWNWIND; Seif = Long parallel sword-ridge!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 146,
    text: "Contrast 'zeugen' and 'yardang' landforms sculpted by wind abrasion in hot deserts.",
    options: [
      "Zeugen form from vertical rock layers; yardangs from horizontal layers",
      "Zeugen are tabular ridge-and-furrow masses capped by a HORIZONTAL resistant layer over softer rock, whereas yardangs are streamlined keel-like ridges carved where hard and soft strata stand VERTICALLY parallel to prevailing wind",
      "Both are depositional sand dunes",
      "Yardangs are underground caves"
    ],
    correctAnswer: 1,
    explanation: "Both arise from sandblasting concentrated within ~1–2 m above ground (saltation zone): Horizontal cap = Zeugen; Vertical alternating bands = Yardang.",
    speedTactic: "Zeugen = HORIZONTAL hard-over-soft; Yardang = VERTICAL alternating bands!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 147,
    text: "How does a 'rock pedestal (mushroom rock)' form in a desert?",
    options: [
      "Acid rain dissolves only the top of boulders",
      "Glaciers polish the upper cap",
      "Wind-blown sand grains travel mainly within the lowest 1–2 metres above the desert floor, abrading the base of an outcrop much faster than its upper portion",
      "Tree roots lift the boulder"
    ],
    correctAnswer: 2,
    explanation: "Because heavy sand grains cannot bounce high in air, sandblasting undercuts the bottom neck dramatically, leaving a broad top balanced on a narrow stalk.",
    speedTactic: "Sandblasting strongest near ground (<2 m) -> Undercut base = MUSHROOM / ROCK PEDESTAL!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 148,
    text: "What wind process scoops out large circular depressions in loose desert soil down to the water table, creating desert oases (such as Egypt's Qattara Depression)?",
    options: [
      "Solifluction",
      "Subduction",
      "Attrition",
      "Deflation (forming a deflation hollow)"
    ],
    correctAnswer: 3,
    explanation: "Deflation lifts and blows away dry fine clay and dust particles, lowering ground surface until damp capillary water stops further blowing—creating an oasis!",
    speedTactic: "Wind blowing away fine dust down to water table = DEFLATION HOLLOW (Oasis)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 149,
    text: "Which desert landform consists of a dry steep-walled canyon carved only during rare, violent desert flash floods?",
    options: [
      "Arête",
      "Wadi (arroyo)",
      "Drumlin",
      "Cirque"
    ],
    correctAnswer: 1,
    explanation: "Even in arid regions, occasional torrential downpours on bare impermeable soil generate powerful flash floods that carve steep-sided dry valleys (wadis) and deposit alluvial fans/bajadas at mountain fronts.",
    speedTactic: "Dry desert flash-flood canyon = WADI; Flood fan at foot of desert mountains = ALLUVIAL FAN / BAJADA!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 150,
    text: "Distinguish between a 'mesa', a 'butte', and an 'inselberg' in arid/semi-arid landscapes.",
    options: [
      "A mesa is narrower than a butte",
      "Inselbergs exist only in Antarctica",
      "A mesa is a broad flat-topped tableland protected by resistant caprock; prolonged erosion shrinks a mesa into a narrow isolated column called a butte; an inselberg is a steep-sided residual dome/hill (often granite) rising abruptly above an eroded plain (pediplain)",
      "All three are formed by ice"
    ],
    correctAnswer: 2,
    explanation: "In northern Nigeria (Kano/Kaduna/Jos) and southwest Nigeria (Idanre/Abeokuta), prominent granite domes like Zuma Rock and Olumo Rock are classic inselbergs ('island mountains').",
    speedTactic: "Wide tableland = MESA -> Eroded narrow cap = BUTTE; Granite island hill on plain = INSELBERG!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 151,
    text: "Which classic sequence of upland glacial erosional features develops when alpine glaciers carve high mountain peaks?",
    options: [
      "Barchan, seif, and yardang",
      "Clint, grike, and doline",
      "Meander, levee, and delta",
      "Cirque (corrie) -> Arête (knife-edge ridge between two cirques) -> Pyramidal peak (horn, e.g., Matterhorn) -> U-shaped glacial trough with hanging valleys"
    ],
    correctAnswer: 3,
    explanation: "Remember glacial triplets: bowl-shaped armchair hollow (cirque/corrie, holding a tarn lake after ice melts); sharp ridge between two cirques (arête); three+ cirques cutting back-to-back (pyramidal peak/horn).",
    speedTactic: "Armchair bowl = CIRQUE (Corrie); Knife ridge = ARÊTE; 3+ cirques = PYRAMIDAL PEAK (Horn)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 152,
    text: "How are 'hanging valleys' formed in glaciated mountains, and what economic utility do they often provide?",
    options: [
      "Smaller tributary glaciers erode less deeply than the massive main valley glacier, leaving tributary valleys perched high on the U-valley wall after ice melts—creating spectacular waterfalls ideal for hydro-electric power (HEP)",
      "Wind blowing ice uphill",
      "Tectonic collapse — used for coal mining",
      "Sand dunes blocking streams"
    ],
    correctAnswer: 0,
    explanation: "Switzerland, Norway, and British Columbia harness hanging-valley waterfalls extensively for clean HEP generation.",
    speedTactic: "Shallow tributary glacier perched high above deep main U-trough = HANGING VALLEY -> Waterfalls -> HEP!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 153,
    text: "What glacial depositional landform consists of smooth, elongated oval hills of boulder clay arranged in 'basket-of-eggs' topography pointing parallel to ice movement?",
    options: [
      "Eskers",
      "Kames",
      "Drumlins",
      "Roches moutonnées"
    ],
    correctAnswer: 2,
    explanation: "Drumlins have a blunt steep upstream stoss end and tapered gentle downstream tail showing former ice-flow direction; Eskers are winding gravel ridges deposited by sub-glacial meltwater streams.",
    speedTactic: "Egg-shaped boulder-clay hills = DRUMLINS; Winding meltwater gravel ridge = ESKER!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 154,
    text: "Which two main processes allow a moving glacier to erode solid bedrock?",
    options: [
      "Attrition and saltation",
      "Exfoliation and oxidation",
      "Carbonation and deflation",
      "Plucking (meltwater refreezing around bedrock blocks and tearing them loose) and Abrasion (embedded rock fragments scouring and polishing bedrock with striations)"
    ],
    correctAnswer: 3,
    explanation: "Notice on a roche moutonnée: the upstream side is smoothed by abrasion while the downstream lee side is roughened and steepened by plucking!",
    speedTactic: "Glacial Erosion = PLUCKING (tearing blocks) + ABRASION (scouring grooves/striations)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 155,
    text: "In an old-age coastal plain, what is a 'playa' (or sebkha) in an arid basin of inland drainage?",
    options: [
      "A temporary shallow salty lake floor formed in the lowest central depression of a desert basin after rare rainstorms, leaving salt crusts upon evaporation",
      "A glacial tarn",
      "A deep ocean canyon",
      "A coral atoll"
    ],
    correctAnswer: 0,
    explanation: "Inland desert streams drain centripetally toward central basins, creating temporary playas (e.g., Lake Eyre, Chott el Djerid) valuable for salt/evaporite harvesting.",
    speedTactic: "Temporary salty desert basin lake = PLAYA / Sebkha!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 156,
    text: "Why do 'erratics' (large boulders resting on totally different bedrock miles from their source) provide compelling proof of past Ice Ages?",
    options: [
      "Rivers carry ten-ton boulders uphill",
      "Only massive moving ice sheets could transport huge rocks across valleys and mountain divides and drop them gently intact when ice melted",
      "Wind rolls gigantic boulders",
      "Earthquakes teleport stones"
    ],
    correctAnswer: 1,
    explanation: "For example, Scandinavian granite erratics found across northern Germany and eastern England trace Pleistocene continental ice-sheet paths.",
    speedTactic: "Foreign boulder resting on different bedrock = Glacial ERRATIC!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 157,
    text: "What conditions are required for healthy REEF-BUILDING CORAL POLYPS to thrive along tropical coasts?",
    options: [
      "Deep abyssal plains below 2,000 m",
      "Cold upwelling currents like the Benguela Current",
      "Freezing freshwater near river mouths",
      "Warm (20–30°C), clear, sunlit shallow (<60 m), normal-salinity, oxygenated marine waters free of muddy river silt"
    ],
    correctAnswer: 3,
    explanation: "Silt suffocates polyps and blocks sunlight needed by symbiotic algae, which is why coral reefs are absent right at muddy river mouths (like the Niger Delta) and cold west coasts.",
    speedTactic: "Coral Needs = Warm (20-30°C) + Clear + Shallow (<60 m) + Salty (NO muddy river mouths or cold currents)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 158,
    text: "According to Charles Darwin's subsidence theory, in what chronological order do the three main types of coral reef evolve around a sinking volcanic island?",
    options: [
      "Fringing reef -> Barrier reef -> Atoll",
      "Atoll -> Fringing reef -> Spit",
      "Atoll -> Barrier reef -> Fringing reef",
      "Barrier reef -> Fringing reef -> Lagoon"
    ],
    correctAnswer: 0,
    explanation: "Coral grows closely around a new volcano (fringing reef); as the island slowly sinks, coral grows upward separated by a lagoon (barrier reef); once the peak vanishes below sea level, a ring-shaped atoll remains.",
    speedTactic: "Darwin Coral Sequence: Fringing -> Barrier -> Atoll (island sinks while coral grows up)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 159,
    text: "What is 'river capture' (stream piracy), and what landform marks the exact point where the captured stream bends sharply into the pirate stream?",
    options: [
      "Meander neck — marked by an ox-bow lake",
      "When a stronger, faster-eroding river cuts backward by headward erosion to divert a neighbouring stream's headwaters—leaving an 'elbow of capture', a 'wind gap', and a shrunken 'misfit stream'",
      "Glacial plucking — marked by an arête",
      "Coastal erosion — marked by a blowhole"
    ],
    correctAnswer: 1,
    explanation: "Look for the classic trio of evidence: sharp Elbow of Capture, dry Wind Gap in the old valley, and a tiny Misfit Stream too small for its wide valley.",
    speedTactic: "River Capture Trio = Elbow of Capture + Dry Wind Gap + Misfit Stream!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 160,
    text: "What distinguishes 'braided' river channels from single-thread 'meandering' channels?",
    options: [
      "Meandering rivers never flood",
      "Braided channels occur only underground",
      "Braided rivers split into multiple interwoven channels around shifting sand/gravel bars due to abundant coarse sediment load and widely fluctuating seasonal discharge (e.g., snowmelt or semi-arid rivers)",
      "Braided streams carry negligible sediment"
    ],
    correctAnswer: 2,
    explanation: "When discharge drops rapidly or coarse debris exceeds stream competence, mid-channel bars force the river to braid around them.",
    speedTactic: "High coarse load + Seasonal discharge swings -> Sandbars split river = BRAIDED channel!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
