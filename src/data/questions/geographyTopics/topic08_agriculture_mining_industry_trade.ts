import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Economic Geography: Agriculture, Mining, Manufacturing, Transport & International Trade';
const TAG = LIKELY_REPEATED_TAG;

export const geographyTopic08: Question[] = [
  {
    id: 281,
    text: "Distinguish between 'intensive agriculture' and 'extensive agriculture' with a correct example of each.",
    options: [
      "Both prohibit machinery",
      "Intensive uses vast prairies with sparse labour; Extensive uses tiny plots with heavy inputs",
      "Intensive applies high labour/capital/fertilizer per hectare on small plots for high yield per acre (e.g., Asian wet-paddy rice, Dutch greenhouses); Extensive spreads low inputs over vast landholdings for high yield per worker (e.g., Canadian Prairies wheat, Australian sheep stations)",
      "Extensive farms exist only inside cities"
    ],
    correctAnswer: 2,
    explanation: "Note the metric: Intensive maximizes output per UNIT OF LAND; Extensive maximizes output per WORKER via mechanization over huge tracts.",
    speedTactic: "Intensive = High yield per HECTARE (small plot, e.g. rice); Extensive = Huge acreage + tractors (Prairies)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 282,
    text: "Why is 'bush fallowing / shifting cultivation' ecologically sustainable ONLY when population density is low?",
    options: [
      "Because ashes poison soil forever",
      "Because fire adds synthetic nitrates",
      "Because hoes plough two metres deep",
      "Long 10–15 year forest fallow periods allow natural regrowth to restore organic humus and soil nutrients before re-clearing—whereas rising population shortens fallows to 1–3 years, exhausting soil fertility"
    ],
    correctAnswer: 3,
    explanation: "Population pressure across West Africa has largely compressed traditional long bush fallows into continuous cropping, requiring fertilizers or agroforestry.",
    speedTactic: "Shifting Cultivation fails under high population because FALLOW periods become too short to restore soil!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 283,
    text: "Which five features characterize commercial PLANTATION AGRICULTURE (e.g., rubber in Liberia/Edo, oil palm in Malaysia/Cross River, tea in Kenya)?",
    options: [
      "Large monoculture estates, heavy foreign/corporate capital investment, hired wage labour, scientific research/processing on site, and export orientation",
      "Seasonal nomadic herding across deserts",
      "Greenhouse tulip production in winter",
      "Tiny scattered plots, hoes only, mixed subsistence crops, zero capital"
    ],
    correctAnswer: 0,
    explanation: "Because perishable tree crops (oil palm bunches, rubber latex, tea leaves) need quick processing, plantations integrate estates with on-site mills.",
    speedTactic: "Plantation = Monoculture estate + High capital + Wage labour + On-site mill + Export!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 284,
    text: "What is 'mixed farming', and why is it widely practiced across Western Europe and North-Eastern USA?",
    options: [
      "Growing three different vegetables only",
      "Integrating arable crop cultivation and livestock rearing on the SAME farm so crop residues feed animals while animal manure fertilizes soils—spreading financial risk year-round",
      "Farming on steep terraced mountains only",
      "Renting land to nomadic herders"
    ],
    correctAnswer: 1,
    explanation: "Mixed farming creates a mutually supportive nutrient loop and steady income across seasons, unlike risky single-crop monoculture.",
    speedTactic: "Mixed Farming = Crops + Livestock on SAME farm (manure <-> fodder synergy)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 285,
    text: "What is 'market gardening / truck farming' (e.g., around Jos Plateau, Lagos peri-urban wetlands, and Western Europe), and where does it locate?",
    options: [
      "Raising beef cattle 2,000 km from railways",
      "Growing millet in arid Sahara oases",
      "Logging softwood timber in Siberia",
      "Intensive cultivation of high-value perishable vegetables, fruits, and flowers located close to major urban markets and fast highways/airports"
    ],
    correctAnswer: 3,
    explanation: "Because tomatoes, lettuce, and cut flowers spoil fast, proximity to urban consumers (or cold-chain airfreight, like Kenyan roses to Europe) is crucial.",
    speedTactic: "Market Gardening = Perishable veggies/fruits/flowers -> Locate near URBAN MARKETS & fast transport!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 286,
    text: "Why is 'dairy farming' heavily concentrated in moist cool-temperate regions such as Denmark, the Netherlands, New Zealand, and the US Great Lakes belt?",
    options: [
      "Cool humid summers support lush nutritious pasture grasses, temperate climates minimize tropical cattle diseases, and dense urban/refrigerated transport markets buy fresh milk, butter, and cheese",
      "Dry savanna grasses yield the highest daily milk",
      "Tsetse flies boost milk output",
      "Cows prefer desert heat"
    ],
    correctAnswer: 0,
    explanation: "Compare New Zealand's year-round mild maritime pastures and Denmark's cooperative creameries, whereas tsetse flies and seasonal drought limit large-scale dairy in humid lowland West Africa.",
    speedTactic: "Dairy Belt Needs = Cool moist grass + Disease-free climate + Refrigerated market access!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 287,
    text: "In mining geography, when is 'open-cast (strip) mining' preferred over 'deep shaft (underground) mining'?",
    options: [
      "When mineral seams lie 1,500 m underground",
      "When mineral deposits (like Jos tin, Enugu/Ruhr shallow coal, or granite/limestone quarries) lie close to the surface beneath thin overburden—making excavation cheaper, safer, and easier to mechanize",
      "Only when extracting natural gas",
      "Only underwater"
    ],
    correctAnswer: 1,
    explanation: "Deep shaft mining is far costlier and riskier (gas explosions, roof collapse, ventilation), justified only when deep veins are exceptionally rich (e.g., Witwatersrand gold in South Africa).",
    speedTactic: "Shallow seam -> OPEN-CAST (cheaper, scars landscape); Deep rich vein -> SHAFT MINING!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 288,
    text: "According to Alfred Weber's Industrial Location Theory, where should a 'weight-losing (bulk-reducing)' manufacturing industry locate to minimize transport cost?",
    options: [
      "Inside the distant consumer city",
      "Equidistant between two oceans",
      "Close to the RAW MATERIAL source (e.g., iron & steel smelting, sugar cane milling, sawmilling, cement works), because bulky waste is removed before shipping lighter finished goods",
      "Strictly at federal capitals"
    ],
    correctAnswer: 2,
    explanation: "Conversely, 'weight-gaining' industries (soft-drink bottling adding heavy local water, bakeries, furniture assembly) locate close to the MARKET!",
    speedTactic: "Weight-LOSING (sugar/steel/cement) -> Raw Material; Weight-GAINING (drinks/bread) -> Market!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 289,
    text: "What is a 'footloose industry' (e.g., software engineering, microelectronics assembly, garment design)?",
    options: [
      "An industry using lightweight, high-value, non-perishable components whose transport costs are tiny—allowing flexible location near skilled labour, universities, or pleasant amenities rather than mines",
      "Shipbuilding at deep harbours",
      "Quarrying crushed granite",
      "Heavy blast-furnace steel smelting"
    ],
    correctAnswer: 0,
    explanation: "Silicon Valley, Bengaluru, and Lagos' Yaba tech cluster thrive on skilled talent, fibre connectivity, and agglomeration economies rather than coal or iron ore.",
    speedTactic: "Footloose Industry = High value/low weight -> Locates near SKILLED TALENT & tech hubs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 290,
    text: "Why do firms in related industries frequently cluster in the same industrial estate or city (e.g., Ikeja/Agbara in Lagos, Ruhr in Germany, Toyota City in Japan)?",
    options: [
      "To increase electricity shortages",
      "To enjoy 'agglomeration economies'—shared skilled labour pools, specialized component suppliers, bulk transport infrastructure, research links, and lower unit costs",
      "To pay higher land rents deliberately",
      "To avoid customers"
    ],
    correctAnswer: 1,
    explanation: "Industrial inertia also explains why older belts (e.g., Sheffield cutlery, Lancashire textiles/engineering) endure even after local coal/iron runs out, thanks to entrenched skills and infrastructure.",
    speedTactic: "Clustering = AGGLOMERATION ECONOMIES (shared skills, suppliers, utilities)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 291,
    text: "Compare the primary advantages and limitations of RAIL, ROAD, WATER, AIR, and PIPELINE transport.",
    options: [
      "Air transport is cheapest for iron ore",
      "Water transport offers fastest door-to-door delivery",
      "Road = flexible door-to-door short/medium hauls; Rail = economical for heavy bulky land cargo over long distances; Ocean/Water = cheapest per tonne-km for intercontinental bulk trade (though slowest); Air = fastest for urgent/high-value/perishable goods; Pipeline = continuous leak-proof transport of liquids/gases",
      "Pipelines carry bulky coal blocks easily"
    ],
    correctAnswer: 2,
    explanation: "Matching cargo weight, urgency, and distance to mode explains why crude oil uses pipelines/tankers, coal uses rail/barges, flowers/microchips use air, and retail groceries use trucks.",
    speedTactic: "Cheapest global bulk = WATER; Heavy land long-haul = RAIL; Door-to-door = ROAD; Urgent = AIR; Fluid = PIPELINE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 292,
    text: "Why are 'break-of-bulk' locations (where cargo transfers between modes, e.g., ocean ship to rail/road at seaports like Apapa/Tin Can, Rotterdam, or Singapore) prime sites for manufacturing?",
    options: [
      "Because port land is deserted",
      "Because ships only dock once a year",
      "Because workers refuse to load trucks there",
      "Processing imported raw materials right at the port avoids double handling charges—making ports natural hubs for flour mills, oil refineries, and petrochemicals"
    ],
    correctAnswer: 3,
    explanation: "That explains why major refineries, flour mills, and assembly plants cluster around Lagos/Port Harcourt seaports and Rotterdam.",
    speedTactic: "Break-of-bulk (Seaport/Rail junction) -> Avoids double unloading cost -> Ideal for refineries/mills!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 293,
    text: "What are the main obstacles hindering large-scale inland water navigation along many African rivers (like the Congo, Zambezi, or Upper Niger) compared with Europe's Rhine?",
    options: [
      "African rivers freeze solid for 6 months",
      "Waterfalls, rapids, and cataracts descending plateau edges (e.g., Livingstone Falls, Kainji rapids), wide seasonal water-level drops in dry season, floating water hyacinth weeds, and silted sandbars",
      "Absence of ports on the Rhine",
      "Excessive canal locks in Africa"
    ],
    correctAnswer: 1,
    explanation: "Africa's plateau-stepped relief creates spectacular HEP potential at waterfalls while blocking continuous deep-draught river shipping from sea to interior.",
    speedTactic: "African River Navigation Limits = Waterfalls/Rapids (plateau steps) + Dry-season low water + Silt/Weeds!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 294,
    text: "Why does international trade arise primarily between nations according to David Ricardo's principle of Comparative Advantage?",
    options: [
      "Because every country produces identical surpluses",
      "To eliminate maritime shipping",
      "Unequal distribution of natural resources, climates, soils, and technological/labour skills makes it mutually beneficial for countries to specialize in goods they produce at lowest opportunity cost and trade for others",
      "Because tariffs make goods free"
    ],
    correctAnswer: 2,
    explanation: "West Africa exports cocoa, petroleum, and sesame while temperate industrial nations export machinery, pharmaceuticals, and wheat—though over-reliance on raw primary exports exposes developing nations to price swings!",
    speedTactic: "Trade Drivers = Different climates/minerals/skills -> Specialize & exchange (Comparative Advantage)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 295,
    text: "Why do many African economies suffer from unfavourable 'terms of trade' when exporting unprocessed primary commodities (raw cocoa beans, crude oil, raw ores)?",
    options: [
      "Foreign buyers pay in barter",
      "Raw crops weigh less than finished chocolate",
      "Raw materials always sell for higher prices than finished goods",
      "Raw commodity prices fluctuate wildly and rise slower globally than expensive imported manufactured machinery, refined fuel, and electronics—draining foreign exchange and local jobs"
    ],
    correctAnswer: 3,
    explanation: "Adding local value—refining crude locally (e.g., Dangote Refinery), processing cocoa into butter/chocolate, and light manufacturing—retains value and jobs domestically.",
    speedTactic: "Unfavourable Terms of Trade = Cheap volatile raw exports vs Costly manufactured imports -> Add local value!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 296,
    text: "Which economic sector comprises retail trade, banking, tourism, healthcare, education, and IT consulting rather than farming or factory assembly?",
    options: [
      "Tertiary (and Quaternary knowledge) sector",
      "Extractive sector",
      "Primary sector",
      "Secondary sector"
    ],
    correctAnswer: 0,
    explanation: "Economic sectors: Primary (extract raw nature: farming/mining/fishing) -> Secondary (manufacturing/construction) -> Tertiary (services) -> Quaternary (research/IT/high-level data).",
    speedTactic: "Primary = Extract; Secondary = Manufacture; Tertiary = Services; Quaternary = R&D/IT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 297,
    text: "What major geographic benefit do the Suez Canal and Panama Canal deliver to global maritime trade?",
    options: [
      "They raise ocean salinity",
      "They generate hydroelectricity only",
      "They dramatically slash intercontinental sailing distances, fuel costs, and voyage times by linking oceans/seas directly (Suez: Mediterranean–Red Sea bypassing Cape of Good Hope; Panama: Atlantic–Pacific bypassing Cape Horn)",
      "They carry crude oil exclusively by rail"
    ],
    correctAnswer: 2,
    explanation: "For example, the Suez Canal cuts London–Mumbai voyage distance by roughly 40% compared with sailing around Southern Africa.",
    speedTactic: "Suez = Med–Red Sea (saves Africa detour); Panama = Atlantic–Pacific (saves S. America detour)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 298,
    text: "What physical conditions favour locating a major Hydro-Electric Power (HEP) dam (such as Kainji Dam in Nigeria or Akosombo Dam in Ghana)?",
    options: [
      "Meandering delta mudflats",
      "Tidal lagoons",
      "Flat dry sandy plain with seasonal dry wadis",
      "Steep natural gradient/waterfall (head of water), reliable year-round river volume, narrow rocky gorge for cheap strong dam wall, impermeable bedrock foundation to prevent seepage, and large nearby power demand"
    ],
    correctAnswer: 3,
    explanation: "A narrow gorge of hard crystalline basement rock minimizes concrete cost while maximizing reservoir depth behind the dam.",
    speedTactic: "HEP Needs = Narrow hard-rock gorge + Steep drop (head) + Steady water volume + Electricity market!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 299,
    text: "What economic risks face developing countries that practice 'import-substitution industrialization' behind steep tariff walls without improving power or transport?",
    options: [
      "High domestic production costs, heavy reliance on imported spare parts/machinery, uncompetitive sheltered monopolies, and sluggish export growth",
      "Surplus foreign currency overnight",
      "Instant world export dominance",
      "Zero unemployment immediately"
    ],
    correctAnswer: 0,
    explanation: "Sustainable industrialization requires reliable electricity, skilled technical training, competitive quality, and regional market integration (such as AfCFTA).",
    speedTactic: "Healthy Industrialization needs Reliable Power + Transport + Skills + Competitive Regional Markets!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 300,
    text: "Which renewable energy sources are expanding fastest in modern Africa to supplement erratic grid hydro/thermal electricity?",
    options: [
      "Anthracite coal and whale oil",
      "Solar photovoltaic (PV) mini-grids/farms (abundant Sahel/savanna sunshine), geothermal power (Kenya's Rift Valley), and wind farms (Morocco, Ethiopia, Kenya)",
      "Tidal glaciers",
      "Fuelwood charcoal"
    ],
    correctAnswer: 1,
    explanation: "Kenya already derives a huge share of baseload electricity from Rift Valley geothermal steam, while solar mini-grids increasingly electrify off-grid Nigerian clinics and markets.",
    speedTactic: "Africa Clean Energy Leaders = Solar PV (Sahel/Nigeria) + Geothermal (Kenya Rift) + Wind (Morocco/Kenya)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 301,
    text: "How does 'ecotourism' (e.g., Obudu Mountain Resort, Yankari Game Reserve, Serengeti, Rwanda gorilla parks) differ from mass conventional tourism?",
    options: [
      "It allows commercial trophy hunting of endangered species",
      "It excludes local guides",
      "It builds giant skyscrapers inside wetlands",
      "Low-impact, nature-based travel focused on conserving wildlife habitats, educating visitors, and channeling revenue directly to local host communities"
    ],
    correctAnswer: 3,
    explanation: "When local villages earn tangible income from protecting wildlife and forests, poaching declines naturally.",
    speedTactic: "Ecotourism = Conservation + Low footprint + Local community economic benefit!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 302,
    text: "In Von Thünen's Agricultural Location Model around an isolated central city, why do perishable vegetables and dairy locate in the innermost ring while extensive ranching locates in the outermost ring?",
    options: [
      "Perishability and high transport cost per km give market gardening/dairy the steepest bid-rent near the city, whereas live cattle can walk or travel cheaply from distant low-rent outer zones",
      "Farmers dislike cities",
      "Cows cannot walk on roads",
      "Outer zones have richer soil automatically"
    ],
    correctAnswer: 0,
    explanation: "Classic Von Thünen rings outward: 1. Market gardening & Dairy -> 2. Forestry (heavy bulky firewood/timber in 1826) -> 3. Intensive grain crops -> 4. Extensive livestock ranching.",
    speedTactic: "Von Thünen: Inner = Perishable/High-transport (Dairy/Veggies); Outer = Low-rent extensive (Ranching)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 303,
    text: "What was the 'Green Revolution' in global agriculture during the 1960s–1980s, and what environmental criticism did it face?",
    options: [
      "Banning all irrigation worldwide",
      "Introduction of high-yielding variety (HYV) dwarf wheat/rice seeds plus synthetic fertilizers, pesticides, and irrigation—preventing Asian famine, yet raising input costs for poor smallholders and causing chemical runoff/salinization",
      "Returning all farms to wooden ploughs",
      "Planting only oak trees"
    ],
    correctAnswer: 1,
    explanation: "India, Mexico, and Southeast Asia multiplied grain yields rapidly, though modern sustainable intensification seeks stress-tolerant seeds with soil-friendly practices.",
    speedTactic: "Green Revolution = HYV seeds + Fertilizer + Irrigation -> Boosted Asian food vs Debt/Chemical runoff!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 304,
    text: "Which factor MOST explains why containerization revolutionized global maritime shipping and seaport design?",
    options: [
      "Containers float across oceans without ships",
      "Only oil travels in containers",
      "Standardized steel intermodal containers allow mechanized cranes to transfer cargo seamlessly between ship, train, and truck—cutting port turnaround times, theft, and labour costs dramatically",
      "Containers are heavier than ships"
    ],
    correctAnswer: 2,
    explanation: "Before containerization, unloading general cargo took weeks; today massive container gantries (such as at Lekki Deep Sea Port) handle thousands of TEUs swiftly.",
    speedTactic: "Containerization = Standardized intermodal boxes -> Fast ship-rail-truck transfer + Lower theft/cost!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 305,
    text: "What is 'free trade zone / export processing zone (EPZ)' policy (such as Calabar FTZ or Lekki Free Trade Zone) designed to attract?",
    options: [
      "Foreign and domestic manufacturing investment—offering duty-free machinery/raw-material imports, tax holidays, and streamlined customs to boost exports and employment",
      "Subsidizing imported luxury cars",
      "Domestic food taxes",
      "Closing seaports to foreign ships"
    ],
    correctAnswer: 0,
    explanation: "Special economic zones cluster reliable power, roads, and customs incentives to jump-start export manufacturing.",
    speedTactic: "Free Trade Zone (Calabar/Lekki) = Duty/tax incentives + Infra cluster -> Attract export industry!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 306,
    text: "Why is 'cold-chain logistics' (refrigerated trucks, packhouses, cargo jets) essential for African horticultural exports like Kenyan flowers or Nigerian mangoes/peppers?",
    options: [
      "It turns fruits into dried grains",
      "Keeping fresh produce at controlled low temperatures immediately from harvest to European supermarkets slows spoilage and preserves export quality",
      "It doubles transport weight",
      "It eliminates customs inspections"
    ],
    correctAnswer: 1,
    explanation: "Post-harvest losses exceed 30–40% for tropical perishables without cold storage and rapid air/reefer links.",
    speedTactic: "Cold Chain = Unbroken refrigeration farm -> port/airport -> Cut post-harvest spoilage!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 307,
    text: "What is the purpose of the African Continental Free Trade Area (AfCFTA) launched to boost intra-African trade?",
    options: [
      "To replace all African currencies with the Euro",
      "To limit maritime shipping",
      "To progressively eliminate tariffs and non-tariff barriers across African Union member states—creating a massive single continental market that encourages value-added industrialization",
      "To ban all African exports to Asia"
    ],
    correctAnswer: 2,
    explanation: "Historically intra-African trade sat around ~15% compared with >60% inside Europe; AfCFTA enables scale economies for African manufacturers.",
    speedTactic: "AfCFTA = Continental single market cutting tariffs -> Boosts intra-African industrial trade!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 308,
    text: "Why is 'aquaculture (fish farming)' expanding rapidly in Southern Nigeria and Asia alongside traditional marine fishing?",
    options: [
      "Wild fish cannot reproduce",
      "Oceans have zero salt left",
      "Pond fish require zero feed",
      "Overfishing and oil/plastic pollution have depleted wild stocks, whereas controlled catfish/tilapia ponds yield predictable protein close to urban markets year-round"
    ],
    correctAnswer: 3,
    explanation: "Small-scale earthen and concrete catfish ponds supply steady affordable protein and youth jobs across Lagos, Ogun, Oyo, and Delta states.",
    speedTactic: "Aquaculture boom = Wild stock depletion + Fast year-round urban protein supply!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 309,
    text: "Which mineral resource group represents NON-METALLIC industrial minerals rather than metallic ores?",
    options: [
      "Iron ore, bauxite, copper, tin",
      "Limestone, marble, gypsum, kaolin, phosphate, and barite",
      "Gold, zinc, lead, columbite",
      "Nickel, chrome, platinum"
    ],
    correctAnswer: 1,
    explanation: "Metallic ores (iron, bauxite/aluminium, cassiterite/tin, copper) contrast with non-metallic industrial minerals (limestone for cement, kaolin for ceramics, phosphate for fertilizers).",
    speedTactic: "Non-metallic = Limestone, Gypsum, Kaolin, Phosphate (Cement/Fertilizer); Metallic = Fe, Al, Sn, Cu!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 310,
    text: "What distinguishes 'balance of trade' from 'balance of payments' in international economic geography?",
    options: [
      "Both ignore imports completely",
      "Balance of payments counts only gold bars",
      "Balance of trade compares ONLY visible merchandise exports vs imports, whereas balance of payments records ALL financial transactions (visible goods + invisible services like shipping/tourism + capital investments/remittances)",
      "Balance of trade includes foreign loans"
    ],
    correctAnswer: 2,
    explanation: "Remittances from diaspora Nigerians and digital/financial services count in the broader Balance of Payments, not merely merchandise Balance of Trade.",
    speedTactic: "Balance of TRADE = Visible goods only; Balance of PAYMENTS = Goods + Services + Capital flows!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 311,
    text: "Why does the location of modern 'heavy steelworks' (e.g., Japan's coastal mills, Port Harcourt/Onne coastal hubs) often favour DEEP SEAPORTS rather than inland mines?",
    options: [
      "Seawater powers blast furnaces directly",
      "Steel requires seawater for melting",
      "Inland cities lack workers",
      "When both iron ore and coking coal must be imported by bulk carrier ships from overseas (Australia, Brazil), coastal ports eliminate expensive inland rail haulage"
    ],
    correctAnswer: 3,
    explanation: "Historically steel hugged coalfields (Ruhr, Pittsburgh); modern import-dependent steelworks hug deepwater coasts (Japan, South Korea, coastal Europe).",
    speedTactic: "Modern imported-ore steel mills -> DEEP SEAPORTS (cuts inland transshipment cost)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 312,
    text: "What key factor drives the global growth of 'quinary/quaternary' remote digital services (outsourced software, fintech, data analytics) in cities like Lagos, Nairobi, and Bengaluru?",
    options: [
      "High-speed submarine fibre-optic internet cables, English proficiency, large pools of tech-literate youth, and lower operating/wage costs than Western hubs",
      "Proximity to limestone quarries",
      "Heavy rainfall",
      "Access to navigable canals"
    ],
    correctAnswer: 0,
    explanation: "Coastal fibre landings in Lagos and Mombasa connected African tech hubs directly to global cloud and fintech markets.",
    speedTactic: "Tech/Fintech hub drivers = Fibre-optic internet + Skilled STEM youth + Language/Time-zone advantage!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 313,
    text: "What is 'value-added agro-processing', and why is it crucial to Nigerian agriculture?",
    options: [
      "Importing canned food from Europe",
      "Leaving crops unharvested",
      "Transforming raw crops into processed packaged goods (e.g., tomato paste, cassava starch/garri, cocoa butter, cashew kernels, rice milling)—extending shelf life, cutting waste, and multiplying farmer export income",
      "Dumping raw yams at borders"
    ],
    correctAnswer: 2,
    explanation: "Without local processing and storage, up to half of perishable tomatoes and mangoes rot during peak harvest glut while refined imports drain foreign reserves.",
    speedTactic: "Agro-processing = Raw crops -> Packaged/shelved goods -> Cuts post-harvest loss + Adds jobs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 314,
    text: "Which geographical limitation explains why Africa carries less than 5% of global railway freight despite its vast landmass?",
    options: [
      "Trains cannot cross savannas",
      "Steel rusts instantly in Africa",
      "Africa has no flat plateaus",
      "Colonial rail lines were built mainly as isolated single-track mineral/crop corridors from mines to ports with incompatible track gauges (narrow 1,067 mm vs standard 1,435 mm) and aging maintenance"
    ],
    correctAnswer: 3,
    explanation: "Linking national networks with unified standard-gauge rail (like Abuja–Kaduna, Lagos–Ibadan, Mombasa–Nairobi) helps correct this fragmented colonial legacy.",
    speedTactic: "Colonial Rail Legacy = Mine-to-port spokes + Incompatible gauges + Little cross-border links!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 315,
    text: "What is 'hydroponics' in modern urban/peri-urban agriculture?",
    options: [
      "Growing high-value vegetables and herbs indoors or in greenhouses using mineral nutrient water solutions WITHOUT soil—saving up to 90% water and avoiding soil-borne pests",
      "Logging flooded mangrove forests",
      "Flooding rice terraces with seawater",
      "Grazing goats on riverbanks"
    ],
    correctAnswer: 0,
    explanation: "Vertical hydroponic farms are expanding near megacities and arid states to deliver clean pesticide-free greens close to consumers.",
    speedTactic: "Hydroponics = Soilless nutrient-water farming -> Saves ~90% water + Urban greenhouse efficiency!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 316,
    text: "Why do pastoral nomads in arid regions (such as Tuareg of the Sahara or Maasai of East Africa) traditionally keep large mixed herds rather than selling most animals for cash?",
    options: [
      "Money is banned in East Africa",
      "Herds function as living savings, social status/bride-wealth, food security (milk/meat/blood), and drought insurance so enough animals survive catastrophic dry years",
      "Cows produce electricity",
      "They export milk daily by air"
    ],
    correctAnswer: 1,
    explanation: "Understanding pastoralist risk management explains why modernization policies fail unless paired with livestock markets, veterinary clinics, and drought insurance.",
    speedTactic: "Pastoral Herd Logic = Drought survival buffer + Living bank + Milk nutrition + Social wealth!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 317,
    text: "What problem arises when 'land tenure' (ownership rights) among rural smallholder farmers is undocumented and insecure?",
    options: [
      "Tractors cost less",
      "Banks eagerly offer cheap long-term loans",
      "Crop yields double automatically",
      "Farmers lack collateral to obtain agricultural bank credit and hesitate to invest in long-term soil conservation, irrigation, or tree crops"
    ],
    correctAnswer: 3,
    explanation: "Secure land titling empowers smallholders to invest in permanent terracing, boreholes, orchards, and formal farm credit.",
    speedTactic: "Insecure Land Tenure = No bank collateral + Low incentive for long-term farm investments!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 318,
    text: "Which pair correctly matches a famous global industrial region with its founding raw-material/energy base?",
    options: [
      "Ruhr Valley (Germany) -> Coking coal & Rhine barge transport; Witwatersrand (South Africa) -> Gold & coal; Silicon Valley (USA) -> Stanford R&D & venture capital",
      "Silicon Valley -> Coal; Ruhr Valley -> Cocoa",
      "Tokyo-Yokohama -> Iron ore mines in Tokyo",
      "Lake Superior -> Cotton plantations"
    ],
    correctAnswer: 0,
    explanation: "Classic industrial hubs reflect either historical coal/iron (Ruhr, Pittsburgh, Midlands) or modern port/knowledge clusters (Tokyo Bay, Silicon Valley).",
    speedTactic: "Ruhr = Coal + Rhine river; Rand = Gold; Silicon Valley = Universities + Venture capital!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 319,
    text: "Why is 'pipeline transport' widely used for Nigeria's crude oil and natural gas yet threatened by security challenges?",
    options: [
      "Pipelines fly above clouds",
      "Pipelines move fluids safely, cheaply, and continuously 24/7 regardless of weather across swamps and hills, yet unmonitored remote lines face vandalism, illegal tapping, and oil-spill fires",
      "Pipelines require daily truck escorts",
      "Crude oil freezes inside pipelines in Delta heat"
    ],
    correctAnswer: 1,
    explanation: "Pipeline surveillance (satellites/drones/community partnerships) is essential to protect both state revenue and fragile Delta wetlands.",
    speedTactic: "Pipelines = Continuous cheap all-weather fluid flow vs Remote vandalism & spill risks!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 320,
    text: "What does 'precision agriculture' (using GPS-guided tractors, soil sensors, and satellite/drone NDVI imagery) accomplish on modern commercial farms?",
    options: [
      "Eliminating sunlight",
      "Spraying uniform heavy chemicals everywhere blindly",
      "Applying water, fertilizer, and pesticides ONLY in exact doses where crops need them—raising yields while cutting chemical costs and river pollution",
      "Replacing seeds with plastic"
    ],
    correctAnswer: 2,
    explanation: "GIS + drones + soil probes turn farming into data-driven stewardship, saving water and halting eutrophication.",
    speedTactic: "Precision Ag = GIS/Drone/Sensor data -> Targeted water & fertilizer -> Higher yield + Less waste!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
