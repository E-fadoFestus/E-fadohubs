import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Trade - Home Trade, Foreign Trade, Aids to Trade';
const TAG = LIKELY_REPEATED_TAG;

export const commerceTopic02: Question[] = [
  {
    id: 41,
    text: "What distinguishes 'Home (Domestic) Trade' from 'Foreign (International) Trade'?",
    options: [
      "Home trade uses only barter",
      "Foreign trade involves no retailers",
      "Home trade occurs within a single country's borders using one local currency, unified laws, and no customs tariffs, whereas foreign trade crosses national borders involving multiple currencies, customs duties, and distinct legal/shipping rules",
      "Home trade excludes wholesalers"
    ],
    correctAnswer: 2,
    explanation: "Home trade divides into Wholesale and Retail; Foreign trade divides into Import, Export, and Entrepôt trade.",
    speedTactic: "Home = Same country, same currency, no tariffs; Foreign = Cross-border, FX, customs & shipping docs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 42,
    text: "What is 'Entrepôt Trade' (Re-export trade)?",
    options: [
      "Selling home-grown cocoa directly to domestic consumers",
      "Bartering livestock in rural markets",
      "Smuggling contraband across land borders",
      "Importing goods from one foreign country primarily to re-export them (sometimes after sorting, repacking, or light processing) to a third country—as seen in ports like Singapore, Rotterdam, or Dubai"
    ],
    correctAnswer: 3,
    explanation: "Entrepôt hubs act as duty-free transshipment centres earning port fees, warehousing, and merchant margins on re-exports.",
    speedTactic: "Entrepôt = Import -> Store/Repack -> Re-export to another country (Singapore/Dubai)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 43,
    text: "Which sequence represents the traditional 'Channel of Distribution' from manufacturer to final consumer?",
    options: [
      "Manufacturer -> Wholesaler -> Retailer -> Final Consumer",
      "Consumer -> Retailer -> Wholesaler -> Producer",
      "Wholesaler -> Manufacturer -> Consumer -> Retailer",
      "Importer -> Consumer -> Factory"
    ],
    correctAnswer: 0,
    explanation: "Standard chain runs Manufacturer -> Wholesaler (bulk breaker) -> Retailer (unit seller) -> Consumer, though direct e-commerce or hypermarkets often bypass wholesalers.",
    speedTactic: "Classic Chain: Producer -> Wholesaler -> Retailer -> Consumer!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 44,
    text: "Which vital functions does a WHOLESALER perform for the MANUFACTURER?",
    options: [
      "Buying tiny single packets on demand",
      "Buying in massive bulk allowing continuous factory production, clearing factory storage space via warehousing, paying promptly/financing stock, providing market feedback, and assuming price/spoilage risk",
      "Repairing household kitchen appliances",
      "Printing national currency"
    ],
    correctAnswer: 1,
    explanation: "By holding bulk inventory and extending trade credit to retailers, wholesalers free manufacturers to focus on production efficiency.",
    speedTactic: "Wholesaler helps Producer by: Bulk buying + Warehousing + Prompt cash + Market info + Risk bearing!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 45,
    text: "How does a WHOLESALER serve RETAILERS (like neighbourhood provision shopkeepers)?",
    options: [
      "Forcing retailers to buy entire shipping containers of one brand",
      "Banning retailers from selling to consumers",
      "Charging higher unit prices than retail shops",
      "Breaking bulk into manageable quantities, supplying assorted brands from multiple factories under one roof, granting short-term credit, delivering goods, and advising on fast-moving items"
    ],
    correctAnswer: 3,
    explanation: "'Bulk-breaking' and variety assortment spare small shopkeepers from dealing separately with fifty factories.",
    speedTactic: "Wholesaler helps Retailer by: Breaking bulk + Variety + Credit + Delivery!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 46,
    text: "Under which situations is the MIDDLEMAN (wholesaler) frequently eliminated from the channel of distribution?",
    options: [
      "When goods are highly perishable (fresh bread, dairy, flowers), custom-made/heavy industrial machinery, branded luxury goods sold via manufacturer flagship outlets/e-commerce, or bought in bulk directly by mega-supermarkets",
      "For cheap standardized household salt",
      "When markets are spread across thousands of rural kiosks",
      "When retailers lack working capital"
    ],
    correctAnswer: 0,
    explanation: "Perishables spoil if delayed in wholesale depots, while huge chain stores (like Shoprite/Spar) buy straight from factories at wholesale volume.",
    speedTactic: "Bypass Wholesaler for: Perishables + Custom machines + Mega-supermarkets + Direct E-commerce!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 47,
    text: "What are the distinguishing features of a 'Supermarket' compared with a 'Department Store'?",
    options: [
      "Supermarkets use sales clerks behind glass counters",
      "A supermarket is a large self-service food and household store with checkout counters and low-margin high-turnover pricing, whereas a department store houses multiple specialized shops (clothing, cosmetics, electronics, furniture) under one roof and single management",
      "Department stores sell strictly groceries",
      "Supermarkets operate solely by mail order"
    ],
    correctAnswer: 1,
    explanation: "Remember: Supermarket = Self-service food/household staples; Department Store = Many distinct merchandise departments under one roof (e.g., Harrods, Leventis historically); Hypermarket = Giant out-of-town superstore with huge parking.",
    speedTactic: "Supermarket = Self-service groceries; Department Store = Multiple specialty sections under 1 roof!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 48,
    text: "What is a 'Chain Store (Multiple Shop)' organization (e.g., chicken/fast-food chains, pharmacy chains, or retail branches)?",
    options: [
      "Independent village kiosks buying individually",
      "A farmers' credit union",
      "A network of standardized retail branches across different towns/neighbourhoods owned centrally, purchasing bulk centrally, selling identical goods at uniform prices with central branding",
      "A periodic weekly rural market"
    ],
    correctAnswer: 2,
    explanation: "Centralized bulk purchasing yields huge economies of scale, while slow-moving stock can be shifted between branches.",
    speedTactic: "Multiple/Chain Store = Central buying + Uniform layout/prices across many branches!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 49,
    text: "Why do 'Small-Scale Retailers' (corner kiosks, hawkers, market stall traders) continue to survive and thrive in Nigeria despite modern supermarkets and malls?",
    options: [
      "Tiny capital needed to start, convenience close to doorsteps, breaking bulk into micro-units ('sachet economy'), flexible informal credit to neighbours, late-night opening hours, and personal rapport",
      "Supermarkets refuse to accept Naira",
      "Small retailers offer cheaper factory prices than mega-chains",
      "Supermarkets ban food items"
    ],
    correctAnswer: 0,
    explanation: "Breaking bulk into single cubes, sachets, or cups plus personal trust keeps corner retail indispensable for daily household cashflow.",
    speedTactic: "Small Retailer Survival = Doorstep closeness + Micro-unit sachet sales + Credit + Late hours!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 50,
    text: "How does 'Mail-Order / E-Commerce Retailing' differ from 'Vending Machine Retailing'?",
    options: [
      "Both require human cashiers on site",
      "Mail-order/e-commerce takes remote orders via catalogues or online platforms for courier delivery, whereas automatic vending machines dispense snacks/drinks/tickets 24/7 directly upon coin, card, or contactless payment",
      "Vending machines sell custom houses",
      "Mail-order delivers instantaneously through a slot"
    ],
    correctAnswer: 1,
    explanation: "Both operate without traditional brick-and-mortar sales clerks: vending saves rent in high-traffic stations, while e-commerce reaches global screens.",
    speedTactic: "Vending = 24/7 self-dispense kiosk; Mail/E-commerce = Catalogue/Online order + Delivery!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 51,
    text: "What is 'Loss Leader' pricing strategy used by large retail supermarkets?",
    options: [
      "Selling every item at double price",
      "Hiding expired stock behind shelves",
      "Deliberately selling a popular staple (e.g., bread, milk, or sugar) below cost to draw heavy shopper foot-traffic into the store so customers buy higher-margin items on the same trip",
      "Closing during weekend sales"
    ],
    correctAnswer: 2,
    explanation: "Notice the trap: shoppers come for the discounted milk/rice and fill their trolley with profitable toiletries, snacks, and beverages!",
    speedTactic: "Loss Leader = Underpriced magnet item drawing shoppers to buy profitable extras!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 52,
    text: "What is 'Tied Shop' (exclusive dealing) in modern retail distribution (common with petrol stations and beverage depots)?",
    options: [
      "A shop literally locked with chains",
      "A street hawker's tray",
      "A cooperative owned by shoppers",
      "A retail outlet bound by contract or franchise to sell ONLY the products of a single manufacturer or supplier (e.g., branded fuel stations or single-brand telecom outlets)"
    ],
    correctAnswer: 3,
    explanation: "In exchange for branding, equipment (pumps, chillers), and steady supply, the outlet agrees not to stock rival brands.",
    speedTactic: "Tied Shop = Contracted to sell ONE producer's brand only (e.g., petrol station / franchise)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 53,
    text: "Distinguish between 'Visible Trade' and 'Invisible Trade' in international commerce.",
    options: [
      "Visible trade is daytime shopping; invisible trade is night markets",
      "Visible trade covers tangible physical goods exported/imported (crude oil, cocoa, cars, phones), whereas invisible trade covers intangible cross-border services (shipping freight, insurance, banking, tourism, software/consulting)",
      "Invisible trade means smuggling",
      "Visible trade excludes machinery"
    ],
    correctAnswer: 1,
    explanation: "Both visible goods and invisible services enter the Current Account of a country's Balance of Payments!",
    speedTactic: "Visible = Tangible goods (oil/cars); Invisible = Services (tourism, shipping, banking, IT)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 54,
    text: "If a country exports ₦18 trillion worth of goods and imports ₦14 trillion worth of goods in a year, what is its Balance of Trade?",
    options: [
      "Unfavourable (deficit) of ₦4 trillion",
      "Balanced at ₦32 trillion",
      "Favourable (surplus) of ₦4 trillion",
      "Deficit of ₦32 trillion"
    ],
    correctAnswer: 2,
    explanation: "Balance of Trade = Visible Exports − Visible Imports = ₦18T − ₦14T = +₦4 trillion (Favourable / Trade Surplus).",
    speedTactic: "Exports > Imports = Favourable/Surplus; Imports > Exports = Unfavourable/Deficit!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 55,
    text: "What are 'Terms of Trade' (TOT), and how is the Commodity Terms of Trade index calculated?",
    options: [
      "Total exports minus total imports",
      "Tariff rate times cargo weight",
      "Exchange rate divided by inflation",
      "(Index of Export Prices ÷ Index of Import Prices) × 100 — measuring how many imports a unit of exports can buy"
    ],
    correctAnswer: 3,
    explanation: "If cocoa export prices rise faster than machinery import prices, TOT improves (>100); if crude/cocoa prices slump while imported machines soar, TOT deteriorates (<100).",
    speedTactic: "TOT = (Export Price Index ÷ Import Price Index) × 100!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 56,
    text: "Why do governments impose 'Tariffs (Customs Duties)' vs 'Import Quotas' on foreign goods?",
    options: [
      "A tariff is a tax levied on imports raising their price and earning government revenue, whereas an import quota places a strict physical limit (quantity cap) on units allowed into the country",
      "Both exist strictly to lower foreign product prices",
      "Quotas always raise more tax revenue than tariffs",
      "Tariffs apply only to domestic goods"
    ],
    correctAnswer: 0,
    explanation: "Other trade barriers include total Embargoes (complete ban, e.g., health/security), Foreign Exchange controls, Import licences, and strict Standards/Sanitary rules.",
    speedTactic: "Tariff = Import TAX (raises price + revenue); Quota = Physical QUANTITY cap; Embargo = Total BAN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 57,
    text: "Distinguish between 'Ad Valorem' customs duty and 'Specific' customs duty.",
    options: [
      "Ad valorem is charged per kilogram; specific is a percentage of price",
      "Specific duty applies only to digital downloads",
      "Ad valorem duty is calculated as a PERCENTAGE of the good's monetary value (e.g., 20% of CIF value), whereas specific duty is a fixed money sum per physical unit/weight/volume (e.g., ₦500 per tonne)",
      "Both are identical flat fees"
    ],
    correctAnswer: 2,
    explanation: "Ad valorem automatically collects more tax on luxury high-value cars than cheap ones, whereas specific duty is simple to assess by weight or litres.",
    speedTactic: "Ad Valorem = % of VALUE; Specific = Fixed fee per UNIT/WEIGHT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 58,
    text: "Which key functions does the Nigeria Customs Service (NCS) perform at seaports, airports, and land borders?",
    options: [
      "Printing banknotes and auditing commercial banks",
      "Regulating television advertisements",
      "Manufacturing vehicles for export",
      "Assessing and collecting import/export/excise duties, preventing smuggling and illicit arms/drugs, enforcing import bans/quotas, and compiling external trade statistics"
    ],
    correctAnswer: 3,
    explanation: "Unlike the Nigerian Ports Authority (NPA) which manages port berths, docks, and marine terminals, Customs enforces border fiscal, security, and trade regulations.",
    speedTactic: "Customs = Duties + Anti-smuggling + Trade stats; Port Authority (NPA) = Berths, dredging & terminal ops!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 59,
    text: "What is the role of a 'Clearing and Forwarding Agent' in international shipping?",
    options: [
      "Acting on behalf of importers/exporters to handle customs documentation, duty assessment, port clearance, cargo inspection, and inland haulage from wharf to warehouse",
      "Growing export crops on farms",
      "Insuring factories against fire",
      "Fixing bank interest rates"
    ],
    correctAnswer: 0,
    explanation: "Because port clearance involves Bills of Lading, Form M, PAAR, Customs examination, and terminal charges, specialist freight forwarders prevent costly demurrage penalties.",
    speedTactic: "Clearing & Forwarding Agent = Port paperwork, Customs clearance & Cargo release -> Avoids demurrage!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 60,
    text: "What does 'Demurrage' mean in maritime commerce?",
    options: [
      "A discount given for early payment",
      "Penalty fee charged by a shipping line or port terminal when cargo/containers or a chartered vessel remain uncollected/unloaded beyond the permitted free days",
      "Insurance coverage for storm damage",
      "Export subsidy paid by government"
    ],
    correctAnswer: 1,
    explanation: "Slow customs clearance or truck congestion at Apapa ports causes heavy demurrage charges that inflate retail shelf prices.",
    speedTactic: "Demurrage = Penalty charge for delaying ship/container beyond free port time!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 61,
    text: "In foreign trade, what is 'Dumping', and why do governments enact anti-dumping tariffs?",
    options: [
      "Throwing spoilt food into landfills",
      "Paying exporters extra bonuses for quality",
      "Shipping raw materials in bulk tankers",
      "Exporting surplus goods into a foreign market at prices BELOW domestic home price or production cost—temporarily undercutting and destroying local infant industries before raising prices later"
    ],
    correctAnswer: 3,
    explanation: "WTO rules permit countervailing anti-dumping duties when predatory below-cost imports threaten domestic manufacturers.",
    speedTactic: "Dumping = Selling abroad BELOW home/cost price -> Kills local infant firms -> Anti-dumping tariff!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 62,
    text: "Which problem is UNIQUE to International Trade compared with Domestic Home Trade?",
    options: [
      "Foreign exchange conversion risk, language/cultural translation barriers, tariff/non-tariff restrictions, longer transit times, and differences in weights/standards/legal jurisdictions",
      "Need for advertising",
      "Need for retail shops",
      "Customer price bargaining"
    ],
    correctAnswer: 0,
    explanation: "Every home trade business also uses advertising and transport, whereas FX fluctuation, customs duties, and cross-border legal systems uniquely complicate foreign trade.",
    speedTactic: "Foreign Trade Hurdles = FX currency risk + Tariffs/Quotas + Language + Long ocean transit + Legal differences!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 63,
    text: "What is 'Counter-Trade' in international commerce?",
    options: [
      "Retail sales over a shop counter",
      "International exchange arrangements (barter, counter-purchase, buy-back) where countries or firms swap goods/commodities directly for other goods to bypass scarce convertible foreign currency",
      "Buying shares on a stock exchange",
      "Inspecting goods at customs"
    ],
    correctAnswer: 1,
    explanation: "When nations face acute foreign-exchange shortages, crude oil or cocoa is sometimes swapped directly for machinery, aircraft, or infrastructure.",
    speedTactic: "Counter-Trade = Cross-border goods-for-goods swap bypassing scarce FX!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 64,
    text: "Compare a 'Broker' vs a 'Factor' (Mercantile Agent) in trade.",
    options: [
      "A broker physically stores and owns all goods",
      "A factor never touches goods",
      "A broker negotiates contracts between buyer and seller for a commission ('brokerage') WITHOUT taking physical possession or selling in own name, whereas a factor takes physical possession of goods and can sell in their own name and collect payment",
      "Both take full ownership risk as retailers"
    ],
    correctAnswer: 2,
    explanation: "Also note a 'Del Credere Agent': guarantees customer payment to the principal in exchange for an extra 'del credere' commission!",
    speedTactic: "Broker = Connects buyer/seller (NO possession); Factor = Holds possession + Sells; Del Credere = Guarantees payment!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 65,
    text: "What is a 'Cash-and-Carry Wholesaler' (e.g., modern wholesale depots)?",
    options: [
      "A self-service wholesale warehouse where retailers pay cash/card on the spot and arrange their own transport—enjoying lower wholesale prices because credit and delivery overheads are cut",
      "A wholesaler delivering free on 90-day credit",
      "An online-only consumer boutique",
      "An export customs warehouse"
    ],
    correctAnswer: 0,
    explanation: "Cutting credit risk and delivery vans keeps Cash-and-Carry margins lean for small shopkeepers and caterers.",
    speedTactic: "Cash-and-Carry = No credit + No delivery -> Self-collect wholesale at rock-bottom prices!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 66,
    text: "Which Nigerian agency promotes non-oil exports (cashew, cocoa, hibiscus, sesame, leather, manufactured goods) and guides exporters on global markets?",
    options: [
      "NAFDAC",
      "NEPC (Nigerian Export Promotion Council)",
      "FRSC",
      "JAMB"
    ],
    correctAnswer: 1,
    explanation: "NEPC registers exporters, organizes international trade fairs, and administers export incentives (like the Export Expansion Grant) to diversify away from crude oil.",
    speedTactic: "NEPC = Nigerian Export Promotion Council (boosts non-oil exports)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 67,
    text: "What is the key difference between a 'Free Trade Area' (like AfCFTA) and a 'Customs Union'?",
    options: [
      "A Free Trade Area bans internal trade",
      "A Customs Union uses one single currency automatically",
      "Members of a Free Trade Area abolish tariffs among themselves while each keeps its own external tariff against non-members, whereas a Customs Union also adopts a Common External Tariff (CET) against non-members",
      "Both impose higher tariffs internally"
    ],
    correctAnswer: 2,
    explanation: "Economic integration ladder: Free Trade Area -> Customs Union (+ CET) -> Common Market (+ free labour/capital) -> Economic Union (+ shared monetary/fiscal policy).",
    speedTactic: "FTA = Zero internal tariffs; Customs Union = FTA + Common External Tariff (CET)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 68,
    text: "In retail trade, what is 'Franchising' (e.g., Chicken Republic, Domino's, or KFC outlets)?",
    options: [
      "Illegal copying of another company's logo",
      "Government nationalizing a private business",
      "Selling unbranded goods in open markets",
      "A contractual arrangement where an established business owner (franchisor) grants an independent entrepreneur (franchisee) the right to use its trademark, recipes, operating system, and training in exchange for upfront fees and ongoing royalties"
    ],
    correctAnswer: 3,
    explanation: "Franchising slashes startup failure risk for the franchisee (proven brand & supply chain) while letting the franchisor expand rapidly with franchisees' capital.",
    speedTactic: "Franchising = License proven brand/system for Fee + Royalty (wins rapid expansion + lower risk)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 69,
    text: "Which pricing/sales practice is meant by 'Impulse Buying' in modern supermarkets?",
    options: [
      "Planning a monthly bulk shopping list carefully",
      "Unplanned, spontaneous purchases triggered on the spot by attractive displays, sweets/batteries near checkout counters, or eye-level packaging",
      "Buying industrial machinery via tender",
      "Ordering goods six months ahead"
    ],
    correctAnswer: 1,
    explanation: "Supermarkets strategically place low-ticket treats and essentials right beside checkout queues to maximize impulse add-ons.",
    speedTactic: "Impulse Buying = Unplanned instant buy triggered by display/checkout placement!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 70,
    text: "Why does 'Mobile/Itinerant Retailing' (hawkers, wheelbarrows, mobile vans) remain common in congested African cities despite traffic laws?",
    options: [
      "Customers enjoy paying extra warehouse rent",
      "Vans hold more goods than container ships",
      "Zero shop rent/overhead, reaching commuters stuck in traffic or dense residential alleys directly with chilled water, snacks, and phone accessories",
      "They offer 10-year warranties"
    ],
    correctAnswer: 2,
    explanation: "Itinerant traders bring immediate convenience straight to moving buyers with minimal startup capital, though lacking fixed guarantees or urban order.",
    speedTactic: "Itinerant/Hawking = Zero rent + Mobile convenience to commuters/doorsteps!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 71,
    text: "What is an 'Export Processing Zone / Free Trade Zone' (e.g., Lekki FTZ, Calabar FTZ) designed to achieve?",
    options: [
      "Double customs duties on machinery",
      "Storing confiscated contraband permanently",
      "Banning foreign investors",
      "A fenced customs enclave offering duty-free raw-material imports, tax breaks, and streamlined infrastructure to stimulate manufacturing for export and job creation"
    ],
    correctAnswer: 3,
    explanation: "Managed in Nigeria by NEPZA, EPZs lower startup friction for export-oriented manufacturers.",
    speedTactic: "EPZ/FTZ (NEPZA) = Duty/tax-free industrial enclave boosting exports & jobs!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 72,
    text: "If a trader buys a carton of beverages at a cost price of ₦8,000 and applies a 25% MARK-UP on cost, what is the selling price?",
    options: [
      "₦10,000",
      "₦9,600",
      "₦10,667",
      "₦12,000"
    ],
    correctAnswer: 0,
    explanation: "Mark-up is a percentage of COST PRICE: Profit = 25% of ₦8,000 = ₦2,000. Selling Price = ₦8,000 + ₦2,000 = ₦10,000 (note: margin on selling price is 2,000 / 10,000 = 20%!).",
    speedTactic: "Mark-up = Profit/Cost -> 25% on ₦8,000 = +₦2,000 = ₦10,000 (25% mark-up = 20% margin)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 73,
    text: "A merchant sells an item for ₦12,000 achieving a gross profit MARGIN of 20% on selling price. What was the cost price?",
    options: [
      "₦10,000",
      "₦9,000",
      "₦9,600",
      "₦8,400"
    ],
    correctAnswer: 2,
    explanation: "Margin is calculated on SELLING PRICE: Profit = 20% of ₦12,000 = ₦2,400. Cost Price = ₦12,000 − ₦2,400 = ₦9,600.",
    speedTactic: "Margin = % of SELLING PRICE -> Profit = 0.20 × 12,000 = 2,400 -> Cost = 12,000 - 2,400 = ₦9,600!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 74,
    text: "What is 'Devaluation / Currency Depreciation', and how does it normally affect a country's exports and imports?",
    options: [
      "It makes imports cheaper and exports costlier",
      "It stops domestic trade completely",
      "It fixes prices worldwide",
      "Lowering a currency's external value makes the country's EXPORTS cheaper to foreign buyers (stimulating export demand) while making foreign IMPORTS more expensive locally (discouraging imports)"
    ],
    correctAnswer: 3,
    explanation: "When the Naira depreciates, foreign buyers need fewer dollars to buy Nigerian cocoa/ginger/services, while imported phones and cars surge in Naira cost.",
    speedTactic: "Depreciation -> Exports CHEAPER abroad (boosted) + Imports DEARER at home (curbed)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 75,
    text: "Which document is specifically known as a 'Letter of Credit (Documentary Credit)' in foreign trade?",
    options: [
      "An undertaking issued by the importer's bank guaranteeing payment to the foreign exporter provided the exporter presents compliant shipping documents (e.g., Bill of Lading, invoice) within the deadline",
      "A ship captain's cargo receipt",
      "A customs fine notice",
      "A local retail warranty card"
    ],
    correctAnswer: 0,
    explanation: "Because exporter and importer live in different countries and rarely trust each other blindly, bank-backed Letters of Credit eliminate non-payment risk.",
    speedTactic: "Letter of Credit = Importer's BANK guarantees payment upon compliant shipping docs!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 76,
    text: "How does a 'Specialist Shop' (e.g., an Apple iStore or Bata Shoe Shop) differ from a 'Variety Chain Store' (like Woolworths/Miniso)?",
    options: [
      "Variety stores sell only luxury diamonds",
      "A specialist shop carries a deep, narrow assortment within ONE product line with expert advice, whereas a variety store sells a wide shallow range of inexpensive everyday goods",
      "Specialist shops employ zero staff",
      "Both sell strictly wholesale"
    ],
    correctAnswer: 1,
    explanation: "Depth in one niche (specialist) vs breadth across many affordable categories (variety store) defines the two retail formats.",
    speedTactic: "Specialist = Deep expertise in ONE line; Variety = Broad cheap mix across categories!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 77,
    text: "What is 'Trade Liberalization'?",
    options: [
      "Raising import tariffs to 200%",
      "Banning foreign investment",
      "Closing all land borders permanently",
      "Progressive reduction or removal of tariffs, quotas, and administrative barriers so goods and services flow more freely across borders"
    ],
    correctAnswer: 3,
    explanation: "Promoted by WTO and AfCFTA, liberalization increases consumer choice and competition, though weak domestic industries require supportive power/infrastructure to compete.",
    speedTactic: "Trade Liberalization = Cutting tariffs & quotas to open cross-border trade!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 78,
    text: "What is a 'Consumer Cooperative Society' in retail trade?",
    options: [
      "A retail shop owned and democratically controlled by its member-customers who pool capital, buy wholesale, sell quality goods fairly, and share annual surplus as 'patronage dividends' based on purchases",
      "A cartel raising bread prices",
      "A private luxury department store",
      "A government customs post"
    ],
    correctAnswer: 0,
    explanation: "Consumer cooperatives eliminate retail middleman profiteering and protect members from hoarding or adulterated weights.",
    speedTactic: "Consumer Co-op = Shoppers own the store -> Buy bulk + Fair prices + Dividend based on patronage!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 79,
    text: "Which type of Wholesaler specializes strictly in storing and selling perishable goods or fast-moving items WITHOUT granting credit or delivery?",
    options: [
      "Drop shipper (desk jobber)",
      "Cash-and-Carry / Truck jobber",
      "General merchant",
      "Commission agent"
    ],
    correctAnswer: 1,
    explanation: "Note also a 'Drop Shipper' (desk jobber): takes orders from retailers and instructs manufacturers to ship directly to retailers—never physically handling the goods!",
    speedTactic: "Cash-and-Carry = No credit/delivery; Drop Shipper = Takes title/orders without touching physical goods!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 80,
    text: "What is 'Balance of Payments (BOP) Equilibrium'?",
    options: [
      "Zero imports every year",
      "Banning all tourism abroad",
      "When autonomous receipts from exports, services, and capital inflows match autonomous payments abroad without exhausting foreign reserves or forcing emergency IMF borrowing",
      "Selling all gold reserves monthly"
    ],
    correctAnswer: 2,
    explanation: "While accounting debits always equal credits via reserve adjustments, genuine economic BOP health means sustainable export earnings and investment inflows cover import and debt obligations.",
    speedTactic: "Healthy BOP = Export/Service/Investment inflows sustainably cover Import/Outflow obligations!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
