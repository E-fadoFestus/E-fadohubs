import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Public Sector Accounting, Cost Accounting, Budgeting';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic09: Question[] = [
  {
    id: 321,
    text: "What distinguishes 'Public Sector (Government) Accounting' from commercial private-sector financial accounting?",
    options: [
      "Public sector accounting tracks custody, statutory budget authorization, and value-for-money stewardship of public revenues (taxes/oil/grants) rather than profit maximization",
      "Public sector accounting maximizes private dividends for civil servants",
      "Public sector accounting never prepares financial reports",
      "Commercial firms use IPSAS exclusively while ministries use cash jars"
    ],
    correctAnswer: 0,
    explanation: "Governments exist to deliver public services under legislative budget authority (Appropriation Acts), focusing on accountability, fund stewardship, and IPSAS compliance.",
    speedTactic: "Private Sector = Profit & Wealth; Public Sector = Budget Compliance, Stewardship & Service Delivery!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 322,
    text: "In Nigerian Federal Government Public Sector Accounting, what is the 'Consolidated Revenue Fund (CRF)' established under Section 80 of the 1999 Constitution?",
    options: [
      "A petty cash box for local markets",
      "The primary national treasury pool into which all federal revenues (not specially earmarked by law) are paid, and from which statutory & recurrent expenditures are authorized",
      "A private equity fund for ministers",
      "A commercial bank overdraft account"
    ],
    correctAnswer: 1,
    explanation: "All federal receipts (except dedicated special funds) flow into the CRF; withdrawals require a Presidential Warrant backed by an approved Appropriation Act.",
    speedTactic: "CRF = Main Federal Revenue Pool feeding Recurrent & Consolidated Fund Charges!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 323,
    text: "What is the 'Federation Account' in Nigeria's fiscal structure?",
    options: [
      "A Lagos municipal tax office",
      "A commercial bank clearing house",
      "The joint constitutional distributable pool into which federally collected shared revenues (crude oil, VAT-adjacent/CIT/customs shares as specified) are paid for vertical allocation among Federal, State, and Local Governments",
      "A pension savings cooperative"
    ],
    correctAnswer: 2,
    explanation: "Section 162 of the Nigerian Constitution creates the Federation Account shared by the three tiers of government (Federal, States, LGs) via FAAC formula.",
    speedTactic: "Federation Account = Shared National Pool split monthly by FAAC across Fed, States & LGs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 324,
    text: "Which Nigerian treasury reform consolidates ALL federal Ministries, Departments, and Agencies (MDAs) revenues into one unified central banking framework at the CBN to block idle cash leakages?",
    options: [
      "Cash-on-Delivery Protocol",
      "Double-Entry Suspension",
      "Barter Clearing Scheme",
      "Treasury Single Account (TSA)"
    ],
    correctAnswer: 3,
    explanation: "Nigeria's Treasury Single Account (TSA) links MDA revenue collections directly to the CBN, eliminating fragmented commercial bank accounts and enhancing cash visibility.",
    speedTactic: "Unified CBN government revenue pool = TSA (Treasury Single Account)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 325,
    text: "Which payroll automation platform was deployed by the Nigerian Federal Government to eliminate 'ghost workers' and centralize civil servant salary disbursements?",
    options: [
      "GIFMIS",
      "IPPIS (Integrated Payroll and Personnel Information System)",
      "SONCAP",
      "NAFDAC-Pay"
    ],
    correctAnswer: 1,
    explanation: "IPPIS captures civil servants' biometrics and paygrades centrally to curb ghost-worker fraud, while GIFMIS manages broader budget execution and accounting.",
    speedTactic: "Biometric Federal Payroll (anti-ghost-workers) = IPPIS; Budget & Financial Management = GIFMIS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 326,
    text: "What does 'IPSAS' stand for in contemporary Nigerian government financial reporting?",
    options: [
      "International Private Stock Auditing Standard",
      "Internal Petroleum Subsidy Accounting System",
      "International Public Sector Accounting Standards",
      "Independent Pension Security Act"
    ],
    correctAnswer: 2,
    explanation: "Nigeria adopted IPSAS (Cash Basis transitioning to Accrual Basis) across Federal and State MDAs to boost transparency and comparability with global public finances.",
    speedTactic: "IPSAS = International Public Sector Accounting Standards!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 327,
    text: "How does 'Commitment (Encumbrance) Accounting' work in government ministries?",
    options: [
      "Bills are recorded only five years after payment",
      "Loans are converted into grants",
      "Staff salaries are deferred indefinitely",
      "Funds are earmarked and deducted from available budget votes the moment a Purchase Order / Contract is awarded—preventing ministries from overspending their approved budget ceiling"
    ],
    correctAnswer: 3,
    explanation: "By reserving funds as soon as contracts/LPOs are signed (Vote Book control), Commitment Accounting blocks officers from issuing orders beyond parliamentary appropriations.",
    speedTactic: "Deduct vote when LPO/Contract is issued (before cash is paid) = Commitment Accounting!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 328,
    text: "What is the 'Development Fund' used for in Nigerian Public Sector Accounting?",
    options: [
      "Financing long-term capital projects such as federal highways, railways, dams, and power infrastructure",
      "Daily stationery purchases",
      "Paying petty cash allowances",
      "Funding political campaigns"
    ],
    correctAnswer: 0,
    explanation: "Recurrent operations draw from the Consolidated Revenue Fund (CRF), whereas capital infrastructure projects are funded through the Development Fund.",
    speedTactic: "Recurrent -> CRF; Long-term Capital Infrastructure -> Development Fund!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 329,
    text: "Which financial warrant authorizes a Federal Ministry to continue basic recurrent spending for up to 6 months at the start of a new fiscal year if the National Assembly has not yet passed the main Appropriation Bill?",
    options: [
      "Virement Warrant",
      "Contingencies Warrant",
      "Provisional General Warrant",
      "Supplementary Warrant"
    ],
    correctAnswer: 2,
    explanation: "Section 82 of the Nigerian Constitution empowers the President to authorize limited interim spending via Provisional General Warrant (capped at previous year's rate for up to 6 months) pending budget passage.",
    speedTactic: "Interim spending before Budget passage = Provisional General Warrant!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 330,
    text: "What is 'Virement' in public sector budgeting?",
    options: [
      "Borrowing externally from the IMF",
      "Evading tax collection",
      "Cancelling all capital projects",
      "Authorized transfer of unspent savings from one budget sub-head (line item) to cover a shortfall in another sub-head within the same head, without exceeding the total approved budget"
    ],
    correctAnswer: 3,
    explanation: "Virement reallocates unused funds across line items cleanly upon Finance Ministry/statutory approval while preserving the aggregate budget ceiling.",
    speedTactic: "Virement = Moving surplus budget allocation from one sub-head to another!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 331,
    text: "Who is the statutory Chief Accounting Officer of the Federation responsible for compiling Federal Government Treasury accounts and managing cash releases?",
    options: [
      "Accountant-General of the Federation (AGF)",
      "Managing Director of NNPC",
      "Governor of Lagos State",
      "Senate Clerk"
    ],
    correctAnswer: 0,
    explanation: "The Accountant-General of the Federation prepares federal financial statements and oversees Treasury systems, while the Auditor-General for the Federation independently audits them for the National Assembly.",
    speedTactic: "AGF (Accountant-General) prepares accounts; AuGF (Auditor-General) audits them independently!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 332,
    text: "What are the 'Three Es' of Value-for-Money (Performance) Auditing in the public sector?",
    options: [
      "Equity, Export, and Expansion",
      "Economy, Efficiency, and Effectiveness",
      "Energy, Ethics, and Earnings",
      "Entries, Errors, and Estimates"
    ],
    correctAnswer: 1,
    explanation: "Economy = buying inputs cheaply at right quality; Efficiency = maximizing output per unit of input; Effectiveness = achieving the intended public policy outcomes.",
    speedTactic: "Value for Money = 3 Es: Economy (low input cost) + Efficiency (output/input) + Effectiveness (goal achieved)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 333,
    text: "In Cost Accounting, how do 'Fixed Costs' behave as production volume increases within a relevant range?",
    options: [
      "Total fixed cost doubles when output doubles",
      "Fixed cost per unit stays constant",
      "Total fixed cost falls to zero at high output",
      "Total fixed cost stays CONSTANT (e.g., factory rent), while fixed cost PER UNIT falls as output rises"
    ],
    correctAnswer: 3,
    explanation: "Conversely, Variable Cost stays constant PER UNIT (e.g., raw material per loaf) while TOTAL variable cost rises proportionally with output!",
    speedTactic: "Fixed Cost: TOTAL constant, PER UNIT drops with volume; Variable Cost: PER UNIT constant, TOTAL rises!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 334,
    text: "A bottled-water factory pays ₦600,000 fixed monthly rent and incurs ₦120 variable cost per pack. If it sells each pack for ₦200, what is the Break-Even Point (BEP) in packs?",
    options: [
      "7,500 packs",
      "3,000 packs",
      "5,000 packs",
      "6,000 packs"
    ],
    correctAnswer: 0,
    explanation: "Contribution per unit = Selling Price (₦200) − Variable Cost (₦120) = ₦80 per pack. Break-Even Point = Fixed Costs / Contribution per unit = ₦600,000 / ₦80 = 7,500 packs!",
    speedTactic: "BEP Units = Fixed Cost ÷ (Price − Variable) = 600,000 ÷ (200 − 120) = 7,500!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 335,
    text: "Using the exact data from Question 334 (Fixed Cost ₦600,000, Selling Price ₦200, Variable Cost ₦120 -> Contribution ₦80/pack), how many packs must be sold to achieve a Target Profit of ₦200,000?",
    options: [
      "8,000 packs",
      "10,000 packs",
      "12,500 packs",
      "9,000 packs"
    ],
    correctAnswer: 1,
    explanation: "Target Sales Units = (Fixed Costs + Target Profit) / Contribution per unit = (₦600,000 + ₦200,000) / ₦80 = ₦800,000 / ₦80 = 10,000 packs!",
    speedTactic: "Target Units = (FC + Target Profit) ÷ Unit Contribution = 800,000 ÷ 80 = 10,000!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 336,
    text: "If actual budgeted sales are 12,000 packs and the Break-Even Point is 7,500 packs, what is the 'Margin of Safety' in units?",
    options: [
      "7,500 packs",
      "19,500 packs",
      "4,500 packs (sales can fall by 4,500 packs before incurring a loss)",
      "3,000 packs"
    ],
    correctAnswer: 2,
    explanation: "Margin of Safety = Actual (or Budgeted) Sales − Break-Even Sales = 12,000 − 7,500 = 4,500 packs.",
    speedTactic: "Margin of Safety = Actual Sales − BEP Sales = 12,000 − 7,500 = 4,500!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 337,
    text: "Which stock valuation method issues materials from store in strict order of OLDEST batches received first, leaving closing inventory valued at the MOST RECENT purchase prices?",
    options: [
      "FIFO (First-In, First-Out)",
      "LIFO (Last-In, First-Out)",
      "Simple Average",
      "Standard Cost"
    ],
    correctAnswer: 0,
    explanation: "FIFO physically reflects natural perishable flow (oldest stock issued first) and values remaining closing stock at latest market costs—which is fully permitted under IAS 2 (unlike LIFO, which IAS 2 prohibits).",
    speedTactic: "FIFO: Oldest issued first -> Closing Stock sits at LATEST prices (IAS 2 approved; LIFO banned)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 338,
    text: "During rising prices (inflation), how does FIFO compare with Weighted Average (AVCO) in valuing closing inventory and Cost of Goods Sold?",
    options: [
      "FIFO gives lower closing inventory and lower profit",
      "FIFO assigns older cheaper costs to COGS and newer higher prices to Closing Stock, yielding HIGHER closing stock and HIGHER reported profit",
      "Both always give identical figures",
      "FIFO reduces Gross Profit"
    ],
    correctAnswer: 1,
    explanation: "In inflationary periods: FIFO -> older lower prices in COGS, newest highest prices in Closing Stock -> Higher Profit.",
    speedTactic: "Inflation + FIFO = Cheaper old units sold -> Higher Closing Stock & Higher Profit!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 339,
    text: "A store records: 1 May Opening Balance 100 units @ ₦50; 5 May Purchases 100 units @ ₦70; 10 May Issues 120 units using FIFO. What is the value of Closing Stock?",
    options: [
      "₦4,000",
      "₦4,800",
      "₦5,600 (80 remaining units @ ₦70)",
      "₦6,000"
    ],
    correctAnswer: 2,
    explanation: "Under FIFO, the 120 units issued take all 100 units @ ₦50 plus 20 units @ ₦70. Remaining 80 units come from the 5 May batch @ ₦70 = 80 × ₦70 = ₦5,600!",
    speedTactic: "Issued 120 = 100(@50) + 20(@70) -> Remaining 80(@70) = 5,600!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 340,
    text: "Using the Weighted Average Cost (AVCO) method on the same data (100 units @ ₦50 = ₦5,000 + 100 units @ ₦70 = ₦7,000; then 120 units issued), what is the value of the 80 units left?",
    options: [
      "₦5,600",
      "₦5,200",
      "₦4,000",
      "₦4,800 (80 units @ ₦60 weighted average)"
    ],
    correctAnswer: 3,
    explanation: "Total pool = 200 units costing ₦12,000 -> Weighted Average Cost = ₦12,000 / 200 = ₦60/unit. Closing 80 units × ₦60 = ₦4,800!",
    speedTactic: "AVCO = (5,000 + 7,000) ÷ 200 = ₦60/unit -> 80 × 60 = 4,800!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 341,
    text: "In Inventory Control, how is 'Re-Order Level' calculated to guarantee warehouse shelves do not hit stock-out before fresh deliveries arrive?",
    options: [
      "Minimum Usage × Minimum Lead Time",
      "Maximum Usage × Maximum Re-order Period (Lead Time)",
      "Average Usage ÷ Lead Time",
      "Minimum Stock Level ÷ 2"
    ],
    correctAnswer: 1,
    explanation: "Re-Order Level = Max Consumption × Max Lead Time ensures enough buffer even during peak demand AND slowest supplier delivery.",
    speedTactic: "Re-Order Level = MAX Usage × MAX Lead Time!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 342,
    text: "What does 'Economic Order Quantity (EOQ)' minimize for a factory?",
    options: [
      "Staff salaries",
      "Selling prices",
      "The combined annual total of Stock Ordering Costs and Stock Holding (Carrying) Costs",
      "Income tax"
    ],
    correctAnswer: 2,
    explanation: "Ordering tiny batches frequently inflates ordering/delivery costs; ordering huge batches raises storage/insurance/capital holding costs. EOQ finds the exact sweet spot minimizing both!",
    speedTactic: "EOQ = Optimal order size where Ordering Cost = Holding Cost (minimum total inventory cost)!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 343,
    text: "What is 'Zero-Based Budgeting (ZBB)' compared with Traditional Incremental Budgeting?",
    options: [
      "Simply adding 10% to last year's department expenses automatically",
      "Eliminating revenue collection",
      "Setting every ministry's budget to ₦0 permanently",
      "Requiring every budget manager to justify ALL spending requests from scratch (zero base) each new cycle rather than carrying over past waste blindly"
    ],
    correctAnswer: 3,
    explanation: "ZBB forces departments to prove cost-benefit necessity for every naira requested starting from zero, cutting redundant historical spending.",
    speedTactic: "ZBB = Justify EVERY activity from Zero Base (eliminates lazy 'last year + 10%' padding)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 344,
    text: "Which budget MUST normally be prepared FIRST as the Principal Budget Factor in a normal competitive market before Production, Material, and Cash Budgets can be compiled?",
    options: [
      "Sales Budget (driven by forecast customer demand)",
      "Petty Cash Budget",
      "Capital Expenditure Budget",
      "Scrap Budget"
    ],
    correctAnswer: 0,
    explanation: "Because customer demand usually limits output, the Sales Budget sets production quantities, which then determine raw materials, labour, overheads, and cash forecasts.",
    speedTactic: "Usual Limiting Factor -> Start Master Budget with SALES BUDGET!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 345,
    text: "Which non-cash item appearing in the Profit & Loss Account must be EXCLUDED when preparing a monthly 'Cash Budget'?",
    options: [
      "Cash receipts from debtors",
      "Wages paid to workers",
      "Depreciation of machinery and Provision for Doubtful Debts",
      "Purchase of a new computer for cash"
    ],
    correctAnswer: 2,
    explanation: "A Cash Budget tracks ONLY actual expected cash inflows and cash outflows—omitting non-cash charges like depreciation, accruals, and bad debt provisions.",
    speedTactic: "Cash Budget excludes NON-CASH items (Depreciation, Provisions, Accrued estimates)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 346,
    text: "A business has Cash Sales of ₦200,000 in March and Credit Sales of ₦400,000 in February (collected 50% in February, 50% in March). Opening March cash is ₦50,000, and March cash payments total ₦310,000. What is Closing March cash?",
    options: [
      "₦190,000",
      "₦340,000",
      "₦90,000",
      "₦140,000"
    ],
    correctAnswer: 3,
    explanation: "March inflows = ₦200,000 (March cash sales) + 50% × ₦400,000 (Feb credit collection = ₦200,000) = ₦400,000. Closing Cash = Opening (50k) + Inflows (400k) − Payments (310k) = ₦140,000!",
    speedTactic: "Open(50) + CashSales(200) + FebCredit50%(200) − Outflows(310) = 140k!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 347,
    text: "In Standard Costing, if the Standard Material Cost for producing 1,000 chairs is ₦500,000, while Actual Material Cost incurred is ₦535,000, what is the Material Cost Variance?",
    options: [
      "₦35,000 Adverse (Unfavourable)",
      "₦35,000 Favourable",
      "₦535,000 Adverse",
      "Zero variance"
    ],
    correctAnswer: 0,
    explanation: "Because actual spending (₦535,000) EXCEEDED budgeted standard cost (₦500,000), the business spent ₦35,000 more than planned—an Adverse (Unfavourable) variance.",
    speedTactic: "Actual Cost > Standard Cost = ADVERSE Variance (35k Adv); Actual Cost < Standard = Favourable!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 348,
    text: "How does 'Job Costing' differ from 'Process Costing'?",
    options: [
      "Job costing applies to oil refining while process costing applies to custom wedding cakes",
      "Job costing accumulates costs for distinct, customized individual orders/batches, whereas Process costing averages costs across continuous, uniform mass-production stages (e.g., cement, chemicals, beverages)",
      "Process costing ignores direct labour",
      "Job costing never includes overheads"
    ],
    correctAnswer: 1,
    explanation: "Tailored print runs, auto repairs, or bespoke furniture use Job Costing; continuous homogeneous liquids/powders (petrol, sugar, beer) use Process Costing.",
    speedTactic: "Custom unique orders = Job Costing; Continuous identical mass stages (cement/oil/drinks) = Process Costing!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 349,
    text: "In Cost Accounting, what is 'Overhead Absorption Rate (OAR)' when Budgeted Factory Overheads = ₦2,400,000 and Budgeted Direct Labour Hours = 12,000 hours?",
    options: [
      "₦100 per labour hour",
      "₦150 per labour hour",
      "₦240 per labour hour",
      "₦200 per direct labour hour"
    ],
    correctAnswer: 3,
    explanation: "OAR = Budgeted Overheads / Budgeted Activity Base = ₦2,400,000 / 12,000 hrs = ₦200 per direct labour hour.",
    speedTactic: "OAR = Budgeted Overhead ÷ Budgeted Hours = 2,400k ÷ 12k = ₦200/hr!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 350,
    text: "What differentiates 'Marginal Costing' from 'Absorption Costing' when valuing Closing Finished Goods Inventory?",
    options: [
      "Marginal costing includes ONLY Variable Production Costs in stock (treating Fixed Overheads as immediate period costs), whereas Absorption costing includes BOTH Variable and Fixed Production Overheads in unit stock value",
      "Marginal costing includes selling expenses in stock",
      "Absorption costing excludes direct materials",
      "Marginal costing ignores contribution"
    ],
    correctAnswer: 0,
    explanation: "Because Absorption Costing locks a slice of Fixed Production Overhead inside unsold closing stock, it reports higher profit than Marginal Costing whenever production exceeds sales (inventory builds up).",
    speedTactic: "Marginal Stock = Variable Prod Cost ONLY; Absorption Stock = Variable + Fixed Prod Overheads!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 351,
    text: "In Public Sector Accounting, what is a 'Vote Book (Departmental Vote Expenditure Account)' used for?",
    options: [
      "Recording political election ballots",
      "Tracking daily commitments and actual payments against each ministry sub-head's approved budget allocation to prevent unauthorized excess spending",
      "Recording commercial share trades",
      "Calculating company income tax"
    ],
    correctAnswer: 1,
    explanation: "Accounting officers update the Vote Book whenever an LPO or payment voucher is raised so remaining available budget balance is always visible.",
    speedTactic: "Ministry budget watchdog ledger tracking allocations & commitments = Vote Book!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 352,
    text: "In Nigerian government budgeting, what is a 'Supplementary Appropriation Bill'?",
    options: [
      "A bill cancelling all taxes",
      "A petty cash voucher",
      "A legislative proposal submitted mid-year requesting additional funds when unforeseen national emergencies or shortfalls exhaust existing budget allocations",
      "An audit reprimand"
    ],
    correctAnswer: 2,
    explanation: "Under constitutional finance rules, extra public expenditure beyond the original Appropriation Act requires formal legislative passage of a Supplementary Appropriation Act.",
    speedTactic: "Mid-year request for extra approved public funds = Supplementary Appropriation!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 353,
    text: "Which Cost Accounting term describes a cost that has ALREADY been incurred in the past and CANNOT be altered by any current or future business decision (e.g., research money spent last year)?",
    options: [
      "Sunk Cost",
      "Opportunity Cost",
      "Incremental Cost",
      "Prime Cost"
    ],
    correctAnswer: 0,
    explanation: "Sunk costs are irreversible past outlays and are irrelevant to forward decision-making—unlike Opportunity Costs and Incremental Costs.",
    speedTactic: "Past unchangeable cost (irrelevant to future choices) = Sunk Cost!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 354,
    text: "What is 'Relevant Cost / Opportunity Cost' in management decision accounting?",
    options: [
      "Original historical book value of an idle machine",
      "The net cash flow benefit sacrificed from the next best alternative foregone when choosing a course of action",
      "Fixed factory rent that stays unchanged either way",
      "Last year's audit fee"
    ],
    correctAnswer: 1,
    explanation: "Decision accounting uses future incremental cash flows and opportunity costs—never sunk historical costs or unavoidable allocated overheads.",
    speedTactic: "Next-best alternative foregone = Opportunity Cost (always RELEVANT to decisions)!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 355,
    text: "Which cost behaves as a 'Semi-Variable (Mixed) Cost'?",
    options: [
      "Factory straight-line depreciation",
      "Raw cotton per shirt",
      "Electricity or telephone tariff combining a fixed monthly standing meter charge plus a variable rate per unit/kWh consumed",
      "Chief executive's fixed annual salary"
    ],
    correctAnswer: 2,
    explanation: "Semi-variable costs contain both a fixed base component (even at zero usage) and a usage-driven variable component—separated using the High-Low Method.",
    speedTactic: "Fixed base + usage charge (Utilities / Sales rep base pay + commission) = Semi-Variable Cost!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 356,
    text: "Using the 'High-Low Method': At 2,000 machine hours, total power cost = ₦500,000; at 5,000 machine hours, total power cost = ₦950,000. Find Variable Cost per machine hour and Fixed Cost:",
    options: [
      "Variable ₦190/hr; Fixed ₦120,000",
      "Variable ₦150/hr; Fixed ₦300,000",
      "Variable ₦250/hr; Fixed ₦0",
      "Variable ₦150/hr; Fixed ₦200,000"
    ],
    correctAnswer: 3,
    explanation: "Variable Rate = (High Cost − Low Cost) / (High Hrs − Low Hrs) = (950k − 500k) / (5,000 − 2,000) = 450k / 3,000 = ₦150/hr. Fixed Cost = 950k − (5,000 × ₦150) = 950k − 750k = ₦200,000!",
    speedTactic: "Var/hr = (950−500)/(5−2) = ₦150; Fixed = 500k − (2,000×150) = 200k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 357,
    text: "In Nigerian Public Sector Accounting, what does 'Cash Basis' do when a ministry buys a fleet of patrol vehicles worth ₦300,000,000 in 2026?",
    options: [
      "Depreciates them over 5 years",
      "Writes off the entire ₦300,000,000 payment as expenditure in 2026 without recording a long-term Fixed Asset or annual depreciation (unlike Accrual IPSAS)",
      "Records them as Debtors",
      "Splits cost across 10 states"
    ],
    correctAnswer: 1,
    explanation: "Under traditional Cash Basis government accounting, capital outlays are expensed immediately when paid and do not sit on a Balance Sheet—one major reason Nigeria transitioned toward Accrual IPSAS.",
    speedTactic: "Cash Basis writes off vehicles immediately as cash paid; Accrual IPSAS capitalizes & depreciates them!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 358,
    text: "What is 'Flexible Budgeting' used for in managerial cost control?",
    options: [
      "Changing company year-end dates monthly",
      "Ignoring fixed overheads",
      "Adjusting budgeted cost allowances to match the ACTUAL level of output achieved so cost variances compare like-with-like fairly",
      "Allowing employees to write their own paychecks"
    ],
    correctAnswer: 2,
    explanation: "Comparing actual costs at 12,000 units against a static budget built for 10,000 units is unfair; flexing the variable budget to 12,000 units reveals true efficiency.",
    speedTactic: "Flexible Budget = Recalculate variable budget to match ACTUAL volume before variance comparison!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 359,
    text: "Which Nigerian institution serves as the supreme independent external auditor of Federal Government accounts, reporting directly to the National Assembly's Public Accounts Committee?",
    options: [
      "Accountant-General of the Federation",
      "Corporate Affairs Commission",
      "Central Bank of Nigeria",
      "Office of the Auditor-General for the Federation (OAuGF)"
    ],
    correctAnswer: 3,
    explanation: "Section 85 of the 1999 Constitution guarantees the Auditor-General independence to audit all federal accounts and submit audit reports to the National Assembly.",
    speedTactic: "Supreme Public External Auditor -> Auditor-General for the Federation -> Reports to National Assembly!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 360,
    text: "What is 'Direct Labour' versus 'Indirect Labour' in a garment manufacturing factory?",
    options: [
      "Tailors and sewing-machine operators working directly on garments are Direct Labour (Prime Cost); factory supervisors, cleaners, and maintenance mechanics are Indirect Labour (Factory Overheads)",
      "Factory security guards are direct labour",
      "Office accountants are direct labour",
      "Both go into Selling Expenses"
    ],
    correctAnswer: 0,
    explanation: "Only wages directly traceable to physical units produced form Direct Labour (Prime Cost); supporting factory wages enter Factory Overheads.",
    speedTactic: "Touch/make product = Direct Labour (Prime Cost); Supervise/clean/guard factory = Indirect Labour (Overhead)!",
    topic: TOPIC,
    difficulty: 'Easy'
  }
];
