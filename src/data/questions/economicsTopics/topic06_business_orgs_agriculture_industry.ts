import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Business Organizations, Agriculture & Industrialization';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic06: Question[] = [
  {
    id: 201,
    text: "What is the biggest legal disadvantage of BOTH a Sole Proprietorship and an ordinary General Partnership compared with a Limited Liability Company?",
    options: [
      "Too many shareholders",
      "Unlimited liability: if business assets cannot pay debts, creditors can seize the owners' personal property (houses, personal cars, savings)",
      "Double taxation of dividends",
      "Inability to earn profit"
    ],
    correctAnswer: 1,
    explanation: "Sole traders and ordinary partners lack separate corporate legal personality, exposing personal assets to unlimited liability for business debts.",
    speedTactic: "Sole Trader & Ordinary Partnership = UNLIMITED LIABILITY; LLC / PLC = LIMITED LIABILITY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 202,
    text: "Under Nigerian company law (CAMA), how do a PRIVATE Limited Liability Company (Ltd) and a PUBLIC Limited Liability Company (PLC) differ?",
    options: [
      "Only a PLC has limited liability",
      "A Private Ltd restricts share transfers and cannot invite the general public to buy shares (capped at 50 non-employee members), whereas a PLC can raise capital publicly on the stock exchange with no upper limit on shareholders",
      "A Private Ltd cannot borrow from banks",
      "A PLC has only one owner"
    ],
    correctAnswer: 1,
    explanation: "Both enjoy separate legal entity and limited liability, but only a PLC may list securities on the Nigerian Exchange (NGX) for public subscription.",
    speedTactic: "Private Ltd = max 50 shareholders, NO public share sales; PLC = unlimited shareholders, listed on Stock Exchange!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 203,
    text: "Which document defines a joint-stock company's EXTERNAL relationship with the public—stating its name, registered office, authorized share capital, and objects clause?",
    options: [
      "Articles of Association",
      "Memorandum of Association",
      "Certificate of Trading",
      "Debenture trust deed"
    ],
    correctAnswer: 1,
    explanation: "The Memorandum of Association acts as the company's external charter (name, objects, limited liability, capital); Articles of Association govern internal rules (voting, directors, dividends).",
    speedTactic: "MEMO = External charter (Name, Objects, Capital); ARTICLES = Internal rules (meetings, directors, dividends)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 204,
    text: "How do ORDINARY SHARES (equities) differ from DEBENTURES issued by a public limited company?",
    options: [
      "Debenture holders own the company and vote at AGMs",
      "Ordinary shareholders are PART-OWNERS receiving variable dividends after profits; debenture holders are CREDITORS receiving fixed interest regardless of profit",
      "Shareholders are paid back before creditors in liquidation",
      "Debentures have unlimited voting rights"
    ],
    correctAnswer: 1,
    explanation: "Equity shareholders bear residual risk and vote at AGMs; debenture holders lend debt capital at fixed interest and rank ahead of shareholders during liquidation.",
    speedTactic: "Shareholders = OWNERS + variable DIVIDEND + vote; Debenture holders = LENDERS + fixed INTEREST + paid first in winding up!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 205,
    text: "What distinguishes PREFERENCE SHARES from ordinary shares?",
    options: [
      "Preference shareholders get fixed-rate dividends paid BEFORE ordinary shareholders (and priority in liquidation), usually without normal voting rights",
      "Preference shareholders always get higher returns than ordinary shares in boom years",
      "Preference shares are government treasury bills",
      "Preference shares are issued only by sole traders"
    ],
    correctAnswer: 0,
    explanation: "Preference shares sit between debt and ordinary equity: fixed dividend priority over ordinary shares, with cumulative/participating variants.",
    speedTactic: "PREFERENCE = fixed dividend PAID FIRST before ordinary shares!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 206,
    text: "Which key democratic principle governs all CO-OPERATIVE SOCIETIES regardless of how many shares each member holds?",
    options: [
      "One share, one vote",
      "One member, one vote, plus sharing trading surpluses as patronage rebates based on members' participation",
      "Only the richest member votes",
      "Profit maximization for outside speculators"
    ],
    correctAnswer: 1,
    explanation: "Unlike PLCs ('one share, one vote'), cooperatives follow Rochdale democratic governance ('one member, one vote') and prioritize member welfare over external profit.",
    speedTactic: "PLC = One SHARE one vote; Co-operative = One MEMBER one vote + Patronage dividend!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 207,
    text: "In a LIMITED PARTNERSHIP, what must be true of the partners?",
    options: [
      "Every partner has zero liability",
      "At least ONE 'general partner' retains unlimited liability and manages the firm, while 'limited (sleeping) partners' limit liability to their invested capital and do not run daily operations",
      "Only 1 partner is allowed",
      "Shares trade publicly on NGX"
    ],
    correctAnswer: 1,
    explanation: "A limited partnership requires at least one general partner with unlimited liability alongside limited partners who cannot bind the firm.",
    speedTactic: "Limited Partnership = ≥1 General Partner (unlimited) + Limited/Sleeping Partners!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 208,
    text: "Why do governments establish PUBLIC CORPORATIONS (statutory enterprises like water boards or railway corporations)?",
    options: [
      "To earn quick speculative stock-market gains",
      "To provide essential strategic utilities/services (often natural monopolies or unprofitable rural routes) at affordable prices rather than maximizing private profit",
      "To avoid employing workers",
      "To eliminate all taxes"
    ],
    correctAnswer: 1,
    explanation: "Established by Acts of Parliament, public corporations supply vital infrastructure (power, water, ports, rail) where private capital might under-invest or charge monopoly prices.",
    speedTactic: "Public Corporation = Statutory Act + Essential infrastructure/security + Social service > Profit!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 209,
    text: "How does PRIVATIZATION differ from COMMERCIALIZATION of a state-owned enterprise?",
    options: [
      "Privatization transfers ownership and equity from government to private investors; commercialization keeps government ownership while requiring the enterprise to run profitably without state subsidies",
      "Commercialization sells 100% of shares to foreigners",
      "Privatization increases government control",
      "Both mean closing the factory"
    ],
    correctAnswer: 0,
    explanation: "Privatization changes ownership (public -> private), whereas commercialization changes management mandate (subsidized -> self-financing profit orientation under state ownership).",
    speedTactic: "Privatization = Sell OWNERSHIP to private hands; Commercialization = State keeps ownership, runs for PROFIT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 210,
    text: "Which document issued by a PLC invites the public to subscribe for its newly offered shares or debentures?",
    options: ["Memorandum", "Prospectus", "Certificate of Incorporation", "Bill of Lading"],
    correctAnswer: 1,
    explanation: "A prospectus discloses audited financials, business risks, and share price terms to prospective public investors.",
    speedTactic: "Public share invitation booklet = PROSPECTUS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 211,
    text: "Which factor most strongly attracts a WEIGHT-LOSING (bulk-reducing) industry—such as sugar refining, cement clinker crushing, or palm oil milling—to locate NEAR ITS RAW MATERIAL SOURCE?",
    options: [
      "Heavy raw inputs lose massive weight during processing, so transporting finished product costs far less than hauling bulky cane/limestone/palm fruit",
      "Finished cement is heavier than limestone",
      "Workers refuse to live near cities",
      "Banks only exist on farms"
    ],
    correctAnswer: 0,
    explanation: "Alfred Weber's industrial location theory shows weight-losing industries save huge transport freight by processing bulky raw materials at source (e.g., Ewekoro/Obajana cement near limestone).",
    speedTactic: "Weight-LOSING (Cement/Sugar/Timber) -> locate near RAW MATERIAL; Weight-GAINING/Fragile (Bakery/Soft drinks) -> near MARKET!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 212,
    text: "What is 'LOCALIZATION OF INDUSTRIES'?",
    options: [
      "Banning foreign-made goods",
      "The concentration of many firms belonging to the same or related industry in one particular geographical area (e.g., leather/shoes in Aba or Kano)",
      "Moving factories to rural villages by force",
      "Employing only local relatives"
    ],
    correctAnswer: 1,
    explanation: "Clustering generates external economies of scale (skilled labour pool, subsidiary component makers, shared transport), though excessive localization risks congestion and regional depression if the industry declines.",
    speedTactic: "Clustering of same-industry firms in 1 town = LOCALIZATION (gives external economies, risks local slump)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 213,
    text: "Which role does AGRICULTURE play in Nigeria's overall economic development?",
    options: [
      "It employs zero rural workers",
      "Supplies food for the growing population, raw materials for agro-industries, rural employment, and non-oil export foreign exchange",
      "Replaces the Central Bank",
      "Prevents industrialization completely"
    ],
    correctAnswer: 1,
    explanation: "Agriculture contributes food security, industrial inputs (cocoa, cotton, palm oil, rubber), labour release to industry, and non-oil export earnings.",
    speedTactic: "Agriculture roles = Food + Agro-raw materials + Jobs + Non-oil FX + Rural market!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 214,
    text: "Why was the Land Use Act (1978) introduced and what major challenge still limits smallholder farmers in obtaining formal bank loans?",
    options: [
      "Farmers earn too much cash",
      "Fragmented small plots, insecure/unregistered land titles (lack of collateral), and high interest rates make banks reluctant to lend to peasant farmers",
      "Commercial banks are banned from lending to farms",
      "Fertilizer is free everywhere"
    ],
    correctAnswer: 1,
    explanation: "Without formal Certificates of Occupancy or crop insurance, commercial banks see small farmers as high-risk borrowers; specialized institutions (Bank of Agriculture) and cooperatives help bridge credit.",
    speedTactic: "Farm credit bottleneck = lack of bankable COLLATERAL / land title + weather risk!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 215,
    text: "How does an IMPORT SUBSTITUTION INDUSTRIALIZATION (ISI) strategy differ from an EXPORT PROMOTION strategy?",
    options: [
      "Import substitution builds domestic factories behind protective tariffs/quotas to replace previously imported consumer goods; export promotion builds competitive industries to sell abroad",
      "Export promotion bans all exports",
      "Import substitution removes all tariffs",
      "Both forbid local manufacturing"
    ],
    correctAnswer: 0,
    explanation: "ISI protects infant local producers from foreign imports to save foreign exchange, whereas export-led industrialization (e.g., East Asian Tigers) achieves scale by competing in global export markets.",
    speedTactic: "ISI = Make at home what we used to IMPORT (tariffs); Export Promotion = Produce to sell ABROAD!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 216,
    text: "Which argument justifies temporary tariff protection for 'INFANT INDUSTRIES' in developing countries?",
    options: [
      "Old inefficient monopolies need eternal protection",
      "Newly established domestic industries initially lack economies of scale and learning-by-doing experience, so temporary protection helps them grow competitive internationally",
      "Consumers enjoy paying triple prices permanently",
      "Tariffs lower domestic production costs automatically"
    ],
    correctAnswer: 1,
    explanation: "Valid infant-industry protection must be temporary—until local firms achieve minimum efficient scale and stand on their own.",
    speedTactic: "Infant industry argument = temporary shield until young domestic firms reach Economies of Scale!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 217,
    text: "Which financial source represents INTERNAL financing (self-financing) for an existing company expanding its factory?",
    options: [
      "Issuing new corporate debentures",
      "Ploughed-back (retained) undistributed profits",
      "Commercial bank overdraft",
      "Trade credit from raw material suppliers"
    ],
    correctAnswer: 1,
    explanation: "Retained earnings/reserves come from inside the firm without incurring debt interest or diluting shareholder ownership.",
    speedTactic: "Internal finance = RETAINED PROFITS (no interest, no ownership dilution); External = Shares/Loans/Debentures!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 218,
    text: "Which agricultural marketing institution historically stabilized farm incomes in West Africa by buying export crops (cocoa, groundnut, cotton) at fixed seasonal producer prices?",
    options: [
      "Stock Exchange",
      "Commodity Marketing Boards",
      "Commercial Insurance Companies",
      "Customs Preventive Service"
    ],
    correctAnswer: 1,
    explanation: "Marketing boards guaranteed producer prices and graded exports, though critics noted heavy implicit taxation when world prices far exceeded domestic payout prices.",
    speedTactic: "Fixed farm export prices + grading = COMMODITY MARKETING BOARDS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 219,
    text: "In wholesale and retail distribution, why does a WHOLESALER sit between the manufacturer and small retailers?",
    options: [
      "To stop goods from reaching villages",
      "To buy in large bulk (breaking bulk into small lots), finance storage/warehousing, bear price risks, and simplify distribution for producers",
      "To double retail prices unnecessarily",
      "To manufacture raw steel"
    ],
    correctAnswer: 1,
    explanation: "Wholesalers absorb manufacturer bulk output, hold inventory near markets, grant trade credit to retailers, and reduce transaction contacts.",
    speedTactic: "Wholesaler key functions = BULK-BREAKING + Warehousing + Trade Credit to retailers + Market feedback!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 220,
    text: "Under what condition is it MOST sensible to BYPASS (eliminate) the traditional wholesaler in a distribution channel?",
    options: [
      "When thousands of tiny scattered kiosks buy 2 packs each",
      "When goods are highly perishable (fresh bread/milk), technically complex/custom-built (aeroplanes), or sold directly by giant chain supermarkets",
      "When manufacturers lack storage space",
      "When buyers need trade credit from local agents"
    ],
    correctAnswer: 1,
    explanation: "Perishables spoil if delayed, bespoke industrial machines require direct producer installation, and huge supermarket chains perform bulk-breaking themselves.",
    speedTactic: "Skip wholesaler for: Perishables + Custom machinery + Supermarkets/E-commerce!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 221,
    text: "Which legal document officially brings a Limited Liability Company into existence as a separate legal 'artificial person' able to sue and be sued?",
    options: [
      "Prospectus",
      "Certificate of Incorporation (issued by the Corporate Affairs Commission, CAC)",
      "Share warrant",
      "Partnership deed"
    ],
    correctAnswer: 1,
    explanation: "Upon registration of Memorandum and Articles with the CAC, the Certificate of Incorporation gives the company legal corporate birth (a PLC also needs a Certificate of Trading to begin).",
    speedTactic: "Legal birth certificate of a company = CERTIFICATE OF INCORPORATION (CAC)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 222,
    text: "What is 'INDIGENIZATION' (as implemented in Nigeria's 1972/1977 Enterprises Promotion Decrees)?",
    options: [
      "Inviting foreign firms to own 100% of every retail shop",
      "Transferring ownership and management participation in certain domestic businesses from foreign nationals to indigenous citizens",
      "Abolishing all private businesses",
      "Printing local coins abroad"
    ],
    correctAnswer: 1,
    explanation: "Indigenization reserves or requires majority domestic equity ownership in strategic/retail sectors to retain profits and build local managerial control (distinct from nationalization, which transfers to the state).",
    speedTactic: "Indigenization = Transfer to LOCAL CITIZENS; Nationalization = Transfer to GOVERNMENT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 223,
    text: "Why do Sole Proprietorships remain the MOST numerous form of business organization worldwide despite unlimited liability and limited capital?",
    options: [
      "They never fail",
      "Easy/cheap to form with minimal legal formalities, rapid flexible decisions, personal customer rapport, and owner keeps 100% of profit",
      "They pay zero rent",
      "They can issue shares on the stock market"
    ],
    correctAnswer: 1,
    explanation: "Low startup cost, secrecy, direct incentive (keep all profit), and personal flexibility make sole trading dominant in retail, crafts, and small services.",
    speedTactic: "Sole Trader pros = Easy setup + Quick decisions + Keep ALL profit + Secrecy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 224,
    text: "In a Partnership agreement, if NO formal Partnership Deed is drawn up, how are profits and losses legally shared among partners under common Partnership Acts?",
    options: [
      "Strictly in proportion to age",
      "Equally among all partners regardless of capital contributed",
      "All profits go to the managing partner",
      "Shared according to hours worked"
    ],
    correctAnswer: 1,
    explanation: "In the absence of an explicit Partnership Deed stating custom ratios, default partnership law divides profits and losses equally.",
    speedTactic: "No Partnership Deed -> Profits & losses shared EQUALLY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 225,
    text: "Which agricultural practice increases output per worker AND output per hectare by replacing manual hoe-and-cutlass cultivation with tractors, harvesters, and irrigation?",
    options: [
      "Shifting cultivation",
      "Agricultural mechanization and modernization",
      "Bush fallowing",
      "Nomadic herding"
    ],
    correctAnswer: 1,
    explanation: "Mechanization speeds land preparation, expands cultivated acreage per farmer, reduces post-harvest loss, and pairs with irrigation/improved seeds to lift yields.",
    speedTactic: "Tractors + Harvesters + Irrigation = Agricultural MECHANIZATION -> higher productivity!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 226,
    text: "What is the primary distinction between a PRODUCERS' CO-OPERATIVE and a CONSUMERS' CO-OPERATIVE?",
    options: [
      "Producers' cooperatives pool farmers/artisans to buy inputs cheaply, share machinery, and market output together; consumers' cooperatives run retail stores buying bulk goods for members at fair prices",
      "Consumers' cooperatives manufacture tractors",
      "Producers' cooperatives lend only to banks",
      "Both pay profits strictly to outside stockbrokers"
    ],
    correctAnswer: 0,
    explanation: "Agricultural/artisan producer co-ops strengthen bargaining power for inputs/sales; consumer co-ops bypass middlemen to sell groceries to members with annual patronage dividends.",
    speedTactic: "Producer Co-op = Farmers/makers pool output & inputs; Consumer Co-op = Members own retail shop!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 227,
    text: "Which factor limits rapid INDUSTRIALIZATION most severely across West African economies?",
    options: [
      "Excessive supply of cheap reliable electricity",
      "Erratic power/energy supply, inadequate transport infrastructure, scarce long-term capital, and shortage of technical/managerial manpower",
      "Too large a domestic market",
      "Oversupply of industrial engineers"
    ],
    correctAnswer: 1,
    explanation: "Self-generating diesel/gas power raises unit manufacturing costs dramatically, undermining price competitiveness alongside high borrowing rates and poor rail/port logistics.",
    speedTactic: "West African industry bottlenecks = Power shortage + Poor transport + Expensive credit + Technical skill gap!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 228,
    text: "Which problem arises from Nigeria's historic heavy reliance on 'MONOCULTURE' (depending overwhelmingly on ONE primary export—crude oil—for foreign exchange and government revenue)?",
    options: [
      "Guaranteed steady budgets every year",
      "Severe vulnerability to external global oil-price shocks, exchange-rate instability, and neglect of agriculture/manufacturing ('Dutch Disease')",
      "Zero inflation permanently",
      "Rapid growth of textile exports"
    ],
    correctAnswer: 1,
    explanation: "When global oil prices crash, export earnings and government budgets collapse simultaneously; diversifying into agro-processing and manufacturing builds resilience.",
    speedTactic: "Monoculture (1 export like crude oil) -> extreme exposure to global price crashes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 229,
    text: "What is a 'DEREGULATED' industry (such as Nigeria's downstream telecoms sector after 2001 vs old NITEL monopoly)?",
    options: [
      "A sector taken over 100% by the army",
      "Removal of state legal monopolies and rigid price/entry controls so private competitors can enter, invest, and compete freely",
      "Raising tariffs to 200%",
      "Fixing every price by decree"
    ],
    correctAnswer: 1,
    explanation: "Deregulation removes statutory entry barriers and price controls, spurring competition, innovation, and rapid expansion (as seen in GSM telecoms).",
    speedTactic: "Deregulation = removing state entry/price barriers -> open private competition!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 230,
    text: "What is 'SMALL AND MEDIUM ENTERPRISE (SME)' financing designed to address?",
    options: [
      "Only multinational oil rigs",
      "Providing accessible microcredit, collateral-light loans, and advisory support to small factories, tech startups, and traders driving local job creation",
      "Funding foreign space rockets",
      "Paying government pensions"
    ],
    correctAnswer: 1,
    explanation: "SMEs generate the majority of non-farm employment yet struggle with strict commercial-bank collateral demands; development banks (BOI, DBN) and microfinance banks bridge this gap.",
    speedTactic: "SMEs = top job creators -> need affordable credit & power infrastructure!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 231,
    text: "Which type of business growth occurs when a firm expands output solely by reinvesting its own profits and opening new branches WITHOUT merging with another company?",
    options: [
      "External growth (takeover)",
      "Internal / Organic growth",
      "Conglomerate merger",
      "Nationalization"
    ],
    correctAnswer: 1,
    explanation: "Internal (organic) growth builds new capacity from inside; external (inorganic) growth expands via mergers, acquisitions, or takeovers.",
    speedTactic: "Expand on your own = Internal/Organic growth; Buy/Merge with another firm = External growth!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 232,
    text: "Why does a 'FOOTLOOSE INDUSTRY' (such as software development, ICT services, or light watch assembly) have freedom to locate almost anywhere?",
    options: [
      "It requires huge coal deposits next door",
      "Transport costs of inputs and outputs are negligible relative to product value, so it isn't tied to raw materials or heavy ports—seeking skilled talent and reliable internet/utilities instead",
      "It uses waterwheels exclusively",
      "It can only operate in deserts"
    ],
    correctAnswer: 1,
    explanation: "Unlike weight-losing cement plants, high-value-to-weight light electronics and software firms locate where skilled engineers and good amenities cluster.",
    speedTactic: "Footloose industry (Software/Light tech) = low transport cost -> not tied to raw materials or market!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 233,
    text: "In agricultural economics, what is 'COBBING / POST-HARVEST LOSS' and why is it critical in West Africa?",
    options: [
      "Loss of tax revenue",
      "Spoilage of 20–40% of perishable tomatoes, yams, and grains between harvest and consumption due to poor rural roads, lack of silos, and inadequate cold-chain storage",
      "Overplanting maize",
      "Loss of tractors to rust"
    ],
    correctAnswer: 1,
    explanation: "Improving rural feeder roads, silos, solar cold rooms, and food-processing plants drastically boosts effective food supply and farmers' incomes without planting a single extra hectare.",
    speedTactic: "Poor storage/roads -> massive Post-Harvest Loss -> fixed by Silos + Cold chain + Agro-processing!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 234,
    text: "Which factor distinguishes a 'JOINT VENTURE' between a Nigerian firm and a foreign engineering partner from a 100% subsidiary?",
    options: [
      "Two or more independent firms pool capital, technology, and risks into a shared project or new entity while remaining separate companies",
      "One firm buys and dissolves the other completely",
      "Only government ministries can form joint ventures",
      "Joint ventures are illegal in oil exploration"
    ],
    correctAnswer: 0,
    explanation: "Joint ventures (common in Nigeria's upstream oil sector with NNPC and IOCs) share capital outlays, technical expertise, and profits/risks.",
    speedTactic: "Joint Venture = Separate partners team up to share cost, tech & risk on a specific project!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 235,
    text: "Which class of shares gives the holder the right to receive unpaid arrears of dividends from poor loss-making years BEFORE ordinary shareholders get paid in future profitable years?",
    options: [
      "Deferred shares",
      "Cumulative preference shares",
      "Treasury bills",
      "Redeemable debentures"
    ],
    correctAnswer: 1,
    explanation: "If a firm skips dividends in a bad year, unpaid dividends accumulate on cumulative preference shares and must be cleared before ordinary dividends resume.",
    speedTactic: "Missed dividends roll forward & get paid later = CUMULATIVE preference shares!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 236,
    text: "Why is 'COMMERCIAL AGRICULTURE' (large-scale mechanized farming) far more productive per worker than traditional PEASANT SUBSISTENCE FARMING?",
    options: [
      "Peasant farms use too much fertilizer",
      "Commercial farms enjoy economies of scale, mechanized ploughing/harvesting, irrigation, scientific crop protection, and better market storage access",
      "Subsistence farmers export 100% of output",
      "Commercial farms never use land"
    ],
    correctAnswer: 1,
    explanation: "Subsistence plots rely on rain-fed family labour and simple cutlasses mainly to feed the household, whereas commercial estates optimize capital, inputs, and market scale.",
    speedTactic: "Subsistence = Feed family, hoe/cutlass, fragmented; Commercial = Profit market, mechanized, large scale!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 237,
    text: "What does 'DIVIDEND' mean for a shareholder vs 'RETAINED EARNINGS'?",
    options: [
      "Dividend is the portion of after-tax net profit distributed to shareholders; retained earnings are profits kept inside the business for expansion",
      "Dividend is paid only to bondholders",
      "Retained earnings are paid to tax collectors",
      "Dividend is a fixed bank loan"
    ],
    correctAnswer: 0,
    explanation: "Net profit after corporate tax is split between dividends paid out to owners and retained reserves ploughed back into growth.",
    speedTactic: "Profit after tax = DIVIDENDS (paid out to shareholders) + RETAINED EARNINGS (kept for growth)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 238,
    text: "Which disadvantage affects large PUBLIC CORPORATIONS in many developing economies?",
    options: [
      "Lack of monopoly power",
      "Political interference in appointments, weak profit accountability ('soft budget constraint'), overstaffing, and sluggish bureaucratic service",
      "Too few employees",
      "Excessive dividend payments to stock speculators"
    ],
    correctAnswer: 1,
    explanation: "Expecting automatic government bailouts weakens cost discipline, often motivating privatization or commercialization reforms.",
    speedTactic: "State enterprise pitfalls = Political interference + Subsidized losses + Overstaffing!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 239,
    text: "What is 'EXPORT PROCESSING ZONE (EPZ) / FREE TRADE ZONE' policy (e.g., Lekki or Calabar Free Zone) meant to attract?",
    options: [
      "Double import duties on factories",
      "Tax holidays, duty-free imported machinery/inputs, and streamlined customs infrastructure to attract foreign and domestic export-oriented manufacturers",
      "Only street hawkers",
      "Zero electricity supply"
    ],
    correctAnswer: 1,
    explanation: "EPZs cluster industrial power, port access, and tax/customs incentives to boost manufacturing exports, technology transfer, and jobs.",
    speedTactic: "Free Trade / Export Zone = Tax breaks + Duty-free inputs + Good power/port -> attract manufacturers!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 240,
    text: "Which form of business integration occurs when a major petroleum refining company buys BOTH upstream oilfields AND downstream petrol filling stations?",
    options: [
      "Horizontal merger",
      "Complete vertical integration (both backward and forward)",
      "Conglomerate diversification",
      "Cooperative union"
    ],
    correctAnswer: 1,
    explanation: "Buying raw oilfields is backward vertical integration; buying retail petrol stations is forward vertical integration—controlling the entire value chain.",
    speedTactic: "Oilfield <- Refinery -> Petrol Station = BACKWARD + FORWARD VERTICAL integration!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
