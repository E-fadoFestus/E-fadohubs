import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Basic Concepts, Scarcity & Economic Systems';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic01: Question[] = [
  {
    id: 1,
    text: "Which economist famously defined Economics as 'the science which studies human behaviour as a relationship between ends and scarce means which have alternative uses'?",
    options: ["Adam Smith", "Alfred Marshall", "Lionel Robbins", "John Maynard Keynes"],
    correctAnswer: 2,
    explanation: "Professor Lionel Robbins (1932) gave the widely accepted scarcity definition linking unlimited ends (wants) with limited resources having alternative uses.",
    speedTactic: "Scarcity + Alternative uses = LIONEL ROBBINS (1932); Wealth = Adam Smith; Welfare = Marshall!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 2,
    text: "What is the fundamental economic problem facing EVERY society, whether rich or poor?",
    options: ["Inflation", "Scarcity of resources relative to unlimited human wants", "High taxation", "Lack of paper money"],
    correctAnswer: 1,
    explanation: "Because productive resources (land, labour, capital) are finite while human wants are insatiable, scarcity forces every society to make choices.",
    speedTactic: "Scarcity (limited means vs unlimited wants) -> forces CHOICE -> creates OPPORTUNITY COST!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 3,
    text: "A student has ₦5,000 and wants to buy either a Biology textbook (₦5,000), a pair of shoes (₦5,000), or a backpack (₦5,000), listed in that order of preference. If she buys the textbook, what is her opportunity cost?",
    options: [
      "₦5,000 in cash",
      "The pair of shoes (the next best alternative foregone)",
      "Both the shoes and the backpack together",
      "The textbook itself"
    ],
    correctAnswer: 1,
    explanation: "Opportunity cost is the single next highest-valued alternative sacrificed when a choice is made—here, the shoes ranked #2 on her scale of preference.",
    speedTactic: "Opportunity cost = NEXT BEST alternative foregone (Item #2 ONLY, never money spent)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 4,
    text: "How does a 'scale of preference' help a rational consumer or government allocate scarce resources?",
    options: [
      "It eliminates scarcity completely",
      "It ranks pressing wants in order of importance so the most urgent needs are satisfied first",
      "It doubles household income",
      "It forces all citizens to buy the same items"
    ],
    correctAnswer: 1,
    explanation: "A scale of preference arranges unsatisfied wants from highest priority to lowest, enabling rational choice and minimizing waste.",
    speedTactic: "Scale of preference = ranked list of wants -> guides rational CHOICE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 5,
    text: "On a Production Possibility Curve (PPC / PPF), what does a point lying STRICTLY INSIDE the curve indicate?",
    options: [
      "Full employment and maximum efficiency",
      "Unattainable output given current technology",
      "Unemployment or inefficient under-utilization of available resources",
      "Economic growth"
    ],
    correctAnswer: 2,
    explanation: "Points ON the PPC show full/efficient use of resources; points INSIDE show idle/unemployed resources; points OUTSIDE are currently unattainable without growth.",
    speedTactic: "PPC: ON curve = Efficient; INSIDE = Unemployment/Inefficient; OUTSIDE = Unattainable!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 6,
    text: "What causes an entire Production Possibility Curve (PPC) to shift OUTWARD to the right?",
    options: [
      "Severe recession and factory closures",
      "Technological progress, discovery of new resources, or an increase in skilled labour/capital",
      "Reallocating workers from farming to textiles along the existing curve",
      "Destruction of infrastructure by flood"
    ],
    correctAnswer: 1,
    explanation: "An outward PPC shift represents long-run economic growth—expanded productive capacity due to better technology, education, capital accumulation, or new resources.",
    speedTactic: "Outward PPC shift = ECONOMIC GROWTH (new tech, more capital/resources)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 7,
    text: "Why is a typical Production Possibility Curve bowed OUTWARD (concave to the origin)?",
    options: [
      "Resources are equally productive in every industry",
      "Law of increasing opportunity cost: resources are specialized and not equally adaptable to producing both goods",
      "Consumer wants are decreasing",
      "Prices always fall as output grows"
    ],
    correctAnswer: 1,
    explanation: "Shifting resources suited for farming into microchip factories yields smaller and smaller gains in microchips per unit of food given up, raising opportunity cost.",
    speedTactic: "Bowed-out PPC = INCREASING opportunity cost (resources are specialized); Straight-line PPC = constant cost!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 8,
    text: "Which basic economic problem asks 'Should maize be planted using mechanized tractors or manual labour?'",
    options: [
      "What to produce?",
      "How to produce?",
      "For whom to produce?",
      "Where to export?"
    ],
    correctAnswer: 1,
    explanation: "'How to produce' addresses choice of production technique—capital-intensive (tractors/machines) versus labour-intensive (human workers)—to minimize cost.",
    speedTactic: "What = goods/quantities; HOW = technique (Labour vs Capital); For Whom = income distribution!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 9,
    text: "Which statement is a NORMATIVE economic statement rather than a positive economic statement?",
    options: [
      "Raising the petrol pump price reduced petrol quantity demanded by 12% last year",
      "The Central Bank's policy rate is currently above 20%",
      "The government ought to spend more on rural healthcare than on highway construction",
      "Nigeria's inflation rate exceeded 15% in that fiscal year"
    ],
    correctAnswer: 2,
    explanation: "Positive statements describe testable facts ('what is'); normative statements express value judgments ('what ought to be' / 'should') that cannot be proved or disproved empirically.",
    speedTactic: "Positive = testable FACT ('is'); Normative = VALUE JUDGMENT ('ought / should / fair')!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 10,
    text: "Which economic system relies primarily on private ownership of productive resources, profit motive, and the price mechanism ('invisible hand') to allocate goods?",
    options: [
      "Command (socialist) economy",
      "Free-market (capitalist) economy",
      "Traditional subsistence economy",
      "Feudal economy"
    ],
    correctAnswer: 1,
    explanation: "Capitalism features private property rights, consumer sovereignty, freedom of enterprise, and decentralized allocation through supply and demand prices.",
    speedTactic: "Private ownership + Profit + Price mechanism = CAPITALISM (Market economy)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 11,
    text: "How are the basic questions of 'What, How, and For Whom to produce' answered in a centrally planned (socialist/command) economy?",
    options: [
      "By stock market speculators",
      "By a central state planning authority owning major means of production",
      "By consumer boycotts",
      "By random lottery"
    ],
    correctAnswer: 1,
    explanation: "In a command economy, the state owns land and capital and sets output targets, wages, and distribution according to national social plans rather than private profit.",
    speedTactic: "State ownership + Central planning board = SOCIALISM (Command economy)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 12,
    text: "Why are most real-world economies—including Nigeria, the UK, and Ghana—classified as MIXED economies?",
    options: [
      "They use both coins and banknotes",
      "They combine private enterprise and market price signals with government regulation, taxation, and public provision of essential goods",
      "Half the population works in farming and half in mining",
      "They ban foreign trade"
    ],
    correctAnswer: 1,
    explanation: "A mixed economy harnesses market efficiency in private sectors while the state corrects market failures, supplies public goods (roads, defence), and runs welfare policies.",
    speedTactic: "Mixed economy = Private sector + Public/Government intervention together!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 13,
    text: "Which of the following is classified as a FREE GOOD rather than an economic good?",
    options: [
      "Bottled spring water sold in a supermarket",
      "Abundant natural sunlight and ambient air in an open village",
      "Public highway built with tax revenue",
      "Free public primary education"
    ],
    correctAnswer: 1,
    explanation: "A free good is so abundant in nature that it has zero opportunity cost and zero price (unlike 'free' government clinics or schools, which use scarce tax resources and have opportunity cost!).",
    speedTactic: "Free good = ZERO scarcity & ZERO opportunity cost (ambient air, sunlight) — 'free' govt schools are still ECONOMIC goods!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 14,
    text: "Which topic belongs strictly to MACROECONOMICS rather than microeconomics?",
    options: [
      "How a bakery decides the price of a loaf of bread",
      "Price elasticity of demand for cement",
      "National unemployment rate, GDP growth, and economy-wide inflation",
      "A household's monthly allocation between rice and beans"
    ],
    correctAnswer: 2,
    explanation: "Microeconomics studies individual consumers, firms, and single markets; macroeconomics examines aggregate variables of the entire economy (GDP, inflation, unemployment, BOP).",
    speedTactic: "Micro = individual firm/household/good; Macro = WHOLE economy (GDP, Inflation, Unemployment)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 15,
    text: "Which pair correctly illustrates a CAPITAL (producer) good vs a CONSUMER good?",
    options: [
      "Loaf of bread = capital good; Sewing machine in a tailoring shop = consumer good",
      "Industrial lathe machine = capital good; Shoes worn by a student = consumer good",
      "Cinema ticket = capital good; Factory building = consumer good",
      "Drinking water = capital good; Rice = capital good"
    ],
    correctAnswer: 1,
    explanation: "Consumer goods satisfy final human wants directly; capital/producer goods are man-made assets used to produce other goods and services.",
    speedTactic: "Direct satisfaction = Consumer good; Used to make other goods = Capital good!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 16,
    text: "What are the TWO key defining features of a pure PUBLIC GOOD (such as national defence or street lighting)?",
    options: [
      "High price and scarcity",
      "Non-rivalry in consumption and non-excludability",
      "Private ownership and profit maximization",
      "Produced only by monopolies"
    ],
    correctAnswer: 1,
    explanation: "One person's benefit from street lighting or national defence does not reduce availability to others (non-rival) and non-payers cannot easily be excluded (free-rider problem), so governments provide them.",
    speedTactic: "Public good = NON-RIVAL + NON-EXCLUDABLE -> causes Free-Rider problem!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 17,
    text: "Which branch of Economics uses mathematical equations and statistical data to test economic theories empirically?",
    options: ["Normative economics", "Econometrics", "Economic history", "Welfare economics"],
    correctAnswer: 1,
    explanation: "Econometrics applies statistical regression and mathematical modelling to real economic data to quantify relationships and test hypotheses.",
    speedTactic: "Economics + Statistics/Math testing = ECONOMETRICS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 18,
    text: "If an economy can produce either (100 bags of rice, 0 tractors) or (80 bags of rice, 10 tractors) along a straight-line PPC, what is the opportunity cost of 1 tractor?",
    options: ["10 bags of rice", "2 bags of rice", "0.5 bags of rice", "8 bags of rice"],
    correctAnswer: 1,
    explanation: "Gaining 10 tractors sacrifices 100 − 80 = 20 bags of rice. Opportunity cost per tractor = 20 ÷ 10 = 2 bags of rice.",
    speedTactic: "Opp. Cost of 1 tractor = Rice lost ÷ Tractors gained = 20 ÷ 10 = 2 bags!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 19,
    text: "Why is 'Economics' classified as a SOCIAL science rather than a physical science like Physics or Chemistry?",
    options: [
      "It never uses graphs or equations",
      "It studies unpredictable human behaviour and social choices where controlled laboratory experiments are impossible",
      "It relies purely on guesswork",
      "It studies only rocks and plants"
    ],
    correctAnswer: 1,
    explanation: "Economics uses the scientific method (observation, hypothesis, testing) but investigates conscious human beings under changing social conditions ('ceteris paribus').",
    speedTactic: "Social science = studies human behaviour scientifically (hence needs 'ceteris paribus')!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 20,
    text: "What does the Latin phrase 'ceteris paribus' mean when stating economic laws like the law of demand?",
    options: [
      "In the very long run",
      "All other influencing factors being held constant",
      "Assuming infinite resources",
      "With government price control"
    ],
    correctAnswer: 1,
    explanation: "Economists isolate the effect of one variable (e.g., price on quantity demanded) by assuming income, tastes, and prices of other goods stay unchanged ('ceteris paribus').",
    speedTactic: "Ceteris paribus = 'Other things being equal / held constant'!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 21,
    text: "Which economic concept explains why 'there is no such thing as a free lunch'?",
    options: [
      "Diminishing returns",
      "Opportunity cost: even goods offered at zero money price use scarce resources that could have produced something else",
      "Inflation",
      "Comparative advantage"
    ],
    correctAnswer: 1,
    explanation: "Every production decision uses scarce land, labour, and capital; someone ultimately bears the opportunity cost of foregone alternatives.",
    speedTactic: "'No free lunch' = EVERYTHING involving scarce resources has an OPPORTUNITY COST!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 22,
    text: "Which of the following is an example of a MERIT GOOD whose consumption society actively encourages via subsidies or free provision because individuals tend to underconsume it?",
    options: [
      "Cigarettes",
      "Vaccination and basic primary education",
      "Luxury sports cars",
      "Alcoholic spirits"
    ],
    correctAnswer: 1,
    explanation: "Merit goods (education, immunization, healthcare) generate positive externalities beyond private benefit, whereas demerit goods (tobacco) cause negative externalities.",
    speedTactic: "Merit good = Education/Vaccines (subsidized); Demerit good = Cigarettes/Alcohol (taxed)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 23,
    text: "In a pure free-market economy, what major disadvantage commonly arises alongside high efficiency?",
    options: [
      "Zero consumer choice",
      "Wide income inequality, neglect of public/merit goods, and emergence of private monopolies",
      "Total absence of profit motive",
      "Excessive state bureaucracy"
    ],
    correctAnswer: 1,
    explanation: "Unregulated markets reward purchasing power ('for whom' goes to the wealthy), ignore external costs like pollution, and allow dominant firms to form monopolies.",
    speedTactic: "Market failure cons = Inequality + Monopolies + Pollution + Under-provision of public goods!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 24,
    text: "What is the key difference between WEALTH and INCOME in economics?",
    options: [
      "Wealth is a FLOW over a period of time; income is a STOCK at a point in time",
      "Wealth is a STOCK of valuable assets owned at a point in time; income is a FLOW of earnings received over a period (e.g., per month/year)",
      "Only gold counts as income",
      "They are identical concepts"
    ],
    correctAnswer: 1,
    explanation: "Wealth (houses, shares, machinery, bank savings) is measured at an instant (stock), whereas wages, rent, and profits are earned continuously over time (flow).",
    speedTactic: "Wealth = STOCK (snapshot); Income = FLOW (per week/month/year)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 25,
    text: "What is 'CONSUMER SOVEREIGNTY' in a capitalist market system?",
    options: [
      "The government dictates what factories produce",
      "Consumers' spending choices ('dollar/naira votes') ultimately determine what goods and services firms produce",
      "Shopkeepers set prices without competition",
      "Producers force households to buy surplus stock"
    ],
    correctAnswer: 1,
    explanation: "Firms earn profits only by producing goods consumers are willing to buy; hence consumers act as 'king' directing resource allocation.",
    speedTactic: "Consumer Sovereignty = 'Consumer is King' — spending guides what firms produce!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 26,
    text: "Why is Economics concerned with 'scarce means having ALTERNATIVE USES' rather than resources that have only one single use?",
    options: [
      "If a resource has only one use, no choice is needed between competing outputs and its opportunity cost would be zero",
      "Single-use resources are infinitely abundant",
      "Alternative uses eliminate inflation",
      "Money cannot buy single-use goods"
    ],
    correctAnswer: 0,
    explanation: "Choice exists ONLY because a piece of farmland, a worker's hour, or ₦10,000 can be directed to multiple competing ends.",
    speedTactic: "Alternative uses make CHOICE necessary -> no alternative = no opportunity cost!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 27,
    text: "Which chart best displays the percentage breakdown of a country's federal budget across Education, Health, Defence, and Infrastructure?",
    options: ["Lorenz curve", "Pie chart", "Scatter diagram", "Histogram"],
    correctAnswer: 1,
    explanation: "A pie chart converts category shares into angles out of 360° (share/total × 360°), making proportional composition immediately clear.",
    speedTactic: "Component shares of a whole budget -> PIE CHART (angle = % × 3.6°)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 28,
    text: "In a pie chart representing a family's ₦120,000 monthly budget, food expenditure occupies an angle of 135°. How much does the family spend on food?",
    options: ["₦36,000", "₦45,000", "₦54,000", "₦60,000"],
    correctAnswer: 1,
    explanation: "Food share = (135° / 360°) × ₦120,000 = (3 / 8) × 120,000 = ₦45,000.",
    speedTactic: "135° / 360° = 3/8 -> (3/8) × 120,000 = 3 × 15,000 = ₦45,000!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 29,
    text: "Who wrote 'An Inquiry into the Nature and Causes of the Wealth of Nations' (1776), earning the title 'Father of Modern Economics'?",
    options: ["Karl Marx", "Adam Smith", "David Ricardo", "Thomas Malthus"],
    correctAnswer: 1,
    explanation: "Scottish philosopher Adam Smith (1776) analysed division of labour, free trade, and the invisible hand of self-interest in 'The Wealth of Nations'.",
    speedTactic: "Wealth of Nations (1776) + Invisible Hand = ADAM SMITH!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 30,
    text: "Which type of economic reasoning starts from general theoretical principles to predict specific real-world outcomes?",
    options: [
      "Inductive reasoning",
      "Deductive reasoning",
      "Normative assertion",
      "Historical fallacy"
    ],
    correctAnswer: 1,
    explanation: "Deductive method moves from general laws/assumptions down to particular predictions; inductive method builds general laws upward from observed empirical data.",
    speedTactic: "General -> Specific = DEDUCTIVE; Specific data -> General law = INDUCTIVE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 31,
    text: "When a government builds a new public hospital by cutting funding for a sports stadium, which two concepts are directly illustrated?",
    options: [
      "Inflation and deflation",
      "Choice and opportunity cost",
      "Monopoly and duopoly",
      "Absolute advantage and tariff"
    ],
    correctAnswer: 1,
    explanation: "Budget scarcity forces a choice of healthcare over sports infrastructure, making the foregone stadium the real opportunity cost of the hospital.",
    speedTactic: "Choosing X by giving up Y = CHOICE & OPPORTUNITY COST!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 32,
    text: "In Alfred Marshall's welfare definition of Economics, the subject is described as a study of mankind in:",
    options: [
      "The abstract maximization of gold reserves",
      "The ordinary business of life, examining how man gets and uses material requisites of wellbeing",
      "Pure mathematics without social welfare",
      "Only socialist planning"
    ],
    correctAnswer: 1,
    explanation: "Alfred Marshall (1890, Principles of Economics) shifted focus from wealth alone to human material welfare.",
    speedTactic: "Ordinary business of life + Material welfare = ALFRED MARSHALL!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 33,
    text: "Which disadvantage often weakens centrally planned (socialist) economies in practice?",
    options: [
      "Excessive private advertising",
      "Bureaucratic inefficiency, chronic shortages/surpluses due to lack of price signals, and weak personal work incentives",
      "Frequent stock market crashes",
      "Too many competing airlines"
    ],
    correctAnswer: 1,
    explanation: "Without profit incentives and market-clearing prices, central planners struggle to match consumer wants accurately, often causing queues and low productivity.",
    speedTactic: "Socialism weakness = Weak profit incentive + Bureaucracy + Shortages (no price signals)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 34,
    text: "Which pair of goods are COMPLEMENTARY goods rather than substitute goods?",
    options: [
      "Tea and coffee",
      "Petrol and cars (or printer and ink cartridges)",
      "Beef and fish",
      "Margarine and butter"
    ],
    correctAnswer: 1,
    explanation: "Complementary goods are jointly demanded together (car + petrol, bread + butter); substitutes compete to satisfy the same want (tea vs coffee).",
    speedTactic: "Used TOGETHER = Complements (Car + Petrol); Used INSTEAD of each other = Substitutes (Tea vs Coffee)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 35,
    text: "Which term denotes a situation where an economy cannot produce more of one good without producing less of another good?",
    options: [
      "Productive inefficiency",
      "Productive efficiency (operating ON the Production Possibility Curve)",
      "Hyperinflation",
      "Underemployment"
    ],
    correctAnswer: 1,
    explanation: "Along the PPC boundary, resources are fully and efficiently employed, creating a strict trade-off between competing goods.",
    speedTactic: "Cannot make more A without cutting B = ON the PPC = Productive Efficiency!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 36,
    text: "What happens to a country's Production Possibility Curve between Capital Goods and Consumer Goods if it chooses to allocate more current resources to Capital Goods?",
    options: [
      "Future PPC shifts outward faster (higher long-run economic growth) at the expense of lower current consumption",
      "The PPC collapses inward immediately",
      "Consumer living standards double instantly today",
      "Opportunity cost disappears"
    ],
    correctAnswer: 0,
    explanation: "Investing in machinery and factories sacrifices present consumption but expands future productive capacity faster.",
    speedTactic: "More Capital goods today = bigger outward PPC shift tomorrow (faster growth)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 37,
    text: "What does a 'bar chart' differ from a 'histogram' in presenting economic data?",
    options: [
      "A bar chart has gaps between bars for discrete/categorical data; a histogram has touching rectangles whose areas represent frequencies of continuous grouped intervals",
      "Histograms use circles instead of bars",
      "Bar charts can only show negative numbers",
      "They are completely identical"
    ],
    correctAnswer: 0,
    explanation: "Discrete categories (regions, products) use separated bars; continuous class intervals (income brackets, ages) use contiguous histogram bars.",
    speedTactic: "Discrete categories with GAPS = Bar chart; Continuous intervals TOUCHING = Histogram!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 38,
    text: "In an economic model, what is an ENDOGENOUS variable compared with an EXOGENOUS variable?",
    options: [
      "Endogenous is determined inside the model (e.g., equilibrium price/quantity); exogenous is determined outside the model (e.g., rainfall/tax rate)",
      "Exogenous is always zero",
      "Endogenous means foreign currency only",
      "Both mean random error"
    ],
    correctAnswer: 0,
    explanation: "Endogenous outcomes are solved by the model's equations, whereas exogenous parameters are fed in from outside.",
    speedTactic: "ENDO = solved INside model; EXO = given from OUTside model!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 39,
    text: "Which economic term describes the spillover cost imposed on third parties who were not part of a transaction (e.g., factory smoke polluting a nearby fishing village)?",
    options: [
      "Positive externality",
      "Negative externality (external cost)",
      "Consumer surplus",
      "Internal economy of scale"
    ],
    correctAnswer: 1,
    explanation: "Negative externalities occur when social cost exceeds private production cost, causing market overproduction unless corrected by Pigouvian taxes or regulation.",
    speedTactic: "Uncompensated harm to bystanders (pollution/noise) = NEGATIVE EXTERNALITY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 40,
    text: "Why is 'wants' different from 'effective demand' in Economics?",
    options: [
      "Wants are always backed by cash",
      "Wants are mere wishes/desires; effective demand is desire backed by the ABILITY and WILLINGNESS to pay at a given price",
      "Only governments have wants",
      "Demand does not depend on price"
    ],
    correctAnswer: 1,
    explanation: "Wishing for a luxury car without money to buy it is a want, not demand; effective demand requires both willingness and purchasing power.",
    speedTactic: "Demand = Desire + ABILITY to pay + WILLINGNESS to buy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
