import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Money, Banking, Financial Markets & Inflation';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic07: Question[] = [
  {
    id: 241,
    text: "Which major inconvenience of the BARTER SYSTEM (direct goods-for-goods exchange) is eliminated immediately by money acting as a Medium of Exchange?",
    options: [
      "High interest rates",
      "Double coincidence of wants (each party needing exactly what the other offers at the same time)",
      "Paper inflation",
      "Commercial bank taxation"
    ],
    correctAnswer: 1,
    explanation: "Under barter, a shoemaker wanting yams must find a yam farmer who specifically wants shoes at that moment; money splits sale and purchase into separate acts.",
    speedTactic: "Barter's #1 headache = DOUBLE COINCIDENCE OF WANTS (plus indivisibility & poor store of value)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 242,
    text: "Which FOUR core functions define MONEY in Economics?",
    options: [
      "Portability, durability, homogeneity, and scarcity",
      "Medium of exchange, unit of account (measure of value), store of value, and standard of deferred payment",
      "Taxation, budgeting, lending, and printing",
      "Coins, notes, cheques, and gold"
    ],
    correctAnswer: 1,
    explanation: "Be careful not to confuse FUNCTIONS (what money DOES: medium of exchange, unit of account, store of value, standard of deferred payment) with ATTRIBUTES/QUALITIES (portable, durable, divisible, recognizable, scarce).",
    speedTactic: "FUNCTIONS = Exchange, Measure/Unit, Store, Deferred Payment; QUALITIES = Portable, Durable, Divisible, Scarce!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 243,
    text: "Which function of money suffers MOST severely during periods of rapid hyperinflation?",
    options: [
      "Portability",
      "Store of value (and standard of deferred payment), because money rapidly loses real purchasing power over time",
      "Divisibility",
      "Uniformity"
    ],
    correctAnswer: 1,
    explanation: "When prices double every few weeks, holding cash destroys real wealth (failing as a store of value) and lenders lose on fixed future repayments (failing as a deferred-payment standard).",
    speedTactic: "High Inflation ruins money as a STORE OF VALUE & STANDARD OF DEFERRED PAYMENT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 244,
    text: "What makes modern paper banknotes and coins 'LEGAL TENDER' (fiat money)?",
    options: [
      "They are backed 100% by solid gold bars in every wallet",
      "Government decree legally requires creditors within the country to accept them in settlement of debts and taxes",
      "They are made of expensive silver",
      "They never lose value"
    ],
    correctAnswer: 1,
    explanation: "Fiat legal tender has minimal intrinsic commodity value; its acceptance rests on law and public confidence in the issuing Central Bank.",
    speedTactic: "Legal Tender = must be accepted by LAW to settle debts; Fiat = value by trust/law, NOT gold content!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 245,
    text: "According to John Maynard Keynes, what are the THREE motives for holding liquid money balances (Liquidity Preference)?",
    options: [
      "Speculative, production, and export motives",
      "Transactions motive, Precautionary motive, and Speculative motive",
      "Saving, borrowing, and taxing motives",
      "Import, tariff, and reserve motives"
    ],
    correctAnswer: 1,
    explanation: "Households/firms hold cash for daily purchases (Transactions) and emergencies (Precautionary)—both depend on income—plus waiting to buy bonds when interest rates rise (Speculative, inversely related to interest rate).",
    speedTactic: "Keynes 3 Money Motives: Transactions (income) + Precautionary (rainy day) + Speculative (bond prices/interest rate)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 246,
    text: "In Irving Fisher's Quantity Theory of Money equation MV = PT, if Velocity (V) and Transaction volume (T) remain constant while Money Supply (M) doubles, what happens to the Price level (P)?",
    options: [
      "P is halved",
      "P stays unchanged",
      "P doubles proportionately (100% inflation)",
      "P drops to zero"
    ],
    correctAnswer: 2,
    explanation: "With V and T fixed in MV = PT, Price level P is directly proportional to Money Supply M—printing twice as much money doubles prices.",
    speedTactic: "MV = PT (V & T fixed) -> M doubles means Price level P DOUBLES!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 247,
    text: "If commercial banks are required to hold a minimum Cash Reserve Ratio (CRR) of 20% (0.20) and keep zero excess reserves, how much TOTAL bank deposits can be created from a fresh primary deposit of ₦10,000,000?",
    options: ["₦20,000,000", "₦50,000,000", "₦100,000,000", "₦12,000,000"],
    correctAnswer: 1,
    explanation: "Credit (deposit) multiplier = 1 / r = 1 / 0.20 = 5. Total deposits = 5 × ₦10,000,000 = ₦50,000,000 (of which ₦40,000,000 is newly created credit).",
    speedTactic: "Deposit Multiplier = 1 ÷ Reserve Ratio = 1 ÷ 0.20 = 5 -> Total deposits = 5 × ₦10m = ₦50m!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 248,
    text: "Which institution holds the EXCLUSIVE legal authority to issue banknotes, act as Banker to the Government, and serve as 'Lender of Last Resort' to commercial banks?",
    options: [
      "A commercial retail bank",
      "The Central Bank (e.g., Central Bank of Nigeria, CBN)",
      "The Stock Exchange",
      "A merchant bank"
    ],
    correctAnswer: 1,
    explanation: "Unlike profit-seeking commercial banks serving individuals/firms, the Central Bank manages monetary policy, issues currency, holds commercial banks' reserves, and rescues solvent illiquid banks.",
    speedTactic: "Currency issue + Gov't Banker + Lender of Last Resort + Monetary Policy = CENTRAL BANK!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 249,
    text: "To fight high INFLATION using OPEN MARKET OPERATIONS (OMO), what action does the Central Bank take?",
    options: [
      "Buys government securities from banks to inject cash",
      "SELLS government treasury bills/bonds to banks and the public, absorbing excess cash liquidity and curbing bank lending",
      "Lowers the Cash Reserve Ratio to 0%",
      "Cuts the Monetary Policy Rate (Bank Rate)"
    ],
    correctAnswer: 1,
    explanation: "Selling bonds pulls cash reserves OUT of commercial banks into the Central Bank, shrinking credit creation and raising interest rates to cool inflation.",
    speedTactic: "Fight Inflation (tight money): Central Bank SELLS bonds + RAISES Bank Rate + RAISES Cash Reserve Ratio!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 250,
    text: "How does the MONEY MARKET differ from the CAPITAL MARKET?",
    options: [
      "The money market deals in long-term shares (>5 years); the capital market deals in 90-day bills",
      "The money market trades SHORT-TERM debt instruments (<1 year, e.g., treasury bills, commercial paper); the capital market trades LONG-TERM funds (>1 year, e.g., company shares and bonds on the Stock Exchange)",
      "Only farmers use the capital market",
      "Both only trade gold coins"
    ],
    correctAnswer: 1,
    explanation: "Firms/governments meet short-term working capital needs in the money market (T-bills, call money) and finance factories/infrastructure long term in the capital market.",
    speedTactic: "Money Market = SHORT-TERM (<1 yr: Treasury bills); Capital Market = LONG-TERM (Shares & Bonds / NGX)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 251,
    text: "Which type of inflation occurs when total economy-wide spending exceeds the full-employment productive capacity of the economy ('too much money chasing too few goods')?",
    options: [
      "Cost-push inflation",
      "Demand-pull inflation",
      "Imported inflation",
      "Deflation"
    ],
    correctAnswer: 1,
    explanation: "Excess aggregate demand (C + I + G + NX) pulls general prices upward across shortages, whereas cost-push inflation originates from rising production costs (wages, diesel, electricity, exchange rate).",
    speedTactic: "Too much spending (AD > AS) = DEMAND-PULL; Rising wages/fuel/input costs = COST-PUSH!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 252,
    text: "During unexpected INFLATION, who generally GAINS and who generally LOSES in real purchasing power?",
    options: [
      "Creditors/lenders and fixed-salary pensioners gain; debtors/borrowers lose",
      "Debtors (borrowers repaying fixed naira loans in cheaper depreciated money) gain; creditors/lenders and fixed-income earners/pensioners lose",
      "Both pensioners and bondholders gain",
      "Everyone gains equally"
    ],
    correctAnswer: 1,
    explanation: "Fixed nominal contracts shrink in real value as prices soar, transferring real wealth from savers/lenders/fixed-pension recipients to borrowers and owners of real assets.",
    speedTactic: "Unexpected inflation: DEBTORS & real-asset owners GAIN; LENDERS, SAVERS & FIXED-INCOME PENSIONERS LOSE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 253,
    text: "What is 'STAGFLATION'?",
    options: [
      "Rapid economic boom with falling prices",
      "Simultaneous high INFLATION, STAGNANT (slow/falling) output growth, and high UNEMPLOYMENT—typically triggered by adverse supply/cost shocks",
      "Zero inflation and full employment",
      "Falling prices alongside high growth"
    ],
    correctAnswer: 1,
    explanation: "Supply shocks (like sharp fuel/energy price spikes) push aggregate supply left, raising prices while shrinking output and jobs—contradicting the simple Phillips curve trade-off.",
    speedTactic: "STAG-FLATION = Stagnant GDP + High Unemployment + High Inflation (cost-push shock)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 254,
    text: "Which monetary policy tool involves the Central Bank simply issuing persuasive letters or guidelines urging commercial banks to lend more to agriculture/manufacturing and less to speculative consumption?",
    options: [
      "Open Market Operations",
      "Moral suasion (plus selective credit control)",
      "Cash Reserve Ratio",
      "Devaluation"
    ],
    correctAnswer: 1,
    explanation: "Moral suasion uses Central Bank authority and dialogue rather than statutory compulsion; selective credit control directs preferential credit toward priority sectors.",
    speedTactic: "CBN persuasion/appeals to bank CEOs = MORAL SUASION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 255,
    text: "Which instrument is NOT considered 'money' itself by economists, even though people use it daily to make payments at checkout counters?",
    options: [
      "Currency notes in circulation",
      "Demand deposits (current account balances)",
      "Credit cards (and cheques as payment transfer orders)",
      "Coins in circulation"
    ],
    correctAnswer: 2,
    explanation: "A cheque simply instructs a bank to transfer your demand deposit; a credit card merely creates a short-term loan settled later with money.",
    speedTactic: "Money Supply (M₁) = Cash in public hands + Current account deposits (Cheques/Credit cards are transfer tools/loans, NOT money)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 256,
    text: "Why do commercial banks balance PROFITABILITY against LIQUIDITY when allocating deposited funds?",
    options: [
      "Vault cash earns the highest interest",
      "Idle vault cash is 100% liquid yet earns zero profit, whereas long-term business loans earn high interest profit yet are illiquid—so banks hold tiered reserves plus earning loans",
      "Banks are forbidden from earning profits",
      "Depositors never withdraw cash"
    ],
    correctAnswer: 1,
    explanation: "Every bank faces a fundamental trade-off: too much idle cash sacrifices earnings; too many long-term illiquid loans risks bank failure during sudden depositor withdrawals.",
    speedTactic: "Bank dilemma: LIQUIDITY (safe cash, 0% return) vs PROFITABILITY (riskier loans, high interest)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 257,
    text: "What happens on the Nigerian Stock Exchange (NGX) when a company's shares are bought and sold between existing investors on the SECONDARY MARKET?",
    options: [
      "The company receives brand new cash each time an old share changes hands",
      "No new capital goes to the firm directly, but providing liquidity and transparent valuation encourages investors to buy NEW shares in the primary market",
      "The Central Bank prints new shares",
      "Bondholders are forced to sell"
    ],
    correctAnswer: 1,
    explanation: "Primary markets (IPOs) raise fresh capital for issuers; secondary markets (stock exchange trading) give investors instant liquidity so they are willing to subscribe to primary issues.",
    speedTactic: "PRIMARY market = Firm gets fresh capital (IPO); SECONDARY market = Investors trade existing shares for LIQUIDITY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 258,
    text: "In Stock Exchange terminology, who is a 'BULL' speculator vs a 'BEAR' speculator?",
    options: [
      "Bull expects share prices to FALL; Bear expects share prices to RISE",
      "Bull buys shares expecting prices to RISE; Bear sells shares expecting prices to FALL",
      "Both buy agricultural cattle futures only",
      "Bears are brokers while bulls are regulators"
    ],
    correctAnswer: 1,
    explanation: "Remember: a bull thrusts horns UPWARD (optimistic for rising market); a bear swipes paws DOWNWARD (pessimistic for falling market).",
    speedTactic: "BULL = horns UP (expects rising prices); BEAR = paws DOWN (expects falling prices)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 259,
    text: "What is the role of a STOCKBROKER vs a STOCKJOBBER (market maker) on a traditional stock exchange?",
    options: [
      "A broker acts as an agent buying/selling shares on behalf of the public for a commission; a jobber deals as a principal holding share inventories for profit (bid–ask spread)",
      "A jobber works only for the Central Bank",
      "A broker owns all listed companies",
      "Neither handles shares"
    ],
    correctAnswer: 0,
    explanation: "Public investors place orders through licensed stockbrokers (earning brokerage commission), who transact with jobbers/market makers.",
    speedTactic: "Broker = public AGENT (earns commission); Jobber = wholesale DEALER (earns jobber's turn/spread)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 260,
    text: "What is 'DEFLATION' and why can severe persistent deflation also harm an economy?",
    options: [
      "Rising general prices; makes goods unaffordable",
      "A persistent FALL in the general price level, which delays consumer spending (waiting for cheaper prices tomorrow), shrinks business profits, and increases real debt burdens and unemployment",
      "A rise in bank deposits",
      "Currency printing only"
    ],
    correctAnswer: 1,
    explanation: "Falling prices raise the real burden of fixed debts and encourage households to postpone purchases, deepening recessions (as in the 1930s Great Depression).",
    speedTactic: "Deflation = persistent FALL in general price level -> buyers wait -> profits & jobs shrink!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 261,
    text: "Which non-bank financial institution pools small premiums from thousands of policy-holders to compensate those who suffer covered losses (fire, marine, motor accident) and invests surplus funds long term?",
    options: [
      "Bureau de Change",
      "Insurance company",
      "Mortgage bank only",
      "Clearing house"
    ],
    correctAnswer: 1,
    explanation: "Insurance companies pool risk across many clients and channel massive long-term premium reserves into capital-market bonds, equities, and real estate.",
    speedTactic: "Risk pooling + long-term capital-market investor = INSURANCE COMPANY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 262,
    text: "What is a 'BANK CLEARING HOUSE'?",
    options: [
      "A company that cleans bank offices",
      "An inter-bank system (supervised by the Central Bank) where commercial banks settle net balances arising from cheques drawn by customers of different banks against one another",
      "A vault storing gold coins",
      "A mortgage agency"
    ],
    correctAnswer: 1,
    explanation: "Rather than trucks hauling cash daily for every inter-bank cheque, banks offset mutual cheque claims at the clearing house and settle only the net difference across their Central Bank reserve accounts.",
    speedTactic: "Clearing house = settles inter-bank CHEQUE & transfer claims centrally!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 263,
    text: "Which factor limits a commercial bank's actual credit creation BELOW the theoretical maximum 1 / r?",
    options: [
      "Public holding extra physical cash outside banks ('cash drain'), banks keeping voluntary excess reserves, and weak borrower demand during recession",
      "Online banking apps",
      "Low reserve ratios",
      "High consumer confidence"
    ],
    correctAnswer: 0,
    explanation: "If borrowers pocket cash instead of redepositing it in banks, or if banks hold cautious extra reserves above the legal minimum, the credit multiplier shrinks.",
    speedTactic: "Credit creation leaks: Cash drain (people hoard cash) + Excess bank reserves + Lack of creditworthy borrowers!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 264,
    text: "What does 'Gresham's Law' state regarding two forms of commodity/metallic money circulating side by side at the same legal face value?",
    options: [
      "Good money drives out bad money",
      "'Bad money drives out good money'—people hoard or melt down the higher-intrinsic-value coins and spend the clipped/debased coins in circulation",
      "Paper money never circulates",
      "Gold always loses value"
    ],
    correctAnswer: 1,
    explanation: "When legal tender forces overvalued worn/base-metal coins and undervalued pure silver/gold coins to trade at parity, people spend the 'bad' money and hoard the 'good' metal.",
    speedTactic: "Gresham's Law: 'BAD money drives out GOOD money' (people spend worn cash & hoard pure metal)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 265,
    text: "Which quality of good money ensures that a ₦1,000 note in Lagos has the exact same purchasing recognition and physical standard as a ₦1,000 note in Maiduguri?",
    options: ["Divisibility", "Homogeneity / Uniformity (and general acceptability)", "Intrinsic value", "Perishability"],
    correctAnswer: 1,
    explanation: "Homogeneity ensures every unit of the same denomination is identical in appearance, size, and quality, preventing confusion and counterfeiting.",
    speedTactic: "Identical units of same denomination everywhere = HOMOGENEITY (uniformity)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 266,
    text: "How does a MERCHANT (investment) BANK differ from an ordinary retail COMMERCIAL BANK?",
    options: [
      "Merchant banks accept tiny daily savings from street vendors",
      "Merchant banks specialize in corporate wholesale finance—underwriting new share/bond issues, advising on mergers, and trade finance for large firms rather than retail chequing accounts",
      "Commercial banks cannot issue loans",
      "Merchant banks print national currency"
    ],
    correctAnswer: 1,
    explanation: "Merchant banks serve corporate/institutional clients (corporate restructuring, underwriting IPOs, equipment leasing), while retail commercial banks serve households and SMEs.",
    speedTactic: "Retail cheques/savings = Commercial Bank; Wholesale corporate IPO underwriting/mergers = Merchant Bank!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 267,
    text: "What is 'INTRINSIC VALUE' vs 'FACE VALUE' of a standard modern ₦10 coin or ₦500 note?",
    options: [
      "Intrinsic value far exceeds face value",
      "Face value (printed denomination) is far higher than the intrinsic scrap value of the metal/polymer paper (token money)",
      "Both values are strictly equal",
      "Face value is zero"
    ],
    correctAnswer: 1,
    explanation: "Modern coins and notes are token money: their commodity scrap value is tiny compared with their legal face value, stopping people from melting coins.",
    speedTactic: "Modern coins/notes = TOKEN MONEY (Face value >> Intrinsic scrap value)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 268,
    text: "Which anti-inflation policy uses HIGHER INCOME TAXES and CUTS IN GOVERNMENT SPENDING rather than Central Bank interest-rate hikes?",
    options: [
      "Expansionary monetary policy",
      "Contractionary FISCAL policy",
      "Devaluation policy",
      "Import liberalization"
    ],
    correctAnswer: 1,
    explanation: "Fiscal policy acts via government budgets (taxes & spending); raising taxes and trimming spending shrinks aggregate demand to cool demand-pull inflation.",
    speedTactic: "Taxes & Gov't Spending = FISCAL policy (Ministry of Finance); Interest rates & OMO = MONETARY policy (Central Bank)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 269,
    text: "If the Consumer Price Index (CPI) rises from 120 in Year 1 to 150 in Year 2, what is the annual INFLATION RATE in Year 2?",
    options: ["30%", "25%", "20%", "15%"],
    correctAnswer: 1,
    explanation: "Inflation rate = [(CPI₂ − CPI₁) / CPI₁] × 100 = [(150 − 120) / 120] × 100 = (30 / 120) × 100 = 25%.",
    speedTactic: "Inflation % = (New − Old) ÷ Old × 100 = (30 ÷ 120) × 100 = 25%!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 270,
    text: "Which type of bank specializes in long-term loans specifically for home construction and real-estate purchases?",
    options: [
      "Microfinance bank",
      "Primary Mortgage Bank (e.g., Federal Mortgage Bank of Nigeria)",
      "Merchant bank",
      "Discount house"
    ],
    correctAnswer: 1,
    explanation: "Mortgage banks mobilize long-term housing savings (like the National Housing Fund) to finance residential property purchases over 10–25 years.",
    speedTactic: "Housing / Real-estate loans = MORTGAGE BANK!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 271,
    text: "What is 'DISINFLATION'?",
    options: [
      "Negative inflation (falling general prices)",
      "A SLOWDOWN in the rate of inflation—prices are still rising, but at a slower annual percentage (e.g., dropping from 28% to 15%)",
      "Hyperinflation over 1000%",
      "Eliminating all banks"
    ],
    correctAnswer: 1,
    explanation: "Do not confuse deflation (negative inflation, prices falling) with disinflation (positive inflation slowing down from a high rate toward a lower positive rate).",
    speedTactic: "Deflation = prices FALL (−%); Disinflation = prices still rise, just SLOWER (28% -> 15%)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 272,
    text: "Why do commercial bank customers use a CROSSED CHEQUE (two parallel transverse lines across the cheque face) rather than an open cheque?",
    options: [
      "It can be cashed instantly across the counter by anyone",
      "It CANNOT be cashed over the counter—it must be paid into a bank account, providing a secure audit trail against theft",
      "It bounces automatically",
      "It pays zero bank charges"
    ],
    correctAnswer: 1,
    explanation: "Crossing a cheque forces collection through a bank account so stolen cheques cannot be converted anonymously into cash at a teller window.",
    speedTactic: "Crossed cheque = MUST go through a bank account (safe from counter cash theft)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 273,
    text: "Which item is classified as 'NEAR-MONEY' (quasi-money) rather than strict M₁ narrow money?",
    options: [
      "₦200 banknotes in your pocket",
      "Short-term time/savings deposits and Treasury bills that can be converted quickly into cash with minimal loss of value",
      "Factory land",
      "Used delivery vans"
    ],
    correctAnswer: 1,
    explanation: "Near-money (included in broad money M₂) earns interest and is highly liquid, though not directly accepted as a medium of exchange until transferred/cashed.",
    speedTactic: "Near-money = Savings deposits & Treasury bills (liquid + earns interest, needs converting before spending)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 274,
    text: "How does a 'BANK OVERDRAFT' differ from an ordinary commercial bank 'LOAN'?",
    options: [
      "An overdraft lets a current-account holder withdraw above zero up to an agreed limit, paying interest ONLY on the daily overdrawn amount; a loan credits a fixed lump sum charging interest on the whole principal",
      "An overdraft lasts 30 years without interest",
      "Loans are only for savings accounts",
      "Overdrafts require stock exchange listing"
    ],
    correctAnswer: 0,
    explanation: "Businesses prefer flexible short-term overdrafts for seasonal cash-flow gaps because interest applies strictly to the negative balance actually used each day.",
    speedTactic: "Overdraft = flexible current-account limit, interest ONLY on used excess; Loan = fixed lump sum!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 275,
    text: "What happens in the money market when the Central Bank raises its Monetary Policy Rate (MPR / Bank Rate) sharply?",
    options: [
      "Commercial banks cut lending rates to 1%",
      "Commercial bank lending rates rise, discouraging borrowing and investment spending to curb inflation and attract foreign portfolio inflows",
      "Money supply doubles instantly",
      "Treasury bill yields fall to zero"
    ],
    correctAnswer: 1,
    explanation: "Because commercial banks borrow emergency liquidity from the Central Bank at the MPR/discount rate, a higher MPR cascades into higher interbank and customer lending rates.",
    speedTactic: "MPR/Bank Rate UP -> Commercial loan rates UP -> Borrowing & Inflation DOWN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 276,
    text: "Which Nigerian regulatory agency insures bank depositors up to statutory limits and supervises distressed banks to maintain public confidence?",
    options: [
      "Securities and Exchange Commission (SEC)",
      "Nigeria Deposit Insurance Corporation (NDIC)",
      "Nigerian National Petroleum Company (NNPC)",
      "Corporate Affairs Commission (CAC)"
    ],
    correctAnswer: 1,
    explanation: "Working alongside the CBN, the NDIC provides deposit insurance protecting small depositors if a licensed bank fails (while SEC regulates the capital market).",
    speedTactic: "Deposit protection = NDIC; Bank/Monetary regulator = CBN; Stock market regulator = SEC!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 277,
    text: "Why is 'HYPERINFLATION' (e.g., >50% price rise per month) catastrophic for productive investment?",
    options: [
      "It encourages 20-year factory planning",
      "Extreme price unpredictability destroys real savings, triggers currency flight/dollarization, and diverts capital from production into hoarding commodities",
      "It eliminates unemployment permanently",
      "It makes exports cheaper forever"
    ],
    correctAnswer: 1,
    explanation: "Nobody signs long-term wage or investment contracts when money loses half its value every few weeks; economic calculation collapses.",
    speedTactic: "Hyperinflation = runaway prices -> kills savings & real investment -> flight to foreign cash/goods!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 278,
    text: "What is 'CASHLESS / ELECTRONIC PAYMENT POLICY' (POS, mobile transfers, NIP) designed to improve in an economy?",
    options: [
      "Increasing banknote printing costs",
      "Reducing cash-handling/robbery costs, curbing illicit cash transactions, widening financial inclusion, and strengthening CBN monetary tracking",
      "Abolishing bank accounts",
      "Slowing down retail trade"
    ],
    correctAnswer: 1,
    explanation: "Electronic settlement lowers huge physical currency printing/transit expenses and pulls informal cash into the formal banking system.",
    speedTactic: "Cashless policy = lower cash-printing cost + faster digital trace + financial inclusion!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 279,
    text: "If your nominal salary rises by 10% in a year during which inflation is 18%, what happened to your REAL INCOME (purchasing power)?",
    options: [
      "Real income rose by 10%",
      "Real income rose by 28%",
      "Real income FELL by roughly 8%",
      "Real income stayed unchanged"
    ],
    correctAnswer: 2,
    explanation: "Real change ≈ Nominal change − Inflation rate = 10% − 18% = −8%. Because prices outran pay, your paycheque buys ~8% fewer goods.",
    speedTactic: "Real Income % ≈ Nominal Income % − Inflation % = 10% − 18% = −8% (Fell)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 280,
    text: "Which motive for holding money explains why people hold LESS speculative cash when bond interest rates are very HIGH?",
    options: [
      "Transactions motive",
      "Speculative motive: high interest rates mean bond prices are low (likely to rise) and holding idle cash carries a huge foregone-interest opportunity cost",
      "Precautionary motive",
      "Barter motive"
    ],
    correctAnswer: 1,
    explanation: "Bond prices and interest rates move inversely. When rates are high, bond prices are cheap and expected to rise, so speculators swap idle cash into bonds.",
    speedTactic: "High interest rate = expensive to hold idle cash + cheap bond prices -> Speculative cash demand FALLS!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  }
];
