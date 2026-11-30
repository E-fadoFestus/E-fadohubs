import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Source Documents, Books of Original Entry - Journal, Cash Book';
const TAG = LIKELY_REPEATED_TAG;

export const accountingTopic02: Question[] = [
  {
    id: 41,
    text: "Which source document is used to record entries into the 'Sales Day Book' (Sales Journal)?",
    options: [
      "Incoming supplier invoices",
      "Petty cash vouchers",
      "Copies of outgoing Sales Invoices issued to credit customers",
      "Bank paying-in slips"
    ],
    correctAnswer: 2,
    explanation: "The Sales Day Book records ONLY credit sales of trading goods using duplicate (carbon/digital) copies of Sales Invoices sent to debtors.",
    speedTactic: "Sales Journal source doc = Outgoing Sales Invoice copy (credit sales ONLY)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 42,
    text: "A hardware shop sells an old office printer on credit for ₦85,000. In which book of original entry should this transaction be recorded?",
    options: [
      "Sales Day Book",
      "Purchases Returns Book",
      "Three-Column Cash Book",
      "General Journal (Journal Proper)"
    ],
    correctAnswer: 3,
    explanation: "The Sales Day Book is strictly for trading stock bought for resale. Selling a fixed (non-current) asset on credit is recorded in the General Journal (Journal Proper).",
    speedTactic: "Credit sale/purchase of FIXED ASSET -> General Journal (NEVER Sales/Purchases Day Book)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 43,
    text: "Which source document supports an entry in the 'Returns Inwards Day Book' (Sales Returns Journal)?",
    options: [
      "Credit Note issued BY the business to the returning customer",
      "Debit Note received from a bank",
      "Cheque counterfoil",
      "Purchase requisition form"
    ],
    correctAnswer: 0,
    explanation: "When a credit customer returns goods, the seller issues a Credit Note to reduce the customer's debt and records it in the Returns Inwards Book.",
    speedTactic: "Returns Inwards = Credit Note ISSUED by seller; Returns Outwards = Credit Note RECEIVED from supplier!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 44,
    text: "When a business returns damaged stock to a credit supplier, which book of original entry is updated and from what source document?",
    options: [
      "Sales Journal from Invoice",
      "Returns Outwards (Purchases Returns) Book from a Debit Note sent / Credit Note received from the supplier",
      "Cash Book from Receipt",
      "Petty Cash Book from Voucher"
    ],
    correctAnswer: 1,
    explanation: "Returning goods to a supplier is entered in the Returns Outwards Book, backed by the Debit Note issued or the supplier's Credit Note confirming reduction of the liability.",
    speedTactic: "Goods returned TO supplier -> Returns Outwards Book (Credit Note received)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 45,
    text: "Why is a Cash Sale of merchandise NEVER entered into the Sales Day Book?",
    options: [
      "Cash sales are illegal under IFRS",
      "Cash sales reduce owner's capital",
      "Cash sales belong in the General Journal",
      "Cash sales are entered directly into the Cash Book (which serves as both book of original entry and ledger account for cash/bank)"
    ],
    correctAnswer: 3,
    explanation: "The Sales Day Book records credit sales only; immediate cash or transfer sales go straight to the debit side of the Cash Book.",
    speedTactic: "Cash sale -> Cash Book directly; Credit sale -> Sales Day Book!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 46,
    text: "In a Three-Column Cash Book, what are the three monetary columns on BOTH the debit and credit sides?",
    options: [
      "Discount (Allowed/Received), Cash, and Bank",
      "Sales, Purchases, Expenses",
      "Capital, Drawings, Profit",
      "Debit, Credit, Balance"
    ],
    correctAnswer: 0,
    explanation: "A Three-Column Cash Book tracks Discounts Allowed & Received alongside Cash and Bank movements on receipts (Dr) and payments (Cr) sides.",
    speedTactic: "3 Columns on each side = Discount | Cash | Bank!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 47,
    text: "What is a 'Contra Entry' (marked 'C' in the folio column) inside a Two- or Three-Column Cash Book?",
    options: [
      "Paying an electricity bill by cash",
      "Transferring cash from the office till into the business bank account, or withdrawing cash from the bank for office till use",
      "Receiving a loan from a relative",
      "Writing off a bad debt"
    ],
    correctAnswer: 1,
    explanation: "A Contra Entry occurs when BOTH the debit and credit aspects of a transaction fall inside the Cash Book itself—between Cash and Bank columns.",
    speedTactic: "Cash <-> Bank movement inside Cash Book = Contra Entry ('C')!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 48,
    text: "When a cashier deposits ₦120,000 cash from the office safe into the company's bank account, how is it entered in the Cash Book?",
    options: [
      "Debit Cash ₦120,000; Credit Bank ₦120,000",
      "Debit Bank ₦120,000; Credit Sales ₦120,000",
      "Debit Bank ₦120,000; Credit Cash ₦120,000",
      "Credit Bank ₦120,000; Debit Capital ₦120,000"
    ],
    correctAnswer: 2,
    explanation: "Bank receives money (Debit Bank) and Office Cash gives money out (Credit Cash)—marked 'C' in both folio columns.",
    speedTactic: "Bank IN (Dr Bank) + Cash OUT (Cr Cash)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 49,
    text: "How are the Discount columns in a Three-Column Cash Book handled at month-end?",
    options: [
      "They are simply totalled (NOT balanced) — Total Discount Allowed is posted to Dr of Discount Allowed A/c, and Total Discount Received to Cr of Discount Received A/c",
      "They are balanced off like Cash and Bank columns with balances brought down",
      "They are transferred directly to Capital account",
      "They are cancelled and omitted from the Trial Balance"
    ],
    correctAnswer: 0,
    explanation: "Discount columns are memorandum columns, not ledger accounts themselves; their totals are posted to separate Discount Allowed (Dr expense) and Discount Received (Cr income) nominal accounts.",
    speedTactic: "Discount columns are TOTALLED, NEVER balanced! Dr Discount Allowed (expense), Cr Discount Received (income)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 50,
    text: "A debtor owes ₦100,000 and settles promptly by bank transfer after taking a 5% Cash Discount. What entries appear on the Debit side of the Three-Column Cash Book?",
    options: [
      "Discount Allowed ₦5,000; Bank ₦100,000",
      "Discount Allowed ₦5,000; Bank ₦95,000",
      "Discount Received ₦5,000; Bank ₦95,000",
      "Cash ₦100,000; Discount ₦0"
    ],
    correctAnswer: 1,
    explanation: "5% of ₦100,000 = ₦5,000 Discount Allowed (memorandum Dr column), and net cash banked = ₦95,000 (Bank Dr column).",
    speedTactic: "Customer pays early -> Seller allows discount -> Dr side: Disc Allowed 5k + Bank 95k!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 51,
    text: "How does a 'Trade Discount' differ from a 'Cash Discount' in the books of accounts?",
    options: [
      "Trade discount is recorded in the Cash Book whereas cash discount is omitted",
      "Trade discount is strictly 2% while cash discount is always 50%",
      "Trade discount is deducted straight on the invoice (never recorded separately in ledger books), whereas cash discount for prompt payment IS recorded in Discount Allowed/Received",
      "Cash discount applies only to fixed assets"
    ],
    correctAnswer: 2,
    explanation: "Only the net invoice figure after Trade Discount enters the Purchases/Sales Day Books; Cash Discount rewards fast settlement and is logged in the 3-column Cash Book.",
    speedTactic: "Trade Discount = Deducted on invoice (NO ledger entry); Cash Discount = Logged in Cash Book!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 52,
    text: "A retailer buys stock with a list price of ₦400,000 on credit with 15% Trade Discount and 2% Cash Discount terms. What amount is entered in the Purchases Day Book?",
    options: [
      "₦400,000",
      "₦60,000",
      "₦333,200",
      "₦340,000"
    ],
    correctAnswer: 3,
    explanation: "Deduct 15% Trade Discount (₦60,000) -> ₦340,000 enters the Purchases Day Book. The 2% cash discount applies only later if paid within the credit window.",
    speedTactic: "Day Book records List Price MINUS Trade Discount ONLY: 400k − 15% = 340k!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 53,
    text: "Under the 'Imprest System' of Petty Cash, a petty cashier holds a monthly float of ₦50,000 and spends ₦38,400 on postage, cleaning, and transport vouchers. How much reimbursement cheque is issued to restore the imprest?",
    options: [
      "₦50,000",
      "₦38,400",
      "₦11,600",
      "₦88,400"
    ],
    correctAnswer: 1,
    explanation: "Under the Imprest System, the petty cashier has ₦11,600 cash left and receives exactly what was spent (₦38,400) to bring the float back up to ₦50,000.",
    speedTactic: "Imprest reimbursement = Exact amount SPENT = ₦38,400 (restoring ₦11,600 + ₦38,400 = ₦50,000)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 54,
    text: "What is the main advantage of operating a Petty Cash Book on the Imprest System?",
    options: [
      "It removes all minor expenses from the Profit or Loss account",
      "It eliminates the need for receipts or vouchers",
      "It relieves the main Cash Book of tiny repetitive items while tightly capping cash at the float limit against fraud",
      "It allows petty cashiers to sign bank overdrafts"
    ],
    correctAnswer: 2,
    explanation: "Analytical petty cash keeps the main cash book uncluttered, provides strict accountability (Cash in Box + Paid Vouchers must always equal the Float), and aids expense analysis.",
    speedTactic: "Imprest Cash + Vouchers = Fixed Float (clutter-free + strong theft control)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 55,
    text: "At the end of the month, how is the total of the 'Purchases Day Book' posted into the General Ledger?",
    options: [
      "Credited to Purchases Account",
      "Credited to Cash Account",
      "Debited to Sales Account",
      "Debited to Purchases Account (while individual supplier accounts in the Purchases Ledger are credited)"
    ],
    correctAnswer: 3,
    explanation: "Purchases is an expense/goods-in account (Debit total Purchases in General Ledger), while each individual credit supplier is credited in the Purchases Ledger.",
    speedTactic: "Total Purchases Book -> Dr Purchases A/c (individual suppliers Cr)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 56,
    text: "How is the monthly total of the 'Sales Day Book' posted to the General Ledger?",
    options: [
      "Credited to Sales Account (while individual customer accounts in the Sales Ledger are debited)",
      "Debited to Sales Account",
      "Credited to Purchases Account",
      "Debited to Capital Account"
    ],
    correctAnswer: 0,
    explanation: "Sales is revenue (Credit Sales Account with the monthly total), and each credit buyer's personal account is debited with their invoice amount.",
    speedTactic: "Total Sales Book -> Cr Sales A/c (individual customers Dr)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 57,
    text: "Which balance can the BANK column of a Cash Book show that the physical CASH column normally CANNOT?",
    options: [
      "A debit balance",
      "A zero balance",
      "A credit balance (representing a Bank Overdraft)",
      "A closing float"
    ],
    correctAnswer: 2,
    explanation: "You cannot pay out more physical cash notes than exist in a till (so Cash always has a Dr or zero balance), whereas a Bank account can go negative via an approved Bank Overdraft (Credit balance).",
    speedTactic: "Cash column = Dr or 0 only; Bank column = Can have Cr balance (Overdraft)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 58,
    text: "Which of these transactions is correctly recorded in the GENERAL JOURNAL (Journal Proper)?",
    options: [
      "Cash receipt from a walk-in customer",
      "Paying petty postage stamps",
      "Credit sales of inventory",
      "Writing off an irrecoverable bad debt, recording opening entries, or buying a motor van on credit"
    ],
    correctAnswer: 3,
    explanation: "The General Journal handles non-routine items outside specialized day books: opening entries, credit purchases/sales of fixed assets, error corrections, depreciation, and bad debt write-offs.",
    speedTactic: "General Journal = Opening entries, Fixed assets on credit, Error fixes, Bad debts, Year-end adjustments!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 59,
    text: "What is a 'Narration' written beneath every entry in the General Journal?",
    options: [
      "A brief explanatory sentence summarizing the reason and source reference for the journal entry",
      "The customer's telephone number",
      "The bank's routing sort code",
      "The tax rate percentage"
    ],
    correctAnswer: 0,
    explanation: "Every General Journal entry carries a clear narration (e.g., 'Being depreciation on plant at 10% p.a.') so auditors and future staff understand why it was posted.",
    speedTactic: "Narration = Short 'Being...' explanation under a General Journal entry!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 60,
    text: "Why is a Bank Paying-In Slip (Deposit Slip) retained by a business?",
    options: [
      "To calculate staff income tax",
      "As source evidence verifying cash and cheques deposited into the business bank account",
      "To request trade credit from wholesalers",
      "To authorize returns outwards"
    ],
    correctAnswer: 1,
    explanation: "Stamped bank deposit slips confirm exact dates and amounts lodged into the bank column of the Cash Book and support monthly bank reconciliation.",
    speedTactic: "Bank Deposit / Paying-in Slip = Source proof of cash/cheques banked!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 61,
    text: "A business receives a cheque of ₦75,000 from customer Musa and banks it immediately. Three days later the bank returns it marked 'Refer to Drawer' (dishonoured). How is the dishonour recorded?",
    options: [
      "Debit Bank ₦75,000; Credit Musa ₦75,000",
      "Debit Bad Debts ₦75,000; Credit Capital ₦75,000",
      "Debit Cash ₦75,000; Credit Sales ₦75,000",
      "Debit Musa ₦75,000; Credit Bank ₦75,000 (plus reversing any cash discount allowed)"
    ],
    correctAnswer: 3,
    explanation: "Dishonouring reverses the original receipt: credit Bank (reducing bank balance) and debit Musa's debtor account (restoring his debt), plus write back any discount allowed.",
    speedTactic: "Dishonoured cheque = Reverse receipt -> Dr Customer (restores debt), Cr Bank!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 62,
    text: "Which column in a Day Book or Cash Book acts as a cross-reference showing the page number of the ledger account to which an entry was posted?",
    options: [
      "Folio (Ledger Reference) column",
      "Amount column",
      "Date column",
      "Narration box"
    ],
    correctAnswer: 0,
    explanation: "Folio numbers (e.g., SL12, GL4) link original entry books with ledger pages for fast auditing and verification.",
    speedTactic: "Page cross-reference between Day Book and Ledger = Folio column!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 63,
    text: "When a business owner brings ₦500,000 personal savings into the business bank account to expand operations, how is this entered in the Cash Book?",
    options: [
      "Credit Bank ₦500,000",
      "Debit Bank ₦500,000 (with detail 'Capital') and Credit Capital Account in the General Ledger",
      "Debit Capital ₦500,000",
      "Enter as Contra Entry 'C'"
    ],
    correctAnswer: 1,
    explanation: "The business bank receives ₦500,000 (Debit Bank) and owes that equity to the owner (Credit Capital Account). It is NOT a contra entry because Capital is outside the Cash Book.",
    speedTactic: "Owner injects bank cash -> Dr Bank (Cash Book), Cr Capital A/c!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 64,
    text: "Which document is raised internally by a department storekeeper requesting the Purchasing Officer to buy depleted stock?",
    options: [
      "Sales Invoice",
      "Statement of Account",
      "Purchase Requisition Note",
      "Credit Note"
    ],
    correctAnswer: 2,
    explanation: "An internal Purchase Requisition authorizes purchasing staff to obtain quotations and issue an external Purchase Order to suppliers.",
    speedTactic: "Internal request to buy stock = Purchase Requisition; External order to supplier = Purchase Order!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 65,
    text: "In an Analytical Petty Cash Book, why are expenses split across multiple columns such as Postage, Transport, Stationery, and Cleaning?",
    options: [
      "So only the column totals—rather than dozens of tiny vouchers—need posting to General Ledger expense accounts",
      "To hide expenses from auditors",
      "To inflate the cash balance",
      "To turn expenses into assets"
    ],
    correctAnswer: 0,
    explanation: "Analysis columns summarize similar small payouts so only monthly category totals are debited to nominal ledger accounts.",
    speedTactic: "Analytical Petty Cash columns -> Post ONLY monthly category totals to Ledger!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 66,
    text: "A Petty Cash Book starts the month with ₦20,000. During the month, vouchers total ₦14,200 and an employee refunds ₦800 overclaimed transport fare into petty cash. How much cash remains before replenishment?",
    options: [
      "₦5,800",
      "₦6,600",
      "₦5,000",
      "₦15,000"
    ],
    correctAnswer: 1,
    explanation: "Opening ₦20,000 + Refund received ₦800 − Vouchers paid ₦14,200 = ₦6,600 cash on hand (meaning net reimbursement needed is ₦13,400 to restore ₦20,000).",
    speedTactic: "Cash left = 20,000 + 800 − 14,200 = 6,600!",
    topic: TOPIC,
    difficulty: 'Hard'
  },
  {
    id: 67,
    text: "Which book of original entry is used to record a business paying ₦65,000 for monthly shop rent via POS/online bank transfer?",
    options: [
      "Purchases Day Book",
      "General Journal",
      "Cash Book (Credit side, Bank column)",
      "Returns Outwards Book"
    ],
    correctAnswer: 2,
    explanation: "All immediate cash and bank payments—including electronic transfers and standing orders—are entered on the credit side of the Cash Book.",
    speedTactic: "Electronic bank payment / POS payout -> Credit side of Cash Book (Bank column)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 68,
    text: "What does a 'Receipt' serve as in accounting?",
    options: [
      "A request for price quotation",
      "A customs export permit",
      "A warning of unpaid invoices",
      "Written proof acknowledging that cash or transfer payment has been received in settlement of a sale or debt"
    ],
    correctAnswer: 3,
    explanation: "Receipts act as legal and audit proof of cash inflow for the seller and cash outflow for the payer.",
    speedTactic: "Receipt = Official proof payment was received!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 69,
    text: "When posting the Returns Inwards Day Book total at month-end, which entry is made in the General Ledger?",
    options: [
      "Credit Returns Inwards Account",
      "Debit Returns Inwards (Sales Returns) Account",
      "Debit Purchases Account",
      "Credit Sales Account"
    ],
    correctAnswer: 1,
    explanation: "Sales are Credited, so Sales Returns (Returns Inwards) reduce revenue and take a DEBIT balance in the General Ledger (while individual customers are credited).",
    speedTactic: "Sales = Cr -> Returns Inwards = Dr; Purchases = Dr -> Returns Outwards = Cr!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 70,
    text: "How is the monthly total of the Returns Outwards Day Book posted to the General Ledger?",
    options: [
      "Debited to Returns Outwards Account",
      "Debited to Creditors Control Account",
      "Credited to Returns Outwards (Purchases Returns) Account",
      "Credited to Capital Account"
    ],
    correctAnswer: 2,
    explanation: "Returns Outwards reduces purchases cost (which is a debit), so Returns Outwards carries a CREDIT balance in the General Ledger.",
    speedTactic: "Returns Outwards total -> Cr Returns Outwards A/c!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 71,
    text: "Why is a 'Cheque Counterfoil (Stub)' useful to a bookkeeper?",
    options: [
      "It replaces the bank statement completely",
      "It verifies stock counts in a warehouse",
      "It authorizes tax exemptions",
      "It records payee, date, cheque number, and amount on the cheque book stub so payments can be entered accurately in the Cash Book"
    ],
    correctAnswer: 3,
    explanation: "Before handing over a cheque leaf, details are copied onto its counterfoil stub as source evidence for crediting the Bank column of the Cash Book.",
    speedTactic: "Cheque Counterfoil = Source doc for cheques ISSUED (Cr Bank column)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 72,
    text: "A business receives a 'Bank Debit Advice / Bank Alert' deducting ₦2,500 SMS alert and account maintenance fees. How is this entered in the Cash Book?",
    options: [
      "Credit Bank column ₦2,500 (Bank Charges)",
      "Debit Bank column ₦2,500",
      "Debit Cash column ₦2,500",
      "Ignore it completely"
    ],
    correctAnswer: 0,
    explanation: "The bank deducted money from our account (Bank Debit Note/Advice reduces our asset), so we CREDIT our Cash Book Bank column and debit Bank Charges expense.",
    speedTactic: "Bank deducts charges -> We CREDIT Bank column in Cash Book!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 73,
    text: "Which journal entry correctly records the purchase of office furniture worth ₦320,000 on credit from WoodCraft Ltd in the General Journal?",
    options: [
      "Dr Purchases ₦320,000; Cr WoodCraft Ltd ₦320,000",
      "Dr WoodCraft Ltd ₦320,000; Cr Office Furniture ₦320,000",
      "Dr Office Furniture ₦320,000; Cr WoodCraft Ltd ₦320,000",
      "Dr Office Furniture ₦320,000; Cr Bank ₦320,000"
    ],
    correctAnswer: 2,
    explanation: "An Asset (Office Furniture) increases on the Debit side, and the creditor liability (WoodCraft Ltd) increases on the Credit side.",
    speedTactic: "Fixed asset bought on credit: Dr Asset A/c, Cr Supplier A/c!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 74,
    text: "What happens if an opening entry in the General Journal lists Total Assets of ₦950,000 and Total Liabilities of ₦310,000?",
    options: [
      "Liabilities are increased by ₦640,000",
      "The balancing figure of ₦640,000 is debited to Drawings Account",
      "The entry cannot balance",
      "The balancing figure of ₦640,000 is credited to Capital Account"
    ],
    correctAnswer: 3,
    explanation: "At startup or opening a new set of books, Assets (Debit) minus Liabilities (Credit) equals Opening Capital (Credit): ₦950,000 − ₦310,000 = ₦640,000.",
    speedTactic: "Opening Journal: Dr Assets − Cr Liabilities = Cr Opening Capital!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 75,
    text: "Why is a 'Goods Received Note (GRN)' prepared by a storekeeper when deliveries arrive from a supplier?",
    options: [
      "To verify actual quantities and condition received before the Accounts department approves the supplier's Purchase Invoice for payment",
      "To advertise discounts to retail shoppers",
      "To replace the Cash Book",
      "To record employee attendance"
    ],
    correctAnswer: 0,
    explanation: "Matching Purchase Order + Goods Received Note + Supplier Invoice (3-way match) stops businesses from paying for short-delivered or damaged stock.",
    speedTactic: "GRN = Warehouse confirmation goods actually arrived intact (prevents paying for missing stock)!",
    topic: TOPIC,
    difficulty: 'Medium'
  },
  {
    id: 76,
    text: "In a Cash Book, a 'Balance c/d' of ₦42,000 on the CREDIT side of the Cash column on 31 March means:",
    options: [
      "Cash is overdrawn by ₦42,000",
      "Cash on hand at 31 March is a positive Debit balance of ₦42,000 brought down on 1 April",
      "₦42,000 cash was stolen",
      "The Cash Book failed to balance"
    ],
    correctAnswer: 1,
    explanation: "When Debit inflows exceed Credit outflows, 'Balance c/d' is inserted on the smaller Credit side to equalize totals and carried down as 'Balance b/d' on the Debit side next morning.",
    speedTactic: "Balance c/d on Cr side -> Balance b/d on Dr side = Positive Cash Asset!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 77,
    text: "A business settles a creditor invoice of ₦80,000 by paying ₦76,000 cash after taking a 5% settlement discount. Where is this recorded?",
    options: [
      "Debit side of Three-Column Cash Book: Discount ₦4,000, Cash ₦76,000",
      "General Journal only",
      "Sales Day Book",
      "Credit side of Three-Column Cash Book: Discount Received ₦4,000, Cash ₦76,000"
    ],
    correctAnswer: 3,
    explanation: "Paying a supplier is a Cash outflow (Credit side of Cash Book), with ₦4,000 entered in Discount Received and ₦76,000 in Cash.",
    speedTactic: "Paying supplier -> Cr side of Cash Book (Disc Received 4k + Cash 76k)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 78,
    text: "Which item does NOT appear in a business's Purchases Day Book?",
    options: [
      "Purchase of goods paid immediately by instant cash transfer",
      "Credit purchase of resale goods from a wholesaler",
      "Credit purchase of wholesale raw materials for production",
      "Credit purchase from a distributor backed by an invoice"
    ],
    correctAnswer: 0,
    explanation: "Cash purchases go straight into the Cash Book, never the Purchases Day Book (which handles credit purchases of resale stock only).",
    speedTactic: "Immediate Cash/Bank purchase -> Cash Book (NEVER Purchases Day Book)!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 79,
    text: "During a busy week, the Sales Day Book records credit invoices to Ada (₦50,000), Bello (₦35,000), and Chidi (₦65,000). What total is credited to the Sales Account?",
    options: [
      "₦85,000",
      "₦150,000",
      "₦115,000",
      "₦100,000"
    ],
    correctAnswer: 1,
    explanation: "Weekly/monthly Sales Day Book total = ₦50,000 + ₦35,000 + ₦65,000 = ₦150,000 posted to Credit of Sales Account.",
    speedTactic: "Sum Day Book invoices: 50k + 35k + 65k = 150k Cr Sales A/c!",
    topic: TOPIC,
    difficulty: 'Easy'
  },
  {
    id: 80,
    text: "Why are Books of Original Entry (Day Books) essential even in modern computerized accounting?",
    options: [
      "They prevent double entry from working",
      "They eliminate the need for balance sheets",
      "They chronologically log similar transactions first to reduce clutter in the General Ledger and simplify error checking",
      "They convert liabilities into revenue"
    ],
    correctAnswer: 2,
    explanation: "Grouping credit sales, credit purchases, and returns chronologically in subsidiary books creates clean audit trails and allows division of labor across accounting clerks.",
    speedTactic: "Subsidiary Day Books = Chronological batching + Ledger clutter reduction + Clerk division of labor!",
    topic: TOPIC,
    difficulty: 'Easy'
  }
];
