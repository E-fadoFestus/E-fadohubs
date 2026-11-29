import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Production, Factors, Division of Labour & Specialization';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic04: Question[] = [
  {
    id: 121,
    text: "When does PRODUCTION officially reach completion in Economics?",
    options: [
      "As soon as goods leave the factory gate",
      "Only when the goods and services reach the final consumer to satisfy human wants",
      "When raw materials are mined",
      "When wholesale invoices are printed"
    ],
    correctAnswer: 1,
    explanation: "Production is the creation of utility—whether form (manufacturing), place (transport/trade), or time (storage)—so it is incomplete until goods reach the final user.",
    speedTactic: "Production = creation of utility -> ends ONLY when it reaches the FINAL CONSUMER!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 122,
    text: "Which classification pairs the FOUR factors of production with their exact respective factor rewards?",
    options: [
      "Land -> Profit; Labour -> Rent; Capital -> Wages; Entrepreneur -> Interest",
      "Land -> Rent; Labour -> Wages/Salaries; Capital -> Interest; Entrepreneur -> Profit",
      "Land -> Interest; Labour -> Profit; Capital -> Rent; Entrepreneur -> Wages",
      "Land -> Tax; Labour -> Dividend; Capital -> Rent; Entrepreneur -> Commission"
    ],
    correctAnswer: 1,
    explanation: "Land earns Rent; Labour earns Wages; Capital earns Interest; and the Entrepreneur bears uninsurable risk to earn Profit (or suffer Loss).",
    speedTactic: "L-L-C-E rewards: Land=Rent | Labour=Wages | Capital=Interest | Entrepreneur=Profit!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 123,
    text: "Which factor of production is completely GEOGRAPHICALLY IMMOBILE, fixed in total supply by nature, and has no cost of production?",
    options: ["Labour", "Capital", "Land", "Entrepreneurship"],
    correctAnswer: 2,
    explanation: "Land (all natural resources—soil, minerals, forests, oceans) cannot be physically moved from one country to another, though it is occupationally mobile (e.g., farmland -> factory site).",
    speedTactic: "Land = Geographically IMMOBILE + fixed free gift of nature + subject to diminishing returns!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 124,
    text: "Which factor of production is distinguished from all others because it coordinates the other three factors and bears non-insurable business risks?",
    options: ["Fixed capital", "Skilled labour", "The Entrepreneur (enterprise)", "Fertile land"],
    correctAnswer: 2,
    explanation: "Entrepreneurs initiate businesses, hire/organize land, labour, and capital, make strategic policy decisions, and bear uncertainty.",
    speedTactic: "Coordinator + Risk-bearer = ENTREPRENEUR!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 125,
    text: "What is the key difference between FIXED CAPITAL and CIRCULATING (WORKING) CAPITAL?",
    options: [
      "Fixed capital is durable assets like factory machines and buildings used repeatedly; circulating capital is raw materials, fuel, and cash used up in one production cycle",
      "Fixed capital is always cash in the bank",
      "Circulating capital means railway tracks",
      "Fixed capital is used up in a single day"
    ],
    correctAnswer: 0,
    explanation: "Fixed capital (tractors, lathes, buildings) depreciates slowly over many cycles; circulating capital (flour, diesel, inventories) changes form during each production run.",
    speedTactic: "Fixed = Machineries/Buildings (reused repeatedly); Circulating = Raw materials/Fuel/Cash (used up quickly)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 126,
    text: "Which economic activity belongs to TERTIARY production rather than primary or secondary production?",
    options: [
      "Fishing and crude oil drilling",
      "Car assembly and textile manufacturing",
      "Banking, teaching, healthcare, insurance, and retail distribution",
      "Timber logging"
    ],
    correctAnswer: 2,
    explanation: "Primary extracts raw natural resources; Secondary manufactures/constructs goods; Tertiary provides commercial and personal services.",
    speedTactic: "Primary = Extract (farming/mining); Secondary = Make/Build; Tertiary = SERVICES (banking, teaching, transport)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 127,
    text: "According to Adam Smith, what major factor LIMITS the extent to which division of labour can be pushed profitably?",
    options: [
      "The number of banks",
      "The extent (size) of the market for the product",
      "The colour of machinery",
      "The length of the working day"
    ],
    correctAnswer: 1,
    explanation: "Extreme specialization (e.g., 18 separate pin-making steps) pays off only when demand/market size is large enough to absorb high mass output.",
    speedTactic: "Adam Smith's famous quote: 'Division of labour is limited by the EXTENT OF THE MARKET'!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 128,
    text: "Which disadvantage commonly arises from extreme DIVISION OF LABOUR on a factory assembly line?",
    options: [
      "Lower output per worker",
      "Monotony/boredom, loss of all-round craftsmanship, and higher risk of total stoppage if one stage breaks down",
      "More time wasted switching tools",
      "Higher training time per worker"
    ],
    correctAnswer: 1,
    explanation: "Repeating one tiny motion all day causes boredom and deskilling, and strong interdependence means a strike or machine fault in one unit halts the entire line.",
    speedTactic: "Division of labour pros = Skill, Speed, Machinery, Less tool-switching; Cons = MONOTONY + Interdependence + Risk of unemployment!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 129,
    text: "In the short run, when more and more units of a variable factor (labour) are added to a FIXED factor (e.g., 1 hectare of farmland), what does the Law of Diminishing Returns state?",
    options: [
      "Total output falls from the very first worker",
      "Beyond a certain point, the Marginal Product (MP) of each additional worker eventually declines",
      "Fixed costs double every hour",
      "Average product stays infinite"
    ],
    correctAnswer: 1,
    explanation: "Initially specialization boosts MP, but overcrowding fixed land/machinery eventually reduces the extra output added by each additional variable worker (short-run phenomenon).",
    speedTactic: "Diminishing Returns = SHORT RUN (at least 1 FIXED input) -> extra output (MP) eventually drops!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 130,
    text: "Given the Total Product (TP) of maize from hiring 1, 2, 3, and 4 workers as 10, 26, 39, and 44 bags, what are the Marginal Product (MP) and Average Product (AP) at 3 workers?",
    options: [
      "MP = 39, AP = 13",
      "MP = 13, AP = 13",
      "MP = 26, AP = 13",
      "MP = 5, AP = 11"
    ],
    correctAnswer: 1,
    explanation: "MP₃ = TP₃ − TP₂ = 39 − 26 = 13 bags. AP₃ = TP₃ / 3 = 39 / 3 = 13 bags. Notice AP reaches its maximum exactly where MP = AP!",
    speedTactic: "MP = TPₙ − TPₙ₋₁ (39−26=13); AP = TP/L (39/3=13). When MP = AP, AP is at MAXIMUM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 131,
    text: "In short-run production stages, at what exact point does Total Product (TP) reach its MAXIMUM?",
    options: [
      "Where Average Product (AP) is maximum",
      "Where Marginal Product (MP) equals ZERO (before turning negative)",
      "At the first worker",
      "Where AP equals zero"
    ],
    correctAnswer: 1,
    explanation: "Just like TU and MU, TP rises as long as MP > 0, reaches its peak when MP = 0, and declines in Stage III when MP < 0.",
    speedTactic: "MP = 0 -> TP is MAXIMUM! MP = AP -> AP is MAXIMUM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 132,
    text: "How do RETURNS TO SCALE differ from the Law of Diminishing Returns?",
    options: [
      "Returns to scale occur in the SHORT run with fixed land",
      "Returns to scale examine LONG-RUN output changes when ALL inputs (both capital and labour) are scaled up simultaneously in the same proportion",
      "Returns to scale apply only to agriculture",
      "There is no difference"
    ],
    correctAnswer: 1,
    explanation: "In the long run all factors are variable: doubling all inputs and getting >2× output is Increasing Returns to Scale (economies of scale); getting <2× output is Decreasing Returns to Scale.",
    speedTactic: "Short run (1 input fixed) = Diminishing Returns; LONG run (ALL inputs variable) = Returns to Scale!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 133,
    text: "Which example illustrates an EXTERNAL ECONOMY OF SCALE enjoyed by a shoe factory located in an industrial cluster like Aba?",
    options: [
      "Buying a bigger stitching machine inside its own factory",
      "Availability of a pool of trained leather artisans, shared specialized transport, and nearby suppliers serving the whole industry cluster",
      "Bulk purchase discount negotiated by one large firm alone",
      "Promoting its own internal manager"
    ],
    correctAnswer: 1,
    explanation: "Internal economies arise from the growth of ONE firm itself (technical, financial, managerial, bulk marketing); external economies come from growth of the WHOLE industry in a locality.",
    speedTactic: "INTERNAL = own firm grows bigger (bulk buying, own big machines); EXTERNAL = WHOLE INDUSTRY cluster grows (shared skilled pool/roads)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 134,
    text: "What causes INTERNAL DISECONOMIES OF SCALE (rising long-run average cost) when a firm grows excessively huge?",
    options: [
      "Bulk discounts on raw materials",
      "Managerial bureaucracy, slow communication, red tape, and loss of direct supervision ('coordination breakdown')",
      "Lower interest rates from banks",
      "Improved specialization of machinery"
    ],
    correctAnswer: 1,
    explanation: "Beyond optimum firm size, giant hierarchies suffer coordination delays, alienated workers, and slow decision-making, pushing LRAC upward.",
    speedTactic: "Too big -> red tape, slow communication, weak control -> Internal DISECONOMIES (LRAC rises)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 135,
    text: "According to Thomas Malthus's Essay on Population (1798), how do human population and food supply naturally grow if unchecked?",
    options: [
      "Population grows arithmetically (1,2,3,4); food grows geometrically (1,2,4,8)",
      "Population grows GEOMETRICALLY (1,2,4,8,16...) while food supply grows ARITHMETICALLY (1,2,3,4,5...)",
      "Both grow at the same constant pace",
      "Food always outpaces population automatically"
    ],
    correctAnswer: 1,
    explanation: "Malthus warned that exponential population growth would outstrip linear agricultural output, triggering 'positive checks' (famine, war, plague) unless 'preventive checks' (moral restraint) curbed births.",
    speedTactic: "Malthus: Population = GEOMETRIC (×2); Food = ARITHMETIC (+1) -> preventive vs positive checks!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 136,
    text: "What defines OPTIMUM POPULATION for a country?",
    options: [
      "The largest possible number of citizens",
      "The population size that, combined with existing resources and technology, produces the HIGHEST real output (income) per head",
      "Zero population growth",
      "A population made strictly of adults"
    ],
    correctAnswer: 1,
    explanation: "Below optimum, the country is underpopulated (too few workers to exploit resources); above optimum, it is overpopulated (diminishing returns reduce output per capita).",
    speedTactic: "Optimum population = MAX output per head (GDP per capita peak)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 137,
    text: "How is the AGE DEPENDENCY RATIO of a country calculated?",
    options: [
      "(Total population ÷ Working age group) × 100",
      "[(Children aged 0–14 + Elderly aged 65+) ÷ Working-age population (15–64)] × 100",
      "(Births − Deaths) ÷ 1000",
      "(Employed ÷ Unemployed) × 100"
    ],
    correctAnswer: 1,
    explanation: "The dependency ratio compares the economically dependent youth and elderly cohorts against the productive working-age population (15–64).",
    speedTactic: "Dependency Ratio = Dependents (0–14 & 65+) ÷ Working Age (15–64)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 138,
    text: "Which factor hinders GEOGRAPHICAL MOBILITY OF LABOUR in Nigeria (unwillingness to move from Enugu or Kano to work in another state)?",
    options: [
      "Higher salary offers",
      "Family/cultural ties, high cost of housing/relocation, and fear of language/security differences",
      "Cheaper transport fares",
      "Free accommodation"
    ],
    correctAnswer: 1,
    explanation: "Geographical mobility moves workers between locations; emotional family attachment, housing costs, and school disruption for children keep workers rooted.",
    speedTactic: "Geographic mobility = changing PLACE (blocked by family ties/housing cost); Occupational = changing JOB (blocked by lack of skills)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 139,
    text: "What is 'CAPITAL CONSUMPTION' (depreciation) in production?",
    options: [
      "Spending profits on luxury holidays",
      "Wear and tear, aging, and technological obsolescence of fixed capital equipment during production",
      "Printing new banknotes",
      "Selling raw materials at a profit"
    ],
    correctAnswer: 1,
    explanation: "Machinery wears out over time; gross investment minus depreciation (capital consumption) equals net investment.",
    speedTactic: "Capital consumption = DEPRECIATION (wear & tear of machines) -> Gross − Depreciation = Net!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 140,
    text: "Which type of internal economy of scale occurs when a large company borrows funds from commercial banks at LOWER interest rates than a small corner shop?",
    options: [
      "Technical economy",
      "Financial economy of scale",
      "Risk-bearing economy",
      "Marketing economy"
    ],
    correctAnswer: 1,
    explanation: "Large firms possess stronger collateral and credit ratings, letting them raise loans, bonds, or equity shares more cheaply (financial economy).",
    speedTactic: "Cheaper bank loans/share issue for big firms = FINANCIAL economy of scale!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 141,
    text: "If a country's Crude Birth Rate is 38 per 1,000 and its Crude Death Rate is 13 per 1,000 (with zero net migration), what is its Natural Population Growth Rate?",
    options: ["51 per 1,000 (5.1%)", "25 per 1,000 (2.5%)", "13 per 1,000 (1.3%)", "3.8%"],
    correctAnswer: 1,
    explanation: "Natural increase = Birth rate − Death rate = 38 − 13 = 25 per 1,000 = 2.5% per year.",
    speedTactic: "Natural growth = (CBR − CDR) / 1000 = (38 − 13)/1000 = 25/1000 = 2.5%!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 142,
    text: "Why did Thomas Malthus's dire prediction of permanent mass starvation largely fail to materialize in Western Europe and East Asia?",
    options: [
      "Human beings stopped eating food",
      "Agricultural revolutions (fertilizers, mechanization, high-yield seeds) boosted food faster than arithmetic growth, while birth control lowered birth rates",
      "Oceans turned into farmland",
      "Governments banned trade"
    ],
    correctAnswer: 1,
    explanation: "Malthus underestimated rapid farm productivity gains and voluntary family planning (demographic transition) that slowed population growth.",
    speedTactic: "Malthus missed: Farm Tech/Green Revolution + Birth control/Urbanization!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 143,
    text: "What does a wide-based, sharply tapering POPULATION PYRAMID indicate about a developing country?",
    options: [
      "An aging population with very low birth rates",
      "A youthful rapidly growing population with high birth rates, high youth dependency, and lower life expectancy",
      "Zero population growth",
      "Excess of elderly pensioners over children"
    ],
    correctAnswer: 1,
    explanation: "A broad bottom (0–14 cohort) signals high fertility and future rapid labour-force expansion, requiring heavy investment in schools and job creation.",
    speedTactic: "Wide-base pyramid = Young fast-growing population (high birth rate, needs schools & jobs)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 144,
    text: "Which type of efficiency is achieved when an economy produces the goods consumers want most (P = MC) rather than just minimizing cost?",
    options: ["Technical efficiency", "Allocative efficiency", "X-inefficiency", "Monopolistic slack"],
    correctAnswer: 1,
    explanation: "Productive/technical efficiency means producing at lowest cost; allocative efficiency means matching output mix to consumer preferences (Price = Marginal Cost).",
    speedTactic: "Lowest cost = Productive efficiency; Right mix consumers want (P=MC) = ALLOCATIVE efficiency!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 145,
    text: "What distinguishes 'HUMAN CAPITAL' from simple raw labour numbers?",
    options: [
      "Human capital is only factory robots",
      "Human capital is the stock of education, technical skills, training, and health embodied in workers that raises productivity",
      "Raw labour always earns more than human capital",
      "Human capital depreciates in 24 hours"
    ],
    correctAnswer: 1,
    explanation: "Investing in schooling, vocational training, and healthcare builds human capital, making each worker-hour far more productive.",
    speedTactic: "Human Capital = Education + Skills + Health inside the workforce!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 146,
    text: "Which economic term describes the practice of a large conglomerate producing MULTIPLE unrelated products (e.g., cement, sugar, flour, and telecoms) to spread business risk?",
    options: [
      "Technical specialization",
      "Risk-bearing economy of scale (diversification)",
      "External diseconomy",
      "Diminishing returns"
    ],
    correctAnswer: 1,
    explanation: "Diversifying across markets and regions cushions a large firm when one sector hits a slump—a key risk-bearing internal economy of scale.",
    speedTactic: "Multiple products/markets to cushion slump = RISK-BEARING economy!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 147,
    text: "Which condition defines 'OVERPOPULATION' in Economics—is it simply having a huge land area or high people per square kilometre?",
    options: [
      "Always > 500 people per km²",
      "When population EXCEEDS the optimum level relative to available resources and technology, causing falling output per head, low living standards, and unemployment",
      "Any country with over 50 million people",
      "Only small islands can be overpopulated"
    ],
    correctAnswer: 1,
    explanation: "Singapore has ultra-high population density yet high GDP per head (not overpopulated); sparse regions with poor resources/tech can still be overpopulated if exceeding optimum.",
    speedTactic: "Overpopulation is NOT just density — it means Population > Optimum -> falling income per head!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 148,
    text: "In the Cobb–Douglas or standard production function Q = f(K, L), if doubling BOTH capital (K) and labour (L) increases output Q by 150% (to 2.5Q), the firm is experiencing:",
    options: [
      "Decreasing returns to scale",
      "Constant returns to scale",
      "Increasing returns to scale",
      "Negative marginal returns"
    ],
    correctAnswer: 2,
    explanation: "Inputs rose by 100% (×2) while output rose by 150% (×2.5 > ×2), demonstrating increasing returns to scale.",
    speedTactic: "Inputs ×2 -> Output > ×2 = Increasing Returns; Output = ×2 = Constant; Output < ×2 = Decreasing!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 149,
    text: "Why is 'BRAIN DRAIN' harmful to developing economies like Nigeria?",
    options: [
      "Foreign companies train local doctors for free",
      "Highly skilled doctors, engineers, and professors educated with domestic resources emigrate abroad, creating local skill shortages",
      "It lowers domestic inflation instantly",
      "It raises rural farm yields"
    ],
    correctAnswer: 1,
    explanation: "Emigration of scarce trained professionals deprives home hospitals, universities, and industries of critical human capital.",
    speedTactic: "Skilled professionals leaving developing country = BRAIN DRAIN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 150,
    text: "What is 'SOCIAL CAPITAL' (or social overhead capital)?",
    options: [
      "Cash inside a private vault",
      "Public infrastructure owned/provided collectively for society—roads, bridges, power grids, ports, schools, and hospitals",
      "Gold jewellery",
      "Company shares"
    ],
    correctAnswer: 1,
    explanation: "Social overhead capital forms the essential physical backbone enabling private agriculture and industry to function efficiently.",
    speedTactic: "Social capital = Public infrastructure (Roads, Power, Ports, Schools)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 151,
    text: "Why is 'OCCUPATIONAL MOBILITY' of a neurosurgeon much lower than that of an unskilled shop attendant?",
    options: [
      "Neurosurgeons dislike money",
      "Specialized training, professional licensing, and high opportunity cost of abandoning years of medical education restrict switching into unrelated trades",
      "Shop attendants earn more",
      "Neurosurgeons cannot relocate geographically"
    ],
    correctAnswer: 1,
    explanation: "Higher specialized skills and licensing barriers reduce occupational mobility (ability to switch jobs), even though geographical mobility may remain high.",
    speedTactic: "Hard to switch job because of specialized training/certificates = low OCCUPATIONAL mobility!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 152,
    text: "In a population census, how does a 'DE FACTO' count differ from a 'DE JURE' count?",
    options: [
      "De facto counts people according to where they are physically present on census night; de jure counts people according to their usual permanent place of residence",
      "De jure counts only citizens over 18",
      "De facto guesses population without visiting homes",
      "De facto excludes children"
    ],
    correctAnswer: 0,
    explanation: "De facto ('in fact') tallies everyone physically found in each house on census night; de jure ('by law') assigns temporary travellers back to their permanent home.",
    speedTactic: "De FACTO = physically found on night; De JURE = permanent usual home!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 153,
    text: "Why is a rising Marginal Product (MP) curve ALWAYS above the Average Product (AP) curve before AP peaks?",
    options: [
      "Because AP is always falling",
      "Whenever the extra (marginal) worker adds MORE than the current team average (MP > AP), the team's average (AP) is pulled upward",
      "Because fixed costs are zero",
      "Because MP equals zero"
    ],
    correctAnswer: 1,
    explanation: "Just like a new batsman scoring above your batting average pulls the average up, MP > AP pulls AP upward; MP < AP pulls AP downward; MP intersects AP at AP's maximum.",
    speedTactic: "Think exam scores! Marginal > Average pulls Average UP; Marginal < Average pulls Average DOWN; intersect at AP MAX!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 154,
    text: "Which factor directly INCREASES the efficiency of labour in an industry?",
    options: [
      "Malnutrition and poor factory lighting",
      "Better education/training, modern tools, fair incentive wages, and healthy working conditions",
      "Frequent power outages",
      "Unpaid wage arrears"
    ],
    correctAnswer: 1,
    explanation: "Labour efficiency (output per worker-hour) responds strongly to training, health, capital equipment quality, management, and fair pay.",
    speedTactic: "Higher Labour Efficiency = Training + Health + Good Tools + Fair Pay!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 155,
    text: "What distinguishes 'VERTICAL INTEGRATION' from 'HORIZONTAL INTEGRATION' when two firms merge?",
    options: [
      "Vertical merges two competing supermarkets; horizontal merges a cocoa farm with a chocolate factory",
      "Horizontal merges firms at the SAME stage of production (e.g., two banks); vertical merges firms at DIFFERENT sequential stages (e.g., a bakery buying a wheat flour mill)",
      "Horizontal always crosses international borders",
      "Vertical means closing the firm"
    ],
    correctAnswer: 1,
    explanation: "Horizontal integration expands market share at one stage (Bank A + Bank B); backward/forward vertical integration secures raw-material supply or retail distribution.",
    speedTactic: "SAME stage (Bank+Bank) = HORIZONTAL; Supply-chain stages (Farm -> Mill -> Bakery) = VERTICAL!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 156,
    text: "Which economic principle is illustrated when a firm retains part of its net profit instead of paying it out as dividends in order to buy new delivery trucks?",
    options: ["Consumption", "Capital accumulation (ploughed-back profit / internal investment)", "Inflation", "Devaluation"],
    correctAnswer: 1,
    explanation: "Sacrificing present dividend consumption to build new capital stock expands productive capacity (capital formation).",
    speedTactic: "Reinvesting profits into new machines/trucks = CAPITAL ACCUMULATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 157,
    text: "In an agricultural production table, why does Stage II (between maximum AP and maximum TP where MP = 0) represent the RATIONAL ZONE of production?",
    options: [
      "Because workers produce negative extra output in Stage II",
      "Because in Stage I fixed land is under-used (AP still rising) and in Stage III extra workers actually REDUCE total output (MP < 0), leaving Stage II as the only efficient range",
      "Because Stage II has zero wages",
      "Because total output is zero in Stage II"
    ],
    correctAnswer: 1,
    explanation: "No rational farmer stops while AP is rising (Stage I) or pays wages for negative MP (Stage III); optimal input choice always sits inside Stage II.",
    speedTactic: "Stage I (MP>AP, too few workers) | Stage II (AP max to TP max -> RATIONAL ZONE) | Stage III (MP<0, crowded)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 158,
    text: "Which type of division of labour refers to Nigeria producing cocoa and crude oil while Japan specializes in electronics and automobiles?",
    options: [
      "Simple division of labour",
      "Complex division of labour within one plant",
      "International / territorial division of labour (regional specialization)",
      "Occupational immobility"
    ],
    correctAnswer: 2,
    explanation: "Geographical or international specialization lets regions focus on products suited to their climate, resources, and comparative advantage.",
    speedTactic: "Countries/regions specializing = TERRITORIAL / INTERNATIONAL division of labour!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 159,
    text: "Which census problem frequently reduces the accuracy of national population counts in developing countries?",
    options: [
      "Excessive computer speed",
      "High illiteracy, poor transport access to remote areas, superstition/fear of taxation, and deliberate inflation of regional figures for political funding",
      "Too many trained enumerators",
      "Lack of rainfall"
    ],
    correctAnswer: 1,
    explanation: "Suspicion about tax/security, impassable rural roads, funding shortages, and politicized headcounts often distort census figures.",
    speedTactic: "Census errors = Tax fear + Illiteracy + Remote access + Political manipulation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 160,
    text: "What is the 'LABOUR FORCE' (working population) of a country?",
    options: [
      "Every human being alive in the country",
      "All able-bodied citizens of working age (typically 15–64) who are either currently employed OR actively seeking employment",
      "Only civil servants in ministries",
      "Students, babies, and retired pensioners"
    ],
    correctAnswer: 1,
    explanation: "The labour force includes both the employed and the actively job-seeking unemployed, excluding full-time students, young children, retirees, and incapacitated persons.",
    speedTactic: "Labour Force = Employed + Unemployed actively job-hunting (excludes kids, retirees, students)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
