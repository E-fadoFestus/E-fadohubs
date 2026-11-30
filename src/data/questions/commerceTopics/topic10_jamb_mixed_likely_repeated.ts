import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'JAMB Mixed / Likely Repeated Commerce Questions';
const TAG = LIKELY_REPEATED_TAG;

export const commerceTopic10: Question[] = [
  {
    id: 361,
    text: "A trader begins the month with opening stock of ₦180,000, makes net purchases of ₦420,000, and ends with closing stock of ₦150,000. If sales revenue totals ₦600,000, what is the Gross Profit?",
    options: [
      "₦120,000",
      "₦180,000",
      "₦150,000",
      "₦450,000"
    ],
    correctAnswer: 2,
    explanation: "Cost of Goods Sold (COGS) = Opening Stock (₦180,000) + Purchases (₦420,000) - Closing Stock (₦150,000) = ₦450,000. Gross Profit = Sales (₦600,000) - COGS (₦450,000) = ₦150,000.",
    speedTactic: "COGS = Open + Purch - Close = 450k; Gross Profit = 600k - 450k = 150k!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 362,
    text: "Using the figures above (COGS = ₦450,000; Opening Stock = ₦180,000; Closing Stock = ₦150,000), calculate the trader's Rate of Stock Turnover:",
    options: [
      "2.50 times",
      "4.00 times",
      "3.00 times",
      "2.73 times (approx. 2.7 times)"
    ],
    correctAnswer: 3,
    explanation: "Average Stock = (₦180,000 + ₦150,000) / 2 = ₦165,000. Rate of Stock Turnover = COGS / Average Stock = ₦450,000 / ₦165,000 = 2.73 times.",
    speedTactic: "Turnover = COGS / Average Stock = 450k / 165k = 2.73 times!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 363,
    text: "A merchant buys goods costing ₦80,000 and marks them up by 25% on cost. What is the selling price, and what percentage margin does the profit represent on the selling price?",
    options: [
      "Selling price ₦100,000; Margin 20%",
      "Selling price ₦100,000; Margin 25%",
      "Selling price ₦96,000; Margin 20%",
      "Selling price ₦105,000; Margin 25%"
    ],
    correctAnswer: 0,
    explanation: "Profit = 25% of ₦80,000 = ₦20,000, so Selling Price = ₦100,000. Margin (on selling price) = ₦20,000 / ₦100,000 × 100% = 20%.",
    speedTactic: "Shortcut: 1/4 Mark-up on Cost = 1/(4+1) = 1/5 (20%) Margin on Sales!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 364,
    text: "In a firm's Statement of Financial Position, Current Assets total ₦540,000 while Current Liabilities stand at ₦220,000. What is the firm's Working Capital?",
    options: [
      "₦760,000",
      "₦320,000",
      "₦220,000",
      "₦180,000"
    ],
    correctAnswer: 1,
    explanation: "Working Capital (Net Current Assets) = Current Assets - Current Liabilities = ₦540,000 - ₦220,000 = ₦320,000.",
    speedTactic: "Working Capital = Current Assets − Current Liabilities = 540k − 220k = 320k!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 365,
    text: "Which exact combination of commercial services makes up the classic 'Aids to Trade'?",
    options: [
      "Farming, Fishing, Quarrying, and Logging",
      "Taxation, Legislation, Policing, and Diplomacy",
      "Carpentry, Tailoring, Plumbing, and Welding",
      "Banking, Insurance, Transport, Warehousing, Advertising, Communication, and Tourism"
    ],
    correctAnswer: 3,
    explanation: "Trade (buying and selling) relies on auxiliary services—Banking (finance), Insurance (risk cover), Transport (place utility), Warehousing (time utility), Communication (information), Advertising (awareness), and Tourism.",
    speedTactic: "Aids to Trade = B-I-T-W-A-C-T (Banking, Insurance, Transport, Warehousing, Advertising, Communication, Tourism)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 366,
    text: "Which pair correctly links a commercial activity with the exact economic utility it creates?",
    options: [
      "Production/Manufacturing -> Form utility; Transport -> Place utility; Warehousing -> Time utility",
      "Warehousing -> Place utility; Transport -> Form utility",
      "Banking -> Time utility; Advertising -> Place utility",
      "Mining -> Possession utility; Retailing -> Form utility"
    ],
    correctAnswer: 0,
    explanation: "Manufacturing transforms raw materials (Form utility); Transport moves goods where needed (Place utility); Warehousing stores until needed (Time utility); Trade transfers ownership (Possession utility).",
    speedTactic: "Factory = Form; Truck = Place; Warehouse = Time; Sale = Possession!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 367,
    text: "Which insurance principle empowers an insurer, AFTER indemnifying a policyholder for accidental truck damage caused by a negligent third party, to sue that third party to recover compensation?",
    options: [
      "Proximate Cause",
      "Subrogation",
      "Contribution",
      "Utmost Good Faith"
    ],
    correctAnswer: 1,
    explanation: "Subrogation prevents the insured from collecting twice (from the insurer AND the wrongdoer) by transferring the insured's legal recovery rights to the insurer upon payout.",
    speedTactic: "Insurer steps into your shoes to sue third party = Subrogation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 368,
    text: "Two insurers cover the same warehouse worth ₦20m—Insurer X for ₦15m and Insurer Y for ₦15m. A fire causes ₦12m actual damage. Under the principle of Contribution, how much should Insurer X pay?",
    options: [
      "₦12,000,000",
      "₦15,000,000",
      "₦6,000,000",
      "₦24,000,000"
    ],
    correctAnswer: 2,
    explanation: "Under Contribution, multiple insurers share the actual loss proportionally (15:15 = 1:1) so the insured collects at most ₦12m total—₦6m each.",
    speedTactic: "Double insurance shares actual loss by cover ratio: 1:1 on 12m = 6m each!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 369,
    text: "A warehouse valued at ₦40,000,000 is insured for only ₦30,000,000 under a fire policy containing an 'Average Clause'. If fire destroys stock worth ₦8,000,000, what compensation will the insurer pay?",
    options: [
      "₦6,000,000",
      "₦8,000,000",
      "₦30,000,000",
      "₦4,000,000"
    ],
    correctAnswer: 0,
    explanation: "Average Clause formula: (Sum Insured / True Value) × Actual Loss = (₦30m / ₦40m) × ₦8m = 0.75 × ₦8m = ₦6,000,000.",
    speedTactic: "Average Clause = (Insured ÷ Value) × Loss = (30/40) × 8m = 6m!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 370,
    text: "When a trader notices that the Total Debit side of an invoice sent earlier was overstated due to a pricing error, which commercial document must be sent to reduce the customer's balance?",
    options: [
      "Debit Note",
      "Credit Note",
      "Pro-Forma Invoice",
      "Bill of Lading"
    ],
    correctAnswer: 1,
    explanation: "A Credit Note notifies the buyer that their account is credited (reduced) because of overcharging or returned goods/packaging.",
    speedTactic: "Overcharge or Goods Returned -> Seller issues Credit Note!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 371,
    text: "An importer receives a quotation stating 'CIF Lagos Port $25,000'. Which costs are ALREADY included in that $25,000 price?",
    options: [
      "Cost of goods only, excluding sea freight and insurance",
      "Nigerian customs clearing duty and Lagos road haulage to Kano",
      "Cost of goods, marine Insurance, and Freight up to Lagos port",
      "Warehouse storage fees inside the importer's private compound"
    ],
    correctAnswer: 2,
    explanation: "CIF stands for Cost, Insurance, and Freight to the named destination port. Import duty and inland haulage remain the buyer's responsibility.",
    speedTactic: "CIF = Cost + marine Insurance + sea Freight to destination port!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 372,
    text: "By contrast, when goods are quoted 'FOB Tin Can Island', at what exact point do transport cost and risk transfer from seller to foreign buyer?",
    options: [
      "At the buyer's final retail shelf",
      "After six months of retail sales",
      "Inside the seller's factory before loading any truck",
      "Once the goods safely cross the ship's rail / are loaded on board the vessel at Tin Can Island port"
    ],
    correctAnswer: 3,
    explanation: "Under FOB (Free On Board), the seller pays all charges up to loading the cargo onto the nominated vessel; sea freight and marine insurance belong to the buyer.",
    speedTactic: "FOB = Seller pays up to ship loading; Buyer pays sea freight + insurance!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 373,
    text: "If a country records Visible Exports of ₦920bn, Visible Imports of ₦780bn, Invisible Exports of ₦150bn, and Invisible Imports of ₦240bn, what is its Balance of Trade?",
    options: [
      "+₦50bn surplus",
      "+₦140bn favourable surplus",
      "-₦90bn deficit",
      "+₦290bn surplus"
    ],
    correctAnswer: 1,
    explanation: "Balance of Trade compares ONLY visible merchandise goods: ₦920bn − ₦780bn = +₦140bn favourable surplus (Overall Current Account would include invisibles too = +₦50bn).",
    speedTactic: "Balance of TRADE = Visible goods ONLY (920 − 780 = +140bn)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 374,
    text: "Why does a 'Bill of Lading' enjoy superior commercial status compared to an ordinary domestic Waybill?",
    options: [
      "It is strictly verbal and never signed",
      "It exempts cargo from all port inspection",
      "It serves simultaneously as a freight receipt, carriage contract, and negotiable Document of Title transferring ownership via endorsement",
      "It guarantees free customs clearance"
    ],
    correctAnswer: 2,
    explanation: "Endorsing a clean Bill of Lading transfers legal title to seaborne goods, allowing importers to pledge it to banks under Letters of Credit.",
    speedTactic: "Bill of Lading = Receipt + Contract + Negotiable Document of Title!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 375,
    text: "Which key feature clearly differentiates a Private Limited Company (Ltd) from a Public Limited Company (Plc) in Nigeria?",
    options: [
      "Private companies have unlimited liability",
      "Public limited companies are owned exclusively by local governments",
      "Private companies cannot sue or be sued in their own name",
      "Private companies cannot invite the general public to buy shares or freely transfer shares, whereas Plcs can raise public capital and list on NGX"
    ],
    correctAnswer: 3,
    explanation: "Both Ltd and Plc enjoy separate legal personality and limited liability, but a Private Limited Company restricts share transferability and prohibits public share offers.",
    speedTactic: "Ltd = Private (no public share invite, transfer restricted); Plc = Public (can list on NGX)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 376,
    text: "Which corporate constitution document sets out the external scope of a registered company—including its Name, Registered Office, Objects Clause, and Authorized Capital?",
    options: [
      "Memorandum of Association",
      "Articles of Association",
      "Certificate of Trading",
      "Prospectus"
    ],
    correctAnswer: 0,
    explanation: "The Memorandum of Association governs a company's external relationship with the outside world, while the Articles govern internal rules (directors, voting, dividends).",
    speedTactic: "Memorandum = External charter (Name/Objects/Capital); Articles = Internal rulebook!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 377,
    text: "A Public Limited Company already holding its Certificate of Incorporation still needs which additional CAC authorization before commencing full business operations and exercising borrowing powers?",
    options: [
      "Consular Invoice",
      "Letter of Hypothecation",
      "Trading Certificate (Certificate of Trading)",
      "Deed of Partnership"
    ],
    correctAnswer: 2,
    explanation: "A Private Ltd starts operating immediately upon Incorporation, whereas a Public Plc must raise minimum subscription and obtain a Certificate of Trading before operating.",
    speedTactic: "Ltd starts with Incorporation; Plc waits for Certificate of Trading!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 378,
    text: "How are financial surpluses shared among members of a Consumer Cooperative Society?",
    options: [
      "Transferred completely to commercial banks",
      "Exclusively to whichever member holds the loudest vote",
      "Equal division based only on age",
      "In direct proportion to each member's volume of purchases (patronage) from the society"
    ],
    correctAnswer: 3,
    explanation: "Cooperative members earn limited interest on share capital, while trading surplus is distributed as a 'patronage dividend' based on how much each member bought from the co-op.",
    speedTactic: "Cooperative voting = 1 member 1 vote; Surplus = Paid by Patronage (purchases)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 379,
    text: "On the Nigerian Exchange (NGX), an investor who buys shares anticipating a quick market PRICE RISE to resell for capital gain is known as a:",
    options: [
      "Bull",
      "Bear",
      "Stag",
      "Jobber"
    ],
    correctAnswer: 0,
    explanation: "Bulls buy expecting rising prices; Bears sell expecting falling prices; Stags apply for new IPO issues hoping to flip them quickly at an opening premium.",
    speedTactic: "Bull = Horns toss UP (expects rise); Bear = Paws swipe DOWN (expects fall); Stag = New IPO flipper!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 380,
    text: "Which Central Bank of Nigeria (CBN) policy tool INCREASES commercial banks' lending capacity during a recession?",
    options: [
      "Raising the Cash Reserve Ratio (CRR) sharply",
      "Lowering the Monetary Policy Rate (MPR) and buying back treasury securities via Open Market Operations",
      "Issuing a mandatory credit freeze across all states",
      "Increasing commercial banks' statutory reserve deposits"
    ],
    correctAnswer: 1,
    explanation: "Lowering MPR makes borrowing cheaper, and CBN buying securities injects fresh cash reserves into commercial banks, expanding credit supply.",
    speedTactic: "Expansionary CBN move: Cut MPR + Buy Treasury Bills via OMO = More money to lend!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 381,
    text: "Which feature of a cheque stops a thief from cashing it instantly over a bank teller counter and forces settlement strictly through a bank account?",
    options: [
      "Leaving the payee name completely blank",
      "Post-dating it by two days only",
      "Writing 'Bearer' on the face",
      "Crossing the cheque with two parallel lines ('& Co.' or 'Account Payee Only')"
    ],
    correctAnswer: 3,
    explanation: "A crossed cheque cannot be paid in cash over the counter; the funds must be cleared through the payee's bank account, leaving a traceable audit trail.",
    speedTactic: "Two parallel lines across face = Crossed Cheque -> Bank account deposit ONLY (no counter cash)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 382,
    text: "Under Nigerian contract law, an advertisement displaying sneakers in a supermarket window with a ₦45,000 price tag constitutes:",
    options: [
      "An Invitation to Treat prompting the customer to make an offer at the checkout",
      "A binding contract enforceable before the shopper enters",
      "An irrevocable deed of gift",
      "Fraudulent misrepresentation"
    ],
    correctAnswer: 0,
    explanation: "Price tags, catalogues, and shop displays are Invitations to Treat. The customer makes the offer at the till, and the cashier's acceptance creates the contract.",
    speedTactic: "Price tag / shop display = Invitation to Treat (NOT a binding offer)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 383,
    text: "Which element is strictly REQUIRED for a simple business agreement to become legally enforceable in court?",
    options: [
      "Only a friendly handshake without consideration",
      "Offer, Acceptance, Consideration, Intention to create legal relations, Capacity, and Legality",
      "Newspaper publication in three languages",
      "Approval by a customs officer"
    ],
    correctAnswer: 1,
    explanation: "Every valid simple contract requires offer + unqualified acceptance, mutual consideration, legal capacity, genuine consent, legal purpose, and intention to be legally bound.",
    speedTactic: "Valid Contract Checklist: Offer + Acceptance + Consideration + Capacity + Legal Intent!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 384,
    text: "Which commercial agent takes physical possession of a foreign manufacturer's goods, sells them in their own name, and earns extra 'del credere' commission for guaranteeing buyer payment?",
    options: [
      "Broker",
      "Auctioneer",
      "Del Credere Factor / Commission Agent",
      "Forwarding Clerk"
    ],
    correctAnswer: 2,
    explanation: "A Factor holds possession and sells in his own name (unlike a Broker). Adding a Del Credere guarantee earns extra commission for assuming bad-debt risk.",
    speedTactic: "Holds goods = Factor; Guarantees buyer pays = Del Credere Agent!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 385,
    text: "When goods sold on 'Hire Purchase' suffer default after the hirer has paid 4 out of 12 installments, who holds legal ownership at that moment?",
    options: [
      "The seller / finance company retains legal ownership until the final installment and option fee are paid",
      "The hirer gained ownership on day one",
      "The courier driver automatically owns the asset",
      "Ownership passes to the local government council"
    ],
    correctAnswer: 0,
    explanation: "In Hire Purchase, possession passes immediately, while title remains with the vendor until full final payment. (By contrast, in Credit Sale, ownership passes immediately.)",
    speedTactic: "Hire Purchase = Ownership transfers ONLY after FINAL payment; Credit Sale = Ownership transfers NOW!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 386,
    text: "A trader buys goods with a catalogue list price of ₦500,000 subject to 20% Trade Discount and an additional 5% Cash Discount for settlement within 7 days. How much cash does the buyer pay within 7 days?",
    options: [
      "₦375,000",
      "₦380,000",
      "₦400,000",
      "₦475,000"
    ],
    correctAnswer: 1,
    explanation: "First deduct 20% Trade Discount: ₦500,000 − ₦100,000 = ₦400,000 (Invoice Price). Then deduct 5% Cash Discount on ₦400,000 = ₦20,000 -> Net Cash Paid = ₦380,000.",
    speedTactic: "Apply discounts sequentially! 500k − 20% = 400k; 400k − 5% (20k) = 380k (NOT 25% flat)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 387,
    text: "Which distribution channel is MOST practical for perishable bakery loaves sold to thousands of morning commuters across Lagos?",
    options: [
      "Producer -> Commodity Exchange -> Broker -> Consumer",
      "Producer -> Foreign Importer -> Bonded Warehouse -> Consumer",
      "Producer -> Wholesaler -> Retailer -> Consumer (or Producer -> Retailer -> Consumer)",
      "Producer -> Customs Wharf -> Clearing Agent -> Consumer"
    ],
    correctAnswer: 2,
    explanation: "Short, rapid distribution channels minimize spoilage for perishable consumer staples, whereas durable items can pass through multi-tier wholesalers.",
    speedTactic: "Perishable goods need SHORT fast channels (Producer -> Retailer/Direct -> Consumer)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 388,
    text: "Which specific role distinguishes a 'Wholesale Merchant' from a 'Retailer'?",
    options: [
      "Wholesalers sell one sachet at a time directly to households",
      "Retailers exclusively supply export ships",
      "Wholesalers never extend trade credit",
      "Wholesalers buy in bulk from manufacturers, break bulk, warehouse stock, and resell in smaller lots mainly to retailers and industrial users"
    ],
    correctAnswer: 3,
    explanation: "Wholesalers bridge factories and retail stores by bulk-breaking, storage, price stabilization, and market financing, whereas retailers serve final consumers.",
    speedTactic: "Wholesaler = Bulk-breaker between Factory & Retailer; Retailer = Last link to Consumer!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 389,
    text: "What happens inside a 'Bonded Warehouse' at Apapa or Onne port?",
    options: [
      "Smuggled contraband is sold auction-free to tourists",
      "Dutiable imported goods are stored safely under Customs supervision until the owner pays import duties or re-exports them",
      "Perishable local vegetables are grown hydroponically",
      "Commercial banks mint new polymer banknotes"
    ],
    correctAnswer: 1,
    explanation: "Bonded warehouses allow importers to defer customs duty payment until goods are cleared in batches, or to blend/repack and re-export duty-free.",
    speedTactic: "Bonded Warehouse = Dutiable imports stored under Customs lock until duty is paid!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 390,
    text: "When a brewery acquires a glass bottle manufacturing factory to secure steady bottle supplies, what form of business integration has occurred?",
    options: [
      "Horizontal integration",
      "Forward vertical integration",
      "Backward vertical integration",
      "Conglomerate diversification"
    ],
    correctAnswer: 2,
    explanation: "Moving upstream to own raw-material or packaging suppliers is Backward Vertical Integration; buying retail distributors is Forward Vertical Integration.",
    speedTactic: "Buying your supplier = Backward Vertical; Buying your distributor = Forward Vertical!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 391,
    text: "Which marketing strategy introduces a brand-new smartphone at a relatively HIGH initial price to capture affluent early adopters before lowering prices later?",
    options: [
      "Penetration pricing",
      "Predatory dumping",
      "Loss-leader pricing",
      "Price skimming"
    ],
    correctAnswer: 3,
    explanation: "Price skimming recovers heavy R&D costs quickly from price-insensitive early adopters before tapping mass-market buyers at lower prices.",
    speedTactic: "Launch HIGH then drop later = Skimming; Launch LOW to grab market = Penetration!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 392,
    text: "Under the classic 'Marketing Mix (4Ps)', warranties, brand packaging, and after-sales repair guarantees belong under which element?",
    options: [
      "Product",
      "Place",
      "Price",
      "Promotion"
    ],
    correctAnswer: 0,
    explanation: "Product covers everything offered to satisfy customer needs—core features, design, quality, branding, packaging, and warranty support.",
    speedTactic: "Branding + Packaging + Quality + Warranty = PRODUCT (4Ps)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 393,
    text: "Which Nigerian agency inspects packaged foods, bottled water, cosmetics, and pharmaceuticals to protect consumers from unsafe or counterfeit products?",
    options: [
      "Nigerian Maritime Administration and Safety Agency (NIMASA)",
      "Corporate Affairs Commission (CAC)",
      "National Agency for Food and Drug Administration and Control (NAFDAC)",
      "Federal Inland Revenue Service (FIRS)"
    ],
    correctAnswer: 2,
    explanation: "NAFDAC regulates manufacture, importation, distribution, and safety registration of food, drugs, cosmetics, and medical devices in Nigeria.",
    speedTactic: "Food & Drug safety = NAFDAC; Industrial product standards = SON; Consumer market fairness = FCCPC!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 394,
    text: "Which Nigerian statutory agency focuses specifically on enforcing competition rules, stopping deceptive pricing, and resolving general consumer complaints across markets?",
    options: [
      "Debt Management Office (DMO)",
      "Nigerian Export Promotion Council (NEPC)",
      "National Insurance Commission (NAICOM)",
      "Federal Competition and Consumer Protection Commission (FCCPC)"
    ],
    correctAnswer: 3,
    explanation: "Established under the FCCPA, the FCCPC protects consumers against unfair trade practices, anti-competitive monopolies, and misleading advertising.",
    speedTactic: "FCCPC = Consumer rights & anti-monopoly watchdog in Nigeria!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 395,
    text: "Which mode of transport is uniquely advantageous for moving crude oil and refined petrol continuously across Nigeria with minimal traffic delay or evaporation loss?",
    options: [
      "Pipeline transport",
      "Air freight",
      "Inland canal barge",
      "Articulated flat-bed lorry"
    ],
    correctAnswer: 0,
    explanation: "Pipelines offer uninterrupted 24/7 flow for liquid and gaseous fuels with low operating labor costs once laid, though fixed construction cost is high and theft/vandalism is a risk.",
    speedTactic: "Continuous liquid/gas flow with zero road traffic = Pipeline!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 396,
    text: "What commercial term describes a ship hiring arrangement where a business charters a vessel exclusively for ONE specific cargo trip (say, Lagos to Rotterdam)?",
    options: [
      "Time Charter",
      "Voyage Charter",
      "Demise (Bareboat) Charter",
      "Container Consolidation"
    ],
    correctAnswer: 1,
    explanation: "A Voyage Charter hires a vessel for a named single journey; a Time Charter hires it for a fixed duration; a Demise Charter hands control of the ship itself to the charterer.",
    speedTactic: "Single trip = Voyage Charter; Fixed period = Time Charter!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 397,
    text: "Which document is dispatched by a seller BEFORE goods arrive by train or lorry to inform the buyer of shipment details and expected arrival time so receiving space can be prepared?",
    options: [
      "Credit Note",
      "Share Certificate",
      "Memorandum of Association",
      "Advice Note"
    ],
    correctAnswer: 3,
    explanation: "An Advice Note alerts the buyer ahead of delivery about quantity dispatched, carrier details, and arrival schedule; a Delivery Note travels alongside the goods for signing upon arrival.",
    speedTactic: "Sent AHEAD to warn buyer goods are on the way = Advice Note!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 398,
    text: "Why does an exporter prefer receiving payment via an 'Irrevocable Confirmed Letter of Credit'?",
    options: [
      "Both the importer's foreign bank AND a trusted local confirming bank guarantee payment once compliant shipping documents are presented",
      "It permits the foreign importer to cancel payment after shipment sails",
      "It eliminates the need for a Bill of Lading",
      "It exempts imports from marine insurance"
    ],
    correctAnswer: 0,
    explanation: "An Irrevocable Confirmed Letter of Credit gives the exporter maximum payment safety against both importer default and foreign country/bank risk.",
    speedTactic: "Safest export payment = Irrevocable Confirmed Letter of Credit (double bank guarantee)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 399,
    text: "In business management, what happens when a manager gives a supervisor strict responsibility to deliver monthly sales targets WITHOUT granting authority to approve discounts or team schedules?",
    options: [
      "Balanced scalar efficiency",
      "Violation of the Parity of Authority and Responsibility principle",
      "Full delegation success",
      "Democratic empowerment"
    ],
    correctAnswer: 1,
    explanation: "Fayol's principle of Authority and Responsibility requires authority commensurate with responsibility; assigning targets without matching authority leads to frustration and failure.",
    speedTactic: "Responsibility WITHOUT matching Authority = Unworkable imbalance!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 400,
    text: "A 2026 Lagos fashion brand sells directly to shoppers via Instagram checkout (B2C), pays couriers via instant bank transfers, insures bulk fabric imports, and stores seasonal stock in a warehouse. Which statement best captures this business?",
    options: [
      "It operates purely within extractive primary production",
      "It requires no working capital or business registration",
      "It integrates modern E-Commerce with traditional Aids to Trade (banking, insurance, transport, warehousing, and communication) to create place, time, and possession utility",
      "It functions exclusively as a public corporation"
    ],
    correctAnswer: 2,
    explanation: "Digital commerce upgrades speed and reach, yet still depends completely on the core commercial pillars—banking, insurance, transport, warehousing, and marketing communication.",
    speedTactic: "Modern E-Commerce still runs on core Aids to Trade: Bank + Insure + Transport + Store + Communicate!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
