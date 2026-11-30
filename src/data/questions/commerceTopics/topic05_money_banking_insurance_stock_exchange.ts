import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Money, Banking, Insurance, Stock Exchange';
const TAG = LIKELY_REPEATED_TAG;

export const commerceTopic05: Question[] = [
  {
    id: 161,
    text: "Which four essential functions does MONEY perform in a modern economy?",
    options: [
      "Medium of exchange, Measure of value (unit of account), Store of value, and Standard for deferred payments",
      "Manufacturing, warehousing, shipping, and insuring",
      "Printing, taxing, exporting, and importing",
      "Advertising, branding, packaging, and selling"
    ],
    correctAnswer: 0,
    explanation: "Notice how high inflation undermines money's 'store of value' and 'standard for deferred payments' functions even while cash still circulates as a medium of exchange.",
    speedTactic: "4 Functions of Money: Medium of Exchange + Measure of Value + Store of Value + Deferred Payment!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 162,
    text: "Which qualities make modern currency notes/coins and digital balances effective as Money?",
    options: [
      "Perishability, extreme weight, and rarity only",
      "General acceptability (legal tender), portability, durability, divisibility into small units, homogeneity/uniformity, recognizability, and relative scarcity",
      "Unlimited supply printed daily",
      "Melting easily in tropical heat"
    ],
    correctAnswer: 1,
    explanation: "General acceptability backed by legal-tender status and controlled scarcity (managed by the Central Bank) keeps purchasing power credible.",
    speedTactic: "Qualities: Acceptability + Portability + Durability + Divisibility + Homogeneity + Scarcity!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 163,
    text: "What distinguishes a 'Current Account (Demand Deposit)' from a 'Savings Account' and a 'Fixed (Time) Deposit Account' at a commercial bank?",
    options: [
      "Savings accounts use cheque books daily",
      "Fixed deposits permit free unlimited cheque writing",
      "A Current Account allows withdrawals on demand via cheques/transfers/ATM (often zero/low interest, eligible for overdrafts); Savings pays modest interest for personal accumulation; Fixed Deposit locks funds for a stated period (30–365 days) at higher interest",
      "Current accounts forbid business owners"
    ],
    correctAnswer: 2,
    explanation: "Overdraft facilities are uniquely attached to Current Accounts, allowing pre-approved customers to withdraw beyond their credit balance temporarily and pay interest only on the overdrawn amount used.",
    speedTactic: "Current = Cheques + Overdraft; Savings = Passbook/Card + Interest; Fixed = Locked term + Highest interest!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 164,
    text: "What is the effect of drawing TWO PARALLEL TRANSVERSE LINES across the face of a cheque ('Crossing a Cheque')?",
    options: [
      "The cheque becomes cancelled and worthless",
      "Anyone can cash it immediately at any supermarket",
      "The bank doubles the amount written",
      "The cheque CANNOT be cashed over the bank counter; it MUST be paid into a bank account (enhancing security and traceability against theft)"
    ],
    correctAnswer: 3,
    explanation: "General crossing ('& Co.' or blank parallel lines) pays into ANY bank account; Special crossing names a SPECIFIC bank between lines; 'Account Payee Only' bars endorsement to third parties.",
    speedTactic: "Crossed Cheque = Cannot cash over counter -> MUST pass through a bank account (anti-theft safety)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 165,
    text: "Under what common reasons will a commercial bank DISHONOUR ('bounce') a customer's cheque?",
    options: [
      "Because the payee lives in another city",
      "Insufficient funds (NSF/R/D), mismatched signature, post-dated cheque presented early, stale cheque (>6 months old), words and figures disagreeing, or drawer's death/stop-payment notice",
      "Because the cheque is crossed",
      "Because it is written in blue ink"
    ],
    correctAnswer: 1,
    explanation: "A cheque older than 6 months is 'stale'; one dated in the future is 'post-dated' (payable only on/after that date); 'Refer to Drawer (R/D)' usually signals insufficient funds.",
    speedTactic: "Dishonour Reasons = Insufficient funds (R/D) + Bad signature + Stale (>6 mos) + Post-dated + Words≠Figures!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 166,
    text: "Who are the THREE named parties on an ordinary Cheque?",
    options: [
      "Insurer, Broker, and Underwriter",
      "Consignor, Carrier, and Consignee",
      "Drawer (account holder signing/writing the cheque), Drawee (the bank ordered to pay), and Payee (person/firm receiving the money)",
      "Lessor, Lessee, and Guarantor"
    ],
    correctAnswer: 2,
    explanation: "Remember: Drawer writes it; Drawee is always a BANK; Payee gets paid (and can endorse an 'order' cheque unless marked Account Payee Only).",
    speedTactic: "Cheque Parties: Drawer (Signer) -> Drawee (Bank) -> Payee (Receiver)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 167,
    text: "Which functions uniquely belong to the CENTRAL BANK OF NIGERIA (CBN) rather than profit-seeking commercial banks?",
    options: [
      "Accepting petty retail savings deposits from school students",
      "Issuing supermarket loyalty cards",
      "Selling motor insurance policies",
      "Issuing legal tender currency (Naira), acting as banker & adviser to the Federal Government, acting as bankers' bank & 'lender of last resort', managing external reserves/FX, and controlling money supply via Monetary Policy"
    ],
    correctAnswer: 3,
    explanation: "Alongside NDIC (Nigeria Deposit Insurance Corporation, protecting depositors if a bank fails), the CBN regulates commercial, merchant, microfinance, and digital banks.",
    speedTactic: "CBN = Currency issuer + Govt banker + Bankers' bank (Lender of last resort) + Monetary policy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 168,
    text: "How does a 'Standing Order' differ from a 'Direct Debit' at a commercial bank?",
    options: [
      "A Standing Order is instructed by the account holder to pay a FIXED regular sum on fixed dates (e.g., ₦50,000 monthly rent), whereas a Direct Debit authorizes a creditor/utility to pull VARIABLE amounts as bills fluctuate (e.g., monthly electricity/postpaid bills)",
      "Standing orders vary wildly every month",
      "Direct debits work only with physical coins",
      "Standing orders cannot pay insurance premiums"
    ],
    correctAnswer: 0,
    explanation: "Customer controls fixed Standing Order amounts; Vendor pulls billed variable Direct Debit amounts under prior mandate.",
    speedTactic: "Standing Order = Customer pushes FIXED amount; Direct Debit = Creditor pulls VARIABLE billed amount!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 169,
    text: "Which statement explains 'Credit Creation' by commercial banks?",
    options: [
      "Printing Naira banknotes in bank basements",
      "Giving loans without charging interest",
      "Keeping only a fractional Cash Reserve Ratio of deposits while lending out the excess—which gets re-deposited and re-lent across the banking system, multiplying total bank deposits (Money Multiplier = 1 ÷ Cash Reserve Ratio)",
      "Seizing customer jewellery"
    ],
    correctAnswer: 2,
    explanation: "If Cash Reserve Ratio = 20% (0.20), a ₦1,000,000 primary deposit can theoretically expand total deposits up to ₦1,000,000 ÷ 0.20 = ₦5,000,000—which is why CBN raises CRR to curb inflation!",
    speedTactic: "Credit Multiplier = 1 / CRR -> Higher CBN Cash Reserve Ratio REDUCES bank lending!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 170,
    text: "How do 'Merchant (Investment) Banks' differ from 'Commercial (Retail) Banks' and 'Development Banks' (like BOI – Bank of Industry)?",
    options: [
      "Merchant banks run corner ATM queues",
      "Commercial banks cannot issue debit cards",
      "Development banks forbid factory loans",
      "Commercial banks serve general retail/SME deposits and short/medium loans; Merchant banks focus on wholesale corporate finance, IPO share underwriting, equipment leasing, and M&A advisory; Development banks (BOI, BOA, DBN) supply long-term concessionary capital for industry and agriculture"
    ],
    correctAnswer: 3,
    explanation: "Remember Nigeria's specialized banks: BOI (industry), Bank of Agriculture/BOA (farming), FMBN (mortgages/housing), NEXIM (export-import).",
    speedTactic: "Commercial = Retail/SME; Merchant = Corporate/IPO/Leasing; Development (BOI/BOA/NEXIM) = Long-term sectoral growth!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 171,
    text: "In Insurance, what distinguishes an 'Insurable Risk' from a 'Non-Insurable (Speculative) Risk'?",
    options: [
      "Insurable risks (fire, marine shipwreck, motor accident, burglary) are pure accidental risks whose statistical probability can be calculated actuarially from large loss histories, whereas non-insurable risks (losses from poor management, fashion changes, war, gambling) cannot be statistically predicted fairly",
      "Fire and theft are non-insurable",
      "Fashion failure is always insured cheaply",
      "Insurance covers deliberate self-harm"
    ],
    correctAnswer: 0,
    explanation: "Insurance pools pure accidental losses across many policyholders ('the fortunate pay for the unfortunate'), never rewarding reckless business incompetence or deliberate arson.",
    speedTactic: "Insurable = Pure calculable accident (fire/marine/theft); Non-insurable = Speculative loss (bad mgmt/fashion/gambling)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 172,
    text: "Which fundamental principle of insurance requires BOTH proposer and insurer to disclose ALL material facts honestly—otherwise the policy becomes voidable?",
    options: [
      "Subrogation",
      "Utmost Good Faith (Uberrimae Fidei)",
      "Proximate Cause",
      "Contribution"
    ],
    correctAnswer: 1,
    explanation: "For example, concealing a chronic heart condition on life cover or hiding stored fireworks inside an insured shop breaches Uberrimae Fidei, entitling the insurer to void the claim.",
    speedTactic: "Honest full disclosure of material facts = UTMOST GOOD FAITH (Uberrimae Fidei)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 173,
    text: "What does the insurance principle of 'Indemnity' establish, and which major policy class is an EXCEPTION to strict indemnity?",
    options: [
      "Fire insurance pays double profit",
      "Marine insurance allows profit from sinking ships",
      "Motor insurance pays triple car value",
      "Indemnity restores the insured to the EXACT financial position enjoyed immediately before the loss (never letting them profit from disaster); LIFE ASSURANCE is the exception because a human life cannot be valued or replaced in cash"
    ],
    correctAnswer: 3,
    explanation: "Two corollary principles enforce Indemnity: SUBROGATION (once paid in full, insurer inherits the scrap/right to sue the negligent third party) and CONTRIBUTION (if double-insured with two firms, they share the single payout proportionally).",
    speedTactic: "Indemnity = Restore exact pre-loss position (NO profit) -> Exception = LIFE ASSURANCE! (Subrogation + Contribution enforce indemnity)",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 174,
    text: "A warehouse worth ₦20,000,000 is UNDER-INSURED for only ₦12,000,000 under a fire policy containing an 'Average Clause'. A fire causes ₦5,000,000 worth of damage. How much will the insurer pay?",
    options: [
      "₦3,000,000",
      "₦5,000,000",
      "₦12,000,000",
      "₦2,500,000"
    ],
    correctAnswer: 0,
    explanation: "Average Clause pro-rata formula: Payout = (Sum Insured ÷ True Market Value) × Actual Loss = (12,000,000 ÷ 20,000,000) × 5,000,000 = 0.6 × 5,000,000 = ₦3,000,000 (the owner bears 40% self-insurance!).",
    speedTactic: "Average Clause Payout = (Insured ÷ Full Value) × Loss -> (12/20) × 5M = ₦3M!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 175,
    text: "How does 'Insurable Interest' prevent insurance policies from turning into gambling?",
    options: [
      "It allows anyone to insure a stranger's luxury car",
      "It requires the policyholder to have a direct legal/financial stake in the life or property insured—meaning they stand to gain from its preservation and suffer genuine financial loss if damaged or lost",
      "It doubles annual premiums",
      "It eliminates marine cover"
    ],
    correctAnswer: 1,
    explanation: "You can insure your own house, your spouse, or a debtor's life up to the loan owed—never a random stranger's house hoping it burns down!",
    speedTactic: "Insurable Interest = You must suffer direct financial loss if the insured asset/person is harmed!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 176,
    text: "What does the principle of 'Proximate Cause' determine when an insured asset suffers damage from a chain of events?",
    options: [
      "The distance between the fire station and the shop",
      "The exact minute the premium was paid",
      "That the insurer pays ONLY if the direct, dominant, immediate active cause of loss is an insured peril covered by the policy (not an excluded cause)",
      "Whether two insurers share costs"
    ],
    correctAnswer: 2,
    explanation: "For example, if a fire policy covers water damage caused directly by firemen putting out an accidental fire, fire is the proximate cause (covered); if war bombing (excluded) triggers a fire, war is proximate (excluded).",
    speedTactic: "Proximate Cause = Closest dominant effective cause must be an INSURED peril!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 177,
    text: "Contrast 'Comprehensive Motor Insurance' with 'Third-Party Only Motor Insurance' (mandatory minimum by Nigerian law) and 'Fidelity Guarantee Insurance'.",
    options: [
      "Third-Party covers only injury/property damage inflicted on OTHER road users; Comprehensive covers third parties PLUS theft/fire/collision damage to the policyholder's own vehicle; Fidelity Guarantee protects employers against employee cash/stock embezzlement",
      "Third-party covers the owner's own sports car repairs",
      "Fidelity Guarantee covers shipping storms",
      "Comprehensive excludes third-party victims"
    ],
    correctAnswer: 0,
    explanation: "Note NAICOM (National Insurance Commission) enforces compulsory statutory third-party motor and builders' liability covers in Nigeria.",
    speedTactic: "3rd-Party = Others only; Comprehensive = Others + Own vehicle; Fidelity Guarantee = Staff fraud/theft!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 178,
    text: "In Marine Insurance, distinguish between 'Particular Average' and 'General Average' losses.",
    options: [
      "General Average covers only a single passenger's suitcase",
      "Particular Average is accidental partial loss falling solely on the specific owner/insurer of that damaged cargo/hull, whereas General Average occurs when cargo is deliberately jettisoned ('sacrificed') to save the entire vessel and remaining cargo—so shipowner and ALL cargo owners share the loss proportionally",
      "Particular Average involves sinking the entire ship deliberately",
      "General Average applies to desert trucks"
    ],
    correctAnswer: 1,
    explanation: "Remember 'Jettison for common safety = General Average (shared by all benefited owners)'; accidental damage to one batch = Particular Average.",
    speedTactic: "General Average = Deliberate sacrifice (jettison) to save ship -> ALL share cost; Particular = Single accidental loss!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 179,
    text: "What is 'Re-insurance' in the global insurance industry?",
    options: [
      "Cancelling a customer's car policy twice",
      "Refusing to pay valid claims",
      "An insurance company transferring part of an unusually massive risk (e.g., an oil refinery, commercial jet, or satellite) to another giant insurer/re-insurer (like Africa Re or Swiss Re) to avoid bankruptcy from one catastrophe",
      "Doubling policyholder deductibles"
    ],
    correctAnswer: 2,
    explanation: "Re-insurance spreads mega-catastrophe risks globally so domestic insurers can underwrite multibillion-naira infrastructure safely.",
    speedTactic: "Re-insurance = Insurer insuring mega-risks with another bigger insurer!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 180,
    text: "What is the core difference between the 'Money Market' and the 'Capital Market' (such as the Nigerian Exchange Group, NGX)?",
    options: [
      "Money market trades 30-year bonds; capital market trades 7-day bills",
      "Money markets exist only abroad",
      "Capital markets ban equity shares",
      "The Money Market trades SHORT-TERM debt instruments (<1 year: Treasury Bills, Commercial Paper, interbank call loans) for working-capital liquidity, whereas the Capital Market mobilizes LONG-TERM funds (>1 year: company shares/equities and government/corporate bonds) for factory and infrastructure expansion"
    ],
    correctAnswer: 3,
    explanation: "Key regulators: CBN oversees the Money Market; SEC (Securities and Exchange Commission) regulates the Capital Market (NGX, FMDQ, NASD).",
    speedTactic: "Money Market = Short-term (<1 yr, T-Bills/CBN); Capital Market = Long-term (Shares/Bonds, NGX/SEC)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 181,
    text: "On a Stock Exchange (like NGX), distinguish clearly between 'Bulls', 'Bears', and 'Stags'.",
    options: [
      "Bears expect prices to soar; Bulls expect prices to crash",
      "A Bull speculator buys shares expecting prices to RISE to sell at a profit (optimistic); a Bear sells shares expecting prices to FALL to buy back cheaper (pessimistic); a Stag applies exclusively for brand-new IPO share issues hoping to sell immediately at a premium upon listing",
      "Stags refuse to touch new IPOs",
      "Bulls only trade agricultural cattle"
    ],
    correctAnswer: 1,
    explanation: "Remember: Bull charges horns UP (rising market); Bear swipes paws DOWN (falling market); Stag leaps swiftly into new IPOs!",
    speedTactic: "Bull = UP (optimist); Bear = DOWN (pessimist); Stag = Quick IPO flipper!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 182,
    text: "How does a 'Stockbroker' differ from a traditional 'Jobber / Market Maker' on a stock exchange?",
    options: [
      "Brokers own shares solely as wholesalers; jobbers deal directly with retail investors",
      "Jobbers work strictly for commercial banks",
      "A Stockbroker acts as an AGENT buying/selling securities on behalf of public clients for a commission ('brokerage'), whereas a Jobber/Market Maker deals as a PRINCIPAL quoting two-way bid/ask prices to brokers for a profit spread ('jobber's turn')",
      "Brokers print company share certificates"
    ],
    correctAnswer: 2,
    explanation: "Modern electronic exchanges (like NGX automated trading) match broker orders electronically alongside designated market makers providing liquidity.",
    speedTactic: "Broker = Client AGENT (earns commission); Jobber/Market Maker = PRINCIPAL (earns bid-ask spread)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 183,
    text: "What does 'Cum Div' vs 'Ex Div' mean when shares are quoted around a dividend announcement on the Stock Exchange?",
    options: [
      "Cum div shares carry zero voting rights",
      "Both apply only to government Treasury Bills",
      "Ex div shares double in price automatically",
      "'Cum Div' (with dividend) means the buyer receives the upcoming declared dividend; 'Ex Div' (without dividend) means the SELLER keeps the declared dividend because the register closure date has passed"
    ],
    correctAnswer: 3,
    explanation: "Share prices usually dip slightly on the ex-dividend date by roughly the dividend per share value.",
    speedTactic: "Cum Div = Buyer gets dividend; Ex Div = Seller keeps current dividend!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 184,
    text: "What vital economic functions does the Nigerian Exchange Group (NGX) perform for Nigeria's economy?",
    options: [
      "Mobilizing long-term capital for companies and governments (bonds), providing a liquid secondary market so investors can cash out shares anytime, valuing firms daily via market prices, and enforcing corporate governance disclosure",
      "Collecting VAT on retail bread",
      "Issuing Naira banknotes",
      "Regulating seaports"
    ],
    correctAnswer: 0,
    explanation: "Without a liquid secondary market (NGX), savers would hesitate to lock money into 20-year factory shares!",
    speedTactic: "Stock Exchange Roles = Long-term capital raising + Share liquidity + Price discovery + Governance!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 185,
    text: "What is the 'Primary Market' vs the 'Secondary Market' in capital-market operations?",
    options: [
      "Primary market sells agricultural yams; secondary sells used cars",
      "Secondary market raises fresh cash for the company every Tuesday",
      "The Primary Market is where brand-new securities (IPOs, Rights Issues, new Govt Bonds) are sold FIRST time directly raising fresh funds for the issuer; the Secondary Market is where existing investors trade already-issued securities among themselves on NGX",
      "Both forbid pension funds"
    ],
    correctAnswer: 2,
    explanation: "When you buy Dangote Cement shares today on NGX from another investor, the money goes to that selling investor (Secondary Market)—not Dangote's bank account!",
    speedTactic: "Primary = New shares -> Cash goes to ISSUER; Secondary = Existing shares -> Cash between INVESTORS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 186,
    text: "What protection does the Nigeria Deposit Insurance Corporation (NDIC) provide to ordinary bank customers?",
    options: [
      "Guaranteed 50% annual stock profits",
      "Issues foreign visas",
      "Pays off unpaid personal car loans",
      "Insures depositors' funds in licensed banks up to statutory coverage limits, supervises banks jointly with CBN, and manages orderly payout/liquidation if a bank fails—preventing panic bank runs"
    ],
    correctAnswer: 3,
    explanation: "Deposit insurance bolsters public confidence in commercial, microfinance, and payment-service banks.",
    speedTactic: "NDIC = Protects bank depositors up to insured limits & resolves failing banks!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 187,
    text: "What is a 'Central Bank Digital Currency (CBDC)' such as Nigeria's eNaira compared with decentralized cryptocurrencies?",
    options: [
      "A CBDC is official digital legal tender issued and backed 1:1 by the Central Bank as a sovereign liability, whereas decentralized cryptocurrencies (e.g., Bitcoin) are private volatile digital assets not backed by any Central Bank",
      "Both are unbacked private tokens",
      "CBDCs cannot be used for retail payments",
      "Cryptocurrencies are issued by CBN"
    ],
    correctAnswer: 0,
    explanation: "Understanding CBDCs, instant NIP transfers, and mobile money reflects 2026 monetary commerce.",
    speedTactic: "eNaira (CBDC) = Official sovereign CBN digital Naira; Crypto = Private decentralized volatile asset!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 188,
    text: "How does 'Microfinance Banking' empower low-income traders and artisans whom traditional commercial banks often reject?",
    options: [
      "By requiring luxury Lagos mansions as collateral",
      "By offering small unsecured/group-guaranteed working-capital loans, flexible daily/weekly savings collection ('esusu/ajo' modernized), and financial literacy tailored to micro-entrepreneurs",
      "By financing multinational oil tankers",
      "By banning female borrowers"
    ],
    correctAnswer: 1,
    explanation: "Group peer-guarantee ('solidarity lending') replaces immovable land collateral for market traders, tailors, and farmers.",
    speedTactic: "Microfinance = Small accessible credit + Group guarantees + Micro-savings for unbanked MSMEs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 189,
    text: "Which monetary policy tool does the CBN use in 'Open Market Operations (OMO)' to mop up excess cash liquidity and fight inflation?",
    options: [
      "Eliminating all cheque clearing",
      "Halving bank Cash Reserve Ratios",
      "Distributing free banknotes at markets",
      "Selling Treasury Bills / CBN bills to commercial banks and investors—absorbing Naira cash out of circulation"
    ],
    correctAnswer: 3,
    explanation: "To fight inflation (contractionary): CBN SELLS securities (absorbs cash), RAISES Monetary Policy Rate (MPR), and RAISES Cash Reserve Ratio (CRR). Opposite steps stimulate a recession!",
    speedTactic: "Fight Inflation: SELL T-Bills (OMO) + RAISE MPR + RAISE CRR (Mops up excess cash)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 190,
    text: "What is 'Bancassurance' in modern financial services?",
    options: [
      "A partnership between a commercial bank and an insurance company allowing the bank to sell life, health, or motor insurance policies to its banking customers across branches and mobile apps",
      "Closing insurance brokers permanently",
      "Insuring banknotes against ink fading",
      "A cooperative run by farmers"
    ],
    correctAnswer: 0,
    explanation: "Bancassurance deepens low insurance penetration by leveraging banks' trusted branch networks and digital payment channels.",
    speedTactic: "Bancassurance = Banks distributing partner insurance products to bank customers!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 191,
    text: "Why is 'Endowment Life Assurance' popular for parents funding children's future university education?",
    options: [
      "It pays ONLY if the parent dies before age 90",
      "It combines protection with savings—paying the guaranteed sum assured PLUS bonuses either upon survival at the fixed maturity date (e.g., 15 years) OR earlier upon the policyholder's death",
      "It covers factory machinery breakdowns",
      "It forfeits all money if the policyholder survives"
    ],
    correctAnswer: 1,
    explanation: "Compare: Whole-Life pays ONLY on death; Term covers ONLY death within a fixed window (cheapest pure cover); Endowment pays on survival to maturity OR earlier death!",
    speedTactic: "Whole Life = Death only; Term = Death in set years; Endowment = Survival at maturity OR earlier death!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 192,
    text: "What does a 'Bank Draft' (Cashier's Cheque) guarantee to a cautious seller that a personal cheque does NOT?",
    options: [
      "That the buyer can cancel payment effortlessly next morning",
      "That the seller pays zero tax",
      "Because the bank itself draws the draft after collecting funds upfront from the buyer, it is treated virtually as good as cash—cannot bounce for insufficient personal funds",
      "That no bank branch is required to clear it"
    ],
    correctAnswer: 2,
    explanation: "Schools, embassies, and real estate sellers often request Bank Drafts or verified electronic transfers instead of personal cheques.",
    speedTactic: "Bank Draft = Bank's OWN guaranteed cheque paid upfront -> Virtually cannot bounce!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 193,
    text: "What is 'Collateral Security' when applying for a commercial bank term loan?",
    options: [
      "Valuable pledged asset (land Certificate of Occupancy, fixed deposit, shares, or equipment) that the bank can legally realize if the borrower defaults on loan repayment",
      "A customer's handwritten birthday card",
      "The bank teller's desk",
      "An uncrossed cheque"
    ],
    correctAnswer: 0,
    explanation: "Alongside collateral, banks evaluate the '5 Cs of Credit': Character, Capacity (cashflow), Capital, Collateral, and Conditions.",
    speedTactic: "5 Cs of Bank Credit: Character, Capacity, Capital, Collateral, Conditions!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 194,
    text: "In Insurance, what is an 'Actuary's' primary job?",
    options: [
      "Driving tow trucks to accident scenes",
      "Using probability, mortality tables, and statistical mathematics to calculate risk probabilities and set fair, solvent insurance premiums",
      "Selling policies door-to-door",
      "Auditing retail supermarkets"
    ],
    correctAnswer: 1,
    explanation: "Actuaries price risks accurately so premiums cover future claims plus expenses while remaining competitive; 'Underwriters' decide whether to accept specific risks and on what terms.",
    speedTactic: "Actuary = Calculates math/premium rates; Underwriter = Evaluates & accepts risk; Loss Adjuster = Assesses claims!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 195,
    text: "What is 'Gilt-Edged Security' on a Stock Exchange?",
    options: [
      "Speculative cryptocurrency tokens",
      "Gold-plated jewellery shares",
      "High-grade, virtually default-free fixed-interest government bonds/stocks (e.g., FGN Bonds) offering steady guaranteed interest",
      "Unsecured loans to bankrupt firms"
    ],
    correctAnswer: 2,
    explanation: "Pension funds (PFAs) invest heavily in FGN Gilt-Edged Bonds because sovereign default risk in local currency is minimal.",
    speedTactic: "Gilt-Edged = Ultra-safe sovereign Government Bonds (e.g., FGN Bonds)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 196,
    text: "Which document is issued temporarily by an insurer right after accepting a proposal and initial premium while the formal detailed Insurance Policy is being prepared?",
    options: [
      "Waybill",
      "Debit Note",
      "Prospectus",
      "Cover Note"
    ],
    correctAnswer: 3,
    explanation: "A Cover Note gives immediate legal protection (e.g., allowing you to drive a newly insured car away immediately) until the official Policy certificate arrives.",
    speedTactic: "Cover Note = Instant temporary insurance proof before formal Policy arrives!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 197,
    text: "What is 'Over-the-Counter (OTC)' trading vs formal Stock Exchange floor trading?",
    options: [
      "OTC sells bread over retail counters",
      "Decentralized trading of unlisted securities (e.g., NASD OTC, FMDQ) directly between broker-dealers electronically rather than on a main centralized stock exchange board",
      "Trading strictly by barter",
      "Exchanging coins at supermarkets"
    ],
    correctAnswer: 1,
    explanation: "Unlisted public companies and corporate/sovereign debt instruments trade efficiently on regulated OTC platforms like Nigeria's NASD and FMDQ.",
    speedTactic: "OTC Market = Electronic trading of unlisted shares/bonds outside main exchange floor!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 198,
    text: "Why are 'Cheques' technically NOT 'Legal Tender' even though widely accepted in commerce?",
    options: [
      "Because banks refuse to honour cheques",
      "Because cheques never clear",
      "Because legal tender (Naira notes/coins) MUST by law be accepted to settle a debt, whereas a seller has the legal right to refuse a personal cheque due to bounce risk",
      "Because cheques are printed by supermarkets"
    ],
    correctAnswer: 2,
    explanation: "Cheques are 'bank money / negotiable instruments', not statutory legal tender—acceptance rests on mutual trust!",
    speedTactic: "Legal Tender = Seller CANNOT refuse (Naira cash); Cheque/POS = Negotiable/Optional acceptance!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 199,
    text: "What does 'Second-Tier / Growth Board' listing on the Nigerian Exchange (NGX) provide for smaller fast-growing SMEs?",
    options: [
      "Automatic bankruptcy protection",
      "Free government grants",
      "Exemption from keeping accounting books",
      "Relaxed listing requirements (smaller capital/track record rules) enabling promising mid-sized enterprises to raise public equity capital before graduating to the Main/Premium Board"
    ],
    correctAnswer: 3,
    explanation: "Growth Boards lower barriers so emerging tech, agro-processing, and logistics SMEs can tap patient capital-market investors.",
    speedTactic: "NGX Growth/Second-Tier Board = Eased listing gateway for growing SMEs to raise equity!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 200,
    text: "What is 'Third-Party Insurance Subrogation' illustrated by a real claim: Mrs. Ade's insured ₦10m car is totalled by reckless Mr. Bala; Mrs. Ade's insurer pays her ₦10m in full. Who legally owns the scrap wreck and right to sue Mr. Bala?",
    options: [
      "The Insurance Company—under Subrogation, once it indemnifies Mrs. Ade fully, it steps into her shoes to recover salvage/damages from Bala so Mrs. Ade does not profit twice",
      "Mrs. Ade keeps both ₦10m AND sells the wreck/sues Bala for another ₦10m",
      "The local traffic police keep the wreck",
      "Nobody can touch the wreck"
    ],
    correctAnswer: 0,
    explanation: "Subrogation protects Indemnity—ensuring an insured accident victim cannot collect double compensation from both insurer and wrongdoer.",
    speedTactic: "Subrogation = After full payout, INSURER steps into insured's shoes to claim salvage/sue guilty party!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
