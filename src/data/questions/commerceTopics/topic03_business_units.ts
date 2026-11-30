import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Business Units - Sole Trader, Partnership, Company, Cooperative';
const TAG = LIKELY_REPEATED_TAG;

export const commerceTopic03: Question[] = [
  {
    id: 81,
    text: "Why does a 'Sole Proprietorship' (one-person business) remain the most common form of business organization in Nigeria?",
    options: [
      "Minimal startup capital, simple/cheap registration (or none informally), rapid independent decision-making, direct personal motivation (owner keeps all profits), and privacy of accounts",
      "It can raise unlimited billions via public share IPOs",
      "Owners enjoy limited liability shielding personal homes",
      "It enjoys guaranteed perpetual succession"
    ],
    correctAnswer: 0,
    explanation: "Ease of formation and full control explain why tailors, pharmacies, salons, and tech freelancers dominate SME counts—despite unlimited liability and limited capital.",
    speedTactic: "Sole Trader Pros = Easy/cheap start + Fast decisions + Keep ALL profit; Cons = Unlimited liability + Limited capital/continuity!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 82,
    text: "What does 'Unlimited Liability' mean for a sole trader or an ordinary general partner?",
    options: [
      "The business can never go bankrupt",
      "If business assets cannot settle business debts, creditors can legally seize the owner's personal private property (house, personal savings, car) to recover unpaid debts",
      "The firm can print unlimited shares",
      "Staff face zero rules"
    ],
    correctAnswer: 1,
    explanation: "Because there is NO separate legal personality between a sole trader/general partnership and its owners, personal wealth stands exposed to business insolvency.",
    speedTactic: "Unlimited Liability = Personal assets (house/car/savings) can be seized for business debts!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 83,
    text: "Under Nigeria's Companies and Allied Matters Act (CAMA 2020), what is the general statutory maximum number of members for a standard trading Partnership (excluding regulated professional firms like lawyers/accountants)?",
    options: [
      "2 members",
      "50 members",
      "20 members (minimum 2)",
      "Unlimited members"
    ],
    correctAnswer: 2,
    explanation: "Ordinary partnerships run from 2 to 20 partners; private limited companies (Ltd) allow 1–50 shareholders under CAMA 2020 (single-member private companies now permitted!), and PLCs have minimum 2 with no maximum.",
    speedTactic: "General Partnership = 2 to 20; Private Co (Ltd) = 1 to 50 (CAMA 2020); Public Co (PLC) = 2 to Unlimited!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 84,
    text: "In a Partnership without a written Partnership Deed, how does partnership law treat profit/loss sharing, interest on capital, and partner salaries?",
    options: [
      "Profits shared strictly by capital ratio",
      "Only sleeping partners receive salaries",
      "Senior partner takes 75%",
      "Profits and losses are shared EQUALLY, NO interest is paid on capital, NO salary is paid to active partners, and loans above agreed capital earn 5% interest per annum"
    ],
    correctAnswer: 3,
    explanation: "Drawing up a written Partnership Deed prevents bitter disputes when one partner contributes 80% of capital or works full-time while another works part-time!",
    speedTactic: "No Deed Default = Equal profits/losses + 0% capital interest + No salary + 5% on partner loan!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 85,
    text: "Distinguish between a 'Dormant (Sleeping) Partner' and a 'Nominal (Quasi) Partner'.",
    options: [
      "A sleeping partner runs daily factory shifts",
      "A dormant/sleeping partner contributes capital and shares profits/losses WITHOUT participating in active daily management, whereas a nominal partner contributes NO capital/management but lends their prestigious name/reputation to boost credibility (and still risks liability to outsiders!)",
      "Nominal partners receive no liability ever",
      "Both work full-time as salaried managers"
    ],
    correctAnswer: 1,
    explanation: "Remember: even a sleeping partner has unlimited liability in a general partnership (unless registered as a Limited Partner under Limited Partnership law, where they forfeit management voice).",
    speedTactic: "Dormant/Sleeping = Capital + Profit, NO active management; Nominal = Lends NAME only (liable to outsiders)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 86,
    text: "What landmark legal concept established in Salomon v. Salomon & Co. Ltd (1897) applies to every incorporated Limited Liability Company?",
    options: [
      "Owners must pay company debts personally",
      "Directors cannot receive salaries",
      "Separate Legal Personality (Corporate Veil): once incorporated, the company becomes an artificial person in law distinct from its shareholders—able to own property, sue/be sued, and survive shareholders' deaths",
      "Companies dissolve whenever one shareholder dies"
    ],
    correctAnswer: 2,
    explanation: "Corporate legal personality creates two huge advantages over partnerships: Limited Liability (risk capped at unpaid share capital) and Perpetual Succession.",
    speedTactic: "Incorporation (CAC Certificate) = Separate Legal Person -> Limited Liability + Perpetual Succession!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 87,
    text: "Contrast the 'Memorandum of Association' and the 'Articles of Association' filed at the Corporate Affairs Commission (CAC) when incorporating a company.",
    options: [
      "Articles regulate external public relations; Memorandum lists staff lunch menus",
      "Both documents remain secret from CAC",
      "Only partnerships file Memoranda",
      "The Memorandum of Association is the company's external constitution defining its name, registered office, objects clause, share capital, and liability limit to the outside world; the Articles of Association govern internal management rules (board meetings, voting, share transfers, dividends)"
    ],
    correctAnswer: 3,
    explanation: "Under CAMA 2020, promoter declarations, Memorandum & Articles, and share structure are filed digitally with CAC to obtain the Certificate of Incorporation.",
    speedTactic: "Memorandum = EXTERNAL charter (Name, Office, Capital, Objects); Articles = INTERNAL rulebook (Meetings/Voting)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 88,
    text: "What THREE crucial legal differences separate a Private Limited Company ('Ltd') from a Public Limited Company ('PLC')?",
    options: [
      "A Private company (Ltd, max 50 members) restricts share transfers and is PROHIBITED from inviting the general public to buy shares/debentures, whereas a PLC (min 2, no max) can issue a Prospectus, invite public subscription, and list shares on the Stock Exchange (NGX)",
      "Ltd has unlimited liability; PLC has no directors",
      "PLCs cannot hold AGMs",
      "Private companies cannot sue in court"
    ],
    correctAnswer: 0,
    explanation: "Also, a PLC must obtain a Certificate of Trading/Commencement requirement checks & publish audited annual accounts publicly, whereas Ltd keeps accounts private among shareholders.",
    speedTactic: "Ltd (Private): Max 50, NO public shares, Restricted transfer; PLC (Public): Unlimited members, Public shares/NGX!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 89,
    text: "What does 'Ultra Vires' mean in company law, and what happens to a contract outside a restricted company's stated Objects Clause?",
    options: [
      "Ultra vires means extraordinarily profitable",
      "Transferring shares on the stock market",
      "'Beyond the powers': an act exceeding the powers/objects authorized in the company's constitution—historically void, though modern CAMA reforms protect innocent third parties dealing in good faith",
      "Dissolving a sole proprietorship"
    ],
    correctAnswer: 2,
    explanation: "Directors acting ultra vires face personal accountability to shareholders for unauthorized misuse of company funds.",
    speedTactic: "Ultra Vires = Acting BEYOND the company's legal powers/objects!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 90,
    text: "Which document serves as an official invitation offering shares or debentures of a Public Limited Company (PLC) to the general public?",
    options: [
      "Waybill",
      "Bill of Lading",
      "Promissory note",
      "Prospectus"
    ],
    correctAnswer: 3,
    explanation: "Regulated strictly by the Securities and Exchange Commission (SEC), a Prospectus discloses company finances, risks, directors, and capital usage truthfully so investors make informed decisions.",
    speedTactic: "Public share offer invitation document = PROSPECTUS (regulated by SEC)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 91,
    text: "How does a 'Company Limited by Guarantee' (e.g., NGOs, chambers of commerce, alumni foundations) differ from a 'Company Limited by Shares'?",
    options: [
      "It issues NO shares and distributes NO profits to members; instead, members pledge a fixed nominal guarantee amount payable only if the non-profit organization winds up with debts",
      "It pays highest cash dividends to founders",
      "It is owned strictly by commercial banks",
      "It has unlimited liability"
    ],
    correctAnswer: 0,
    explanation: "Under CAMA, charitable, educational, and professional associations incorporate as Companies Limited by Guarantee (requiring Attorney-General consent).",
    speedTactic: "Limited by Guarantee = Non-profit, NO shares/dividends -> Members guarantee fixed sum at liquidation!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 92,
    text: "Which foundational principle governs voting rights inside a COOPERATIVE SOCIETY compared with a Public Limited Company?",
    options: [
      "Cooperatives grant 100 votes to the richest member",
      "Cooperative democracy follows 'One Member, One Vote' regardless of shareholdings, whereas in a PLC voting follows 'One Share, One Vote' (proportionate to equity held)",
      "Neither holds annual meetings",
      "Only managers vote in cooperatives"
    ],
    correctAnswer: 1,
    explanation: "Rochdale Cooperative Principles: Open voluntary membership, Democratic control ('one member, one vote'), Limited return on capital, Patronage surplus distribution, and Member education.",
    speedTactic: "Cooperative = 'One MEMBER, One Vote'; PLC = 'One SHARE, One Vote'!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 93,
    text: "Compare 'Credit & Thrift Cooperatives' with 'Producer Marketing Cooperatives' among Nigerian workers and farmers.",
    options: [
      "Both ban member loans",
      "Credit co-ops sell shares on the London Stock Exchange",
      "Producer co-ops are owned by banks",
      "Thrift & Credit Co-ops pool monthly member savings to issue low-interest loans and bulk-buy household goods, whereas Producer Co-ops (e.g., cocoa/rice farmers) pool harvests for grading, storage, shared tractors, and stronger wholesale price bargaining"
    ],
    correctAnswer: 3,
    explanation: "Salary-earner thrift cooperatives shield civil servants and traders from exploitative loan sharks while building collective asset ownership.",
    speedTactic: "Thrift & Credit = Savings + Cheap loans; Producer Co-op = Shared tractors, bulk inputs & fair crop prices!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 94,
    text: "What distinguishes a 'Public Corporation (Statutory Body)' (e.g., NPA, NNPC/FAAN/FRCN historically) from a 'Public Limited Company (PLC)'?",
    options: [
      "A Public Corporation is created by a specific Act of Parliament/National Assembly and state-funded to provide essential strategic/public services, whereas a PLC is formed under general company law (CAMA) by private investors for profit",
      "A Public Corporation is owned by thousands of private citizens",
      "PLCs cannot employ managers",
      "Public Corporations list ordinary shares on NGX automatically"
    ],
    correctAnswer: 0,
    explanation: "Confusing 'Public Corporation' (government statutory enterprise) with 'Public Limited Company' (private investor PLC open to public shares) is a classic JAMB trap—watch the wording carefully!",
    speedTactic: "Public Corporation = Government-owned by Special Act; Public Company (PLC) = Investor-owned under CAMA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 95,
    text: "Why are strategic public utilities like national power grids, railways, and urban waterworks often run or heavily regulated by government?",
    options: [
      "They require tiny capital and yield instant profits",
      "Natural monopoly characteristics (avoiding wasteful duplicate pipes/tracks), colossal capital outlay beyond private startups, national security sensitivity, and ensuring affordable rural access",
      "Private companies refuse to charge fees",
      "Constitutions forbid private factories"
    ],
    correctAnswer: 1,
    explanation: "At the same time, bureaucracy, political interference, and soft budget losses led Nigeria to privatize/concession power generation/distribution, telecoms, and port terminals.",
    speedTactic: "Why State Utilities = Natural monopoly + Huge capital + National security + Social equity!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 96,
    text: "In corporate capital structure, how do 'Ordinary Shares (Equities)' differ from 'Preference Shares' and 'Debentures'?",
    options: [
      "Debenture holders own voting control",
      "Ordinary shares always earn guaranteed fixed interest",
      "Ordinary shareholders are residual risk-bearing owners with voting rights and variable dividends; Preference shareholders get fixed dividend priority ahead of ordinary shares (usually non-voting); Debenture holders are CREDITORS earning fixed interest regardless of profit",
      "Preference shares are repaid before bank creditors at winding up"
    ],
    correctAnswer: 2,
    explanation: "Liquidation payout priority: Secured Creditors/Debentures -> Unsecured Creditors -> Preference Shareholders -> Ordinary Shareholders (last!).",
    speedTactic: "Ordinary = Owner/Votes/Variable dividend; Preference = Fixed dividend priority; Debenture = Loan/Interest!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 97,
    text: "What is the key difference between 'Vertical Integration (Merger)' and 'Horizontal Integration' of businesses?",
    options: [
      "Horizontal integration merges rival firms at the SAME stage of production (e.g., two banks or two cement makers merging), whereas Vertical integration combines firms at DIFFERENT sequential stages (e.g., backward to raw cocoa farm or forward to retail shops)",
      "Horizontal merges unrelated firms like a bakery and an airline",
      "Vertical integration reduces market share deliberately",
      "Both are illegal under CAMA"
    ],
    correctAnswer: 0,
    explanation: "Conglomerate mergers combine totally unrelated industries (e.g., cement + food + telecoms) to diversify risk.",
    speedTactic: "Horizontal = Same stage (Bank+Bank); Vertical = Different supply stages (Farm->Mill->Shop); Conglomerate = Unrelated!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 98,
    text: "Compare a 'Cartel' (e.g., OPEC) with a 'Holding Company (Parent + Subsidiaries)'.",
    options: [
      "In a cartel, members permanently lose legal independence",
      "A Cartel is an association of independent rival producers agreeing on output quotas and prices while staying separate firms, whereas a Holding Company owns controlling shares (>50%) in subsidiary companies",
      "Holding companies forbid dividends",
      "Cartels are strictly non-profit charities"
    ],
    correctAnswer: 1,
    explanation: "Domestic price-fixing cartels are generally illegal under competition/antitrust laws (FCCPC in Nigeria) because they exploit consumers.",
    speedTactic: "Cartel = Independent firms colluding on price/output; Holding Co = Owns >50% controlling shares in subsidiaries!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 99,
    text: "What is 'Winding Up (Liquidation)' of a limited liability company, and how does 'Voluntary' differ from 'Compulsory' liquidation?",
    options: [
      "Expanding into a new branch",
      "Merging two profitable partnerships",
      "The legal process of selling off company assets, settling creditors in priority order, and dissolving corporate existence—Voluntary is initiated by shareholders/creditors via resolution, whereas Compulsory is ordered by a court (often for inability to pay debts)",
      "Issuing bonus shares to staff"
    ],
    correctAnswer: 2,
    explanation: "A liquidator realizes assets, distributes proceeds according to statutory priority, and strikes the company off the CAC register.",
    speedTactic: "Liquidation = Asset sale + Debt payoff + Dissolution (Voluntary by resolution vs Compulsory by Court)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 100,
    text: "Which innovation introduced by Nigeria's CAMA 2020 directly benefited solo entrepreneurs and micro-startups?",
    options: [
      "Requiring minimum five founders for every private company",
      "Raising registration fees tenfold",
      "Abolishing limited liability completely",
      "Permitting a SINGLE individual to incorporate a Private Limited Company (Ltd) alone and granting small companies audit/AGM exemptions to cut compliance costs"
    ],
    correctAnswer: 3,
    explanation: "Before CAMA 2020, even a solo founder needed a dummy second shareholder to register an Ltd; CAMA 2020 modernized Nigerian corporate law (also introducing Limited Liability Partnerships, LLP!).",
    speedTactic: "CAMA 2020 = Allows 1-person Private Ltd + LLP + Audit/AGM relief for small companies!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 101,
    text: "Which event automatically dissolves an ordinary traditional Partnership unless the Partnership Deed specifies continuation?",
    options: [
      "Hiring a new clerk",
      "Death, bankruptcy, insanity, or retirement of a general partner—showing partnerships lack automatic perpetual succession",
      "Earning higher annual profit",
      "Opening a second warehouse"
    ],
    correctAnswer: 1,
    explanation: "Because ordinary partnerships depend personally on partners' identity, changes in membership end the old firm legally unless provided otherwise.",
    speedTactic: "Partnership lacks perpetual succession -> Death/Bankruptcy/Retirement of partner dissolves firm!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 102,
    text: "What is a 'Trade Association' (e.g., MAN – Manufacturers Association of Nigeria, or NURTW) vs a 'Chamber of Commerce' (e.g., LCCI – Lagos Chamber of Commerce and Industry)?",
    options: [
      "Both sell goods directly to consumers",
      "Trade associations are government courts",
      "A Trade Association unites businesses within ONE specific industry/trade to protect members' common interests, whereas a Chamber of Commerce unites diverse businesses across ALL sectors within a city/region to promote general commercial climate and trade fairs",
      "Chambers of Commerce only admit foreign firms"
    ],
    correctAnswer: 2,
    explanation: "Notice LCCI organizes the Lagos International Trade Fair across multiple industries, while MAN advocates specifically on manufacturing tariffs, power, and FX.",
    speedTactic: "Trade Assoc = ONE industry (MAN); Chamber of Commerce = ALL businesses in city/region (LCCI)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 103,
    text: "What distinguishes 'Issued Share Capital' from 'Authorized (Nominal) Capital' and 'Paid-Up Capital'?",
    options: [
      "Paid-up capital exceeds authorized capital",
      "Paid-up capital equals unsold inventory",
      "Issued capital means bank loans",
      "Authorized/Nominal capital was the stated ceiling capital (or minimum issued share capital under CAMA 2020); Issued capital is the portion actually allotted to shareholders; Paid-up capital is the actual cash received from shareholders on issued shares"
    ],
    correctAnswer: 3,
    explanation: "If ₦10m shares are issued and shareholders have paid 80% so far, Issued = ₦10m, Paid-up = ₦8m, Uncalled = ₦2m.",
    speedTactic: "Allotted = Issued; Cash actually received = Paid-Up; Still unpaid = Uncalled!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 104,
    text: "In a Limited Partnership (LP) vs a Limited Liability Partnership (LLP under CAMA 2020), which statement is true?",
    options: [
      "An LP must have at least one GENERAL partner with unlimited liability alongside limited partners (who cannot manage), whereas an LLP gives ALL partners limited liability and separate corporate personality while retaining flexible partnership management",
      "In an LP, ALL partners have limited liability",
      "LLPs cannot hire staff",
      "Limited partners run daily operations without losing liability protection"
    ],
    correctAnswer: 0,
    explanation: "Audit, legal, and consulting firms increasingly use LLP structures for combined limited liability and partnership flexibility.",
    speedTactic: "LP = >=1 Unlimited General partner + Limited silent partners; LLP = Separate legal entity + Limited liability for ALL!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 105,
    text: "What does a 'Promoter' do during the formation of a Limited Liability Company?",
    options: [
      "Only sweeps the finished factory",
      "Audits the company after ten years",
      "Conceives the business idea, conducts feasibility studies, arranges initial capital/contracts, prepares incorporation documents, and registers the company with CAC",
      "Buys products at retail prices"
    ],
    correctAnswer: 2,
    explanation: "Promoters owe fiduciary duties of utmost good faith—they must disclose any personal profit made on pre-incorporation contracts/property sales to the company.",
    speedTactic: "Promoter = Midwife who conceives, plans & registers the company with CAC!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 106,
    text: "Why do 'Multinational Corporations (MNCs)' (e.g., Nestlé, MTN, Shell, Unilever) set up subsidiaries across developing economies like Nigeria?",
    options: [
      "To avoid all sales worldwide",
      "Because they cannot operate in home countries",
      "To surrender patents for free",
      "To access large consumer markets behind tariff walls, tap local raw materials/labour, spread R&D costs globally, and enjoy economies of scale"
    ],
    correctAnswer: 3,
    explanation: "Host benefits include FDI capital, jobs, tax revenue, and technology transfer; host concerns include profit repatriation, local SME crowding-out, and environmental standards.",
    speedTactic: "MNCs = Global market/resource access + Scale economies vs Profit repatriation & local SME competition!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 107,
    text: "Which type of preference share entitles holders to recover missed dividend arrears from lean loss-making years out of future profits BEFORE ordinary shareholders receive anything?",
    options: [
      "Cumulative preference shares",
      "Non-cumulative preference shares",
      "Redeemable ordinary shares",
      "Bearer debentures"
    ],
    correctAnswer: 0,
    explanation: "If dividends are skipped in Year 1 due to low profit, arrears accumulate and must be paid in Year 2/3 ahead of ordinary dividends.",
    speedTactic: "Skipped dividends carry forward until paid = CUMULATIVE preference shares!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 108,
    text: "What is a 'Proxy' at a company's Annual General Meeting (AGM)?",
    options: [
      "A company's delivery truck",
      "A person formally authorized in writing by an absent shareholder to attend and vote on that shareholder's behalf at a general meeting",
      "The external auditor's receipt",
      "A bank overdraft facility"
    ],
    correctAnswer: 1,
    explanation: "Because thousands of PLC shareholders live across the globe, proxy voting preserves shareholder democracy at AGMs.",
    speedTactic: "Proxy = Written representative voting at AGM on an absent shareholder's behalf!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 109,
    text: "Why do Cooperative Societies sometimes struggle to expand as aggressively as Public Limited Companies (PLCs)?",
    options: [
      "Because they pay double corporate taxes",
      "Because government bans cooperative shops",
      "Because members refuse patronage dividends",
      "Limited capital from low-income members, one-member-one-vote deterring big equity investors, conservative management by part-time committees, and difficulty hiring top paid executives"
    ],
    correctAnswer: 3,
    explanation: "Equal voting and capped share interest empower fairness over aggressive speculative venture capital.",
    speedTactic: "Cooperative Limits = Small member capital + Slow committee management + No big equity attraction!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 110,
    text: "What is a 'Quorum' at a company board meeting or AGM?",
    options: [
      "The minimum number of eligible members/directors required by the Articles of Association to be present so decisions and votes taken are legally valid",
      "The annual profit figure",
      "The dividend payout percentage",
      "The total authorized share capital"
    ],
    correctAnswer: 0,
    explanation: "Resolutions passed without a valid quorum present can be challenged legally as null and void.",
    speedTactic: "Quorum = Minimum attendance needed for a meeting's decisions to be legally valid!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 111,
    text: "Which document is issued to a Private Limited Company (or Business Name) by CAC proving it has been legally registered?",
    options: [
      "Bill of Lading",
      "Certificate of Incorporation (for Ltd/PLC) or Certificate of Registration (for Business Name)",
      "Certificate of Origin",
      "Consular Invoice"
    ],
    correctAnswer: 1,
    explanation: "Receipt of the Certificate of Incorporation marks the exact 'birth date' when the company gains corporate legal personality.",
    speedTactic: "Certificate of Incorporation (CAC) = Official legal birth of an incorporated company!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 112,
    text: "What is the main advantage of a 'Partnership' over a 'Sole Proprietorship'?",
    options: [
      "Guaranteed limited liability for all general partners",
      "Ability to sell shares on NGX",
      "Larger pooled capital, combined diverse managerial/technical skills (e.g., accounting + marketing), shared risk/losses, and easier continuity during illness/holidays",
      "Zero disagreements ever arise"
    ],
    correctAnswer: 2,
    explanation: "Remember the trade-off: partnerships raise more capital and specialization than a solo trader, though decisions slow down and each partner binds the firm ('mutual agency').",
    speedTactic: "Partnership > Sole Trader = Pooled capital + Complementary skills + Shared workload/risk!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 113,
    text: "What does 'Mutual Agency' in partnership law mean?",
    options: [
      "Every general partner acts as an agent of the firm and fellow partners—so business contracts signed by one partner within usual business scope legally bind ALL partners",
      "Partners cannot talk to banks",
      "Only the oldest partner can sign cheques",
      "Customers must vote before buying"
    ],
    correctAnswer: 0,
    explanation: "Mutual agency makes trust and integrity critical when choosing business partners, because one reckless partner's business debt binds everyone!",
    speedTactic: "Mutual Agency = One general partner's business contract binds ALL partners!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 114,
    text: "Compare 'Rights Issue' vs 'Bonus (Scrip) Issue' when an existing PLC issues new shares to its shareholders.",
    options: [
      "Both require shareholders to pay double cash",
      "A Rights Issue offers existing shareholders the right to BUY extra shares in proportion to holdings at a discount for fresh cash, whereas a Bonus Issue distributes FREE extra shares capitalizing accumulated reserves without bringing new cash",
      "Bonus issues go strictly to bank creditors",
      "Rights issues cannot be traded"
    ],
    correctAnswer: 1,
    explanation: "Rights issues raise new expansion cash while letting owners preserve proportional ownership; bonus issues convert retained profits into permanent share capital.",
    speedTactic: "Rights Issue = Discounted shares for CASH; Bonus Issue = FREE shares from Reserves!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 115,
    text: "Which reason BEST explains why a profitable growing Private Limited Company converts into a Public Limited Company (PLC)?",
    options: [
      "To hide its financial statements from the public",
      "To reduce shareholders below two",
      "To raise massive long-term equity capital from the public/pension funds via IPO on the Stock Exchange without burdensome bank loan interest, and gain public prestige",
      "To eliminate the Board of Directors"
    ],
    correctAnswer: 2,
    explanation: "Going public (IPO) unlocks huge capital for national factories/expansion, though it exposes the firm to public disclosure and takeover risks.",
    speedTactic: "Ltd -> PLC Conversion = Unlock huge public equity capital via IPO/NGX!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 116,
    text: "What is a 'Consortium' in international infrastructure/engineering commerce?",
    options: [
      "A tiny retail kiosk",
      "A government tax department",
      "A permanent single-owner shop",
      "A temporary alliance of two or more large independent companies pooling capital, heavy machinery, and specialized expertise to execute a mega-project (e.g., deepwater port, bridge, or refinery) too huge for one firm alone"
    ],
    correctAnswer: 3,
    explanation: "Once the mega-contract is completed, consortium partners normally return to their separate corporate operations.",
    speedTactic: "Consortium = Temporary joint pool of large firms for a mega-project (bridge/port/refinery)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 117,
    text: "Which corporate body represents shareholders between Annual General Meetings, sets strategic policy, and appoints the Managing Director/CEO?",
    options: [
      "Trade Union Congress",
      "The Board of Directors (elected by shareholders)",
      "Nigeria Customs Service",
      "External Auditors"
    ],
    correctAnswer: 1,
    explanation: "Shareholders own the company and elect Directors; the Board sets corporate strategy and oversees executive management (CEO/MD).",
    speedTactic: "Shareholders (Owners) elect -> Board of Directors (Policy) -> Appoint CEO/MD (Daily execution)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 118,
    text: "What is a 'Mortgage Debenture' vs a 'Naked (Simple/Unsecured) Debenture'?",
    options: [
      "Naked debentures are backed by gold bars",
      "Both pay zero interest",
      "A Mortgage Debenture is secured by a specific charge over fixed company property (land/buildings) so holders can seize/sell that asset on default, whereas a Naked Debenture carries NO specific collateral backing",
      "Mortgage debentures carry voting rights"
    ],
    correctAnswer: 2,
    explanation: "Secured debentures carry lower risk (and usually lower interest rates) than unsecured naked debentures.",
    speedTactic: "Mortgage Debenture = Backed by fixed property collateral; Naked = Unsecured!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 119,
    text: "Under Public-Private Partnership (PPP) concessions (such as Build-Operate-Transfer, BOT, used in toll roads or airport terminals), what happens at the end of the concession period?",
    options: [
      "The private investor demolishes the asset",
      "Workers own the highway permanently",
      "Government pays double construction cost on day one",
      "Having designed, financed, built, and operated the facility to recover capital and profit via tolls/fees, the private operator TRANSFERS ownership back to the government free/agreed terms"
    ],
    correctAnswer: 3,
    explanation: "BOT (Build-Operate-Transfer) lets cash-strapped governments deliver modern ports, bridges, and power plants using private capital and expertise.",
    speedTactic: "PPP / BOT = Private builds & operates to recoup investment -> Transfers facility back to Government!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 120,
    text: "Why is 'Business Name Registration' (e.g., 'Kolawole Ventures') legally different from incorporating a 'Limited Liability Company' ('Kolawole Ventures Ltd')?",
    options: [
      "A Business Name merely registers a trading identity for a sole trader or partnership—it does NOT create separate legal personality or limited liability—whereas adding 'Ltd' incorporates a distinct legal entity with limited liability",
      "Business Names have limited liability",
      "Ltd companies cannot open bank accounts",
      "Business Names can list shares on NGX"
    ],
    correctAnswer: 0,
    explanation: "Knowing this CAMA distinction saves founders from mistakenly thinking a Business Name certificate shields their personal assets!",
    speedTactic: "Business Name = Registered trading name (NO limited liability); Ltd = Separate legal entity (Limited liability)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
