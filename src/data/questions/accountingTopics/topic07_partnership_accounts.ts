import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Partnership Accounts - Admission, Retirement, Dissolution';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic07: Question[] = [
  {
    id: 241,
    text: "When partners operate WITHOUT a written Partnership Deed, which statutory profit-sharing rule applies under the Nigerian Partnership Law (1890 Act / State Laws)?",
    options: [
      "Profits and losses are shared EQUALLY, with zero interest on capital, zero interest on drawings, zero partner salaries, and 5% interest on partner loans beyond agreed capital",
      "Profits and losses are shared strictly in proportion to capital contributed",
      "The senior partner receives 70% automatically",
      "Only active partners share profits"
    ],
    correctAnswer: 0,
    explanation: "Default statutory rules (when no Deed exists): Equal profit/loss sharing, NO interest on capital or drawings, NO salary for active partners, and 5% p.a. interest on partner loans.",
    speedTactic: "No Partnership Deed = Equal Profit/Loss + 0% Cap Int + 0% Draw Int + 0 Salary + 5% Loan Int!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 242,
    text: "What is the purpose of preparing a 'Profit and Loss Appropriation Account' in a partnership?",
    options: [
      "To calculate Gross Profit before overheads",
      "To distribute Net Profit among partners after accounting for Interest on Capital, Partner Salaries, Interest on Drawings, and residual Profit/Loss sharing ratios",
      "To list fixed assets at market value",
      "To record supplier purchases"
    ],
    correctAnswer: 1,
    explanation: "After Net Profit is computed in the main P&L Account, the Appropriation Account shows how that Net Profit is allocated between individual partners.",
    speedTactic: "Appropriation A/c = Splits Net Profit via Salaries, Interest on Cap/Drawings & Residual Ratio!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 243,
    text: "In a Partnership Appropriation Account, how are 'Interest on Capital' and 'Interest on Drawings' respectively treated?",
    options: [
      "Both are added to Net Profit",
      "Both are deducted from Net Profit",
      "Interest on Drawings is ADDED to Net Profit (income to firm/charged to partners), while Interest on Capital and Partner Salaries are DEDUCTED from Net Profit (credited to partners)",
      "Interest on Drawings is credited to partners"
    ],
    correctAnswer: 2,
    explanation: "Partners pay Interest on Drawings to the firm (increasing divisible profit); the firm pays Interest on Capital and Salaries to partners (reducing residual profit left to split).",
    speedTactic: "Appropriation: Net Profit + Interest on Drawings − Interest on Capital − Partner Salaries = Divisible Profit!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 244,
    text: "Ade and Bisi share profits 3:2. Net Profit is ₦500,000. Interest on Capital: Ade ₦40,000, Bisi ₦30,000. Bisi gets a Salary of ₦80,000. Interest on Drawings: Ade ₦10,000, Bisi ₦10,000. How much is Ade's share of residual divisible profit?",
    options: [
      "₦210,000",
      "₦250,000",
      "₦148,000",
      "₦222,000"
    ],
    correctAnswer: 3,
    explanation: "Divisible Profit = 500k + (10k + 10k Int on Drawings) − (40k + 30k Int on Cap) − 80k (Salary) = 520k − 150k = ₦370,000. Ade's 3/5 share = 3/5 × ₦370,000 = ₦222,000!",
    speedTactic: "Divisible = 500 + 20 − 70 − 80 = 370k -> Ade (3/5) = 222k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 245,
    text: "When a partnership maintains 'Fixed Capital Accounts' plus separate 'Current Accounts', where are Drawings, Share of Profit, Partner Salary, and Interest on Capital posted?",
    options: [
      "Directly into the Fixed Capital Account",
      "Into each partner's Current Account (keeping Fixed Capital untouched except for fresh capital introduced or withdrawn)",
      "Into the Bank Account",
      "Into the Trading Account"
    ],
    correctAnswer: 1,
    explanation: "Under Fixed Capital, the Capital Account stays constant while annual earnings and withdrawals fluctuate inside each partner's Current Account.",
    speedTactic: "Fixed Capital -> Yearly profit/salary/drawings/interest go to CURRENT Account!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 246,
    text: "Under 'Fluctuating Capital Accounts', what happens to Partner's Share of Profit and Drawings at year-end?",
    options: [
      "They remain in a separate Current Account",
      "They are transferred to Suspense Account",
      "All appropriations (profit, salary, interest) and drawings are posted directly into each partner's single Capital Account",
      "Drawings are ignored"
    ],
    correctAnswer: 2,
    explanation: "When no separate Current Accounts exist, partners' Capital Accounts fluctuate annually as profits/salaries credit them and drawings/losses debit them.",
    speedTactic: "Fluctuating Capital = One combined Capital A/c per partner (no Current A/c)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 247,
    text: "How does a 'Debit Balance' on a partner's Current Account appear on the Partnership Statement of Financial Position (Balance Sheet)?",
    options: [
      "Added to partner's Fixed Capital",
      "Transferred to Goodwill",
      "Added to Trade Creditors",
      "Deducted from partners' equity (or shown separately as an amount due FROM the partner because drawings/losses exceeded accumulated earnings)"
    ],
    correctAnswer: 3,
    explanation: "A Credit Current balance means the firm owes the partner accumulated profit; a Debit Current balance means the partner overdrew past their profits and owes the firm.",
    speedTactic: "Partner Current A/c Dr Balance = Partner overdrew (reduces partner's equity)!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 248,
    text: "Why is 'Interest on a Partner's Loan' (e.g., 5% or agreed rate on extra cash lent to the firm by a partner) charged in the main Profit & Loss Account BEFORE Net Profit rather than in the Appropriation Account?",
    options: [
      "Because when lending extra funds beyond capital, the partner acts like an external creditor, making loan interest a mandatory business expense",
      "Because loan interest is only paid if profit is high",
      "To increase Taxable Profit",
      "Because it is actually Drawings"
    ],
    correctAnswer: 0,
    explanation: "Partner's loan interest is a legally enforceable debt charge against profit (P&L expense), NOT an optional profit appropriation.",
    speedTactic: "Interest on Partner's LOAN = P&L Expense (Charge); Interest on CAPITAL = Appropriation!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 249,
    text: "When a new partner is ADMITTED into an existing partnership, why are assets and liabilities revalued via a 'Revaluation Account'?",
    options: [
      "To avoid paying income tax",
      "To give the new partner half of past building gains for free",
      "So gains or losses in asset values accrued BEFORE the new partner joined are credited/debited solely to the OLD partners in their old profit-sharing ratio",
      "To convert fixed assets into cash"
    ],
    correctAnswer: 2,
    explanation: "Existing partners built up appreciation (or suffered impairments) before the newcomer arrived; Revaluation Profit/Loss adjusts ONLY Old Partners' Capital Accounts in their old ratio.",
    speedTactic: "Revaluation Gain/Loss on Admission -> Old Partners ONLY in OLD Ratio!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 250,
    text: "Upon admitting a new partner, Freehold Premises originally carried at ₦4,000,000 are revalued upward to ₦5,200,000, while Inventory of ₦800,000 is written down by ₦200,000. What is the net Revaluation Profit or Loss?",
    options: [
      "₦1,400,000 Profit",
      "₦600,000 Profit",
      "₦1,200,000 Loss",
      "₦1,000,000 Profit"
    ],
    correctAnswer: 3,
    explanation: "Gain on Premises (+₦1,200,000 Cr Revaluation) − Loss on Inventory (−₦200,000 Dr Revaluation) = +₦1,000,000 Net Revaluation Profit credited to old partners.",
    speedTactic: "Revaluation Profit = +1,200k − 200k = +1,000k Credit to Old Partners!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 251,
    text: "Why is 'Goodwill' valued when a new partner joins or an old partner retires?",
    options: [
      "To compensate existing/retiring partners for the firm's established reputation and future super-earning power built up before the ownership change",
      "To record petty cash shortages",
      "To replace land and buildings",
      "To reduce supplier invoices"
    ],
    correctAnswer: 0,
    explanation: "If Goodwill were ignored, an incoming partner would receive a share of future profits generated by old partners' years of effort without paying for it (or a retiring partner would walk away unpaid for built reputation).",
    speedTactic: "Goodwill adjustment ensures fair compensation for past brand/reputation effort!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 252,
    text: "Chuka and Dapo share profits 3:2. They admit Efe for a 1/5 share, valuing Goodwill at ₦500,000. Efe brings ₦100,000 cash as his share of Goodwill (NO Goodwill account is kept open in the books). How is that ₦100,000 credited?",
    options: [
      "Equally to Chuka and Dapo (₦50,000 each)",
      "To Chuka and Dapo in their sacrificing ratio (3:2 -> Chuka ₦60,000, Dapo ₦40,000)",
      "Credited entirely to Efe",
      "Debited to Bank and Credited to Sales"
    ],
    correctAnswer: 1,
    explanation: "When the new partner simply takes 1/5 and old partners keep their relative 3:2 split, old partners sacrifice in 3:2 ratio -> Chuka gets 3/5 × ₦100k = ₦60k; Dapo gets 2/5 × ₦100k = ₦40k.",
    speedTactic: "Incoming partner's Goodwill cash/premium -> Credited to Old Partners in SACRIFICING ratio!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 253,
    text: "Alternatively, if Goodwill of ₦400,000 is raised in full on admission (Dr Goodwill, Cr Old Partners in old ratio) and immediately written off without keeping Goodwill on the books, what entry writes off Goodwill?",
    options: [
      "Dr Goodwill ₦400,000; Cr All Partners in New Ratio",
      "Dr Bank; Cr Goodwill",
      "Dr Revaluation; Cr Cash",
      "Dr All Partners' Capital Accounts in NEW profit-sharing ratio; Cr Goodwill Account ₦400,000"
    ],
    correctAnswer: 3,
    explanation: "Raising Goodwill credits Old Partners (Old Ratio); writing it off debits ALL Partners including the incoming partner (New Ratio) so Goodwill closes to zero.",
    speedTactic: "Raise Goodwill: Dr GW / Cr Old (Old Ratio); Write off GW: Dr ALL (New Ratio) / Cr GW!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 254,
    text: "Partners Musa, Bala, and Yusuf share profits 2:2:1. Yusuf retires and Goodwill is valued at ₦250,000. How much Goodwill entitlement belongs to retiring partner Yusuf?",
    options: [
      "₦50,000",
      "₦100,000",
      "₦83,333",
      "₦250,000"
    ],
    correctAnswer: 0,
    explanation: "Yusuf's share = 1 / (2+2+1) = 1/5. Yusuf's Goodwill entitlement = 1/5 × ₦250,000 = ₦50,000 (borne by Musa & Bala in their gaining ratio).",
    speedTactic: "Retiring partner gets his exact fractional share of Goodwill: 1/5 × 250k = 50k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 255,
    text: "When a partner retires and the firm lacks liquid cash to pay off his entire Capital + Goodwill balance immediately, how is the unpaid sum treated on the Balance Sheet?",
    options: [
      "Written off to Bad Debts",
      "Transferred from his Capital Account into a 'Retiring Partner's Loan Account' (Liability earning agreed interest)",
      "Added to remaining partners' Drawings",
      "Credited to Sales"
    ],
    correctAnswer: 1,
    explanation: "Once a partner retires, he ceases to be an equity owner; any unsettled balance owed to him becomes a Loan Liability from the continuing firm.",
    speedTactic: "Unpaid balance on retirement -> Transfer to Partner's LOAN Account (Liability)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 256,
    text: "In Partnership Dissolution (winding up the business completely), which special account is opened to record selling off non-cash assets, paying liquidation expenses, and settling liabilities?",
    options: [
      "Appropriation Account",
      "Trading Account",
      "Realization Account",
      "Suspense Account"
    ],
    correctAnswer: 2,
    explanation: "Upon Dissolution (unlike admission/retirement which uses Revaluation Account), ALL non-cash assets are closed into the Realization Account to find overall Gain or Loss on winding up.",
    speedTactic: "Admission/Retirement = REVALUATION A/c; Dissolution (closing down) = REALIZATION A/c!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 257,
    text: "On dissolution of a partnership, in what strict order must cash proceeds realized from asset sales be applied under Partnership Law?",
    options: [
      "1) Dissolution costs & Outside Creditors first -> 2) Partners' Loans -> 3) Partners' Capital balances -> 4) Any surplus in profit-sharing ratio",
      "Partners' Capital first, then Outside Creditors, then Partners' Loans",
      "Partners' Drawings first, then Bank Loan",
      "All claims divided equally at once"
    ],
    correctAnswer: 0,
    explanation: "External creditors (and realization costs) always get paid first, then internal partner advances/loans, and finally partners' equity capital.",
    speedTactic: "Dissolution Pay Order: Outside Creditors -> Partner Loans -> Partner Capital -> Surplus Profit Ratio!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 258,
    text: "If a partner personally takes over a firm's motor vehicle valued at ₦1,400,000 during dissolution instead of receiving cash, what double entry is made?",
    options: [
      "Dr Bank ₦1,400,000; Cr Realization ₦1,400,000",
      "Dr Partner's Capital Account ₦1,400,000; Cr Realization Account ₦1,400,000",
      "Dr Realization ₦1,400,000; Cr Partner's Capital ₦1,400,000",
      "Dr Motor Vehicles ₦1,400,000; Cr Cash ₦1,400,000"
    ],
    correctAnswer: 1,
    explanation: "Taking an asset reduces how much cash the firm must pay that partner at final settlement -> Debit Partner's Capital Account, Credit Realization Account.",
    speedTactic: "Partner takes over asset on dissolution -> DR Partner's Capital | CR Realization!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 259,
    text: "During dissolution, book value of non-cash assets transferred to Realization is ₦2,000,000. Assets sell for ₦1,750,000 cash, creditors of ₦400,000 accept ₦380,000 in full settlement, and dissolution expenses are ₦30,000. Calculate Realization Loss:",
    options: [
      "₦250,000 Loss",
      "₦280,000 Loss",
      "₦260,000 Loss",
      "₦230,000 Loss"
    ],
    correctAnswer: 2,
    explanation: "Asset disposal loss = 2,000k − 1,750k = ₦250k loss. Creditor discount gained = 400k − 380k = +₦20k gain. Liquidation expense = −₦30k loss. Net Realization Loss = −250k + 20k − 30k = ₦260,000 Loss!",
    speedTactic: "Realization: Dr(2,000 + 30 expense = 2,030) vs Cr(1,750 proceeds + 20 disc = 1,770) -> 260k Loss!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 260,
    text: "What does the landmark legal rule in 'Garner v. Murray (1904)' dictate when a partnership dissolves and ONE partner becomes insolvent (unable to pay his debit capital deficiency)?",
    options: [
      "Outside creditors lose their money first",
      "The bank pays the insolvent partner's share",
      "The deficiency is always split equally",
      "Unless agreed otherwise, solvent partners share the insolvent partner's capital deficiency in proportion to their LAST AGREED CAPITAL balances (not profit-sharing ratio), after bringing in cash for their own share of realization loss"
    ],
    correctAnswer: 3,
    explanation: "Under Garner v. Murray: 1) Solvent partners contribute cash equal to their share of Realization Loss; 2) The insolvent partner's final debit balance is borne by solvent partners in their Capital Ratio (Fixed Capital, or pre-dissolution Capital).",
    speedTactic: "Garner v. Murray: Insolvent partner's capital deficit is shared by solvent partners in CAPITAL RATIO!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 261,
    text: "Why does the 'Bank Account' automatically close to ZERO at the very end of a partnership dissolution exercise?",
    options: [
      "Because all funds are lost",
      "Because after collecting asset proceeds, paying liabilities/expenses, and paying out final closing Capital balances to partners, every naira in the partnership bank is distributed",
      "Because banks confiscate residual equity",
      "Because liabilities exceed assets"
    ],
    correctAnswer: 1,
    explanation: "Closing the Bank Account to zero serves as the ultimate double-entry proof check in dissolution accounting!",
    speedTactic: "Dissolution self-check: Final cash paid to partners MUST empty Bank A/c to ZERO!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 262,
    text: "In a partnership with Capital balances A = ₦600,000 and B = ₦400,000 sharing profits equally, Partner C is insolvent with a debit deficiency of ₦100,000. Applying Garner v. Murray (fixed capitals), how much of C's deficiency does A bear?",
    options: [
      "₦50,000",
      "₦40,000",
      "₦60,000",
      "₦100,000"
    ],
    correctAnswer: 2,
    explanation: "Solvent Capital Ratio of A : B = 600,000 : 400,000 = 3 : 2. A's share of C's ₦100,000 deficiency = 3/5 × ₦100,000 = ₦60,000.",
    speedTactic: "Capital Ratio 600:400 = 3:2 -> A pays 3/5 × 100k = 60k!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 263,
    text: "Which type of partner contributes capital and shares profits, has LIMITED liability, and is legally barred from managing day-to-day operations under Nigerian Limited Partnership law?",
    options: [
      "General Partner",
      "Managing Partner",
      "Nominal (Quasi) Partner",
      "Limited Partner"
    ],
    correctAnswer: 3,
    explanation: "A Limited Partnership must have at least one General Partner with unlimited liability and one or more Limited Partners whose liability is capped at their capital contribution, provided they stay out of active management.",
    speedTactic: "Capped liability + No day-to-day management = Limited Partner!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 264,
    text: "When a business maintains 'Average Profit' vs 'Super Profit' valuation for Partnership Goodwill, what is 'Super Profit'?",
    options: [
      "The excess of actual average annual profits over the normal expected return on capital employed in that industry",
      "Total annual sales revenue",
      "Gross profit minus rent",
      "Opening capital plus drawings"
    ],
    correctAnswer: 0,
    explanation: "Super Profit = Average Maintainable Profit − Normal Profit (Normal Rate of Return × Capital Employed). Goodwill is often a multiple (e.g., 3 years' purchase) of Super Profit.",
    speedTactic: "Super Profit = Actual Avg Profit − Normal Expected Return!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 265,
    text: "A partnership earns Average Profit of ₦900,000 on Capital Employed of ₦4,000,000 where normal industry return is 15%. Goodwill is valued at 3 years' purchase of Super Profit. Calculate Goodwill:",
    options: [
      "₦600,000",
      "₦2,700,000",
      "₦900,000",
      "₦300,000"
    ],
    correctAnswer: 2,
    explanation: "Normal Profit = 15% × ₦4,000,000 = ₦600,000. Super Profit = ₦900,000 − ₦600,000 = ₦300,000. Goodwill = 3 × ₦300,000 = ₦900,000!",
    speedTactic: "Normal = 15% × 4m = 600k -> Super = 900 − 600 = 300k -> 3 yrs = 900k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 266,
    text: "Why is 'Interest on Drawings' charged to partners who withdraw cash frequently during the year?",
    options: [
      "To convert drawings into salaries",
      "To increase closing inventory",
      "To pay external bank loans",
      "To discourage excessive early cash withdrawals from working capital and ensure fairness to partners who leave profits invested"
    ],
    correctAnswer: 3,
    explanation: "Charging Interest on Drawings penalizes uneven early cash withdrawals and compensates partners whose funds stay in the firm.",
    speedTactic: "Interest on Drawings = Discourages heavy early withdrawals & promotes equity among partners!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 267,
    text: "Partner Tola withdraws ₦20,000 at the END of every quarter during 2026 (March 31, June 30, Sept 30, Dec 31). Annual Interest on Drawings is 10% p.a. How much interest is charged for 2026?",
    options: [
      "₦3,000",
      "₦8,000",
      "₦4,000",
      "₦5,000"
    ],
    correctAnswer: 0,
    explanation: "31 Mar (9 mos): 20k × 10% × 9/12 = 1,500; 30 Jun (6 mos): 1,000; 30 Sep (3 mos): 500; 31 Dec (0 mos): 0. Total = 1,500 + 1,000 + 500 = ₦3,000! (Average period shortcut = 4.5/12 × 80k × 10% = ₦3,000).",
    speedTactic: "End-of-quarter avg months = (9+0)/2 = 4.5 mos -> 80k × 10% × 4.5/12 = 3,000!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 268,
    text: "When a partnership incurs a NET LOSS for the year, how do Interest on Capital and Partner Salaries normally operate unless the Deed specifies otherwise?",
    options: [
      "Still paid out in full to double the loss",
      "Usually NOT appropriated out of a loss (or if agreed, they deepen the residual loss shared by partners in profit-sharing ratio)",
      "Converted into Goodwill",
      "Transferred to Creditors"
    ],
    correctAnswer: 1,
    explanation: "Strictly, profit appropriations (Interest on Capital/Salaries) apply out of positive profits; if a Deed mandates them even during a loss, they widen the divisible loss split in profit-sharing ratio.",
    speedTactic: "Appropriations distribute positive profit; if forced during loss, residual loss increases!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 269,
    text: "What happens to a 'Joint Life Policy' taken by a partnership upon the death of one partner?",
    options: [
      "It expires worthless",
      "It reduces Bank Balance",
      "The insurer becomes a new partner",
      "The insurance payout received provides liquid cash to settle the deceased partner's Capital, Goodwill, and profit share without forcing asset liquidation"
    ],
    correctAnswer: 3,
    explanation: "Partnerships insure partners' lives so sudden death does not cripple working capital when settling the deceased partner's estate.",
    speedTactic: "Joint Life Policy = Cash cushion to pay off a deceased partner's estate smoothly!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 270,
    text: "If an existing partner (Kemi) receives a 'Guaranteed Minimum Profit' of ₦150,000 from senior partner (Tunde), and Kemi's calculated share of total profit is only ₦115,000, what happens?",
    options: [
      "Kemi receives ₦150,000, and the ₦35,000 shortfall is deducted from Tunde's share of profit",
      "Kemi settles for ₦115,000",
      "The firm borrows ₦35,000 from a bank",
      "Closing Stock rises by ₦35,000"
    ],
    correctAnswer: 0,
    explanation: "Under a profit guarantee, the guaranteed partner receives at least the minimum floor, while the guarantor partner absorbs any deficit from his own share.",
    speedTactic: "Minimum Profit Guarantee: Shortfall (150k − 115k = 35k) deducted from Guarantor's share!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 271,
    text: "When an asset is revalued DOWNWARD upon admission of a new partner (e.g., old equipment drops from ₦500,000 to ₦380,000), what double entry is passed?",
    options: [
      "Dr Equipment ₦120,000; Cr Revaluation ₦120,000",
      "Dr Revaluation Account ₦120,000; Cr Equipment Account ₦120,000",
      "Dr Cash ₦120,000; Cr Revaluation ₦120,000",
      "Dr New Partner ₦120,000; Cr Equipment ₦120,000"
    ],
    correctAnswer: 1,
    explanation: "Asset reductions are losses on Revaluation (Debit Revaluation Account) and lower the carrying amount of Equipment (Credit Equipment Account).",
    speedTactic: "Revaluation A/c acts like P&L: Losses -> DR Revaluation | Gains -> CR Revaluation!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 272,
    text: "Suppose X and Y share profits 2:1. They admit Z for 1/4 share of future profits, which Z acquires equally (1/8 each) from X and Y. What is the new profit-sharing ratio of X : Y : Z?",
    options: [
      "2 : 1 : 1",
      "3 : 2 : 1",
      "13 : 5 : 6",
      "8 : 4 : 3"
    ],
    correctAnswer: 2,
    explanation: "X new = 2/3 − 1/8 = (16 − 3)/24 = 13/24. Y new = 1/3 − 1/8 = (8 − 3)/24 = 5/24. Z = 1/4 = 6/24. New Ratio = 13 : 5 : 6!",
    speedTactic: "Subtract exact sacrifices (2/3 − 1/8 = 13/24; 1/3 − 1/8 = 5/24; Z = 6/24 -> 13:5:6)!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 273,
    text: "Under 'CAMA 2020 (Nigeria)', generally what is the maximum number of partners allowed in an ordinary trading partnership (excluding certain registered professional firms like lawyers/accountants)?",
    options: [
      "20 partners",
      "5 partners",
      "50 partners",
      "Unlimited"
    ],
    correctAnswer: 0,
    explanation: "CAMA limits general partnerships to 20 partners (min 2), exempting qualified professional firms such as accountants and legal practitioners (and introduces LLP/LP structures).",
    speedTactic: "Ordinary Trading Partnership in Nigeria = Min 2, Max 20 (exempts Accountants/Lawyers)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 274,
    text: "On dissolution, why is 'Cash in Hand / Bank Balance' NOT transferred into the Realization Account?",
    options: [
      "Cash has no value",
      "Cash is already liquid legal tender—you do not 'realize' (sell) cash for cash! Instead, proceeds of selling other assets flow INTO the Bank Account",
      "Bank overdrafts are illegal",
      "Cash belongs to employees"
    ],
    correctAnswer: 1,
    explanation: "Only non-cash assets requiring disposal (machinery, stock, debtors, buildings) enter the Realization Account; Cash/Bank remains open to receive sale proceeds and pay creditors and partners.",
    speedTactic: "Transfer ALL assets EXCEPT Cash/Bank into Realization A/c!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 275,
    text: "If an unrecorded asset (such as fully depreciated office computers worth ₦60,000) is discovered and sold during partnership dissolution, how is the ₦60,000 recorded?",
    options: [
      "Ignored because it was not on the Balance Sheet",
      "Cr Drawings ₦60,000",
      "Dr Bank ₦60,000; Cr Realization Account ₦60,000 (increasing Realization Gain / reducing Loss)",
      "Dr Capital ₦60,000"
    ],
    correctAnswer: 2,
    explanation: "Sale of any unrecorded asset produces pure cash inflow and a realization gain -> Debit Bank, Credit Realization.",
    speedTactic: "Unrecorded asset sold during dissolution -> DR Bank | CR Realization!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 276,
    text: "Similarly, if an unrecorded liability of ₦35,000 (such as an overdue utility claim) surfaces and is paid during dissolution, what double entry applies?",
    options: [
      "Dr Bank ₦35,000; Cr Realization ₦35,000",
      "No entry required",
      "Dr Capital ₦35,000; Cr Debtors ₦35,000",
      "Dr Realization Account ₦35,000; Cr Bank Account ₦35,000"
    ],
    correctAnswer: 3,
    explanation: "Paying an unrecorded debt creates a dissolution loss (Dr Realization) and reduces cash (Cr Bank).",
    speedTactic: "Unrecorded liability paid on dissolution -> DR Realization | CR Bank!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 277,
    text: "In a firm's Current Account for Partner Obi: Opening Credit balance = ₦45,000; Interest on Capital = ₦25,000; Share of Profit = ₦110,000; Drawings = ₦60,000; Interest on Drawings = ₦5,000. Find Closing Current Account balance:",
    options: [
      "₦125,000 Credit",
      "₦115,000 Credit",
      "₦180,000 Credit",
      "₦105,000 Credit"
    ],
    correctAnswer: 1,
    explanation: "Credits = 45k + 25k + 110k = ₦180,000. Debits = 60k + 5k = ₦65,000. Closing Credit balance = 180k − 65k = ₦115,000 Credit.",
    speedTactic: "(45 + 25 + 110) − (60 + 5) = 180 − 65 = 115k Credit!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 278,
    text: "What does 'Piecemeal Distribution' mean when dissolving a large partnership over several months?",
    options: [
      "Selling goods at a discount to staff",
      "Converting the partnership into a cooperative",
      "Distributing cash to creditors and partners gradually in installments as assets are progressively sold, without overpaying any partner",
      "Destroying old ledgers bit by bit"
    ],
    correctAnswer: 2,
    explanation: "Because real-world liquidations take months, piecemeal distribution (using Surplus Capital or Maximum Possible Loss methods) pays cash safely in stages as collections arrive.",
    speedTactic: "Piecemeal Distribution = Paying cash safely in installments as assets sell gradually!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 279,
    text: "If Partner Emeka's Capital balance is ₦500,000, Current Account is ₦80,000 Credit, Loan to Firm is ₦100,000, and his share of Realization Loss is ₦70,000, how much final cash payout does Emeka receive upon dissolution?",
    options: [
      "₦510,000",
      "₦680,000",
      "₦410,000",
      "₦610,000 (₦100,000 Loan repayment + ₦510,000 Equity settlement)"
    ],
    correctAnswer: 3,
    explanation: "Loan repaid in full = ₦100,000. Net Capital/Current = 500k + 80k − 70k (loss) = ₦510,000. Total cash paid to Emeka = ₦100,000 + ₦510,000 = ₦610,000.",
    speedTactic: "Loan (100k) + Equity (500 + 80 − 70 = 510k) = 610k Total Cash Payout!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 280,
    text: "Which key document spells out partners' capital contributions, profit/loss ratios, interest rates, salaries, and retirement/goodwill valuation terms?",
    options: [
      "Partnership Deed (Articles of Partnership)",
      "Memorandum of Association",
      "Share Certificate",
      "Trial Balance"
    ],
    correctAnswer: 0,
    explanation: "A written Partnership Deed prevents internal disputes by overriding default statutory equal-sharing rules with custom mutually agreed clauses.",
    speedTactic: "Written partnership constitution = Partnership Deed / Articles of Partnership!",
    topic: TOPIC,
    difficulty: 'Easy'
  }
];
