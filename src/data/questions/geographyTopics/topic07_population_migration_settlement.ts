import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'World & African Population, Demographic Transition, Migration & Urban/Rural Settlement';
const TAG = LIKELY_REPEATED_TAG;

export const geographyTopic07: Question[] = [
  {
    id: 241,
    text: "Calculate the arithmetic population density of a country with a total population of 24,000,000 living on a land area of 80,000 km².",
    options: [
      "300 persons/km²",
      "3,000 persons/km²",
      "192 persons/km²",
      "30 persons/km²"
    ],
    correctAnswer: 0,
    explanation: "Population Density = Total Population / Total Land Area = 24,000,000 / 80,000 = 300 persons per km².",
    speedTactic: "Pop Density = Population ÷ Land Area -> 24,000,000 / 80,000 = 300/km²!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 242,
    text: "Why is 'physiological density' (population per unit of ARABLE land) often more revealing than simple arithmetic density in countries like Egypt or Japan?",
    options: [
      "It ignores urban cities completely",
      "Because large deserts or rugged mountains are uninhabitable, measuring pressure strictly on cultivable farmland reveals true food-producing strain (e.g., Egypt's Nile Valley)",
      "It counts livestock alongside humans",
      "It divides area by rainfall"
    ],
    correctAnswer: 1,
    explanation: "Egypt's arithmetic density looks moderate across vast Sahara sands, yet physiological density along the narrow Nile Delta/Valley exceeds 1,500 persons/km²!",
    speedTactic: "Physiological Density = People ÷ ARABLE farmland (exposes true food/land pressure in Egypt/Japan)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 243,
    text: "Which combination of physical and human factors explains why East Asia, South Asia, and Western Europe hold Earth's densest population clusters?",
    options: [
      "Permafrost, steep cliffs, and sparse rainfall",
      "Active volcanic craters and thick ice sheets",
      "Fertile alluvial river plains/deltas, reliable moderate-to-humid climates, early agricultural revolutions, accessible coastal ports/trade routes, and advanced industrialization",
      "High altitude plateaus above 4,500 m"
    ],
    correctAnswer: 2,
    explanation: "Fertile alluvial valleys (Yangtze, Ganges, Nile), rich mineral/energy coalfields (Western Europe), and global trade ports sustain massive populations.",
    speedTactic: "Dense Clusters = Fertile alluvial plains + Favourable climate + Ports/Industry!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 244,
    text: "Which statement accurately explains 'Natural Population Increase (Rate of Natural Increase)'?",
    options: [
      "Total females divided by total males",
      "Population divided by GDP",
      "Total births plus immigrants minus emigrants",
      "Crude Birth Rate (CBR) minus Crude Death Rate (CDR) per 1,000 people (excluding migration)"
    ],
    correctAnswer: 3,
    explanation: "For example, if CBR = 38 per 1,000 and CDR = 12 per 1,000, Natural Increase = (38 − 12) = 26 per 1,000 = 2.6% per year (total growth adds net migration).",
    speedTactic: "Natural Increase = Birth Rate - Death Rate (divide per-1,000 result by 10 for %)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 245,
    text: "If a country has a Crude Birth Rate of 35 per 1,000, a Crude Death Rate of 10 per 1,000, and zero net migration, what is its annual percentage rate of population growth?",
    options: [
      "4.5%",
      "2.5%",
      "25%",
      "0.25%"
    ],
    correctAnswer: 1,
    explanation: "Natural Increase = 35 − 10 = 25 per 1,000. As a percentage: (25 / 1,000) × 100% = 2.5%.",
    speedTactic: "(CBR - CDR) / 10 = (35 - 10) / 10 = 2.5%!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 246,
    text: "In the Demographic Transition Model (DTM), which stage produces the fastest POPULATION EXPLOSION—and why?",
    options: [
      "Stage 1 (High Stationary) — both births and deaths are high",
      "Stage 4 (Low Stationary) — both births and deaths are low",
      "Stage 2 (Early Expanding) — improved sanitation, vaccines, antibiotics, and food transport slash Death Rates sharply while Birth Rates remain traditionally high",
      "Stage 5 (Declining) — deaths exceed births"
    ],
    correctAnswer: 2,
    explanation: "Many Sub-Saharan African nations lie in Stage 2/early Stage 3: falling mortality alongside still-high fertility generates rapid youthful population growth.",
    speedTactic: "DTM Stage 2 = Death Rate PLUNGES + Birth Rate stays HIGH -> Fastest population boom!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 247,
    text: "What does a broad-based, steeply tapering 'triangular' Population Pyramid (characteristic of Nigeria and Kenya) reveal?",
    options: [
      "Zero infant mortality and below-replacement fertility",
      "A dominance of elderly retirees",
      "An ageing shrinking workforce",
      "High birth rate (wide base of children 0–14), high youth dependency ratio, rapid population growth, and shorter life expectancy (narrow apex)"
    ],
    correctAnswer: 3,
    explanation: "By contrast, Stage 4/5 nations (Germany, Japan) show narrow bases and wide upper bars ('urn/beehive shape'), signaling ageing populations and shrinking workforces.",
    speedTactic: "Wide base + Narrow top (Pyramid) = High birth rate, youthful population, fast growth (Nigeria)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 248,
    text: "What economic challenge confronts countries with an 'urn-shaped' or top-heavy ageing population pyramid like Japan and Italy?",
    options: [
      "Rising elderly dependency ratio—increasing pension and healthcare burdens funded by a shrinking working-age labour force",
      "Acute shortage of university seats",
      "Overcrowded primary schools",
      "Uncontrolled youth boom"
    ],
    correctAnswer: 0,
    explanation: "Ageing economies often raise retirement ages, encourage automation, offer pro-natalist child incentives, or attract skilled younger immigrants.",
    speedTactic: "Ageing Pyramid (Japan/Europe) = Rising pension/healthcare burden + Shrinking workforce!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 249,
    text: "Distinguish between 'Overpopulation', 'Underpopulation', and 'Optimum Population'.",
    options: [
      "Overpopulation simply means more than 100 million people regardless of resources",
      "Underpopulation means zero natural resources exist",
      "Optimum population balances people with available technology and resources to maximize output/living standard per head; Overpopulation has too many people relative to resources (falling living standards); Underpopulation has too few people to exploit resources efficiently (e.g., Australia/Canada historically)",
      "Nigeria is underpopulated while Singapore is overpopulated"
    ],
    correctAnswer: 2,
    explanation: "Notice it is a resource-to-population ratio, NOT raw headcount! Resource-poor Sahelian villages may be overpopulated at 30/km², while high-tech Singapore thrives at >8,000/km².",
    speedTactic: "Over/Under-population = People vs RESOURCES & TECHNOLOGY (not raw density) -> Optimum = Max GDP/head!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 250,
    text: "Which pair accurately separates PUSH factors from PULL factors driving rural-to-urban migration in West Africa?",
    options: [
      "Push = High city wages; Pull = Lack of farm tools",
      "Both apply only to international travel",
      "Push = Good hospitals; Pull = Rural drought",
      "Push = Rural poverty, seasonal unemployment, poor schools/clinics, land shortage, insecurity; Pull = Urban jobs, higher wages, universities, modern electricity/amenities, and social prestige"
    ],
    correctAnswer: 3,
    explanation: "Push factors drive migrants AWAY from rural origins; Pull factors ATTRACT migrants toward cities.",
    speedTactic: "PUSH = Drives away from origin (rural lack/insecurity); PULL = Attracts to city (jobs/schools/lights)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 251,
    text: "What negative impact does uncontrolled youth rural–urban migration inflict on rural source villages?",
    options: [
      "Loss of able-bodied young agricultural labour ('rural depopulation/brain drain'), leaving mostly elderly folk and children, lowering food output and stalling local development",
      "Surplus housing in megacities",
      "Rapid industrialization of villages",
      "Immediate drop in city slums"
    ],
    correctAnswer: 0,
    explanation: "While migrant remittances help families, draining energetic youth leaves farms neglected while overwhelming urban housing, traffic, and waste systems.",
    speedTactic: "Rural-Urban impact: Source loses farm youth; Destination gets slums, traffic & job strain!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 252,
    text: "What is 'brain drain' in international migration, and how does it affect developing countries like Nigeria?",
    options: [
      "Importing foreign machinery",
      "Emigration of highly trained professionals (doctors, nurses, engineers, IT specialists) to developed countries for better pay and facilities—depleting vital local human capital even as diaspora remittances rise",
      "Seasonal movement of cattle herders",
      "Compulsory retirement at age 50"
    ],
    correctAnswer: 1,
    explanation: "Origin states lose the heavy educational investment spent training skilled professionals unless incentives foster return ('brain gain') or diaspora knowledge networks.",
    speedTactic: "Brain Drain = Skilled professionals emigrating abroad -> Loss of doctors/engineers vs Remittances!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 253,
    text: "How does 'transhumance' practiced by Fulani pastoralists in West Africa differ from permanent rural–urban migration?",
    options: [
      "Transhumance involves crossing the Atlantic by ship",
      "It occurs only inside megacities",
      "Transhumance is permanent relocation to coastal factories",
      "Transhumance is a regular seasonal livestock migration—moving cattle southward toward river valleys/savanna pastures during dry season and northward away from tsetse flies during wet season"
    ],
    correctAnswer: 3,
    explanation: "Climate-driven seasonal grazing tracks water and grass while dodging wet-season tsetse fly belts—though shrinking grazing corridors increasingly spark farmer–herder conflicts.",
    speedTactic: "Transhumance = Seasonal livestock movement (South in dry season, North away from tsetse in wet)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 254,
    text: "In settlement geography, distinguish carefully between the 'SITE' and the 'SITUATION' of a town.",
    options: [
      "Site is the exact physical ground/terrain on which the settlement is built (e.g., dry point, hill crest, river bend), whereas Situation is its broader location relative to surrounding regions, roads, rivers, and markets",
      "Situation never changes over time",
      "Site is global trade links; Situation is local soil type",
      "Both mean municipal population size"
    ],
    correctAnswer: 0,
    explanation: "Example: Ibadan's defensive hilly SITE (Mapo Hill) helped wartime protection, while its strategic SITUATION between forest cocoa belt and northern trade routes fueled modern commercial growth.",
    speedTactic: "SITE = Local physical ground itself; SITUATION = Position relative to surrounding towns & routes!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 255,
    text: "Which sequence correctly arranges urban settlements from SMALLEST to LARGEST in standard urban hierarchy?",
    options: [
      "Megalopolis -> Conurbation -> City -> Town -> Village",
      "Hamlet -> Village -> Town -> City -> Metropolis -> Conurbation -> Megalopolis",
      "Conurbation -> Hamlet -> Town -> Megalopolis",
      "Town -> Village -> Metropolis -> Hamlet"
    ],
    correctAnswer: 1,
    explanation: "Isolated farmstead -> Hamlet -> Village -> Town -> City -> Metropolis -> Conurbation (merged cities like Ruhr or Greater Lagos–Ogun corridor) -> Megalopolis (vast urban chain like BosWash or Tokyo–Osaka).",
    speedTactic: "Scale UP: Farmstead -> Hamlet -> Village -> Town -> City -> Conurbation -> Megalopolis!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 256,
    text: "What is a 'conurbation' in urban geography?",
    options: [
      "A planned rural farm cooperative",
      "A single walled medieval village",
      "A continuous built-up urban expanse formed when two or more expanding neighbouring towns/cities physically grow outward and merge together (e.g., Tokyo–Yokohama, Ruhr Valley, Greater Manchester)",
      "A tiny isolated fishing hamlet"
    ],
    correctAnswer: 2,
    explanation: "Transport corridors accelerate urban sprawl until formerly distinct towns share continuous suburbs and commuter belts.",
    speedTactic: "Conurbation = Multiple expanding cities physically MERGING into one continuous urban belt!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 257,
    text: "In Burgess's Concentric Zone Model of urban land use, why does the Central Business District (CBD) sit at the city centre with the tallest skyscrapers?",
    options: [
      "Maximum transport accessibility makes CBD land extraordinarily expensive ('peak land value'), forcing banks, retail stores, and offices to build upward vertically",
      "Because slums forbid horizontal houses",
      "Because central land is the cheapest",
      "Because factories need skyscrapers"
    ],
    correctAnswer: 0,
    explanation: "Burgess zones outward from centre: 1. CBD -> 2. Zone of Transition (light industry/tenements) -> 3. Working-class homes -> 4. Middle-class residences -> 5. Commuter zone.",
    speedTactic: "CBD = Peak accessibility + Highest land rent -> Vertical skyscrapers (banks/retail/offices)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 258,
    text: "Which Nigerian cities exemplify ADMINISTRATIVE, MINING, PORT/COMMERCIAL, and CULTURAL/RELIGIOUS urban functions respectively?",
    options: [
      "Jos (Administrative), Abuja (Mining), Kano (Port), Lagos (Religion)",
      "Abuja (Administrative federal capital), Jos/Enugu (Mining: tin/coal), Lagos/Port Harcourt (Seaport & commercial), Ile-Ife/Sokoto/Zaria (Cultural/Historical)",
      "Port Harcourt (Landlocked farm town), Abuja (Coal port)",
      "Onitsha (Timber logging), Maiduguri (Deep seaport)"
    ],
    correctAnswer: 1,
    explanation: "Cities often begin with a specialized function (e.g., Enugu coal, Jos tin, Abuja federal capital) and later diversify into multi-functional commercial hubs.",
    speedTactic: "Abuja=Admin; Jos/Enugu=Mining; Lagos/PH=Port; Ife/Sokoto=Cultural; Kano/Onitsha=Commercial!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 259,
    text: "Why was Nigeria's federal capital relocated from Lagos to Abuja in 1991?",
    options: [
      "Abuja had larger crude oil reserves",
      "Lagos lost all commercial ports",
      "Lagos faced severe coastal overcrowding, traffic congestion, limited expansion land, security vulnerability, and peripheral location—whereas Abuja offered central geographic accessibility, ample flat land, mild savanna plateau climate, and neutral federal identity",
      "Lagos lacked access to the Atlantic Ocean"
    ],
    correctAnswer: 2,
    explanation: "Abuja's central location inside the Federal Capital Territory eased national accessibility and relieved immense administrative pressure on coastal Lagos.",
    speedTactic: "Lagos -> Abuja (1991) = Centrality + Expansion space + Relief of Lagos congestion + National neutrality!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 260,
    text: "What are the fundamental functional differences between a 'rural settlement' and an 'urban settlement'?",
    options: [
      "Rural settlements always have >1 million residents",
      "Rural settlements rely mainly on banking and IT",
      "Urban settlements never contain roads",
      "Rural settlements are small, less dense, and dominated by primary extractive activities (farming, fishing, forestry), whereas urban settlements are large, dense, heterogeneous hubs dominated by secondary manufacturing and tertiary services"
    ],
    correctAnswer: 3,
    explanation: "Urban and rural settlements remain deeply interdependent: rural areas supply food, water, raw materials, and labour, while cities supply manufactured goods, healthcare, higher education, and markets.",
    speedTactic: "Rural = Primary sector (farming/fishing); Urban = Secondary/Tertiary (industry/services) -> Interdependent!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 261,
    text: "What does a 'dispersed settlement' pattern (common in parts of Igboland's rural countryside or Tivland's compound farms) usually reflect?",
    options: [
      "Severe desert oasis scarcity",
      "Abundant well-distributed surface water/rainfall, fertile farmland everywhere, peaceful security, and farmers preferring to live directly on their individual holdings",
      "Strict medieval city walls",
      "Flash-flood riverbanks"
    ],
    correctAnswer: 1,
    explanation: "Conversely, scarce waterholes/oases, defensive hilltops, or communal defence foster tight NUCLEATED villages.",
    speedTactic: "Dispersed = Water everywhere + Peace + Individual farmsteads; Nucleated = Scarce water/Defence/Crossroads!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 262,
    text: "Why does 'suburbanization' (growth of outer commuter suburbs like Lekki–Ajah, Karu, or Lugbe) accelerate around large cities?",
    options: [
      "Factories force residents out of villages",
      "CBD banks close permanently",
      "High inner-city land prices, noise, overcrowding, and improved highways/commuter transport encourage middle-class residents and businesses to move outward to spacious peripheral estates",
      "Inner city rents are free"
    ],
    correctAnswer: 2,
    explanation: "Better roads and cars expand commuter sheds outward—often spilling across state boundaries (e.g., Lagos into Ogun State, FCT Abuja into Nasarawa).",
    speedTactic: "Suburbanization = High CBD rent/crowding + Better transport -> Outward residential spread!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 263,
    text: "Which demographic indicator measures the average number of children a woman would bear during her reproductive years (ages 15–49) at current age-specific fertility rates?",
    options: [
      "Sex Ratio",
      "Infant Mortality Rate",
      "Crude Death Rate",
      "Total Fertility Rate (TFR)"
    ],
    correctAnswer: 3,
    explanation: "In developed countries, a TFR of ~2.1 is needed for 'replacement-level' stability; many Sub-Saharan countries have TFRs between 4.0 and 5.5, driving high growth.",
    speedTactic: "TFR = Avg lifetime births per woman (~2.1 = replacement level)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 264,
    text: "How did China's former One-Child Policy (1979–2015) reshape China's contemporary demographic profile?",
    options: [
      "It slashed fertility rapidly, accelerating China's shift into rapid workforce shrinkage, a skewed male-to-female sex ratio, and an acute ageing ('4-2-1') eldercare crisis",
      "It doubled China's youth dependency ratio",
      "It raised China's TFR to 6.0",
      "It caused mass rural emigration to Africa"
    ],
    correctAnswer: 0,
    explanation: "Now China faces rapid ageing with fewer young workers supporting parents and grandparents, prompting shifts to Two- and Three-Child policies.",
    speedTactic: "One-Child legacy = Rapid ageing + Skewed sex ratio + Shrinking labour force!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 265,
    text: "Why is a 'Population Census' conducted roughly every 10 years, and what planning challenges arise if census figures are politicized or outdated?",
    options: [
      "Satellites replace censuses completely",
      "Censuses measure annual rainfall",
      "Censuses provide vital baseline counts of age, sex, occupation, and spatial distribution needed to plan schools, hospitals, roads, budgets, and electoral constituencies—outdated counts distort resource allocation",
      "Censuses exist only to rename streets"
    ],
    correctAnswer: 2,
    explanation: "Accurate demographic data prevents under-provisioning classrooms, vaccines, power grids, and fair revenue sharing.",
    speedTactic: "Census = Official headcount for planning schools, clinics, budgets & constituencies!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 266,
    text: "In urban planning, what is the purpose of a 'Green Belt' surrounding a rapidly expanding metropolis?",
    options: [
      "To widen expressways",
      "To build dense industrial factories at the edge",
      "To dump municipal sewage",
      "A protected ring of open farmland, parkland, and woodland designed to halt uncontrolled urban sprawl, prevent nearby cities merging, and provide clean recreation air"
    ],
    correctAnswer: 3,
    explanation: "First pioneered around London, Green Belts curb ribbon sprawl while encouraging planned satellite/new towns beyond the protected belt.",
    speedTactic: "Green Belt = Protected open ring curbing sprawl & preserving urban lung/farmland!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 267,
    text: "What distinguishes a 'refugee' from an 'internally displaced person (IDP)' in forced migration studies?",
    options: [
      "A refugee flees persecution, war, or violence across an INTERNATIONAL border into another country, whereas an IDP flees similar danger but remains INSIDE their own home country's borders",
      "Refugees move purely for higher salaries",
      "IDPs receive foreign passports automatically",
      "Refugees never cross borders"
    ],
    correctAnswer: 0,
    explanation: "Both are forced migrants (unlike voluntary economic migrants); crossing an international border triggers international refugee law protection under UNHCR.",
    speedTactic: "Refugee = Crossed international border; IDP = Displaced INSIDE own country!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 268,
    text: "According to Nigeria's National Population Commission estimates, which three regions carry the densest rural–urban concentrations in Nigeria?",
    options: [
      "Cross River border forest, Borno desert, and Lake Chad islands",
      "South-West Yoruba urban/cocoa belt (Lagos–Ibadan–Abeokuta), South-East Igbo core (Anambra–Imo–Abia), and Kano Close-Settled Zone in the North",
      "Taraba highlands and Borgu game reserve",
      "Sokoto frontier dunes only"
    ],
    correctAnswer: 1,
    explanation: "Nigeria's classic three population nodes reflect commercial/industrial ports (SW), fertile intensive oil-palm/trade cores (SE), and historic trans-Saharan agricultural/craft hubs (Kano).",
    speedTactic: "Nigeria's 3 High-Density Nodes = SW (Lagos-Ibadan), SE (Anambra-Imo), North (Kano)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 269,
    text: "Why does Nigeria's Middle Belt (Niger, Kwara, Nasarawa, Taraba) historically have sparser population density than the far North (Kano) and South?",
    options: [
      "Arctic cold winters",
      "Complete absence of rivers and soil",
      "Zero annual rainfall",
      "Historical slave raiding conflicts, thick guinea savanna tsetse fly/river-blindness disease belts, and rocky highlands delayed dense settlement despite abundant arable land"
    ],
    correctAnswer: 3,
    explanation: "Ironically, today the Middle Belt serves as Nigeria's vital 'food basket' (yam, maize, rice, soy, benniseed) as disease control and transport open up spacious fertile plains.",
    speedTactic: "Middle Belt sparse history = Slave raids + Tsetse/river blindness -> Now Nigeria's Food Basket!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 270,
    text: "What does a high 'Sex Ratio' (e.g., 140 males per 100 females) in Persian Gulf cities like Dubai or Doha usually signify?",
    options: [
      "Massive influx of young male foreign labour migrants working in construction, oil, and transport sectors",
      "Women live longer than men there",
      "Extreme winter cold",
      "Zero immigration"
    ],
    correctAnswer: 0,
    explanation: "Conversely, war-torn regions or rural out-migration villages often show low male ratios because young men depart for work or military service.",
    speedTactic: "High Male Sex Ratio in boom cities/mines = Male labour migration!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 271,
    text: "Using the Rule of 70 (Doubling Time ≈ 70 ÷ Growth Rate %), roughly how many years will it take a country growing steadily at 2.5% per year to double its population?",
    options: [
      "14 years",
      "28 years",
      "35 years",
      "70 years"
    ],
    correctAnswer: 1,
    explanation: "Doubling Time ≈ 70 / 2.5 = 28 years—showing why modest percentage differences dramatically reshape long-term infrastructure demands.",
    speedTactic: "Doubling Time = 70 / annual % growth -> 70 / 2.5 = 28 years!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 272,
    text: "In Christaller's Central Place Theory, what determines the 'range' of a good or service?",
    options: [
      "The altitude of the town hall",
      "The colour of shop signs",
      "The maximum distance consumers are willing to travel to obtain that specific good or service (short for bread/salt; long for specialist heart surgery or cars)",
      "The total number of streets in a village"
    ],
    correctAnswer: 2,
    explanation: "High-order specialized goods (universities, specialist hospitals) have large thresholds and long ranges, locating only in large cities; low-order convenience goods (bakeries, kiosks) exist in every neighbourhood.",
    speedTactic: "Range = Max travel distance; Threshold = Min population needed to support service!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 273,
    text: "What characterizes 'slums / informal squatter settlements' (favelas, shantytowns) mushrooming around rapidly urbanizing cities in developing countries?",
    options: [
      "Overcrowded, insecure-tenure makeshift housing on marginal land (swamps, steep slopes) lacking piped clean water, sanitation, paved roads, and formal waste collection",
      "Low-density mansions with underground metros",
      "Zero population growth",
      "Exclusively elderly pensioners"
    ],
    correctAnswer: 0,
    explanation: "When urban population growth outpaces formal affordable housing and municipal budgets, low-income migrants settle in informal settlements.",
    speedTactic: "Squatter Slums = Rapid urbanization > Formal housing -> Lacks tenure, water, sanitation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 274,
    text: "What does a 'dry-point settlement' seek to avoid on a flat river valley floor?",
    options: [
      "Sunlight",
      "Seasonal river flooding and waterborne marsh diseases—locating slightly above the floodplain on a sand ridge or river terrace",
      "Fertile soil",
      "Road connections"
    ],
    correctAnswer: 1,
    explanation: "Opposite of a 'wet-point' settlement (clustering around a spring/oasis in dry limestone or desert), a 'dry-point' settlement perches on dry elevated ground amid marshy floodplains.",
    speedTactic: "Dry-point = Raised dry island above flood/marsh; Wet-point = Clusters around scarce spring/water!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 275,
    text: "What is 'counter-urbanization' observed in post-industrial Europe and North America?",
    options: [
      "Building walls around villages",
      "Mass flight from villages into CBD slums",
      "Net movement of people and firms OUT of congested major cities toward smaller rural market towns and scenic countryside enabled by remote work, cars, and broadband",
      "Destruction of suburban highways"
    ],
    correctAnswer: 2,
    explanation: "Whereas developing nations experience rapid urbanization, mature post-industrial regions often see remote-working professionals relocate to quieter rural communities.",
    speedTactic: "Counter-urbanization = City -> Countryside/small towns (remote work + lifestyle pull)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 276,
    text: "Which factor MOST strongly lowers Birth Rates globally as countries progress from Stage 2 into Stages 3 and 4 of the Demographic Transition?",
    options: [
      "Closing primary schools",
      "Abandoning hospitals",
      "Returning to subsistence hoe farming",
      "Female education and workforce participation, rising costs of urban child-rearing, falling infant mortality (fewer 'insurance' births needed), and wider access to family planning"
    ],
    correctAnswer: 3,
    explanation: "Educating girls and reducing child mortality are consistently the two most powerful engines of voluntary fertility decline worldwide.",
    speedTactic: "What drops Birth Rate = Female education/employment + Lower infant deaths + Urbanization!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 277,
    text: "What defines a 'Megacity' according to United Nations urban classification?",
    options: [
      "Any city with over 100,000 inhabitants",
      "An urban agglomeration with a total population exceeding 10 MILLION inhabitants (e.g., Lagos, Cairo, Kinshasa, Tokyo, Delhi)",
      "Any capital city with a seaport",
      "A city spanning two continents"
    ],
    correctAnswer: 1,
    explanation: "Africa's fastest-growing megacities include Cairo, Lagos, and Kinshasa—each facing huge demands for mass transit, clean water, and affordable housing.",
    speedTactic: "Megacity threshold = >10 MILLION inhabitants (e.g., Lagos, Cairo, Kinshasa)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 278,
    text: "How does 'urban renewal (gentrification / slum upgrading)' differ from forced 'slum demolition'?",
    options: [
      "Both require abandoning cities",
      "Forced demolition builds free houses for all occupants",
      "Participatory slum upgrading improves drainage, water, land titles, and pathways in place for existing residents, whereas uncompensated demolition displaces the poor into new peripheral slums",
      "Gentrification lowers property values"
    ],
    correctAnswer: 2,
    explanation: "Modern urban geography favours in-situ infrastructure upgrading and affordable transit-oriented housing over bulldozing without resettlement.",
    speedTactic: "Slum Upgrading = Improve water/drains/tenure in place; Demolition without housing just shifts slums!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 279,
    text: "Calculate the Dependency Ratio of a region where 40% of the population is aged 0–14, 5% is aged 65+, and 55% is aged 15–64.",
    options: [
      "45%",
      "55%",
      "122%",
      "81.8%"
    ],
    correctAnswer: 3,
    explanation: "Dependency Ratio = [(Pop 0–14 + Pop 65+) / Working-Age Pop (15–64)] × 100 = [(40 + 5) / 55] × 100 = (45 / 55) × 100 ≈ 81.8% (about 82 dependents per 100 workers).",
    speedTactic: "Dependency Ratio = (Young + Elderly) ÷ Working Age × 100 -> 45/55 × 100 = 81.8%!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 280,
    text: "What was the core thesis of Thomas Malthus (1798) regarding population vs food supply, and why did Europe initially avoid his predicted famine?",
    options: [
      "Malthus argued population grows geometrically (2, 4, 8, 16) while food grows only arithmetically (1, 2, 3, 4), predicting famine/war unless checked—avoided in Europe through agricultural mechanization, synthetic fertilizers, New World grain imports, and falling birth rates",
      "Malthus urged cities to ban farming",
      "He predicted eternal zero population growth",
      "Population grows arithmetically while food grows geometrically"
    ],
    correctAnswer: 0,
    explanation: "Boserup later countered Malthus ('necessity is the mother of invention'): population pressure itself can spur agricultural innovation (irrigation, high-yield seeds).",
    speedTactic: "Malthus = Pop geometric vs Food arithmetic (pessimist); Boserup = Pop pressure spurs farm innovation!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
