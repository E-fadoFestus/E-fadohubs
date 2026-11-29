import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'International Trade, Balance of Payments & Exchange Rates';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic09: Question[] = [
  {
    id: 321,
    text: "According to David Ricardo's Principle of COMPARATIVE ADVANTAGE, two countries can still benefit mutually from trade even if one country is MORE productive in BOTH goods, provided:",
    options: [
      "Both countries charge 100% tariffs",
      "Each country specializes in producing and exporting the good in which it has the LOWER OPPORTUNITY COST",
      "Transport costs exceed product value",
      "Both have identical opportunity costs"
    ],
    correctAnswer: 1,
    explanation: "Even if Country A holds an absolute advantage in both cloth and wine, both gain if Country A exports the good where its comparative productivity edge is larger (lower opportunity cost).",
    speedTactic: "Absolute Advantage = fewer inputs/worker; COMPARATIVE Advantage = LOWER OPPORTUNITY COST -> drives trade!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 322,
    text: "Country A produces either 10 cars or 20 tonnes of cocoa per worker; Country B produces either 2 cars or 10 tonnes of cocoa per worker. Which country has Comparative Advantage in COCOA and which in CARS?",
    options: [
      "A in cocoa; B in cars",
      "A in cars (1 car costs 2 cocoa vs 5 in B); B in cocoa (1 cocoa costs 0.2 cars vs 0.5 in A)",
      "A in both; no trade possible",
      "B in both"
    ],
    correctAnswer: 1,
    explanation: "In A: 1 car costs 20/10 = 2 cocoa; 1 cocoa costs 0.5 car. In B: 1 car costs 10/2 = 5 cocoa; 1 cocoa costs 0.2 car. A exports cars (2 < 5); B exports cocoa (0.2 < 0.5).",
    speedTactic: "Compute Opportunity Cost ratio: A's car costs 2 cocoa (<5) -> A exports CARS; B's cocoa costs 0.2 car (<0.5) -> B exports COCOA!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 323,
    text: "How is the COMMODITY TERMS OF TRADE (ToT) index calculated?",
    options: [
      "(Import Price Index ÷ Export Price Index) × 100",
      "(Index of Export Prices ÷ Index of Import Prices) × 100",
      "Value of Exports − Value of Imports",
      "Exchange Rate × Tariffs"
    ],
    correctAnswer: 1,
    explanation: "ToT = (Px / Pm) × 100. An improvement (>100) means export prices rose faster than import prices, so each unit of exports buys MORE units of imports.",
    speedTactic: "Terms of Trade = (Export Price Index ÷ Import Price Index) × 100 -> higher = exports buy more imports!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 324,
    text: "If a country's Export Price Index is 135 and its Import Price Index is 108 (base year = 100), calculate its Terms of Trade and interpret the result.",
    options: [
      "80 (unfavourable)",
      "125 (favourable: export prices outpaced import prices by 25%)",
      "27 (unfavourable)",
      "108 (neutral)"
    ],
    correctAnswer: 1,
    explanation: "ToT = (135 / 108) × 100 = 1.25 × 100 = 125. Since 125 > 100, the terms of trade are favourable.",
    speedTactic: "(135 ÷ 108) × 100 = (5/4) × 100 = 125 (>100 = Favourable)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 325,
    text: "How does the BALANCE OF TRADE (visible balance) differ from the overall BALANCE OF PAYMENTS (BOP)?",
    options: [
      "Balance of trade includes capital loans while BOP excludes them",
      "Balance of trade covers ONLY visible physical merchandise exports minus imports; Balance of Payments records ALL economic transactions (visible goods, invisible services/remittances, and capital/financial flows) between residents and the rest of the world",
      "Balance of Payments is always negative",
      "They are identical terms"
    ],
    correctAnswer: 1,
    explanation: "Merchandise trade is just one sub-part of the Current Account; BOP encompasses Current Account (goods + services + primary/secondary income) plus Capital & Financial Accounts.",
    speedTactic: "Balance of TRADE = Physical GOODS only (X − M); Balance of PAYMENTS = ALL flows (Goods + Services + Remittances + Capital)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 326,
    text: "Which item belongs under the INVISIBLE TRADE section of a country's Current Account?",
    options: [
      "Exporting crude oil barrels and cocoa beans",
      "International shipping freight, banking/insurance fees, foreign tourism spending, and diaspora remittances (income/services)",
      "Importing Toyota cars",
      "Selling foreign embassy buildings"
    ],
    correctAnswer: 1,
    explanation: "Invisible items are non-physical services (tourism, shipping, banking, aviation) rather than tangible cargo loaded in containers.",
    speedTactic: "Visible = Tangible cargo (Cars, Oil, Cocoa); Invisible = SERVICES (Tourism, Shipping, Insurance, Banking)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 327,
    text: "In a Balance of Payments statement, how does a TARIFF differ from an IMPORT QUOTA as a trade-protection barrier?",
    options: [
      "A quota raises tax revenue for the treasury directly while a tariff does not",
      "A tariff is a border TAX raising import prices and yielding government revenue; a quota is a strict PHYSICAL QUANTITY LIMIT on imported units (whose windfall scarcity profit normally goes to license-holders unless auctioned)",
      "A tariff bans imports 100% (that is an embargo)",
      "Quotas always lower domestic prices"
    ],
    correctAnswer: 1,
    explanation: "Tariffs tax imports (price control), quotas cap physical volume (quantity control), and embargoes impose a total legal ban.",
    speedTactic: "Tariff = Tax (raises gov't revenue); Quota = Physical Qty cap; Embargo = Total Ban!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 328,
    text: "Under what elasticity condition (the Marshall–Lerner Condition) will currency DEVALUATION successfully improve a country's Balance of Trade deficit?",
    options: [
      "When both export and import demands are completely inelastic (sum < 1)",
      "When the sum of price elasticities of demand for exports and imports exceeds 1 (|PED_x| + |PED_m| > 1)",
      "When exports are priced higher in foreign currency",
      "When domestic inflation exceeds 100%"
    ],
    correctAnswer: 1,
    explanation: "Devaluation makes exports cheaper abroad and imports dearer at home; for net export revenue to rise instead of worsening, demand volumes must respond elastically enough (|PED_x| + |PED_m| > 1).",
    speedTactic: "Marshall–Lerner condition: Devaluation fixes BOP deficit ONLY IF |PED_x| + |PED_m| > 1 (Elastic)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 329,
    text: "What is the 'J-CURVE EFFECT' following a currency devaluation?",
    options: [
      "Exports triple within 24 hours",
      "The trade balance initially WORSENS in the short run (because import contracts/demands are inelastic at first) before swinging upward into improvement in the medium run as volumes adjust",
      "Exchange rates stay permanently vertical",
      "Inflation immediately drops to zero"
    ],
    correctAnswer: 1,
    explanation: "Existing import orders suddenly cost more in local currency while export contracts take months to ramp up, tracing a 'J'-shaped trade balance trajectory.",
    speedTactic: "J-Curve = Trade deficit dips WORSE briefly after devaluation, then rebounds BETTER once quantities adjust!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 330,
    text: "How does DEPRECIATION of the naira differ from DEVALUATION of the naira?",
    options: [
      "Depreciation is a fall in currency value caused by free-market supply and demand in a FLOATING exchange-rate system; Devaluation is an official downward reduction decreed by the Central Bank under a FIXED/pegged exchange-rate system",
      "Devaluation happens only when currency strengthens",
      "Depreciation applies only to gold coins",
      "They are opposite directions of movement"
    ],
    correctAnswer: 0,
    explanation: "Floating system: Appreciation (up) / Depreciation (down). Fixed/pegged system: Revaluation (up) / Devaluation (down).",
    speedTactic: "Floating market = Appreciate / Depreciate; Fixed official peg = Revalue / Devalue!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 331,
    text: "Which international organization, created alongside the World Bank at the 1944 Bretton Woods Conference, provides short-term foreign exchange loans to member countries facing temporary Balance of Payments crises?",
    options: [
      "World Trade Organization (WTO)",
      "International Monetary Fund (IMF)",
      "African Development Bank (AfDB)",
      "OPEC"
    ],
    correctAnswer: 1,
    explanation: "The IMF stabilizes exchange rates and provides short-term BOP adjustment financing, whereas the World Bank (IBRD) funds long-term development projects (dams, schools, roads).",
    speedTactic: "Short-term BOP / FX crisis = IMF; Long-term infrastructure development loans = WORLD BANK (IBRD); Trade rules = WTO!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 332,
    text: "What are the key objectives of ECOWAS (Economic Community of West African States, founded in 1975 in Lagos)?",
    options: [
      "To ban regional travel between West African countries",
      "To eliminate intra-regional tariffs/customs barriers, promote free movement of persons and capital, harmonize economic policies, and establish a regional customs/monetary union",
      "To fix global crude oil prices",
      "To replace the United Nations"
    ],
    correctAnswer: 1,
    explanation: "ECOWAS fosters regional market integration across 15 West African member states via free trade, passport-free citizen mobility, and shared transport/power projects.",
    speedTactic: "ECOWAS = West African free trade + free movement of people/capital + regional integration!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 333,
    text: "Which stage of regional economic integration goes beyond a FREE TRADE AREA by adopting a COMMON EXTERNAL TARIFF (CET) against non-member countries?",
    options: [
      "Preferential trade agreement",
      "Customs Union",
      "Bilateral barter",
      "Autarky"
    ],
    correctAnswer: 1,
    explanation: "Integration ladder: Free Trade Area (zero internal tariffs) -> Customs Union (+ Common External Tariff) -> Common Market (+ free labour/capital movement) -> Economic/Monetary Union (shared currency/policy).",
    speedTactic: "Integration ladder: FTA (0 internal) -> Customs Union (+ Common External Tariff) -> Common Market (+ Free Labour/Capital) -> Economic Union (€ / Eco)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 334,
    text: "In a country's Balance of Payments, where is a $2 billion Foreign Direct Investment (FDI) factory built by a foreign automaker inside Nigeria recorded?",
    options: [
      "Visible trade debit",
      "Capital / Financial Account credit (+ inflow)",
      "Invisible services debit",
      "Official reserve outflow"
    ],
    correctAnswer: 1,
    explanation: "Direct investment, portfolio equity/bond inflows, and external loans enter the Capital and Financial Account as credits (+ when money flows in, − when funds flow out).",
    speedTactic: "Inward FDI / Loans / Foreign share buying = CAPITAL & FINANCIAL ACCOUNT CREDIT (+)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 335,
    text: "Which method is an immediate short-term measure a Central Bank uses to defend a FIXED exchange rate facing downward pressure without devaluing?",
    options: [
      "Printing unlimited local currency",
      "Selling foreign exchange from its Official Foreign Reserves to buy back local currency (alongside raising domestic interest rates)",
      "Cutting tariffs to zero immediately",
      "Closing all export ports"
    ],
    correctAnswer: 1,
    explanation: "To prop up a pegged currency when imports exceed exports, the Central Bank intervenes by supplying dollars from external reserves until reserves run low.",
    speedTactic: "Defend pegged currency = Sell Foreign Reserves + Raise Interest Rates!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 336,
    text: "Why is 'INTERNAL (domestic) TRADE' fundamentally different from 'INTERNATIONAL TRADE'?",
    options: [
      "Domestic trade never uses money",
      "International trade crosses national borders involving different currencies/exchange rates, customs tariffs/quotas, distinct legal systems, and much lower cross-border labour mobility",
      "Domestic trade relies exclusively on comparative advantage",
      "International trade has zero transport costs"
    ],
    correctAnswer: 1,
    explanation: "While both arise from specialization, international trade requires foreign-exchange conversion and faces sovereign trade barriers and immigration limits.",
    speedTactic: "International trade extra hurdles = Multiple Currencies + Tariffs/Quotas + Border/Visa immobility!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 337,
    text: "What is an 'ENTRE-POT' (re-export) trade transaction?",
    options: [
      "Smuggling banned goods at night",
      "Importing goods into a port city (like Singapore, Dubai, or historically Hong Kong), sorting/repackaging them without full manufacturing, and re-exporting them to neighbouring countries",
      "Domestic retail trade in villages",
      "Bartering cocoa for rice"
    ],
    correctAnswer: 1,
    explanation: "Entrepot trade earns shipping, warehousing, insurance, and merchant margin commissions by serving as a regional trans-shipment hub.",
    speedTactic: "Import -> Store/Repack -> Re-export to neighbours = ENTREPOT trade!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 338,
    text: "Which problem caused by persistent BALANCE OF PAYMENTS DEFICITS can lead to an external debt crisis?",
    options: [
      "Excess accumulation of gold",
      "Steady depletion of foreign exchange reserves, forcing emergency foreign borrowing, import shortages of factory inputs, and severe currency depreciation",
      "Rapid drop in import prices",
      "Automatic surge in domestic employment"
    ],
    correctAnswer: 1,
    explanation: "Persistent BOP deficits exhaust external reserves unless offset by capital inflows or export growth.",
    speedTactic: "Chronic BOP deficit -> Reserves drain -> Foreign debt + Currency crash + Input shortages!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 339,
    text: "Which trade-liberalization initiative launched under the African Union creates the world's largest free-trade area by participating countries to boost intra-African manufacturing?",
    options: [
      "OPEC",
      "African Continental Free Trade Area (AfCFTA)",
      "NAFTA",
      "European Monetary Union"
    ],
    correctAnswer: 1,
    explanation: "AfCFTA aims to progressively eliminate tariffs on 90% of goods traded across African nations, unlocking continental industrial scale.",
    speedTactic: "Continent-wide African tariff-free bloc = AfCFTA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 340,
    text: "What does a 'FLOATING (flexible) EXCHANGE RATE' automatically prevent compared with a rigid fixed exchange rate?",
    options: [
      "Exchange rate volatility",
      "Persistent long-run depletion of Central Bank foreign reserves to defend an overvalued peg, since the exchange rate adjusts via supply and demand to help clear the BOP",
      "All inflation",
      "All imports"
    ],
    correctAnswer: 1,
    explanation: "Flexible rates sacrifice exchange-rate certainty (making trade contracts riskier without hedging) in exchange for automatic BOP adjustment and independent domestic monetary policy.",
    speedTactic: "Floating pro = Saves FX reserves + Independent monetary policy; Con = Currency volatility/risk for traders!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 341,
    text: "Which group within an importing country GAINS and which group LOSES when the government imposes a heavy import tariff on foreign rice?",
    options: [
      "Consumers gain lower prices; local rice farmers lose",
      "Domestic rice farmers and government tax revenue gain; domestic consumers lose via higher rice prices and reduced choice",
      "Foreign exporters gain higher sales",
      "Everyone loses equally"
    ],
    correctAnswer: 1,
    explanation: "Protection shields domestic growers and collects tariff revenue for the treasury, at the expense of higher household food costs and deadweight inefficiency.",
    speedTactic: "Import Tariff: Local producers & Gov't revenue GAIN; Consumers PAY MORE (lose surplus)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 342,
    text: "If $1 = ₦1,500 yesterday and changes to $1 = ₦1,200 today, what happened to the naira against the US dollar, and what is the effect on US imports into Nigeria?",
    options: [
      "The naira depreciated; US imports become costlier",
      "The naira APPRECIATED (stronger); US goods become cheaper in naira, encouraging more imports",
      "The naira devalued; Nigerian exports become cheaper in New York",
      "No change in purchasing power"
    ],
    correctAnswer: 1,
    explanation: "Fewer naira (1,200 vs 1,500) are now needed to buy $1, meaning the naira strengthened (appreciated)—making dollar imports cheaper and naira exports pricier abroad.",
    speedTactic: "SPICED! Strong (Appreciated) currency -> Imports Cheaper, Exports Dearer!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 343,
    text: "What is 'COUNTER-TRADE' (or bilateral barter/buyback) used by cash-strapped developing nations?",
    options: [
      "Paying retail cash at a supermarket counter",
      "Direct exchange of exported commodities (e.g., crude oil) for imported machinery or infrastructure projects without exhausting scarce hard-currency reserves",
      "Trading exclusively on the stock exchange",
      "Imposing export duties"
    ],
    correctAnswer: 1,
    explanation: "During severe foreign-exchange crunches, states occasionally swap primary exports directly for capital equipment or refined fuel.",
    speedTactic: "Swap oil/cocoa directly for foreign tractors/rail without hard FX = COUNTER-TRADE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 344,
    text: "Why does the World Trade Organization (WTO, successor to GATT in 1995) champion the 'Most-Favoured-Nation (MFN)' principle?",
    options: [
      "To let rich nations tax poor nations exclusively",
      "To prevent trade discrimination: any tariff cut granted to one WTO member must be extended equally to all other WTO members (with exemptions for regional blocs like ECOWAS/AfCFTA)",
      "To ban all agriculture trade",
      "To establish a single global currency"
    ],
    correctAnswer: 1,
    explanation: "Non-discrimination via MFN reduces beggar-thy-neighbour tariff wars and offers binding dispute resolution among trading nations.",
    speedTactic: "WTO = Non-discrimination (MFN) + Lower trade barriers + Trade dispute settlement!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 345,
    text: "Which document serves BOTH as a receipt for goods loaded onto a ship, a contract of carriage, and a transferable document of title in sea-borne foreign trade?",
    options: [
      "Consular invoice",
      "Bill of Lading",
      "Certificate of Origin",
      "Sight draft"
    ],
    correctAnswer: 1,
    explanation: "The Bill of Lading is the cornerstone shipping document enabling importers to claim cargo at the destination port or pledge title to financing banks.",
    speedTactic: "Ocean cargo receipt + title deed = BILL OF LADING; Origin proof = Certificate of Origin!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 346,
    text: "How are 'AUTONOMOUS TRANSACTIONS' in the Balance of Payments distinguished from 'ACCOMMODATING TRANSACTIONS'?",
    options: [
      "Autonomous items occur purely for commercial profit/private reasons (exports, imports, FDI) independently of BOP status; accommodating items are Central Bank reserve transfers/IMF loans made specifically to plug an overall BOP deficit or surplus",
      "Accommodating items are only private tourist trips",
      "Autonomous items are always zero",
      "There is no accounting distinction"
    ],
    correctAnswer: 0,
    explanation: "In accounting terms, total debits always equal total credits once Central Bank reserve drawings (accommodating 'below-the-line' items) balance the autonomous ('above-the-line') gap.",
    speedTactic: "Above-the-line commercial trade/FDI = AUTONOMOUS; Below-the-line CBN reserves/IMF gap-filler = ACCOMMODATING!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 347,
    text: "Which reason justifies 'ANTI-DUMPING' protective duties under WTO trade rules?",
    options: [
      "Preventing local firms from expanding",
      "Protecting efficient domestic manufacturers from unfair predatory foreign rivals selling below cost to drive local plants into bankruptcy and later monopolize the market",
      "Raising local bread prices for fun",
      "Stopping all tourist arrivals"
    ],
    correctAnswer: 1,
    explanation: "Predatory dumping threatens viable domestic industry with unfair subsidized pricing; countervailing/anti-dumping duties restore fair competition.",
    speedTactic: "Foreign predator sells below cost to kill local rivals -> impose ANTI-DUMPING duty!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 348,
    text: "Why do primary commodity exporters (cocoa, coffee, cotton) often suffer long-run deterioration in their Terms of Trade (Prebisch–Singer hypothesis)?",
    options: [
      "Demand for raw agricultural crops grows faster than demand for electronics",
      "Primary crops have low income elasticity of demand and face synthetic substitutes, whereas prices of imported manufactured capital goods and technology rise steadily",
      "Developed nations refuse to sell tractors",
      "Primary crops never experience bumper gluts"
    ],
    correctAnswer: 1,
    explanation: "As world incomes grow, spending shifts heavily toward manufactured goods/services while raw crop supply gluts depress prices—forcing exporters to sell more tonnes of cocoa to buy one imported tractor.",
    speedTactic: "Raw crop exports vs Rising machine import prices -> worsening TERMS OF TRADE -> diversify into manufacturing!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 349,
    text: "In a Letter of Credit (L/C) commonly used to finance international trade, who guarantees payment to the foreign exporter once shipping documents comply?",
    options: [
      "The shipping captain",
      "The importer's commercial bank (issuing bank)",
      "The local customs officer",
      "The exporter's insurance broker"
    ],
    correctAnswer: 1,
    explanation: "A confirmed Letter of Credit substitutes the trusted creditworthiness of banks for unknown foreign buyers, eliminating default risk in cross-border trade.",
    speedTactic: "Letter of Credit = BANK guarantee of payment upon valid Bill of Lading!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 350,
    text: "Given Visible Exports = $45bn, Visible Imports = $38bn, Invisible Receipts = $6bn, Invisible Payments = $18bn, and Net Capital Inflow = +$10bn, find the Current Account balance and Overall BOP.",
    options: [
      "Current Account = +$7bn; Overall BOP = +$17bn",
      "Current Account = −$5bn; Overall BOP = +$5bn",
      "Current Account = +$5bn; Overall BOP = −$5bn",
      "Current Account = −$12bn; Overall BOP = −$2bn"
    ],
    correctAnswer: 1,
    explanation: "Visible balance = 45 − 38 = +$7bn. Invisible balance = 6 − 18 = −$12bn. Current Account = +7 − 12 = −$5bn. Overall BOP = −5 + 10 = +$5bn surplus.",
    speedTactic: "Visible (+7) + Invisible (−12) = Current Account (−5bn); Overall = −5 + 10 = +$5bn!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 351,
    text: "Which factor shifts the DEMAND curve for Nigerian Naira (₦) in the foreign exchange market to the RIGHT?",
    options: [
      "Nigerians importing more foreign cars",
      "Foreign buyers importing more Nigerian oil/cocoa/goods and foreign investors buying Nigerian bonds/factories",
      "Nigerian tourists travelling abroad",
      "Nigerian firms paying dividends to overseas shareholders"
    ],
    correctAnswer: 1,
    explanation: "Foreigners must buy naira to pay for Nigerian exports, invest in Nigerian equity/FDI, or visit Nigeria—shifting demand for naira rightward and appreciating its value.",
    speedTactic: "Money IN (Exports, FDI, Diaspora remittances) = Demand for ₦ UP; Money OUT (Imports, Foreign travel) = Supply of ₦ UP!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 352,
    text: "Which type of exchange rate regime allows a currency to float day-to-day in the market while the Central Bank occasionally intervenes to smooth extreme swings?",
    options: [
      "Pure gold standard",
      "Managed float (dirty float)",
      "Currency board",
      "Bilateral clearing"
    ],
    correctAnswer: 1,
    explanation: "Under a managed float, supply and demand set the general trend, but the Central Bank buys or sells reserves intermittently to curb excessive volatility.",
    speedTactic: "Market float + occasional Central Bank smoothing = MANAGED (dirty) FLOAT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 353,
    text: "What happens to a country's Balance of Payments if its residents invest heavily in foreign real estate and overseas stocks during a given year?",
    options: [
      "It creates a credit inflow on the Current Account",
      "It creates a debit outflow on the Financial Account",
      "It counts as visible merchandise exports",
      "It increases official foreign reserves automatically"
    ],
    correctAnswer: 1,
    explanation: "Capital moving abroad to buy foreign assets requires exchanging local money for foreign currency and is recorded as a Financial Account outflow (debit).",
    speedTactic: "Residents buying foreign assets = Cash leaves home = FINANCIAL ACCOUNT DEBIT (−)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 354,
    text: "Which argument is MOST commonly advanced by developing economies to justify temporary tariff protection for newly established manufacturing plants?",
    options: [
      "Permanent monopoly argument",
      "Infant industry argument",
      "Zero-trade autarky argument",
      "Deflationary spiral argument"
    ],
    correctAnswer: 1,
    explanation: "The infant industry argument holds that young domestic industries need temporary shielding until they attain economies of scale and learning-curve efficiency to rival mature foreign producers.",
    speedTactic: "Temporary tariff while young local factories grow to scale = INFANT INDUSTRY argument!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 355,
    text: "In foreign trade, what is the primary economic difference between a 'SPECIFIC TARIFF' and an 'AD VALOREM TARIFF'?",
    options: [
      "A specific tariff is a flat money sum per physical unit (e.g., ₦500 per bag), whereas an ad valorem tariff is a fixed percentage of the import's monetary value (e.g., 20% of CIF price)",
      "A specific tariff applies only to services",
      "An ad valorem tariff is charged per kilogram regardless of price",
      "Specific tariffs rise automatically with inflation"
    ],
    correctAnswer: 0,
    explanation: "Ad valorem ('according to value') taxes scale automatically with import prices, while specific duties stay fixed per physical unit/weight unless legislatively revised.",
    speedTactic: "Specific = Fixed ₦ per unit/kg; Ad Valorem = % of Value!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 356,
    text: "Which economic integration stage eliminates internal tariffs, sets a Common External Tariff, AND allows completely free movement of labour and capital across member borders?",
    options: [
      "Free Trade Area",
      "Customs Union",
      "Common Market",
      "Preferential Trade Zone"
    ],
    correctAnswer: 2,
    explanation: "A Common Market adds free cross-border factor mobility (workers and investment capital) on top of a Customs Union.",
    speedTactic: "Customs Union + Free movement of Labour & Capital = COMMON MARKET!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 357,
    text: "Why do sovereign nations hold 'EXTERNAL (FOREIGN EXCHANGE) RESERVES' at their Central Bank?",
    options: [
      "To pay civil servants purely in foreign coins",
      "To finance essential imports during export downturns, defend currency stability, service external debt, and boost international investor confidence",
      "To eliminate domestic income taxes",
      "To stop commercial banks from taking deposits"
    ],
    correctAnswer: 1,
    explanation: "Adequate FX reserves cushion external shocks, back letters of credit for imports, and reassure foreign lenders of sovereign solvency.",
    speedTactic: "FX Reserves = Emergency cushion for Imports + Currency stability + External debt service!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 358,
    text: "If Nigeria exports crude oil worth $60bn and cocoa worth $4bn while importing machinery worth $42bn and food worth $10bn, what is its VISIBLE BALANCE OF TRADE?",
    options: [
      "+$12bn (trade surplus)",
      "−$12bn (trade deficit)",
      "+$52bn",
      "+$64bn"
    ],
    correctAnswer: 0,
    explanation: "Visible Exports = $60bn + $4bn = $64bn. Visible Imports = $42bn + $10bn = $52bn. Visible Balance = 64 − 52 = +$12bn (surplus).",
    speedTactic: "Visible Exports (64) − Visible Imports (52) = +$12bn Surplus!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 359,
    text: "Which organization regulates global crude oil production quotas among member exporting nations to stabilize international petroleum prices?",
    options: [
      "ECOWAS",
      "OPEC (Organization of the Petroleum Exporting Countries)",
      "IMF",
      "UNESCO"
    ],
    correctAnswer: 1,
    explanation: "OPEC coordinates petroleum output policies among member countries (including Nigeria since 1971) to stabilize oil revenues and market supply.",
    speedTactic: "Oil producer cartel/quotas = OPEC (Nigeria joined 1971)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 360,
    text: "Which measure is a LONG-TERM structural solution to Nigeria's recurring Balance of Payments vulnerability rather than a short-term patch?",
    options: [
      "Continuous short-term external borrowing to fund consumer imports",
      "Export diversification into non-oil value-added manufacturing/agro-processing and domestic import substitution with competitive local industry",
      "Banning all international flights permanently",
      "Fixing the exchange rate artificially without reserves"
    ],
    correctAnswer: 1,
    explanation: "Expanding non-oil value-added exports and building competitive local industries permanently strengthens FX earnings and lowers import dependence.",
    speedTactic: "Long-run BOP cure = Diversify non-oil exports + Competitive domestic manufacturing!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
