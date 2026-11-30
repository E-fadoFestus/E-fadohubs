import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Ledger, Trial Balance, Errors and Correction';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic03: Question[] = [
  {
    id: 81,
    text: "Under the classification of ledger accounts, how are 'Personal Accounts' distinguished from 'Impersonal Accounts'?",
    options: [
      "Personal accounts belong to named individuals/firms (Debtors, Creditors, Capital, Drawings), while Impersonal accounts divide into Real (tangible assets) and Nominal (expenses, revenues, gains)",
      "Personal accounts track machinery while impersonal accounts track debtors",
      "Personal accounts never appear in a Trial Balance",
      "Impersonal accounts belong exclusively to the owner"
    ],
    correctAnswer: 0,
    explanation: "Ledgers split into Personal Accounts (people/entities + Capital/Drawings) and Impersonal Accounts (Real Accounts for physical property + Nominal Accounts for income/expenses).",
    speedTactic: "Personal = People/Firms/Capital/Drawings; Real = Physical Assets; Nominal = Expenses & Revenues!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 82,
    text: "Which classic golden rule applies when posting transactions to 'Nominal Accounts'?",
    options: [
      "Debit the giver, Credit the receiver",
      "Debit all expenses and losses, Credit all incomes and gains",
      "Debit what goes out, Credit what comes in",
      "Credit all expenses, Debit all revenues"
    ],
    correctAnswer: 1,
    explanation: "Golden Rules: Personal (Dr receiver, Cr giver); Real (Dr what comes in, Cr what goes out); Nominal (Dr expenses/losses, Cr incomes/gains).",
    speedTactic: "Nominal Rule: DR Expenses & Losses | CR Incomes & Gains!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 83,
    text: "Which of the following is classified as a 'Real Account'?",
    options: [
      "Electricity Expense Account",
      "Zainab Enterprises (Debtor) Account",
      "Plant and Machinery Account",
      "Rent Received Account"
    ],
    correctAnswer: 2,
    explanation: "Plant and Machinery is a tangible physical asset (Real Account). Electricity and Rent Received are Nominal Accounts; Zainab Enterprises is a Personal Account.",
    speedTactic: "Tangible Property/Equipment/Land/Cash = Real Account!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 84,
    text: "Which accounts normally carry a CREDIT balance in a properly extracted Trial Balance?",
    options: [
      "Purchases, Cash, Drawings, and Equipment",
      "Prepayments, Inventory, and Wages",
      "Returns Inwards, Rent Paid, and Debtors",
      "Sales, Capital, Trade Creditors (Payables), Returns Outwards, and Discount Received"
    ],
    correctAnswer: 3,
    explanation: "Use DEAD CLIC: Debit (Expenses, Assets, Drawings); Credit (Liabilities, Income/Sales, Capital).",
    speedTactic: "DEAD CLIC: Dr = Expenses/Assets/Drawings | Cr = Liabilities/Income/Capital!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 85,
    text: "Why is a Trial Balance prepared at the end of an accounting period?",
    options: [
      "To calculate exact Net Profit without closing stock",
      "To verify the arithmetical accuracy of double-entry ledger postings and provide a summary list of balances for preparing Final Accounts",
      "To replace the Bank Reconciliation Statement",
      "To prove that zero fraud occurred in the firm"
    ],
    correctAnswer: 1,
    explanation: "An agreeing Trial Balance tests whether Debit totals equal Credit totals across all ledgers, though certain hidden errors can still slip past.",
    speedTactic: "Trial Balance tests ARITHMETICAL equality (Dr = Cr), NOT absolute freedom from all errors!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 86,
    text: "A bookkeeper completely forgets to record a ₦45,000 cash receipt from a customer anywhere in the books. Which type of error occurred, and does the Trial Balance still agree?",
    options: [
      "Error of Commission; Trial Balance disagrees",
      "Error of Original Entry; Trial Balance disagrees",
      "Error of Complete Omission; Trial Balance STILL agrees",
      "Compensating Error; Trial Balance disagrees"
    ],
    correctAnswer: 2,
    explanation: "When neither debit nor credit is entered at all (Error of Complete Omission), both sides remain equal so the Trial Balance still balances!",
    speedTactic: "Completely forgotten transaction = Error of Omission (Trial Balance STILL agrees)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 87,
    text: "Goods bought on credit from 'B. Okonkwo' for ₦60,000 are correctly debited to Purchases, but wrongly credited to 'B. Okafor's personal account. What error is this?",
    options: [
      "Error of Principle",
      "Compensating Error",
      "Complete Reversal of Entries",
      "Error of Commission"
    ],
    correctAnswer: 3,
    explanation: "An Error of Commission posts the correct amount to the correct side of the WRONG personal/similar-class account (wrong customer/supplier name).",
    speedTactic: "Right class & right side, WRONG person's name -> Error of Commission!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 88,
    text: "Motor vehicle repairs costing ₦95,000 are wrongly debited to the 'Motor Vehicles Asset Account' instead of Motor Repairs Expense Account. Name this error:",
    options: [
      "Error of Principle",
      "Error of Commission",
      "Error of Omission",
      "Error of Original Entry"
    ],
    correctAnswer: 0,
    explanation: "An Error of Principle violates accounting classification rules—treating a Revenue Expenditure (repairs) as a Capital Asset (or vice versa). Because both are debits, the Trial Balance still agrees!",
    speedTactic: "Wrong ACCOUNT CLASS (Expense <-> Asset) -> Error of Principle!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 89,
    text: "A credit sale of ₦74,000 was misread on the invoice and entered in both the Sales Account and Debtor's Account as ₦47,000. Which error does NOT upset the Trial Balance?",
    options: [
      "Error of Principle",
      "Single-sided posting error",
      "Error of Original Entry (Transposition on source book)",
      "Error of Casting on one side only"
    ],
    correctAnswer: 2,
    explanation: "Using an incorrect figure (₦47k instead of ₦74k) right from the original entry book affects both Debit and Credit equally—so the Trial Balance agrees.",
    speedTactic: "Wrong figure entered on BOTH sides from the start = Error of Original Entry!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 90,
    text: "Cash received from customer Tunde (₦30,000) was mistakenly entered by debiting Tunde ₦30,000 and crediting Cash ₦30,000. What error occurred?",
    options: [
      "Error of Principle",
      "Error of Omission",
      "Compensating Error",
      "Complete Reversal of Entries"
    ],
    correctAnswer: 3,
    explanation: "Both accounts are correct (Cash and Tunde), and the amount is correct, but the Debit and Credit sides are swapped—a Complete Reversal of Entries (Trial Balance still agrees!).",
    speedTactic: "Right accounts, right amount, Debit & Credit SWAPPED = Complete Reversal (to fix, double the amount!)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 91,
    text: "How do you correct the Complete Reversal above (Tunde debited ₦30,000 and Cash credited ₦30,000 instead of Dr Cash ₦30,000 / Cr Tunde ₦30,000)?",
    options: [
      "Dr Cash ₦60,000; Cr Tunde ₦60,000",
      "Dr Cash ₦30,000; Cr Tunde ₦30,000",
      "Dr Suspense ₦30,000; Cr Cash ₦30,000",
      "Dr Tunde ₦60,000; Cr Cash ₦60,000"
    ],
    correctAnswer: 0,
    explanation: "The first ₦30,000 cancels the wrong entry back to zero; the second ₦30,000 puts the correct balance in place—total correction = 2 × ₦30,000 = ₦60,000!",
    speedTactic: "Rule for Complete Reversal fix: Always post DOUBLE the transaction amount (2 × 30k = 60k)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 92,
    text: "Sales Account was undercast (under-added) by ₦12,000, while Rent Expense Account was also accidentally undercast by ₦12,000. Why does the Trial Balance still balance?",
    options: [
      "Error of Principle",
      "Compensating Error (two independent errors of equal value on opposite sides cancel each other out)",
      "Error of Original Entry",
      "Error of Commission"
    ],
    correctAnswer: 1,
    explanation: "Missing ₦12,000 on Credit (Sales) and missing ₦12,000 on Debit (Rent) offset one another exactly—a classic Compensating Error.",
    speedTactic: "Two separate equal errors cancelling on opposite sides = Compensating Error!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 93,
    text: "Which error WILL cause the Debit and Credit columns of a Trial Balance to DISAGREE?",
    options: [
      "Complete omission of a credit purchase",
      "Crediting Supplier Ade instead of Supplier Adebayo",
      "Debiting Stationery instead of Printing Expense",
      "Debiting Purchases ₦25,000 correctly, but posting ₦52,000 to the Supplier's Credit account (single-sided transposition)"
    ],
    correctAnswer: 3,
    explanation: "When Debit (₦25,000) differs from Credit (₦52,000), the Trial Balance goes out of balance by ₦27,000 and requires a Suspense Account.",
    speedTactic: "Unequal Dr vs Cr (single-sided error / overcast / undercast / wrong side only once) -> Trial Balance DISAGREES!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 94,
    text: "Notice the difference between ₦52,000 and ₦25,000 in Question 93 is ₦27,000—which is evenly divisible by 9. In accounting audits, a Trial Balance difference divisible by 9 strongly signals:",
    options: [
      "A transposition error (two adjacent digits swapped, like 25 written as 52)",
      "A missing depreciation charge",
      "Bank fraud",
      "Omitted closing inventory"
    ],
    correctAnswer: 0,
    explanation: "Swapping two adjacent digits always produces a difference equal to 9 × |digit1 − digit2| (e.g., 52 − 25 = 27 = 9 × 3).",
    speedTactic: "Difference divisible by 9 -> Check for swapped digits (Transposition error)!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 95,
    text: "What is the purpose of opening a 'Suspense Account'?",
    options: [
      "To permanently hide bad debts from tax authorities",
      "To temporarily hold the unexplained Trial Balance difference while errors causing disagreement are investigated and cleared",
      "To record employee salaries",
      "To compute Gross Profit"
    ],
    correctAnswer: 1,
    explanation: "A Suspense Account temporarily balances a disagreeing Trial Balance so draft accounts can proceed; once all single-sided errors are corrected via the General Journal, the Suspense Account closes to zero.",
    speedTactic: "Suspense Account = Temporary holding account for Trial Balance differences until fixed!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 96,
    text: "A Trial Balance shows Credit total ₦840,000 and Debit total ₦815,000. On which side is the Suspense Account opened, and for what amount?",
    options: [
      "Credit side ₦25,000",
      "Debit side ₦840,000",
      "Debit side ₦25,000",
      "Credit side ₦1,655,000"
    ],
    correctAnswer: 2,
    explanation: "Debit side is shorter by ₦840,000 − ₦815,000 = ₦25,000, so Suspense Account carries an opening Debit balance of ₦25,000.",
    speedTactic: "Put Suspense on the SHORTER side: Cr 840k > Dr 815k -> Opening Dr Suspense 25k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 97,
    text: "It is later found that the Returns Outwards Day Book was overcast (over-added) by ₦8,000. Which journal entry corrects this error?",
    options: [
      "Dr Returns Outwards ₦8,000; Cr Suspense ₦8,000",
      "Dr Suspense ₦8,000; Cr Returns Outwards ₦8,000",
      "Dr Purchases ₦8,000; Cr Returns Outwards ₦8,000",
      "Dr Returns Inwards ₦8,000; Cr Suspense ₦8,000"
    ],
    correctAnswer: 0,
    explanation: "Returns Outwards is a Credit balance. Since it was overcast (credited ₦8,000 too much), we DEBIT Returns Outwards ₦8,000 to reduce it and CREDIT Suspense ₦8,000.",
    speedTactic: "Returns Outwards is Cr -> Overcast means too much Cr -> Fix by Dr Returns Outwards, Cr Suspense!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 98,
    text: "Discount Allowed of ₦4,500 was correctly credited to the customer's account, but mistakenly posted to the CREDIT side of Discount Allowed Account instead of the Debit side. What journal entry fixes this?",
    options: [
      "Dr Discount Allowed ₦4,500; Cr Suspense ₦4,500",
      "Dr Discount Allowed ₦9,000; Cr Suspense ₦9,000",
      "Dr Suspense ₦9,000; Cr Discount Allowed ₦9,000",
      "Dr Customer ₦9,000; Cr Cash ₦9,000"
    ],
    correctAnswer: 1,
    explanation: "Discount Allowed is an expense (Debit) that was wrongly credited ₦4,500. Debiting ₦4,500 cancels the error and another ₦4,500 records it properly -> Dr Discount Allowed ₦9,000, Cr Suspense ₦9,000.",
    speedTactic: "Posted on WRONG side of one account -> Fix with DOUBLE amount + Suspense!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 99,
    text: "A business buys a computer for office use costing ₦250,000, but wrongly debits the Purchases Account. How does correcting this error affect Net Profit?",
    options: [
      "Reduces Net Profit by ₦250,000",
      "Has zero effect on Net Profit",
      "Increases Net Profit by ₦250,000 (assuming no depreciation change yet)",
      "Doubles Net Profit"
    ],
    correctAnswer: 2,
    explanation: "Correcting entry: Dr Office Equipment ₦250,000, Cr Purchases ₦250,000. Reducing Purchases lowers Cost of Goods Sold, raising Gross and Net Profit by ₦250,000.",
    speedTactic: "Removing asset cost out of Purchases reduces expenses -> Profit INCREASES!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 100,
    text: "Which ledger contains the accounts of individual credit CUSTOMERS (Trade Debtors)?",
    options: [
      "Purchases Ledger (Bought Ledger)",
      "Private Ledger",
      "General (Nominal) Ledger",
      "Sales Ledger (Debtors Ledger)"
    ],
    correctAnswer: 3,
    explanation: "The Sales Ledger houses personal accounts of credit customers; the Purchases Ledger holds credit suppliers; the General Ledger contains assets, liabilities, revenues, and expenses.",
    speedTactic: "Credit Customers = Sales Ledger; Credit Suppliers = Purchases Ledger!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 101,
    text: "Why are Capital, Drawings, and Profit & Loss often placed in a 'Private Ledger' in larger firms?",
    options: [
      "To exclude them from the Balance Sheet",
      "To keep sensitive owner equity, partner salaries, and overall profit figures confidential from junior accounting clerks",
      "Because computers cannot store negative numbers",
      "To avoid paying statutory audits"
    ],
    correctAnswer: 1,
    explanation: "Dividing the ledger improves internal confidentiality so junior clerks handling payables or receivables do not view owners' net worth or executive remuneration.",
    speedTactic: "Private Ledger = Confidential owner Capital, Drawings & P&L!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 102,
    text: "Given these extracted balances: Sales ₦500,000; Purchases ₦300,000; Debtors ₦80,000; Creditors ₦60,000; Cash ₦40,000; Rent Expense ₦50,000; Equipment ₦200,000; Capital ₦?. Assuming the Trial Balance agrees, what is Capital?",
    options: [
      "₦170,000",
      "₦210,000",
      "₦110,000",
      "₦90,000"
    ],
    correctAnswer: 2,
    explanation: "Debits = Purchases (300k) + Debtors (80k) + Cash (40k) + Rent (50k) + Equipment (200k) = ₦670,000. Credits = Sales (500k) + Creditors (60k) + Capital = 560k + Capital. Therefore Capital = 670k − 560k = ₦110,000.",
    speedTactic: "Sum Debits (670k) − Known Credits (500k + 60k = 560k) = Capital 110k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 103,
    text: "Why is 'Closing Stock' normally NOT found inside a pre-adjustment Trial Balance (appearing instead as a footnote)?",
    options: [
      "Stock has no monetary value",
      "Closing stock belongs in the Purchases Ledger",
      "Closing stock is always a liability",
      "Opening Stock is already in the Trial Balance, whereas Closing Stock is determined by physical stocktaking at year-end before Transfer to Trading Account"
    ],
    correctAnswer: 3,
    explanation: "Before closing entries, the Stock account still holds Opening Stock; Closing Stock is counted physically at period-end and adjusted via the Trading Account and Balance Sheet.",
    speedTactic: "Opening Stock = INSIDE Trial Balance; Closing Stock = OUTSIDE (note) until adjustments!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 104,
    text: "However, if 'Closing Stock' DOES appear directly inside the Trial Balance alongside 'Cost of Goods Sold' (Adjusted Purchases), what does that signify?",
    options: [
      "Opening stock and purchases have already been adjusted into Cost of Goods Sold, so Closing Stock goes ONLY to the Balance Sheet (Current Assets) and NOT again into Trading Account",
      "An error occurred",
      "Closing stock must be subtracted twice",
      "It becomes a Current Liability"
    ],
    correctAnswer: 0,
    explanation: "Any balance inside the Trial Balance appears ONCE in Final Accounts (Closing Stock inside TB -> Current Asset only); items outside TB appear TWICE (Trading Cr & Balance Sheet Current Asset).",
    speedTactic: "Inside TB = Post ONCE (Balance Sheet Asset); Outside TB = Post TWICE (Trading Cr + BS Asset)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 105,
    text: "An Electricity Account starts with zero balance, pays ₦18,000 cash in Q1, ₦22,000 by bank in Q2, and ends with ₦7,000 accrued (owing). What total expense goes to Profit or Loss?",
    options: [
      "₦40,000",
      "₦33,000",
      "₦47,000",
      "₦25,000"
    ],
    correctAnswer: 2,
    explanation: "Total incurred = Cash paid (18k + 22k = 40k) + Closing accrual owed for the period (7k) = ₦47,000.",
    speedTactic: "Expense for year = Paid + Closing Accrual = 40k + 7k = 47k!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 106,
    text: "Which account in a debtor's personal ledger normally has a Debit 'Balance b/d' at the start of a new month?",
    options: [
      "A supplier we owe money to",
      "Capital account",
      "Bank overdraft",
      "A credit customer who still owes us money from the previous month"
    ],
    correctAnswer: 3,
    explanation: "Debtors are Assets (Debit balances). A Debit balance b/d on a customer's account indicates how much they owe the business.",
    speedTactic: "Debtor owes US -> Asset -> Debit Balance b/d!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 107,
    text: "A bookkeeper misreads a ₦50,000 credit balance on 'Discount Received Account' and lists it on the DEBIT column of the Trial Balance. By how much will the Trial Balance disagree?",
    options: [
      "₦100,000 (Debit exceeds Credit by ₦100,000)",
      "₦50,000",
      "₦0",
      "₦25,000"
    ],
    correctAnswer: 0,
    explanation: "Omitting ₦50k from Credit lowers Credits by 50k, and putting it on Debit raises Debits by 50k—creating a total gap of 2 × ₦50,000 = ₦100,000!",
    speedTactic: "Listing a balance in the WRONG TB column creates a gap of 2 × Amount = 100k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 108,
    text: "Which step comes FIRST in the standard accounting cycle?",
    options: [
      "Preparing the Statement of Financial Position",
      "Analyzing business transactions from Source Documents and recording them in Books of Original Entry",
      "Balancing the Trial Balance",
      "Computing Closing Reserves"
    ],
    correctAnswer: 1,
    explanation: "Accounting cycle sequence: Source Documents -> Books of Original Entry -> Ledger Posting -> Trial Balance -> Adjustments -> Final Financial Statements.",
    speedTactic: "Cycle: Source Docs -> Day Books -> Ledger -> Trial Balance -> Final Accounts!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 109,
    text: "Payment of ₦15,000 for owner's home electricity bill was mistakenly debited to Business Electricity Expense instead of Drawings. Which journal entry corrects this?",
    options: [
      "Dr Business Electricity ₦15,000; Cr Drawings ₦15,000",
      "Dr Capital ₦15,000; Cr Suspense ₦15,000",
      "Dr Cash ₦15,000; Cr Drawings ₦15,000",
      "Dr Drawings ₦15,000; Cr Business Electricity Expense ₦15,000"
    ],
    correctAnswer: 3,
    explanation: "Personal owner expenses must be charged to Drawings (Dr Drawings) and removed from business expenses (Cr Business Electricity Expense). No Suspense Account is needed because both sides balanced.",
    speedTactic: "Two-sided error -> Fix directly without Suspense: Dr Drawings, Cr Business Expense!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 110,
    text: "When closing nominal accounts at year-end, to which summary account are Salaries, Rent, Insurance, and Bad Debts transferred?",
    options: [
      "Profit or Loss Account (Statement of Profit or Loss)",
      "Purchases Account",
      "Balance Sheet directly",
      "Suspense Account"
    ],
    correctAnswer: 0,
    explanation: "All indirect operating expenses and other revenues close to the Profit or Loss Account at year-end, leaving them at zero to start the next accounting period cleanly.",
    speedTactic: "Operating Expense & Income nominal accounts close into Profit or Loss A/c at year-end!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 111,
    text: "After balancing a supplier's personal account ('Kano Textiles Ltd'), total Credits = ₦420,000 and total Debits (cash paid + returns outwards + discount received) = ₦290,000. What is the closing balance?",
    options: [
      "Debit balance b/d of ₦130,000",
      "Credit balance b/d of ₦130,000 (amount still owed to Kano Textiles Ltd)",
      "Debit balance b/d of ₦710,000",
      "Zero balance"
    ],
    correctAnswer: 1,
    explanation: "Credits (purchases billed by supplier) exceed Debits (payments/returns) by ₦130,000 -> Balance c/d goes on Dr side, giving a Credit Balance b/d of ₦130,000 payable.",
    speedTactic: "Credits > Debits on supplier A/c = We still owe Cr Balance b/d ₦130k!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 112,
    text: "Which error DOES NOT affect the agreement of the Trial Balance?",
    options: [
      "Adding the Sales Day Book ₦1,000 short",
      "Posting Cash received ₦5,000 to Cash Book but forgetting to credit the Customer",
      "Omitting a ₦9,000 cash drawing entirely from both Cash Book and Drawings Account",
      "Leaving out the Bank Overdraft balance when extracting the Trial Balance"
    ],
    correctAnswer: 2,
    explanation: "Complete omission leaves equal debits missing on one side and equal credits missing on the other, so the Trial Balance still balances.",
    speedTactic: "Omission of BOTH sides keeps TB balanced; omitting only ONE side breaks TB!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 113,
    text: "A credit sale of ₦32,000 to Ibrahim was correctly entered in the Sales Day Book, but when posting to Ibrahim's personal account it was accidentally credited instead of debited. How is this corrected?",
    options: [
      "Dr Ibrahim ₦64,000; Cr Suspense ₦64,000",
      "Dr Ibrahim ₦32,000; Cr Suspense ₦32,000",
      "Dr Sales ₦64,000; Cr Ibrahim ₦64,000",
      "Dr Suspense ₦64,000; Cr Ibrahim ₦64,000"
    ],
    correctAnswer: 0,
    explanation: "Sales was rightly credited, so only Ibrahim's side is wrong (Cr 32k instead of Dr 32k). To fix one-sided wrong posting, debit Ibrahim 2 × ₦32,000 = ₦64,000 and credit Suspense ₦64,000.",
    speedTactic: "One-sided wrong-side posting -> Double amount (64k) to fix Ibrahim + Suspense!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 114,
    text: "In double-entry ledger layout, what does a 'T-Account' display on its LEFT and RIGHT sides respectively?",
    options: [
      "Left = Credit; Right = Debit",
      "Left = Debit (Dr); Right = Credit (Cr)",
      "Left = Assets only; Right = Expenses only",
      "Left = Cash; Right = Bank"
    ],
    correctAnswer: 1,
    explanation: "By universal convention, Debit (Dr) always occupies the left-hand side of a T-account and Credit (Cr) occupies the right-hand side.",
    speedTactic: "T-Account: Left = Debit (Dr) | Right = Credit (Cr)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 115,
    text: "Which error was made if Wages of ₦48,000 paid by cheque were correctly credited in the Cash Book, but debited to Rent Expense Account instead of Wages Expense Account?",
    options: [
      "Error of Principle",
      "Error of Original Entry",
      "Error of Commission (wrong nominal expense account within the same class)",
      "Error of Complete Omission"
    ],
    correctAnswer: 2,
    explanation: "Both Wages and Rent are nominal expenses (same class, same side), so charging the wrong expense heading is an Error of Commission (affecting expense breakdown though Net Profit total stays unchanged).",
    speedTactic: "Same class (Expense -> Expense), wrong sub-account -> Error of Commission!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 116,
    text: "What happens to a Suspense Account balance once EVERY error causing the Trial Balance imbalance has been traced and journalized?",
    options: [
      "It transfers into Capital",
      "It moves to Fixed Assets",
      "It turns into Gross Profit",
      "Its Debit and Credit totals become equal and the balance drops to ZERO"
    ],
    correctAnswer: 3,
    explanation: "A Suspense Account is purely temporary; full correction of all single-sided mistakes eliminates its balance completely.",
    speedTactic: "All TB errors fixed -> Suspense Account clears to ZERO!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 117,
    text: "If an unadjusted Trial Balance shows a credit Suspense balance of ₦18,000 that STILL remains unresolved when urgent Final Accounts must be published, how is a small residual Credit Suspense balance treated?",
    options: [
      "Ignored completely",
      "Shown temporarily on the Liabilities side of the Balance Sheet (or as a Debit Suspense on Assets side if Debit balance)",
      "Added to Purchases",
      "Added to Drawings"
    ],
    correctAnswer: 1,
    explanation: "If unresolved at reporting date, a Credit Suspense balance is carried temporarily under Current Liabilities (and a Debit Suspense under Current Assets) until cleared.",
    speedTactic: "Unresolved Suspense on BS: Dr Suspense -> Asset side; Cr Suspense -> Liability side!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 118,
    text: "Which ledger account normally carries a DEBIT balance: Provision for Depreciation, Provision for Doubtful Debts, Sales Returns, or Capital?",
    options: [
      "Provision for Depreciation",
      "Provision for Doubtful Debts",
      "Sales Returns (Returns Inwards)",
      "Capital"
    ],
    correctAnswer: 2,
    explanation: "Provision for Depreciation, Provision for Doubtful Debts, and Capital all have CREDIT balances; Sales Returns (contra-revenue) carries a DEBIT balance.",
    speedTactic: "Sales Returns (Returns Inwards) = Dr balance; Provisions & Capital = Cr balances!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 119,
    text: "Purchase of goods for ₦55,000 was wrongly entered in the Sales Day Book instead of the Purchases Day Book (and posted accordingly). What correction is required?",
    options: [
      "Dr Purchases ₦55,000; Cr Sales ₦55,000",
      "Dr Cash ₦55,000; Cr Sales ₦55,000",
      "Dr Suspense ₦55,000; Cr Purchases ₦55,000",
      "Dr Purchases ₦55,000 AND Dr Sales ₦55,000; Cr Supplier ₦110,000 (to reverse wrong debit to supplier and record credit)"
    ],
    correctAnswer: 3,
    explanation: "Originally Supplier was wrongly Debited ₦55k and Sales Credited ₦55k. To reverse and record properly: Dr Sales ₦55k (removes wrong sale), Dr Purchases ₦55k (records real purchase), and Cr Supplier ₦110k (55k cancels wrong debit + 55k creates liability)!",
    speedTactic: "Purchase treated as Sale -> Dr Sales + Dr Purchases (55k each), Cr Supplier 110k!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 120,
    text: "Which statement accurately summarizes the relationship between the Journal and the Ledger?",
    options: [
      "Transactions are recorded chronologically first in Journals (Books of Original Entry) and then classified analytically by account into the Ledger",
      "Transactions go into the Ledger first and then to the Journal",
      "The Journal is part of the Balance Sheet",
      "Only banks keep ledgers"
    ],
    correctAnswer: 0,
    explanation: "Journals capture transactions in chronological diary order; Ledgers regroup those entries by individual Asset, Liability, Capital, Revenue, or Expense account.",
    speedTactic: "Journal = Chronological first entry; Ledger = Analytical account-by-account home!",
    topic: TOPIC,
    difficulty: 'Easy'
  }
];
