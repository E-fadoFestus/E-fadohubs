import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'JAMB Mixed / Likely Repeated Accounting Questions';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic10: Question[] = [
  {
    id: 361,
    text: "A firm's Sales total ₦1,200,000, Returns Inwards ₦50,000, Opening Stock ₦140,000, Purchases ₦720,000, Returns Outwards ₦30,000, Carriage Inwards ₦20,000, Carriage Outwards ₦35,000, and Closing Stock ₦160,000. Calculate Gross Profit:",
    options: [
      "₦425,000",
      "₦495,000",
      "₦460,000",
      "₦410,000"
    ],
    correctAnswer: 2,
    explanation: "Net Sales = 1,200k − 50k = ₦1,150,000. Net Purchases = 720k − 30k + 20k (Carriage In) = ₦710,000. COGS = 140k + 710k − 160k = ₦690,000. Gross Profit = 1,150k − 690k = ₦460,000! (Carriage Outwards ₦35k belongs in P&L, NOT Trading A/c.)",
    speedTactic: "Ignore Carriage Outwards in GP! NetSales(1,150) − [140 + 720 − 30 + 20 − 160 = 690] = 460k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 362,
    text: "If Operating Expenses (including Carriage Outwards ₦35,000, Salaries ₦180,000, Rent ₦65,000) total ₦280,000 and Discount Received is ₦20,000 on top of the ₦460,000 Gross Profit above, what is Net Profit?",
    options: [
      "₦180,000",
      "₦235,000",
      "₦160,000",
      "₦200,000"
    ],
    correctAnswer: 3,
    explanation: "Net Profit = Gross Profit (₦460,000) + Discount Received (₦20,000) − Operating Expenses (₦280,000) = ₦200,000!",
    speedTactic: "460 + 20 − 280 = 200k Net Profit!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 363,
    text: "Which accounting concept prevents a company from capitalizing ₦2,500 wastepaper baskets as 5-year fixed assets and instead expenses them straight to Stationery?",
    options: [
      "Materiality Concept",
      "Going Concern",
      "Dual Aspect",
      "Entity Concept"
    ],
    correctAnswer: 0,
    explanation: "Under Materiality, insignificant low-cost items that would not influence financial decisions are expensed immediately for practical efficiency.",
    speedTactic: "Small trivial items expensed immediately = Materiality!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 364,
    text: "Recording a credit sale when goods are delivered in December 2026 rather than waiting until the customer transfers cash in January 2027 obeys which concept?",
    options: [
      "Money Measurement",
      "Accrual / Realization Concept",
      "Consistency",
      "Historical Cost"
    ],
    correctAnswer: 1,
    explanation: "Accrual and Realization recognize revenue when earned (goods/risks transferred), irrespective of when cash is collected.",
    speedTactic: "Earn revenue at delivery before cash arrives = Accrual / Realization!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 365,
    text: "Which error will NOT cause the Trial Balance to disagree, even though Net Profit will be distorted?",
    options: [
      "Adding the Sales Day Book ₦5,000 short",
      "Posting ₦30,000 to Cash Book and ₦3,000 to Customer's account",
      "Omitting the Debtors balance from the Trial Balance",
      "Debiting Motor Vehicle Repairs (₦80,000) to the Motor Vehicles Asset Account (Error of Principle)"
    ],
    correctAnswer: 3,
    explanation: "Both Motor Vehicles and Repairs are Debit balances, so Trial Balance totals still agree—yet expenses drop by ₦80k, overstating Net Profit (Error of Principle).",
    speedTactic: "Asset <-> Expense swap = Error of Principle (TB agrees, Profit distorted)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 366,
    text: "Cash paid to creditor Okon (₦45,000) was correctly credited in the Cash Book, but wrongly posted to the CREDIT side of Okon's personal account. What journal entry (with Suspense) fixes it?",
    options: [
      "Dr Okon ₦90,000; Cr Suspense ₦90,000",
      "Dr Okon ₦45,000; Cr Suspense ₦45,000",
      "Dr Suspense ₦90,000; Cr Okon ₦90,000",
      "Dr Cash ₦90,000; Cr Okon ₦90,000"
    ],
    correctAnswer: 0,
    explanation: "Okon should have been Debited ₦45k instead of Credited ₦45k. One-sided wrong-side posting requires DOUBLE amount -> Dr Okon ₦90,000, Cr Suspense ₦90,000!",
    speedTactic: "Wrong side of ONE personal A/c -> Double the amount (2 × 45k = 90k) + Suspense!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 367,
    text: "In a Three-Column Cash Book, which entry represents a 'Contra Entry' requiring 'C' in the folio column?",
    options: [
      "Receiving a cheque from a customer",
      "Withdrawing ₦100,000 cash from the company bank account to replenish the office cash till",
      "Paying electricity bill by online transfer",
      "Allowing a 5% cash discount"
    ],
    correctAnswer: 1,
    explanation: "Withdrawing cash from Bank for office use Debits Cash and Credits Bank—both sides occur inside the Cash Book.",
    speedTactic: "Cash <-> Bank internal transfer = Contra Entry ('C')!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 368,
    text: "A Petty Cash Imprest Float is ₦40,000. During June, petty cash vouchers total ₦29,600. How much cash remains on 30 June, and what cheque restores the imprest on 1 July?",
    options: [
      "Remaining ₦29,600; Cheque ₦10,400",
      "Remaining ₦10,400; Cheque ₦40,000",
      "Remaining ₦10,400; Reimbursement Cheque ₦29,600",
      "Remaining ₦0; Cheque ₦40,000"
    ],
    correctAnswer: 2,
    explanation: "Cash left = ₦40,000 − ₦29,600 = ₦10,400. Reimbursement equals exact amount spent (₦29,600) to bring the float back to ₦40,000.",
    speedTactic: "Imprest Cheque = Exact Vouchers Spent (29,600)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 369,
    text: "Which document is issued by a seller when a customer returns defective merchandise, reducing the customer's debt in the Returns Inwards Book?",
    options: [
      "Credit Note",
      "Debit Note",
      "Pro-Forma Invoice",
      "Paying-In Slip"
    ],
    correctAnswer: 0,
    explanation: "A Credit Note notifies the buyer that their account has been credited (reduced) for returned goods or overcharges.",
    speedTactic: "Goods Returned by Buyer / Overcharge -> Credit Note!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 370,
    text: "A firm's unadjusted Cash Book shows a Debit balance of ₦310,000. The Bank Statement reveals unrecorded Bank Charges ₦6,000, Direct Debit water bill ₦14,000, and a Direct Credit dividend ₦40,000. Unpresented cheques = ₦55,000; Uncredited cheques = ₦30,000. Find the Bank Statement balance:",
    options: [
      "₦330,000",
      "₦355,000",
      "₦305,000",
      "₦380,000"
    ],
    correctAnswer: 1,
    explanation: "Step 1 Adjusted Cash Book = 310k + 40k − 6k − 14k = ₦330,000. Step 2 Bank Statement = Adjusted Cash Book (330k) + Unpresented (55k) − Uncredited (30k) = ₦355,000!",
    speedTactic: "Adj CB = 310 + 40 − 20 = 330k -> Bank Stmt = 330 + 55 − 30 = 355k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 371,
    text: "In a Sales Ledger Control Account, which combination of items belongs strictly on the CREDIT side?",
    options: [
      "Credit Sales and Dishonoured Cheques",
      "Credit Purchases and Discount Received",
      "Cash received from debtors, Discount Allowed, Returns Inwards, Bad Debts written off, and Set-off (Contra)",
      "Opening Debit Balance"
    ],
    correctAnswer: 2,
    explanation: "Every item reducing amounts owed by credit customers goes on the Credit side of Sales Ledger Control.",
    speedTactic: "Sales Control Cr = Cash + Disc Allowed + Returns In + Bad Debts + Contra!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 372,
    text: "On 1 January 2025, a company buys a machine for ₦2,000,000 and depreciates it at 20% p.a. using the Reducing Balance Method. What is the Net Book Value at 31 December 2026 (after 2 years)?",
    options: [
      "₦1,200,000",
      "₦1,000,000",
      "₦1,600,000",
      "₦1,280,000"
    ],
    correctAnswer: 3,
    explanation: "Year 1 Dep = 20% × ₦2,000,000 = ₦400,000 -> End Yr 1 NBV = ₦1,600,000. Year 2 Dep = 20% × ₦1,600,000 = ₦320,000 -> End Yr 2 NBV = ₦1,600,000 − ₦320,000 = ₦1,280,000!",
    speedTactic: "Shortcut: 2,000k × (0.80)^2 = 2,000k × 0.64 = 1,280k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 373,
    text: "Trade Debtors stand at ₦530,000. A specific debt of ₦30,000 is confirmed bad and must be written off, and Provision for Doubtful Debts is to be maintained at 4% of remaining debtors. Opening Provision was ₦15,000. What total Bad & Doubtful Debts expense hits P&L?",
    options: [
      "₦50,000",
      "₦35,000",
      "₦20,000",
      "₦45,000"
    ],
    correctAnswer: 1,
    explanation: "Remaining good debtors = 530k − 30k = ₦500,000. Required Closing Provision = 4% × ₦500,000 = ₦20,000. Provision increase = 20k − 15k = ₦5,000. Total P&L Expense = Bad Debt (₦30,000) + Provision Increase (₦5,000) = ₦35,000!",
    speedTactic: "Bad Debt(30k) + [4%×(530−30) = 20k − Open 15k = +5k] = 35k P&L Expense!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 374,
    text: "Insurance Expense paid during 2026 = ₦240,000. Opening Insurance Prepaid (1 Jan 2026) was ₦40,000, while Closing Insurance Prepaid (31 Dec 2026) is ₦60,000. What Insurance Expense is charged to 2026 P&L?",
    options: [
      "₦260,000",
      "₦240,000",
      "₦220,000",
      "₦180,000"
    ],
    correctAnswer: 2,
    explanation: "Open Prepay (+40k) + Cash Paid (+240k) − Close Prepay (−60k) = ₦220,000!",
    speedTactic: "Expense = 240 + 40 − 60 = 220k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 375,
    text: "In an Incomplete Records business, Opening Capital = ₦300,000, Closing Capital = ₦440,000, Owner's Drawings = ₦85,000, and Additional Capital injected = ₦60,000. Calculate Net Profit:",
    options: [
      "₦115,000",
      "₦140,000",
      "₦225,000",
      "₦165,000"
    ],
    correctAnswer: 3,
    explanation: "Net Profit = Closing Cap (440k) + Drawings (85k) − Opening Cap (300k) − New Capital (60k) = 525k − 360k = ₦165,000!",
    speedTactic: "440 + 85 − 300 − 60 = 165k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 376,
    text: "A club's Opening Assets (1 Jan) are Clubhouse ₦1,500,000, Equipment ₦300,000, Cash ₦80,000, Subscriptions in Arrears ₦20,000. Opening Liabilities are Bar Creditors ₦75,000 and Subscriptions in Advance ₦25,000. What is the Opening Accumulated Fund?",
    options: [
      "₦1,800,000",
      "₦1,900,000",
      "₦1,780,000",
      "₦2,000,000"
    ],
    correctAnswer: 0,
    explanation: "Total Opening Assets = 1,500k + 300k + 80k + 20k = ₦1,900,000. Total Opening Liabilities = 75k + 25k = ₦100,000. Opening Accumulated Fund = 1,900k − 100k = ₦1,800,000!",
    speedTactic: "Accumulated Fund = Open Assets (1,900k) − Open Liabilities (100k) = 1,800k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 377,
    text: "In a Manufacturing Account, Raw Materials Opening Stock = ₦120,000, Purchases = ₦480,000, Carriage on Raw Materials = ₦25,000, Closing Stock = ₦105,000, Direct Wages = ₦230,000, Royalties = ₦50,000, and Factory Power = ₦90,000. What is PRIME COST?",
    options: [
      "₦890,000",
      "₦750,000",
      "₦800,000",
      "₦520,000"
    ],
    correctAnswer: 2,
    explanation: "Direct Materials Consumed = 120k + 480k + 25k − 105k = ₦520,000. Prime Cost = Direct Materials (520k) + Direct Wages (230k) + Royalties/Direct Expense (50k) = ₦800,000! (Factory Power ₦90k is a Factory Overhead, added AFTER Prime Cost.)",
    speedTactic: "RawMatConsumed(520) + DirectWages(230) + Royalties(50) = 800k Prime Cost (Power is Overhead)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 378,
    text: "In a Partnership WITHOUT any written agreement, Partner A invested ₦4,000,000 and Partner B invested ₦1,000,000 plus gave the firm a ₦1,000,000 loan. Net Profit before loan interest is ₦650,000. How much total return does Partner B receive for the year?",
    options: [
      "₦130,000",
      "₦250,000",
      "₦325,000",
      "₦350,000 (₦50,000 loan interest at 5% + ₦300,000 equal half of remaining profit)"
    ],
    correctAnswer: 3,
    explanation: "Without a Deed: Partner Loan receives 5% p.a. = 5% × ₦1,000,000 = ₦50,000 BEFORE profit split. Remaining Net Profit = 650k − 50k = ₦600,000 shared EQUALLY (₦300,000 each). B receives ₦50k + ₦300k = ₦350,000!",
    speedTactic: "No Deed: Loan Int = 5% × 1m = 50k -> Split remaining 600k 50/50 -> B gets 300k + 50k = 350k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 379,
    text: "Upon Partnership Dissolution, which two items are NEVER transferred into the Realization Account?",
    options: [
      "Cash/Bank balance and Partners' Capital Accounts",
      "Machinery and Inventory",
      "Buildings and Debtors",
      "Goodwill and Furniture"
    ],
    correctAnswer: 0,
    explanation: "Only non-cash assets are closed to Realization; Cash/Bank and Partners' Capital/Loan accounts stay open to receive proceeds and settle claims.",
    speedTactic: "Never put Cash/Bank or Capital Accounts inside Realization A/c!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 380,
    text: "Which statement applies the 'Garner v. Murray' rule accurately during partnership dissolution?",
    options: [
      "An insolvent partner's capital deficiency is shared in profit-sharing ratio",
      "Solvent partners bring in cash for their realization loss, then absorb an insolvent partner's debit capital deficiency in proportion to their LAST AGREED CAPITAL balances",
      "Creditors pay the deficiency",
      "Assets are revalued upward"
    ],
    correctAnswer: 1,
    explanation: "Garner v. Murray allocates the insolvent partner's unpaid capital deficit across solvent partners using their Capital Ratio (fixed or pre-dissolution agreed capital).",
    speedTactic: "Garner v. Murray -> Insolvent partner's deficit shared by solvent partners in CAPITAL RATIO!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 381,
    text: "A Limited Company issues 500,000 Ordinary Shares of ₦1.00 par at ₦1.30 per share. Where is the ₦150,000 excess above par recorded?",
    options: [
      "Credited to Profit or Loss as trading revenue",
      "Debited to Preliminary Expenses",
      "Credited to General Reserve",
      "Credited to Share Premium Account (Capital Reserve inside Shareholders' Equity)"
    ],
    correctAnswer: 3,
    explanation: "Excess proceeds above nominal par value (500,000 × ₦0.30 = ₦150,000) form Share Premium, a statutory non-distributable Capital Reserve.",
    speedTactic: "Issue Price − Par Value -> Share Premium Account (Capital Reserve)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 382,
    text: "Which of the following is a NON-DISTRIBUTABLE Capital Reserve that CANNOT legally be used to pay cash dividends to ordinary shareholders?",
    options: [
      "Share Premium Reserve (and Revaluation Reserve)",
      "Retained Earnings",
      "General Reserve",
      "Revenue Equalization Reserve"
    ],
    correctAnswer: 0,
    explanation: "Capital reserves (Share Premium, Revaluation Reserve, Capital Redemption Reserve) protect creditors by restricting cash dividend payouts.",
    speedTactic: "Cannot pay cash dividends from Share Premium or Revaluation Reserve!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 383,
    text: "Which item appears under 'Financing Activities' in a company's Statement of Cash Flows?",
    options: [
      "Cash collected from credit customers",
      "Proceeds from issuing debentures/shares and cash dividends paid",
      "Cash spent buying new factory equipment",
      "Depreciation added back"
    ],
    correctAnswer: 1,
    explanation: "Financing Activities reflect capital raising and debt/equity servicing: issuing/redeeming shares or loans and paying dividends.",
    speedTactic: "Shares + Loans + Dividends = Financing Activities!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 384,
    text: "Calculate the Acid-Test (Quick) Ratio given: Cash ₦60,000; Bank ₦90,000; Debtors ₦150,000; Inventory ₦220,000; Prepaid Rent ₦30,000; Trade Creditors ₦120,000; Accrued Wages ₦30,000:",
    options: [
      "3.67 : 1",
      "3.00 : 1",
      "2.00 : 1",
      "1.50 : 1"
    ],
    correctAnswer: 2,
    explanation: "Quick Assets exclude Inventory and Prepayments = Cash (60k) + Bank (90k) + Debtors (150k) = ₦300,000. Current Liabilities = Creditors (120k) + Accrued Wages (30k) = ₦150,000. Quick Ratio = 300k / 150k = 2.0 : 1!",
    speedTactic: "Quick Assets (60+90+150 = 300k) ÷ CL (120+30 = 150k) = 2.0 : 1 (exclude Stock & Prepayments)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 385,
    text: "If Gross Profit is ₦300,000, Opening Stock is ₦80,000, Closing Stock is ₦120,000, and Purchases are ₦740,000, what is the Cost of Goods Sold and Rate of Stock Turnover?",
    options: [
      "COGS ₦700,000; Rate of Stock Turnover = 7.0 times",
      "COGS ₦740,000; Turnover 7.4 times",
      "COGS ₦780,000; Turnover 7.8 times",
      "COGS ₦700,000; Turnover 5.8 times"
    ],
    correctAnswer: 0,
    explanation: "COGS = 80k + 740k − 120k = ₦700,000. Average Stock = (80k + 120k) / 2 = ₦100,000. Stock Turnover = 700k / 100k = 7.0 times!",
    speedTactic: "COGS = 80+740−120 = 700k; Avg Stock = 100k -> 700 ÷ 100 = 7 times!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 386,
    text: "A trader buys goods for ₦360,000 and sells ALL of them at a 25% Margin on Selling Price. What is the Selling Price?",
    options: [
      "₦450,000",
      "₦480,000",
      "₦420,000",
      "₦500,000"
    ],
    correctAnswer: 1,
    explanation: "25% (1/4) Margin on Sales = 1/(4−1) = 1/3 Mark-up on Cost! Profit = 1/3 × ₦360,000 = ₦120,000 -> Selling Price = ₦360,000 + ₦120,000 = ₦480,000 (check: 120/480 = 25%)!",
    speedTactic: "1/4 Margin on Sales = 1/3 Mark-up on Cost! 360k + (1/3 × 360k) = 480k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 387,
    text: "In Nigerian Public Sector Accounting, what is the purpose of the 'Treasury Single Account (TSA)'?",
    options: [
      "To let each ministry keep secret commercial bank accounts",
      "To replace Parliament",
      "To pool all federal MDA revenues into one unified account system at the Central Bank of Nigeria for transparency and cash control",
      "To compute manufacturing prime cost"
    ],
    correctAnswer: 2,
    explanation: "TSA centralizes all government cash receipts and balances under CBN oversight, curbing idle balances and revenue diversion.",
    speedTactic: "TSA = Unified CBN revenue pool for all Federal MDAs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 388,
    text: "Which Nigerian government fund receives shared national revenues (like crude oil receipts) for monthly distribution among Federal, State, and Local Governments?",
    options: [
      "Petty Cash Fund",
      "Contingency Fund only",
      "General Reserve",
      "Federation Account"
    ],
    correctAnswer: 3,
    explanation: "Under Section 162 of the Nigerian Constitution, the Federation Account collects distributable national revenues allocated monthly via FAAC.",
    speedTactic: "Three-tier FAAC shared revenue pool = Federation Account!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 389,
    text: "In Cost Accounting, a bakery incurs ₦450,000 Fixed Monthly Costs and ₦350 Variable Cost per cake, selling each cake for ₦650. Calculate the Break-Even Point in cakes:",
    options: [
      "1,000 cakes",
      "1,500 cakes",
      "1,200 cakes",
      "900 cakes"
    ],
    correctAnswer: 1,
    explanation: "Contribution per cake = ₦650 − ₦350 = ₦300. Break-Even Point = ₦450,000 / ₦300 = 1,500 cakes!",
    speedTactic: "BEP = 450,000 ÷ (650 − 350) = 450,000 ÷ 300 = 1,500 cakes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 390,
    text: "Which cost items sum to 'Conversion Cost' in factory cost accounting?",
    options: [
      "Direct Materials + Direct Labour",
      "Sales Commission + Advertising",
      "Direct Labour + Factory Overheads (plus Direct Expenses if any—cost of converting raw materials into finished goods)",
      "Opening Stock + Closing Stock"
    ],
    correctAnswer: 2,
    explanation: "Prime Cost = Direct Materials + Direct Labour + Direct Expenses; Conversion Cost = Direct Labour + Manufacturing Overheads.",
    speedTactic: "Prime = Materials + Labour + Dir Exp; Conversion = Labour + Factory Overheads!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 391,
    text: "Which IFRS inventory valuation rule requires reporting Closing Stock at ₦145,000 when Historical Cost is ₦160,000 and Net Realizable Value is ₦145,000?",
    options: [
      "Always use Historical Cost (₦160,000)",
      "FIFO replacement value",
      "Average of Cost and Selling Price",
      "Lower of Cost and Net Realizable Value (IAS 2 / Prudence Concept)"
    ],
    correctAnswer: 3,
    explanation: "IAS 2 requires valuing inventories at the lower of Cost and NRV so expected losses are recognized immediately without overstating Current Assets.",
    speedTactic: "Lower of Cost (160k) and NRV (145k) = 145k (Prudence / IAS 2)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 392,
    text: "Which account normally appears in a company's Statement of Financial Position under 'Current Liabilities'?",
    options: [
      "Accrued Debenture Interest, Bank Overdraft, and Trade Creditors",
      "Prepaid Insurance",
      "Goodwill",
      "Share Premium"
    ],
    correctAnswer: 0,
    explanation: "Short-term obligations payable within 12 months—trade payables, bank overdrafts, accrued expenses, and current tax payable—belong under Current Liabilities.",
    speedTactic: "Overdraft + Creditors + Accruals + Tax Payable = Current Liabilities!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 393,
    text: "What happens if a Purchases Invoice of ₦90,000 is accidentally entered into BOTH the Purchases Day Book and the supplier's ledger account as ₦9,000?",
    options: [
      "The Trial Balance disagrees by ₦81,000",
      "Cash Book becomes negative",
      "The Trial Balance STILL agrees, because the Error of Original Entry understated both Debit (Purchases) and Credit (Creditor) equally by ₦81,000",
      "Sales are overstated"
    ],
    correctAnswer: 2,
    explanation: "Errors of Original Entry post the same wrong figure to both Debit and Credit, preserving Trial Balance equality while distorting Purchases and Creditors.",
    speedTactic: "Wrong figure on BOTH sides = Error of Original Entry (TB STILL agrees)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 394,
    text: "In Departmental Accounts, how should 'Canteen Subsidy / Staff Medical Expense' totaling ₦360,000 be shared between Department A (24 employees) and Department B (12 employees)?",
    options: [
      "Equally (₦180,000 each)",
      "By stock value",
      "By floor space",
      "By number of staff (2:1 -> Dept A ₦240,000; Dept B ₦120,000)"
    ],
    correctAnswer: 3,
    explanation: "Personnel welfare and canteen costs vary with employee headcount: 24 : 12 = 2 : 1 -> 2/3 × 360k = ₦240,000 and 1/3 × 360k = ₦120,000.",
    speedTactic: "Staff Welfare / Canteen -> Apportion by Headcount (24:12 = 2:1 -> 240k & 120k)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 395,
    text: "A delivery truck bought for ₦4,000,000 has Accumulated Depreciation of ₦2,600,000 when sold for ₦1,650,000 cash. What goes to the Profit or Loss Account on disposal?",
    options: [
      "Profit on Disposal ₦250,000 (Credited to Profit or Loss)",
      "Loss on Disposal ₦250,000",
      "Loss on Disposal ₦2,350,000",
      "Profit on Disposal ₦1,650,000"
    ],
    correctAnswer: 0,
    explanation: "Net Book Value = 4,000k − 2,600k = ₦1,400,000. Cash Proceeds (1,650k) − NBV (1,400k) = +₦250,000 Profit on Disposal!",
    speedTactic: "NBV = 4m − 2.6m = 1.4m; Sold 1.65m -> 250k Gain credited to P&L!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 396,
    text: "What does a 'Capital Expenditure' wrongly treated as 'Revenue Expenditure' (e.g., new factory roof extension debited to Repairs) do to Profit and Assets?",
    options: [
      "Overstates Profit and Assets",
      "Understates Net Profit and understates Non-Current Assets",
      "Has zero effect on Profit",
      "Overstates Liabilities"
    ],
    correctAnswer: 1,
    explanation: "Charging a long-term asset improvement immediately to P&L repairs inflates expenses (pulling Net Profit down) and omits the asset from the Balance Sheet.",
    speedTactic: "CapEx coded as RevEx -> Expenses UP -> Net Profit DOWN & Assets DOWN!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 397,
    text: "Which ledger balance is always a CREDIT balance in a healthy business: Cash in Hand, Discount Allowed, Accumulated Depreciation, or Returns Inwards?",
    options: [
      "Cash in Hand",
      "Returns Inwards",
      "Discount Allowed",
      "Accumulated (Provision for) Depreciation"
    ],
    correctAnswer: 3,
    explanation: "Cash, Discount Allowed (expense), and Returns Inwards (contra-revenue) carry Debit balances; Accumulated Depreciation is a contra-asset carrying a Credit balance.",
    speedTactic: "Accumulated Depreciation = Contra-Asset -> CREDIT balance!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 398,
    text: "In an Analytical Petty Cash Book, why does the Petty Cashier draw only the exact amount spent during the month at replenishment?",
    options: [
      "To maintain the fixed Imprest Float intact every period—ensuring tight cash security and effortless voucher reconciliation",
      "Because banks refuse round figures",
      "To understate expenses",
      "To convert revenue into capital"
    ],
    correctAnswer: 0,
    explanation: "At every audit check, Remaining Cash + Paid Vouchers must equal the fixed Imprest Float, curbing unauthorized hoarding or theft.",
    speedTactic: "Imprest Rule: Cash on hand + Signed Vouchers = Constant Float!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 399,
    text: "Which double entry accurately records a Bad Debt of ₦25,000 RECOVERED later in cash after it had previously been written off in an earlier year?",
    options: [
      "Dr Bad Debts Expense ₦25,000; Cr Cash ₦25,000",
      "Dr Cash/Bank ₦25,000; Cr Bad Debts Recovered Account ₦25,000 (which credits Profit or Loss)",
      "Dr Debtors ₦25,000; Cr Sales ₦25,000",
      "Dr Capital ₦25,000; Cr Cash ₦25,000"
    ],
    correctAnswer: 1,
    explanation: "Recovering an already-written-off debt brings unexpected income: Debit Cash/Bank and Credit Bad Debts Recovered (transferred to Credit of Profit or Loss).",
    speedTactic: "Bad Debt Recovered -> DR Cash/Bank | CR Bad Debts Recovered (Income in P&L)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 400,
    text: "In preparing 2026 Final Accounts, a Trial Balance agrees, yet Closing Stock ₦210,000 is noted below the table, Depreciation on Equipment is ₦65,000, and Accrued Salaries are ₦35,000. Which double effect correctly completes the Final Accounts?",
    options: [
      "Ignore notes because the Trial Balance already agreed",
      "Put all three only in the Trading Account",
      "Adjust Closing Stock (+Trading Cr & +Current Asset), Depreciation (+P&L Expense & −Equipment NBV), and Accrued Salaries (+P&L Expense & +Current Liability)",
      "Put all three only under Capital"
    ],
    correctAnswer: 2,
    explanation: "Every year-end adjustment outside the Trial Balance carries a dual impact across Statement of Profit or Loss and Statement of Financial Position, keeping the Balance Sheet perfectly balanced!",
    speedTactic: "Outside-TB Adjustments ALWAYS hit TWICE: once in Trading/P&L and once on Balance Sheet!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
