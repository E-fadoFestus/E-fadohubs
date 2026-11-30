import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Introduction to Commerce / Business Environment';
const TAG = LIKELY_REPEATED_TAG;

export const commerceTopic01: Question[] = [
  {
    id: 1,
    text: "Which definition BEST captures the full scope of Commerce in modern economic life?",
    options: [
      "All activities involved in the exchange and distribution of goods and services from producers to final consumers, together with the aids to trade that facilitate exchange",
      "The physical manufacturing of finished machines inside a factory",
      "Strictly international shipping across ocean borders",
      "Keeping double-entry cash books for government ministries"
    ],
    correctAnswer: 0,
    explanation: "Commerce encompasses Trade (buying and selling—home and foreign) plus Aids to Trade (banking, insurance, transport, warehousing, communication, advertising, tourism) that overcome barriers of time, place, risk, and finance.",
    speedTactic: "Commerce = Trade (Buying/Selling) + Aids to Trade (Services bridging producer -> consumer)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 2,
    text: "What are the three classic branches into which PRODUCTION is divided in Commerce?",
    options: [
      "Banking, Insurance, and Warehousing",
      "Industry (extractive, manufacturing, construction), Commerce (trade & aids to trade), and Direct Services",
      "Retail, Wholesale, and Import",
      "Sole trading, Partnership, and Cooperatives"
    ],
    correctAnswer: 1,
    explanation: "Production creates utility and is only complete when goods reach the final consumer via Industry (form utility), Commerce (place/time/possession utility), and Services.",
    speedTactic: "3 Branches of Production: Industry + Commerce + Services (Production ends at FINAL CONSUMER)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 3,
    text: "Which economic activity creates 'PLACE UTILITY' and 'TIME UTILITY' respectively within the chain of distribution?",
    options: [
      "Manufacturing creates place utility; mining creates time utility",
      "Advertising creates place utility; banking creates time utility",
      "Transport creates place utility by moving goods from surplus areas to deficit markets; Warehousing creates time utility by storing seasonal goods until needed",
      "Retailing creates form utility; farming creates possession utility"
    ],
    correctAnswer: 2,
    explanation: "Four utilities in Commerce: Form (Industry/Manufacturing), Place (Transport), Time (Warehousing), and Possession (Trade/Exchange).",
    speedTactic: "Utilities: Form=Industry; Place=Transport; Time=Warehousing; Possession=Trade!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 4,
    text: "Which pair correctly illustrates EXTRACTIVE INDUSTRY vs CONSTRUCTIVE INDUSTRY?",
    options: [
      "Shoe cobbling vs hairdressing",
      "Flour milling vs textile weaving",
      "Banking vs insurance",
      "Crude oil drilling, quarrying & fishing (Extractive) vs building bridges, highways & skyscrapers (Constructive)"
    ],
    correctAnswer: 3,
    explanation: "Extractive industry extracts natural resources directly from land, sea, or air; constructive industry assembles processed inputs into fixed roads, dams, and buildings.",
    speedTactic: "Extractive = From nature (mining/fishing); Manufacturing = Factory transformation; Constructive = Buildings/Roads!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 5,
    text: "How do 'Direct Services' differ from 'Indirect Services' in occupational classification?",
    options: [
      "Direct services happen only in factories",
      "Direct services are rendered personally and paid directly by the consumer (e.g., private doctor, barber, lawyer), whereas indirect services are collective public services paid through government taxes (e.g., police, armed forces)",
      "Indirect services sell tangible groceries",
      "Direct services are always unpaid volunteer work"
    ],
    correctAnswer: 1,
    explanation: "Personal service providers deal face-to-face with paying clients, while public security and civil servants serve the community indirectly via taxation.",
    speedTactic: "Direct = Paid directly by consumer (barber/private doctor); Indirect = Public security paid via taxes!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 6,
    text: "What major limitation of the 'Trade by Barter' system made money and modern Commerce essential?",
    options: [
      "Excessive interest rates on credit cards",
      "Too many commercial banks",
      "Requirement for a 'double coincidence of wants', indivisibility of bulky goods (like cattle), lack of a common measure of value, and difficulty storing perishable wealth",
      "Fast digital settlement delays"
    ],
    correctAnswer: 2,
    explanation: "Under barter, a yam farmer wanting shoes had to find a shoemaker who specifically wanted yams at that exact time and agreed on exact exchange ratios.",
    speedTactic: "Barter Flaws = Double coincidence of wants + Indivisibility + No standard value/deferred payment!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 7,
    text: "Which factor most accelerated the evolution of Commerce in Nigeria from traditional periodic markets to modern national trade?",
    options: [
      "Elimination of all currencies",
      "Banning foreign imports",
      "Return to subsistence household farming",
      "Introduction of portable standardized money, expansion of roads/railways/ports, modern banking/telecommunications, and division of labour"
    ],
    correctAnswer: 3,
    explanation: "Specialization (division of labour) creates surpluses that require transport, money, credit, and organized markets to exchange efficiently.",
    speedTactic: "Commerce Growth Drivers = Specialization + Money + Transport + Banking + Telecoms!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 8,
    text: "In Commerce, what does 'Division of Labour' imply, and what key disadvantage can affect factory workers?",
    options: [
      "Breaking production into specialized repetitive tasks to boost skill, speed, and output—though excessive repetition can cause monotony, boredom, and loss of broad craftsmanship",
      "Every worker builds the entire car alone — lowering output",
      "Banning machinery in workshops",
      "Paying all workers identical bonuses regardless of skill"
    ],
    correctAnswer: 0,
    explanation: "Adam Smith showed specialization multiplies productivity, yet excessive deskilling makes workers vulnerable if automated machines replace one narrow task.",
    speedTactic: "Division of Labour: Pros = Speed, skill, output; Cons = Monotony & dependency!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 9,
    text: "Which statement explains why 'Exchange' and 'Specialization' are mutually dependent?",
    options: [
      "Specialists consume 100% of their own single product",
      "Exchange destroys specialization",
      "A worker specializing in making only shoes or software can only survive by exchanging surpluses for food, housing, and clothing produced by other specialists",
      "Specialization eliminates the need for transport"
    ],
    correctAnswer: 2,
    explanation: "Without reliable trade/exchange, every household would be forced back into jack-of-all-trades subsistence self-sufficiency.",
    speedTactic: "Specialization creates surplus -> Requires Exchange -> Commerce makes Specialization possible!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 10,
    text: "In analyzing a firm's 'Business Environment', which factors belong to the INTERNAL (Micro) environment rather than the EXTERNAL (Macro PESTLE) environment?",
    options: [
      "Central Bank interest rates and inflation",
      "Foreign exchange rates and global pandemics",
      "National tax laws and elections",
      "Company employees, organizational culture, internal capital, management style, and machinery"
    ],
    correctAnswer: 3,
    explanation: "Management can directly control internal resources (staff, culture, equipment), whereas external PESTLE forces (Political, Economic, Social, Technological, Legal, Environmental) must be adapted to.",
    speedTactic: "Internal = Controllable inside firm (staff/capital/culture); External = Macro PESTLE outside firm!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 11,
    text: "In a SWOT analysis used for business strategic planning, which two elements represent EXTERNAL factors?",
    options: [
      "Opportunities and Threats",
      "Strengths and Weaknesses",
      "Strengths and Opportunities",
      "Weaknesses and Threats"
    ],
    correctAnswer: 0,
    explanation: "Strengths & Weaknesses are INTERNAL to the firm (e.g., strong brand vs poor logistics); Opportunities & Threats come from the EXTERNAL environment (e.g., AfCFTA expansion vs new rival/regulation).",
    speedTactic: "SWOT: S & W = Internal; O & T = External!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 12,
    text: "In the PESTLE business environment framework, how does a sudden rise in the Central Bank of Nigeria (CBN) Monetary Policy Rate affect a Nigerian trading company?",
    options: [
      "It is a Legal factor lowering wages",
      "It is an Economic factor that raises commercial bank borrowing costs, squeezes working capital loans, and dampens consumer credit demand",
      "It is a Technological factor speeding delivery",
      "It is an Ecological factor increasing rainfall"
    ],
    correctAnswer: 1,
    explanation: "PESTLE classifies interest rates, inflation, FX exchange rates, and GDP growth under the Economic environment.",
    speedTactic: "PESTLE: Interest rates, Inflation & FX = ECONOMIC environment!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 13,
    text: "Which stakeholder group primarily demands timely loan repayments plus interest rather than equity dividends?",
    options: [
      "Ordinary shareholders",
      "Competitors",
      "Local host communities",
      "Creditors and commercial lenders (banks/bondholders)"
    ],
    correctAnswer: 3,
    explanation: "Stakeholders hold distinct claims: Shareholders seek dividends/capital gain; Employees seek fair wages/safety; Customers seek quality/fair prices; Creditors seek principal + interest.",
    speedTactic: "Creditors = Principal + Interest; Shareholders = Dividends; Customers = Quality/Value!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 14,
    text: "What is 'Corporate Social Responsibility (CSR)' in contemporary Nigerian commerce?",
    options: [
      "A business voluntarily committing to ethical conduct, environmental stewardship, fair employee welfare, and community upliftment (scholarships, clinics, clean water) beyond minimum legal profit pursuit",
      "Evading company income tax legally",
      "Raising prices during scarcity",
      "Paying dividends exclusively to directors"
    ],
    correctAnswer: 0,
    explanation: "CSR builds long-term community goodwill, customer loyalty, and sustainable 'social licence to operate'.",
    speedTactic: "CSR = Voluntary ethical, community & environmental care beyond profit & law!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 15,
    text: "Which factor distinguishes 'Commerce' from 'Economics' as a field of study?",
    options: [
      "Commerce ignores banks and warehouses",
      "Economics studies how scarce resources are allocated across whole societies (scarcity, fiscal/monetary theory), whereas Commerce focuses practically on business operations, trade institutions, and aids to trade that distribute goods profitably",
      "Commerce studies only non-profit charities",
      "Economics forbids studying trade"
    ],
    correctAnswer: 1,
    explanation: "Commerce is applied business-exchange study (documents, banking, insurance, retail, transport), while Economics analyzes broader resource allocation and macro policy.",
    speedTactic: "Economics = Scarcity & macro policy; Commerce = Practical trade + aids to trade!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 16,
    text: "Why is 'Tourism' frequently included alongside banking and transport as a modern Aid to Trade?",
    options: [
      "Because tourists never spend money",
      "Because tourism replaces manufacturing completely",
      "Because hospitality, travel, and leisure attract domestic and foreign visitors who spend foreign exchange on hotels, crafts, airlines, banking, and local retail—stimulating commerce",
      "Because tourists transport industrial crude oil"
    ],
    correctAnswer: 2,
    explanation: "Tourism generates invisible export earnings, jobs in hospitality/guiding, and demand across transport, telecoms, and retail.",
    speedTactic: "Tourism = Generates FX + Hotel/Transport/Retail demand -> Modern Aid to Trade!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 17,
    text: "When a baker buys flour, mixes dough, bakes bread, and sells loaves to neighbourhood households, at what exact stage is PRODUCTION complete?",
    options: [
      "When the baked loaf reaches the final consumer for eating",
      "When wheat is harvested on the farm",
      "When flour enters the bakery store",
      "When the baker turns on the oven"
    ],
    correctAnswer: 0,
    explanation: "A classic JAMB principle: production is NOT complete until goods/services actually reach the final consumer who derives utility from them.",
    speedTactic: "Production ends ONLY when goods reach the FINAL CONSUMER!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 18,
    text: "What are the four classical Factors of Production and their respective factor rewards?",
    options: [
      "Land (Wages), Labour (Rent), Capital (Profit), Entrepreneur (Interest)",
      "Land (Rent), Labour (Wages/Salaries), Capital (Interest), Entrepreneur (Profit)",
      "Money (Profit), Machines (Rent), Managers (Interest), Farms (Wages)",
      "Banks (Interest), Retailers (Rent), Wholesalers (Wages)"
    ],
    correctAnswer: 1,
    explanation: "Every business combines natural resources (Land -> Rent), human effort (Labour -> Wages), man-made assets/funds (Capital -> Interest), and risk-bearing organization (Entrepreneur -> Profit).",
    speedTactic: "Land=Rent; Labour=Wages; Capital=Interest; Entrepreneur=Profit!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 19,
    text: "Which aid to trade specifically overcomes the barrier of RISK AND LOSS (such as fire, theft, or marine shipwreck) in business?",
    options: [
      "Advertising",
      "Warehousing",
      "Insurance",
      "Communication"
    ],
    correctAnswer: 2,
    explanation: "Each Aid to Trade removes a specific barrier: Finance/Risk of capital -> Banking; Risk of loss -> Insurance; Time gap -> Warehousing; Distance -> Transport; Ignorance -> Advertising/Communication.",
    speedTactic: "Barriers solved: Distance=Transport; Time=Warehousing; Risk=Insurance; Money=Banking; Info=Advertising!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 20,
    text: "In an industrial classification table, into which sector does a commercial cassava-processing factory turning raw tubers into packaged garri and starch fall?",
    options: [
      "Primary (Extractive) sector",
      "Public administration",
      "Tertiary (Direct Service) sector",
      "Secondary (Manufacturing) sector"
    ],
    correctAnswer: 3,
    explanation: "Harvesting cassava on the farm is Primary; converting raw tubers into finished packaged food inside a factory is Secondary (Manufacturing).",
    speedTactic: "Farm/Mine = Primary; Factory processing = Secondary; Trade/Services = Tertiary!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 21,
    text: "How does 'Possession Utility' arise in commerce?",
    options: [
      "By painting a factory wall",
      "Through buying and selling, transferring legal ownership of goods from seller to buyer who values and uses them",
      "By freezing fish in cold rooms",
      "By hauling cargo in trucks"
    ],
    correctAnswer: 1,
    explanation: "Trade creates possession/ownership utility: an unsold pair of shoes on a warehouse shelf lacks full utility until purchased by a wearer.",
    speedTactic: "Possession Utility = Transfer of ownership via Trade (Buying & Selling)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 22,
    text: "Which Technological Environment shift in Nigeria has most dramatically reduced transaction friction for micro, small, and medium enterprises (MSMEs) since 2020?",
    options: [
      "Paper telegrams and postal money orders",
      "Manual typewriters",
      "Instant mobile/USSD banking transfers, POS terminals, and digital payment gateways enabling instant settlement without physical cash",
      "Barter fairs"
    ],
    correctAnswer: 2,
    explanation: "Digital fintech rails (NIP transfers, mobile wallets, POS agents) represent a transformative technological force in Nigeria's modern commercial environment.",
    speedTactic: "Modern Tech Shift = Mobile transfers, POS & Payment Gateways cutting cash risk/delay!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 23,
    text: "What does 'Business Ethics' demand of a merchant regarding product weights, expiry dates, and advertising claims?",
    options: [
      "Altering expired labels quietly to prevent inventory loss",
      "Hiding defects behind fine print",
      "Bribing inspectors to ignore faulty batches",
      "Honest weighing/measurement, truthful advertising, safe non-adulterated goods, and fair pricing without hoarding during emergencies"
    ],
    correctAnswer: 3,
    explanation: "Ethical integrity protects public health, satisfies NAFDAC/SON/FCCPC laws, and builds durable customer trust.",
    speedTactic: "Business Ethics = Honest weights + Truthful ads + Safe genuine products!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 24,
    text: "Which term describes a company's ability to achieve its commercial goals using MINIMUM wasted time, materials, and money?",
    options: [
      "Efficiency",
      "Inflation",
      "Insolvency",
      "Monopolization"
    ],
    correctAnswer: 0,
    explanation: "Effectiveness = doing the right things (achieving targets); Efficiency = doing things right (lowest input waste per unit output).",
    speedTactic: "Effectiveness = Goal achieved; Efficiency = Minimum waste/cost per output!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 25,
    text: "Which pair correctly illustrates 'Commercial Occupations' vs 'Industrial Occupations'?",
    options: [
      "Coal miner & baker vs Banker & wholesale distributor",
      "Barber & police officer vs Farmer & tailor",
      "Banker, insurer & wholesale distributor (Commercial) vs Coal miner, baker & bridge builder (Industrial)",
      "Soldier & teacher vs Ship captain & shopkeeper"
    ],
    correctAnswer: 2,
    explanation: "Industrial occupations extract, transform, or construct goods; Commercial occupations distribute, finance, insure, store, and communicate around those goods.",
    speedTactic: "Industrial = Make/Extract/Build goods; Commercial = Trade + Aids to Trade!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 26,
    text: "In a firm's external legal/regulatory environment, why do changes in Nigeria's Finance Acts (e.g., VAT rates or small-business tax exemptions) directly alter business strategy?",
    options: [
      "They change factory electricity voltage",
      "They prevent all exports",
      "They alter soil fertility",
      "Tax laws determine net profit margins, pricing competitiveness, and compliance costs—for example, exempting micro-firms below threshold turnover from Company Income Tax boosts SME survival"
    ],
    correctAnswer: 3,
    explanation: "Nigeria's Finance Acts adjust CIT thresholds for small companies (<₦25m turnover exempt) and VAT rules, directly shaping SME formalization.",
    speedTactic: "Tax Laws (Legal/Economic env) -> Shape pricing, net profit & SME formalization!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 27,
    text: "Why is 'Green Commerce / Environmental Sustainability' increasingly vital for modern Nigerian exporters?",
    options: [
      "Global buyers and EU/UK regulators increasingly penalize deforestation-linked goods and excessive plastic waste, rewarding eco-certified packaging and clean energy adoption",
      "Green packaging doubles airfreight fuel",
      "Consumers prefer polluted rivers",
      "Recycling increases raw material cost forever"
    ],
    correctAnswer: 0,
    explanation: "Sustainable sourcing (deforestation-free cocoa, recyclable packaging, solar cold-rooms) opens premium international markets and lowers energy waste.",
    speedTactic: "Green Commerce = Eco-friendly sourcing & packaging -> Meets export rules + Cuts energy waste!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 28,
    text: "What role does the 'Entrepreneur' perform that distinguishes them from ordinary salaried managers?",
    options: [
      "Following routine instructions with zero financial risk",
      "Identifying market opportunities, mobilizing capital/land/labour, innovating, making ultimate policy decisions, and bearing financial risk of profit or loss",
      "Cleaning factory floors after hours",
      "Issuing government currency"
    ],
    correctAnswer: 1,
    explanation: "Risk-bearing and coordinating the other three factors are the defining hallmarks of entrepreneurship.",
    speedTactic: "Entrepreneur = Opportunity spotter + Resource coordinator + Ultimate RISK-BEARER!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 29,
    text: "Which Socio-Cultural environmental factor MUST a food manufacturer carefully respect when launching packaged snacks across Northern and Southern Nigeria?",
    options: [
      "Solar eclipse cycles",
      "Longitude meridians",
      "Ocean tidal heights",
      "Dietary religious customs (e.g., Halal certification), local language branding, festive consumption peaks (Eid, Christmas, New Yam), and household pack-size preferences"
    ],
    correctAnswer: 3,
    explanation: "Socio-cultural awareness (religion, demographics, traditions, family sizes) determines whether a great product succeeds or fails in diverse markets.",
    speedTactic: "Socio-Cultural Environment = Religion/Halal, Language, Festivals & Lifestyle habits!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 30,
    text: "How does 'Capital Goods' (Producer Goods) differ from 'Consumer Goods'?",
    options: [
      "Capital goods (lathes, delivery vans, sewing machines) are used by firms to produce OTHER goods/services, whereas consumer goods (bread, shirts, toothpaste) satisfy final household wants directly",
      "Consumer goods last longer than factories",
      "Capital goods are free",
      "Consumer goods cannot be sold in shops"
    ],
    correctAnswer: 0,
    explanation: "Note that the same item can be either depending on use: a car bought by a family = consumer good; bought by a logistics firm for Uber/delivery = capital good!",
    speedTactic: "Capital/Producer good = Used to make other goods; Consumer good = Satisfies end user directly!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 31,
    text: "What is 'Commercialization' of a public enterprise compared with full 'Privatization'?",
    options: [
      "Both mean closing the firm down",
      "Commercialization restructures a state-owned enterprise to operate profitably on commercial lines while retaining government ownership, whereas privatization transfers ownership/equity to private investors",
      "Privatization keeps 100% government ownership",
      "Commercialization bans charging customer fees"
    ],
    correctAnswer: 1,
    explanation: "Nigeria's BPE (Bureau of Public Enterprises) distinguishes privatization (selling shares/assets to private owners) from commercialization (profit-oriented autonomous public management).",
    speedTactic: "Commercialization = Profit discipline, STILL State-owned; Privatization = Ownership sold to PRIVATE sector!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 32,
    text: "Which problem did the earliest 'Commodity Money' (cowrie shells, salt bars, copper rods) still suffer from before minted coins and paper currency?",
    options: [
      "It was invisible digitally",
      "It earned excessive bank interest",
      "Bulkiness during large purchases, uneven quality/size, and difficulty subdividing accurately across distant regions",
      "It never served as a medium of exchange"
    ],
    correctAnswer: 2,
    explanation: "Standardized coins, banknotes, and now electronic money overcame the bulkiness and non-uniformity of cowries and livestock.",
    speedTactic: "Commodity money flaws = Bulky + Non-uniform -> Solved by Minted coins, Banknotes & E-money!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 33,
    text: "How does 'Advertising' aid trade in modern commerce?",
    options: [
      "By informing distant buyers about product availability, features, and prices while persuading consumers—bridging the barrier of ignorance and expanding sales turnover",
      "By physically locking goods in warehouses",
      "By paying customs duties at ports",
      "By auditing annual balance sheets"
    ],
    correctAnswer: 0,
    explanation: "Without advertising and communication, producers would sit on unsold inventory because buyers wouldn't know products existed.",
    speedTactic: "Advertising overcomes IGNORANCE -> Connects mass production to mass consumption!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 34,
    text: "What does 'Business Continuity Planning (BCP)' enable a firm to do during external shocks like floods, cyberattacks, or fuel scarcity?",
    options: [
      "Shut down permanently at first disruption",
      "Maintain critical operations and recover rapidly through cloud data backups, alternative power/suppliers, insurance cover, and remote-work protocols",
      "Avoid paying staff forever",
      "Eliminate all competitors illegally"
    ],
    correctAnswer: 1,
    explanation: "Resilient firms pre-plan backup logistics, cybersecurity, and liquidity buffers before disasters strike.",
    speedTactic: "BCP = Pre-planned recovery & backup ops to survive floods, cyber outages & supply shocks!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 35,
    text: "In Commerce, what is 'Value Chain / Supply Chain Management'?",
    options: [
      "Counting coins inside a cash till",
      "Advertising only on billboards",
      "Coordinating every step from raw-material sourcing, inbound logistics, manufacturing, warehousing, and outbound delivery to after-sales customer service so value rises and delays fall",
      "Registering company logos"
    ],
    correctAnswer: 2,
    explanation: "Efficient supply chains cut stockouts, spoilage, and transport bottlenecks—boosting customer satisfaction and margins.",
    speedTactic: "Supply Chain = End-to-end coordination from raw supplier -> factory -> warehouse -> customer!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 36,
    text: "Why do many economists and commerce scholars classify 'Nigeria's Informal Sector' (street traders, artisans, market women, POS kiosks) as vital yet vulnerable?",
    options: [
      "It employs zero Nigerians",
      "It consists strictly of multinational corporations",
      "It pays higher corporate taxes than banks",
      "It absorbs the majority of urban employment and supplies affordable daily goods, yet faces low access to formal bank credit, weak legal protection, and lack of social insurance"
    ],
    correctAnswer: 3,
    explanation: "Digital financial inclusion, microfinance, and simplified CAC business-name registration help bridge informal traders into formal growth.",
    speedTactic: "Informal Sector = Huge jobs & daily access vs Low credit, no social safety net & unrecorded data!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 37,
    text: "Which aid to trade directly removes the barrier of 'TIME GAP' between seasonal harvest of crops (e.g., maize, cocoa) and year-round consumer demand?",
    options: [
      "Transport",
      "Warehousing",
      "Insurance",
      "Banking"
    ],
    correctAnswer: 1,
    explanation: "Warehousing stores seasonal or bulk production safely, preventing harvest glut waste and stabilizing prices across off-season months.",
    speedTactic: "Time gap + Price stability + Harvest protection = WAREHOUSING!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 38,
    text: "What happens in an economy when 'Commerce breaks down' (for example due to collapsed highways, banking outages, or port blockades)?",
    options: [
      "Factory output automatically doubles",
      "Exports increase rapidly",
      "Farmers' crops rot on farms while city consumers face scarcity and inflation, factories halt for lack of raw inputs, and unemployment spikes",
      "Prices fall uniformly to zero"
    ],
    correctAnswer: 2,
    explanation: "Commerce is the lifeblood connecting production and consumption; when distribution stalls, both producers and consumers suffer simultaneously.",
    speedTactic: "Commerce Breakdown = Rural gluts/spoilage + Urban scarcity/inflation + Factory halts!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 39,
    text: "Which statement accurately differentiates 'Profit Motive' in private business from 'Social Welfare Motive' in public utilities?",
    options: [
      "Private businesses ignore costs completely",
      "Profit is illegal in commerce",
      "Public utilities never employ workers",
      "Private firms survive by earning sustainable surplus revenue over costs (profit), whereas public utilities (e.g., water boards, rural clinics) prioritize affordable universal access even where user fees barely cover cost"
    ],
    correctAnswer: 3,
    explanation: "Balancing financial sustainability with social equity explains why mixed economies feature both profit-driven firms and regulated public services.",
    speedTactic: "Private = Profit/Efficiency motive; Public Utility = Social welfare/Universal access motive!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 40,
    text: "Which set lists ONLY recognized 'Aids to Trade' (Auxiliaries to Trade)?",
    options: [
      "Banking, Insurance, Transport, Warehousing, Communication, Advertising, Tourism",
      "Farming, Mining, Carpentry, Fishing",
      "Retail, Wholesale, Import, Export",
      "Sole trader, Partnership, PLC, Cooperative"
    ],
    correctAnswer: 0,
    explanation: "Remember the distinction: Retail/Wholesale/Import/Export are branches of TRADE itself; Banking, Insurance, Transport, Warehousing, Communication, Advertising, and Tourism are AIDS TO TRADE.",
    speedTactic: "Trade = Home + Foreign; Aids to Trade = Bank, Insure, Transport, Warehouse, Communicate, Advertise, Tourism!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
