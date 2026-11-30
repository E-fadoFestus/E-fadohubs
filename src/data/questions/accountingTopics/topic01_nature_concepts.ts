import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Nature and Purpose of Accounting, Accounting Concepts';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic01: Question[] = [
  {
    id: 1,
    text: "How does Accounting primarily differ from Bookkeeping in commercial organizations?",
    options: [
      "Bookkeeping is the systematic recording of daily financial transactions, while accounting goes further to classify, summarize, interpret, and communicate financial information for decision-making",
      "Bookkeeping analyses ratio trends whereas accounting only files paper receipts",
      "Bookkeeping is restricted to banks while accounting applies only to farms",
      "Accounting uses single entry whereas bookkeeping strictly uses IFRS"
    ],
    correctAnswer: 0,
    explanation: "Bookkeeping is the mechanical/recording arm of accounting; accounting encompasses designing systems, summarizing financial statements, and interpreting results for users.",
    speedTactic: "Bookkeeping = Recording transactions; Accounting = Recording + Summarizing + Interpreting for decisions!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 2,
    text: "Which group represents INTERNAL users of a company's accounting information?",
    options: [
      "Federal Inland Revenue Service (FIRS) tax inspectors and external suppliers",
      "Board of Directors, department managers, and employees",
      "Commercial bank loan officers and trade creditors",
      "Prospective equity investors on the Nigerian Exchange"
    ],
    correctAnswer: 1,
    explanation: "Internal users operate inside the business (management, directors, staff unions), whereas lenders, creditors, tax authorities, and outside investors are external users.",
    speedTactic: "Inside the firm (Managers/Directors/Employees) = Internal; Outside (Tax/Banks/Creditors/Public) = External!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 3,
    text: "Which accounting concept explains why a sole trader does NOT include his personal family grocery bills in his shop's Statement of Profit or Loss?",
    options: [
      "Accrual Concept",
      "Going Concern Concept",
      "Business Entity Concept",
      "Money Measurement Concept"
    ],
    correctAnswer: 2,
    explanation: "The Business Entity Concept treats the enterprise as an accounting unit separate from its owner—personal owner payments taken from business cash are recorded as Drawings, not business expenses.",
    speedTactic: "Owner's personal bills != Business expenses -> Business Entity Concept!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 4,
    text: "Because a business is assumed to continue operating into the foreseeable future with no intention of liquidation, fixed assets are valued at cost less depreciation rather than scrap auction price. Which concept applies?",
    options: [
      "Consistency Concept",
      "Materiality Concept",
      "Prudence (Conservatism) Concept",
      "Going Concern Concept"
    ],
    correctAnswer: 3,
    explanation: "Under the Going Concern Concept, financial statements assume indefinite continuity, justifying historical cost depreciation and prepaid/accrued deferrals rather than forced breakup values.",
    speedTactic: "Assumed to keep operating indefinitely (not liquidating) = Going Concern!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 5,
    text: "A warehouse manager notes that his loyal sales team has extraordinary morale and customer rapport, yet this quality is omitted from the Balance Sheet. Which concept explains the omission?",
    options: [
      "Dual Aspect Concept",
      "Money Measurement Concept",
      "Periodicity Concept",
      "Realization Concept"
    ],
    correctAnswer: 1,
    explanation: "The Money Measurement Concept states that accounting records only events and assets that can be reliably expressed in monetary terms (₦), excluding qualitative factors like staff morale or integrity.",
    speedTactic: "Cannot be objectively measured in Naira -> Excluded by Money Measurement Concept!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 6,
    text: "Why does accounting require valuing closing inventory at the LOWER of Cost and Net Realizable Value (NRV)?",
    options: [
      "Dual Aspect Concept",
      "Periodicity Concept",
      "Prudence (Conservatism) Concept",
      "Historical Cost Concept"
    ],
    correctAnswer: 2,
    explanation: "Prudence requires anticipating no unrecorded profits while providing immediately for all probable losses—hence stock is written down if NRV falls below cost, and doubtful debts are provided for.",
    speedTactic: "Lower of Cost or NRV / Provision for Bad Debts = Prudence (Conservatism)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 7,
    text: "In December 2025, an electronics firm delivers laptops on credit worth ₦1,200,000, though the buyer only transfers cash in February 2026. Recording the sale in 2025 illustrates which concept?",
    options: [
      "Objectivity Concept",
      "Cash Basis Concept",
      "Entity Concept",
      "Accrual (Matching) / Revenue Realization Concept"
    ],
    correctAnswer: 3,
    explanation: "Under Accrual and Realization principles, revenue is recognized when goods are delivered and ownership/obligation transfers—not delayed until cash arrives.",
    speedTactic: "Record revenue when earned & expenses when incurred (even without cash) = Accrual Concept!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 8,
    text: "Which accounting concept justifies recording December electricity consumed in December's Profit or Loss account even though NEPA/DisCo's bill will be paid in January?",
    options: [
      "Matching (Accrual) Concept",
      "Historical Cost Concept",
      "Duality Concept",
      "Money Measurement Concept"
    ],
    correctAnswer: 0,
    explanation: "The Matching Concept aligns all expenses incurred in generating a period's revenue against that same period's revenue regardless of payment date.",
    speedTactic: "Pair period expenses with the same period's revenue = Matching Concept!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 9,
    text: "A company adopts Straight-Line Depreciation at 10% for delivery vans and sticks to that method year after year unless a justified change is disclosed. Which concept is being upheld?",
    options: [
      "Materiality Concept",
      "Realization Concept",
      "Consistency Concept",
      "Entity Concept"
    ],
    correctAnswer: 2,
    explanation: "The Consistency Concept ensures uniform accounting treatment across accounting periods so profit figures remain reliably comparable over time.",
    speedTactic: "Same accounting method year after year for fair comparison = Consistency!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 10,
    text: "An office buys metal staplers and wastebaskets costing ₦3,500 each that last five years, yet expenses them immediately as Office Stationery instead of depreciating them. Which concept permits this?",
    options: [
      "Going Concern Concept",
      "Cost Concept",
      "Dual Aspect Concept",
      "Materiality Concept"
    ],
    correctAnswer: 3,
    explanation: "Materiality permits treating trivial-value items as immediate expenses rather than capitalizing them, because separate depreciation would not meaningfully affect users' decisions.",
    speedTactic: "Small items (staplers/bins) expensed directly instead of capitalized = Materiality!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 11,
    text: "Which fundamental equation expresses the Dual Aspect (Duality) Concept in Financial Accounting?",
    options: [
      "Assets = Capital (Equity) + Liabilities",
      "Assets + Capital = Liabilities",
      "Capital = Assets + Liabilities",
      "Revenue = Assets − Expenses"
    ],
    correctAnswer: 0,
    explanation: "Every business transaction has two equal and opposite effects (Debit and Credit), keeping the balance sheet equation Assets = Capital + Liabilities permanently balanced.",
    speedTactic: "Accounting Equation: Assets = Capital + Liabilities (A = C + L)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 12,
    text: "A trader has Total Assets of ₦1,450,000 and Total Liabilities of ₦520,000. What is the trader's Capital (Owner's Equity)?",
    options: [
      "₦1,970,000",
      "₦930,000",
      "₦520,000",
      "₦725,000"
    ],
    correctAnswer: 1,
    explanation: "Using Capital = Assets − Liabilities: ₦1,450,000 − ₦520,000 = ₦930,000.",
    speedTactic: "C = A − L = 1,450k − 520k = 930k!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 13,
    text: "A business starts with Capital of ₦800,000 and owes trade creditors ₦300,000. During the year it buys equipment on credit for ₦250,000 and earns a net profit of ₦180,000 (no drawings). What are Total Assets at year-end?",
    options: [
      "₦1,280,000",
      "₦980,000",
      "₦1,100,000",
      "₦1,530,000"
    ],
    correctAnswer: 3,
    explanation: "Closing Capital = ₦800,000 + ₦180,000 = ₦980,000. Closing Liabilities = ₦300,000 + ₦250,000 = ₦550,000. Total Assets = ₦980,000 + ₦550,000 = ₦1,530,000.",
    speedTactic: "Closing A = (Open C + Profit − Drawings) + New L = 980k + 550k = 1,530k!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 14,
    text: "How does purchasing inventory of ₦150,000 ON CREDIT affect the accounting equation?",
    options: [
      "Increases Assets (Inventory +₦150,000) and increases Liabilities (Payables +₦150,000)",
      "Increases Assets and decreases Capital",
      "Increases Assets and decreases Liabilities",
      "Leaves both Assets and Liabilities unchanged"
    ],
    correctAnswer: 0,
    explanation: "Buying stock on credit adds an Asset (Inventory) and creates an equal Liability (Trade Creditors), preserving A = C + L.",
    speedTactic: "Credit purchase of stock: Asset (Stock) UP + Liability (Creditor) UP!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 15,
    text: "When a business owner pays a trade creditor ₦90,000 by bank transfer, how does the accounting equation change?",
    options: [
      "Assets increase and Capital increases",
      "Assets (Bank) decrease by ₦90,000 and Liabilities (Creditors) decrease by ₦90,000",
      "Capital decreases by ₦90,000 and Liabilities increase by ₦90,000",
      "Only Assets change"
    ],
    correctAnswer: 1,
    explanation: "Paying a supplier reduces the cash/bank Asset by ₦90,000 while extinguishing the supplier Liability by ₦90,000.",
    speedTactic: "Paying creditor: Bank Asset DOWN + Creditor Liability DOWN!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 16,
    text: "What is the primary limitation of the Historical Cost Concept during periods of rapid price inflation in Nigeria?",
    options: [
      "It forbids the use of double entry",
      "It prevents businesses from keeping bank accounts",
      "Fixed assets carried at old purchase prices appear understated relative to current replacement costs, potentially overstating accounting profit",
      "It forces businesses to ignore sales revenue"
    ],
    correctAnswer: 2,
    explanation: "Historical cost ignores declining purchasing power of money—depreciation based on old asset cost understates true replacement charges, inflating reported profits.",
    speedTactic: "Historical Cost + Inflation = Outdated asset values & understated depreciation!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 17,
    text: "Which concept mandates that financial life of a continuous business be divided into equal reporting intervals (such as 12 months) to compute profit and tax?",
    options: [
      "Periodicity (Time Interval) Concept",
      "Objectivity Concept",
      "Substance over Form",
      "Dual Aspect Concept"
    ],
    correctAnswer: 0,
    explanation: "Owners, tax authorities, and lenders cannot wait until a business winds up to learn its profit; Periodicity splits operations into annual/quarterly reporting windows.",
    speedTactic: "Fixed annual/quarterly financial reporting intervals = Periodicity Concept!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 18,
    text: "A firm takes delivery of a ₦15m truck under a long-term finance lease covering almost its entire useful life. Recording the truck as a fixed asset rather than pure rental reflects:",
    options: [
      "Historical Cost",
      "Substance Over Form",
      "Money Measurement",
      "Entity Concept"
    ],
    correctAnswer: 1,
    explanation: "Under Substance Over Form, accounting prioritizes economic reality (control, risks, and rewards of the leased truck) over narrow legal title formalities.",
    speedTactic: "Economic reality outweighs legal paperwork = Substance Over Form!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 19,
    text: "Which qualitative characteristic of financial statements ensures figures are backed by verifiable documents (invoices, receipts, bank statements) rather than personal guesses?",
    options: [
      "Understandability",
      "Timeliness",
      "Objectivity (Verifiability)",
      "Prudence"
    ],
    correctAnswer: 2,
    explanation: "Objectivity means independent accountants examining the same source evidence should arrive at substantially the same recorded values.",
    speedTactic: "Backed by invoices/receipts, free from personal bias = Objectivity!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 20,
    text: "Which branch of accounting focuses specifically on preparing budgets, unit product costing, and variance reports for internal managers rather than external shareholders?",
    options: [
      "Tax Auditing",
      "Forensic Auditing",
      "Public Sector Treasury Accounting",
      "Cost and Management Accounting"
    ],
    correctAnswer: 3,
    explanation: "Financial Accounting serves external stakeholders using historical reports; Cost and Management Accounting delivers forward-looking internal cost control and planning data.",
    speedTactic: "Internal budgets & unit costs for managers = Cost & Management Accounting!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 21,
    text: "Which professional body regulates and charters Chartered Accountants in Nigeria alongside ANAN?",
    options: [
      "Corporate Affairs Commission (CAC)",
      "Institute of Chartered Accountants of Nigeria (ICAN)",
      "Chartered Institute of Stockbrokers (CIS)",
      "Financial Reporting Council of Football"
    ],
    correctAnswer: 1,
    explanation: "ICAN (established by Act of Parliament in 1965) and ANAN are the two recognized statutory professional accountancy bodies in Nigeria, alongside FRC oversight.",
    speedTactic: "Nigerian professional accounting bodies = ICAN & ANAN!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 22,
    text: "In Nigeria, which statutory body sets and enforces compliance with International Financial Reporting Standards (IFRS) and IPSAS?",
    options: [
      "Standards Organisation of Nigeria (SON)",
      "Securities and Exchange Commission (SEC)",
      "Financial Reporting Council of Nigeria (FRCN)",
      "Nigerian Deposit Insurance Corporation (NDIC)"
    ],
    correctAnswer: 2,
    explanation: "The Financial Reporting Council of Nigeria (FRCN) oversees accounting, auditing, actuarial, and corporate governance standards across Nigeria.",
    speedTactic: "National accounting standards regulator in Nigeria = FRCN!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 23,
    text: "Why did Nigeria adopt International Financial Reporting Standards (IFRS) for public interest entities?",
    options: [
      "To eliminate the need for trial balances",
      "To replace double entry with single entry",
      "To allow companies to invent custom rules yearly",
      "To enhance global comparability, transparency, and foreign investor confidence in Nigerian corporate financial reports"
    ],
    correctAnswer: 3,
    explanation: "IFRS provides a single globally understood financial language so investors in Lagos, London, or New York can compare corporate reports consistently.",
    speedTactic: "IFRS = Global transparency & cross-border financial comparability!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 24,
    text: "When a sole proprietor withdraws ₦45,000 worth of shop goods at cost price for home family celebration, how does this affect Capital?",
    options: [
      "Decreases Capital by ₦45,000 (recorded as Drawings)",
      "Increases Capital by ₦45,000",
      "Increases Liabilities by ₦45,000",
      "Has zero effect on Inventory or Capital"
    ],
    correctAnswer: 0,
    explanation: "Whether cash or goods are taken by the owner for personal use, Drawings increase and reduce Owner's Equity (Capital), while Purchases/Inventory decrease.",
    speedTactic: "Drawings of cash OR goods always REDUCE Owner's Capital!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 25,
    text: "Which of the following is classified as a CURRENT LIABILITY?",
    options: [
      "Premises mortgage repayable in 12 years",
      "Prepaid insurance for next quarter",
      "Bank overdraft and Trade Payables due within 12 months",
      "Motor vehicle used by delivery staff"
    ],
    correctAnswer: 2,
    explanation: "Current liabilities are short-term obligations payable within one accounting year (12 months), such as trade creditors, accrued expenses, and bank overdrafts.",
    speedTactic: "Due within 12 months (Creditors / Overdraft / Accruals) = Current Liability!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 26,
    text: "How are 'Prepaid Expenses' (such as annual shop rent paid in advance) classified in the Statement of Financial Position?",
    options: [
      "Current Liability",
      "Capital Reserve",
      "Long-term Liability",
      "Current Asset"
    ],
    correctAnswer: 3,
    explanation: "Prepaid expenses represent future economic benefits already paid for—making them Current Assets until the period expires.",
    speedTactic: "Prepaid Expense = Current Asset; Accrued (Owing) Expense = Current Liability!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 27,
    text: "Conversely, 'Income Received in Advance' (e.g., a landlord receiving next year's tenant rent before year-end) appears on the landlord's Balance Sheet as a:",
    options: [
      "Current Liability",
      "Current Asset",
      "Fixed Asset",
      "Gross Profit item"
    ],
    correctAnswer: 0,
    explanation: "The landlord owes the tenant future use of the building (or a refund) for unearned cash collected early—so Income Received in Advance is a Current Liability.",
    speedTactic: "Unearned Revenue / Income in Advance = Current Liability; Income Owing (Receivable) = Current Asset!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 28,
    text: "Which item represents an INTANGIBLE Fixed (Non-Current) Asset?",
    options: [
      "Freehold warehouse building",
      "Goodwill, patents, and registered trademarks",
      "Closing stock of bottled water",
      "Cash in petty cash box"
    ],
    correctAnswer: 1,
    explanation: "Intangible non-current assets possess long-term economic value without physical substance—examples include Goodwill, Patents, Copyrights, and Software Licenses.",
    speedTactic: "Long-term asset you cannot touch (Goodwill/Patents/Copyrights) = Intangible Asset!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 29,
    text: "A business has Opening Capital ₦400,000, Closing Capital ₦560,000, Drawings ₦70,000, and Additional Capital Introduced ₦50,000. What was the Net Profit for the year?",
    options: [
      "₦140,000",
      "₦160,000",
      "₦280,000",
      "₦180,000"
    ],
    correctAnswer: 3,
    explanation: "Closing Capital = Opening Capital + Net Profit + Additional Capital − Drawings -> ₦560k = ₦400k + Net Profit + ₦50k − ₦70k -> ₦560k = ₦380k + Net Profit -> Net Profit = ₦180,000.",
    speedTactic: "Profit = Closing Cap + Drawings − Opening Cap − New Cap = 560 + 70 − 400 − 50 = 180k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 30,
    text: "Which historical Italian mathematician published the first printed treatise describing double-entry bookkeeping in 1494?",
    options: [
      "Luca Pacioli",
      "Adam Smith",
      "John Maynard Keynes",
      "Frederick Taylor"
    ],
    correctAnswer: 0,
    explanation: "Friar Luca Pacioli published 'Summa de Arithmetica...' in Venice in 1494, earning him recognition as the father of modern double-entry accounting.",
    speedTactic: "Father of Double-Entry Accounting (1494 Venice) = Luca Pacioli!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 31,
    text: "What differentiates a 'Capital Expenditure' from a 'Revenue Expenditure'?",
    options: [
      "Capital expenditure is strictly paid in coins",
      "Capital expenditure acquires or upgrades long-term non-current assets benefiting multiple years, while revenue expenditure covers routine day-to-day running costs",
      "Revenue expenditure appears only on the Balance Sheet",
      "Capital expenditure is never recorded in ledgers"
    ],
    correctAnswer: 1,
    explanation: "Buying a new delivery van or extending a factory building is Capital Expenditure (Balance Sheet asset); paying fuel, repairs, or monthly wages is Revenue Expenditure (Profit or Loss expense).",
    speedTactic: "Lasts > 1 yr / boosts earning capacity = Capital Exp (Balance Sheet); Routine running = Revenue Exp (P&L)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 32,
    text: "A firm buys a second-hand printing machine for ₦2,000,000 and pays ₦150,000 for installation and testing before first use, plus ₦40,000 for initial ink supplies. What amount is capitalized as Machinery Cost?",
    options: [
      "₦2,000,000",
      "₦2,190,000",
      "₦2,150,000",
      "₦1,850,000"
    ],
    correctAnswer: 2,
    explanation: "All costs directly necessary to bring an asset to working condition (purchase price + delivery + installation/testing = ₦2,000,000 + ₦150,000 = ₦2,150,000) are Capital Expenditure; consumable ink (₦40,000) is Revenue Expenditure.",
    speedTactic: "Asset Cost = Purchase + Delivery + Installation (₦2,150k); consumable ink is an operating expense!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 33,
    text: "Treating the cost of installing a new factory generator (₦200,000) as routine Repairs Expense instead of adding it to Plant & Machinery causes which distortion?",
    options: [
      "Net Profit is understated and Non-Current Assets are understated",
      "Net Profit is overstated and Non-Current Assets are overstated",
      "Liabilities are overstated",
      "Cash balance becomes wrong"
    ],
    correctAnswer: 0,
    explanation: "Charging a Capital Expenditure to P&L increases expenses immediately, understating Net Profit while omitting the asset value from the Balance Sheet.",
    speedTactic: "CapEx treated as RevEx -> Expenses UP -> Profit DOWN & Assets DOWN!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 34,
    text: "Which list arranges Current Assets in increasing order of LIQUIDITY (least liquid first, most liquid last)?",
    options: [
      "Cash, Bank, Debtors, Inventory",
      "Inventory (Stock), Trade Debtors (Receivables), Bank, Cash in hand",
      "Trade Debtors, Cash, Inventory, Bank",
      "Bank, Inventory, Cash, Trade Debtors"
    ],
    correctAnswer: 1,
    explanation: "Inventory must be sold first before becoming a debtor, debtors then pay into Bank, while Cash is already 100% liquid legal tender.",
    speedTactic: "Liquidity order (least -> most liquid): Stock -> Debtors -> Bank -> Cash!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 35,
    text: "What is 'Working Capital' mathematically defined as in financial accounting?",
    options: [
      "Non-Current Assets + Current Assets",
      "Authorized Capital − Issued Capital",
      "Current Assets − Current Liabilities",
      "Gross Profit − Drawings"
    ],
    correctAnswer: 2,
    explanation: "Working Capital (Net Current Assets) measures short-term liquidity available for day-to-day operations: Current Assets minus Current Liabilities.",
    speedTactic: "Working Capital = Current Assets − Current Liabilities!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 36,
    text: "Which accounting concept stresses that financial information should be presented clearly and concisely so reasonably informed users can grasp it?",
    options: [
      "Secret Reserve",
      "Dual Aspect",
      "Realization",
      "Understandability"
    ],
    correctAnswer: 3,
    explanation: "Under the IFRS Conceptual Framework, Understandability, Relevance, Faithful Representation, Comparability, Verifiability, and Timeliness define useful financial reports.",
    speedTactic: "Clear, well-classified reports easy for informed readers to follow = Understandability!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 37,
    text: "Why is 'Timeliness' vital in financial reporting?",
    options: [
      "It allows accountants to skip balancing the Trial Balance",
      "Reports delayed for three years become largely useless for current economic decisions",
      "It forces businesses to file reports every 30 minutes",
      "It replaces audit verification"
    ],
    correctAnswer: 1,
    explanation: "Information loses decision-relevance rapidly if published too late for investors, banks, or managers to act upon.",
    speedTactic: "Relevant data delivered before it goes stale = Timeliness!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 38,
    text: "Which item is an example of a 'Capital Receipt' rather than a 'Revenue Receipt'?",
    options: [
      "Daily cash sales of merchandise",
      "Monthly commission earned from suppliers",
      "Proceeds from selling an old company delivery lorry or issuing new share capital",
      "Interest earned on a short-term deposit"
    ],
    correctAnswer: 2,
    explanation: "Capital receipts arise from non-routine financing or asset disposal transactions (owner capital injections, long-term loans, fixed asset sales), not ordinary trading sales.",
    speedTactic: "Regular trading income = Revenue Receipt; Selling fixed asset / Owner capital / Loan = Capital Receipt!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 39,
    text: "If an accountant deliberately changes stock valuation from FIFO to Weighted Average every other year simply to make profits look larger, which concept is violated?",
    options: [
      "Money Measurement",
      "Dual Aspect",
      "Entity Concept",
      "Consistency (and Objectivity)"
    ],
    correctAnswer: 3,
    explanation: "Arbitrarily switching valuation policies to window-dress profit violates Consistency and Faithful Representation.",
    speedTactic: "Flip-flopping methods to massage profit = Violation of Consistency!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 40,
    text: "A trader sold goods on credit for ₦240,000 that originally cost ₦175,000. Which immediate double impact occurs in the accounting equation?",
    options: [
      "Inventory drops by ₦175,000, Receivables rise by ₦240,000, and Capital rises by ₦65,000 (profit)",
      "Cash rises by ₦240,000 and Creditors rise by ₦175,000",
      "Both Inventory and Capital fall by ₦65,000",
      "Liabilities rise by ₦240,000"
    ],
    correctAnswer: 0,
    explanation: "Net Assets change by +₦240,000 (Debtor) − ₦175,000 (Stock) = +₦65,000, which equals the Profit added to Owner's Capital!",
    speedTactic: "Net Asset gain (+240k Debtor − 175k Stock = +65k) = +65k Profit in Capital!",
    topic: TOPIC,
    difficulty: 'Hard'
  }
];
