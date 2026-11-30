import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Control Accounts, Bank Reconciliation';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic05: Question[] = [
  {
    id: 161,
    text: "What is the main purpose of maintaining 'Control Accounts' (Sales Ledger Control & Purchases Ledger Control)?",
    options: [
      "To summarize total debtors and total creditors in the General Ledger, enabling rapid extraction of Final Accounts and early detection of posting errors or fraud in subsidiary ledgers",
      "To replace the Cash Book entirely",
      "To record petty cash postage vouchers",
      "To calculate asset depreciation rates"
    ],
    correctAnswer: 0,
    explanation: "Control accounts serve as internal check totals: the closing balance of Sales Ledger Control must equal the sum of all individual debtor accounts in the Sales Ledger.",
    speedTactic: "Control Accounts = Total Debtors / Total Creditors proof checks to spot ledger errors & speed Final Accounts!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 162,
    text: "From which source are 'Total Credit Sales' and 'Total Returns Inwards' posted into the Sales Ledger Control Account (Debtors Control)?",
    options: [
      "Individual customer ledger pages",
      "Totals of the Sales Day Book and Returns Inwards Day Book (and Cash Book columns for cash receipts/discounts)",
      "Bank Statement",
      "Purchases Day Book"
    ],
    correctAnswer: 1,
    explanation: "Crucially, control accounts must be compiled from Books of Original Entry totals—NOT from individual personal ledger balances—otherwise errors inside the personal ledger would not be caught!",
    speedTactic: "Control Account source = Totals of Day Books & Cash Book (independent of personal ledgers)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 163,
    text: "In a 'Sales Ledger Control Account (Total Debtors Account)', which items appear on the DEBIT side?",
    options: [
      "Cash received from debtors, Discount Allowed, Returns Inwards, and Bad Debts written off",
      "Credit Purchases and Discount Received",
      "Opening Debit balance, Credit Sales, Dishonoured Cheques from debtors, and Interest charged on overdue accounts",
      "Purchases Returns"
    ],
    correctAnswer: 2,
    explanation: "Anything that INCREASES what customers owe us goes on Debit (Opening Debtors, Credit Sales, Dishonoured Cheques, Legal fees/Interest billed). Anything reducing debt goes on Credit.",
    speedTactic: "Debtors Control Dr = Increases Debt (Open Bal + Credit Sales + Dishonoured Chq + Interest); Cr = Cash + Disc Allowed + Returns In + Bad Debts!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 164,
    text: "Calculate the closing Debtors balance given: Opening Debtors ₦150,000; Credit Sales ₦640,000; Cash Sales ₦120,000; Receipts from Debtors ₦520,000; Discount Allowed ₦18,000; Returns Inwards ₦22,000; Bad Debts written off ₦10,000:",
    options: [
      "₦340,000",
      "₦190,000",
      "₦240,000",
      "₦220,000"
    ],
    correctAnswer: 3,
    explanation: "Exclude Cash Sales (₦120k)! Debit total = 150k + 640k = ₦790,000. Credit reductions = 520k + 18k + 22k + 10k = ₦570,000. Closing Debtors = 790k − 570k = ₦220,000.",
    speedTactic: "IGNORE Cash Sales in Debtors Control! (150 + 640) − (520 + 18 + 22 + 10) = 790 − 570 = 220k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 165,
    text: "Why is 'Provision for Doubtful Debts' EXCLUDED from the Sales Ledger Control Account?",
    options: [
      "Because it is a cash sale",
      "Because it is an estimated contra-asset reserve kept in the General Ledger, NOT an actual reduction in named customers' legal debts (unlike Bad Debts written off)",
      "Because customers pay it in cash",
      "Because it belongs in Purchases Control"
    ],
    correctAnswer: 1,
    explanation: "Only actual written-off Bad Debts reduce individual debtor accounts and enter Sales Ledger Control; Provisions for Doubtful Debts remain separate in the General Ledger.",
    speedTactic: "Bad Debts written off -> IN Control A/c; Provision for Doubtful Debts -> NEVER in Control A/c!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 166,
    text: "How is a 'Bad Debt Recovered' (cash received later for an account previously written off) handled if passed through the Debtors Control Account?",
    options: [
      "Ignored completely",
      "Debited to Purchases Control",
      "Reinstated on the Debit side of Debtors Control (Dr Debtors Control, Cr Bad Debts Recovered) and credited when Cash is received (Dr Cash, Cr Debtors Control)",
      "Subtracted from Sales"
    ],
    correctAnswer: 2,
    explanation: "When passed through the control account, the debt is reinstated on Debit and settled on Credit when cash arrives, cancelling out while keeping accurate customer payment history.",
    speedTactic: "Bad Debt Recovered via Control A/c: Enter on BOTH sides (Dr reinstate + Cr cash received)!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 167,
    text: "In a 'Purchases Ledger Control Account (Total Creditors Account)', which items appear on the CREDIT side?",
    options: [
      "Cash paid to suppliers, Discount Received, and Returns Outwards",
      "Cash Sales",
      "Bad Debts written off",
      "Opening Credit balance, Credit Purchases, and Interest/charges billed by suppliers for late payment"
    ],
    correctAnswer: 3,
    explanation: "Creditors are Liabilities (Credit normal balance). Opening Creditors, Credit Purchases, and supplier charges increase liability on Credit; payments, Returns Outwards, Discount Received, and Set-offs reduce liability on Debit.",
    speedTactic: "Creditors Control Cr = Increases Liability (Open Bal + Credit Purch); Dr = Paid + Disc Rec + Returns Out + Contra!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 168,
    text: "Given Opening Creditors ₦90,000, Credit Purchases ₦410,000, Cash Paid to Suppliers ₦330,000, Discount Received ₦15,000, Returns Outwards ₦25,000, and Set-off (Contra) ₦10,000. Find Closing Creditors:",
    options: [
      "₦120,000",
      "₦140,000",
      "₦130,000",
      "₦110,000"
    ],
    correctAnswer: 0,
    explanation: "Credit total = 90k + 410k = ₦500,000. Debit reductions = 330k + 15k + 25k + 10k = ₦380,000. Closing Creditors = 500k − 380k = ₦120,000.",
    speedTactic: "(90 + 410) − (330 + 15 + 25 + 10) = 500 − 380 = 120k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 169,
    text: "What is a 'Set-off / Contra Settlement' between Sales Ledger Control and Purchases Ledger Control?",
    options: [
      "Transferring cash from bank to petty cash",
      "Dishonouring a customer cheque",
      "Cancelling a mutual balance when the same party is BOTH a customer and a supplier (Dr Creditors Control, Cr Debtors Control with the smaller offset figure)",
      "Writing off closing stock"
    ],
    correctAnswer: 2,
    explanation: "A set-off (inter-ledger transfer) reduces BOTH Accounts Payable (Dr Purchases Control) and Accounts Receivable (Cr Sales Control) by the agreed offset amount without moving cash.",
    speedTactic: "Contra/Set-off reduces BOTH Debtors (Cr side) and Creditors (Dr side)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 170,
    text: "How can a 'Credit Balance' occasionally arise inside the Sales Ledger (Debtors Control Account)?",
    options: [
      "A customer bought more goods on credit",
      "Cash sales increased",
      "A customer's cheque bounced",
      "A customer overpaid an invoice, paid an advance deposit before billing, or returned goods after already settling in full"
    ],
    correctAnswer: 3,
    explanation: "Normally debtors owe us (Debit balance), but an overpayment or advance deposit means we temporarily owe the customer—a minority Credit balance carried down on Debtors Control.",
    speedTactic: "Credit bal in Sales Ledger = Customer overpaid or returned goods after paying!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 171,
    text: "Why is 'Cash Discount Allowed' excluded from Purchases Ledger Control Account?",
    options: [
      "Because Cash Discount Allowed is granted to OUR credit customers (Sales Ledger Control), whereas Suppliers grant us Discount Received (Purchases Ledger Control)",
      "Because discounts are never recorded",
      "Because it goes into Fixed Assets",
      "Because banks charge it"
    ],
    correctAnswer: 0,
    explanation: "Match each discount strictly to its control ledger: Discount Allowed -> Sales Ledger Control (Cr); Discount Received -> Purchases Ledger Control (Dr).",
    speedTactic: "Disc Allowed -> Sales Control; Disc Received -> Purchases Control!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 172,
    text: "What is the primary purpose of preparing a monthly 'Bank Reconciliation Statement'?",
    options: [
      "To calculate annual income tax",
      "To explain and reconcile differences between the business Cash Book (Bank column) balance and the Bank Statement balance at a given date",
      "To replace the General Journal",
      "To compute Gross Profit"
    ],
    correctAnswer: 1,
    explanation: "Timing lags (unpresented cheques, uncredited lodgements) and unrecorded bank entries (bank charges, standing orders, direct credits) cause the Cash Book and Bank Statement to differ.",
    speedTactic: "Bank Reconciliation = Explains why Cash Book Bank balance != Bank Statement balance!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 173,
    text: "Why does a favourable balance in the firm's Cash Book appear on the DEBIT side, while a favourable balance on the Bank Statement appears as a CREDIT balance?",
    options: [
      "One of them must contain fraud",
      "Cash books exclude bank deposits",
      "Banks reverse Debit and Credit by law",
      "To the business, money in the bank is an Asset (Debit); to the bank, the customer's deposit is a Liability owed back to the customer (Credit)"
    ],
    correctAnswer: 3,
    explanation: "The business and the bank look at the same deposit from opposite perspectives: an Asset for the depositor (Dr) is a deposit Liability for the bank (Cr).",
    speedTactic: "Favourable Cash Book = Debit; Favourable Bank Statement = Credit (Mirror opposites)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 174,
    text: "What are 'Unpresented Cheques' in Bank Reconciliation?",
    options: [
      "Cheques already issued and credited in our Cash Book to suppliers, but not yet presented by those payees to the bank for clearing",
      "Cheques received from customers not yet written in the Cash Book",
      "Cheques bounced for insufficient funds",
      "Blank cheque leaves still inside the cheque book"
    ],
    correctAnswer: 0,
    explanation: "When we pay a supplier by cheque, we credit Cash Book immediately; until the supplier deposits it and it clears, the Bank Statement remains higher by that amount.",
    speedTactic: "Unpresented Cheques = Written & Credited by US, not yet deducted by BANK!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 175,
    text: "What are 'Uncredited Cheques (Deposits in Transit)'?",
    options: [
      "Bank charges deducted automatically",
      "Cheques already paid into the bank and debited in our Cash Book, which the bank has not yet cleared and credited on the Bank Statement",
      "Cheques issued to landlords",
      "Standing orders paid by the bank"
    ],
    correctAnswer: 1,
    explanation: "Cheques lodged near month-end immediately raise our Cash Book debit, but take 1–3 clearing days to appear on the Bank Statement credit column.",
    speedTactic: "Uncredited Lodgements = Debited in our Cash Book, not yet credited by BANK!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 176,
    text: "Which items discovered on the Bank Statement MUST be used to update the Cash Book FIRST (Adjusted Cash Book) BEFORE preparing the Bank Reconciliation Statement?",
    options: [
      "Unpresented cheques and uncredited lodgements",
      "Only bank clerk arithmetic mistakes",
      "Bank charges, standing orders, direct debits, credit transfers/dividends received directly by bank, and dishonoured cheques",
      "Opening Cash balance"
    ],
    correctAnswer: 2,
    explanation: "Items missing from our Cash Book (charges, standing orders, direct credits, bounced cheques) must update the Adjusted Cash Book; timing lags (unpresented/uncredited) & bank errors go on the Bank Reconciliation Statement.",
    speedTactic: "Update Cash Book for missing Bank items (Charges/Standing Orders/Direct Credits); put Timing Lags (Unpresented/Uncredited) on Recon Statement!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 177,
    text: "A Cash Book shows an unadjusted debit balance of ₦250,000. On checking the Bank Statement: Bank Charges = ₦4,000, Standing Order insurance = ₦16,000, Direct Credit from customer = ₦30,000. What is the Adjusted Cash Book balance?",
    options: [
      "₦260,000",
      "₦230,000",
      "₦240,000",
      "₦280,000"
    ],
    correctAnswer: 0,
    explanation: "Adjusted Cash Book = ₦250,000 + Direct Credit (₦30,000) − Bank Charges (₦4,000) − Standing Order (₦16,000) = ₦260,000.",
    speedTactic: "250k + 30k (inflow) − 4k − 16k (outflows) = 260k Adjusted Cash Book!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 178,
    text: "Continuing from Q177: With Adjusted Cash Book balance = ₦260,000 (favourable), Unpresented Cheques = ₦45,000, and Uncredited Lodgements = ₦25,000, what balance appears on the Bank Statement?",
    options: [
      "₦240,000",
      "₦280,000",
      "₦260,000",
      "₦305,000"
    ],
    correctAnswer: 1,
    explanation: "Start from Adjusted Cash Book (₦260,000) + Add Unpresented Cheques (₦45,000, not yet deducted by bank) − Less Uncredited Lodgements (₦25,000, not yet added by bank) = ₦280,000 Bank Statement balance.",
    speedTactic: "Favourable Cash Book (260k) + Unpresented (45k) − Uncredited (25k) = 280k Bank Statement!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 179,
    text: "If you start a Bank Reconciliation Statement from a FAVOURABLE Bank Statement balance of ₦400,000, with Unpresented Cheques ₦60,000 and Uncredited Cheques ₦35,000, what is the Adjusted Cash Book balance?",
    options: [
      "₦425,000",
      "₦495,000",
      "₦375,000",
      "₦305,000"
    ],
    correctAnswer: 2,
    explanation: "Starting from Bank Statement: Bank Statement (₦400,000) + Uncredited Lodgements (₦35,000) − Unpresented Cheques (₦60,000) = ₦375,000.",
    speedTactic: "Start at Bank Statement: + Uncredited − Unpresented = 400 + 35 − 60 = 375k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 180,
    text: "Which balance is carried forward into the Statement of Financial Position (Balance Sheet) after completing Bank Reconciliation?",
    options: [
      "The unadjusted Cash Book balance",
      "Unpresented cheques total",
      "The Bank Statement balance always",
      "The Adjusted (Updated) Cash Book balance"
    ],
    correctAnswer: 3,
    explanation: "The Balance Sheet reports the true reconciled cash/overdraft asset or liability belonging to the business—the Adjusted Cash Book balance (after logging bank charges, direct credits, and dishonoured cheques).",
    speedTactic: "Balance Sheet ALWAYS uses the ADJUSTED Cash Book balance!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 181,
    text: "What does a 'Standing Order' mean on a business Bank Statement?",
    options: [
      "A purchase order sent to a furniture shop",
      "An instruction given by the business to its bank to pay a FIXED amount at regular intervals (e.g., monthly rent or loan installment)",
      "A bounced customer cheque",
      "Interest credited by the bank"
    ],
    correctAnswer: 1,
    explanation: "A Standing Order instructs the bank to transfer a set recurring sum automatically; a Direct Debit authorizes a creditor (like an insurer or utility) to collect variable amounts.",
    speedTactic: "Standing Order = Bank pays FIXED recurring sum (Cr Adjusted Cash Book)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 182,
    text: "A business Cash Book starts with a BANK OVERDRAFT (Credit balance) of ₦80,000. Bank charges of ₦5,000 and an unrecorded standing order of ₦15,000 appear on the Bank Statement. What is the Adjusted Overdraft?",
    options: [
      "Overdraft of ₦60,000",
      "Positive balance of ₦100,000",
      "Overdraft of ₦100,000",
      "Overdraft of ₦90,000"
    ],
    correctAnswer: 2,
    explanation: "Bank charges (₦5k) and standing order (₦15k) are further withdrawals credited to Cash Book, worsening the overdraft from ₦80,000 to ₦100,000 Cr.",
    speedTactic: "Payments out make an Overdraft LARGER: −80k − 5k − 15k = −100k Overdraft!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 183,
    text: "During reconciliation, the accountant spots that the bank mistakenly debited ₦22,000 belonging to another company onto our Bank Statement. Where should this bank error be adjusted?",
    options: [
      "Credited in our Cash Book as income",
      "Added to Purchases",
      "Written off to Bad Debts",
      "Corrected on the Bank Reconciliation Statement (added back to Bank Statement balance) while notifying the bank"
    ],
    correctAnswer: 3,
    explanation: "Never alter our Cash Book for the bank's own mistake; adjust it on the Bank Reconciliation Statement and ask the bank to reverse it.",
    speedTactic: "Bank's own error -> Adjust on Bank Recon Statement ONLY (do NOT touch Cash Book)!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 184,
    text: "Conversely, if OUR bookkeeper entered a cheque received for ₦36,000 into the Cash Book as ₦63,000, where is this ₦27,000 transposition error fixed?",
    options: [
      "In the Adjusted Cash Book (Credit Cash Book Bank column with ₦27,000 to remove the overstatement)",
      "On the Bank Statement",
      "In Purchases Ledger Control",
      "Left unadjusted"
    ],
    correctAnswer: 0,
    explanation: "Errors made by OUR clerk inside the Cash Book must be corrected directly in the Adjusted Cash Book.",
    speedTactic: "Our Cash Book mistake -> Fix inside Adjusted Cash Book!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 185,
    text: "What happens in Bank Reconciliation if a cheque issued 9 months ago becomes 'Stale' (older than 6 months under Nigerian banking clearing rules)?",
    options: [
      "The bank pays double interest",
      "It stays unpresented forever",
      "The cheque will no longer be honoured by the bank, so the firm writes it back (Debits Cash Book Bank column, Credits the original Supplier/Payee)",
      "It turns into cash sales"
    ],
    correctAnswer: 2,
    explanation: "Under Nigerian clearing practice, cheques expire after 6 months; stale cheques are cancelled/written back in the Cash Book and reissued if still owed.",
    speedTactic: "Stale cheque (> 6 months) -> Write back: Dr Cash Book Bank, Cr Payee!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 186,
    text: "What is a 'Self-Balancing Ledger System'?",
    options: [
      "A ledger that never uses debits",
      "A single-entry diary",
      "A petty cash box",
      "A ledger arrangement where each subsidiary ledger (Sales Ledger, Purchases Ledger) contains its own Adjustment/Control account so each ledger can balance independently as its own Trial Balance"
    ],
    correctAnswer: 3,
    explanation: "Self-balancing ledgers mirror General Ledger Control Accounts inside subsidiary ledgers, allowing separate sectional Trial Balances to isolate errors by ledger.",
    speedTactic: "Self-Balancing Ledger = Each subsidiary ledger builds its own Trial Balance!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 187,
    text: "Which error in the Sales Ledger would cause the sum of individual customer balances to DISAGREE with the Sales Ledger Control Account balance?",
    options: [
      "Correctly entering a ₦40,000 invoice in the Sales Day Book, but forgetting to debit Customer Ada's personal account (or posting ₦4,000 instead of ₦40,000)",
      "Completely omitting a credit sale from the Sales Day Book",
      "Overcharging a customer on an invoice",
      "Paying electricity by cheque"
    ],
    correctAnswer: 0,
    explanation: "Because Control uses the Day Book total (₦40k) while the customer list depends on individual postings (₦0 or ₦4k), any single customer misposting breaks agreement between the two!",
    speedTactic: "Day Book total vs Individual customer posting mismatch -> Breaks Control vs Schedule agreement!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 188,
    text: "In a Purchases Ledger Control Account, if Credit Purchases = ₦900,000, Opening Creditors = ₦120,000, Closing Creditors = ₦180,000, Returns Outwards = ₦30,000, and Discount Received = ₦20,000, how much Cash was paid to creditors?",
    options: [
      "₦840,000",
      "₦790,000",
      "₦810,000",
      "₦760,000"
    ],
    correctAnswer: 1,
    explanation: "Credit Total = 120k + 900k = ₦1,020,000. Known Debits = Returns (30k) + Discount (20k) + Closing Creditors (180k) = ₦230,000. Missing Cash Paid = 1,020k − 230k = ₦790,000!",
    speedTactic: "Credits (1,020k) − [30 + 20 + 180 = 230k] = Cash Paid 790k!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 189,
    text: "Where do 'Interest Charged to Customers on Overdue Accounts' and 'Legal/Collection Costs Recoverable from Debtors' appear in the Sales Ledger Control Account?",
    options: [
      "Credit side",
      "Purchases Ledger Control",
      "Excluded completely",
      "Debit side (because they increase the total owed by customers)"
    ],
    correctAnswer: 3,
    explanation: "Charging late-payment interest raises the customer's debt balance -> Debit Sales Ledger Control (and Credit Interest Income).",
    speedTactic: "Interest on overdue debtors increases what they owe -> DR Debtors Control!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 190,
    text: "Which entry records a 'Cash Refund to a Customer' who previously overpaid their account?",
    options: [
      "Debit Sales Ledger Control (Dr Customer / Sales Control, Cr Bank)",
      "Credit Sales Ledger Control",
      "Debit Purchases Control",
      "Credit Bank only"
    ],
    correctAnswer: 0,
    explanation: "Refunding excess cash clears the credit balance owed to the customer -> Debit Sales Ledger Control, Credit Bank.",
    speedTactic: "Cash refund to customer -> Dr Sales Control (clears their Cr balance), Cr Bank!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 191,
    text: "A Bank Statement shows an Overdraft (Debit balance) of ₦120,000. Unpresented cheques are ₦35,000 and Uncredited deposits are ₦55,000. What is the Adjusted Cash Book balance?",
    options: [
      "Overdraft of ₦140,000",
      "Overdraft of ₦100,000",
      "Positive balance of ₦100,000",
      "Overdraft of ₦210,000"
    ],
    correctAnswer: 1,
    explanation: "Bank Overdraft (−₦120,000) + Uncredited deposits coming in (+₦55,000) − Unpresented cheques going out (−₦35,000) = −₦100,000 (Overdraft of ₦100,000).",
    speedTactic: "Algebraic check: Bank(-120k) + Uncredited(+55k) − Unpresented(-35k) = -100k Overdraft!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 192,
    text: "Which item appears on the Bank Statement as a CREDIT entry (increasing our deposit)?",
    options: [
      "Monthly SMS alert charge",
      "Cheque book printing fee",
      "Dividend or customer bank transfer paid directly into our account",
      "Standing order paid out to landlord"
    ],
    correctAnswer: 2,
    explanation: "On a Bank Statement, deposits and direct credits increase our deposit balance (Credit column), while withdrawals, charges, and standing orders reduce it (Debit column).",
    speedTactic: "Bank Statement: Cr = Money IN (Dividends/Transfers); Dr = Money OUT (Charges/Standing Orders)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 193,
    text: "Why does the Sales Ledger Control Account sometimes carry BOTH a Debit balance b/d and a small Credit balance b/d at the start of the month?",
    options: [
      "While most customers owe us (Debit total), a few individual customers overpaid or paid deposits in advance (Credit total), and under accounting rules Credit balances are NOT netted off against Debit balances",
      "It is strictly an accounting error",
      "To increase VAT",
      "To hide bad debts"
    ],
    correctAnswer: 0,
    explanation: "Gross Debit receivables appear under Current Assets and minority Credit balances (customer deposits/overpayments) appear separately under Current Liabilities.",
    speedTactic: "Dr Debtors = Current Asset; Minority Cr Debtors = Current Liability (do NOT net off)!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 194,
    text: "In a Sales Ledger Control Account, if the Sales Day Book was undercast by ₦15,000 while individual customer accounts were posted accurately, what happens?",
    options: [
      "Both agree perfectly",
      "The Control Account closing balance will be ₦15,000 LOWER than the sum of individual Sales Ledger balances",
      "Purchases Ledger doubles",
      "Cash Book decreases by ₦15,000"
    ],
    correctAnswer: 1,
    explanation: "Control relies on the undercast Sales Day Book total (missing ₦15k on Debit), whereas individual customer cards received full amounts—leaving Control ₦15k short.",
    speedTactic: "Day Book undercast affects Control A/c only -> Control < Schedule by 15k!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 195,
    text: "On receiving a Bank Statement showing 'Dishonoured Cheque ₦45,000', what entry is made in the Adjusted Cash Book?",
    options: [
      "Debit Bank column ₦45,000",
      "Credit Cash column ₦45,000",
      "Credit Bank column ₦45,000 (and Debit Customer/Debtors Control ₦45,000)",
      "No entry in Cash Book"
    ],
    correctAnswer: 2,
    explanation: "When a deposited customer cheque bounces, the bank never collects the money, so we Credit Bank in Adjusted Cash Book and restore the debt on Debit of the customer's account.",
    speedTactic: "Dishonoured cheque -> Cr Adjusted Cash Book + Dr Customer!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 196,
    text: "What does 'Bank Reconciliation by Working with Unadjusted Cash Book directly to Bank Statement' exclude compared to the two-step Adjusted Cash Book method?",
    options: [
      "Unpresented cheques",
      "Bank charges",
      "Uncredited lodgements",
      "Updating the ledger Cash Book first—though in practice businesses MUST update the Cash Book so Final Accounts show the true cash figure"
    ],
    correctAnswer: 3,
    explanation: "Though an arithmetic worksheet can jump straight from unadjusted Cash Book to Bank Statement, proper accounting always posts missing bank items into the Adjusted Cash Book first.",
    speedTactic: "Best exam & real practice = 1) Adjusted Cash Book -> 2) Bank Reconciliation Statement!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 197,
    text: "Which of these is NEVER entered in a Purchases Ledger Control Account?",
    options: [
      "Credit purchases",
      "Cash purchases paid immediately over the counter",
      "Returns outwards",
      "Discount received from credit suppliers"
    ],
    correctAnswer: 1,
    explanation: "Immediate Cash Purchases do not create a creditor balance—only Credit Purchases and their settlements/returns enter Purchases Ledger Control.",
    speedTactic: "Cash Sales & Cash Purchases NEVER enter Control Accounts!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 198,
    text: "Which item appears on the DEBIT side of BOTH a Sales Ledger Control Account AND an individual Debtor's Account?",
    options: [
      "Discount Allowed",
      "Cash Received",
      "Credit Sales and Dishonoured Cheques",
      "Returns Inwards"
    ],
    correctAnswer: 2,
    explanation: "Control accounts mirror the exact debit/credit direction of the underlying subsidiary ledger—Credit Sales and Dishonoured Cheques debit both Control and personal customer accounts.",
    speedTactic: "Control A/c has the SAME Dr/Cr sides as individual accounts!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 199,
    text: "If a business mistakenly adds 'Cash Discount Allowed' (₦6,000) to the DEBIT side instead of the CREDIT side of Sales Ledger Control Account, by how much is Closing Debtors overstated?",
    options: [
      "₦6,000",
      "₦0",
      "₦3,000",
      "₦12,000"
    ],
    correctAnswer: 3,
    explanation: "Omitting ₦6,000 from Credit raises balance by ₦6k, and wrongly adding ₦6,000 to Debit raises it another ₦6k -> Total overstatement = 2 × ₦6,000 = ₦12,000.",
    speedTactic: "Wrong side error doubles the distortion: 2 × 6k = 12k overstated!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 200,
    text: "A Bank Statement shows ₦185,000 Cr. Unpresented cheques = ₦28,000, Uncredited lodgements = ₦42,000, and Bank charges of ₦3,000 have NOT yet been recorded in the Cash Book. What was the UNADJUSTED Cash Book balance?",
    options: [
      "₦202,000",
      "₦199,000",
      "₦171,000",
      "₦196,000"
    ],
    correctAnswer: 0,
    explanation: "First find Adjusted Cash Book = Bank Statement (185k) + Uncredited (42k) − Unpresented (28k) = ₦199,000. Since ₦3,000 bank charges had NOT yet been deducted from Unadjusted Cash Book, Unadjusted Cash Book = 199k + 3k = ₦202,000!",
    speedTactic: "Adj CB = 185 + 42 − 28 = 199k; Unadj CB (before deducting 3k charge) = 199 + 3 = 202k!",
    topic: TOPIC,
    difficulty: 'Hard'
  }
];
