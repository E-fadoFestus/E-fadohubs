import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Ecology, Food Chains, Biomes & Population Studies';
const TAG = LIKELY_REPEATED_TAG;

export const biologyTopic08: Question[] = [
  {
    id: 281,
    text: "In any terrestrial ecosystem food chain (e.g., Grass -> Grasshopper -> Toad -> Snake -> Hawk), why does available energy decrease sharply at each successive trophic level?",
    options: [
      "Hawks eat less than grasshoppers",
      "Around 90% of energy at each level is lost as heat in cellular respiration, movement, and undigested waste, leaving only ~10% for the next level",
      "Plants destroy energy during photosynthesis",
      "Decomposers steal energy before herbivores eat plants"
    ],
    correctAnswer: 1,
    explanation: "By the 10% energy-transfer rule, most assimilated energy is lost via respiration as heat or in faeces/excretion, limiting food chains to 4–5 trophic levels.",
    speedTactic: "~90% lost as heat/waste each step -> only ~10% passes up -> food chains stay short!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 282,
    text: "Which type of ecological pyramid can NEVER be inverted in any stable natural ecosystem?",
    options: [
      "Pyramid of numbers",
      "Pyramid of biomass",
      "Pyramid of energy",
      "All three are always inverted"
    ],
    correctAnswer: 2,
    explanation: "A pyramid of numbers can invert (1 huge mango tree supporting 10,000 aphids) and aquatic biomass pyramids can invert briefly (rapidly reproducing phytoplankton), but energy flow ALWAYS shrinks upward by thermodynamics.",
    speedTactic: "Pyramid of ENERGY is ALWAYS upright (never inverted)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 283,
    text: "In the NITROGEN CYCLE, which bacteria convert atmospheric nitrogen gas (N₂) inside root nodules of leguminous plants into usable ammonium compounds?",
    options: [
      "Denitrifying bacteria (Pseudomonas)",
      "Symbiotic nitrogen-fixing bacteria (Rhizobium)",
      "Putrefying fungi",
      "Nitrobacter only"
    ],
    correctAnswer: 1,
    explanation: "Rhizobium lives mutualistically in root nodules of cowpea, groundnut, and beans, using nitrogenase to fix N₂ into ammonia; free-living Azotobacter and Clostridium do so in soil.",
    speedTactic: "Legume root nodules = RHIZOBIUM (N₂ -> NH₃); Free soil = Azotobacter/Clostridium!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 284,
    text: "Which pair of soil bacteria carries out NITRIFICATION (oxidizing ammonia -> nitrite -> nitrate) and which carries out DENITRIFICATION (reducing nitrate -> N₂ gas in waterlogged anaerobic soil)?",
    options: [
      "Nitrification: Nitrosomonas & Nitrobacter; Denitrification: Pseudomonas / Thiobacillus",
      "Nitrification: Rhizobium; Denitrification: Azotobacter",
      "Nitrification: Pseudomonas; Denitrification: Nitrobacter",
      "Nitrification: E. coli; Denitrification: Yeast"
    ],
    correctAnswer: 0,
    explanation: "Nitrosomonas oxidizes NH₄⁺ -> NO₂⁻, then Nitrobacter oxidizes NO₂⁻ -> NO₃⁻ (aerated soil). In waterlogged, oxygen-poor soils, denitrifiers like Pseudomonas convert NO₃⁻ back into atmospheric N₂.",
    speedTactic: "NH₃ --(Nitrosomonas)--> NO₂⁻ --(Nitrobacter)--> NO₃⁻; Waterlogged NO₃⁻ --(Pseudomonas)--> N₂!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 285,
    text: "A biologist captures, marks, and releases 40 Tilapia in a pond. One week later, 50 Tilapia are caught, of which 10 carry the mark. Estimate the total Tilapia population (Lincoln Index).",
    options: ["100", "200", "250", "400"],
    correctAnswer: 1,
    explanation: "Population estimate N = (M × C) / R = (40 × 50) / 10 = 2,000 / 10 = 200 fish.",
    speedTactic: "Capture-Recapture: N = (1st catch × 2nd catch) ÷ Marked recaptured = (40×50)/10 = 200!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 286,
    text: "Which ecological relationship describes two species living closely together where ONE benefits and the OTHER is neither helped nor harmed (e.g., remora shark suckerfish riding on a shark, or an epiphyte orchid on a tree trunk)?",
    options: ["Mutualism", "Parasitism", "Commensalism", "Predation"],
    correctAnswer: 2,
    explanation: "In commensalism (+ / 0), the commensal gains transport, shelter, or leftover scraps without harming or benefiting the host. Mutualism is (+ / +); parasitism is (+ / −).",
    speedTactic: "Mutualism (+/+); Commensalism (+/0 -> Remora/Shark, Epiphyte/Tree); Parasitism (+/−)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 287,
    text: "Which biome in Nigeria is characterized by tall deciduous trees forming a dense closed canopy, high annual rainfall (>2000 mm), abundant climbers/epiphytes, and high biodiversity?",
    options: [
      "Sahel savanna",
      "Sudan savanna",
      "Tropical rainforest",
      "Montane grassland"
    ],
    correctAnswer: 2,
    explanation: "Southern Nigeria's tropical rainforest receives heavy rainfall nearly year-round, producing layered tree canopies, buttress roots, lianas, and rich animal diversity.",
    speedTactic: "South-to-North Nigeria belt: Mangrove Swamp -> Tropical Rainforest -> Guinea -> Sudan -> Sahel Savanna!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 288,
    text: "Which ecological instrument is used to measure WIND SPEED, LIGHT INTENSITY, and SOIL/WATER TURBIDITY respectively?",
    options: [
      "Barometer, Potometer, Thermometer",
      "Anemometer, Photometer (lux meter), Secchi disc",
      "Hygrometer, Wind vane, Quadrat",
      "Rain gauge, Pooter, Sweep net"
    ],
    correctAnswer: 1,
    explanation: "Anemometer = wind speed; Wind vane = wind direction; Photometer/lux meter = light intensity; Secchi disc = water clarity/turbidity; Hygrometer = relative humidity.",
    speedTactic: "Anemometer=Wind speed | Hygrometer=Humidity | Secchi disc=Water clarity | Pooter=Sucking small insects!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 289,
    text: "In PRIMARY ECOLOGICAL SUCCESSION starting on bare rock, which organisms typically arrive first as PIONEER SPECIES to weather rock and form thin soil?",
    options: [
      "Hardwood iroko trees",
      "Lichens and mosses",
      "Tall savanna grasses",
      "Ferns and shrubs"
    ],
    correctAnswer: 1,
    explanation: "Crustose lichens tolerate bare rock, secrete weak acids that weather minerals, and trap dust; as humus builds, mosses -> herbs -> shrubs -> climax forest follow.",
    speedTactic: "Primary succession on bare rock: LICHENS -> Mosses -> Herbs -> Shrubs -> Climax Forest!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 290,
    text: "What is EUTROPHICATION in freshwater lakes and rivers?",
    options: [
      "Freezing of lake surfaces in winter",
      "Excessive enrichment with nitrates and phosphates (from fertilizer runoff/sewage), triggering algal blooms that die, decay, and deplete dissolved oxygen, killing fish",
      "Natural growth of mangrove roots",
      "Increase in freshwater pH from limestone"
    ],
    correctAnswer: 1,
    explanation: "Nutrient runoff sparks surface algal blooms blocking light to submerged plants; aerobic decomposers multiply rapidly on dead algae and strip the water of O₂ (hypoxia).",
    speedTactic: "Fertilizer runoff -> Algal bloom -> Decay bacteria use up O₂ -> Fish suffocate = EUTROPHICATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 291,
    text: "Which sampling tool—a 1 m × 1 m square wooden or metal frame—is tossed randomly to estimate population density and percentage frequency of slow or sessile organisms (e.g., grasses, snails)?",
    options: ["Sweep net", "Quadrat", "Pitfall trap", "Tullgren funnel"],
    correctAnswer: 1,
    explanation: "Quadrats provide standardized area sampling for plants and stationary invertebrates; sweep nets catch flying insects; pitfall traps catch crawling ground beetles.",
    speedTactic: "Grass/slow plants = QUADRAT; Flying bugs = Sweep net; Ground crawlers = Pitfall trap!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 292,
    text: "Which soil type has the HIGHEST water-holding capacity and poorest aeration/drainage because of its tiny particle size (<0.002 mm)?",
    options: ["Sandy soil", "Clay soil", "Loamy soil", "Gravel"],
    correctAnswer: 1,
    explanation: "Microscopic clay particles pack tightly with minuscule pore spaces that trap water by capillarity (waterlogging); sandy soil drains fastest; loam (clay + sand + silt + humus) is best for farming.",
    speedTactic: "Clay = tiny pores, waterlogged; Sand = huge pores, drains fast; LOAM = balanced ideal soil!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 293,
    text: "Which organisms play the indispensable role of DECOMPOSERS in nutrient cycling (carbon and nitrogen cycles)?",
    options: [
      "Green algae and ferns",
      "Saprophytic bacteria and fungi",
      "Herbivores and top carnivores",
      "Viruses and tapeworms"
    ],
    correctAnswer: 1,
    explanation: "Saprophytic fungi and bacteria break down dead bodies, fallen leaves, and faeces, returning CO₂ to air and mineral ammonium/nitrates/phosphates to soil.",
    speedTactic: "Ecosystem recyclers (Decomposers) = SAPROPHYTIC BACTERIA & FUNGI!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 294,
    text: "What is the ecological difference between a HABITAT and an ECOLOGICAL NICHE?",
    options: [
      "Habitat is the physical place where an organism lives ('its address'); niche is its functional role, feeding habits, and interactions ('its profession')",
      "Niche means only the soil type",
      "Two competing species can share the exact same niche indefinitely without competition",
      "Habitat refers only to marine organisms"
    ],
    correctAnswer: 0,
    explanation: "Multiple organisms can share one habitat (e.g., a pond), but each occupies a distinct ecological niche (producer, herbivore, detritivore) minimizing direct competition.",
    speedTactic: "Habitat = ADDRESS (where it lives); Niche = PROFESSION (what it eats & does)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 295,
    text: "If 150 Tridax plants are counted in 10 throws of a 1 m² quadrat across a 500 m² school field, what is the estimated total Tridax population?",
    options: ["1,500", "7,500", "15,000", "75,000"],
    correctAnswer: 1,
    explanation: "Mean density = 150 / 10 = 15 plants/m². Total population = 15 × 500 m² = 7,500 plants.",
    speedTactic: "Density = 150 ÷ 10 = 15/m² -> Multiply by field area (15 × 500 = 7,500)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 296,
    text: "Which human activity is the MOST effective method for conserving wildlife and endangered forest species in Nigeria (e.g., Yankari, Cross River National Park)?",
    options: [
      "Uncontrolled bush burning and logging",
      "Establishing protected game reserves/national parks, anti-poaching laws, and reforestation",
      "Draining all wetlands for roads",
      "Introducing invasive water hyacinth"
    ],
    correctAnswer: 1,
    explanation: "In-situ conservation via national parks and forest reserves preserves habitats and breeding populations alongside strict legislation against poaching.",
    speedTactic: "Conservation = Game Reserves + Reforestation + Anti-poaching + Contour ploughing!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 297,
    text: "Which farming technique specifically prevents SOIL EROSION on steep hillsides?",
    options: [
      "Ploughing straight up and down the slope",
      "Terracing and contour ploughing across the slope (plus cover cropping)",
      "Overgrazing by cattle",
      "Clearing all windbreaks"
    ],
    correctAnswer: 1,
    explanation: "Terraces and contour ridges slow rainwater runoff down hillsides, letting water infiltrate rather than washing away fertile topsoil.",
    speedTactic: "Hillside erosion control = TERRACING + CONTOUR PLOUGHING + Cover crops + Shelterbelts!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 298,
    text: "Which atmospheric gases are the primary causes of the enhanced GREENHOUSE EFFECT (global warming) vs OZONE LAYER depletion?",
    options: [
      "Greenhouse: O₂ and N₂; Ozone depletion: CO₂",
      "Greenhouse: CO₂, CH₄, N₂O, H₂O vapour; Ozone depletion: Chlorofluorocarbons (CFCs)",
      "Greenhouse: CFCs only; Ozone depletion: Argon",
      "Both are caused solely by sulfur dioxide"
    ],
    correctAnswer: 1,
    explanation: "Greenhouse gases trap outgoing infrared heat in the troposphere, whereas stratospheric CFCs release chlorine radicals that catalytically destroy O₃ molecules.",
    speedTactic: "Global warming = CO₂ / CH₄; Ozone hole = CFCs; Acid rain = SO₂ / NO₂!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 299,
    text: "Why are leguminous crops (like cowpea or groundnut) rotated with cereal crops (like maize or millet) in crop rotation?",
    options: [
      "Legumes absorb more water than maize",
      "Root-nodule Rhizobium bacteria in legumes replenish soil nitrates needed by the subsequent cereal crop",
      "Legumes kill all earthworms",
      "Maize fixes atmospheric nitrogen for legumes"
    ],
    correctAnswer: 1,
    explanation: "Cereal crops deplete soil nitrates heavily; alternating with legumes restores nitrogen fertility naturally and breaks pest/disease cycles.",
    speedTactic: "Crop rotation with legumes = natural NITRATE refill via Rhizobium!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 300,
    text: "Which factor is an ABIOTIC component of a freshwater pond ecosystem?",
    options: [
      "Tilapia fish",
      "Water hyacinth",
      "Dissolved oxygen concentration, pH, and temperature",
      "Mosquito larvae"
    ],
    correctAnswer: 2,
    explanation: "Abiotic factors are non-living physical and chemical conditions (temperature, pH, light, dissolved O₂, salinity, turbidity); living organisms are biotic.",
    speedTactic: "A-biotic = Non-living (Temp, pH, Light, O₂, Salinity); Biotic = Living (Plants, Animals, Bacteria)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 301,
    text: "Which term describes the maximum population size of a species that a given environment can sustain indefinitely with its available food, water, and space?",
    options: [
      "Biotic potential",
      "Carrying capacity (K)",
      "Natality rate",
      "Ecological succession"
    ],
    correctAnswer: 1,
    explanation: "Environmental resistance slows logistic growth until birth rate balances death rate at the habitat's carrying capacity (K).",
    speedTactic: "Plateau of logistic population curve = CARRYING CAPACITY (K)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 302,
    text: "What happens in a biological pest-control program when ladybird beetles are introduced into a farm overrun by aphids?",
    options: [
      "Ladybirds pollinate aphids",
      "Ladybirds act as natural predators, reducing the aphid pest population without toxic chemical pesticides",
      "Aphids turn into ladybirds",
      "Ladybirds eat the crop roots instead"
    ],
    correctAnswer: 1,
    explanation: "Biological control uses natural predators, parasites, or pathogens to keep pest numbers below economic damage levels without bioaccumulation of pesticides.",
    speedTactic: "Pest control using natural predator/parasite (e.g., Ladybird vs Aphid) = BIOLOGICAL CONTROL!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 303,
    text: "Why do persistent lipid-soluble pesticides like DDT become most toxic to fish-eating eagles at the TOP of an aquatic food chain?",
    options: [
      "Eagles absorb DDT straight from air",
      "Bioaccumulation and biomagnification concentrate non-biodegradable DDT to lethal levels at higher trophic levels",
      "Plants break down DDT into vitamins",
      "Fish excrete all DDT immediately"
    ],
    correctAnswer: 1,
    explanation: "Because DDT is stored in body fat and is neither excreted nor broken down, each predator consumes the lifetime DDT load of thousands of prey (biomagnification).",
    speedTactic: "Top predators suffer worst from DDT/mercury = BIOMAGNIFICATION!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 304,
    text: "Which adaptive feature helps mangrove trees (Rhizophora) survive in waterlogged, oxygen-poor, salty coastal swamps?",
    options: [
      "Deep tap roots with no air spaces",
      "Breathing roots (pneumatophores) rising into air, stilt prop roots for muddy anchorage, and viviparous seed germination",
      "Broad thin deciduous leaves",
      "Tiny dry desert spines"
    ],
    correctAnswer: 1,
    explanation: "Mangroves anchor in shifting mud with arching stilt roots, take in oxygen via lenticel-studded pneumatophores, exclude/excrete salt, and sprout seedlings while still attached to the parent (vivipary).",
    speedTactic: "Mangrove swamp survival = Stilt roots + Pneumatophores (breathing roots) + Vivipary!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 305,
    text: "Which density-DEPENDENT factor intensifies as a population becomes overcrowded?",
    options: [
      "Volcanic eruption",
      "Flash flood",
      "Competition for food/space, infectious disease spread, and predation",
      "Sudden drought"
    ],
    correctAnswer: 2,
    explanation: "Density-dependent factors (disease, parasitism, competition, predation) exert stronger percentage mortality as population density increases, unlike weather/disasters (density-independent).",
    speedTactic: "Crowding makes worse = Disease/Competition/Predation (Density-DEPENDENT); Weather/Fire = Independent!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 306,
    text: "How does a DORMANT weed seed bank or underground fire-resistant thick bark help Savanna trees (e.g., baobab, shea butter) survive annual dry-season bush fires?",
    options: [
      "Thin papery bark burns easily",
      "Thick corky fire-resistant bark, deep roots, and shedding leaves during the dry season",
      "Growing aerial stilt roots in water",
      "Requiring frost to germinate"
    ],
    correctAnswer: 1,
    explanation: "Guinea/Sudan savanna woody species resist seasonal drought and bushfires through thick insulated bark, deep tap roots, and deciduous leaf drop.",
    speedTactic: "Savanna fire & drought armour = Thick corky bark + Deep roots + Dry-season leaf drop!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 307,
    text: "Which process removes carbon(IV) oxide (CO₂) from the atmosphere in the CARBON CYCLE, and which processes return CO₂ to the atmosphere?",
    options: [
      "Removed by respiration; returned by photosynthesis",
      "Removed by photosynthesis; returned by respiration, decay (decomposition), and combustion of fossil fuels",
      "Removed by burning coal; returned by planting trees",
      "Removed by lightning; returned by denitrification"
    ],
    correctAnswer: 1,
    explanation: "Photosynthesis (and oceanic dissolution) draws down atmospheric CO₂; plant/animal/microbial respiration and fossil fuel burning release CO₂ back into the air.",
    speedTactic: "CO₂ OUT of air = Photosynthesis; CO₂ INTO air = Respiration + Decay + Combustion!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 308,
    text: "In an experiment heating 20 g of oven-dried soil to red heat in a crucible until constant mass (17 g), what soil component was burned off and what was its percentage?",
    options: [
      "Air; 15%",
      "Soil humus (organic matter); 15%",
      "Soil water; 30%",
      "Mineral sand; 85%"
    ],
    correctAnswer: 1,
    explanation: "Oven-drying at 105°C already removed water; heating red-hot oxidizes organic humus (20 − 17 = 3 g). % humus = (3 / 20) × 100 = 15%.",
    speedTactic: "105°C removes WATER; Red heat burns off HUMUS -> (3/20)×100 = 15%!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 309,
    text: "Which symbiotic pair shows MUTUALISM (+ / +) rather than parasitism?",
    options: [
      "Dodder plant (Cuscuta) sucking sap from a hibiscus stem",
      "Tick feeding on a cow's blood",
      "Nitrogen-fixing Rhizobium inside cowpea root nodules (or Termite + gut Trichonympha protozoa)",
      "Mistletoe on a cocoa tree"
    ],
    correctAnswer: 2,
    explanation: "Both partners gain: cowpea supplies sugars/shelter while Rhizobium fixes nitrogen (similarly, termite gut flagellates digest wood cellulose for the termite).",
    speedTactic: "Mutualism (+/+) = Rhizobium+Legume, Lichen (Fungus+Alga), Termite+Protozoa, Bee+Flower!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 310,
    text: "Why is Secondary Succession (e.g., regrowth on an abandoned cassava farm) much faster than Primary Succession on bare volcanic rock?",
    options: [
      "Secondary succession has no weeds",
      "Soil, humus, mineral nutrients, and dormant seeds/roots are ALREADY present",
      "Sunlight is brighter on abandoned farms",
      "Decomposers are absent in primary succession"
    ],
    correctAnswer: 1,
    explanation: "Primary succession must slowly build soil from bare rock/sand over centuries, whereas secondary succession starts with intact topsoil and seed banks.",
    speedTactic: "Secondary succession = SOIL ALREADY EXISTS -> fast recovery!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 311,
    text: "Which type of ecological competition occurs between two DIFFERENT species (e.g., lions and hyenas fighting over the same antelope carcass)?",
    options: [
      "Intraspecific competition",
      "Interspecific competition",
      "Commensalism",
      "Saprophytism"
    ],
    correctAnswer: 1,
    explanation: "'Inter-' means between different species; 'Intra-' means within the SAME species (e.g., crowded maize seedlings competing for light/nitrates).",
    speedTactic: "INTERspecific = DIFFERENT species (Lion vs Hyena); INTRAspecific = SAME species (Maize vs Maize)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 312,
    text: "Which water-borne disease is transmitted when human skin contacts freshwater contaminated with larvae (cercariae) released by infected water snails?",
    options: [
      "Malaria",
      "Bilharzia (schistosomiasis)",
      "Yellow fever",
      "River blindness (onchocerciasis)"
    ],
    correctAnswer: 1,
    explanation: "Schistosoma blood flukes use freshwater snails as intermediate hosts; free-swimming cercariae burrow through bare skin during wading or swimming.",
    speedTactic: "Freshwater snail vector = BILHARZIA (Schistosomiasis); Blackfly (Simulium) = River blindness!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 313,
    text: "Which method of measuring soil AIR percentage compares the expected volume of (100 cm³ soil + 100 cm³ water = 200 cm³) with the actual final volume (say 175 cm³)?",
    options: [
      "Water displacement method (missing 25 cm³ equals air volume = 25%)",
      "Oven drying at 105°C",
      "Burning to red heat",
      "Sedimentation in a measuring cylinder"
    ],
    correctAnswer: 0,
    explanation: "Water fills air spaces between soil crumbs, so the total volume falls short of 200 cm³ by the exact volume of trapped air (25 cm³ in 100 cm³ soil = 25%).",
    speedTactic: "100 soil + 100 water = 175 total -> 200 − 175 = 25 cm³ AIR (25%)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 314,
    text: "Which aquatic zone of a deep lake receives sufficient sunlight for photosynthesis by phytoplankton and rooted submerged plants?",
    options: [
      "Abyssal / benthic dark zone",
      "Photic (euphotic / littoral-limnetic) surface zone",
      "Profundal anaerobic zone",
      "Bedrock layer"
    ],
    correctAnswer: 1,
    explanation: "Sunlight penetrates only the upper photic zone where net primary productivity occurs; deeper profundal/benthic zones rely on organic detritus sinking from above.",
    speedTactic: "Photic = Light zone (Photosynthesis); Profundal/Benthic = Dark bottom!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 315,
    text: "Which insect vector transmits YELLOW FEVER and DENGUE FEVER viruses, and which transmits ELEPHANTIASIS (filariasis)?",
    options: [
      "Anopheles transmits yellow fever; housefly transmits elephantiasis",
      "Aedes mosquito transmits yellow fever; Culex mosquito transmits elephantiasis (Wuchereria)",
      "Tsetse fly transmits both",
      "Sandfly transmits both"
    ],
    correctAnswer: 1,
    explanation: "Three major mosquito genera: Anopheles (malaria), Aedes (yellow fever, dengue, Zika), and Culex (bancroftian filariasis/elephantiasis).",
    speedTactic: "Anopheles = Malaria | Aedes = Yellow fever | Culex = Elephantiasis!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 316,
    text: "What is the role of EARTHWORMS in agricultural soil ecosystems?",
    options: [
      "They eat live maize cobs",
      "Their burrowing aerates and drains soil, and their casts mix humus and minerals into rich topsoil",
      "They cause waterlogging",
      "They destroy soil nitrogen"
    ],
    correctAnswer: 1,
    explanation: "Earthworms act as natural ploughs—tunnelling improves O₂ diffusion and water infiltration while worm casts are rich in neutralized, bioavailable nutrients.",
    speedTactic: "Earthworms = soil aeration + drainage + nutrient-rich casts!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 317,
    text: "How does a PARASITIC plant like Mistletoe (Loranthus) differ from a total holoparasite like Dodder (Cuscuta)?",
    options: [
      "Mistletoe has green chlorophyll leaves and taps only host XYLEM for water/minerals (partial parasite); Dodder lacks chlorophyll and taps BOTH xylem and phloem (total parasite)",
      "Dodder is green while mistletoe is white",
      "Both live only in deep ocean water",
      "Mistletoe kills its host instantly on contact"
    ],
    correctAnswer: 0,
    explanation: "Both send haustoria into host vascular tissue, but green mistletoe photosynthesizes its own sugars while non-green dodder steals everything.",
    speedTactic: "Green Mistletoe = Partial parasite (takes water/salts); Yellow/orange Dodder = Total parasite!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 318,
    text: "Which human blood-fluke or bacterial waterborne illness is prevented primarily by boiling drinking water and proper sewage disposal?",
    options: ["Malaria", "Cholera and Typhoid fever", "Measles", "Rickets"],
    correctAnswer: 1,
    explanation: "Cholera (Vibrio cholerae) and typhoid (Salmonella typhi) spread via the faecal-oral route in contaminated water and food.",
    speedTactic: "Waterborne faecal-oral = Cholera, Typhoid, Dysentery -> boil water + sanitation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 319,
    text: "In an estuary where a freshwater river meets the salty Atlantic Ocean, what is the main abiotic challenge organisms face every 6–12 hours?",
    options: [
      "Complete absence of light",
      "Wide, rapid fluctuations in water SALINITY and water level with rising and falling tides",
      "Freezing solid daily",
      "Zero nutrient inflow"
    ],
    correctAnswer: 1,
    explanation: "Estuarine crabs, mudskippers, and mangroves must tolerate brackish water whose salinity swings sharply between freshwater river outflow and salty high tides.",
    speedTactic: "Estuary (brackish water) = rapid TIDAL SALINITY swings!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 320,
    text: "Why is oil spillage in the Niger Delta ecologically devastating to aquatic plants, fish, and diving birds?",
    options: [
      "Crude oil increases dissolved oxygen levels",
      "Oil coats water surfaces blocking sunlight and O₂ diffusion, clogs fish gills, and mats bird feathers so they lose waterproofing and buoyancy",
      "Oil turns saltwater into pure freshwater",
      "Crude oil fertilizes coral reefs instantly"
    ],
    correctAnswer: 1,
    explanation: "Surface oil slicks block gas exchange and photosynthesis, suffocate aquatic fauna, poison benthic invertebrates with toxic hydrocarbons, and destroy bird feather insulation.",
    speedTactic: "Oil spill = blocks light/O₂ + chokes fish gills + ruins bird waterproofing!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
