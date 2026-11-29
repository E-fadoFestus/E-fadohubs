import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Economic Growth, Development & Quantitative Economics';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic10: Question[] = [
  {
    id: 361,
    text: "How does ECONOMIC GROWTH differ fundamentally from ECONOMIC DEVELOPMENT?",
    options: [
      "Economic growth is purely qualitative while development is purely quantitative",
      "Economic growth refers to a sustained quantitative increase in real GDP/output, whereas economic development is a broader structural improvement encompassing higher living standards, literacy, healthcare, lower poverty, and reduced inequality",
      "Economic development occurs only when population falls to zero",
      "They mean exactly the same thing"
    ],
    correctAnswer: 1,
    explanation: "Growth measures total output expansion; development requires that rising income translates into human welfare, institutional quality, and structural transformation.",
    speedTactic: "Growth = Quantitative (Real GDP UP); Development = Growth + Quality of Life (Health, Education, Equity)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 362,
    text: "Which three core dimensions are combined in the United Nations' HUMAN DEVELOPMENT INDEX (HDI)?",
    options: [
      "Military spending, oil reserves, and tariff rates",
      "Long and healthy life (life expectancy), knowledge (education/schooling), and a decent standard of living (GNI per capita PPP)",
      "Total population, land area, and inflation rate",
      "Exchange rate, stock market cap, and gold holdings"
    ],
    correctAnswer: 1,
    explanation: "Developed by Mahbub ul Haq and Amartya Sen for UNDP, HDI captures Health + Education + Income per capita on a 0-to-1 scale.",
    speedTactic: "HDI = Health (Life Expectancy) + Education (Schooling) + Income (GNI/capita)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 363,
    text: "In W. W. Rostow's five-stage model of economic growth, which stage is marked by a decisive surge in productive investment (>10% of national income), rapid industrial expansion, and self-sustaining growth?",
    options: [
      "Traditional society",
      "Take-off stage",
      "Age of high mass consumption",
      "Pre-conditions for take-off"
    ],
    correctAnswer: 1,
    explanation: "Rostow's 5 stages: (1) Traditional society -> (2) Pre-conditions -> (3) Take-off -> (4) Drive to maturity -> (5) High mass consumption.",
    speedTactic: "Rostow critical turning point (>10% investment & leading manufacturing sectors) = TAKE-OFF stage!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 364,
    text: "Which sequence correctly illustrates Ragnar Nurkse's 'VICIOUS CIRCLE OF POVERTY' on the supply side?",
    options: [
      "High income -> High savings -> Low investment -> Low productivity",
      "Low real income -> Low capacity to save -> Low capital investment -> Low productivity -> Low real income",
      "High exports -> High wages -> High poverty",
      "Low population -> Low inflation -> High poverty"
    ],
    correctAnswer: 1,
    explanation: "Poor households spend nearly all income on survival, leaving minimal savings to finance machinery/infrastructure, locking productivity and incomes low.",
    speedTactic: "Vicious circle: Low Income -> Low Saving -> Low Investment -> Low Productivity -> Low Income!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 365,
    text: "Which type of unemployment arises when a mismatch exists between workers' outdated skills (or location) and the new jobs demanded by a changing economy?",
    options: [
      "Seasonal unemployment",
      "Structural unemployment",
      "Frictional unemployment",
      "Cyclical unemployment"
    ],
    correctAnswer: 1,
    explanation: "Structural unemployment is long-term and stems from technological shifts, regional industrial decline, or skill mismatches—cured by retraining and mobility.",
    speedTactic: "Job search between gigs = Frictional; Recession = Cyclical; Skill/tech mismatch = STRUCTURAL; Harvest off-season = Seasonal!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 366,
    text: "What is 'DISGUISED (hidden) UNEMPLOYMENT' frequently observed in peasant agriculture or overstaffed public offices?",
    options: [
      "Workers refusing high wages",
      "More workers are employed than technically needed, so the MARGINAL PRODUCTIVITY of the extra workers is zero (removing them leaves total output unchanged)",
      "Workers taking annual paid leave",
      "Workers employed in two high-paying tech firms"
    ],
    correctAnswer: 1,
    explanation: "When 8 family members farm a small plot that 4 could cultivate equally well, the excess 4 workers have zero marginal product—disguised unemployment.",
    speedTactic: "Disguised unemployment = Zero Marginal Product of excess workers (MP = 0)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 367,
    text: "Why is heavy dependence on a SINGLE primary export (such as crude oil in Nigeria) risky for long-term economic development?",
    options: [
      "Oil prices never fluctuate on world markets",
      "Global oil price crashes immediately trigger severe fiscal deficits, foreign-exchange crises, inflation, and stalled infrastructure budgets ('Dutch Disease' / mono-economy shock)",
      "Oil exports employ 95% of rural labour directly",
      "Oil revenues guarantee zero corruption automatically"
    ],
    correctAnswer: 1,
    explanation: "A mono-product economy lacks diversified tax and export buffers and suffers 'Dutch Disease' when booming resource inflows crowd out agriculture and manufacturing.",
    speedTactic: "Mono-economy hazard = Boom-bust vulnerability + 'Dutch Disease' hurting farming/factories!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 368,
    text: "What is the main objective of 'INDICATIVE ECONOMIC PLANNING' (used in mixed economies) compared with rigid command planning?",
    options: [
      "Ordering every private shopkeeper how many loaves to bake",
      "Setting broad national macroeconomic targets and coordinating public infrastructure/incentives to guide private investment voluntarily rather than coercively",
      "Abolishing all private property",
      "Eliminating commercial banks"
    ],
    correctAnswer: 1,
    explanation: "Indicative planning relies on fiscal/monetary signals, forecasts, and public-private coordination without nationalizing private enterprise.",
    speedTactic: "Command = Mandatory quotas; Indicative = Government targets + incentives guiding private sector!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 369,
    text: "Which major challenge most directly limits industrial growth and raises unit production costs for small manufacturers in Nigeria?",
    options: [
      "Excess cheap electricity supply",
      "Inadequate infrastructure—especially unreliable grid electricity forcing costly self-generation, poor transport networks, and high cost of credit",
      "Overabundance of paved rural highways",
      "Too few consumers in domestic cities"
    ],
    correctAnswer: 1,
    explanation: "Self-powering factories with diesel generators, port congestion, and high commercial lending rates erode manufacturing competitiveness.",
    speedTactic: "Top Nigerian industrialization bottleneck = Power/infrastructure deficit + high borrowing cost!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 370,
    text: "What does a 'GINI COEFFICIENT' of 0.65 vs 0.25 indicate about a nation's income distribution?",
    options: [
      "0.65 means perfectly equal income distribution",
      "0.65 indicates MUCH HIGHER income inequality than 0.25 (since 0 = perfect equality and 1 = complete inequality)",
      "0.25 means higher poverty",
      "Gini measures tariff rates only"
    ],
    correctAnswer: 1,
    explanation: "Derived from the Lorenz curve, the Gini coefficient ranges from 0 (everyone earns identically) to 1 (one person earns all national income).",
    speedTactic: "Gini: 0 = Total Equality; 1 = Total Inequality -> Higher Gini = Wider Rich–Poor Gap!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 371,
    text: "On a LORENZ CURVE diagram, what does the 45-degree diagonal line represent?",
    options: [
      "Maximum income inequality",
      "Line of perfect income equality (every X% of population receives exactly X% of income)",
      "Break-even firm revenue",
      "Minimum wage threshold"
    ],
    correctAnswer: 1,
    explanation: "The farther the actual Lorenz curve sags away from the 45-degree equality diagonal, the greater the income inequality.",
    speedTactic: "Lorenz Curve: 45° line = Perfect Equality; Bigger bow below line = Greater Inequality!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 372,
    text: "Find the ARITHMETIC MEAN of the monthly savings (in ₦'000) of 6 traders: 12, 18, 15, 21, 14, 16.",
    options: [
      "15",
      "16",
      "17",
      "18"
    ],
    correctAnswer: 1,
    explanation: "Sum = 12 + 18 + 15 + 21 + 14 + 16 = 96. Mean = 96 ÷ 6 = 16 (₦16,000).",
    speedTactic: "Sum = 96; Mean = 96 ÷ 6 = 16!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 373,
    text: "Given the grouped marks/values with frequencies: Value x = [10, 20, 30, 40] and Frequency f = [2, 5, 2, 1], calculate the WEIGHTED MEAN.",
    options: [
      "20",
      "22",
      "25",
      "24"
    ],
    correctAnswer: 1,
    explanation: "Sum(fx) = (10×2) + (20×5) + (30×2) + (40×1) = 20 + 100 + 60 + 40 = 220. Sum(f) = 2 + 5 + 2 + 1 = 10. Mean = 220 ÷ 10 = 22.",
    speedTactic: "Σfx = 220; Σf = 10 -> Mean = 220 ÷ 10 = 22!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 374,
    text: "Find the MEDIAN of the following daily output figures: 24, 19, 31, 15, 28, 22, 19, 35.",
    options: [
      "22",
      "23",
      "24",
      "19"
    ],
    correctAnswer: 1,
    explanation: "Sort ascending: 15, 19, 19, 22, 24, 28, 31, 35 (8 values). Middle pair = 4th (22) and 5th (24). Median = (22 + 24) ÷ 2 = 23.",
    speedTactic: "Always SORT first! Middle two of 8 values are 22 & 24 -> average = 23!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 375,
    text: "Which measure of central tendency is LEAST affected by extreme outlier incomes (such as one billionaire living in a village of low-income farmers)?",
    options: [
      "Arithmetic mean",
      "Median",
      "Range",
      "Geometric total"
    ],
    correctAnswer: 1,
    explanation: "Extreme values pull the arithmetic mean sharply upward, whereas the median only depends on rank order and remains representative of typical households.",
    speedTactic: "Outlier-resistant central average for skewed income data = MEDIAN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 376,
    text: "In a pie chart representing a national budget of ₦24 trillion, Education receives ₦4 trillion. What angle (in degrees) represents Education on the pie chart?",
    options: [
      "45°",
      "60°",
      "72°",
      "90°"
    ],
    correctAnswer: 1,
    explanation: "Sector angle = (4 / 24) × 360° = (1/6) × 360° = 60°.",
    speedTactic: "(Part ÷ Total) × 360° = (4 ÷ 24) × 360° = 360 ÷ 6 = 60°!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 377,
    text: "For the dataset: 4, 8, 6, 10, 12, calculate the VARIANCE (population variance) and STANDARD DEVIATION.",
    options: [
      "Variance = 4; SD = 2",
      "Variance = 8; SD = √8 (≈ 2.83)",
      "Variance = 10; SD = 3.16",
      "Variance = 6; SD = 2.45"
    ],
    correctAnswer: 1,
    explanation: "Mean = (4+8+6+10+12)/5 = 40/5 = 8. Deviations from 8: −4, 0, −2, +2, +4. Squared deviations: 16 + 0 + 4 + 4 + 16 = 40. Variance = 40 ÷ 5 = 8; SD = √8 ≈ 2.83.",
    speedTactic: "Mean=8 -> Squared diffs = 16+0+4+4+16 = 40 -> Var = 40/5 = 8 -> SD = √8!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 378,
    text: "Given values: 14, 29, 8, 41, 19, 33, find the RANGE and MEAN DEVIATION advantage of Standard Deviation over Range.",
    options: [
      "Range = 33; Standard Deviation uses ALL observations rather than just the two extremes",
      "Range = 19; Standard Deviation ignores the mean",
      "Range = 41; Range uses every observation",
      "Range = 25; Mean equals range"
    ],
    correctAnswer: 0,
    explanation: "Range = Max − Min = 41 − 8 = 33. Unlike Range (which only inspects extremes), Variance/SD incorporates every observation around the mean.",
    speedTactic: "Range = Max − Min = 41 − 8 = 33; SD beats Range because it uses EVERY data point!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 379,
    text: "If a basket of goods costs ₦25,000 in the base year (2020 = 100) and rises to ₦35,000 in 2024, what is the simple Price Index for 2024 and the cumulative percentage price increase?",
    options: [
      "Index = 125; +25%",
      "Index = 140; +40%",
      "Index = 71.4; −28.6%",
      "Index = 110; +10%"
    ],
    correctAnswer: 1,
    explanation: "Price Index = (35,000 / 25,000) × 100 = 1.4 × 100 = 140, representing a 40% increase over the base year.",
    speedTactic: "(Current ÷ Base) × 100 = (35 ÷ 25) × 100 = 140 (+40%)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 380,
    text: "What does the 'DEPENDENCY RATIO' measure in demographic economics?",
    options: [
      "Imports divided by exports",
      "The ratio of economically dependent age groups (children 0–14 plus elderly 65+) to the working-age population (15–64)",
      "Debt divided by taxes",
      "Rural farmers divided by city bankers"
    ],
    correctAnswer: 1,
    explanation: "A high youth or elderly dependency ratio places heavier fiscal pressure on working taxpayers to fund schools, healthcare, and pensions.",
    speedTactic: "Dependency Ratio = (Children 0–14 + Elderly 65+) ÷ Working Age (15–64)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 381,
    text: "How does Thomas Malthus's Population Theory argue that population and food supply grow over time?",
    options: [
      "Food grows exponentially while population stays constant",
      "Population tends to grow in GEOMETRIC progression (1, 2, 4, 8, 16...) while food supply grows only in ARITHMETIC progression (1, 2, 3, 4, 5...), eventually triggering famine/checks unless preventive restraint is practiced",
      "Both grow at identical rates forever",
      "Technology instantly halves population"
    ],
    correctAnswer: 1,
    explanation: "Malthus warned of subsistence crises unless 'preventive checks' (moral restraint/delayed marriage) curb births before 'positive checks' (famine, war, disease) strike.",
    speedTactic: "Malthus: Population = Geometric (×2); Food = Arithmetic (+1) -> Check via Preventive or Positive checks!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 382,
    text: "What defines an 'OPTIMUM POPULATION' for a country given its current resources and technology?",
    options: [
      "The absolute largest headcount possible",
      "The population size that yields the HIGHEST output (income) per head given existing capital, land, and technology",
      "Zero population growth at any output",
      "Equal rural and urban counts"
    ],
    correctAnswer: 1,
    explanation: "Below optimum = underpopulated (resources under-utilized); above optimum = overpopulated (diminishing returns reduce output per person); at optimum = peak GDP per capita.",
    speedTactic: "Optimum Population = Population size where OUTPUT PER HEAD is MAXIMUM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 383,
    text: "Which economic policy best addresses 'IMPORT-SUBSTITUTION INDUSTRIALIZATION (ISI)' in a developing nation?",
    options: [
      "Eliminating all local factories and importing everything",
      "Developing domestic manufacturing plants (backed by targeted infant-industry tariffs and credit) to produce goods formerly imported, saving foreign exchange and creating urban jobs",
      "Exporting only unprocessed crude minerals forever",
      "Banning domestic consumption"
    ],
    correctAnswer: 1,
    explanation: "ISI replaces imported consumer and intermediate goods with domestic production, though economists advise pairing it with Export-Oriented Industrialization (EOI) to stay competitive.",
    speedTactic: "Produce locally what we used to import = IMPORT SUBSTITUTION (ISI); Produce to sell abroad = EXPORT PROMOTION (EOI)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 384,
    text: "If total demand in a linear market is Qd = 100 − 4P and total supply is Qs = 20 + 6P, find the EQUILIBRIUM PRICE (P*) and EQUILIBRIUM QUANTITY (Q*).",
    options: [
      "P* = 10, Q* = 60",
      "P* = 8, Q* = 68",
      "P* = 6, Q* = 76",
      "P* = 12, Q* = 52"
    ],
    correctAnswer: 1,
    explanation: "Set Qd = Qs: 100 − 4P = 20 + 6P -> 80 = 10P -> P* = 8. Substitute back: Q* = 100 − 4(8) = 68 (check: 20 + 6(8) = 68).",
    speedTactic: "100 − 4P = 20 + 6P -> 10P = 80 -> P* = 8; Q* = 100 − 32 = 68!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 385,
    text: "Using the linear consumption function C = 50 + 0.75Y (in ₦bn), calculate Consumption (C) and Saving (S) when National Income Y = ₦400bn.",
    options: [
      "C = ₦300bn; S = ₦100bn",
      "C = ₦350bn; S = ₦50bn",
      "C = ₦250bn; S = ₦150bn",
      "C = ₦400bn; S = ₦0bn"
    ],
    correctAnswer: 1,
    explanation: "C = 50 + 0.75(400) = 50 + 300 = ₦350bn. Since Y = C + S, S = 400 − 350 = ₦50bn.",
    speedTactic: "C = 50 + 300 = 350; S = Y − C = 400 − 350 = ₦50bn!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 386,
    text: "Which statement accurately describes 'CAPITAL FORMATION' (capital accumulation) as an engine of economic growth?",
    options: [
      "Printing paper banknotes rapidly",
      "Sacrificing a share of current consumption to save and invest in physical machinery, power grids, ports, and human skills that raise future productive capacity",
      "Increasing luxury import spending",
      "Depleting forests without replanting"
    ],
    correctAnswer: 1,
    explanation: "Raising the stock of physical and human capital shifts the Production Possibility Curve outward over time.",
    speedTactic: "Save now -> Build factories/roads/skills -> Higher future output = CAPITAL FORMATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 387,
    text: "Which Nigerian institution coordinates national economic data collection—including official CPI inflation, GDP growth, and labour-force surveys?",
    options: [
      "EFCC",
      "National Bureau of Statistics (NBS)",
      "NAFDAC",
      "FRSC"
    ],
    correctAnswer: 1,
    explanation: "The National Bureau of Statistics (NBS) is Nigeria's statutory statistical agency publishing CPI, GDP, trade, and employment figures.",
    speedTactic: "Official Nigerian GDP/CPI/Unemployment stats = NATIONAL BUREAU OF STATISTICS (NBS)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 388,
    text: "What does 'SUSTAINABLE DEVELOPMENT' mean in modern development economics?",
    options: [
      "Maximizing coal and timber extraction regardless of pollution",
      "Development that meets the needs of the present generation without compromising the ability of future generations to meet their own needs (balancing economic growth, social inclusion, and environmental stewardship)",
      "Halting all industrial activity globally",
      "Doubling foreign debt every decade"
    ],
    correctAnswer: 1,
    explanation: "Coined by the 1987 Brundtland Report and embodied in the UN SDGs, sustainable development integrates economic viability, social equity, and ecological conservation.",
    speedTactic: "Meet today's needs WITHOUT harming future generations' resources = SUSTAINABLE DEVELOPMENT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 389,
    text: "In a frequency distribution table, which graphical diagram is MOST suitable for displaying discrete categorical comparisons (like export shares of cocoa, oil, sesame, and rubber), and which is best for continuous grouped intervals?",
    options: [
      "Bar chart for discrete categories; Histogram (with touching bars) for continuous grouped class intervals",
      "Histogram for discrete nominal categories; Pie chart for time series",
      "Scatter plot for single proportions",
      "Ogive for nominal names"
    ],
    correctAnswer: 0,
    explanation: "Bar charts have gaps separating distinct categories; histograms have adjacent bars whose widths match continuous class boundaries and areas reflect frequencies.",
    speedTactic: "Categories with gaps = Bar Chart; Continuous numeric intervals touching = Histogram; Trend over years = Line Graph!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 390,
    text: "What is 'BRAIN DRAIN' (human capital flight) and why does it hinder development in low-income economies?",
    options: [
      "Excess rainfall damaging farms",
      "Emigration of highly trained doctors, engineers, nurses, and tech specialists abroad, depriving the home economy of skilled labour and public training investments",
      "Overbuilding technical universities locally",
      "Hiring foreign consultants temporarily"
    ],
    correctAnswer: 1,
    explanation: "Though diaspora remittances provide partial FX relief, losing scarce physicians, engineers, and educators weakens domestic health systems and innovation.",
    speedTactic: "Skilled doctors/engineers migrating abroad = BRAIN DRAIN (loss of human capital)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 391,
    text: "When a country has a 'YOUTHFUL POPULATION' (large proportion under age 25), what converts that age structure into a 'DEMOGRAPHIC DIVIDEND' rather than mass unemployment?",
    options: [
      "Cutting education budgets to zero",
      "Investing heavily in quality education, technical skills, healthcare, and job-creating industries as youth enter working age alongside declining fertility",
      "Banning private businesses",
      "Raising tariffs on textbooks"
    ],
    correctAnswer: 1,
    explanation: "East Asia's rapid growth relied on turning a large youth cohort into a healthy, skilled, productively employed workforce as dependency ratios fell.",
    speedTactic: "Youth bulge + Education + Skills + Jobs = DEMOGRAPHIC DIVIDEND!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 392,
    text: "Given the set of test scores: 5, 7, 7, 9, 10, 12, 7, 15, identify the MODE and explain one limitation of using the mode alone.",
    options: [
      "Mode = 9; it always exceeds the maximum",
      "Mode = 7; a dataset may have NO mode or MULTIPLE modes and ignores all other values in calculations",
      "Mode = 10; it equals the arithmetic mean",
      "Mode = 15; it is strictly for continuous data"
    ],
    correctAnswer: 1,
    explanation: "7 appears three times (most frequent). While great for spotting popular shoe sizes, a distribution can be bimodal/multimodal and isn't algebraically manipulable.",
    speedTactic: "Mode = Most Frequent (7 appears 3 times); Weakness = Can be non-unique or absent & ignores other numbers!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 393,
    text: "In correlation analysis between Advertising Spend (X) and Sales Revenue (Y), what does a Pearson correlation coefficient r = +0.92 indicate?",
    options: [
      "No relationship between X and Y",
      "A very strong POSITIVE linear association (higher ad spend closely accompanies higher sales), though correlation alone does not automatically prove causation",
      "A strong negative relationship",
      "A calculation error since r cannot exceed 0.5"
    ],
    correctAnswer: 1,
    explanation: "Correlation r ranges from −1 to +1. Values near +1 reflect strong positive co-movement, though rigorous proof of causation requires controlled evidence.",
    speedTactic: "r near +1 = Strong Positive link; r near −1 = Strong Negative; r = 0 = No linear link!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 394,
    text: "Which Nigerian development bank specifically provides long-term concessionary financing to micro, small, and medium manufacturing/industrial enterprises?",
    options: [
      "Federal Mortgage Bank",
      "Bank of Industry (BOI)",
      "Debt Management Office (DMO)",
      "FIRS"
    ],
    correctAnswer: 1,
    explanation: "The Bank of Industry (BOI) finances industrial machinery, agro-processing, and MSMEs, whereas NEXIM backs non-oil exports and Bank of Agriculture (BOA) funds farming.",
    speedTactic: "Factory/MSME long-term credit = BOI; Farming = BOA; Non-oil export credit = NEXIM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 395,
    text: "If Real GDP grows by 5% in a year while the population grows by 3%, approximately how fast did REAL GDP PER CAPITA grow?",
    options: [
      "8%",
      "2%",
      "5%",
      "−2%"
    ],
    correctAnswer: 1,
    explanation: "Growth in income per head ≈ Real GDP growth − Population growth = 5% − 3% = +2%. (If population grew faster than GDP, living standards per person would fall.)",
    speedTactic: "Per Capita Growth ≈ GDP Growth (%) − Population Growth (%) = 5% − 3% = 2%!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 396,
    text: "Which feature distinguishes 'ECONOMIC PLANNING' in a mixed economy from an annual government budget alone?",
    options: [
      "Budgets cover 10 years while plans cover 1 month",
      "A development plan sets multi-year (e.g., 4- or 5-year) structural transformation goals across sectors, whereas an annual budget specifies one year's expected revenue and expenditure",
      "Plans require no data",
      "Budgets forbid capital spending"
    ],
    correctAnswer: 1,
    explanation: "Multi-year development plans coordinate long-gestation projects (railways, dams, power plants) executed incrementally through annual budgets.",
    speedTactic: "Development Plan = Multi-year structural roadmap; Annual Budget = 1-year revenue & spending bill!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 397,
    text: "How does 'TRANSFER OF TECHNOLOGY' to developing countries become genuinely sustainable rather than remaining superficial?",
    options: [
      "Importing sealed machines that only foreign technicians can repair",
      "Combining imported equipment with local engineering education, R&D adaptation, patent/licensing partnerships, and domestic technician training ('absorptive capacity')",
      "Banning internet access",
      "Replacing all STEM schools with manual labour"
    ],
    correctAnswer: 1,
    explanation: "True technology transfer builds local human mastery to operate, maintain, adapt, and eventually innovate technologies domestically.",
    speedTactic: "Real Tech Transfer = Machines + Local STEM skills, R&D & maintenance mastery!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 398,
    text: "Using the simple total-expenditure index formula (Laspeyres base-weighted price index): Base-year quantities q0 = [10, 5], Base prices p0 = [₦4, ₦10], Current prices p1 = [₦6, ₦12]. Compute the Laspeyres Price Index.",
    options: [
      "125.0",
      "133.3",
      "150.0",
      "115.0"
    ],
    correctAnswer: 1,
    explanation: "Base basket cost Σ(p0·q0) = (4×10) + (10×5) = 40 + 50 = 90. Current cost of base basket Σ(p1·q0) = (6×10) + (12×5) = 60 + 60 = 120. Laspeyres Index = (120 ÷ 90) × 100 = 133.3.",
    speedTactic: "Laspeyres = [Σ(p1·q0) ÷ Σ(p0·q0)] × 100 = (120 ÷ 90) × 100 = 133.3!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 399,
    text: "Which factor explains why 'MICROFINANCE BANKS' are vital for grassroots economic development in rural and urban informal sectors?",
    options: [
      "They only lend multi-billion-naira loans to oil majors",
      "They extend small, accessible working-capital loans and savings services to micro-entrepreneurs, market women, and smallholder farmers who lack formal bank collateral",
      "They print national banknotes",
      "They eliminate all business risk"
    ],
    correctAnswer: 1,
    explanation: "By using group-lending guarantees and tailored micro-credit, microfinance brings unbanked entrepreneurs into formal credit markets and alleviates poverty.",
    speedTactic: "Microfinance = Small collateral-free/group loans + savings for MSMEs & market traders!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 400,
    text: "If an economy's Marginal Propensity to Save (MPS) is 0.25 and autonomous government infrastructure spending rises by ₦200bn, calculate the total projected increase in National Income.",
    options: [
      "₦250bn",
      "₦800bn",
      "₦500bn",
      "₦1,000bn"
    ],
    correctAnswer: 1,
    explanation: "Multiplier k = 1 / MPS = 1 / 0.25 = 4. Total ΔY = k × ΔG = 4 × ₦200bn = ₦800bn.",
    speedTactic: "k = 1 ÷ 0.25 = 4; ΔY = 4 × ₦200bn = ₦800bn!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
