import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Depreciation, Provisions, Accruals and Prepayments';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic06: Question[] = [
  {
    id: 201,
    text: "What is 'Depreciation' in financial accounting?",
    options: [
      "Setting aside physical cash in a bank vault to buy a new building",
      "A sudden drop in stock market share prices",
      "The systematic allocation of the depreciable cost of a tangible non-current asset over its estimated useful economic life",
      "Interest charged on bank overdrafts"
    ],
    correctAnswer: 2,
    explanation: "Depreciation allocates an asset's net cost (Cost − Residual Value) as an expense across the accounting periods that benefit from using the asset (Matching Concept); it does NOT create a cash fund.",
    speedTactic: "Depreciation = Non-cash cost allocation over useful life (Matching Concept), NOT a cash reserve!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 202,
    text: "Which tangible fixed asset is normally NOT depreciated under standard accounting rules?",
    options: [
      "Delivery trucks",
      "Office computers",
      "Factory generators",
      "Freehold Land (excluding quarries/mines with depleting minerals)"
    ],
    correctAnswer: 3,
    explanation: "Freehold land generally has an indefinite useful life and does not wear out with normal business use, unlike buildings, vehicles, or machinery.",
    speedTactic: "Freehold Land = Unlimited useful life -> NOT depreciated!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 203,
    text: "A printing machine is bought for ₦1,200,000 with an estimated useful life of 5 years and a salvage (residual) value of ₦200,000. Calculate annual depreciation using the Straight-Line Method:",
    options: [
      "₦200,000",
      "₦240,000",
      "₦280,000",
      "₦150,000"
    ],
    correctAnswer: 0,
    explanation: "Straight-Line Annual Depreciation = (Cost − Residual Value) / Useful Life = (₦1,200,000 − ₦200,000) / 5 = ₦1,000,000 / 5 = ₦200,000 per year.",
    speedTactic: "Straight-Line = (Cost − Scrap) ÷ Years = (1,200k − 200k) ÷ 5 = 200k/yr!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 204,
    text: "Using the Reducing Balance (Diminishing Balance) Method at 20% per annum, what is the depreciation charge in YEAR 2 on a delivery van costing ₦2,500,000 (no scrap adjustment)?",
    options: [
      "₦500,000",
      "₦400,000",
      "₦320,000",
      "₦450,000"
    ],
    correctAnswer: 1,
    explanation: "Year 1 Depreciation = 20% × ₦2,500,000 = ₦500,000 -> Year 1 closing NBV = ₦2,000,000. Year 2 Depreciation = 20% × ₦2,000,000 = ₦400,000!",
    speedTactic: "Reducing Balance: Yr1 = 20% × 2.5m = 500k (NBV 2.0m); Yr2 = 20% × 2.0m = 400k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 205,
    text: "Why is the Reducing Balance Method particularly logical for assets like motor vehicles and laptops?",
    options: [
      "It keeps annual charges strictly identical every year",
      "It ignores residual value completely",
      "It reduces the asset to zero in Year 2",
      "Higher depreciation in early years offsets lower initial repair bills, while lower depreciation in later years offsets rising maintenance costs—smoothing total annual usage cost"
    ],
    correctAnswer: 3,
    explanation: "As vehicles/computers age, maintenance repairs rise while depreciation falls, keeping combined ownership + maintenance expenses fairly steady.",
    speedTactic: "Early high dep + low repairs ≈ Later low dep + high repairs -> Reducing Balance!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 206,
    text: "Under the 'Units of Production / Machine Hour' depreciation method, a tractor costing ₦6,000,000 (scrap ₦600,000) is expected to run 9,000 hours total. If it works 1,500 hours in 2026, what is 2026 depreciation?",
    options: [
      "₦900,000",
      "₦1,000,000",
      "₦800,000",
      "₦600,000"
    ],
    correctAnswer: 0,
    explanation: "Rate per hour = (6,000,000 − 600,000) / 9,000 = ₦5,400,000 / 9,000 = ₦600/hr. 2026 Depreciation = 1,500 hrs × ₦600 = ₦900,000.",
    speedTactic: "Dep/hr = (6m − 0.6m)/9,000 = ₦600/hr -> × 1,500 hrs = 900k!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 207,
    text: "When a business maintains a separate 'Provision (Accumulated) for Depreciation Account', what double entry records the annual depreciation charge?",
    options: [
      "Dr Asset Cost Account; Cr Bank Account",
      "Dr Profit or Loss (Depreciation Expense); Cr Provision for Depreciation Account",
      "Dr Provision for Depreciation; Cr Profit or Loss",
      "Dr Cash; Cr Asset Cost Account"
    ],
    correctAnswer: 1,
    explanation: "Keeping Historical Cost intact on the Asset Account, annual depreciation debits P&L Expense and credits Accumulated/Provision for Depreciation.",
    speedTactic: "Annual Depreciation Entry: DR P&L Expense | CR Provision for Depreciation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 208,
    text: "A company bought equipment on 1 Jan 2023 for ₦800,000 and depreciated it at 15% p.a. Straight-Line (zero scrap). On 31 Dec 2025 (after 3 full years), it sells the equipment for ₦510,000. Calculate Profit or Loss on Disposal:",
    options: [
      "Loss on disposal ₦70,000",
      "Profit on disposal ₦110,000",
      "Profit on disposal ₦70,000",
      "Loss on disposal ₦290,000"
    ],
    correctAnswer: 2,
    explanation: "Annual Dep = 15% × ₦800,000 = ₦120,000. 3-year Accumulated Dep = 3 × ₦120,000 = ₦360,000. Net Book Value at sale = 800k − 360k = ₦440,000. Proceeds (510k) − NBV (440k) = +₦70,000 Profit on Disposal!",
    speedTactic: "3 yrs dep = 3 × 120k = 360k -> NBV = 800 − 360 = 440k; Sold 510k − 440k = 70k Profit!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 209,
    text: "What happens in the Asset Disposal Account when Proceeds from selling an old van are LESS than its Net Book Value?",
    options: [
      "A Loss on Disposal arises, transferred by Crediting Disposal Account and Debiting Profit or Loss Account",
      "A Profit on Disposal is credited to P&L",
      "Capital increases",
      "Purchases decreases"
    ],
    correctAnswer: 0,
    explanation: "Disposal A/c: Debit Cost, Credit Accumulated Dep and Cash Proceeds. If Cost > (Accum Dep + Proceeds), the shortfall is a Loss on Disposal debited to P&L.",
    speedTactic: "Proceeds < NBV -> Loss on Disposal (DR P&L, CR Disposal A/c)!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 210,
    text: "Which cause of depreciation explains why a perfectly working 2020 office computer drops sharply in economic value as 2026 AI-ready systems enter the market?",
    options: [
      "Physical wear and tear",
      "Obsolescence (technological change or fashion shift)",
      "Depletion of minerals",
      "Passage of lease time"
    ],
    correctAnswer: 1,
    explanation: "Causes of depreciation include Physical Wear & Tear, Passage of Time (leases/patents), Depletion (mines/oil wells), and Obsolescence (newer technology making old assets uneconomical).",
    speedTactic: "Outdated by newer tech/inventions = Obsolescence!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 211,
    text: "What is the accounting term for writing down wasting natural assets such as coal mines, oil wells, and timber concessions?",
    options: [
      "Appreciation",
      "Revaluation surplus",
      "Depletion (Amortization of wasting assets)",
      "Imprest adjustment"
    ],
    correctAnswer: 2,
    explanation: "Tangible physical extraction reduces natural resource reserves through Depletion; intangible assets (patents/copyrights) undergo Amortization.",
    speedTactic: "Tangible machines -> Depreciation; Mines/Oil -> Depletion; Patents/Intangibles -> Amortization!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 212,
    text: "Under the 'Revaluation Method' of depreciation (often used for loose tools), opening loose tools = ₦45,000, purchases during the year = ₦25,000, and closing valuation = ₦52,000. What is the depreciation charge?",
    options: [
      "₦25,000",
      "₦20,000",
      "₦7,000",
      "₦18,000"
    ],
    correctAnswer: 3,
    explanation: "Revaluation Depreciation = Opening Value (₦45,000) + Additions (₦25,000) − Closing Valuation (₦52,000) = ₦18,000.",
    speedTactic: "Loose Tools Dep = Open + Bought − Close = 45 + 25 − 52 = 18k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 213,
    text: "How does a 'Bad Debt' differ from a 'Provision for Doubtful Debts'?",
    options: [
      "Both mean cash already received",
      "A Bad Debt is an actual confirmed uncollectible debt written off customer accounts, whereas a Provision for Doubtful Debts is a prudent estimate of potential future uncollectible accounts",
      "Bad debts are Current Assets while Provisions are Fixed Assets",
      "There is zero difference"
    ],
    correctAnswer: 1,
    explanation: "Confirmed bankrupt/untraceable debtors are written off directly (Dr Bad Debts, Cr Debtor); unknown future defaults are estimated prudently via Provision for Doubtful Debts.",
    speedTactic: "Bad Debt = Confirmed loss written off; Provision = Estimated cushion against future defaults!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 214,
    text: "At year-end, Trade Debtors stand at ₦420,000 BEFORE writing off a confirmed bad debt of ₦20,000. Management maintains a Provision for Doubtful Debts at 5% of remaining good debtors. What is the Closing Provision?",
    options: [
      "₦21,000",
      "₦40,000",
      "₦20,000",
      "₦19,000"
    ],
    correctAnswer: 2,
    explanation: "ALWAYS deduct confirmed Bad Debts FIRST! Remaining Debtors = ₦420,000 − ₦20,000 = ₦400,000. Closing Provision = 5% × ₦400,000 = ₦20,000.",
    speedTactic: "Rule: Subtract new Bad Debts FIRST (420 − 20 = 400k), THEN take 5% = 20k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 215,
    text: "Continuing from Q214: If the Opening Provision for Doubtful Debts brought forward at start of the year was ₦14,000 and the required Closing Provision is ₦20,000, what goes into Profit or Loss for the provision adjustment?",
    options: [
      "Credit P&L with ₦20,000",
      "Credit P&L with ₦6,000",
      "Debit P&L with ₦34,000",
      "Debit P&L (Expense) with ONLY the increase of ₦6,000 (₦20,000 − ₦14,000)"
    ],
    correctAnswer: 3,
    explanation: "Only the CHANGE in provision affects P&L: an increase (₦14k -> ₦20k = +₦6k) is an Expense debited to P&L; a decrease is Income credited to P&L. The full Closing Provision (₦20k) is deducted from Debtors on the Balance Sheet.",
    speedTactic: "P&L takes ONLY the CHANGE (20k − 14k = +6k Expense); Balance Sheet deducts FULL Closing 20k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 216,
    text: "Suppose Opening Provision for Doubtful Debts was ₦25,000, and at year-end Closing Debtors shrink so required Closing Provision drops to ₦18,000. How is the ₦7,000 reduction treated in P&L?",
    options: [
      "Credited to Profit or Loss as a gain/income reduction in expense of ₦7,000",
      "Debited as an expense of ₦7,000",
      "Added to Debtors on the Balance Sheet",
      "Ignored completely"
    ],
    correctAnswer: 0,
    explanation: "When required provision falls from ₦25k to ₦18k, releasing ₦7k excess allowance credits Profit or Loss (increasing Net Profit).",
    speedTactic: "Provision drops (25k -> 18k) = 7k Gain CREDITED to P&L!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 217,
    text: "How is 'Provision for Discounts Allowable' calculated when a firm already holds a 5% Provision for Doubtful Debts on ₦400,000 remaining debtors and provides 2% for cash discounts?",
    options: [
      "2% of ₦400,000 = ₦8,000",
      "7% of ₦400,000 = ₦28,000",
      "2% of Net Collectibles after doubtful debts = 2% of (₦400,000 − ₦20,000) = 2% of ₦380,000 = ₦7,600",
      "2% of ₦20,000 = ₦400"
    ],
    correctAnswer: 2,
    explanation: "Discounts are only claimed by good debtors who actually pay—so compute Provision for Discounts Allowable on Net Debtors AFTER deducting Bad Debts AND Provision for Doubtful Debts!",
    speedTactic: "Discount Provision = % × (Debtors − Bad Debts − Doubtful Provision)!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 218,
    text: "On 1 April 2026, a company pays ₦360,000 for 12 months' fire insurance covering 1 April 2026 to 31 March 2027. If the company's financial year ends 31 December 2026, what are the Expense in P&L and the Prepayment on the Balance Sheet?",
    options: [
      "P&L Expense ₦360,000; Prepayment ₦0",
      "P&L Expense ₦180,000; Prepayment ₦180,000",
      "P&L Expense ₦90,000; Current Liability ₦270,000",
      "P&L Expense ₦270,000 (9 months); Current Asset Prepayment ₦90,000 (3 months)"
    ],
    correctAnswer: 3,
    explanation: "Monthly rate = ₦360,000 / 12 = ₦30,000/month. Apr–Dec 2026 = 9 months = ₦270,000 expense in 2026 P&L. Jan–Mar 2027 = 3 months = ₦90,000 Prepaid Insurance (Current Asset).",
    speedTactic: "₦30k/mo × 9 mos (Apr–Dec) = 270k P&L; × 3 mos (Jan–Mar) = 90k Prepaid Asset!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 219,
    text: "Rent Expense paid during 2026 cash book totals ₦450,000. At 1 Jan 2026, Rent Prepaid was ₦50,000; at 31 Dec 2026, Rent Owing (Accrued) is ₦60,000. Calculate total Rent Expense for 2026 P&L:",
    options: [
      "₦560,000",
      "₦440,000",
      "₦460,000",
      "₦340,000"
    ],
    correctAnswer: 0,
    explanation: "Opening prepayment (₦50k) paid last year belongs to 2026 (+₦50k); Cash paid in 2026 (+₦450k); Closing accrual owed for 2026 (+₦60k) -> Total 2026 Rent = 50k + 450k + 60k = ₦560,000!",
    speedTactic: "Expense = Cash Paid(450) + Open Prepay(50) + Close Accrual(60) = 560k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 220,
    text: "Wages paid during 2026 = ₦600,000. At 1 Jan 2026, Wages Accrued (owing from 2025) were ₦45,000; at 31 Dec 2026, Wages Prepaid for Jan 2027 are ₦35,000. What Wages Expense goes to 2026 P&L?",
    options: [
      "₦610,000",
      "₦520,000",
      "₦590,000",
      "₦680,000"
    ],
    correctAnswer: 1,
    explanation: "Cash Paid (₦600k) minus Opening Accrual paid for 2025 (−₦45k) minus Closing Prepayment belonging to 2027 (−₦35k) = ₦520,000!",
    speedTactic: "600k − Open Accrual(45k) − Close Prepay(35k) = 520k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 221,
    text: "What distinguishes a 'Provision' from a 'Reserve' under IFRS / company accounting?",
    options: [
      "Provisions come from net profit after tax while reserves are expenses",
      "Both reduce Gross Profit",
      "Reserves reduce liabilities",
      "A Provision is a charge against profit for a known liability/asset loss whose exact amount or timing is estimated (e.g., Depreciation, Doubtful Debts), whereas a Reserve is an appropriation of divisible profits retained in equity"
    ],
    correctAnswer: 3,
    explanation: "Provisions (expenses/contra-assets) must be charged even if the firm makes a loss; Reserves (General Reserve, Retained Earnings) are set aside ONLY out of after-tax profits inside Shareholders' Equity.",
    speedTactic: "Provision = Charge AGAINST Profit (mandatory); Reserve = Appropriation OUT of Profit (Equity)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 222,
    text: "Which of the following is a 'Capital Reserve' rather than a 'Revenue Reserve'?",
    options: [
      "Share Premium Account and Asset Revaluation Reserve",
      "General Reserve",
      "Retained Earnings (Unappropriated Profit)",
      "Dividend Equalization Reserve"
    ],
    correctAnswer: 0,
    explanation: "Revenue reserves (General Reserve, Retained Profit) arise from normal trading profits and can fund cash dividends; Capital reserves (Share Premium, Revaluation Surplus) cannot ordinarily be distributed as cash dividends.",
    speedTactic: "Capital Reserves (NOT for cash dividend): Share Premium & Revaluation Reserve!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 223,
    text: "Commission Receivable income collected in cash during 2026 = ₦140,000. At 1 Jan 2026, Commission Received in Advance was ₦20,000; at 31 Dec 2026, Commission Owing to us is ₦30,000. What Commission Income is credited to 2026 P&L?",
    options: [
      "₦150,000",
      "₦190,000",
      "₦130,000",
      "₦90,000"
    ],
    correctAnswer: 1,
    explanation: "Opening Advance (₦20k) was earned in 2026 (+20k) + Cash collected (+140k) + Closing Receivable earned in 2026 (+30k) = ₦190,000!",
    speedTactic: "Income Earned = Cash(140) + Open Advance(20) + Close Receivable(30) = 190k!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 224,
    text: "How are 'Accrued Expenses' and 'Prepaid Expenses' respectively shown in a Statement of Financial Position?",
    options: [
      "Accrued Expenses = Current Asset; Prepaid Expenses = Current Liability",
      "Both under Non-Current Assets",
      "Accrued Expenses = Current Liability; Prepaid Expenses = Current Asset",
      "Both deducted from Capital"
    ],
    correctAnswer: 2,
    explanation: "Accrued (unpaid) expenses are short-term debts owed (Current Liability); Prepaid expenses are unused benefits paid ahead (Current Asset).",
    speedTactic: "Accrued Expense = Liability; Prepaid Expense = Asset!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 225,
    text: "A delivery van costing ₦3,000,000 has Accumulated Depreciation of ₦1,800,000. It is traded in (part-exchanged) at an agreed trade-in allowance of ₦1,350,000 towards a new van priced at ₦4,200,000. What happened on disposal of the old van, and how much cash balance is paid?",
    options: [
      "Profit on Disposal ₦150,000; Cash paid ₦2,850,000",
      "Loss ₦150,000; Cash paid ₦4,200,000",
      "Profit ₦350,000; Cash paid ₦2,850,000",
      "Loss ₦150,000; Cash paid ₦2,850,000"
    ],
    correctAnswer: 0,
    explanation: "Old Van NBV = 3,000k − 1,800k = ₦1,200,000. Trade-in Value (1,350k) − NBV (1,200k) = +₦150,000 Profit on Disposal. Cash paid = 4,200k − 1,350k = ₦2,850,000!",
    speedTactic: "NBV 1.2m vs Trade-in 1.35m = 150k Profit; Cash = 4.2m − 1.35m = 2.85m!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 226,
    text: "What happens to reported Net Profit if a firm omits an end-of-year Accrued Electricity Expense of ₦45,000?",
    options: [
      "Net Profit is understated by ₦45,000",
      "Net Profit is OVERSTATED by ₦45,000 and Current Liabilities are understated by ₦45,000",
      "Net Profit is unaffected",
      "Current Assets are overstated by ₦45,000"
    ],
    correctAnswer: 1,
    explanation: "Leaving out a period expense lowers total expenses by ₦45k, artificially inflating Net Profit by ₦45k while understating Current Liabilities.",
    speedTactic: "Omit Accrued Expense -> Expenses too low -> Profit OVERSTATED & Liabilities UNDERSTATED!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 227,
    text: "Conversely, if an accountant FORGETS to adjust for ₦30,000 of Prepaid Insurance inside an Insurance Expense account of ₦120,000, what happens to Net Profit?",
    options: [
      "Net Profit is overstated by ₦30,000",
      "Liabilities are overstated",
      "Net Profit is UNDERSTATED by ₦30,000 (and Current Assets understated by ₦30,000)",
      "Gross Profit rises"
    ],
    correctAnswer: 2,
    explanation: "Charging full ₦120k instead of ₦90k overstates expenses by ₦30k, pulling Net Profit down by ₦30k while omitting the ₦30k Current Asset.",
    speedTactic: "Forget Prepaid Expense -> Expenses too high -> Profit UNDERSTATED!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 228,
    text: "When an asset is purchased mid-year on 1 July 2026 for ₦1,000,000 and the company's policy is Straight-Line 20% p.a. calculated strictly on a time-apportioned (pro-rata) basis for year ending 31 December 2026, what is 2026 depreciation?",
    options: [
      "₦200,000",
      "₦150,000",
      "₦50,000",
      "₦100,000"
    ],
    correctAnswer: 3,
    explanation: "From 1 July to 31 December 2026 is 6 months (0.5 year): 20% × ₦1,000,000 × (6/12) = ₦100,000.",
    speedTactic: "Pro-rata 6 months (Jul–Dec): 20% × 1m × 6/12 = 100k!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 229,
    text: "What is a 'Secret Reserve' and why does modern IFRS prohibit creating it?",
    options: [
      "A reserve saved in a secret Swiss bank account",
      "A hidden understatement of net assets/profits (e.g., excessive depreciation or omitting assets) that misleads shareholders about true company value",
      "Share Premium Reserve",
      "Statutory Bank Reserve"
    ],
    correctAnswer: 1,
    explanation: "Deliberately over-depreciating or suppressing asset values creates undisclosed equity (Secret Reserve), violating True and Fair View / Faithful Representation.",
    speedTactic: "Secret Reserve = Hidden understatement of assets/profit -> Banned by IFRS True & Fair View!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 230,
    text: "What journal entry is passed when a Bad Debt of ₦18,000 is written off directly in the books?",
    options: [
      "Dr Customer Account ₦18,000; Cr Bad Debts ₦18,000",
      "Dr Cash ₦18,000; Cr Bad Debts ₦18,000",
      "Dr Bad Debts Expense ₦18,000; Cr Customer Account (Debtors) ₦18,000",
      "Dr Provision for Doubtful Debts ₦18,000; Cr Sales ₦18,000"
    ],
    correctAnswer: 2,
    explanation: "Writing off a bad debt eliminates the debtor asset (Credit Customer) and recognizes the loss (Debit Bad Debts Expense -> P&L).",
    speedTactic: "Write off Bad Debt: DR Bad Debts Expense | CR Debtor Account!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 231,
    text: "Under the 'Sum-of-the-Years'-Digits' depreciation method, an asset costing ₦1,100,000 (salvage ₦100,000) has a 4-year useful life. What is Year 1 depreciation?",
    options: [
      "₦250,000",
      "₦200,000",
      "₦300,000",
      "₦400,000"
    ],
    correctAnswer: 3,
    explanation: "Sum of digits = 1 + 2 + 3 + 4 = 10. Depreciable cost = 1,100k − 100k = ₦1,000,000. Year 1 fraction = 4/10 × ₦1,000,000 = ₦400,000.",
    speedTactic: "Sum digits 1+2+3+4 = 10; Yr1 = 4/10 × (1,100k − 100k) = 400k!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 232,
    text: "Which entry removes the historical cost of a disposed machine from the Machinery Cost Account into the Disposal Account?",
    options: [
      "Dr Asset Disposal Account; Cr Machinery Cost Account",
      "Dr Machinery Cost; Cr Disposal",
      "Dr Bank; Cr Machinery Cost",
      "Dr P&L; Cr Machinery Cost"
    ],
    correctAnswer: 0,
    explanation: "Machinery Cost has a Debit balance, so to remove the sold machine's cost we Credit Machinery Cost and Debit Asset Disposal Account.",
    speedTactic: "Step 1 of Disposal: DR Disposal A/c | CR Asset Cost A/c!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 233,
    text: "Which entry transfers the Accumulated Depreciation of that disposed machine into the Disposal Account?",
    options: [
      "Dr Disposal Account; Cr Provision for Depreciation",
      "Dr Cash; Cr Provision for Depreciation",
      "Dr Provision for Depreciation Account; Cr Asset Disposal Account",
      "Dr Depreciation Expense; Cr Bank"
    ],
    correctAnswer: 2,
    explanation: "Provision for Depreciation carries a Credit balance; to clear the sold machine's accumulated depreciation we Debit Provision for Depreciation and Credit Asset Disposal Account.",
    speedTactic: "Step 2 of Disposal: DR Provision for Depreciation | CR Disposal A/c!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 234,
    text: "Why is it inaccurate to say 'Depreciation provides cash to replace old assets'?",
    options: [
      "Because depreciation increases profit",
      "Because banks confiscate depreciation",
      "Because fixed assets never need replacing",
      "Because depreciation is purely an internal bookkeeping charge that involves zero cash outflow and locks away zero ring-fenced cash unless funds are separately invested"
    ],
    correctAnswer: 3,
    explanation: "Charging depreciation retains profit from excessive dividend payouts, yet unless cash is actually placed in a sinking fund investment, the firm may still lack liquid cash at replacement date.",
    speedTactic: "Depreciation reduces Profit, NOT Cash! To guarantee replacement cash, use a Sinking Fund investment!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 235,
    text: "A 10-year leasehold warehouse acquired for ₦5,000,000 must return to the landlord at zero value after 10 years. Using the Straight-Line (Fixed Installment) method, what is its carrying value at the end of Year 4?",
    options: [
      "₦3,000,000",
      "₦2,000,000",
      "₦4,500,000",
      "₦2,500,000"
    ],
    correctAnswer: 0,
    explanation: "Annual amortization = ₦5,000,000 / 10 = ₦500,000/yr. After 4 years, accumulated amortization = ₦2,000,000 -> Carrying Value = 5m − 2m = ₦3,000,000.",
    speedTactic: "500k/yr × 4 yrs = 2m written off -> 5m − 2m = 3m remaining!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 236,
    text: "Which accounting concept justifies making a Provision for Doubtful Debts at year-end?",
    options: [
      "Historical Cost Concept",
      "Prudence (Conservatism) and Matching Concepts",
      "Money Measurement Concept",
      "Entity Concept"
    ],
    correctAnswer: 1,
    explanation: "Prudence avoids overstating Debtors on the Balance Sheet, while Matching aligns expected bad debt losses with the same period's credit sales.",
    speedTactic: "Provision for Doubtful Debts = Prudence + Matching!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 237,
    text: "A company writes off Bad Debts of ₦15,000 during the year, writes off another ₦10,000 at year-end, and changes Provision for Doubtful Debts from ₦18,000 (opening) to ₦24,000 (closing). What TOTAL charge for Bad & Doubtful Debts hits P&L?",
    options: [
      "₦25,000",
      "₦24,000",
      "₦49,000",
      "₦31,000"
    ],
    correctAnswer: 3,
    explanation: "Total Bad Debts = 15k + 10k = ₦25,000. Increase in Provision = 24k − 18k = ₦6,000. Total P&L Charge = 25k + 6k = ₦31,000!",
    speedTactic: "P&L = Total Bad Debts (25k) + Change in Provision (+6k) = 31k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 238,
    text: "Which statement explains why 'Appreciation' (market price rise) of Freehold Land is normally NOT credited to the Trading or Profit & Loss Account as distributable profit?",
    options: [
      "Under the Realization and Prudence Concepts, unrealized holding gains on non-current assets kept for use are credited to a Revaluation Reserve (Other Comprehensive Income), not trading P&L",
      "Land prices can never rise",
      "It violates double entry",
      "It must be credited to Cash"
    ],
    correctAnswer: 0,
    explanation: "Revaluing land upward creates a non-distributable Revaluation Reserve in Equity—preventing firms from paying cash dividends out of unsold paper gains.",
    speedTactic: "Land upward revaluation -> Credit Revaluation Reserve (Equity), NOT P&L cash profit!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 239,
    text: "Under the 'Annuity Method' of depreciation, why does the annual charge stay higher than straight-line division of original cost?",
    options: [
      "Because it ignores useful life",
      "Because it treats the asset purchase as an investment earning notional interest on the diminishing balance each year before writing off equal combined installments",
      "Because scrap value is added twice",
      "Because it applies to inventory"
    ],
    correctAnswer: 1,
    explanation: "The Annuity Method charges notional interest on capital locked up in high-value leases (Dr Asset, Cr Interest) and deducts constant annuity depreciation.",
    speedTactic: "Annuity Method = Equal annual depreciation factoring in notional interest on locked-up capital!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 240,
    text: "On 31 December 2026, a firm's Insurance Expense ledger has Debit postings of ₦180,000 paid during the year and includes ₦30,000 paid for Jan–Mar 2027. After year-end adjusting entries, what Balance b/d appears in the Insurance Account on 1 January 2027?",
    options: [
      "Credit Balance b/d ₦30,000",
      "Zero balance",
      "Debit Balance b/d ₦30,000 (opening prepayment asset for 2027)",
      "Debit Balance b/d ₦150,000"
    ],
    correctAnswer: 2,
    explanation: "₦150,000 closes to 2026 P&L, leaving ₦30,000 carried down on Credit and brought down on 1 Jan 2027 as a Debit Balance b/d (Prepaid Asset ready to become 2027 expense).",
    speedTactic: "Prepayment carried into new year = Opening DEBIT Balance b/d (₦30k); Accrual = Opening CREDIT Balance b/d!",
    topic: TOPIC,
    difficulty: 'Medium'
  }
];
