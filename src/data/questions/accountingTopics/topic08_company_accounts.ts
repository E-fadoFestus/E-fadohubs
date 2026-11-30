import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Company Accounts - Shares, Debentures, Final Accounts';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic08: Question[] = [
  {
    id: 281,
    text: "How does 'Authorized (Registered) Share Capital' differ from 'Issued Share Capital'?",
    options: [
      "Authorized capital is always smaller than issued capital",
      "Issued capital consists strictly of bank loans",
      "Authorized capital is the maximum nominal share capital stated in the company's Memorandum, whereas Issued capital is the portion actually allotted to shareholders",
      "Authorized capital excludes ordinary shares"
    ],
    correctAnswer: 2,
    explanation: "A company can issue shares up to its Authorized limit (or raise the limit via corporate filing), and only Called-up/Paid-up Issued Capital forms actual equity on the Balance Sheet.",
    speedTactic: "Authorized = Legal ceiling; Issued = Actually offered & allotted to shareholders!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 282,
    text: "Which class of shares entitles holders to a FIXED percentage dividend BEFORE any dividend is paid to Ordinary Shareholders?",
    options: [
      "Deferred (Founder) Shares",
      "Debentures",
      "Treasury Bills",
      "Preference Shares"
    ],
    correctAnswer: 3,
    explanation: "Preference shareholders enjoy priority over ordinary shareholders for fixed annual dividends and return of capital on winding up, though they typically lack normal voting rights.",
    speedTactic: "Fixed dividend priority before Ordinary shares = Preference Shares!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 283,
    text: "What advantage do 'Cumulative Preference Shares' give investors if a company suffers a loss in 2025 and skips dividends that year?",
    options: [
      "Unpaid arrears of fixed preference dividend carry forward and MUST be cleared in full when profits return before ordinary shareholders receive any dividend",
      "The unpaid 2025 dividend is permanently lost",
      "Shares automatically convert to bank overdrafts",
      "Holders receive voting control over the CEO"
    ],
    correctAnswer: 0,
    explanation: "With Cumulative Preference Shares, skipped dividends accumulate as arrears (disclosed as contingent/note until declared) ahead of future ordinary dividends.",
    speedTactic: "Cumulative Preference = Missed dividends accumulate and must be paid later before Ordinary!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 284,
    text: "Zenith Manufacturing Plc issues 100,000 Ordinary Shares of ₦1.00 par value at an issue price of ₦1.45 per share, fully paid in cash. What total amounts are credited to Share Capital and Share Premium respectively?",
    options: [
      "Share Capital ₦145,000; Share Premium ₦0",
      "Share Capital ₦100,000; Share Premium ₦45,000",
      "Share Capital ₦45,000; Share Premium ₦100,000",
      "Share Capital ₦100,000; General Reserve ₦45,000"
    ],
    correctAnswer: 1,
    explanation: "Share Capital ALWAYS records strictly Nominal (Par) Value (100,000 × ₦1 = ₦100,000), while excess above par (100,000 × ₦0.45 = ₦45,000) goes to Share Premium (a Capital Reserve).",
    speedTactic: "Par value (₦1) -> Share Capital (100k); Excess (₦0.45) -> Share Premium (45k)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 285,
    text: "Under Nigerian Companies Law (CAMA), what may the 'Share Premium Account' legally be used for?",
    options: [
      "Paying annual cash dividends to ordinary shareholders",
      "Covering electricity bills",
      "Paying monthly staff salaries",
      "Issuing fully paid Bonus Shares, writing off preliminary/share issue expenses, or providing premium on redemption of preference shares/debentures"
    ],
    correctAnswer: 3,
    explanation: "Share Premium is a non-distributable statutory Capital Reserve; paying cash dividends out of it is strictly illegal, though issuing Bonus Shares and writing off share issue costs are permitted.",
    speedTactic: "Share Premium: YES for Bonus Shares & Issue Costs; NO for Cash Dividends!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 286,
    text: "How does a 'Bonus Issue (Scrip Issue)' affect a company's cash balance and total shareholders' equity?",
    options: [
      "Leaves BOTH cash and total net assets/equity UNCHANGED—it simply capitalizes existing reserves (e.g., Share Premium/Retained Earnings) into free new shares for existing owners",
      "Increases cash and doubles total equity",
      "Reduces cash by 50%",
      "Turns equity into debentures"
    ],
    correctAnswer: 0,
    explanation: "A Bonus Issue shifts equity internally (Dr Reserves, Cr Share Capital) with zero cash inflow, unlike a Rights Issue which raises fresh cash.",
    speedTactic: "Bonus Issue = Free shares from Reserves (ZERO cash inflow); Rights Issue = Cash issue to existing owners!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 287,
    text: "A company has 2,000,000 Ordinary Shares of ₦0.50 each, Share Premium ₦300,000, and Retained Earnings ₦700,000. It declares a '1-for-4' Bonus Issue at par using Share Premium first. What are the remaining Share Premium and Retained Earnings balances?",
    options: [
      "Share Premium ₦300,000; Retained Earnings ₦450,000",
      "Share Premium ₦50,000; Retained Earnings ₦700,000",
      "Share Premium ₦0; Retained Earnings ₦750,000",
      "Share Premium ₦150,000; Retained Earnings ₦600,000"
    ],
    correctAnswer: 1,
    explanation: "Bonus shares = 1/4 × 2,000,000 = 500,000 shares × ₦0.50 par = ₦250,000 total capitalized. Using Share Premium (₦300,000) first absorbs the entire ₦250,000 bonus issue, leaving Share Premium at ₦50,000 and Retained Earnings untouched at ₦700,000.",
    speedTactic: "500k bonus shares × ₦0.50 = 250k -> Paid entirely out of 300k Share Premium (50k left; Retained Earnings untouched)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 288,
    text: "When a company receives applications for 150,000 shares on a public offer of only 100,000 shares (Oversubscription) and refunds unsuccessful applicants immediately, what double entry records the refund?",
    options: [
      "Dr Bank; Cr Application Account",
      "Dr Share Capital; Cr Share Premium",
      "Dr Application & Allotment Account; Cr Bank Account (for the excess 50,000 shares' cash refunded)",
      "Dr Retained Earnings; Cr Bank"
    ],
    correctAnswer: 2,
    explanation: "On application, Bank was debited and Application A/c credited for 150,000 shares. Returning cash on rejected 50,000 shares debits Application A/c and credits Bank.",
    speedTactic: "Refund on oversubscription -> DR Application A/c | CR Bank!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 289,
    text: "What happens when a shareholder fails to pay a valid 'First/Final Call' and the Board of Directors legally FORFEITS those shares?",
    options: [
      "Share Capital is debited with the CALLED-UP amount on those shares, Unpaid Calls is credited, and amounts already paid by the defaulter go to 'Forfeited Shares Account' (Credit)",
      "The company refunds all earlier application money",
      "Share Premium is deleted",
      "Debentures are cancelled"
    ],
    correctAnswer: 0,
    explanation: "Forfeiture cancels the defaulter's membership: Dr Share Capital (called-up amount), Cr Calls in Arrears (unpaid), and Cr Forfeited Shares Account (cash already forfeited).",
    speedTactic: "Forfeiture: DR Share Capital (called-up) | CR Unpaid Calls + CR Forfeited Shares!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 290,
    text: "Suppose 1,000 shares of ₦1.00 par value (₦0.70 paid, ₦0.30 unpaid on final call) are forfeited and subsequently REISSUED to a new buyer for ₦0.85 cash as fully paid. What surplus on reissue moves to Capital Reserve?",
    options: [
      "₦700",
      "₦550",
      "₦850",
      "₦150"
    ],
    correctAnswer: 1,
    explanation: "Cash retained from forfeiture = 1,000 × ₦0.70 = ₦700. Discount granted on reissue = 1,000 × (₦1.00 − ₦0.85) = ₦150. Net gain transferred to Capital Reserve = ₦700 − ₦150 = ₦550!",
    speedTactic: "Total cash collected (0.70 + 0.85 = 1.55) − Par (1.00) = 0.55 × 1,000 = ₦550 Capital Reserve!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 291,
    text: "How does a 'Debenture' differ fundamentally from an 'Ordinary Share' in company accounts?",
    options: [
      "Debenture holders own voting equity",
      "Debenture interest is paid only out of profit appropriation",
      "A Debenture is a long-term LOAN (Non-Current Liability) earning FIXED mandatory interest (P&L Finance Cost), whereas an Ordinary Share is permanent Equity earning discretionary dividends",
      "Ordinary shareholders rank ahead of debenture holders on liquidation"
    ],
    correctAnswer: 2,
    explanation: "Debenture holders are external lenders: their fixed interest is a mandatory expense charged in Profit or Loss even if the company makes zero profit, and their claim ranks ahead of shareholders on liquidation.",
    speedTactic: "Debenture = Loan Liability -> Fixed Interest is P&L Finance Cost (paid even in loss)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 292,
    text: "Alpha Plc issues ₦2,000,000 of 12% Debentures on 1 January 2026 and pays half-yearly interest of ₦120,000 on 30 June 2026. By 31 December 2026, the second half-year interest has not yet been paid. What Finance Cost hits 2026 Profit or Loss, and what Liability sits on the Balance Sheet?",
    options: [
      "P&L ₦120,000; Accrued Interest ₦0",
      "Appropriation A/c ₦240,000",
      "P&L ₦240,000; Liability ₦240,000",
      "P&L Finance Cost ₦240,000; Current Liability Accrued Debenture Interest ₦120,000"
    ],
    correctAnswer: 3,
    explanation: "Full annual interest = 12% × ₦2,000,000 = ₦240,000 charged in 2026 P&L. Since ₦120,000 was paid mid-year, ₦120,000 remains Accrued Interest under Current Liabilities.",
    speedTactic: "12% × 2m = 240k P&L Expense; Half unpaid = 120k Accrued Current Liability!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 293,
    text: "Under modern IFRS (IAS 1 / IAS 10) presentation for Limited Liability Companies, how are 'Proposed Final Dividends' (declared AFTER the year-end reporting date) treated?",
    options: [
      "Deducted as a Current Liability on the Balance Sheet",
      "Disclosed ONLY in the Notes to the Financial Statements (NOT recognized as a liability at year-end until approved by shareholders)",
      "Added to Cost of Goods Sold",
      "Debited to Share Premium"
    ],
    correctAnswer: 1,
    explanation: "Under IAS 10, dividends proposed after the reporting period do not represent a present legal obligation at year-end—unlike Interim Dividends already paid, which appear in the Statement of Changes in Equity.",
    speedTactic: "Interim Dividend paid -> Statement of Changes in Equity; Proposed post-year-end Dividend -> Note Disclosure only!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 294,
    text: "A company has 5,000,000 Ordinary Shares of ₦1.00 each and 1,000,000 10% Preference Shares of ₦1.00 each. Profit after tax is ₦1,100,000. The Board pays full Preference dividend plus an Interim Ordinary dividend of 10 kobo (₦0.10) per share and transfers ₦200,000 to General Reserve. How much Retained Earnings increases for the year?",
    options: [
      "₦500,000",
      "₦600,000",
      "₦300,000",
      "₦400,000"
    ],
    correctAnswer: 2,
    explanation: "Preference dividend = 10% × ₦1m = ₦100,000. Ordinary interim dividend = 5m × ₦0.10 = ₦500,000. Transfer to General Reserve = ₦200,000. Total deductions = 100k + 500k + 200k = ₦800,000. Added to Retained Earnings = 1,100k − 800k = ₦300,000!",
    speedTactic: "1,100k − 100k(Pref) − 500k(Ord) − 200k(Res) = 300k Retained!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 295,
    text: "What is a 'Rights Issue'?",
    options: [
      "Issuing free shares out of reserves",
      "Selling forfeited shares to outsiders",
      "Issuing debentures to banks",
      "Offering new shares for CASH to existing shareholders in proportion to their current holdings, usually at a discount to market price"
    ],
    correctAnswer: 3,
    explanation: "A Rights Issue protects existing shareholders against dilution while raising fresh cash capital for expansion or debt reduction.",
    speedTactic: "Rights Issue = Cash offer to EXISTING shareholders in proportion to holdings!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 296,
    text: "What are 'Preliminary (Formation) Expenses' incurred when registering a new company with CAC?",
    options: [
      "Stamp duties, legal registration fees, and incorporation costs expensed directly to Profit or Loss under IAS 38 (or written off against Share Premium where permitted)",
      "Monthly electricity charges",
      "Long-term fixed buildings",
      "Trade Receivables"
    ],
    correctAnswer: 0,
    explanation: "Formation costs cannot be carried permanently as an intangible asset under IFRS (IAS 38); they are expensed immediately (or offset against Share Premium under local statutes).",
    speedTactic: "Formation/Preliminary costs -> Expensed immediately (IAS 38) or written off to Share Premium!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 297,
    text: "When a company converts a sole proprietorship or partnership into a Limited Liability Company by purchasing the old firm's Net Assets for MORE than their fair value, what does the excess purchase consideration represent?",
    options: [
      "Capital Reserve",
      "Share Premium",
      "Purchased Goodwill (Non-Current Intangible Asset)",
      "Preliminary Loss"
    ],
    correctAnswer: 2,
    explanation: "Purchase Consideration − Fair Value of Identifiable Net Assets = Purchased Goodwill (positive excess) or Gain on Bargain Purchase / Capital Reserve (if bought below net asset value).",
    speedTactic: "Paid > Net Assets = Purchased Goodwill; Paid < Net Assets = Capital Reserve / Bargain Gain!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 298,
    text: "A company acquires an existing business whose Net Identifiable Assets are fairly valued at ₦4,200,000 by issuing 3,000,000 Ordinary Shares of ₦1.00 each valued at ₦1.60 per share (total consideration ₦4,800,000). Calculate Goodwill:",
    options: [
      "₦1,200,000",
      "₦400,000",
      "₦1,800,000",
      "₦600,000"
    ],
    correctAnswer: 3,
    explanation: "Purchase Consideration = 3,000,000 × ₦1.60 = ₦4,800,000. Goodwill = ₦4,800,000 − ₦4,200,000 = ₦600,000 (while ₦3m goes to Share Capital and ₦1.8m to Share Premium).",
    speedTactic: "Consideration (3m × 1.60 = 4.8m) − Net Assets (4.2m) = 600k Goodwill!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 299,
    text: "How is 'Corporate Income Tax (Company Tax)' shown in a Limited Liability Company's Final Accounts?",
    options: [
      "Deducted from Profit Before Tax on the Statement of Profit or Loss (with any unpaid portion shown under Current Liabilities as Current Tax Payable)",
      "Added to Purchases in the Trading Account",
      "Deducted from Sales Revenue",
      "Ignored until liquidation"
    ],
    correctAnswer: 0,
    explanation: "Unlike sole traders/partnerships where owners pay personal income tax outside the firm's books, a Limited Company is a separate taxpayer whose tax charge hits its Profit or Loss statement.",
    speedTactic: "Company Tax = Deducted from Profit Before Tax (unpaid balance = Current Liability)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 300,
    text: "In a Statement of Profit or Loss of a Limited Company, which item is EXCLUDED from Administrative Expenses and shown separately as a 'Finance Cost'?",
    options: [
      "Audit fees and Directors' remuneration",
      "Interest on Debentures and Bank Term Loans",
      "Office stationery",
      "Depreciation on office furniture"
    ],
    correctAnswer: 1,
    explanation: "Directors' fees and audit fees sit inside Administrative Expenses, whereas borrowing charges (debenture interest, loan interest) are reported separately under Finance Costs.",
    speedTactic: "Audit/Directors' fees = Admin Expense; Debenture/Loan Interest = Finance Cost!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 301,
    text: "Which primary financial statement tracks changes in Share Capital, Share Premium, Revaluation Reserve, and Retained Earnings from opening to closing date?",
    options: [
      "Statement of Cash Flows",
      "Purchases Ledger Control",
      "Trial Balance",
      "Statement of Changes in Equity"
    ],
    correctAnswer: 3,
    explanation: "IAS 1 requires a Statement of Changes in Equity reconciling opening and closing share capital, reserves, profit for the year, and dividends paid.",
    speedTactic: "Tracks Capital + Reserves + Retained Profit + Dividends = Statement of Changes in Equity!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 302,
    text: "In a 'Statement of Cash Flows' (IAS 7), purchasing new factory machinery for ₦5,000,000 cash and selling an old van for ₦900,000 cash belong under which section?",
    options: [
      "Investing Activities",
      "Operating Activities",
      "Financing Activities",
      "Non-Cash Notes"
    ],
    correctAnswer: 0,
    explanation: "Cash Flows split into: Operating (trading/working capital), Investing (buying/selling non-current assets & investments), and Financing (issuing shares/loans, paying dividends/loan repayments).",
    speedTactic: "Buy/Sell Fixed Assets = Investing; Shares/Debentures/Loans/Dividends = Financing; Daily Trading = Operating!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 303,
    text: "In a Statement of Cash Flows, proceeds from issuing new Ordinary Shares (₦3,000,000) and repaying a long-term Bank Loan (₦1,200,000) appear under:",
    options: [
      "Operating Activities",
      "Financing Activities",
      "Investing Activities",
      "Working Capital Adjustments"
    ],
    correctAnswer: 1,
    explanation: "Financing Activities reflect changes in the size and composition of contributed equity and long-term borrowings.",
    speedTactic: "Issuing Shares / Loans & Repaying Debt = Financing Activities!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 304,
    text: "Why is 'Depreciation Expense' ADDED BACK to Profit Before Tax when computing Cash Flow from Operating Activities under the Indirect Method?",
    options: [
      "Because depreciation brings cash into the bank",
      "Because fixed assets appreciate",
      "Because depreciation was subtracted as a non-cash expense when arriving at Profit Before Tax, so adding it back restores true operating cash inflow",
      "To increase tax payable"
    ],
    correctAnswer: 2,
    explanation: "Under the Indirect Method, non-cash expenses (depreciation, amortization, loss on disposal) are added back, while non-cash gains (profit on disposal) and working capital outflows are deducted.",
    speedTactic: "Indirect Cash Flow: Add back Non-Cash expenses (Depreciation, Loss on sale)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 305,
    text: "During 2026, a company's Trade Debtors (Receivables) rose from ₦200,000 to ₦260,000, while Inventory fell from ₦180,000 to ₦150,000. How do these two changes adjust Operating Cash Flow?",
    options: [
      "Subtract ₦60,000 (cash tied up in higher Debtors) and Add ₦30,000 (cash freed from lower Inventory)",
      "Add ₦60,000 for Debtors; Subtract ₦30,000 for Inventory",
      "Add both amounts",
      "Subtract both amounts"
    ],
    correctAnswer: 0,
    explanation: "Rule of Working Capital Cash Flow: Asset UP -> Cash DOWN (outflow); Asset DOWN -> Cash UP (inflow); Liability UP -> Cash UP!",
    speedTactic: "Working Capital Cash Rule: Current Asset UP = −Cash; Current Asset DOWN = +Cash; Current Liability UP = +Cash!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 306,
    text: "What does 'Earnings Per Share (EPS)' measure?",
    options: [
      "Total dividend divided by total liabilities",
      "Profit After Tax (and Preference Dividends) divided by the weighted number of Ordinary Shares in issue",
      "Sales revenue divided by share price",
      "Market capitalization divided by assets"
    ],
    correctAnswer: 1,
    explanation: "EPS = (Profit After Tax − Preference Dividends) / Number of Ordinary Shares, showing the net profit attributable to each single ordinary share.",
    speedTactic: "EPS = Net Earnings for Ordinary Shareholders ÷ Number of Ordinary Shares!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 307,
    text: "A company earns Profit After Tax of ₦900,000, pays ₦100,000 Preference Dividend, and has 2,000,000 Ordinary Shares in issue trading at ₦4.00 per share. Calculate EPS and P/E Ratio:",
    options: [
      "EPS = ₦0.45; P/E = 8.9",
      "EPS = ₦0.50; P/E = 8.0",
      "EPS = ₦0.40 (40 kobo); P/E Ratio = 10.0 times",
      "EPS = ₦0.40; P/E = 5.0"
    ],
    correctAnswer: 2,
    explanation: "Earnings for Ordinary = 900k − 100k = ₦800,000. EPS = 800,000 / 2,000,000 = ₦0.40 (40 kobo). P/E Ratio = Market Price / EPS = ₦4.00 / ₦0.40 = 10 times!",
    speedTactic: "EPS = (900k−100k)/2m = ₦0.40; P/E = Price(4.00) ÷ EPS(0.40) = 10x!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 308,
    text: "What does 'Gearing Ratio' indicate for a Public Limited Company?",
    options: [
      "The speed of factory conveyor belts",
      "Inventory turnover rate",
      "The ratio of cash to petty cash",
      "The proportion of fixed-return Debt/Preference Capital relative to Ordinary Equity in the firm's long-term capital structure (financial leverage risk)"
    ],
    correctAnswer: 3,
    explanation: "High gearing means heavy reliance on debentures/loans—creating high mandatory interest burdens during downturns though magnifying equity returns in boom years.",
    speedTactic: "Gearing = Debt / (Debt + Equity) -> Measures long-term financial leverage risk!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 309,
    text: "If Current Assets = ₦600,000 (including Inventory ₦240,000) and Current Liabilities = ₦300,000, calculate both the Current Ratio and Acid-Test (Quick) Ratio:",
    options: [
      "Current Ratio = 1.2 : 1; Quick Ratio = 2.0 : 1",
      "Current Ratio = 2.0 : 1; Acid-Test (Quick) Ratio = 1.2 : 1",
      "Current Ratio = 2.0 : 1; Quick Ratio = 0.8 : 1",
      "Current Ratio = 0.5 : 1; Quick Ratio = 1.2 : 1"
    ],
    correctAnswer: 1,
    explanation: "Current Ratio = 600k / 300k = 2.0 : 1. Quick Ratio excludes Stock (and Prepayments) = (600k − 240k) / 300k = 360k / 300k = 1.2 : 1!",
    speedTactic: "Current = CA/CL = 2:1; Acid-Test = (CA − Stock)/CL = 360/300 = 1.2:1!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 310,
    text: "Why does the Acid-Test (Quick) Ratio exclude Closing Inventory (Stock) from Current Assets?",
    options: [
      "Stock has zero value",
      "Stock is a long-term liability",
      "Stock is the least liquid current asset and may take considerable time to sell and collect into cash to pay urgent creditors",
      "Stock belongs to directors"
    ],
    correctAnswer: 2,
    explanation: "Acid-Test tests immediate emergency liquidity using cash, bank, and fast-collectible debtors without relying on inventory sales.",
    speedTactic: "Quick Ratio strips out Stock (and Prepayments) as slowest to turn into cash!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 311,
    text: "When Preference Shares are stated as 'Redeemable Preference Shares' under IFRS (IAS 32), how are they normally classified in the Statement of Financial Position?",
    options: [
      "Inside Retained Earnings",
      "As Revenue Reserves",
      "Inside Current Assets",
      "As Non-Current Financial Liabilities (debt capital) because the company has a contractual obligation to repay cash at redemption date"
    ],
    correctAnswer: 3,
    explanation: "Under Substance Over Form (IAS 32), mandatorily redeemable preference shares carry a fixed repayment obligation and fixed dividend (Finance Cost), making them Liabilities rather than pure Equity.",
    speedTactic: "Mandatorily Redeemable Pref Shares = Financial Liability (Substance Over Form)!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 312,
    text: "When redeeming Preference Shares out of a fresh issue of shares or distributable profits under Company Law, why is a 'Capital Redemption Reserve (CRR)' created?",
    options: [
      "To preserve the company's permanent capital base (Capital Maintenance) so creditors are not prejudiced when shares are bought back out of distributable profits",
      "To inflate cash balances",
      "To avoid paying auditors",
      "To pay directors' bonuses"
    ],
    correctAnswer: 0,
    explanation: "When shares are redeemed out of Retained Earnings rather than fresh share proceeds, transferring the nominal amount redeemed into non-distributable Capital Redemption Reserve prevents capital erosion.",
    speedTactic: "Redeem shares out of profit -> Create Capital Redemption Reserve (Creditor Capital Maintenance)!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 313,
    text: "What does 'Return on Capital Employed (ROCE)' evaluate?",
    options: [
      "Cash held in petty cash",
      "Number of days creditors wait",
      "How efficiently management generates Operating Profit (PBIT) from total long-term equity and debt funds invested in the business",
      "Cost of goods sold per unit"
    ],
    correctAnswer: 2,
    explanation: "ROCE = (Profit Before Interest and Tax / Capital Employed) × 100%, the premier profitability benchmark across businesses.",
    speedTactic: "ROCE = (PBIT ÷ Capital Employed) × 100%!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 314,
    text: "A company reports Operating Profit (PBIT) = ₦1,800,000, Non-Current Assets = ₦7,500,000, Current Assets = ₦2,500,000, and Current Liabilities = ₦1,000,000. Calculate ROCE:",
    options: [
      "18%",
      "15%",
      "24%",
      "20%"
    ],
    correctAnswer: 3,
    explanation: "Capital Employed = Total Assets (7.5m + 2.5m = ₦10m) − Current Liabilities (₦1m) = ₦9,000,000. ROCE = (1,800,000 / 9,000,000) × 100% = 20%!",
    speedTactic: "Cap Employed = 7.5 + 2.5 − 1.0 = 9.0m -> ROCE = 1.8m / 9.0m = 20%!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 315,
    text: "What is 'Calls in Arrears' on a company's share capital schedule?",
    options: [
      "The portion of Called-Up Share Capital that subscribers have failed to pay by the due date",
      "Shares subscribed in advance before announcement",
      "Preference dividends paid early",
      "Capital reserve surplus"
    ],
    correctAnswer: 0,
    explanation: "Paid-Up Share Capital = Called-Up Capital minus Calls in Arrears.",
    speedTactic: "Called-Up Capital − Calls in Arrears = Paid-Up Capital!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 316,
    text: "If a shareholder pays installment money EARLY before the company makes a call ('Calls in Advance'), how is it disclosed on the Statement of Financial Position?",
    options: [
      "Added straight to Paid-up Share Capital",
      "Shown separately under Current Liabilities (not yet part of Called-Up Share Capital)",
      "Deducted from Bank Balance",
      "Credited to Sales"
    ],
    correctAnswer: 1,
    explanation: "Until the Board formally makes the call, advance cash is held temporarily as an obligation (Calls in Advance) outside Paid-Up Capital.",
    speedTactic: "Calls in Advance -> Separate Liability until formal Call is made!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 317,
    text: "Who appoints the External Statutory Auditor of a Public Limited Company, and to whom does the Auditor formally address their Audit Report?",
    options: [
      "Appointed by the Finance Clerk; reports to suppliers",
      "Reports exclusively to the company receptionist",
      "Appointed by trade competitors",
      "Appointed by Shareholders at the Annual General Meeting (AGM) to report independently to Shareholders on whether the financial statements give a True and Fair View"
    ],
    correctAnswer: 3,
    explanation: "To preserve independence from executive management, shareholders appoint external auditors who report back directly to the shareholders at AGM.",
    speedTactic: "External Auditor -> Appointed by & reports to SHAREHOLDERS at AGM!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 318,
    text: "What is a 'Prospectus' issued by a Public Limited Company?",
    options: [
      "A statutory legal invitation offering shares or debentures to the general public, detailing financial track record, directors, and investment risks",
      "An internal memo to storekeepers",
      "A credit note for returned goods",
      "A bank deposit slip"
    ],
    correctAnswer: 0,
    explanation: "Before a Plc invites public subscription, SEC/CAMA rules require publishing a Prospectus containing audited accounts and risk disclosures.",
    speedTactic: "Public share invite booklet vetted by SEC = Prospectus!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 319,
    text: "Which statement accurately describes 'Capitalization of Profits' (Bonus Issue)?",
    options: [
      "Borrowing bank overdrafts to pay staff",
      "Converting accumulated reserves (Share Premium/Retained Earnings) into permanent Paid-Up Share Capital by issuing extra free shares pro-rata",
      "Selling fixed machinery at a loss",
      "Writing off bad debts"
    ],
    correctAnswer: 1,
    explanation: "Capitalizing reserves locks distributable earnings permanently into Share Capital, aligning stated share capital closer to actual net assets employed.",
    speedTactic: "Reserves -> Permanent Share Capital via free pro-rata shares = Bonus Issue / Capitalization!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 320,
    text: "Verify Bonus Issue math cleanly: A firm has 2,000,000 Ordinary Shares of ₦0.50 par, Share Premium ₦300,000, and Retained Earnings ₦700,000. It makes a '1-for-2' Bonus Issue at par using Share Premium first, then Retained Earnings. What are closing Share Premium and Retained Earnings?",
    options: [
      "Share Premium ₦300,000; Retained Earnings ₦200,000",
      "Share Premium ₦50,000; Retained Earnings ₦450,000",
      "Share Premium ₦0; Retained Earnings ₦500,000",
      "Share Premium ₦0; Retained Earnings ₦200,000"
    ],
    correctAnswer: 2,
    explanation: "1-for-2 Bonus = 1,000,000 new shares × ₦0.50 par = ₦500,000 capitalized! Exhaust Share Premium first (−₦300,000 -> ₦0), then take remaining ₦200,000 from Retained Earnings (₦700,000 − ₦200,000 = ₦500,000)!",
    speedTactic: "1m bonus shares × ₦0.50 = 500k needed -> Use 300k Premium (0 left) + 200k Retained (500k left)!",
    topic: TOPIC,
    difficulty: 'Hard'
  }
];
