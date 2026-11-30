import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Atmosphere, Elements of Weather, Climate Classification, World Biomes & Climate Change';
const TAG = LIKELY_REPEATED_TAG;

export const geographyTopic05: Question[] = [
  {
    id: 161,
    text: "Which two permanent gases together make up ~99% of dry lower atmospheric air, and in what approximate proportions?",
    options: [
      "Nitrogen (~78%) and Oxygen (~21%)",
      "Hydrogen 50% and Helium 49%",
      "Oxygen 78% and Nitrogen 21%",
      "Carbon dioxide 78% and Argon 21%"
    ],
    correctAnswer: 0,
    explanation: "Dry air consists of ~78% Nitrogen, ~21% Oxygen, ~0.93% Argon, and ~0.04% Carbon dioxide (plus variable water vapour and ozone).",
    speedTactic: "Atmosphere = 78% Nitrogen + 21% Oxygen + ~1% Argon/CO₂!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 162,
    text: "In which atmospheric layer do virtually ALL weather phenomena (clouds, rain, storms, winds) occur, and why is it thickest over the Equator?",
    options: [
      "Stratosphere — because ozone heats it",
      "Troposphere — because intense equatorial convection lifts heated air to ~16–18 km compared with ~8–9 km over the poles",
      "Mesosphere — because meteors burn there",
      "Thermosphere — because satellites orbit there"
    ],
    correctAnswer: 1,
    explanation: "The Troposphere contains ~75–80% of atmospheric mass and virtually all water vapour; temperatures drop upward at the normal lapse rate (~6.5°C/km).",
    speedTactic: "Troposphere = Weather layer (thickest at Equator ~17 km, thinnest at Poles ~8 km)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 163,
    text: "Why is the STRATOSPHERE vital to life on Earth and preferred by commercial jet aircraft?",
    options: [
      "It contains the highest oxygen concentration",
      "It reflects AM radio waves",
      "It houses the protective Ozone (O₃) layer absorbing harmful ultraviolet (UV) radiation, and its calm, cloud-free air prevents turbulent weather",
      "It generates daily thunderstorms"
    ],
    correctAnswer: 2,
    explanation: "Ozone absorption warms the upper stratosphere, creating a stable thermal inversion above the tropopause free of vertical weather clouds.",
    speedTactic: "Stratosphere = Ozone layer (blocks UV) + Calm, weather-free jet flying zone!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 164,
    text: "If the air temperature at sea level (0 m) is 30°C, what will the approximate temperature be at the summit of a mountain rising 4,000 m above sea level (using normal lapse rate 6.5°C per 1,000 m)?",
    options: [
      "-2°C",
      "10°C",
      "17°C",
      "4°C"
    ],
    correctAnswer: 3,
    explanation: "Temperature drop = (4,000 / 1,000) × 6.5°C = 4 × 6.5 = 26°C. Summit temperature = 30°C − 26°C = 4°C.",
    speedTactic: "Drop = 6.5°C × km -> 4 × 6.5 = 26°C drop -> 30°C - 26°C = 4°C!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 165,
    text: "Which weather instrument correctly matches the atmospheric element it measures?",
    options: [
      "Barometer -> Wind direction; Hygrometer -> Rainfall",
      "Barometer -> Atmospheric pressure; Anemometer -> Wind speed; Wind vane -> Wind direction; Hygrometer -> Relative humidity",
      "Rain gauge -> Humidity; Thermometer -> Wind speed",
      "Campbell-Stokes recorder -> Pressure"
    ],
    correctAnswer: 1,
    explanation: "Classic JAMB match: Thermometer (temp), Barometer (pressure in mb/hPa), Anemometer (wind speed), Wind vane (wind direction from which wind blows), Hygrometer (humidity), Campbell-Stokes (sunshine duration).",
    speedTactic: "Barometer=Pressure; Anemometer=Speed; Wind Vane=Direction; Hygrometer=Humidity!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 166,
    text: "Why is a 'Stevenson Screen' painted glossy white, fitted with louvered double sides, and mounted 1.2 m above grass away from buildings?",
    options: [
      "To collect rainwater inside the thermometers",
      "To measure underground soil heat",
      "To reflect direct sunlight (white), shield thermometers from rain/radiation while allowing free air circulation (louvers), and measure true shade air temperature without ground-heat distortion",
      "To trap solar radiation inside for higher readings"
    ],
    correctAnswer: 2,
    explanation: "Standard meteorological exposure ensures global thermometer readings measure genuine ambient air temperature, not sun-baked metal or bare concrete heat.",
    speedTactic: "Stevenson Screen: White (reflect heat) + Louvers (airflow) + Grass 1.2m (avoid ground glare)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 167,
    text: "On a wet-and-dry bulb hygrometer, if both the dry-bulb and wet-bulb thermometers show the EXACT SAME temperature, what is the relative humidity of the air?",
    options: [
      "25%",
      "0% (completely dry)",
      "50%",
      "100% (the air is completely saturated, preventing evaporation)"
    ],
    correctAnswer: 3,
    explanation: "Evaporation cools the wet bulb; when air is already 100% saturated, no net evaporation occurs, so depression of the wet bulb = 0°C (Relative Humidity = 100%).",
    speedTactic: "Zero difference between Wet & Dry bulbs = No evaporation = 100% Saturated air!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 168,
    text: "Why do 'land and sea breezes' reverse direction between afternoon and late night along coastal towns like Lagos or Port Harcourt?",
    options: [
      "Land heats up faster than water by day (creating low pressure over warm land, drawing cool SEA breeze inland) and cools faster than water at night (creating high pressure over land, pushing LAND breeze seaward)",
      "Oceans freeze every night",
      "Coriolis force flips at midnight",
      "Tides push wind upward"
    ],
    correctAnswer: 0,
    explanation: "Because water has a higher specific heat capacity than land, coastal land becomes warmer by day (onshore sea breeze) and cooler by night (offshore land breeze).",
    speedTactic: "Day = Land hot (Low P) -> SEA breeze blows IN; Night = Sea warmer -> LAND breeze blows OUT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 169,
    text: "According to Ferrel's Law (Coriolis effect), how are planetary winds deflected due to Earth's rotation?",
    options: [
      "Always straight toward the poles",
      "Only over oceans, never over land",
      "To the RIGHT of their intended path in the Northern Hemisphere and to the LEFT in the Southern Hemisphere",
      "Left in the Northern Hemisphere; right in the Southern Hemisphere"
    ],
    correctAnswer: 2,
    explanation: "Therefore NE Trade Winds blow toward the SW in the Northern Hemisphere (deflected right), while SE Trade Winds blow toward the NW in the Southern Hemisphere (deflected left).",
    speedTactic: "Coriolis / Ferrel's Law: Northern = RIGHT; Southern = LEFT (zero at Equator)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 170,
    text: "Which wind belts converge at the Inter-Tropical Convergence Zone (ITCZ / Equatorial Doldrums), driving West Africa's wet and dry seasons?",
    options: [
      "Roaring Forties and Furious Fifties",
      "Polar Easterlies and Westerlies",
      "Chinook and Mistral winds",
      "Warm moist South-West Monsoon (Atlantic maritime) winds and dry dusty North-East Trade Winds (Harmattan from Sahara)"
    ],
    correctAnswer: 3,
    explanation: "In West Africa, the ITCZ migrates north in June–August (bringing moisture-laden SW Monsoon rains across Nigeria) and south in December–February (allowing dry, dusty NE Harmattan winds from the Sahara to dominate).",
    speedTactic: "Nigeria Seasons = ITCZ shifts! Rain = SW Monsoon (Atlantic); Dry/Harmattan = NE Trades (Sahara)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 171,
    text: "How are the three main types of precipitation—CONVECTIONAL, OROGRAPHIC (relief), and FRONTAL (cyclonic)—distinguished?",
    options: [
      "Convectional = intense surface heating lifts moist air (afternoon tropical thunderstorms); Orographic = moist wind forced up mountain slopes (wet windward, dry rain-shadow leeward); Frontal = warm moist air rises gently over denser cold air along a front",
      "All three occur only in deserts",
      "Orographic occurs over flat oceans",
      "Frontal occurs strictly at the Equator"
    ],
    correctAnswer: 0,
    explanation: "Note the classic Orographic effect in Cameroon/Nigeria: Mount Cameroon's windward coast (Debundscha) receives ~10,000 mm/yr while the leeward interior lies in rain shadow!",
    speedTactic: "Convectional = Sun heat (tropics afternoon); Orographic = Mountain barrier; Frontal = Warm/Cold air clash!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 172,
    text: "What is a 'temperature inversion', and why can it worsen urban air pollution episodes?",
    options: [
      "Temperature falling rapidly with height",
      "An atmospheric layer where temperature INCREASES with altitude (cooler air trapped beneath warmer air above), acting like a lid that prevents vertical dispersion of smoke and exhaust fumes",
      "Freezing rain in summer",
      "Rapid upward convection currents"
    ],
    correctAnswer: 1,
    explanation: "Calm clear winter nights cool ground air beneath warmer air aloft, trapping industrial smog and vehicle emissions close to city streets.",
    speedTactic: "Inversion = Warm air OVER cold air -> Acts like a LID trapping urban smog near ground!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 173,
    text: "Which cloud type is towering, anvil-topped, dark-based, and responsible for heavy afternoon tropical thunderstorms, lightning, hail, and squalls?",
    options: [
      "Altostratus",
      "Cirrus",
      "Stratus",
      "Cumulonimbus"
    ],
    correctAnswer: 3,
    explanation: "Cumulonimbus clouds span vertically from low bases to anvil tops at the tropopause, releasing violent convective downpours; Cirrus are high wispy ice clouds.",
    speedTactic: "Thunderstorm anvil cloud = CUMULONIMBUS; High feathery ice cloud = CIRRUS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 174,
    text: "How does a 'Tropical Cyclone' (Hurricane/Typhoon) differ from a 'Mid-Latitude Frontal Depression'?",
    options: [
      "Tropical cyclones form over warm tropical oceans (>26.5°C, 5°–20° lat) with a calm central eye and steep isobars driven by latent heat, whereas mid-latitude depressions form along polar fronts (30°–60° lat) where cold polar and warm tropical air clash",
      "Tropical cyclones form over cold land",
      "Mid-latitude depressions have warm calm eyes",
      "Both cross the Equator freely"
    ],
    correctAnswer: 0,
    explanation: "Tropical cyclones never form right at 0° Equator because Coriolis force is zero there, preventing cyclonic spin.",
    speedTactic: "Hurricane/Typhoon = Warm ocean (>26.5°C), calm EYE, >5° lat; Mid-lat depression = Warm/Cold fronts!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 175,
    text: "In Köppen's Climate Classification, what do the major capital climate letters A, B, C, D, and E represent?",
    options: [
      "A=Alpine, B=Boreal, C=Coastal, D=Desert, E=Equatorial",
      "A=Tropical humid, B=Dry/Arid (evaporation > precipitation), C=Warm temperate (mild winter), D=Continental/Cold snowy winter, E=Polar/Ice",
      "A=Arctic, B=British, C=Central, D=Dry, E=Eastern",
      "Ranked solely by wind speed"
    ],
    correctAnswer: 1,
    explanation: "Köppen codes: Af = Tropical Rainforest, Aw = Tropical Savanna (summer rain), BWh = Hot Desert, Cs = Mediterranean (dry summer), Cfb = Marine West Coast, ET = Tundra.",
    speedTactic: "Köppen: A=Tropical, B=Dry (W=Desert, S=Steppe), C=Mild Temperate, D=Severe Winter, E=Polar!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 176,
    text: "Which climatic characteristics uniquely define the MEDITERRANEAN CLIMATE (Köppen Cs — e.g., Cape Town, California, Southern Spain, Algiers)?",
    options: [
      "Annual rainfall below 100 mm",
      "Heavy rainfall throughout all twelve months",
      "Hot, dry sunny summers (under subtropical high pressure) and mild, wet winters (when Westerlies shift equatorward)",
      "Freezing winters with summer monsoons"
    ],
    correctAnswer: 2,
    explanation: "Mediterranean is the ONLY climate type globally characterized by winter rainfall and summer drought—ideal for citrus, olives, vines, and tourism.",
    speedTactic: "Mediterranean (Cs) = DRY sunny summer + WET mild winter -> Citrus, Olives, Grapes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 177,
    text: "How does the Tropical Equatorial climate (Af — Amazon, Congo Basin, Malaysia) differ from the Tropical Continental/Savanna climate (Aw — Kano, Nairobi, Llanos)?",
    options: [
      "Equatorial has high uniform temperature (~27°C, small annual range <3°C) and double-peak year-round rainfall (>2,000 mm), whereas Savanna has distinct wet summers and long dry winters with wider temperature range",
      "Equatorial has a sharp 6-month dry season",
      "Savanna has denser multilayered evergreen canopies",
      "Equatorial receives <250 mm rain yearly"
    ],
    correctAnswer: 0,
    explanation: "Equatorial climate feels like 'no seasons—hot and wet daily' (diurnal range exceeds annual range!), whereas Savanna alternates lush wet summers with parched dry winters.",
    speedTactic: "Af (Equatorial) = Year-round rain + tiny annual temp range; Aw (Savanna) = Wet summer + Dry winter!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 178,
    text: "Why are major Hot Deserts (Sahara, Atacama, Namib, Arabian, Australian Outback) concentrated mainly along western margins of continents between 15° and 30° latitude?",
    options: [
      "Because rainforests block clouds there",
      "Subtropical High Pressure belts cause descending dry, warming air; Trade Winds blow offshore (already dry); and cold offshore ocean currents (e.g., Canary, Benguela, Peru) chill air and suppress rainfall",
      "Mountains surround every desert completely",
      "Volcanoes evaporate rainfall"
    ],
    correctAnswer: 1,
    explanation: "Three desert-making engines align at ~20°–30° west coasts: descending subtropical highs + offshore dry trade winds + cold upwelling ocean currents.",
    speedTactic: "Hot Desert Causes = Subtropical High (sinking air) + Offshore Trades + Cold West-Coast Currents!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 179,
    text: "Which vegetation adaptations enable plants in the Tropical Rainforest (Selva) to thrive under intense rainfall and low forest-floor sunlight?",
    options: [
      "Dropping all leaves simultaneously in December",
      "Thick waxy leafless stems storing water",
      "Three distinct canopy tiers (emergents up to 50 m, main canopy, understorey), buttress roots supporting tall trunks, broad drip-tip leaves shedding heavy rain, and climbing lianas/epiphytes reaching light",
      "Deep taproots reaching 40 m water tables"
    ],
    correctAnswer: 2,
    explanation: "Evergreen broadleaves feature pointed 'drip tips' to shed torrential water rapidly and buttress roots to anchor shallow-rooted giants (mahogany, iroko, ebony).",
    speedTactic: "Rainforest Adaptations = Multi-layered canopy + Buttress roots + Drip-tip leaves + Lianas/Epiphytes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 180,
    text: "How do Savannah trees (e.g., baobab, acacia, shea butter) survive seasonal drought and annual dry-season bushfires?",
    options: [
      "They grow shallow wide leaves year-round",
      "They migrate underground",
      "They depend on coastal fog daily",
      "Thick fire-resistant corky bark, swollen water-storing trunks (baobab), umbrella-shaped crowns, deep taproots, thorns/small waxy leaves, and deciduous leaf-shedding in dry winter"
    ],
    correctAnswer: 3,
    explanation: "Savannah grasses turn golden-brown and dormant from underground rhizomes in the dry season while fire-hardy scattered trees conserve moisture.",
    speedTactic: "Savanna Tree Adaptations = Thick corky bark (fire) + Swollen trunks (baobab) + Deep roots + Dry-season leaf drop!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 181,
    text: "What are 'xerophytes' in desert biomes, and how do they survive prolonged moisture deficit?",
    options: [
      "Plants adapted to underwater coral reefs",
      "Drought-adapted plants (cacti, date palms, thorny acacias) with deep taproots or wide shallow roots, spines replacing leaves to cut transpiration, thick waxy cuticles, and succulent water-storing stems",
      "Tall deciduous timber hardwoods",
      "Floating aquatic ferns"
    ],
    correctAnswer: 1,
    explanation: "Every desert adaptation minimizes water loss (small/spiny stomata-protected leaves) or maximizes storage/uptake (succulence, deep roots).",
    speedTactic: "Xerophytes = Drought plants (spines, waxy cuticle, succulent stems, deep/wide roots)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 182,
    text: "Where is the Temperate Coniferous Forest (Taiga / Boreal Forest) biome located, and what commercial importance does it hold?",
    options: [
      "Southern Africa — prized for mahogany",
      "Equatorial lowlands — prized for rubber and cocoa",
      "Sub-arctic latitudes (~50°–70°N across Canada, Scandinavia, Siberia) — dominated by homogeneous softwoods (spruce, pine, fir) ideal for timber, pulp, and paper manufacturing",
      "Mediterranean coasts — prized for olive groves"
    ],
    correctAnswer: 2,
    explanation: "Unlike mixed multi-species tropical rainforests, Taiga has pure stands of single softwood species, making mechanized lumbering and paper-pulp processing highly profitable.",
    speedTactic: "Taiga (50°-70°N) = Pure softwood stands (pine/spruce/fir) -> Global pulp, paper & lumber!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 183,
    text: "Match each Temperate Grassland region with its correct continental name:",
    options: [
      "Prairies (Argentina), Pampas (USA), Steppes (South Africa), Veld (Russia)",
      "Tundra (Brazil), Llanos (Canada), Savanna (Ukraine)",
      "Selva (Australia), Maquis (Russia)",
      "Prairies (North America), Pampas (South America/Argentina), Steppes (Eurasia), Veld (South Africa), Downs (Australia)"
    ],
    correctAnswer: 3,
    explanation: "Temperate grasslands (the world's 'breadbaskets' for wheat and cattle/sheep ranching) carry classic regional names across five continents.",
    speedTactic: "Prairies=N.America; Pampas=Argentina; Steppes=Eurasia; Veld=S.Africa; Downs=Australia!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 184,
    text: "What is the 'natural greenhouse effect', and how do human activities intensify 'enhanced global warming'?",
    options: [
      "Greenhouse gases (CO₂, CH₄, H₂O vapour, N₂O) naturally let shortwave sunlight in while trapping outgoing longwave terrestrial infrared heat; burning fossil fuels, deforestation, and livestock/rice farming raise GHG concentrations, warming Earth abnormally",
      "Ozone holes heating the poles directly",
      "Volcanic ash cooling oceans permanently",
      "Solar flares burning oxygen"
    ],
    correctAnswer: 0,
    explanation: "Do not confuse Greenhouse Warming (CO₂/CH₄ trapping outgoing infrared heat in troposphere) with Ozone Depletion (CFCs destroying stratospheric O₃ blocking UV radiation)!",
    speedTactic: "Global Warming = CO₂/CH₄ trap outgoing infrared heat; Ozone Depletion = CFCs let UV rays through!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 185,
    text: "Which observable impacts are already linked to accelerating 21st-century global climate change?",
    options: [
      "Permanent cooling of equatorial oceans",
      "Global sea-level fall and expanding glaciers",
      "Melting mountain glaciers and polar ice caps, thermal expansion raising sea levels (threatening low-lying coasts like Lagos/Niger Delta), more intense heatwaves/droughts, shifting rainfall patterns, and coral bleaching",
      "Slowing of Earth's orbital period"
    ],
    correctAnswer: 2,
    explanation: "Both thermal ocean expansion and melting land ice raise global sea levels, while warmer air holds ~7% more moisture per °C, intensifying extreme floods and droughts.",
    speedTactic: "Climate Change Impacts = Rising sea levels + Glacial melt + Extreme heat/droughts/floods + Coral bleaching!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 186,
    text: "Why do 'urban heat islands' make cities like Lagos, Abuja, or Cairo noticeably warmer (2–5°C) at night than surrounding rural farmland?",
    options: [
      "Rural farms absorb more solar rays than asphalt",
      "Cities sit closer to the Sun",
      "Rural clouds block wind",
      "Dark asphalt/concrete stores daytime heat and releases it slowly at night, fewer cooling trees/evapotranspiration, tall canyon buildings trap heat/block wind, and vehicles/AC units emit waste heat"
    ],
    correctAnswer: 3,
    explanation: "Planting urban street trees, green roofs, and reflective surfaces helps cool urban microclimates.",
    speedTactic: "Urban Heat Island = Asphalt thermal storage + Concrete canyons + Less trees + Waste heat!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 187,
    text: "What causes 'acid rain', and what ecological damage does it inflict?",
    options: [
      "Industrial/vehicle emissions of sulphur dioxide (SO₂) and nitrogen oxides (NOₓ) react with atmospheric moisture to form sulphuric and nitric acids—acidifying lakes, killing fish, stunting forests, and corroding limestone statues",
      "Carbon dioxide freezing in clouds",
      "Dust storms from the Sahara",
      "Natural evaporation of pure ocean spray"
    ],
    correctAnswer: 0,
    explanation: "SO₂ + NOₓ from coal power plants and smelting travel downwind across borders before falling as acidic rain/snow.",
    speedTactic: "Acid Rain = SO₂ + NOₓ + H₂O -> Kills lake fish + Damages forests + Erodes limestone!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 188,
    text: "Why does the coastal city of Mombasa (4°S) have a much smaller annual temperature range (~4°C) than inland Timbuktu (16°N, >15°C)?",
    options: [
      "Ocean waves stop sunlight",
      "Continentality vs Maritime influence: oceans warm and cool slowly, moderating coastal air temperatures, whereas dry continental interiors heat up rapidly in summer/day and cool rapidly in winter/night",
      "Mombasa lies at 5,000 m altitude",
      "Timbuktu receives constant snow"
    ],
    correctAnswer: 1,
    explanation: "Distance from the sea ('continentality') is a major factor controlling temperature range alongside latitude, altitude, cloud cover, and ocean currents.",
    speedTactic: "Near Ocean = Maritime (moderate temps, small range); Deep Inland = Continental (extreme range)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 189,
    text: "Explain the 'Chinook' (North America) / 'Föhn' (Alps) wind phenomenon.",
    options: [
      "Cold icy blizzards descending from poles",
      "Monsoon breezes blowing off the Bay of Bengal",
      "Trade winds crossing the Atlantic",
      "Warm, dry winds descending the leeward side of mountains (warming adiabatically at ~10°C/km after losing moisture on the windward slope), rapidly melting snow ('snow-eaters')"
    ],
    correctAnswer: 3,
    explanation: "Air cools slowly as it rises wet (~5–6°C/km due to latent heat release) and warms rapidly as it descends dry (~10°C/km), arriving much warmer and drier on the leeward plain.",
    speedTactic: "Föhn / Chinook = Warm dry downslope leeward wind ('Snow-eater')!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 190,
    text: "In West Africa, what are the key meteorological characteristics and human impacts of the 'Harmattan' season (November–February)?",
    options: [
      "Cool-night/hot-day, ultra-dry, hazy NE Trade Winds carrying fine Saharan dust southward—causing cracked lips, respiratory discomfort, poor flight visibility, yet aiding harvest drying and suppressing mosquitoes/malaria",
      "Snowfall across Northern Nigeria",
      "Continuous thunder squalls daily",
      "Warm humid onshore air bringing torrential floods"
    ],
    correctAnswer: 0,
    explanation: "Originating over the Sahara high-pressure cell, the Harmattan lowers humidity sharply across West Africa—challenging aviation and health while drying cocoa/grains and reducing tropical humidity.",
    speedTactic: "Harmattan = NE Sahara Trade Wind -> Dry, dusty haze, cool nights, flight delays, drier harvests!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 191,
    text: "Why is 'tundra' vegetation (mosses, lichens, sedges, dwarf willows) treeless across northern Canada and Siberia?",
    options: [
      "Intense tropical heat burns saplings",
      "Short 2-month cool summers (<10°C warmest month), fierce freezing winds, and permanently frozen subsoil (permafrost) preventing deep root penetration and water drainage",
      "Zero winter snowfall",
      "Excessive lateritic iron pans"
    ],
    correctAnswer: 1,
    explanation: "Beneath a thin summer-thawing active layer lies rock-hard permafrost, restricting plant life to low shallow-rooted cushions hugging the warmer ground boundary layer.",
    speedTactic: "Tundra treeless = <10°C warmest month + PERMAFROST subsoil + Fierce cold winds!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 192,
    text: "If a station records monthly mean temperatures ranging between 26°C and 28°C all year and total annual rainfall of 2,400 mm peaking in April and October, which climate type does it represent?",
    options: [
      "Mediterranean (Cs)",
      "Hot Desert (BWh)",
      "Tropical Equatorial (Af) with double rainfall maxima following overhead equinox passages",
      "Tundra (ET)"
    ],
    correctAnswer: 2,
    explanation: "Two peaks (bimodal rainfall around April/May and September/October) track the twice-yearly passage of the overhead sun and ITCZ across equatorial latitudes.",
    speedTactic: "Tiny temp range (~2°C) + >2,000 mm rain + 2 peaks (Apr/Oct) = EQUATORIAL (Af)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 193,
    text: "Which global initiative, adopted at COP21 in 2015, aims to limit global average temperature rise well below 2°C (ideally 1.5°C) above pre-industrial levels?",
    options: [
      "Paris Climate Agreement",
      "Bretton Woods Accord",
      "Law of the Sea Convention",
      "Montreal Protocol"
    ],
    correctAnswer: 0,
    explanation: "Whereas the 1987 Montreal Protocol successfully phased out ozone-depleting CFCs, the 2015 Paris Agreement governs national greenhouse-gas reduction pledges (NDCs).",
    speedTactic: "1987 Montreal Protocol = Ozone/CFCs; 2015 Paris Agreement = Climate/Greenhouse gases (<1.5–2°C)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 194,
    text: "What causes 'El Niño' in the equatorial Pacific Ocean, and how does it disturb global weather?",
    options: [
      "Strengthening of polar icebergs",
      "Weakening or reversal of Pacific trade winds allows warm surface water to pool eastward toward Peru/Ecuador, suppressing cold nutrient upwelling and triggering droughts in Australia/Indonesia/Southern Africa alongside floods in coastal South America",
      "Deep ocean trenches erupting cold water",
      "Annual shifting of Earth's magnetic poles"
    ],
    correctAnswer: 1,
    explanation: "El Niño ('The Boy Child', peaking near Christmas) disrupts anchovy fisheries off Peru and shifts global precipitation teleconnections every 2–7 years.",
    speedTactic: "El Niño = Weak trade winds -> Warm East Pacific -> Peru floods + Australia/SE Asia/S.Africa droughts!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 195,
    text: "Why is 'relative humidity' (RH) highest early at dawn and lowest around mid-afternoon even if the actual water vapour content in the air stays unchanged?",
    options: [
      "Trees breathe out water only at midnight",
      "Wind blows moisture into space at noon",
      "Because warm afternoon air can hold MUCH more water vapour than cool dawn air, raising capacity without adding moisture lowers Relative Humidity (%)",
      "Barometric pressure doubles at dawn"
    ],
    correctAnswer: 2,
    explanation: "RH = (Actual moisture / Saturation capacity at that temp) × 100%. Raising temperature increases capacity -> RH falls (causing dew/mist at dawn when cooling hits 100% dew point!).",
    speedTactic: "Temp UP -> Air holds more vapour -> RH DOWN; Cool to Dew Point (100% RH) -> Condensation/Mist!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 196,
    text: "What distinguishes 'radiation fog' (common over calm river valleys on clear mornings) from 'advection fog' (common off Newfoundland or coastal Namibia)?",
    options: [
      "Advection fog occurs only in deserts",
      "Both require strong hurricane winds",
      "Radiation fog forms at high altitudes above 10 km",
      "Radiation fog forms when clear calm nights cool the ground rapidly by infrared radiation, chilling basal moist air below dew point; advection fog forms when warm moist air glides horizontally over a cold ocean current or snow surface"
    ],
    correctAnswer: 3,
    explanation: "Cold Benguela Current off Namibia and cold Labrador Current meeting the warm Gulf Stream off Newfoundland famously breed dense coastal advection fog.",
    speedTactic: "Radiation fog = Calm clear night ground cooling; Advection fog = Warm moist air moves over cold water!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 197,
    text: "Which wind speed / pressure principle explains why winds blow fast where isobars are tightly packed on a synoptic weather chart?",
    options: [
      "Closely packed isobars occur solely at the Equator",
      "Tightly packed isobars indicate a steep pressure gradient force, accelerating air rapidly from high to low pressure",
      "Close isobars indicate calm high-pressure centres",
      "Winds always blow parallel to isotherms only"
    ],
    correctAnswer: 1,
    explanation: "Like contours on a relief map showing a steep cliff, closely spaced isobars signal a steep atmospheric pressure gradient producing gale-force winds.",
    speedTactic: "Close isobars = Steep pressure gradient = FAST strong winds; Wide isobars = Gentle breeze!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 198,
    text: "Why does Mount Kilimanjaro (3°S, near the Equator) display permanent glacial snowfields above ~5,000 m despite lying in the Tropics?",
    options: [
      "Cold ocean currents reach Tanzania's highlands",
      "Volcanic ash reflects 100% of heat",
      "Altitude overrides latitude: temperature decreases at ~6.5°C per 1,000 m ascent, dropping below freezing at 5,895 m elevation",
      "East Africa experiences polar winters"
    ],
    correctAnswer: 2,
    explanation: "At 5,895 m elevation, temperature drops nearly 38°C below adjacent coastal Mombasa (~28°C -> roughly -10°C), creating vertical vegetation/climate zones from savanna to alpine ice!",
    speedTactic: "Snow on Equator (Kilimanjaro/Mt. Kenya) = ALTITUDE lapse rate (-6.5°C/km) overrides latitude!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 199,
    text: "What happens in 'Buys Ballot's Law' when you stand with your back to the wind in the Northern Hemisphere?",
    options: [
      "Low pressure lies directly behind you",
      "Pressure is equal everywhere",
      "Low pressure lies to your right",
      "Low pressure lies on your LEFT hand and high pressure on your RIGHT hand (reversed in the Southern Hemisphere)"
    ],
    correctAnswer: 3,
    explanation: "Combining pressure-gradient inflow with right-hand Coriolis deflection causes winds in Northern Hemisphere lows (cyclones) to spiral anticlockwise—leaving low pressure to your left with your back to the wind.",
    speedTactic: "Buys Ballot (Northern Hemisphere): Back to wind -> LOW pressure is on your LEFT!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 200,
    text: "In world ecosystems, what does 'ecological succession' (e.g., pioneer lichens -> grasses -> shrubs -> climax forest on bare rock) illustrate?",
    options: [
      "A predictable progressive sequence of plant and animal communities modifying microclimate and soil until a stable, self-perpetuating climax biome is reached",
      "Migration of birds across oceans",
      "Permanent soil destruction",
      "Rapid desert expansion"
    ],
    correctAnswer: 0,
    explanation: "Pioneer species weather bare rock/sand and add organic humus, gradually enabling deeper-rooted shrubs and trees to establish a balanced climax ecosystem.",
    speedTactic: "Primary Succession: Bare rock/sand -> Lichens/Moss -> Grasses -> Shrubs -> Climax Forest!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
