import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Regional Geography of Nigeria: Relief, Drainage, Climate, Agriculture, Minerals & Industries';
const TAG = LIKELY_REPEATED_TAG;

export const geographyTopic09: Question[] = [
  {
    id: 321,
    text: "What are the approximate latitudinal and longitudinal boundaries of Nigeria?",
    options: [
      "4°N–14°N and 3°E–15°E",
      "15°N–25°N and 10°W–5°E",
      "5°S–5°N and 20°E–35°E",
      "0°–10°N and 25°E–40°E"
    ],
    correctAnswer: 0,
    explanation: "Nigeria lies entirely in the Northern and Eastern Hemispheres (roughly 4°N to 14°N latitude, and 3°E to 15°E longitude), covering ~923,768 km² and bounded by Benin (W), Niger (N), Chad (NE), Cameroon (E), and Atlantic Ocean (S).",
    speedTactic: "Nigeria Coordinates = 4°N–14°N, 3°E–15°E (~923,768 km², 4 neighbours + Atlantic)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 322,
    text: "Which four major countries share international land borders with Nigeria?",
    options: [
      "Ghana, Togo, Mali, Sudan",
      "Benin (West), Niger (North), Chad (North-East), and Cameroon (East)",
      "Liberia, Senegal, Libya, Congo",
      "Ivory Coast, Burkina Faso, Gabon, Angola"
    ],
    correctAnswer: 1,
    explanation: "Remember clockwise from West: Republic of Benin (W) -> Niger (N) -> Chad (NE at Lake Chad) -> Cameroon (E) -> Gulf of Guinea / Atlantic Ocean (S).",
    speedTactic: "Nigeria Borders Clockwise: Benin (W) -> Niger (N) -> Chad (NE) -> Cameroon (E)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 323,
    text: "Which mountain peak on the Mambilla Plateau (Taraba State, near the Cameroon border) is the HIGHEST point in Nigeria?",
    options: [
      "Kufena Rock (Zaria)",
      "Idanre Hill",
      "Chappal Waddi (Mount Dimlang / Gangirwal, ~2,419 m)",
      "Shere Hills (Jos Plateau)"
    ],
    correctAnswer: 2,
    explanation: "Chappal Waddi (~2,419 m) on the Mambilla Plateau in Taraba State exceeds Shere Hills (~1,829 m) on Jos Plateau and Obudu Plateau (~1,576 m).",
    speedTactic: "Highest Peak in Nigeria = Chappal Waddi (~2,419 m) on Mambilla Plateau, Taraba!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 324,
    text: "At which historic Nigerian confluence town does the River Benue join the River Niger before flowing southward toward the Niger Delta?",
    options: [
      "Onitsha",
      "Makurdi",
      "Jebba",
      "Lokoja (Kogi State)"
    ],
    correctAnswer: 3,
    explanation: "The Niger (entering NW via Kebbi) and the Benue (entering East from Cameroon via Adamawa/Taraba/Benue) meet at Lokoja ('Confluence City').",
    speedTactic: "Niger + Benue Confluence = LOKOJA (Kogi State)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 325,
    text: "Which major Nigerian rivers form the three principal drainage basins outside the Niger–Benue main channels?",
    options: [
      "Nile, Congo, and Zambezi",
      "Lake Chad Inland Basin (Hadejia–Jama'are / Komadugu Yobe), Cross River Basin (SE), and South-Western Coastal Rivers (Ogun, Osun, Benin)",
      "Volta, Gambia, and Senegal",
      "Limpopo and Orange"
    ],
    correctAnswer: 1,
    explanation: "Notice Nigeria's Jos Plateau acts as a giant hydrological centre feeding rivers outward radially toward the Niger (Kaduna), Benue (Gongola), and Lake Chad (Hadejia–Jama'are)!",
    speedTactic: "Jos Plateau = Radial drainage hub feeding Niger (Kaduna), Benue (Gongola), and Lake Chad (Hadejia)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 326,
    text: "How does annual rainfall vary across Nigeria from south to north, and what accounts for this gradient?",
    options: [
      "Sokoto is wetter than Port Harcourt",
      "Rainfall increases northward toward Sokoto",
      "Rainfall decreases steadily northward—from >3,000 mm on the Niger Delta coast to ~1,200 mm in the Middle Belt and <500 mm in the far NE Sahel—as moist SW Atlantic Monsoon winds lose moisture inland while dry NE Harmattan lasts longer",
      "Rainfall is uniform at 1,500 mm everywhere"
    ],
    correctAnswer: 2,
    explanation: "Distance from the Atlantic Ocean and shorter duration of the northward-advancing ITCZ explain why southern states enjoy ~9–10 wet months while Maiduguri/Sokoto get only ~3–4 wet months.",
    speedTactic: "Nigeria Rainfall Gradient: Decreases SOUTH -> NORTH (>3,000 mm Coast to <500 mm Sahel)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 327,
    text: "Why is the Jos Plateau (Plateau State) noticeably cooler (mean 20–22°C) and free of tsetse flies compared with surrounding lowland Benue and Kaduna plains?",
    options: [
      "It sits on the Atlantic Ocean",
      "It receives snowfall every December",
      "Cold ocean currents reach Plateau State",
      "High altitude (~1,200–1,800 m above sea level) lowers temperatures via the atmospheric lapse rate—creating temperate-like market gardening (Irish potatoes, carrots, strawberries) and dairy cattle grazing"
    ],
    correctAnswer: 3,
    explanation: "Elevation makes Jos Plateau and Mambilla Plateau famous cool-weather havens for Irish potatoes, temperate vegetables, ranching, and tourism.",
    speedTactic: "Jos & Mambilla Plateaus = Cool ALTITUDE climate -> Irish potatoes, vegetables, dairy & tourism!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 328,
    text: "Arrange Nigeria's major natural vegetation belts in correct sequential order from the Atlantic Coast NORTHWARD to the Sahara border:",
    options: [
      "Mangrove & Freshwater Swamp -> Tropical Rainforest -> Guinea Savanna -> Sudan Savanna -> Sahel Savanna",
      "Guinea Savanna -> Sahel -> Rainforest -> Mangrove",
      "Tropical Rainforest -> Sahel -> Mangrove -> Sudan",
      "Sahel Savanna -> Sudan Savanna -> Guinea Savanna -> Tropical Rainforest -> Mangrove Swamp"
    ],
    correctAnswer: 0,
    explanation: "Tracking rainfall northward: Salt/Freshwater Swamps (Coast/Delta) -> Rainforest (South) -> Guinea Savanna (tall grass, Middle Belt) -> Sudan Savanna (short grass, Kano/Sokoto) -> Sahel (thorny scrub, Borno/Yobe).",
    speedTactic: "South -> North Vegetation: Mangrove/Swamp -> Rainforest -> Guinea -> Sudan -> Sahel!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 329,
    text: "Match Nigeria's principal cash crops to their classic ecological producing belts:",
    options: [
      "Yams = Mangrove swamps only",
      "Cocoa = Borno; Groundnuts = Delta; Oil Palm = Sokoto",
      "Cocoa = South-West (Ondo, Ogun, Osun, Oyo, Ekiti) & Cross River; Oil Palm = South-East/South-South (Imo, Abia, Akwa Ibom, Edo); Groundnuts & Cotton = Northern Sudan Savanna (Kano, Katsina, Kaduna, Zamfara)",
      "Rubber = Kebbi; Millet = Lagos"
    ],
    correctAnswer: 2,
    explanation: "Cocoa thrives on deep forest loams in SW Nigeria; Oil palm dominates humid SE/SS; Guinea/Middle Belt produces yam, sesame (beniseed), soy, rice, cassava; Sudan/Sahel produces groundnut, cotton, millet, sorghum, gum arabic.",
    speedTactic: "SW=Cocoa/Kola; SE/SS=Oil Palm/Rubber; Middle Belt=Yam/Soy/Rice; North=Groundnut/Cotton/Millet!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 330,
    text: "Which Nigerian region serves as the country's primary 'Food Basket', famous for yams, rice, soybeans, sesame (beniseed), and maize?",
    options: [
      "Lagos coastal sandbars",
      "Far North-Eastern Lake Chad dunes",
      "Mangrove creeks of Bayelsa",
      "The Middle Belt / Guinea Savanna (Benue, Nasarawa, Taraba, Niger, Kwara, Kogi)"
    ],
    correctAnswer: 3,
    explanation: "Benue State literally carries the slogan 'Food Basket of the Nation', supported by fertile Niger–Benue alluvial plains and balanced Guinea Savanna rainfall.",
    speedTactic: "Middle Belt (Benue/Niger/Taraba/Nasarawa) = Yam, Rice, Soy, Sesame ('Food Basket')!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 331,
    text: "Correctly match Nigeria's major solid minerals and fossil fuels to their classic producing locations:",
    options: [
      "Crude Oil & Gas = Niger Delta/offshore (Rivers, Bayelsa, Delta, Akwa Ibom); Coal = Enugu/Kogi; Tin & Columbite = Jos Plateau; Iron Ore = Itakpe (Kogi); Limestone = Ewekoro, Obajana, Ashaka, Calabar",
      "Limestone = Bayelsa swamps; Iron ore = Lagos",
      "Gold = Bornu dunes exclusively",
      "Coal = Sokoto; Tin = Port Harcourt; Crude Oil = Kano"
    ],
    correctAnswer: 0,
    explanation: "Remember key Nigerian mineral towns: Enugu (sub-bituminous coal), Jos (tin/columbite), Itakpe (iron ore feeding Ajaokuta/Aladja), Obajana/Ewekoro/Nkalagu/Ashaka (limestone -> cement), Zamfara/Osun/Kebbi (gold).",
    speedTactic: "Oil=Delta; Coal=Enugu; Tin/Columbite=Jos; Iron Ore=Itakpe; Limestone=Obajana/Ewekoro/Ashaka!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 332,
    text: "Why is Nigeria's crude oil ('Bonny Light', 'Forcados', 'Qua Iboe') highly prized on the international petroleum market?",
    options: [
      "Because it is solid coal",
      "Because it is 'light' (low density/high API gravity) and 'sweet' (very low sulphur content), yielding high proportions of gasoline/petrol with less refining pollution",
      "Because it comes from 6,000 m mountain peaks",
      "Because it freezes at room temperature"
    ],
    correctAnswer: 1,
    explanation: "Low-sulphur sweet light crude commands premium pricing over heavy sour crudes—and local mega-refining (such as the Dangote Refinery in Lekki, Lagos) aims to cut Nigeria's imported fuel dependence.",
    speedTactic: "Nigerian Crude = 'Light & Sweet' (low sulphur, high petrol yield)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 333,
    text: "Which trio of large Hydro-Electric Power (HEP) dams operates along the Niger–Kaduna river system in Niger State, Nigeria?",
    options: [
      "Akosombo, Aswan, and Kariba",
      "Three Gorges, Hoover, and Itaipu",
      "Oyan, Tiga, and Bakolori",
      "Kainji, Jebba, and Shiroro (recently joined by Zungeru on River Kaduna)"
    ],
    correctAnswer: 3,
    explanation: "Niger State is nicknamed Nigeria's 'Power State' because Kainji (Niger), Jebba (Niger), Shiroro (Kaduna), and Zungeru (Kaduna) supply major national grid hydroelectricity (complemented by Egbin, Afam, Sapele thermal gas plants).",
    speedTactic: "Nigeria Major HEP Dams = Kainji + Jebba (on R. Niger) + Shiroro + Zungeru (on R. Kaduna)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 334,
    text: "Which Nigerian dams are primarily multi-purpose IRRIGATION & WATER-SUPPLY reservoirs in Northern Nigeria rather than mega grid-HEP stations?",
    options: [
      "Bakolori Dam (Sokoto–Rima), Tiga & Challawa Gorge Dams (Kano/Hadejia), and Dadin Kowa Dam (Gombe)",
      "Apapa and Calabar ports",
      "Bonny LNG terminals",
      "Egbin and Afam"
    ],
    correctAnswer: 0,
    explanation: "Bakolori (Sokoto) and Tiga/Kadawa (Kano River Irrigation Project) support massive dry-season irrigated wheat, tomatoes, onions, and rice cultivation in Northern Nigeria.",
    speedTactic: "North Irrigation Dams = Bakolori (Sokoto), Tiga/Challawa (Kano), Dadin Kowa (Gombe)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 335,
    text: "Why is CEMENT MANUFACTURING widely dispersed across Ogun (Ewekoro/Ibese), Kogi (Obajana), Edo (Okpella), Cross River (Mfamosing/Calabar), and Gombe (Ashaka) rather than clustered only in Lagos?",
    options: [
      "Cement spoils overnight unless frozen",
      "Because limestone is bulky, heavy, and weight-losing during calcination (making cement factories raw-material oriented near limestone quarries), while high construction demand exists nationwide",
      "Only Gombe has electricity",
      "Lagos imports zero cement"
    ],
    correctAnswer: 1,
    explanation: "Limestone loses nearly 40% weight as CO₂ during clinker burning, pulling factories straight onto limestone deposits across Nigeria's sedimentary belts.",
    speedTactic: "Nigerian Cement Plants sit directly on LIMESTONE quarries (Obajana, Ewekoro, Ashaka, Calabar)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 336,
    text: "Identify Nigeria's four main industrial zones/axes and their dominant specializations:",
    options: [
      "Maiduguri–Yola heavy shipbuilding zone",
      "Sokoto–Gusau petrochemical zone",
      "1. Lagos–Ogun axis (Nigeria's largest: foods, beverages, plastics, pharmaceuticals, fintech, refining); 2. Kano–Kaduna axis (textiles, leather/tanning, agro-processing); 3. Port Harcourt–Aba–Onitsha axis (petrochemicals, shoes/garments, plastics, trade); 4. Abuja/Ajaokuta–Obajana central axis (construction, cement, services)",
      "Jos submarine port zone"
    ],
    correctAnswer: 2,
    explanation: "Lagos–Ogun alone accounts for over half of Nigeria's non-oil industrial output thanks to seaports, population market, and corporate headquarters.",
    speedTactic: "Nigeria Industrial Hubs: Lagos-Ogun (#1 all-round), Kano-Kaduna (agro/leather), PH-Aba-Onitsha (petrochem/footwear/plastics)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 337,
    text: "Which key challenges constrain rapid manufacturing expansion in Nigeria today?",
    options: [
      "Erratic national grid power supply (forcing reliance on costly diesel/gas generators), poor rural/interstate roads & congested port logistics, multiple taxation, and foreign-exchange pressure on imported machinery",
      "Zero mineral or agricultural raw materials",
      "Excessive snowfall blocking factories",
      "Shortage of young workers and tiny domestic market"
    ],
    correctAnswer: 0,
    explanation: "Despite Nigeria's huge >220 million domestic market and youthful workforce, high energy/logistics costs raise unit manufacturing expenses.",
    speedTactic: "Nigeria Industry Bottlenecks = Unstable Power + Bad roads/port delays + High FX/finance cost!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 338,
    text: "Trace the historical colonial Western and Eastern rail corridors in Nigeria and name the two northern terminal cities they historically served:",
    options: [
      "Abuja and Lokoja",
      "Western line: Lagos -> Ibadan -> Ilorin -> Kaduna -> Kano -> Nguru (branch to Kaura Namoda); Eastern line: Port Harcourt -> Aba -> Enugu -> Makurdi -> Kafanchan -> Jos / Maiduguri",
      "Calabar -> Sokoto and Warri -> Yola",
      "Badagry -> Damaturu"
    ],
    correctAnswer: 1,
    explanation: "Colonial narrow-gauge lines were built north–south to evacuate cocoa, tin, coal, groundnuts, and cotton to Lagos and Port Harcourt ports; modern standard-gauge projects (Lagos–Ibadan, Abuja–Kaduna, Warri–Itakpe) are upgrading them.",
    speedTactic: "Old Rail Spokes: West (Lagos->Kano/Nguru); East (PH->Enugu->Jos/Maiduguri) -> Modern Standard Gauge!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 339,
    text: "What strategic role does Nigeria's new Lekki Deep Sea Port (Lagos) play compared with older Apapa and Tin Can Island ports?",
    options: [
      "It handles strictly wooden canoes",
      "It sits inside Abuja",
      "Its 16.5 m deep draught accommodates massive post-Panamax container ships that previously had to transship abroad, easing Apapa gridlock and boosting regional West African maritime trade",
      "It handles exclusively freshwater barges"
    ],
    correctAnswer: 2,
    explanation: "Shallow channel draughts and city-centre truck congestion at Apapa long raised shipping surcharges; deepwater Lekki and Onne (Rivers) modernize Nigeria's maritime gateway.",
    speedTactic: "Lekki Deep Sea Port = Deeper 16.5 m draught (huge container vessels) + Relieves Apapa congestion!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 340,
    text: "Which Nigerian tourist destinations combine dramatic highland relief, waterfalls, or wildlife biodiversity?",
    options: [
      "Tin Can container terminal",
      "Itakpe quarry pit",
      "Apapa wharf and Ajegunle",
      "Obudu Mountain Resort (Cross River), Yankari Game Reserve (Bauchi, Wikki Warm Springs), Ikogosi Warm Springs (Ekiti), Gurara Falls (Niger), and Sukur Cultural Landscape (Adamawa UNESCO site)"
    ],
    correctAnswer: 3,
    explanation: "Nigeria's tourism geography spans cool mountain plateaus (Obudu, Jos, Mambilla), warm springs (Ikogosi, Wikki), savanna parks (Yankari, Kainji), and cultural heritage (Osun-Osogbo, Sukur).",
    speedTactic: "Key Nigeria Eco-sites: Yankari (Bauchi), Obudu (Cross River), Ikogosi (Ekiti), Gurara (Niger), Sukur (Adamawa)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 341,
    text: "What causes the 'little dry season (August break)' experienced across South-Western Nigeria (e.g., Lagos, Ibadan, Abeokuta) in late July–August?",
    options: [
      "The Harmattan blows in August",
      "The ITCZ reaches its northernmost summer limit (~20°N), placing southern Nigeria briefly under a cooler, stable, shallow-moisture maritime air layer cooled by upwelling off the Gulf of Guinea",
      "Mount Cameroon blocks August wind",
      "Atlantic tides recede completely"
    ],
    correctAnswer: 1,
    explanation: "This brief August dip creates Southern Nigeria's characteristic double-peak rainfall regime (June peak -> August break -> September/October peak), permitting two maize crops per year!",
    speedTactic: "August Break (SW Nigeria) = Bimodal rainfall (June & Sept peaks) -> Allows 2 maize harvests!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 342,
    text: "Why does the 'Niger Delta' form a classic ARCUATE (fan-shaped) delta interlaced with brackish creeks like Bonny, Forcados, Nun, and Brass?",
    options: [
      "Because the Niger River carries tiny amounts of silt",
      "Because granite cliffs block the river",
      "Because the Niger–Benue system delivers massive tropical sediment into a gentle shallow coastal bight where tidal currents spread sediments into a broad fan crossed by branching distributaries",
      "Because desert sand blows southward"
    ],
    correctAnswer: 2,
    explanation: "Arcuate deltas form convex curved shorelines outward into the sea (Niger, Nile), contrasting with elongated bird's-foot deltas (Mississippi).",
    speedTactic: "Niger Delta = ARCUATE (fan-shaped) delta fed by Niger–Benue silt & crossed by distributaries!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 343,
    text: "Which Nigerian agricultural zone is best suited for commercial RUBBER and OIL PALM plantations, and why?",
    options: [
      "Sokoto River floodplains",
      "Mambilla alpine grasslands",
      "Sahel Savanna around Maiduguri",
      "Humid Southern Forest belt (Edo, Delta, Cross River, Akwa Ibom, Imo, Ondo) offering >2,000 mm rainfall, high humidity, deep acidic loams, and no prolonged severe drought"
    ],
    correctAnswer: 3,
    explanation: "Hevea rubber and oil palm require warm humid equatorial-to-subequatorial moisture year-round (>1,800–2,000 mm rain).",
    speedTactic: "Rubber & Oil Palm = Humid Southern Rainforest/Swamp margin (>2,000 mm rain)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 344,
    text: "What major agricultural transformation made Nigeria Africa's largest producer of CASSAVA and one of the leading global producers of YAMS?",
    options: [
      "Widespread cultivation across humid South and Middle Belt smallholdings using drought-tolerant improved varieties (IITA Ibadan releases), coupled with strong staple demand for garri, fufu, starch, and pounded yam",
      "Growing tubers strictly inside greenhouses",
      "Importing frozen cassava from Europe",
      "Replacing all rice farms with wheat"
    ],
    correctAnswer: 0,
    explanation: "Research institutes like IITA (International Institute of Tropical Agriculture, Ibadan) boosted cassava yields significantly while agro-processors extract industrial starch and high-quality cassava flour.",
    speedTactic: "Nigeria = #1 global Yam & Cassava powerhouse (boosted by IITA Ibadan improved varieties)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 345,
    text: "Which ecological challenge forced massive relocation of tin-mining spoils rehabilitation around Jos Plateau?",
    options: [
      "Melting permafrost",
      "Oil pipeline explosions",
      "Open-cast paddock mining for cassiterite (tin) and columbite left vast barren red clay mounds, toxic tailings, and deep water-filled mining ponds/lakes across farmland",
      "Coastal storm surges"
    ],
    correctAnswer: 2,
    explanation: "Abandoned Jos mining paddocks later became useful dry-season irrigation ponds for market gardeners—showing creative environmental reclamation alongside afforestation.",
    speedTactic: "Jos Tin Mining Legacy = Deep quarry ponds & spoil heaps -> Reclaimed for dry-season vegetable irrigation!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 346,
    text: "How does 'derived savanna' in parts of Oyo, Ogun, Enugu, and Kogi states come into existence?",
    options: [
      "Volcanic lava burying rainforests",
      "Glacial ice scouring hills",
      "Natural desert sand blowing over the Atlantic",
      "Repeated human bush burning, logging, and shifting cultivation degrade former tropical rainforest until fire-tolerant tall grasses and scattered oil palms replace closed forest canopy"
    ],
    correctAnswer: 3,
    explanation: "Unlike climatic Guinea Savanna farther north, 'derived savanna' is an anthropogenic (human-induced) vegetation zone where rainfall could still support forest if protected from fire!",
    speedTactic: "Derived Savanna = Rainforest degraded by HUMAN farming/fire -> Grasses + Resistant oil palms!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 347,
    text: "Why is 'inland waterway dredging' of the Lower River Niger (from Baro/Lokoja to Warri/Onne) strategic for Nigeria's transport economy?",
    options: [
      "To allow heavy bulk barges carrying cement, iron ore, grain, and containers to bypass expensive road wear-and-tear between central Nigeria and Atlantic ports",
      "To replace all railways permanently",
      "To carry light passengers faster than aeroplanes",
      "To raise river salinity"
    ],
    correctAnswer: 0,
    explanation: "Bulk barge transport moves hundreds of truckloads cheaply per voyage, saving highway maintenance costs if seasonal siltation is managed.",
    speedTactic: "Lower Niger Dredging = Cheap bulk barge corridor linking Baro/Lokoja/Onitsha to Atlantic ports!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 348,
    text: "Which Nigerian river basin holds the country's largest concentration of commercial SUGARCANE and RICE irrigation estates (e.g., Bacita, Lafiagi, Kebbi/Argungu)?",
    options: [
      "Cross River mangrove creeks",
      "Fadama floodplains of the Niger, Sokoto–Rima, and Hadejia river valleys",
      "Jos rocky granite ridges",
      "Lekki sandbar"
    ],
    correctAnswer: 1,
    explanation: "'Fadama' (seasonally flooded fertile valley bottomlands) retains moisture into the dry season, anchoring Nigeria's Kebbi/Niger/Benue rice boom and sugarcane valleys.",
    speedTactic: "Fadama = Fertile seasonal river floodplains -> Nigeria's Rice, Sugarcane & Dry-season veggie belt!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 349,
    text: "What geological boundary separates Nigeria's older Pre-Cambrian Basement Complex highlands (e.g., Western Uplands, North-Central Jos Plateau, Eastern Highlands) from the younger Sedimentary Basins?",
    options: [
      "Sedimentary rocks cover 100% of Nigeria",
      "Volcanic basalt covers all of Lagos",
      "Only coastal beaches",
      "Crystalline igneous/metamorphic shields (granites, gneisses, migmatites) occupy roughly half of Nigeria—hosting tin, gold, iron ore, and inselbergs—while Cretaceous-to-Recent sedimentary basins (Niger Delta, Benue Trough, Sokoto, Chad) hold oil, gas, coal, and limestone"
    ],
    correctAnswer: 3,
    explanation: "Knowing Nigeria's geology predicts its minerals instantly: Basement Complex = metallic ores/quarry stone/inselbergs; Sedimentary Basins = oil/gas/coal/limestone/artesian water!",
    speedTactic: "Nigeria Geology Rule: Basement Complex = Metals/Inselbergs; Sedimentary Basins = Oil/Gas/Coal/Limestone!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 350,
    text: "Why is 'mixed cropping / intercropping' (e.g., planting maize, cassava, melon/egusi, and okra together on small plots) widely favoured by smallholder farmers across Southern Nigeria?",
    options: [
      "Different root depths and harvest times maximize land use, melon leaves suppress weeds and retain soil moisture, legumes fix nitrogen, and crop diversity insures against total failure from pests or erratic rain",
      "It eliminates the need for weeding completely",
      "It prevents sunlight from reaching any crop",
      "It requires giant combine harvesters"
    ],
    correctAnswer: 0,
    explanation: "Traditional polyculture smartly mimics ecological diversity—spreading harvest calendars and family food security.",
    speedTactic: "Intercropping benefits = Weed shade (melon) + Risk insurance + Staggered harvests + Better soil cover!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 351,
    text: "What major coastal environmental problem threatens Victoria Island, Kuramo, and Lekki shorelines in Lagos State?",
    options: [
      "Glacial ice scouring",
      "Severe Atlantic wave/coastal erosion and sea-level rise aggravated by harbour breakwaters, sand mining, and low-lying barrier-beach topography (mitigated partly by Eko Atlantic's 'Great Wall of Lagos' revetment)",
      "Volcanic lava flows",
      "Desert dune advance"
    ],
    correctAnswer: 1,
    explanation: "Eastward longshore drift blocked by Apapa harbour moles historically starved Victoria Island beaches of sand, triggering dramatic shoreline retreat.",
    speedTactic: "Lagos Coastal Erosion = Strong Atlantic waves + Harbour mole drift disruption + Low sandbar!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 352,
    text: "Which Nigerian state leads nationwide in commercial KOLA NUT production alongside large cocoa and poultry sectors?",
    options: [
      "Borno State",
      "Zamfara State",
      "Ogun State (notably Sagamu/Ijebu/Remo belt, plus Osun & Oyo)",
      "Yobe State"
    ],
    correctAnswer: 2,
    explanation: "Ogun and Osun produce kola nuts largely consumed across Northern Nigeria—exemplifying vibrant North–South domestic agricultural trade (cattle, onions, tomatoes southward <-> kola, palm oil, gari northward)!",
    speedTactic: "South-North Domestic Trade = North sends cattle/onions/grains South; South sends kola/palm oil/gari North!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 353,
    text: "Why are 'tsetse flies' (Glossina) a major historical determinant of livestock geography in Nigeria?",
    options: [
      "They transmit animal trypanosomiasis (nagana) across humid Southern rainforests and wooded Guinea valleys—concentrating over 85% of Nigeria's zebu cattle in the drier tsetse-free Sudan/Sahel North",
      "They only attack goats in Kano",
      "They kill millet crops",
      "They thrive only in snow"
    ],
    correctAnswer: 0,
    explanation: "Only smaller trypano-tolerant breeds (like Muturu and N'Dama) survive humid southern pastures without veterinary care, explaining why cattle ranching concentrates in the North and Jos/Mambilla plateaus.",
    speedTactic: "Tsetse Fly (Nagana) -> Limits Southern cattle -> Concentrates herds in Sudan/Sahel North & Plateaus!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 354,
    text: "Which Nigerian city is famous as West Africa's historic trans-Saharan commercial hub and today leads Northern Nigeria in leather tanning, textiles, groundnut oil milling, and plastics?",
    options: [
      "Warri",
      "Kano",
      "Calabar",
      "Uyo"
    ],
    correctAnswer: 1,
    explanation: "Kano's historic walled-city trade routes, dense close-settled agricultural hinterland, railway terminus, and international airport anchor Northern Nigeria's commercial economy.",
    speedTactic: "Kano = Northern commercial capital (Leather/Tanneries, Textiles, Agro-trade hub)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 355,
    text: "What gives 'Onitsha' and 'Aba' their distinctive commercial identities in Eastern Nigeria?",
    options: [
      "Large-scale wheat farming",
      "Deep ocean tanker berths",
      "Onitsha sits strategically at the Niger Bridge gateway hosting one of West Africa's largest wholesale markets (Main Market), while Aba is renowned for indigenous SME manufacturing of footwear, leather goods, and garments ('Made-in-Aba')",
      "Crude oil drilling inside city halls"
    ],
    correctAnswer: 2,
    explanation: "Aba's Ariaria artisanal footwear/garment cluster and Onitsha's river-bridge distribution reach across Nigeria and neighbouring Central/West African markets.",
    speedTactic: "Onitsha = Niger Bridge wholesale trade gateway; Aba = Indigenous footwear/garment SME hub!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 356,
    text: "Which statement accurately describes the 'Mambilla Hydro-Electric Power Project' proposed on the Donga River in Taraba State?",
    options: [
      "A wind farm in Sokoto",
      "A coastal tidal barrage in Lagos",
      "A coal-fired station in Enugu",
      "A high-head plateau hydro scheme designed to exploit steep elevation drops off the Mambilla Plateau to generate over 3,000 MW of clean baseload power"
    ],
    correctAnswer: 3,
    explanation: "High plateau elevation plus heavy orographic rainfall along the eastern highlands offer Nigeria's largest untapped hydroelectric potential.",
    speedTactic: "Mambilla Plateau (Taraba) = Highest plateau + Steep drop -> Massive potential HEP!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 357,
    text: "Why is 'solid-mineral diversification' (mining barite, lithium, gold, bitumen, iron ore, and limestone) prioritized in Nigeria's current economic planning?",
    options: [
      "Crude oil reserves have zero value globally",
      "To reduce over-dependence on volatile crude oil revenues (~80–90% of export earnings), curb illegal artisanal mining losses, create rural industrial jobs, and supply domestic manufacturers",
      "To replace agriculture completely",
      "Because Nigeria has no petroleum"
    ],
    correctAnswer: 1,
    explanation: "Nasarawa/Kogi/Oyo lithium, Ondo bitumen, Ebonyi lead-zinc, and Itakpe iron ore position Nigeria for industrial & clean-energy supply chains if formalized sustainably.",
    speedTactic: "Solid Minerals Diversification = Less oil-price vulnerability + Industrial raw inputs + Formalized jobs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 358,
    text: "What differentiates Nigeria's 'Coastal Creeks & Lagoons' waterway (Lagos–Ogun–Ondo–Delta–Rivers) from the seasonal Upper Benue River?",
    options: [
      "The Upper Benue flows directly into the Mediterranean",
      "Coastal lagoons freeze in January",
      "Sheltered coastal lagoons and delta creeks remain navigable year-round for boats/ferries due to tidal replenishment and high rainfall, whereas the Upper Benue fluctuates sharply between rainy flood peak and dry-season sandbanks",
      "Coastal lagoons dry out in August"
    ],
    correctAnswer: 2,
    explanation: "Lagos ferry corridors increasingly tap these sheltered year-round lagoons to ease notorious highway traffic gridlock.",
    speedTactic: "Lagos/Delta Creeks = Navigable year-round (mass ferry transit); Upper Benue = Highly seasonal!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 359,
    text: "Which Nigerian upland area features distinctive granite dome inselbergs and historic Yoruba hilltop refuge sites (listed on UNESCO's tentative cultural/natural heritage roster)?",
    options: [
      "Sokoto limestone plains",
      "Lake Chad mudflats",
      "Bonny Island sandspit",
      "Idanre Hills (Ondo State) and Olumo Rock (Abeokuta, Ogun State)"
    ],
    correctAnswer: 3,
    explanation: "Basement Complex granite plutons weathered by exfoliation into steep inselbergs served as natural fortresses during 19th-century wars and now anchor cultural heritage tourism.",
    speedTactic: "Granite Inselberg Heritage = Idanre Hills (Ondo) + Olumo Rock (Abeokuta) + Zuma Rock (Niger)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 360,
    text: "Why is 'irrigation agriculture' (using Fadama boreholes, drip systems, and river-basin canals) becoming critical even in Nigeria's Middle Belt and North?",
    options: [
      "To enable year-round double/triple cropping during the long 5–8 month dry season, cushion irregular rainfall onset caused by climate change, and boost high-value vegetable/rice harvests",
      "Because rainy season crops need zero sunlight",
      "Because rivers evaporate instantly in July",
      "To flood cocoa plantations"
    ],
    correctAnswer: 0,
    explanation: "Expanding dry-season irrigation converts under-utilized rural labour months into profitable harvests while stabilizing national food prices.",
    speedTactic: "Dry-Season Irrigation = Multi-cropping + Climate resilience against erratic rains + Year-round farm income!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  }
];
