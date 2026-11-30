import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Purchase, Sales, Documents in Commerce';
const TAG = LIKELY_REPEATED_TAG;

export const commerceTopic08: Question[] = [
  {
    id: 281,
    text: "Arrange the standard sequence of commercial documents exchanged during an ordinary Domestic Credit Sale from inquiry to payment:",
    options: [
      "Invoice -> Receipt -> Letter of Enquiry -> Delivery Note",
      "Receipt -> Purchase Order -> Quotation -> Invoice",
      "Letter of Enquiry -> Quotation / Catalogue -> Purchase Order -> Delivery Note / Advice Note -> Invoice -> Statement of Account -> Receipt",
      "Credit Note -> Letter of Enquiry -> Receipt"
    ],
    correctAnswer: 2,
    explanation: "Buyer starts with Enquiry -> Seller replies with Quotation -> Buyer sends Purchase Order -> Seller sends Advice/Delivery Note with goods -> Seller bills via Invoice -> Monthly Statement of Account summarizes -> Buyer pays and receives Receipt.",
    speedTactic: "Doc Sequence: Enquiry -> Quotation -> Order -> Delivery Note -> Invoice -> Statement -> Receipt!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 282,
    text: "What is the exact purpose of a 'Pro-Forma Invoice' sent by a seller BEFORE dispatching goods?",
    options: [
      "It proves the buyer has already paid cash",
      "It serves as a shipping receipt from a ship captain",
      "It cancels an unpaid debt",
      "It resembles a regular invoice in format but serves as a formal quotation/payment request in advance—used when demanding prepayment from new buyers, applying for bank import letters of credit/Form M, or sending goods on sale-or-return"
    ],
    correctAnswer: 3,
    explanation: "Unlike a standard commercial invoice, a pro-forma invoice does NOT create an immediate debtor ledger entry until the buyer confirms and goods ship!",
    speedTactic: "Pro-Forma Invoice = Advance draft/quote (used for prepayment, customs/bank FX approval, NOT final debt)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 283,
    text: "When will a seller issue a 'CREDIT NOTE' (traditionally printed in red ink) to a customer?",
    options: [
      "When goods are returned by the buyer as damaged/wrong, empty returnable crates are sent back, or the seller OVERCHARGED the buyer on an earlier invoice—reducing the amount the customer owes",
      "When the seller accidentally undercharged the buyer on an invoice",
      "When asking the customer to pay a late penalty",
      "Before receiving any order"
    ],
    correctAnswer: 0,
    explanation: "Opposite pair: CREDIT NOTE (decreases customer's debt—overcharge or goods returned) vs DEBIT NOTE (increases customer's debt—undercharge or extra charges omitted on invoice!).",
    speedTactic: "Credit Note = Reduces debt (Overcharge / Returns); Debit Note = Increases debt (Undercharge / Extra fee)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 284,
    text: "A supplier discovers that an invoice sent to a retailer mistakenly billed ₦180,000 instead of the true ₦210,000 value of goods delivered. Which document should the supplier issue?",
    options: [
      "Credit Note for ₦30,000",
      "Debit Note for ₦30,000",
      "Statement of Account for ₦180,000",
      "Advice Note for ₦210,000"
    ],
    correctAnswer: 1,
    explanation: "Because the buyer was UNDERCHARGED by ₦30,000, a Debit Note (supplementary invoice) adds ₦30,000 to the buyer's debit balance.",
    speedTactic: "Undercharged on invoice -> Issue DEBIT NOTE for shortfall (₦210k - ₦180k = ₦30k)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 285,
    text: "What do the letters 'E. & O.E.' printed at the bottom of commercial invoices and statements of account stand for, and why are they included?",
    options: [
      "Export & Overseas Exchange",
      "Every Order Exempt",
      "Early Order Execution",
      "'Errors and Omissions Excepted'—reserving the seller's legal right to correct genuine arithmetic or clerical mistakes later via a Debit or Credit Note"
    ],
    correctAnswer: 3,
    explanation: "Without 'E. & O.E.', a customer might argue a mistaken lower invoice price is final and uncorrectable!",
    speedTactic: "E. & O.E. = Errors & Omissions Excepted -> Allows later correction via Debit/Credit Note!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 286,
    text: "Distinguish cleanly between 'TRADE DISCOUNT' and 'CASH DISCOUNT' on an invoice.",
    options: [
      "Trade Discount is a percentage reduction off catalogue list price granted to trade buyers/wholesalers for buying in bulk (never recorded separately in ledger books!), whereas Cash Discount (e.g., 2.5% 10 days) is an extra incentive off net invoice total for PROMPT PAYMENT within a stated period",
      "Cash discount is deducted before trade discount",
      "Trade discount rewards only early payment",
      "Cash discount is deducted regardless of payment date"
    ],
    correctAnswer: 0,
    explanation: "Remember accounting treatment: Trade discount is deducted straight on the invoice (only net sales/purchases enter the books); Cash discount IS recorded in Discount Allowed / Received columns!",
    speedTactic: "Trade Discount = Bulk/Trade margin (NOT in ledger); Cash Discount = Early payment reward (RECORDED in Cash Book)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 287,
    text: "An invoice has a catalogue price of ₦100,000 less 20% trade discount, with payment terms '5% cash discount if paid within 14 days'. If the buyer settles within 10 days, how much cash does the buyer pay?",
    options: [
      "₦75,000",
      "₦76,000",
      "₦80,000",
      "₦95,000"
    ],
    correctAnswer: 1,
    explanation: "Step 1 (Trade discount FIRST!): ₦100,000 − 20% = ₦80,000 net invoice. Step 2 (Cash discount on net balance!): 5% of ₦80,000 = ₦4,000. Cash paid = ₦80,000 − ₦4,000 = ₦76,000! (Never add 20% + 5% = 25%!)",
    speedTactic: "ALWAYS sequential: 100k × 0.80 = 80k -> 80k × 0.95 = ₦76,000 (NEVER add 20% + 5%!)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 288,
    text: "What does the invoice payment term '2/10, net 30' mean?",
    options: [
      "Pay 20% deposit in 10 months",
      "Pay 2% penalty after 10 days",
      "Buyer gets a 2% cash discount if the invoice is paid in full within 10 days; otherwise the full net amount is due within 30 days",
      "Buy 2 items, get 10 free"
    ],
    correctAnswer: 2,
    explanation: "Standard global B2B credit notation: [Discount %]/[Discount Days], net [Total Credit Days].",
    speedTactic: "2/10, net 30 = 2% discount if paid in 10 days; full balance due in 30 days!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 289,
    text: "What is the THREE-FOLD legal function of a 'BILL OF LADING' in international maritime shipping?",
    options: [
      "1. Official receipt from the shipowner acknowledging cargo loaded aboard; 2. Evidence of the contract of carriage; 3. Negotiable DOCUMENT OF TITLE transferring ownership of goods while still at sea",
      "It acts as a domestic bus ticket",
      "It replaces customs tariffs",
      "It insures the ship hull against piracy"
    ],
    correctAnswer: 0,
    explanation: "Note the difference between a 'Clean Bill of Lading' (goods loaded in good apparent order) and a 'Dirty/Claused Bill of Lading' (noting damaged crates/leaks—which banks reject under Letters of Credit!).",
    speedTactic: "Bill of Lading 3 Roles = Receipt + Carriage Contract + Negotiable TITLE Document (Clean vs Dirty/Claused)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 290,
    text: "How does an 'Air Waybill (Air Consignment Note)' differ legally from a marine 'Bill of Lading'?",
    options: [
      "Air Waybills apply to ocean supertankers",
      "An Air Waybill is NOT a negotiable document of title—goods are released simply upon proving identity as the named consignee because flights arrive faster than postal documents",
      "Air Waybills can be endorsed to strangers at mid-air auctions",
      "Marine Bills of Lading cannot transfer ownership"
    ],
    correctAnswer: 1,
    explanation: "Road Consignment Notes / Waybills and Air Waybills serve as receipts and carriage contracts—ONLY a marine Bill of Lading is a negotiable document of title!",
    speedTactic: "Bill of Lading = Negotiable TITLE; Air/Road Waybill = Non-negotiable receipt/contract!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 291,
    text: "Under international trade Incoterms, compare 'FOB (Free On Board)' with 'CIF (Cost, Insurance, and Freight)'.",
    options: [
      "FOB includes ocean freight and marine insurance paid by the exporter",
      "Under CIF, the buyer picks up goods at the inland factory gate",
      "Under FOB (e.g., FOB Lagos), the seller pays all costs up to loading cargo onto the ship at port of export, leaving ocean freight & insurance to the buyer; under CIF (e.g., CIF London), the seller pays cost of goods PLUS marine insurance AND sea freight to the named destination port",
      "Both exclude customs export clearance"
    ],
    correctAnswer: 2,
    explanation: "Also note EXW (Ex-Works: buyer bears ALL transport/risk right from seller's factory door—cheapest quote for seller) and C&F/CFR (Cost & Freight, without insurance).",
    speedTactic: "EXW = Factory gate; FOB = Loaded on export ship; CFR/C&F = Cost+Freight; CIF = Cost+Insurance+Freight!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 292,
    text: "What is a 'Certificate of Origin' in foreign trade, and why do ECOWAS/AfCFTA customs officers inspect it carefully?",
    options: [
      "It verifies the buyer's bank balance",
      "It serves as a hotel receipt",
      "It certifies ship captain licenses",
      "An official document signed by a Chamber of Commerce or trade authority certifying the exact country where exported goods were grown or manufactured—determining eligibility for preferential/zero ECOWAS or AfCFTA tariff rates"
    ],
    correctAnswer: 3,
    explanation: "Without a valid Certificate of Origin, regional customs cannot tell genuine Ghanaian/Nigerian products from re-packaged non-African imports seeking tariff-free entry!",
    speedTactic: "Certificate of Origin = Proves country of manufacture -> Unlocks preferential ECOWAS/AfCFTA tariffs!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 293,
    text: "What is a 'Consular Invoice' in international trade?",
    options: [
      "A ship fuel receipt",
      "A special invoice verified and stamped by the importing country's embassy/consulate in the exporter's country—confirming declared value and origin to prevent customs under-invoicing and speed port clearance",
      "A local retail cash slip",
      "A railway ticket"
    ],
    correctAnswer: 1,
    explanation: "Consular verification deters tax evasion through fake artificially low import invoices.",
    speedTactic: "Consular Invoice = Stamped by importer's Embassy/Consulate abroad to verify true customs value!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 294,
    text: "What distinguishes a 'Statement of Account' from an individual 'Invoice'?",
    options: [
      "A Statement replaces delivery notes",
      "Statements are sent only before any purchase",
      "An Invoice bills ONE specific dispatch transaction, whereas a Statement of Account is a periodic (monthly) summary listing opening balance, all invoices, credit/debit notes, payments made, and final total owed",
      "Invoices summarize twelve months of orders"
    ],
    correctAnswer: 2,
    explanation: "Periodic statements help both supplier and buyer reconcile accounts cleanly and catch missing invoices or unrecorded cheque payments.",
    speedTactic: "Invoice = Single order bill; Statement of Account = Monthly summary of all bills, credits & payments!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 295,
    text: "Distinguish between an 'Advice Note' and a 'Delivery Note' in commercial dispatch.",
    options: [
      "An Advice Note is mailed AFTER delivery as a payment demand",
      "Both are identical customs forms",
      "Delivery Notes state only bank interest rates",
      "An Advice Note is sent AHEAD of goods to alert the buyer that cargo is on the way (so warehouse space/cash is readied), whereas a Delivery Note accompanies the physical goods for the buyer to check quantities and sign on arrival"
    ],
    correctAnswer: 3,
    explanation: "Remember: Advice Note arrives BEFORE the truck; Delivery Note arrives WITH the truck (and comes back signed as proof of receipt)!",
    speedTactic: "Advice Note = Sent BEFORE goods (prepare dock); Delivery Note = Travels WITH goods (sign receipt)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 296,
    text: "What is a 'Dock Warrant' vs a 'Ship's Manifest' at a seaport?",
    options: [
      "A Dock Warrant is a negotiable title receipt issued by port/dock authorities for cargo stored on the wharf, whereas a Ship's Manifest is the master's complete inventory list of ALL cargo, crew, and passengers aboard the ship for customs inspection",
      "A Ship's Manifest lists crew salaries",
      "Dock Warrants clear airline passengers",
      "Ship's Manifests are monthly customer invoices"
    ],
    correctAnswer: 0,
    explanation: "Customs compares every arriving container against the Ship's Manifest to prevent undeclared smuggling.",
    speedTactic: "Dock Warrant = Wharf storage title receipt; Ship's Manifest = Complete inventory list of ship's cargo!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 297,
    text: "When an exporter draws a 'Bill of Exchange' on a foreign importer at '60 days sight', how does the importer validate obligation before taking shipping documents?",
    options: [
      "By tearing up the bill",
      "By returning the ship empty",
      "By writing 'Accepted' and signing across the face of the bill (becoming the Acceptor)—either on 'Documents against Acceptance (D/A)' for credit buyers or 'Documents against Payment (D/P)' for sight bills",
      "By paying local VAT only"
    ],
    correctAnswer: 2,
    explanation: "Once accepted by a reputable buyer or bank ('Bank Acceptance'), the exporter can even discount the Bill of Exchange immediately at a bank for instant cash!",
    speedTactic: "Bill of Exchange (Time Draft) -> Buyer signs 'Accepted' -> Exporter can discount for instant cash!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 298,
    text: "What does 'Indent' mean in import/export trade, and how does an 'Open Indent' differ from a 'Closed Indent'?",
    options: [
      "An indent is a damaged container",
      "Open indents are strictly illegal",
      "Closed indents forbid brand names",
      "An Indent is an import order sent by an importer to an overseas buying agent/confirming house: an Open Indent specifies goods generally letting the agent pick the best supplier/brand, whereas a Closed Indent names the EXACT manufacturer, brand, and specifications"
    ],
    correctAnswer: 3,
    explanation: "Closed = Specific named brand/maker; Open = General product type, agent chooses best value supplier.",
    speedTactic: "Indent = Foreign import order via agent -> Closed = Exact brand/maker; Open = Agent picks supplier!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 299,
    text: "What is 'Freight Forwarder's Mate's Receipt' issued during cargo loading onto an ocean ship?",
    options: [
      "A temporary receipt signed by the ship's chief officer (mate) acknowledging goods are physically loaded on deck/hold—subsequently exchanged at the shipping office for the formal Bill of Lading",
      "A final bank receipt after 90 days",
      "A customs tariff exemption",
      "A warehouse rent invoice"
    ],
    correctAnswer: 0,
    explanation: "Any damage noted on the Mate's Receipt transfers onto the Bill of Lading (making it 'claused/dirty').",
    speedTactic: "Mate's Receipt = Temporary ship-loading slip swapped later for formal Bill of Lading!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 300,
    text: "What does 'C.O.D. (Cash on Delivery)' vs 'Prompt Cash' vs 'Spot Cash' mean in terms of payment?",
    options: [
      "C.O.D. grants 90 days credit after delivery",
      "Spot Cash = Paid immediately over the counter at purchase; Prompt Cash = Paid within a few days (e.g., 3–7 days) of invoice/delivery; C.O.D. = Courier collects payment right at doorstep handover (returning goods if unpaid)",
      "Prompt Cash means waiting six months",
      "C.O.D. applies only to stock shares"
    ],
    correctAnswer: 1,
    explanation: "E-commerce sites in Nigeria widely offer C.O.D. ('Pay on Delivery') to overcome buyer fear of online scams—though fake-order refusals raise courier costs!",
    speedTactic: "Spot = Now at counter; Prompt = Within a few days; C.O.D. = Pay courier at doorstep!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 301,
    text: "What is a 'Tender' in government or corporate procurement?",
    options: [
      "A gentle supermarket discount",
      "A cash register receipt",
      "A verbal street bargain",
      "A formal sealed competitive bid submitted by pre-qualified contractors/suppliers quoting exact prices, timelines, and specs in response to an advertised Invitation to Tender"
    ],
    correctAnswer: 3,
    explanation: "Public procurement acts require competitive sealed tendering to prevent inflated contracts and cronyism.",
    speedTactic: "Tender = Sealed competitive price-and-spec bid for contracts!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 302,
    text: "Why do wholesalers distribute a 'Catalogue / Price List' accompanied by a short-dated 'Quotation'?",
    options: [
      "A Catalogue illustrates product codes and standard list prices for easy browsing, while a Quotation states firm net prices, delivery lead time, and payment terms for a specific inquiry valid for a limited period",
      "To hide product specifications",
      "Quotations legally force buyers to buy immediately",
      "Catalogues act as tax receipts"
    ],
    correctAnswer: 0,
    explanation: "Notice why Quotations include 'valid for 14 days'—protecting suppliers if FX rates or fuel costs jump suddenly!",
    speedTactic: "Catalogue = Illustrated list; Quotation = Specific time-limited firm price & terms reply to Enquiry!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 303,
    text: "What is 'Consignment Note' in road/rail haulage, and how many copies are typically signed?",
    options: [
      "One secret copy kept by customs",
      "A carriage document detailing sender (consignor), carrier, receiver (consignee), weight, and freight terms—usually issued in triplicate (sender's copy, carrier's copy, and consignee's signed delivery receipt)",
      "A bank loan application",
      "A share certificate"
    ],
    correctAnswer: 1,
    explanation: "Also states whether carriage is 'Carriage Paid' (seller pays freight) or 'Carriage Forward' (buyer pays freight on arrival).",
    speedTactic: "Carriage Paid = Seller pays haulage; Carriage Forward = Buyer pays haulage at delivery!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 304,
    text: "If an invoice quotes '₦250,000 Carriage Forward', who is legally responsible for paying the transport delivery fee?",
    options: [
      "The seller",
      "The insurance broker",
      "The buyer (upon delivery)",
      "The customs officer"
    ],
    correctAnswer: 2,
    explanation: "Compare: 'Carriage Paid / Franco' (seller includes delivery in price) vs 'Carriage Forward / Ex-Works' (buyer pays transport separately).",
    speedTactic: "Carriage Paid = Seller pays; Carriage Forward = Buyer pays transport!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 305,
    text: "What is 'Certificate of Insurance' in CIF export shipments?",
    options: [
      "Proof attached to shipping documents under a master open marine cover confirming the specific exported cargo is insured against transit perils up to 110% of CIF value",
      "A driver's personal medical card",
      "A certificate of business incorporation",
      "A customs fine receipt"
    ],
    correctAnswer: 0,
    explanation: "Banks refuse payment under CIF Letters of Credit unless the Marine Insurance Certificate, Clean Bill of Lading, and Commercial Invoice match flawlessly!",
    speedTactic: "CIF Doc Trio for Bank L/C: Commercial Invoice + Clean Bill of Lading + Marine Insurance Certificate!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 306,
    text: "What is a 'Packing List' in export logistics, and why do customs inspectors value it?",
    options: [
      "A list of employees' names",
      "An itemized document detailing exact box/carton counts, net & gross weights, dimensions, and contents of each package—allowing rapid customs verification without opening every crate",
      "A monthly sales tax report",
      "A cheque endorsement"
    ],
    correctAnswer: 1,
    explanation: "Unlike the Commercial Invoice (which focuses on monetary values), the Packing List focuses on physical weights, volumes, and carton-by-carton contents.",
    speedTactic: "Commercial Invoice = Prices/Values; Packing List = Carton counts, Weights & Physical contents!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 307,
    text: "In Nigeria's import procedure, what role do 'Form M' and 'PAAR (Pre-Arrival Assessment Report)' play?",
    options: [
      "Registering local sole proprietorships",
      "Booking domestic hotel rooms",
      "Electronic import registration through commercial banks/CBN (Form M) and Nigeria Customs valuation clearance report (PAAR) verifying legitimate FX sourcing, HS tariff codes, and accurate import duty assessment",
      "Issuing stock dividends"
    ],
    correctAnswer: 2,
    explanation: "Modernized digital customs processing (Form M + PAAR) curbs import under-valuation and links CBN foreign-exchange compliance to port clearance.",
    speedTactic: "Nigeria Import Docs: Form M (Bank/CBN FX approval) + PAAR (Customs duty valuation)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 308,
    text: "What is 'Electronic Invoicing & QR Fiscal Receipting' used by modern POS terminals and revenue agencies (FIRS)?",
    options: [
      "Handwritten unnumbered scraps of paper",
      "Replacing product prices with bar codes only",
      "Banning receipts altogether",
      "Automated generation of sequential digital/QR-verified tax invoices showing VAT breakdown, instant inventory deduction, and tamper-resistant audit trails"
    ],
    correctAnswer: 3,
    explanation: "Digital POS receipts prevent cash-till skimming by employees and simplify VAT filing for SMEs.",
    speedTactic: "Digital POS Invoice = Sequential VAT record + Inventory update + Stops staff till skimming!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 309,
    text: "What does a 'Receipt' legally confirm once issued by a seller?",
    options: [
      "That goods are still unpaid",
      "Written acknowledgment confirming that a stated sum of money has been received from the buyer in settlement of an invoice or cash purchase—protecting against double billing",
      "That goods must be returned next day",
      "That customs duty is waived"
    ],
    correctAnswer: 1,
    explanation: "Always issue and retain signed/digital receipts to support bookkeeping, tax deductions, and warranty claims.",
    speedTactic: "Receipt = Legal proof of payment protecting buyer from double billing & enabling warranty!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 310,
    text: "Why does a seller sometimes require a 'Banker's Reference / Trade Reference' before granting a new business customer ₦5 million in open-account credit?",
    options: [
      "To copy the buyer's logo",
      "To raise factory electricity voltage",
      "To verify the buyer's creditworthiness, liquidity, and past repayment honesty from existing suppliers and banks—minimizing bad-debt default risk",
      "To avoid issuing invoices"
    ],
    correctAnswer: 2,
    explanation: "Credit vetting before shipment protects working capital far better than expensive debt-collection lawsuits afterward.",
    speedTactic: "Trade/Bank Reference = Vetting creditworthiness BEFORE granting B2B trade credit!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 311,
    text: "What is 'Sale or Return (Consignment Sales)' in retail trade (commonly used for newspapers, magazines, and seasonal books)?",
    options: [
      "Refusing to accept unsold newspapers",
      "Selling faulty items with zero refund",
      "Charging double if items do not sell",
      "A supplier delivers stock to a retailer on agreement that the retailer pays ONLY for units sold and returns unsold copies within an agreed time—encouraging shops to stock new titles risk-free"
    ],
    correctAnswer: 3,
    explanation: "Remember: goods out on Sale-or-Return remain the supplier's inventory until actually sold by the retailer or retained past the deadline!",
    speedTactic: "Sale or Return = Retailer pays ONLY for sold units & returns unsold ones -> Zero stock risk!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 312,
    text: "What does 'Ex-Works (EXW)' price quote tell an international buyer?",
    options: [
      "The quoted price covers ONLY the goods packaged at the seller's factory/warehouse gate—the buyer arranges and pays ALL loading, export clearance, freight, insurance, and import duties from there",
      "Seller delivers free to buyer's overseas warehouse",
      "Seller pays ocean insurance only",
      "Goods are defective"
    ],
    correctAnswer: 0,
    explanation: "EXW places minimum cost/risk on the seller (maximum on buyer); DDP (Delivered Duty Paid) places maximum cost/risk on the seller (minimum on buyer)!",
    speedTactic: "EXW = Min seller duty (factory gate); DDP = Max seller duty (cleared to buyer's door)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 313,
    text: "What is a 'Shipping Note' submitted by an exporter to a shipping company?",
    options: [
      "A love letter from a sailor",
      "A tax refund cheque",
      "An instruction note accompanying goods to the docks requesting the shipping line to receive and load the specified cargo onto a named vessel for a stated destination",
      "A retail price tag"
    ],
    correctAnswer: 2,
    explanation: "It alerts the port/shipper on hazardous warnings, shipping marks, and destination port before the Mate's Receipt and Bill of Lading are generated.",
    speedTactic: "Shipping Note = Exporter's dock instruction telling shipping line to load specified cargo!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 314,
    text: "What does 'Loco' (Price Loco) mean when quoted in wholesale commodity trade?",
    options: [
      "Insane pricing",
      "Price after 50% tax refund",
      "Price including airfreight",
      "The price of goods strictly as they sit WHERE THEY LIE at the seller's depot/farm—excluding all packing, loading, and transport charges"
    ],
    correctAnswer: 3,
    explanation: "Related classical terms: 'Franco' (delivered free to buyer's door all charges paid) vs 'Loco' (buyer pays everything from where goods sit).",
    speedTactic: "Loco = Buyer bears all haulage from spot; Franco = Seller pays ALL charges to buyer's premises!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 315,
    text: "Why is matching the 'Purchase Order', 'Delivery Note', and 'Supplier Invoice' (3-Way Matching) standard internal control before paying any supplier?",
    options: [
      "To confirm the firm ONLY pays for items actually ordered (PO), physically received in good condition (Delivery Note), and billed at agreed prices (Invoice)—preventing duplicate or phantom billing fraud",
      "To delay payments for fun",
      "To double supplier bills",
      "To eliminate accounting ledgers"
    ],
    correctAnswer: 0,
    explanation: "3-Way Matching catches short deliveries, price padding, and duplicate invoices automatically.",
    speedTactic: "3-Way Match = Purchase Order + Delivery Note + Invoice MUST agree before payment!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 316,
    text: "What is an 'IOU (I Owe You)' legally vs a 'Promissory Note'?",
    options: [
      "Both are identical bank cheques",
      "An IOU is merely an informal written acknowledgment of an existing debt (not a negotiable instrument containing an unconditional promise to pay at a fixed future date), whereas a Promissory Note is a formal signed unconditional promise to pay a fixed sum on demand or at a fixed date—and IS negotiable",
      "IOUs earn 20% bank interest automatically",
      "Promissory notes require three banks to sign"
    ],
    correctAnswer: 1,
    explanation: "Because a Promissory Note meets Bills of Exchange formalities (unconditional promise to pay), it can be endorsed and transferred commercially, unlike a casual IOU.",
    speedTactic: "IOU = Informal debt memo (not negotiable); Promissory Note = Formal unconditional promise (negotiable)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 317,
    text: "What role does 'Pre-Shipment Inspection' (by firms like SGS/Intertek or SONCAP) perform before export goods sail?",
    options: [
      "Repainting rusty containers",
      "Setting retail shop hours",
      "Driving delivery vans",
      "Independently verifying quantity, quality specs, sanitary compliance, and true market valuation BEFORE loading—protecting buyers and customs against substandard junk"
    ],
    correctAnswer: 3,
    explanation: "Nigeria's SONCAP programme stops substandard electricals, fake tyres, and dangerous cables from leaving foreign ports for Nigeria.",
    speedTactic: "Pre-Shipment Inspection (SONCAP) = Verifies quality & true price BEFORE cargo leaves foreign port!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 318,
    text: "Why is 'Requisition Note (Purchase Requisition)' used internally BEFORE a Procurement Officer sends a Purchase Order to an outside vendor?",
    options: [
      "To formalize departmental approval inside the company—confirming budget authorization and checking existing warehouse stock before buying externally",
      "To invite customers to a sale",
      "To claim insurance payouts",
      "To replace customs clearance"
    ],
    correctAnswer: 0,
    explanation: "Requisition = Internal request to buy; Purchase Order = External legal order to supplier!",
    speedTactic: "Purchase Requisition = Internal staff request; Purchase Order = External contract order to vendor!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 319,
    text: "Which shipping abbreviation stands for 'Free Alongside Ship'—meaning the seller delivers goods right onto the quay/lighter beside the vessel, leaving loading costs on board to the buyer?",
    options: [
      "FOB",
      "FAS",
      "CIF",
      "DDP"
    ],
    correctAnswer: 1,
    explanation: "Notice the step-up: FAS (onto wharf beside ship) -> FOB (lifted over ship's rail onto deck) -> CFR (plus sea freight) -> CIF (plus sea freight & marine insurance).",
    speedTactic: "FAS = Beside ship on quay; FOB = Loaded ON board ship!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 320,
    text: "If an importer receives 50 cartons instead of the 60 billed on a ₦600,000 invoice (₦10,000 per carton), which corrective document should the importer request from the supplier?",
    options: [
      "A Debit Note for ₦100,000",
      "A new Bill of Lading for 60 cartons",
      "A Credit Note for ₦100,000 (for the 10 short-delivered cartons)",
      "A Promissory Note for ₦600,000"
    ],
    correctAnswer: 2,
    explanation: "Billed ₦600k for 60 cartons, received 50 (₦500k) -> Overcharged by ₦100,000 -> Supplier issues a Credit Note for ₦100,000 reducing the balance owed to ₦500,000.",
    speedTactic: "Short delivery billed in full = Overcharge -> Supplier issues CREDIT NOTE for missing ₦100,000!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
