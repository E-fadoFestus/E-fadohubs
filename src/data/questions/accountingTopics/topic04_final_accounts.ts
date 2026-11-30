import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Final Accounts - Trading, Profit & Loss, Balance Sheet';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic04: Question[] = [
  {
    id: 121,
    text: "What is the primary purpose of preparing a 'Trading Account' for a merchandising business?",
    options: [
      "To measure Net Profit after deducting administrative wages",
      "To calculate Working Capital",
      "To determine Gross Profit or Gross Loss by comparing Net Sales against Cost of Goods Sold",
      "To reconcile cash book and bank balances"
    ],
    correctAnswer: 2,
    explanation: "The Trading section matches Net Sales (Sales minus Returns Inwards) with Cost of Goods Sold to isolate trading margin (Gross Profit).",
    speedTactic: "Trading Account = Net Sales − COGS = Gross Profit (or Gross Loss)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 122,
    text: "How is 'Carriage Inwards' treated in Final Accounts compared to 'Carriage Outwards'?",
    options: [
      "Both are added to Purchases in the Trading Account",
      "Both go straight to the Balance Sheet",
      "Carriage Outwards is deducted from Sales",
      "Carriage Inwards is added to Purchases in the Trading Account (part of COGS), whereas Carriage Outwards is an operating expense in the Profit or Loss Account"
    ],
    correctAnswer: 3,
    explanation: "Carriage Inwards is freight cost to bring inventory IN for resale (Cost of Goods Available); Carriage Outwards is delivery cost of shipping goods OUT to customers (Selling Expense).",
    speedTactic: "Carriage INwards -> Trading A/c (+ Purchases); Carriage OUTwards -> Profit & Loss Expense!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 123,
    text: "Given: Sales ₦850,000; Returns Inwards ₦30,000; Opening Stock ₦110,000; Purchases ₦520,000; Returns Outwards ₦20,000; Carriage Inwards ₦15,000; Closing Stock ₦135,000. Calculate Cost of Goods Sold:",
    options: [
      "₦490,000",
      "₦505,000",
      "₦470,000",
      "₦530,000"
    ],
    correctAnswer: 0,
    explanation: "Net Purchases = 520,000 − 20,000 + 15,000 (Carriage In) = ₦515,000. Cost of Goods Available = 110,000 + 515,000 = ₦625,000. COGS = 625,000 − 135,000 = ₦490,000.",
    speedTactic: "COGS = Open(110) + [Purch(520) − Ret Out(20) + Carr In(15)] − Close(135) = 490k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 124,
    text: "Using the exact data from Question 123 (Sales ₦850,000; Returns Inwards ₦30,000; COGS ₦490,000), what is the Gross Profit?",
    options: [
      "₦360,000",
      "₦330,000",
      "₦300,000",
      "₦390,000"
    ],
    correctAnswer: 1,
    explanation: "Net Sales = ₦850,000 − ₦30,000 = ₦820,000. Gross Profit = Net Sales (₦820,000) − COGS (₦490,000) = ₦330,000.",
    speedTactic: "Net Sales (850k − 30k = 820k) − COGS (490k) = Gross Profit 330k!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 125,
    text: "A business earns Gross Profit of ₦420,000 and Discount Received of ₦18,000. Operating expenses total ₦265,000 (including Carriage Outwards ₦25,000 and Rent ₦100,000). What is Net Profit?",
    options: [
      "₦155,000",
      "₦198,000",
      "₦137,000",
      "₦173,000"
    ],
    correctAnswer: 3,
    explanation: "Total Credit in P&L = Gross Profit (₦420,000) + Discount Received (₦18,000) = ₦438,000. Net Profit = ₦438,000 − ₦265,000 = ₦173,000.",
    speedTactic: "Net Profit = Gross Profit + Other Incomes − Operating Expenses = 420k + 18k − 265k = 173k!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 126,
    text: "When goods are purchased for resale and an import duty (customs duty on purchases) is paid on arrival, where does that import duty appear in Final Accounts?",
    options: [
      "Added to Cost of Purchases inside the Trading Account",
      "Profit or Loss Account expenses",
      "Deducted from Capital",
      "Current Liabilities"
    ],
    correctAnswer: 0,
    explanation: "Import duty, dock dues, and clearing freight directly incurred to acquire trading stock form part of Cost of Purchases in the Trading Account.",
    speedTactic: "Import/Clearing duty on resale stock = Add to Purchases in Trading A/c!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 127,
    text: "If an owner withdraws goods costing ₦35,000 from the shop for personal family use without paying, how is this adjusted in the Final Accounts?",
    options: [
      "Added to Sales and deducted from Debtors",
      "Deducted from Purchases in the Trading Account (₦35,000) and added to Drawings (deducted from Capital) on the Balance Sheet",
      "Added to Closing Stock only",
      "Charged as Wages expense"
    ],
    correctAnswer: 1,
    explanation: "Since the goods were not sold, Cost of Purchases available for customers decreases by ₦35,000 (Cr Purchases), while Drawings increases by ₦35,000 (Dr Drawings).",
    speedTactic: "Drawings of Goods: Subtract from Purchases (Trading A/c) + Add to Drawings (BS)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 128,
    text: "In a Manufacturing Account, what three elements sum up to 'Prime Cost'?",
    options: [
      "Factory Rent + Depreciation + Supervisor Salary",
      "Indirect Labour + Sales Commission + Office Rent",
      "Direct Materials Consumed + Direct Labour (Manufacturing Wages) + Direct Expenses (e.g., Royalties)",
      "Opening WIP + Closing WIP + Finished Goods"
    ],
    correctAnswer: 2,
    explanation: "Prime Cost = Direct Materials + Direct Labour + Direct Expenses. Adding Factory Overheads to Prime Cost (and adjusting Work-in-Progress) gives Cost of Production.",
    speedTactic: "Prime Cost = Direct Materials + Direct Labour + Direct Expenses!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 129,
    text: "A factory records Direct Materials Consumed ₦600,000, Direct Wages ₦280,000, Royalties ₦40,000, and Factory Overheads ₦180,000. Opening WIP is ₦50,000 and Closing WIP is ₦70,000. What is the Cost of Production?",
    options: [
      "₦1,080,000",
      "₦920,000",
      "₦1,120,000",
      "₦1,100,000"
    ],
    correctAnswer: 0,
    explanation: "Prime Cost = 600k + 280k + 40k = ₦920,000. Total Factory Cost = 920k + 180k = ₦1,100,000. Adjust WIP: + Open WIP (50k) − Close WIP (70k) = ₦1,080,000.",
    speedTactic: "Prime(920) + Overheads(180) + Open WIP(50) − Close WIP(70) = 1,080k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 130,
    text: "Into which account is the final balance ('Cost of Goods Manufactured / Produced') transferred from the Manufacturing Account?",
    options: [
      "Balance Sheet directly",
      "Trading Account (replacing or supplementing Purchases of finished goods)",
      "Profit or Loss expenses",
      "Capital Account"
    ],
    correctAnswer: 1,
    explanation: "Finished output moves from the factory to the Trading Account just like purchases in a retail firm, to be matched against Sales Revenue.",
    speedTactic: "Cost of Production -> Transfers into Trading A/c (where Purchases sit)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 131,
    text: "In a Manufacturing firm's Balance Sheet at year-end, how many categories of Inventory (Stock) typically appear under Current Assets?",
    options: [
      "One (Finished Goods only)",
      "Two: Land and Machinery",
      "Three: Raw Materials, Work-in-Progress (WIP), and Finished Goods",
      "None"
    ],
    correctAnswer: 2,
    explanation: "Manufacturers hold closing balances of unissued Raw Materials, semi-processed Work-in-Progress, and unsold Finished Goods—all listed under Current Assets.",
    speedTactic: "Manufacturing Closing Stock = Raw Materials + WIP + Finished Goods!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 132,
    text: "Why is 'Work-in-Progress (WIP)' adjusted at the end of the Manufacturing Account before transferring Cost of Production to the Trading Account?",
    options: [
      "To convert fixed assets into cash",
      "To avoid depreciation",
      "To inflate factory wages",
      "Because partially completed factory goods are not yet ready for sale, so only completed output moves to the Trading Account"
    ],
    correctAnswer: 3,
    explanation: "Adding opening WIP (completed this period) and subtracting closing WIP (unfinished at year-end) ensures Cost of Production reflects only finished units.",
    speedTactic: "+ Opening WIP − Closing WIP isolates Cost of COMPLETED finished goods!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 133,
    text: "When a manufacturer transfers finished goods from the factory to the Trading Account at MARKET VALUE instead of cost, what appears in the Profit or Loss Account?",
    options: [
      "Manufacturing Loss always",
      "Manufacturing Profit (less any Provision for Unrealized Profit on unsold closing finished stock)",
      "Extra Drawings",
      "Bank Overdraft"
    ],
    correctAnswer: 1,
    explanation: "Transferring at market price measures factory efficiency via Manufacturing Profit, while Prudence requires stripping out unrealized profit embedded in unsold closing finished inventory.",
    speedTactic: "Transfer at Market Value -> Manufacturing Profit minus Unrealized Profit on Closing Stock!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 134,
    text: "A club's Receipts and Payments Account shows Subscriptions received during 2026 = ₦255,000. At start of 2026, subscriptions in arrears were ₦25,000 and in advance ₦15,000. At end of 2026, arrears are ₦30,000 and advance ₦10,000. What subscription income goes to Income & Expenditure Account?",
    options: [
      "₦245,000",
      "₦255,000",
      "₦265,000",
      "₦275,000"
    ],
    correctAnswer: 2,
    explanation: "Cash received ₦255,000 − Opening Arrears (₦25,000) + Opening Advance (₦15,000) + Closing Arrears (₦30,000) − Closing Advance (₦10,000) = ₦265,000.",
    speedTactic: "Subs Earned = Cash(255) − OpenArr(25) + OpenAdv(15) + CloseArr(30) − CloseAdv(10) = 265k!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 135,
    text: "In Not-for-Profit Organizations (Clubs and Societies), what does 'Accumulated Fund' correspond to in a commercial sole proprietorship?",
    options: [
      "Gross Profit",
      "Petty Cash Float",
      "Bank Overdraft",
      "Owner's Capital (Total Assets minus Total Liabilities)"
    ],
    correctAnswer: 3,
    explanation: "Because clubs lack private shareholders, their net equity (Opening Assets minus Opening Liabilities, plus cumulative surpluses) is titled 'Accumulated Fund'.",
    speedTactic: "Club equivalent of Capital = Accumulated Fund (Assets − Liabilities)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 136,
    text: "How does an 'Income and Expenditure Account' differ from a 'Receipts and Payments Account' in club accounting?",
    options: [
      "Receipts & Payments is a pure cash summary (capital + revenue cash), whereas Income & Expenditure follows accrual basis for revenue items ONLY to find Surplus or Deficit",
      "Income & Expenditure includes fixed asset purchases like buildings",
      "Receipts & Payments includes depreciation",
      "Income & Expenditure ignores unpaid accrued expenses"
    ],
    correctAnswer: 0,
    explanation: "Receipts & Payments works like a Cash Book (cash in/out regardless of period or capital/revenue). Income & Expenditure works like a Profit or Loss account (accrual basis, revenue items only).",
    speedTactic: "Receipts & Payments = Cash Book; Income & Expenditure = Profit & Loss (Accrual, Revenue ONLY -> Surplus/Deficit)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 137,
    text: "At year-end, a club's Subscriptions in Arrears (unpaid by active members) and Subscriptions Received in Advance appear on the Balance Sheet as:",
    options: [
      "Both under Current Liabilities",
      "Subscriptions in Arrears = Current Liability; Subscriptions in Advance = Current Asset",
      "Subscriptions in Arrears = Current Asset; Subscriptions in Advance = Current Liability",
      "Both deducted from Fixed Assets"
    ],
    correctAnswer: 2,
    explanation: "Unpaid subscriptions due from members represent receivable amounts (Current Asset); advance fees paid for next year represent unearned obligations (Current Liability).",
    speedTactic: "Subs Owing (Arrears) = Asset; Subs Prepaid (Advance) = Liability!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 138,
    text: "In a firm's Statement of Financial Position (Balance Sheet), Total Non-Current Assets are ₦1,600,000, Current Assets ₦450,000, Current Liabilities ₦180,000, and Non-Current Liabilities ₦350,000. What is Owner's Capital?",
    options: [
      "₦1,870,000",
      "₦1,420,000",
      "₦2,050,000",
      "₦1,520,000"
    ],
    correctAnswer: 3,
    explanation: "Working Capital = 450k − 180k = ₦270,000. Net Assets = 1,600k + 270k − 350k = ₦1,520,000 = Capital.",
    speedTactic: "Capital = (1,600 + 450) − (180 + 350) = 2,050 − 530 = 1,520k!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 139,
    text: "Under 'Single Entry / Incomplete Records', a trader keeps only cash/bank records and lists Opening Assets ₦700,000, Opening Liabilities ₦180,000, Closing Assets ₦980,000, Closing Liabilities ₦210,000, and Drawings ₦90,000. Calculate Net Profit:",
    options: [
      "₦340,000",
      "₦250,000",
      "₦160,000",
      "₦290,000"
    ],
    correctAnswer: 0,
    explanation: "Opening Capital = 700k − 180k = ₦520,000. Closing Capital = 980k − 210k = ₦770,000. Net Profit = Closing Cap (770k) + Drawings (90k) − Opening Cap (520k) = ₦340,000.",
    speedTactic: "Open C = 520k; Close C = 770k; Profit = 770 + 90 − 520 = 340k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 140,
    text: "In an Incomplete Records question, Total Debtors start at ₦80,000, end at ₦115,000, cash collected from debtors is ₦340,000, and discount allowed is ₦12,000. What were Total Credit Sales?",
    options: [
      "₦317,000",
      "₦387,000",
      "₦375,000",
      "₦363,000"
    ],
    correctAnswer: 1,
    explanation: "Credit Sales = Cash Received (340k) + Discount Allowed (12k) + Closing Debtors (115k) − Opening Debtors (80k) = ₦387,000.",
    speedTactic: "Total Debtors A/c Cr side (340 + 12 + 115 = 467) − Open Dr (80) = Credit Sales 387k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 141,
    text: "A trader prices all merchandise with a uniform 25% Margin (on Sales). If total Sales = ₦600,000, Opening Stock = ₦70,000, and Closing Stock = ₦90,000, what were Purchases?",
    options: [
      "₦450,000",
      "₦480,000",
      "₦430,000",
      "₦470,000"
    ],
    correctAnswer: 3,
    explanation: "Gross Profit = 25% of ₦600,000 = ₦150,000 -> COGS = 600k − 150k = ₦450,000. Since COGS = Open + Purch − Close -> 450k = 70k + Purch − 90k -> Purchases = ₦470,000.",
    speedTactic: "GP = 25% of 600k = 150k -> COGS = 450k -> Purch = 450 + 90 − 70 = 470k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 142,
    text: "By contrast, if a trader uses a 25% MARK-UP (on Cost) and Sales total ₦500,000, what is Cost of Goods Sold?",
    options: [
      "₦400,000",
      "₦375,000",
      "₦425,000",
      "₦125,000"
    ],
    correctAnswer: 0,
    explanation: "25% (1/4) Mark-up on Cost equals 1/(4+1) = 1/5 (20%) Margin on Sales! Profit = 20% of ₦500,000 = ₦100,000 -> COGS = ₦400,000 (check: 25% of 400k = 100k -> 400k + 100k = 500k).",
    speedTactic: "1/4 Mark-up -> 1/5 Margin on Sales! 500k − (1/5 × 500k) = 400k COGS!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 143,
    text: "Which statement explains why 'Interest on Capital' is sometimes charged in Departmental Accounts or Partnership Accounts, and where does it appear for a sole trader?",
    options: [
      "It is an external bank debt",
      "It shows the opportunity cost of capital invested by the owner/partner rather than an external cash outflow",
      "It reduces owner's total equity permanently",
      "It goes into the Trading Account"
    ],
    correctAnswer: 1,
    explanation: "Charging notional Interest on Capital splits trading reward into return on invested capital versus reward for risk/management effort.",
    speedTactic: "Interest on Capital = Opportunity return on invested equity!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 144,
    text: "In Departmental Accounts, how should 'Rent and Rates' of a two-department store (Department A occupies 600 sq. m; Department B occupies 400 sq. m) normally be apportioned?",
    options: [
      "According to number of sales staff",
      "According to value of purchases",
      "According to floor area occupied (60% to Dept A, 40% to Dept B)",
      "50% / 50% regardless of space"
    ],
    correctAnswer: 2,
    explanation: "Standard departmental cost bases: Rent/Rates/Lighting/Heating by Floor Area; Advertising/Commission/Selling Expenses by Sales Turnover; Power by Machine Horsepower.",
    speedTactic: "Rent/Rates/Lighting -> Floor Area! Advertising/Selling -> Turnover! Canteen/Staff Welfare -> Headcount!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 145,
    text: "In Departmental Accounting, if a store spends ₦200,000 on general radio advertising and Dept X achieves ₦1,500,000 sales while Dept Y achieves ₦500,000 sales, how much advertising cost is charged to Dept X?",
    options: [
      "₦150,000",
      "₦100,000",
      "₦50,000",
      "₦120,000"
    ],
    correctAnswer: 0,
    explanation: "Total sales = ₦2,000,000. Dept X share = 1.5m / 2.0m = 3/4. Advertising for Dept X = 3/4 × ₦200,000 = ₦150,000.",
    speedTactic: "Apportion Advertising by Turnover ratio (3:1) -> 3/4 × 200k = 150k!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 146,
    text: "In Head Office and Branch Accounting (where Head Office sends goods to the branch at Cost + 25%), what happens if branch stock unsold at year-end is billed at ₦100,000?",
    options: [
      "The full ₦100,000 is genuine cost",
      "Unrealized profit of ₦20,000 (1/5 of ₦100,000) must be removed via Provision for Unrealized Profit so branch closing stock enters the combined Balance Sheet at true cost (₦80,000)",
      "₦25,000 is added to Sales",
      "Branch cash is reduced by ₦20,000"
    ],
    correctAnswer: 1,
    explanation: "Under Prudence, a company cannot recognize profit by transferring goods to its own branch until sold to outside customers: 25% on Cost = 20% (1/5) on Billed Price -> ₦20,000 unrealized profit removed.",
    speedTactic: "Cost + 25% -> Profit inside Billed Stock = 1/5 × 100k = 20k Unrealized Profit!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 147,
    text: "How is 'Bank Overdraft' presented in a vertical Statement of Financial Position (Balance Sheet)?",
    options: [
      "Added to Cash under Current Assets",
      "Deducted from Non-Current Assets",
      "Listed under Current Liabilities (short-term liabilities falling due within one year)",
      "Added to Capital"
    ],
    correctAnswer: 2,
    explanation: "A bank overdraft is repayable on demand or short notice, so it sits strictly under Current Liabilities.",
    speedTactic: "Bank Overdraft = Current Liability (NEVER deduct from physical Cash asset)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 148,
    text: "What is the 'Capital Employed' of a business whose Non-Current Assets are ₦900,000, Current Assets are ₦350,000, and Current Liabilities are ₦150,000?",
    options: [
      "₦1,250,000",
      "₦750,000",
      "₦900,000",
      "₦1,100,000"
    ],
    correctAnswer: 3,
    explanation: "Capital Employed = Total Assets − Current Liabilities (or Non-Current Assets + Working Capital) = ₦900,000 + (₦350,000 − ₦150,000) = ₦1,100,000.",
    speedTactic: "Capital Employed = Fixed Assets + Working Capital = 900 + (350 − 150) = 1,100k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 149,
    text: "Why is 'Closing Stock' NOT valued at Selling Price in the Final Accounts when Selling Price exceeds Cost?",
    options: [
      "Selling price is always impossible to know",
      "Valuing unsold stock at Selling Price would anticipate unrealized profit before a sale occurs, violating the Prudence and Realization concepts",
      "Closing stock has zero value in January",
      "Tax law requires using only selling price"
    ],
    correctAnswer: 1,
    explanation: "Under IAS 2 / Prudence, inventory is measured at the lower of Cost and Net Realizable Value so profit is recognized only when earned via sale.",
    speedTactic: "Valuing unsold stock at higher Selling Price violates Prudence & Realization!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 150,
    text: "A fire destroys uninsured shop inventory costing ₦120,000 at year-end. How is this abnormal loss recorded in the Trading and Profit & Loss Account?",
    options: [
      "Ignored completely",
      "Added to Sales",
      "Credited to Trading Account (₦120,000) to avoid distorting Gross Profit, and debited to Profit & Loss Account as Loss by Fire (₦120,000)",
      "Debited to Purchases"
    ],
    correctAnswer: 2,
    explanation: "Removing destroyed stock from Cost of Goods Sold (Cr Trading A/c / Deduct from Purchases) preserves true Gross Profit margin, while the ₦120k loss reduces Net Profit in P&L.",
    speedTactic: "Uninsured stock loss: Cr Trading (or deduct Purchases) -> Dr P&L Loss by Fire!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 151,
    text: "What is the 'Net Realizable Value (NRV)' of damaged closing inventory that originally cost ₦90,000, can sell for ₦82,000, but needs ₦7,000 repair to become saleable?",
    options: [
      "₦90,000",
      "₦89,000",
      "₦82,000",
      "₦75,000"
    ],
    correctAnswer: 3,
    explanation: "NRV = Estimated Selling Price (₦82,000) − Estimated Completion/Selling Costs (₦7,000) = ₦75,000. Lower of Cost (90k) and NRV (75k) = ₦75,000!",
    speedTactic: "NRV = Selling Price − Repair/Selling Costs = 82k − 7k = 75k (use lower than 90k Cost)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 152,
    text: "In a club's Bar Trading Account, Bar Takings (Sales) are ₦320,000, Bar Purchases ₦190,000, Opening Bar Stock ₦30,000, Closing Bar Stock ₦40,000, and Bar Steward's Wages ₦45,000. What is Bar Profit transferred to Income & Expenditure?",
    options: [
      "₦95,000",
      "₦140,000",
      "₦180,000",
      "₦105,000"
    ],
    correctAnswer: 0,
    explanation: "Bar COGS = 30k + 190k − 40k = ₦180,000. Bar Gross Profit = 320k − 180k = ₦140,000. Less Bar Steward's Wages (₦45,000) = Bar Net Profit ₦95,000!",
    speedTactic: "Bar COGS = 30+190−40 = 180k; Bar Profit = 320−180−45 = 95k!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 153,
    text: "How are 'Life Membership Fees' or 'Entrance Fees' typically treated in a club's accounts when the constitution treats them as capital receipts spread over time?",
    options: [
      "Credited entirely to Cash Account without double entry",
      "Charged as an Expense",
      "Credited to a Life Membership Fund on the Balance Sheet (or Accumulated Fund) and amortized in equal annual portions into Income & Expenditure",
      "Deducted from Bank Balance"
    ],
    correctAnswer: 2,
    explanation: "Large one-time life fees cover many future years of membership, so matching/accrual spreads them over expected membership years rather than distorting a single year's surplus.",
    speedTactic: "Life Membership Fee -> Capitalized to Life Membership Fund & released yearly!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 154,
    text: "If Gross Profit is ₦240,000 and Sales Revenue is ₦800,000, what is the Gross Profit Margin (Percentage)?",
    options: [
      "25%",
      "20%",
      "42.8%",
      "30%"
    ],
    correctAnswer: 3,
    explanation: "Gross Profit Margin = (Gross Profit / Net Sales) × 100% = (240,000 / 800,000) × 100% = 30%.",
    speedTactic: "GP Margin = 240 / 800 = 3/10 = 30%!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 155,
    text: "Which adjustment is made in the Profit or Loss Account when 'Discount Allowed' is ₦12,000 and 'Discount Received' is ₦19,000?",
    options: [
      "Discount Received (₦19,000) is added to Gross Profit as other income, while Discount Allowed (₦12,000) is deducted as an expense",
      "Both are added to Gross Profit",
      "Both are deducted as expenses",
      "Discount Allowed is added to Sales"
    ],
    correctAnswer: 0,
    explanation: "Discount Allowed is an expense incurred to encourage early debtor payments; Discount Received is income earned by paying suppliers promptly.",
    speedTactic: "Discount Allowed = Expense (Dr P&L); Discount Received = Income (Cr P&L)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 156,
    text: "A sole trader's Net Profit is ₦310,000. Drawings for the year were ₦120,000, and Opening Capital was ₦800,000. What is Closing Capital on the Balance Sheet?",
    options: [
      "₦1,110,000",
      "₦990,000",
      "₦680,000",
      "₦1,230,000"
    ],
    correctAnswer: 1,
    explanation: "Closing Capital = Opening Capital (₦800,000) + Net Profit (₦310,000) − Drawings (₦120,000) = ₦990,000.",
    speedTactic: "Closing Cap = 800 + 310 − 120 = 990k!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 157,
    text: "Under modern IFRS terminology, what are the 'Trading and Profit & Loss Account' and the 'Balance Sheet' formally named?",
    options: [
      "Cash Book and Trial Balance",
      "Receipts & Payments and Petty Cash",
      "Day Book and Control Account",
      "Statement of Profit or Loss (Comprehensive Income) and Statement of Financial Position"
    ],
    correctAnswer: 3,
    explanation: "IAS 1 titles the Profit & Loss report the 'Statement of Profit or Loss (and Other Comprehensive Income)' and the Balance Sheet the 'Statement of Financial Position'.",
    speedTactic: "IFRS Titles: P&L = Statement of Profit or Loss; BS = Statement of Financial Position!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 158,
    text: "Which item appears on the Balance Sheet as a DEDUCTION from Trade Debtors (Receivables) rather than inside Current Liabilities?",
    options: [
      "Provision (Allowance) for Doubtful Debts",
      "Bank Overdraft",
      "Trade Creditors",
      "Accrued Electricity"
    ],
    correctAnswer: 0,
    explanation: "Provision for Doubtful Debts is a contra-asset (Credit balance) deducted from gross Trade Receivables on the Assets side so debtors appear at expected collectible value.",
    speedTactic: "Provision for Doubtful Debts -> Deduct from Debtors on Assets side (Contra-Asset)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 159,
    text: "In a firm's Statement of Financial Position, 'Net Book Value (Carrying Amount)' of Machinery equals:",
    options: [
      "Original Cost plus Annual Depreciation",
      "Original Cost minus Accumulated Depreciation to date",
      "Selling Price minus Carriage Outwards",
      "Replacement Value plus Scrap Value"
    ],
    correctAnswer: 1,
    explanation: "Carrying amount / Net Book Value = Historical Cost − Cumulative Accumulated Depreciation.",
    speedTactic: "NBV = Cost − Accumulated Depreciation!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 160,
    text: "A social club collects ₦310,000 cash in subscriptions during the year. Opening Arrears were ₦20,000 and Opening Advance ₦15,000; Closing Arrears are ₦35,000 and Closing Advance ₦25,000. What subscription income goes to Income & Expenditure Account?",
    options: [
      "₦295,000",
      "₦310,000",
      "₦315,000",
      "₦335,000"
    ],
    correctAnswer: 2,
    explanation: "Subscriptions Earned = Cash (310k) − Open Arrears (20k) + Open Advance (15k) + Close Arrears (35k) − Close Advance (25k) = ₦315,000.",
    speedTactic: "310 − 20 + 15 + 35 − 25 = 315k!",
    topic: TOPIC,
    difficulty: 'Hard'
  }
];
