import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Soils, Ocean Currents, Hydrological Cycle, Environmental Hazards & Resource Conservation';
const TAG = LIKELY_REPEATED_TAG;

export const geographyTopic06: Question[] = [
  {
    id: 201,
    text: "Which five primary soil-forming factors (CLORPT) govern soil development worldwide?",
    options: [
      "Latitude, Longitude, Winds, Tides, Volcanoes",
      "Sand, Silt, Clay, Water, Air",
      "Climate (most active), Living organisms (biota/humus), Relief/Topography, Parent rock material, and Time",
      "Mining, Irrigation, Terracing, Ploughing, Fallowing"
    ],
    correctAnswer: 2,
    explanation: "Climate (rainfall & temperature) drives weathering and leaching fastest; Parent rock determines initial mineral texture; Biota adds humus; Relief controls drainage/depth; Time allows mature horizons to develop.",
    speedTactic: "Soil 5 Factors = Climate, Organisms, Relief, Parent Material, Time (CLORPT)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 202,
    text: "In a mature soil profile, which horizon is the dark, humus-rich TOPSOIL (zone of eluviation/leaching) where most crop roots feed?",
    options: [
      "Horizon B (subsoil zone of accumulation)",
      "Horizon R (unweathered solid parent rock)",
      "Horizon C (weathered bedrock)",
      "Horizon A (below thin surface litter O-horizon)"
    ],
    correctAnswer: 3,
    explanation: "Top-down profile: O (organic litter) -> A (dark fertile topsoil where rainwater leaches soluble minerals downward) -> B (subsoil illuviation zone accumulating washed-down clay/iron) -> C (regolith) -> R (bedrock).",
    speedTactic: "Soil Horizons: O=Litter, A=Topsoil (eluviation), B=Subsoil (illuviation), C=Weathered rock, R=Bedrock!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 203,
    text: "Why are soils in humid tropical rainforests often surprisingly infertile for continuous arable farming once natural forest cover is cleared?",
    options: [
      "Intense heavy rainfall rapidly LEACHES soluble nutrients downward below root reach, leaving acidic iron/aluminium-rich lateritic soils once the rapid litter-recycling canopy is removed",
      "Tropical soils freeze in dry season",
      "Rainforest trees poison the soil",
      "Earthworms consume all nitrogen"
    ],
    correctAnswer: 0,
    explanation: "In an intact rainforest, nutrients live mainly in the living biomass and rapidly decomposing leaf litter—not deep mineral soil; clearing trees exposes soil to severe leaching and lateritic crusting.",
    speedTactic: "Cleared Rainforest drops fertility quickly -> Intense LEACHING + Loss of organic litter cycle!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 204,
    text: "Which soil type is known as 'Chernozem (Black Earth)', famous as the world's richest natural wheat-growing soil across Ukraine, Russia, and North American Prairies?",
    options: [
      "Acidic grey Podzol of coniferous taiga",
      "Deep black, humus-rich, lime-accumulating soil of sub-humid temperate grasslands",
      "Hard red Laterite of humid tropics",
      "Saline desert Sierozem"
    ],
    correctAnswer: 1,
    explanation: "Moderate rainfall prevents excessive leaching while dense grass roots decay annually into rich dark humus, creating ultra-fertile Chernozems.",
    speedTactic: "Chernozem (Black Earth) = Temperate Grasslands (Prairies/Steppes) -> World's richest wheat soil!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 205,
    text: "Which soil texture—formed by a balanced mixture of sand (~40%), silt (~40%), and clay (~20%) plus humus—is considered IDEAL for most agricultural crops?",
    options: [
      "Stiff waterlogged clay",
      "Lateritic hardpan",
      "Pure coarse sand",
      "Loam soil"
    ],
    correctAnswer: 3,
    explanation: "Loam combines sandy drainage/aeration with clay/humus moisture and nutrient retention, avoiding both sandy droughtiness and clay waterlogging.",
    speedTactic: "Best farm soil = LOAM (balanced sand + silt + clay + humus)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 206,
    text: "Contrast the agricultural methods of CONTOUR PLOUGHING, TERRACING, and STRIP CROPPING in preventing soil erosion on sloping farmland.",
    options: [
      "Contour ploughing cuts furrows across the slope to check runoff; Terracing carves flat stair-steps into steep hillsides; Strip cropping alternates cover crops (clover/grass) with row crops (maize) to trap washed soil",
      "All three apply only to flat coastal deltas",
      "Ploughing straight up and down slope speeds drainage safely",
      "Burning crop residues after harvest adds maximum humus"
    ],
    correctAnswer: 0,
    explanation: "Never plough vertically up-and-down a hillside—that creates instant water channels accelerating gully erosion!",
    speedTactic: "Anti-erosion farming: Contour plough (across slope) + Terraces (steep hills) + Strip/Cover crops!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 207,
    text: "Which region of Nigeria suffers most severely from catastrophic 'gully erosion' (such as Agulu–Nanka gullies), and what drives it?",
    options: [
      "Chad Basin clay plains",
      "South-Eastern Nigeria (Anambra, Imo, Abia, Enugu) due to friable unconsolidated sandy soils, heavy tropical downpours, undulating relief, deforestation, and poorly routed road drainage",
      "Sokoto River floodplain",
      "Lagos coastal lagoons"
    ],
    correctAnswer: 1,
    explanation: "Loose sandy Nanka/Benin coastal plain formations collapse rapidly once protective rainforest vegetation is cleared and concentrated stormwater plunges down slopes.",
    speedTactic: "Worst Gully Erosion in Nigeria = South-East (Agulu-Nanka) -> Loose sandy soils + heavy rain + deforestation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 208,
    text: "In the global Hydrological (Water) Cycle, what does 'evapotranspiration' mean, and what happens to rainwater once 'infiltration' capacity is exceeded?",
    options: [
      "Infiltration turns groundwater into ocean salt",
      "Runoff evaporates underground",
      "Evapotranspiration combines direct evaporation from water/soil with biological water loss through plant stomata (transpiration); excess rainfall becomes overland surface runoff into streams",
      "Evapotranspiration freezes lakes; excess forms glaciers"
    ],
    correctAnswer: 2,
    explanation: "Water circulates endlessly via Solar Evaporation/Transpiration -> Condensation (clouds) -> Precipitation -> Interception/Infiltration/Percolation (groundwater) & Surface Runoff back to seas.",
    speedTactic: "Rain > Infiltration capacity -> Surface RUNOFF (increases floods on paved urban ground)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 209,
    text: "Distinguish between a 'permeable aquifer', an 'impermeable aquiclude', and the 'water table'.",
    options: [
      "An aquifer is permeable water-bearing rock (e.g., sandstone, chalk) storing extractable groundwater; an aquiclude is impermeable rock (clay, unjointed granite) trapping water above/below; the water table is the upper surface of the zone of saturation",
      "Aquifers exist only under oceans",
      "An aquifer blocks water; an aquiclude stores oil",
      "The water table stays at fixed depth during droughts"
    ],
    correctAnswer: 0,
    explanation: "When a gentle hillslope intersects the water table above an impermeable clay stratum, groundwater emerges naturally as a 'spring'.",
    speedTactic: "Aquifer = Permeable water rock; Aquiclude = Impermeable barrier; Water Table = Top of saturation zone!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 210,
    text: "What geological structure is required to form an 'artesian basin' where water gushes upward under natural pressure without pumping when a well is drilled?",
    options: [
      "Horizontal basalt above dry sand",
      "A synclinal permeable aquifer sandwiched between two impermeable layers, with exposed recharge outcrops in higher surrounding hills so hydrostatic pressure forces water up when tapped",
      "Vertical volcanic dykes",
      "Coastal coral reefs"
    ],
    correctAnswer: 1,
    explanation: "Notable examples include the Great Artesian Basin (Australia), London Basin, and Chad Basin—crucial for dryland pastoralism and towns.",
    speedTactic: "Artesian Basin = Synclinal aquifer trapped between 2 impermeable beds + elevated intake rim!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 211,
    text: "In the North Atlantic Ocean, what creates the mild ice-free winter harbours of Norway and Western Europe (like Bergen and Murmansk) compared with frozen Canadian ports at the SAME latitude?",
    options: [
      "European volcanoes melting seawater",
      "Norway lies on the Equator",
      "The warm North Atlantic Drift (extension of the Gulf Stream) carrying warm tropical water northeastward toward Western Europe, whereas eastern Canada is chilled by the cold Labrador Current",
      "Cold Labrador Current warming Europe"
    ],
    correctAnswer: 2,
    explanation: "Warm ocean currents (Gulf Stream/North Atlantic Drift, Kuroshio, Brazil, Mozambique/Agulhas) raise coastal temperatures and promote rainfall; cold currents chill coasts and cause deserts/fog.",
    speedTactic: "Warm North Atlantic Drift = Ice-free Norway; Cold Labrador Current = Frozen Labrador!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 212,
    text: "Which pair correctly identifies the two major ocean currents flowing along the WEST and EAST coasts of Southern Africa respectively?",
    options: [
      "Both coasts have cold currents",
      "West coast: Warm Mozambique; East coast: Cold Benguela",
      "West coast: Cold Peru; East coast: Warm Kuroshio",
      "West coast: Cold Benguela Current (breeding Namib Desert & fog); East coast: Warm Mozambique/Agulhas Current (bringing humid rain to KwaZulu-Natal)"
    ],
    correctAnswer: 3,
    explanation: "In Africa: West coasts carry cold currents (Canary in NW, Benguela in SW); East coasts carry warm currents (Mozambique/Agulhas in SE).",
    speedTactic: "Africa Currents: West = COLD (Canary NW, Benguela SW); East = WARM (Mozambique/Agulhas)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 213,
    text: "Why are the Grand Banks off Newfoundland and the waters off Japan/Peru among the richest commercial fishing grounds in the world?",
    options: [
      "Hot volcanic vents cook fish daily",
      "Where warm and cold currents meet (e.g., Gulf Stream + Labrador Current) or where cold nutrient-rich deep water upwells (Peru), abundant plankton thrives—attracting massive fish shoals",
      "Freshwater lakes empty directly into coral reefs",
      "Zero winds disturb the sea surface"
    ],
    correctAnswer: 1,
    explanation: "Plankton forms the base of the marine food web, booming wherever cold nutrient upwelling or warm–cold current mixing oxygenates sunlit shallow continental shelves.",
    speedTactic: "Rich Fishing Grounds = Warm + Cold currents meet (Grand Banks/Japan) OR Cold Upwelling (Peru) + Shallow shelf!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 214,
    text: "What drives the circulation direction of major surface ocean gyres in the Northern vs Southern Hemispheres?",
    options: [
      "River discharge alone drives Atlantic gyres",
      "Submarine earthquakes spin water",
      "Prevailing planetary winds push surface water while Coriolis deflection bends currents clockwise in the Northern Hemisphere and counter-clockwise in the Southern Hemisphere",
      "Magnetic poles pull water north-south"
    ],
    correctAnswer: 2,
    explanation: "Subtropical gyres rotate clockwise in the Northern Hemisphere (e.g., North Atlantic Gyre) and counter-clockwise in the Southern Hemisphere (South Atlantic, South Pacific).",
    speedTactic: "Ocean Gyres: Northern = CLOCKWISE; Southern = COUNTER-CLOCKWISE (Winds + Coriolis)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 215,
    text: "Which human and climatic factors combine to accelerate DESERTIFICATION across Nigeria's Sahelian northern frontier states (Borno, Yobe, Jigawa, Katsina, Sokoto)?",
    options: [
      "Volcanic ash fall",
      "Excessive annual flooding and mangrove expansion",
      "Terracing and shelterbelt tree planting",
      "Prolonged recurring droughts combined with overgrazing, indiscriminate tree felling for firewood/charcoal, bush burning, and over-cultivation of fragile semi-arid soils"
    ],
    correctAnswer: 3,
    explanation: "Stripping sparse woody vegetation exposes sandy Sahel soils to Harmattan wind erosion and encroaching Sahara dunes; Nigeria's Great Green Wall shelterbelt combats this advance.",
    speedTactic: "Desertification Causes = Drought + Overgrazing + Fuelwood Deforestation + Bush burning!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 216,
    text: "Which intervention BEST halts advancing sand dunes and wind erosion in semi-arid Northern Nigeria?",
    options: [
      "Establishing multi-row drought-resistant tree shelterbelts/windbreaks (e.g., neem, acacia, Great Green Wall), controlled rotational grazing, and clean cooking fuels replacing firewood",
      "Deepening open drainage ditches",
      "Clear-cutting grasses before Harmattan",
      "Flooding farmland with seawater"
    ],
    correctAnswer: 0,
    explanation: "Shelterbelts break Harmattan wind speed near ground level, anchor sand dunes, add organic litter, and improve local soil microclimate.",
    speedTactic: "Stop Desertification = Tree Shelterbelts (Great Green Wall) + Rotational grazing + Alternative cooking energy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 217,
    text: "What are the primary environmental consequences of oil spills and gas flaring in Nigeria's Niger Delta?",
    options: [
      "Lower coastal sea temperatures",
      "Formation of fertile black earth",
      "Contamination of mangrove swamps, creeks, and farmlands destroying fisheries and potable water, alongside acid rain, thermal/light pollution, greenhouse emissions, and respiratory ailments",
      "Increased freshwater fish catches and pure air"
    ],
    correctAnswer: 2,
    explanation: "Crude spills suffocate mangrove breathing roots and ruin artisanal fishing livelihoods, while unburned flaring hydrocarbons waste energy and harm local ecosystems.",
    speedTactic: "Niger Delta Oil Hazards = Ruined mangroves/fisheries/drinking water + Acid rain & respiratory risks from gas flaring!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 218,
    text: "Distinguish between RENEWABLE and NON-RENEWABLE natural resources using a correct pair of examples.",
    options: [
      "Both replenish within one week",
      "Renewable = Crude oil & coal; Non-renewable = Solar & forests",
      "Renewable = Gold & limestone; Non-renewable = Rainfall",
      "Renewable = Solar energy, wind, hydro-power, sustainably managed forests & fish stocks; Non-renewable = Petroleum, coal, natural gas, tin & iron ore"
    ],
    correctAnswer: 3,
    explanation: "Note that potentially renewable biological resources (forests, fish, groundwater) become depleted if harvested faster than their natural regeneration rate!",
    speedTactic: "Renewable = Solar/Wind/HEP/Managed forests; Non-renewable = Fossil fuels & Mineral ores (finite)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 219,
    text: "How does 'afforestation' differ from 'reforestation' in forest conservation?",
    options: [
      "Afforestation plants trees on land that had NO recent tree cover (e.g., barren grassland/semi-arid belt), whereas reforestation replants trees on recently cleared or burned forest land",
      "Afforestation clears old trees; reforestation burns savannah",
      "Both mean logging mature timber",
      "Reforestation uses only synthetic grass"
    ],
    correctAnswer: 0,
    explanation: "Alongside selective logging (harvesting only mature trees), forest reserves, and agroforestry, both restore vital carbon sinks and watersheds.",
    speedTactic: "Afforestation = New forest on non-forest land; Reforestation = Replanting cleared/degraded forest!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 220,
    text: "Why do urban floods in cities like Lagos, Port Harcourt, and Ibadan frequently become severer even without record-breaking rainfall?",
    options: [
      "Urban asphalt increases underground infiltration",
      "Impervious concrete/pavements reduce soil infiltration (increasing rapid runoff), wetlands/floodplains are built over, and drainage channels are choked with dumped solid plastic waste",
      "Tall buildings attract extra thunderclouds",
      "Oceans drain inland daily"
    ],
    correctAnswer: 1,
    explanation: "Paving permeable soil eliminates natural sponge absorption while blocked culverts force storm runoff over roads and homes.",
    speedTactic: "Urban Flood Trio = Impervious concrete + Floodplain encroachment + Blocked plastic-choked drains!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 221,
    text: "What is 'eutrophication' in lakes and reservoirs (such as downstream urban ponds)?",
    options: [
      "Evaporation leaving pure salt",
      "Rapid freezing of shallow water",
      "Natural filtering of silt by reeds",
      "Excess nitrate/phosphate runoff from fertilizers and sewage triggers explosive algal blooms; when algae die and decompose, bacteria consume dissolved oxygen—suffocating fish ('dead zones')"
    ],
    correctAnswer: 3,
    explanation: "Nutrient enrichment paradoxically kills aquatic life by stripping dissolved oxygen (hypoxia) during microbial decay.",
    speedTactic: "Eutrophication = Fertilizer/sewage runoff -> Algal bloom -> Decay strips O₂ -> Fish die!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 222,
    text: "Why is 'continental shelf' oceanography economically vital to coastal nations?",
    options: [
      "Its shallow sunlit waters (<200 m) support abundant plankton and commercial fish stocks, host offshore petroleum/natural gas reserves, and supply sand/gravel aggregates",
      "It exceeds 10,000 m depth",
      "It prevents tidal motion completely",
      "It has zero marine biodiversity"
    ],
    correctAnswer: 0,
    explanation: "Gently sloping submerged edges of continents yield >90% of global wild marine fish catches and offshore oil/gas (like Nigeria's offshore Niger Delta fields).",
    speedTactic: "Continental Shelf (<200 m) = Sunlight + Plankton/Fisheries + Offshore Oil & Gas!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 223,
    text: "How does 'laterization' produce hard brick-like ironstone crusts (laterite) in seasonally wet-and-dry tropical savanna regions?",
    options: [
      "Glaciers compress clay into slate",
      "Alternating wet-season leaching removes silica downward while dry-season capillary rise concentrates insoluble iron and aluminium oxides near the surface, baking hard upon exposure",
      "Sea salt cements limestone",
      "Earthworms deposit pure gold"
    ],
    correctAnswer: 1,
    explanation: "While poor for continuous crops once hardened into duricrust, tropical laterite is widely excavated as cheap durable road-base fill and building blocks across West Africa.",
    speedTactic: "Laterite = Wet leaching of silica + Dry accumulation of Fe/Al oxides -> Hard brick-red soil!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 224,
    text: "What distinguishes 'in situ conservation' (national parks/biosphere reserves like Yankari and Cross River National Park) from 'ex situ conservation' (botanical gardens/seed banks/zoos)?",
    options: [
      "Both require moving wild animals abroad",
      "Ex situ occurs only on ocean floors",
      "In situ protects threatened species inside their natural wild habitats/ecosystems; ex situ preserves genetic specimens outside natural habitats in controlled facilities",
      "In situ bans scientific research"
    ],
    correctAnswer: 2,
    explanation: "In situ conservation preserves whole food webs and evolutionary habitats; ex situ provides critical backup insurance against sudden extinction.",
    speedTactic: "In situ = Protect inside natural habitat (Yankari/Gashaka-Gumti); Ex situ = Outside (zoos/seed banks)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 225,
    text: "Which soil conservation practice involves planting nitrogen-fixing legumes (cowpeas, groundnuts, clover) in sequence with heavy-feeding cereal crops (maize, sorghum)?",
    options: [
      "Crop rotation",
      "Monoculture",
      "Overgrazing",
      "Slash-and-burn shifting cultivation"
    ],
    correctAnswer: 0,
    explanation: "Rhizobium bacteria in legume root nodules fix atmospheric nitrogen into nitrates naturally, restoring fertility and breaking pest cycles.",
    speedTactic: "Alternating maize/cereals with legumes = CROP ROTATION (restores nitrogen + breaks pests)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 226,
    text: "Why is 'salinization' a severe environmental hazard in irrigated arid farmland (such as poorly drained irrigation schemes in Sokoto-Rima or the Aral Basin)?",
    options: [
      "Irrigation washes all salt deep into Earth's core",
      "Intense evaporation draws dissolved mineral salts upward by capillary action, depositing toxic white salt crusts in the root zone that kill crops unless subsurface drainage flushes excess salt",
      "Salinization increases soil nitrogen",
      "It turns desert sand into black earth"
    ],
    correctAnswer: 1,
    explanation: "Without good drainage canals, heavy desert irrigation raises saline water tables and poisons fertile topsoil.",
    speedTactic: "Arid irrigation + high evaporation + poor drainage = SALINIZATION (toxic salt crust in topsoil)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 227,
    text: "Which ocean has the HIGHEST average surface salinity among Earth's major open oceans (excluding landlocked seas like the Dead Sea), and why?",
    options: [
      "All oceans have identical 10% salt",
      "Arctic Ocean, due to melting glaciers",
      "Atlantic Ocean (~35.5–37‰ in subtropics), because high evaporation in subtropical belts exceeds freshwater input from rain and rivers compared with the vast rainy Pacific",
      "Southern Ocean, due to icebergs"
    ],
    correctAnswer: 2,
    explanation: "Subtropical high-pressure zones (like the Red Sea ~40‰ and subtropical Atlantic) maximize evaporation; polar and equatorial rainy zones dilute surface salinity.",
    speedTactic: "Highest salinity = High evaporation + low rain/river inflow (Subtropics / Red Sea / Atlantic)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 228,
    text: "What is the environmental goal of 'Integrated Watershed (River Basin) Management' (e.g., Ogun–Osun or Hadejia–Jama'are River Basin schemes)?",
    options: [
      "Draining all upstream wetlands immediately",
      "Building dams solely for tourist boats",
      "Restricting rivers to single states",
      "Coordinating water allocation, flood control, soil/forest conservation, HEP, irrigation, and pollution prevention across the entire drainage basin from upland headwaters to downstream delta"
    ],
    correctAnswer: 3,
    explanation: "Because upstream deforestation causes downstream siltation and floods, managing the drainage divide as one ecological unit prevents upstream–downstream conflicts.",
    speedTactic: "Watershed Management = Holistic planning from upland source to river mouth!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 229,
    text: "Which Nigerian national agency bears primary federal responsibility for enforcing environmental standards, regulating industrial effluent, and curbing pollution?",
    options: [
      "INEC",
      "NESREA (National Environmental Standards and Regulations Enforcement Agency)",
      "JAMB",
      "NNPC"
    ],
    correctAnswer: 1,
    explanation: "NESREA (alongside NOSDRA for oil-spill detection/response and NEMA for disaster relief) regulates air/water/waste standards across Nigeria.",
    speedTactic: "NESREA = Environmental enforcement; NOSDRA = Oil spill response; NEMA = Emergency disaster relief!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 230,
    text: "What role do coastal MANGROVE SWAMPS (such as across Nigeria's Niger Delta) play in environmental conservation?",
    options: [
      "They grow only in freshwater lakes",
      "They increase coastal storm surge damage",
      "Their tangled prop roots trap sediment to stabilize coastlines against erosion, absorb storm surges, act as vital nursery grounds for fish/shrimps, and sequester vast 'blue carbon'",
      "They poison estuarine fish"
    ],
    correctAnswer: 2,
    explanation: "Mangroves are unmatched natural sea-walls and fish nurseries; clearing them accelerates coastal erosion and collapses artisanal fisheries.",
    speedTactic: "Mangroves = Coastal storm buffer + Sediment trap + Fish nursery + Blue carbon sink!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 231,
    text: "How does 'mulching' help conserve both soil moisture and topsoil fertility on tropical farms?",
    options: [
      "Exposing bare soil directly to midday sun",
      "Compacting soil with heavy tractors",
      "Flooding fields continuously",
      "Spreading dry leaves, straw, or crop residues over soil lowers evaporation, cushions raindrop splash impact, suppresses weeds, and adds humus as it decays"
    ],
    correctAnswer: 3,
    explanation: "A protective organic blanket cools soil, stops raindrop crusting, and enriches topsoil biology.",
    speedTactic: "Mulching = Stops evaporation + Cushions raindrops + Suppresses weeds + Adds humus!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 232,
    text: "What is 'desalination', and why is it widely used in Gulf countries (Saudi Arabia, UAE) despite high energy costs?",
    options: [
      "Removing dissolved salt from seawater (via reverse osmosis or distillation) to produce potable freshwater where rainfall and rivers are virtually absent",
      "Drilling shallow wells in rainforests",
      "Melting polar icebergs in situ",
      "Adding mineral fertilizer to rivers"
    ],
    correctAnswer: 0,
    explanation: "Abundant local oil/solar energy allows arid Persian Gulf nations to turn ocean water into drinking supply via reverse-osmosis membranes.",
    speedTactic: "Desalination = Seawater -> Freshwater (Reverse Osmosis / Distillation in arid wealthy states)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 233,
    text: "In waste management, what does the 'Waste Hierarchy (3Rs + Recovery)' rank as the MOST preferred sustainable strategy before landfilling?",
    options: [
      "Exporting toxic waste abroad",
      "Open burning in urban outskirts",
      "Reduce (preventing waste generation at source), followed by Reuse and Recycle, before energy recovery and sanitary landfilling",
      "Dumping plastics into coastal lagoons"
    ],
    correctAnswer: 2,
    explanation: "Preventing excess packaging/waste (Reduce) saves far more resources and energy than even recycling or incineration.",
    speedTactic: "Waste Priority Order: 1. Reduce -> 2. Reuse -> 3. Recycle -> 4. Disposal (Last resort)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 234,
    text: "What is an 'Environmental Impact Assessment (EIA)' conducted BEFORE constructing a major highway, dam, or factory?",
    options: [
      "Calculating corporate profit margins only",
      "Counting workers' salaries after completion",
      "Measuring satellite speed",
      "A systematic study predicting potential ecological, hydrological, and social impacts of a proposed project—and designing mitigation measures before approval"
    ],
    correctAnswer: 3,
    explanation: "By Nigerian and international environmental law, an EIA prevents irreversible damage to wetlands, communities, and biodiversity before earthmoving begins.",
    speedTactic: "EIA = Pre-project environmental & social risk study + mitigation plan!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 235,
    text: "Why does Lake Chad's shrinking surface area since the 1960s create acute socio-economic and security tensions across Nigeria, Chad, Niger, and Cameroon?",
    options: [
      "Recurring Sahelian droughts plus heavy upstream irrigation withdrawals shrank water extent dramatically—sparking fierce competition among fishers, pastoralists, and farmers",
      "Atlantic tides drained Lake Chad",
      "Excessive snowfall froze the lake",
      "Volcanic lava filled the lake basin"
    ],
    correctAnswer: 0,
    explanation: "Over 30 million people depend on the Lake Chad Basin; shrinking water undermines fisheries, pastoral migration corridors, and food security.",
    speedTactic: "Lake Chad shrinkage = Sahel drought + Upstream water extraction -> Resource conflict!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 236,
    text: "What is the key difference between 'sheet erosion' and 'rill/gully erosion'?",
    options: [
      "Rill erosion is caused strictly by tides",
      "Sheet erosion removes a thin uniform film of nutrient-rich topsoil invisibly over wide gentle slopes; rill/gully erosion carves distinct narrow channels that deepen into impassable ravines",
      "Gully erosion adds new topsoil",
      "Sheet erosion occurs only in caves"
    ],
    correctAnswer: 1,
    explanation: "Sheet erosion is stealthily dangerous because farmers lose their richest humus layer before noticeable gullies even appear.",
    speedTactic: "Sheet = Uniform topsoil film washed off; Rill = Tiny finger channels -> Deep GULLIES!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 237,
    text: "Which ocean floor feature represents the deepest part of Earth's crust (descending nearly 11,000 m at the Mariana Trench)?",
    options: [
      "Abyssal plain",
      "Continental slope",
      "Mid-ocean ridge",
      "Oceanic trench (subduction zone)"
    ],
    correctAnswer: 3,
    explanation: "Subducting oceanic lithosphere bends sharply downward into narrow V-shaped trenches deeper than Mount Everest is tall.",
    speedTactic: "Deepest ocean feature = Oceanic TRENCH (Mariana Trench ~11 km at subduction zone)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 238,
    text: "How does 'cold ocean current upwelling' along western continental margins (e.g., Peru/Chile, Morocco, Namibia) create both rich fisheries AND arid coastal deserts?",
    options: [
      "Upwelling brings deep nitrates/phosphates to sunlit surface (fueling massive fish catches), while chilled sea-surface air holds little moisture and stabilizes the atmosphere against rain",
      "Warm water sinks plankton",
      "Upwelling dries out inland rivers mechanically",
      "Cold upwelling water freezes plankton and brings storms"
    ],
    correctAnswer: 0,
    explanation: "Cold upwelling is simultaneously a blessing for fishing fleets and a cause of hyper-arid foggy coastal deserts (Atacama, Namib).",
    speedTactic: "Cold Upwelling = Rich nutrients/fisheries + Cold stable air -> Coastal Fog & Desert!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 239,
    text: "What does 'sustainable development' (Brundtland Report definition) require regarding resource conservation?",
    options: [
      "Halting all economic growth forever",
      "Meeting the needs of the present generation without compromising the ability of future generations to meet their own needs",
      "Extracting all minerals before 2030",
      "Banning agriculture in forests"
    ],
    correctAnswer: 1,
    explanation: "Balancing economic livelihoods, social equity, and ecological carrying capacity ensures renewable resources regenerate and non-renewables are used efficiently.",
    speedTactic: "Sustainable Development = Present needs met WITHOUT harming future generations' resources!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 240,
    text: "Why can releasing untreated heated industrial cooling water ('thermal pollution') into a river kill fish even if the water contains zero toxic chemicals?",
    options: [
      "Warm water turns into acid immediately",
      "Warm water freezes riverbanks",
      "Higher water temperature sharply lowers dissolved oxygen solubility while accelerating fish metabolic oxygen demand—causing suffocation",
      "Fish cannot swim in water above 15°C"
    ],
    correctAnswer: 2,
    explanation: "Gas solubility in water decreases as temperature rises—so warm effluent strips vital dissolved oxygen needed by aquatic fauna.",
    speedTactic: "Thermal Pollution -> Warm water holds LESS dissolved O₂ -> Fish suffocate!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
