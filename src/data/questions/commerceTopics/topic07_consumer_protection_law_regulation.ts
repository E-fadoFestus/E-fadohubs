import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Consumer Protection, Business Law, Government Regulation';
const TAG = LIKELY_REPEATED_TAG;

export const commerceTopic07: Question[] = [
  {
    id: 241,
    text: "Why is 'Consumer Protection' legally necessary instead of relying strictly on the old rule 'Caveat Emptor' (Let the buyer beware)?",
    options: [
      "Modern goods are complex and sealed; consumers face sharp information asymmetry, fake/adulterated food/drugs, false weights, hidden contract fine print, and monopolistic price gouging",
      "Consumers always own laboratories to test every drug and food tin",
      "Sellers never seek extra profit",
      "Caveat emptor bans all warranties"
    ],
    correctAnswer: 0,
    explanation: "Without statutory protection, ordinary shoppers cannot detect toxic food dyes, counterfeit medicine, or rigged petrol pumps before harm occurs.",
    speedTactic: "Consumer Protection needed because: Information gap + Fake/harmful goods + Unfair weights/fine print!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 242,
    text: "Which Nigerian federal agency enforces consumer rights, prohibits unfair trade practices, investigates defective goods/overbilling, and promotes fair market competition?",
    options: [
      "NIPOST",
      "FCCPC (Federal Competition and Consumer Protection Commission, formerly CPC)",
      "INEC",
      "NNPC"
    ],
    correctAnswer: 1,
    explanation: "Under the FCCPA 2018, the FCCPC serves as Nigeria's apex consumer-rights watchdog and antitrust/competition regulator (reviewing anti-competitive mergers and deceptive pricing).",
    speedTactic: "FCCPC = Apex Nigerian Consumer Rights + Anti-monopoly/Fair Competition regulator!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 243,
    text: "Distinguish cleanly between the statutory mandates of NAFDAC and SON (Standards Organisation of Nigeria).",
    options: [
      "NAFDAC sets steel rod gauges; SON inspects malaria tablets",
      "Both only regulate foreign banks",
      "NAFDAC regulates safety, quality, registration, and expiry of Food, Drugs, Cosmetics, Medical Devices, Packaged Water, and Chemicals; SON establishes and enforces industrial/manufactured product standards, weights, and MANCAP/SONCAP quality marks (cement, cables, tyres, appliances)",
      "SON regulates airport runways"
    ],
    correctAnswer: 2,
    explanation: "Quick JAMB trick: Edible/Medical/Cosmetic/Bottled water = NAFDAC; Industrial/Electrical/Building materials/Weights = SON!",
    speedTactic: "NAFDAC = Food/Drugs/Water/Cosmetics; SON = Industrial goods/Cables/Cement/Weights (SONCAP/MANCAP)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 244,
    text: "Which fundamental Consumer Rights (championed globally by Consumers International & UN Guidelines) empower shoppers against exploitation?",
    options: [
      "Right to take goods without paying",
      "Right to copy copyrighted software",
      "Right to force sellers into bankruptcy",
      "Right to safety, right to be informed (honest labels/prices), right to choose freely, right to be heard/complain, right to redress (refund/repair/replacement), and right to consumer education"
    ],
    correctAnswer: 3,
    explanation: "Alongside rights, consumers also have responsibilities: checking expiry/NAFDAC numbers, reading receipts/terms, using items safely, and reporting fakes!",
    speedTactic: "Key Consumer Rights: Safety + Info + Choice + Be Heard + Redress + Healthy Environment!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 245,
    text: "Under the Law of Contract, which FIVE essential elements MUST be present for an agreement to be legally enforceable in court?",
    options: [
      "Handshakes, cash only, witnesses, lawyers, stamps",
      "Offer & clear Acceptance, Consideration (something of value exchanged), Intention to create legal relations, Contractual Capacity (legal age & sound mind), and Genuine Consent / Lawful Object",
      "Advertising, packaging, receipt, invoice, delivery",
      "Insurance, warehousing, banking, transport, tax"
    ],
    correctAnswer: 1,
    explanation: "Social promises (like inviting a friend to dinner) lack 'intention to create legal relations'; illegal acts (like smuggling contracts) fail 'lawful object'.",
    speedTactic: "Valid Contract Elements: Offer + Acceptance + Consideration + Capacity + Legal Intent + Lawful Object!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 246,
    text: "Why is a supermarket shelf price tag or newspaper advertisement legally classified as an 'Invitation to Treat' rather than a binding 'Offer'?",
    options: [
      "Because shops are not allowed to sell goods",
      "Because price tags are secret",
      "Because displaying goods with price tags invites the customer to make an OFFER to buy at the checkout till—allowing the shopkeeper to accept or decline (e.g., if mispriced, out of stock, or alcohol to a minor)",
      "Because cashiers never accept money"
    ],
    correctAnswer: 2,
    explanation: "Established in Pharmaceutical Society v. Boots Cash Chemists: the shopper makes the offer by presenting goods at the cashier counter, and the cashier's ring-up constitutes Acceptance!",
    speedTactic: "Display/Price tag/Catalogue = INVITATION TO TREAT; Customer at till = OFFER; Till acceptance = CONTRACT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 247,
    text: "In Contract Law, what happens when a buyer replies to a ₦500,000 offer with 'I will buy it for ₦450,000'?",
    options: [
      "It locks the original ₦500,000 offer open permanently",
      "It constitutes illegal fraud",
      "It creates an instant binding contract at ₦450,000",
      "It operates as a COUNTER-OFFER, which legally destroys/rejects the original ₦500,000 offer—so the buyer cannot later demand the ₦500,000 price if the seller refuses ₦450,000"
    ],
    correctAnswer: 3,
    explanation: "Classic Hyde v. Wrench rule: a counter-offer kills the original offer unless the seller re-offers it; merely asking 'Will you accept credit?' is just a 'request for information' and keeps the offer alive!",
    speedTactic: "Counter-Offer = REJECTS & KILLS original offer! (Distinguish from a polite inquiry for info)",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 248,
    text: "What is 'Consideration' in commercial contract law?",
    options: [
      "The price, benefit, promise, or forbearance of value exchanged by each party supporting the contract (e.g., cash paid for goods delivered)—mere gratuitous promises without consideration generally require a formal Deed",
      "Polite sympathy toward a friend",
      "Reading fine print twice",
      "Thinking carefully before signing"
    ],
    correctAnswer: 0,
    explanation: "Consideration must be sufficient (have some legal value) though courts rarely judge if it is economically 'adequate' (fair market price), and past consideration is generally invalid.",
    speedTactic: "Consideration = Value-for-value exchange ('something in return') making a simple contract binding!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 249,
    text: "Which contracts made by a MINOR (under legal majority age) ARE legally binding and enforceable?",
    options: [
      "Luxury gambling debts",
      "Speculative stock trading loans",
      "Contracts for genuine NECESSARIES suitable to their station in life (food, basic clothing, medical care, textbooks) and beneficial apprenticeship/employment/education contracts",
      "Buying three sports cars on credit"
    ],
    correctAnswer: 2,
    explanation: "Protecting minors from exploitation does not block shopkeepers from recovering a reasonable price for genuine essentials supplied to them.",
    speedTactic: "Minor's Valid Contracts = Necessaries (food/shelter/schooling) + Beneficial employment/training!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 250,
    text: "Compare the remedies for Breach of Contract: 'Damages', 'Specific Performance', and 'Rescission'.",
    options: [
      "Damages send sellers to prison automatically",
      "Rescission doubles contract prices",
      "Specific performance forces workers into lifelong unpaid labour",
      "Damages = financial compensation restoring the injured party's expected position; Specific Performance = court order compelling actual performance where money is inadequate (e.g., rare land or artwork); Rescission = cancelling the contract and restoring both sides to pre-contract state"
    ],
    correctAnswer: 3,
    explanation: "Notice courts will NOT grant Specific Performance for personal employment contracts—only unique property/land transfers; Injunctions restrain wrongful acts (like breaching a non-compete).",
    speedTactic: "Damages = Cash compensation; Specific Performance = Force completion (land); Rescission = Cancel & restore!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 251,
    text: "Under the Sale of Goods Act, what 'Implied Conditions' automatically protect every buyer even if nothing was written down?",
    options: [
      "Seller has legal right/title to sell; goods match description/sample; and commercial goods are of MERCHANTABLE QUALITY and FIT FOR PURPOSE communicated to the seller",
      "Seller can sell stolen property freely",
      "Buyer must pay double if satisfied",
      "Zero warranty applies to commercial machinery"
    ],
    correctAnswer: 0,
    explanation: "If a new blender burns out making normal smoothies on day one, implied conditions of merchantable quality and fitness for purpose legally entitle the buyer to reject/refund!",
    speedTactic: "Sale of Goods Implied Conditions = Good Title + Match Description/Sample + Merchantable Quality + Fit for Purpose!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 252,
    text: "Distinguish between a 'Sale' and a 'Hire Purchase' agreement regarding WHEN legal ownership (title) passes to the customer.",
    options: [
      "In Hire Purchase, the buyer owns the car immediately after paying the 20% deposit",
      "In an outright/credit Sale, ownership passes to the buyer immediately upon contract/delivery even if paid in instalments (seller cannot repossess goods easily, only sue for unpaid debt); in Hire Purchase, goods are hired while paying instalments and ownership passes ONLY upon paying the FINAL instalment/option fee",
      "In Hire Purchase, the buyer can legally sell the unpaid car anytime",
      "Both forbid paying deposits"
    ],
    correctAnswer: 1,
    explanation: "Compare Credit Sale (buyer owns immediately -> cannot repossess!) vs Hire Purchase (hirer owns ONLY at final penny -> seller can repossess on default subject to statutory protection).",
    speedTactic: "Credit Sale = Ownership NOW (sue for unpaid money); Hire Purchase = Ownership at FINAL instalment (repossession right)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 253,
    text: "In Law of Agency, how does a 'Disclosed Principal' affect liability when an Agent signs an authorized contract with a third-party supplier?",
    options: [
      "Only the agent is personally liable",
      "Both agent and customer go to court",
      "The contract is void",
      "Once the agent acts within actual/apparent authority on behalf of a named principal, the contract binds the PRINCIPAL and third party directly—the agent normally drops out without personal liability"
    ],
    correctAnswer: 3,
    explanation: "However, if an agent exceeds authority ('breach of warranty of authority') or hides that they are acting for a principal ('undisclosed principal'), personal liability can attach to the agent!",
    speedTactic: "Authorized Agent + Disclosed Principal -> Contract binds PRINCIPAL & 3rd Party directly!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 254,
    text: "What are the THREE main forms of Intellectual Property protection that safeguard Nigerian creators, inventors, and brands?",
    options: [
      "Patents (new technical inventions/processes), Trademarks (distinctive brand names, logos, slogans), and Copyright (original literary, musical, film, software, and artistic works)",
      "Customs duties, excise taxes, and tariffs",
      "Waybills, manifests, and bills of lading",
      "Prospectus, memorandum, and articles"
    ],
    correctAnswer: 0,
    explanation: "Enforced by the Trademarks/Patents Registry and Nigerian Copyright Commission (NCC), IP incentivizes innovation, Nollywood films, Afrobeats music, and local software.",
    speedTactic: "IP Trio: Patent = Invention; Trademark = Brand/Logo; Copyright = Music/Books/Film/Software!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 255,
    text: "What does 'Frustration of a Contract' mean in commercial law?",
    options: [
      "A buyer feeling angry about high prices",
      "An unforeseen supervening event occurring AFTER contract formation through NO fault of either party (e.g., fire destroying a hired hall, sudden war embargo, illegalization by new law) making performance impossible—automatically discharging both parties",
      "One party deliberately refusing to deliver because costs rose",
      "Forgetting to read terms"
    ],
    correctAnswer: 1,
    explanation: "Merely becoming more expensive or inconvenient does NOT frustrate a contract; true impossibility (Taylor v. Caldwell burned hall) does.",
    speedTactic: "Frustration = Unforeseen post-contract impossibility with ZERO fault -> Contract discharged legally!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 256,
    text: "Why do governments enact 'Price Control / Anti-Hoarding Regulations' and 'Weights and Measures Laws'?",
    options: [
      "To encourage merchants to hide petrol during scarcity",
      "To ban retail markets",
      "To curb artificial hoarding, gouging of essential staples during crises, and fraudulent short-weighing (e.g., rigged scales or undersized fuel dispensers)—protecting household purchasing power",
      "To double import tariffs"
    ],
    correctAnswer: 2,
    explanation: "Notice economists warn rigid below-cost price ceilings can cause shortages/black markets unless paired with supply expansion and anti-hoarding checks.",
    speedTactic: "Weights & Measures + Anti-Gouging Laws = Honest quantities + Shield consumers in shortages!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 257,
    text: "What is 'Deregulation' of an economic sector (such as Nigeria's downstream petroleum or telecoms sector)?",
    options: [
      "Removing restrictive state price caps, entry monopolies, and licensing bottlenecks so private competitors enter freely and prices reflect market supply and demand under quality/competition oversight",
      "Government seizing every private shop",
      "Banning mobile phones",
      "Fixing uniform state wages everywhere"
    ],
    correctAnswer: 0,
    explanation: "Telecoms deregulation in 2001 ended NITEL's monopoly and sparked mobile competition; similarly, downstream fuel deregulation removes subsidy burdens while FCCPC/NMDPRA police quality and cartels.",
    speedTactic: "Deregulation = Lift state entry/price controls -> Boost private competition & supply!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 258,
    text: "Which consumer body exists OUTSIDE government as a voluntary grassroots movement formed by shoppers themselves?",
    options: [
      "NAFDAC",
      "Independent Consumer Associations (testing products, publishing comparative safety reports, educating shoppers, and organizing collective boycotts of exploitative brands)",
      "Nigeria Customs Service",
      "Corporate Affairs Commission"
    ],
    correctAnswer: 1,
    explanation: "Consumer protection rests on THREE pillars: Government Legislation/Agencies (FCCPC, NAFDAC, SON) + Independent Consumer Associations + Ethical Business Self-Regulation!",
    speedTactic: "3 Consumer Protection Pillars: Govt Agencies + Voluntary Consumer Associations + Ethical Business!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 259,
    text: "Under Nigeria's Data Protection Act (NDPA / NDPC), what legal obligation binds fintechs, e-commerce apps, and schools collecting user phone numbers, NIN, and bank details?",
    options: [
      "Selling customer databases freely to spam marketers",
      "Posting passwords publicly",
      "Obtaining lawful informed user consent, collecting only necessary data, securing data against breaches, and honouring user rights to access/delete personal records",
      "Storing unencrypted spreadsheets on public blogs"
    ],
    correctAnswer: 2,
    explanation: "2026 digital commerce strictly enforces data privacy via the Nigeria Data Protection Commission (NDPC).",
    speedTactic: "NDPA/NDPC Privacy Law = Consent + Data minimization + Security + User rights!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 260,
    text: "How does 'Void Contract' differ from 'Voidable Contract'?",
    options: [
      "Void contracts remain enforceable forever",
      "Both carry criminal jail automatically",
      "Voidable contracts cannot be cancelled by anyone",
      "A Void contract has NO legal validity from the very start (ab initio, e.g., contract to commit a crime), whereas a Voidable contract is valid and binding UNLESS the innocent party misled by fraud, duress, or misrepresentation chooses to cancel (rescind) it"
    ],
    correctAnswer: 3,
    explanation: "For example, if you buy a car tricked by false mileage fraud, the contract is VOIDABLE at your option—you can rescind it or affirm and claim damages.",
    speedTactic: "Void = Dead from start (illegal); Voidable = Valid until misled innocent party cancels!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 261,
    text: "What does 'Cooling-Off Period' legislation in modern consumer and digital credit contracts allow buyers to do?",
    options: [
      "Freeze food inside refrigerators",
      "Cancel a doorstep-sold, telemarketed, or online distance contract within a statutory window (e.g., 7–14 days) for a full refund without penalty if they change their mind",
      "Delay paying taxes indefinitely",
      "Return worn-out shoes after two years"
    ],
    correctAnswer: 1,
    explanation: "Cooling-off rights protect consumers pressured by high-speed door-to-door sales reps or deceptive online checkouts.",
    speedTactic: "Cooling-Off Period = Statutory penalty-free return/cancellation window for distance/doorstep sales!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 262,
    text: "What is 'Arbitration / Alternative Dispute Resolution (ADR)' in commercial contracts, and why do businesses prefer it over lengthy court litigation?",
    options: [
      "Settling disputes by street fights",
      "Refusing to pay valid debts",
      "Referring commercial disputes to an agreed neutral expert arbitrator (or mediator) outside regular courts—delivering faster, private/confidential, industry-informed, and less costly binding settlements",
      "Waiting ten years for appeal rulings"
    ],
    correctAnswer: 2,
    explanation: "Confidentiality keeps trade secrets and corporate reputation intact while speeding commercial resolution.",
    speedTactic: "ADR / Arbitration = Fast + Confidential + Expert neutral settlement outside slow courtrooms!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 263,
    text: "Which unfair marketing trick is prohibited when a seller inserts an 'Exclusion Clause' in microscopic print on the back of a dry-cleaning receipt AFTER payment?",
    options: [
      "Clear upfront disclosure",
      "Warranty extension",
      "Valid price discount",
      "A post-contract exclusion clause not brought reasonably to the customer's notice BEFORE/AT contract formation is legally unenforceable—and under FCCPA/consumer law, sellers cannot exclude liability for death/injury or defective goods dishonestly"
    ],
    correctAnswer: 3,
    explanation: "Classic Olley v. Marlborough Court rule: hidden notices seen AFTER paying (e.g., inside a hotel room) come too late to form part of the contract!",
    speedTactic: "Hidden/Post-payment Exclusion Clause = Unenforceable unless clearly noticed BEFORE contracting!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 264,
    text: "What does the Nigerian Securities and Exchange Commission (SEC) regulate to protect investors?",
    options: [
      "Public share/bond offers, stockbrokers, fund managers, investment schemes—punishing Ponzi fraud, insider trading, and false prospectus statements",
      "Street hawker baskets",
      "Interstate bus fares",
      "Bottled water expiry dates"
    ],
    correctAnswer: 0,
    explanation: "Remember: SEC = Capital Market & Investors; CBN/NDIC = Banks & Depositors; NAICOM = Insurance; PenCom = Pensions.",
    speedTactic: "Financial Watchdogs: SEC=Investments/NGX; CBN/NDIC=Banks; NAICOM=Insurance; PenCom=Pensions!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 265,
    text: "What is 'Insider Trading' in corporate governance and securities regulation?",
    options: [
      "Employees buying snacks inside the office canteen",
      "Trading shares inside NGX building",
      "Illegally buying or selling a company's shares using confidential, price-sensitive non-public information (e.g., secret merger or huge hidden loss) ahead of ordinary investors",
      "Paying staff annual bonuses"
    ],
    correctAnswer: 2,
    explanation: "Insider trading destroys public trust in capital markets and attracts stiff SEC fines and criminal prosecution.",
    speedTactic: "Insider Trading = Trading on secret non-public corporate info -> Illegal SEC offence!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 266,
    text: "How does 'Government Excise Duty' differ from 'Import Customs Duty'?",
    options: [
      "Excise duty taxes foreign imports only",
      "Both are identical corporate income taxes",
      "Excise duty is paid only by banks",
      "Import duty taxes goods entering from ABROAD, whereas Excise duty is an indirect tax levied on specific DOMESTICALLY manufactured goods (such as tobacco, alcohol, sugary drinks, and telecom/fuel excises)"
    ],
    correctAnswer: 3,
    explanation: "Excise duties raise revenue while discouraging demerit consumption (cigarettes, alcohol, excess sugar).",
    speedTactic: "Import Duty = Cross-border incoming goods; Excise Duty = Locally produced goods (alcohol/tobacco/drinks)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 267,
    text: "In Law of Contract, distinguish between a 'Condition' and a 'Warranty'.",
    options: [
      "A Condition is a vital root term going to the heart of the contract (breach entitles the innocent party to REPUDIATE/cancel AND claim damages), whereas a Warranty is a minor subsidiary term (breach gives Damages ONLY without cancelling the main contract)",
      "Breaching a warranty lets you cancel the entire contract",
      "Both mean identical minor promises",
      "Conditions apply only to real estate"
    ],
    correctAnswer: 0,
    explanation: "Classic opera singer cases (Poussard vs Bettini): missing opening week = Condition (cancelled); missing early rehearsals = Warranty (damages only).",
    speedTactic: "Condition = Core term (Cancel + Damages); Warranty = Minor term (Damages ONLY)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 268,
    text: "Why does government enforce 'Environmental & Factory Safety Laws' (NESREA / Factory Inspectorate) on private manufacturers?",
    options: [
      "To eliminate manufacturing jobs",
      "To prevent firms from shifting toxic effluent, air smog, noise, and unsafe worker-injury costs onto innocent neighbours and employees ('negative externalities')",
      "To force factories to dump waste in rivers",
      "To double product prices artificially"
    ],
    correctAnswer: 1,
    explanation: "Regulation internalizes environmental/health externalities so profits do not come at the expense of community rivers and worker lungs.",
    speedTactic: "Safety/Environmental Regulation = Stops firms offloading toxic/injury costs onto society!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 269,
    text: "What is 'Product Recall' in consumer safety enforcement?",
    options: [
      "Remembering a childhood toy",
      "Launching a new TV advert",
      "Raising product prices after holidays",
      "A manufacturer or regulator (like NAFDAC/FCCPC) publicly withdrawing and retrieving defective, contaminated, or hazardous batches already sold—offering free repair, replacement, or refund to prevent injury"
    ],
    correctAnswer: 3,
    explanation: "Responsible brands issue swift voluntary recalls rather than risking lawsuits and catastrophic brand collapse.",
    speedTactic: "Product Recall = Urgent withdrawal & refund/fix of unsafe sold batches (NAFDAC/FCCPC)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 270,
    text: "Which illegal commercial practice is 'Predatory Pricing' under competition law?",
    options: [
      "A dominant giant deliberately pricing below cost temporarily to drive smaller rivals out of business, then raising prices sharply as a monopoly once rivals collapse",
      "Giving 5% seasonal clearance discounts",
      "Charging lower prices because efficiency improved",
      "Offering student discounts"
    ],
    correctAnswer: 0,
    explanation: "Competition laws (FCCPA) protect fair rivalry by banning predatory below-cost dumping and price-fixing cartels.",
    speedTactic: "Predatory Pricing = Temporary below-cost pricing to kill rivals -> Raise monopoly prices later!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 271,
    text: "In Employment Law, what distinguishes an 'Employee (Contract of Service)' from an 'Independent Contractor (Contract for Services)'?",
    options: [
      "Employees work without any employer direction",
      "An employee works under employer control/schedules with PAYE tax deduction, pension, paid leave, and vicarious liability protection, whereas an independent contractor invoices per project using own tools and bears own business risk/tax",
      "Independent contractors receive guaranteed employer pensions",
      "Both have identical legal status"
    ],
    correctAnswer: 1,
    explanation: "Employers are vicariously liable for negligent acts committed by employees during work duties, unlike truly independent contractors.",
    speedTactic: "Contract OF Service = Employee (control + PAYE/pension); Contract FOR Services = Independent Contractor!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 272,
    text: "Why is 'Money Laundering Compliance (KYC – Know Your Customer)' enforced strictly on Nigerian banks, fintechs, and real-estate firms by EFCC/NFIU/CBN?",
    options: [
      "To delay honest student fee payments",
      "To ban bank accounts completely",
      "To prevent criminals and corrupt officials from disguising illegal proceeds (fraud, bribes, trafficking) as legitimate clean business funds via BVN/NIN verification and suspicious-transaction reporting",
      "To double bank charges"
    ],
    correctAnswer: 2,
    explanation: "Tiered KYC (BVN/NIN/address verification) protects the entire financial system from sanctions and cyber-fraud.",
    speedTactic: "KYC / AML = BVN/NIN checks stopping criminals from washing dirty money through banks!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 273,
    text: "What does 'No Refund, No Exchange' posted on a shop counter mean legally when a customer is sold a genuinely FAULTY/DEFECTIVE electronic item?",
    options: [
      "Under Nigeria's Federal Competition and Consumer Protection Act (FCCPA), blanket 'No Refund' signs are VOID/illegal regarding defective, unsafe, or misdescribed goods—consumers retain statutory rights to repair, replacement, or refund",
      "The shop can refuse refunds for broken factory defects",
      "Consumers must pay a fine for complaining",
      "Only wholesale buyers get refunds"
    ],
    correctAnswer: 0,
    explanation: "While shops need not refund mere 'change of mind' on non-defective physical in-store items unless promised, they CANNOT sign away statutory liability for defective goods!",
    speedTactic: "FCCPA Rule = Blanket 'No Refund' signs CANNOT defeat consumer rights on defective/unsafe goods!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 274,
    text: "How does 'Statutory Licensing & Business Permits' (e.g., NAFDAC number, FIRS TIN, municipal shop permits) benefit consumers and legitimate businesses?",
    options: [
      "It shuts down all legitimate shops",
      "It weeds out dangerous unqualified quacks (fake pharmacists/uninspected food), ensures safety standards, and broadens fair tax contribution so law-abiding firms do not face unfair illegal rivals",
      "It guarantees every firm earns 100% profit",
      "It eliminates need for advertising"
    ],
    correctAnswer: 1,
    explanation: "Balanced regulation protects public health and fair competition—provided permit fees stay transparent and free of extortion.",
    speedTactic: "Licensing = Vets safety/competence + Weeds out dangerous quacks + Fair competition!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 275,
    text: "In Law of Contract, when does an Acceptance sent via traditional POSTAL MAIL become legally effective under the 'Postal Rule' (Adams v. Lindsell)?",
    options: [
      "Only when the offeror reads it next month",
      "When the letter is written on a desk",
      "At the exact moment the properly stamped and addressed acceptance letter is POSTED (dropped into the mail), even if delayed or lost later—whereas revocation of an offer takes effect only when actually RECEIVED",
      "Never—postal contracts are illegal"
    ],
    correctAnswer: 2,
    explanation: "Note: For instant digital communication (email, phone, WhatsApp), acceptance generally takes effect when RECEIVED, not merely typed!",
    speedTactic: "Postal Rule = Acceptance effective when POSTED; Revocation effective only when RECEIVED! (Instant email = Receipt)",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 276,
    text: "What is 'Privity of Contract', and what common commercial exception allows a beneficiary or consumer to claim directly?",
    options: [
      "Anyone in the street can sue on someone else's private contract",
      "Contracts expire in 24 hours",
      "Retailers are immune from lawsuits",
      "Only the actual parties to a contract can sue or be sued on it—though modern consumer protection/product-liability laws (e.g., FCCPA, tort of negligence Donoghue v. Stevenson) let injured end-consumers sue manufacturers directly even when bought through a retailer"
    ],
    correctAnswer: 3,
    explanation: "Remember the classic snail-in-ginger-beer case (Donoghue v. Stevenson): even though a friend bought the drink, the manufacturer owed a direct duty of care to the consumer!",
    speedTactic: "Privity = Only contract parties sue; Exception = Manufacturer negligence/product-liability duty to end-consumer!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 277,
    text: "Which regulatory action prevents a telecom giant from charging arbitrary exploitative call/data tariffs or locking customers into abusive contracts?",
    options: [
      "Abolishing all consumer agencies",
      "Price-cap / tariff oversight, number portability (switching networks while keeping your phone number), and consumer complaint portals enforced by NCC & FCCPC",
      "Forcing everyone to own only one SIM card",
      "Banning mobile data"
    ],
    correctAnswer: 1,
    explanation: "Mobile Number Portability empowers competition by letting dissatisfied subscribers switch operators effortlessly without losing contacts.",
    speedTactic: "Tariff review + Number Portability (NCC/FCCPC) = Empowers consumer choice & curbs monopoly abuse!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 278,
    text: "What is 'Pass-Off (Passing Off)' in commercial tort law?",
    options: [
      "Falling asleep at a trade fair",
      "Giving free samples at malls",
      "Deceptively imitating an established brand's packaging, colour scheme, or unregistered trade name so consumers mistake the fake product for the genuine famous original",
      "Passing a customs checkpoint legally"
    ],
    correctAnswer: 2,
    explanation: "Even before formal trademark registration, Passing Off lawsuits stop copycats from hijacking another trader's hard-earned goodwill.",
    speedTactic: "Passing Off = Copycat packaging/name tricking buyers into confusing fake with genuine brand!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 279,
    text: "How does 'Self-Regulation' (such as NBA for lawyers, ICAN for accountants, or Bankers' Committee ethics) support statutory consumer protection?",
    options: [
      "By shielding corrupt members from all discipline",
      "By replacing criminal courts",
      "By raising prices uniformly for members",
      "Professional bodies enforce strict ethical codes, continuing education, and disciplinary sanctions (disbarment/licence revocation) on erring members—upholding public trust without overburdening courts"
    ],
    correctAnswer: 3,
    explanation: "Self-regulation complements government agencies when backed by transparent disciplinary teeth.",
    speedTactic: "Self-Regulation = Industry/Professional ethical codes + Licensure discipline upholding trust!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 280,
    text: "What key legal test determines whether a seller has committed 'Fraudulent Misrepresentation' rather than innocent sales puffery ('Best shoes in the universe!')?",
    options: [
      "Knowingly (or recklessly) making a FALSE statement of specific material FACT (e.g., claiming a repainted accident car is 'brand-new accident-free') that induces the buyer to sign a contract and suffer loss",
      "Any enthusiastic compliment is fraud",
      "Refusing to bargain on price",
      "Advertising on radio"
    ],
    correctAnswer: 0,
    explanation: "Vague bragging ('best coffee on earth') is harmless 'puffery'; lying about specific verifiable facts (mileage, expiry, NAFDAC registration) is actionable misrepresentation!",
    speedTactic: "Sales Puff = Harmless boast ('Best!'); Misrepresentation = False statement of specific FACT inducing purchase!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
