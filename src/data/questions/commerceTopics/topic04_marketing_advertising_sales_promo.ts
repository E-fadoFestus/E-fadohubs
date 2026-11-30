import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Marketing, Advertising, Sales Promotion';
const TAG = LIKELY_REPEATED_TAG;

export const commerceTopic04: Question[] = [
  {
    id: 121,
    text: "How does modern 'Marketing' differ fundamentally from narrow 'Selling'?",
    options: [
      "Selling starts with customer research; marketing starts with dumping factory leftovers",
      "Marketing eliminates pricing and promotion",
      "Selling focuses on pushing whatever the factory already produced to earn quick volume, whereas Marketing starts BEFORE production—identifying, anticipating, and satisfying customer needs profitably to build long-term loyalty",
      "Selling and marketing are identical words"
    ],
    correctAnswer: 2,
    explanation: "Peter Drucker famously noted the aim of marketing is to understand customers so well that the product sells itself.",
    speedTactic: "Selling = Factory -> Push existing goods; Marketing = Customer need -> Design -> Satisfy profitably!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 122,
    text: "What are the classical '4 Ps' of the Marketing Mix (McCarthy) that every product marketer blends—and what 3 Ps are added for Services (7 Ps)?",
    options: [
      "Profit, Paper, Politics, Power",
      "Planning, Policing, Paying, Printing",
      "Production, Purchasing, Packaging, Postage",
      "Product, Price, Place (distribution), and Promotion — plus People, Process, and Physical Evidence for services"
    ],
    correctAnswer: 3,
    explanation: "Because services (banks, hotels, schools) are intangible, Customers judge staff attitude (People), service speed (Process), and clean premises/receipts (Physical Evidence).",
    speedTactic: "4 Ps = Product, Price, Place, Promotion (+ 3 Service Ps: People, Process, Physical Evidence)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 123,
    text: "What is 'Market Segmentation', and why do beverage and telecom firms practice it?",
    options: [
      "Dividing a broad heterogeneous market into distinct homogeneous subgroups (by age, income, location, lifestyle, or usage) so tailored products, prices, and ads hit each target group effectively",
      "Closing half of all retail branches",
      "Selling one unbranded product at one price to everyone",
      "Banning rural buyers"
    ],
    correctAnswer: 0,
    explanation: "Think of MTN offering youth data bundles alongside corporate enterprise packages—four classic bases are Geographic, Demographic, Psychographic, and Behavioural.",
    speedTactic: "Market Segmentation = Split broad market by Geo/Demo/Psycho/Behavioural traits -> Tailor mix!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 124,
    text: "Compare 'Price Skimming' and 'Penetration Pricing' when launching a brand-new product.",
    options: [
      "Skimming sets a rock-bottom price first; penetration sets a luxury price first",
      "Price Skimming charges a high initial price to early innovators (e.g., new flagship smartphones) before gradually lowering it, whereas Penetration Pricing launches at a low introductory price to capture massive market share fast and deter rivals",
      "Both mean selling below cost forever",
      "Penetration pricing is illegal"
    ],
    correctAnswer: 1,
    explanation: "Skimming recoups R&D fast on unique tech; Penetration builds quick mass volume for everyday FMCGs like new noodles or detergents.",
    speedTactic: "Skimming = High launch price (new tech); Penetration = Low launch price (grab mass share)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 125,
    text: "What is 'Psychological (Odd-Even) Pricing'—for example pricing shoes at ₦9,950 instead of ₦10,000?",
    options: [
      "Calculating cost plus 50% tax",
      "Giving 50% discount to wholesalers",
      "Charging rich customers higher prices",
      "Setting prices slightly below round thresholds so buyers perceive a bargain (₦9,000-range rather than ₦10,000), encouraging faster emotional purchase"
    ],
    correctAnswer: 3,
    explanation: "Notice the opposite also exists: 'Prestige Pricing' sets deliberately high prices for luxury perfumes/watches to signal exclusivity and status!",
    speedTactic: "₦9,950 vs ₦10,000 = Odd/Psychological pricing; Luxury high-price signal = Prestige pricing!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 126,
    text: "Arrange the four classic stages of the 'Product Life Cycle (PLC)' in proper chronological order:",
    options: [
      "Introduction -> Growth -> Maturity -> Decline",
      "Maturity -> Growth -> Decline -> Introduction",
      "Growth -> Introduction -> Decline -> Maturity",
      "Decline -> Maturity -> Introduction -> Growth"
    ],
    correctAnswer: 0,
    explanation: "At Introduction sales are slow and R&D/promo costs high; Growth brings soaring sales and rival entry; Maturity brings peak sales and fierce price competition; Decline sees falling sales as substitutes emerge (unless 'repackaged/extended').",
    speedTactic: "PLC Order: 1. Introduction (high promo) -> 2. Growth (rising profit) -> 3. Maturity (peak/rivalry) -> 4. Decline!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 127,
    text: "What critical functions does 'Packaging' perform beyond simply holding a product together?",
    options: [
      "Increasing transit breakage",
      "Protecting goods from damage/spoilage, facilitating handling/stacking, differentiating the brand visually on crowded shelves ('silent salesman'), displaying NAFDAC/ingredients/expiry info, and offering convenient portion sizes",
      "Eliminating transport costs completely",
      "Replacing product manufacturing"
    ],
    correctAnswer: 1,
    explanation: "Attractive ergonomic packaging often doubles as the decisive point-of-sale differentiator in self-service supermarkets.",
    speedTactic: "Packaging Roles = Protection + Handling convenience + Shelf attraction ('Silent Salesman') + Info/Expiry!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 128,
    text: "Why is 'Branding' (assigning a unique name, logo, and trademark like Indomie, Peak, or Dangote) valuable to BOTH manufacturers and consumers?",
    options: [
      "It guarantees consumers cannot identify quality",
      "It prevents advertising",
      "For producers: builds loyalty, commands price premiums, and eases new product launches; For consumers: guarantees consistent quality, speeds repeat shopping, and enables legal redress against counterfeits",
      "It forces firms to lower quality"
    ],
    correctAnswer: 2,
    explanation: "Registering a Trademark legally shields the brand's goodwill against imitators and fake counterfeiters.",
    speedTactic: "Branding = Instant recognition + Quality guarantee + Customer loyalty + Legal trademark protection!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 129,
    text: "Distinguish between 'Informative Advertising' and 'Persuasive (Competitive) Advertising'.",
    options: [
      "Informative advertising announces factual details—new product launch, price, usage, safety notices, or public tenders—whereas Persuasive advertising appeals to emotions, status, and lifestyle to win buyers over competing brands",
      "Informative ads use deceptive slogans",
      "Persuasive advertising is strictly for government ministries",
      "Informative advertising forbids mentioning prices"
    ],
    correctAnswer: 0,
    explanation: "Other classic JAMB types: 'Generic/Collective Advertising' (industry-wide e.g., 'Drink Milk Daily' or 'Buy Made-in-Nigeria') and 'Reminder Advertising' (keeping mature brands top-of-mind).",
    speedTactic: "Informative = Facts/Specs/New launch; Persuasive = Emotion/Brand switch; Generic = Whole industry!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 130,
    text: "What is 'Bait (Deceptive) Advertising', and why is it banned by advertising regulators like ARCON (Advertising Regulatory Council of Nigeria, formerly APCON)?",
    options: [
      "Selling fishing hooks cleanly",
      "Luring customers into a store with a fake ultra-cheap headline offer that has virtually zero stock, then pressuring them to buy an expensive substitute—deceiving consumers",
      "Giving genuine free samples outside malls",
      "Advertising on radio during morning traffic"
    ],
    correctAnswer: 1,
    explanation: "ARCON vets ads in Nigeria to ensure claims are legal, decent, honest, truthful, and non-deceptive.",
    speedTactic: "ARCON (Nigeria Ad Regulator) bans deceptive 'bait-and-switch' & unverified miracle claims!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 131,
    text: "Which advertising medium combines sight, motion, sound, and massive household emotional reach—making it ideal for nationwide consumer brands despite high production/airtime cost?",
    options: [
      "Newspaper classifieds",
      "Roadside billboards",
      "Television (and modern video streaming/social video)",
      "Direct postal letters"
    ],
    correctAnswer: 2,
    explanation: "Choice of medium balances Budget, Target Audience (literacy/internet access), Geographic Reach, and Message Complexity (Radio excels for low-cost rural mass reach; Print excels for detailed specs; Digital excels for targeted analytics).",
    speedTactic: "TV/Video = Sight+Sound+Mass appeal (expensive); Radio = Cheap+Illiterate/Rural reach; Digital = Targeted+Trackable!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 132,
    text: "What clearly separates 'Sales Promotion' (e.g., buy-one-get-one-free, coupons, free samples, raffle draws) from 'Advertising'?",
    options: [
      "Advertising gives free gifts immediately",
      "Advertising offers cash rebates on bottles",
      "Sales promotion is strictly for radio",
      "Advertising builds long-term brand awareness/desire ('Buy our product'), whereas Sales Promotion provides SHORT-TERM extra incentives/rewards ('Buy it NOW!') to spike immediate trial or stock clearance"
    ],
    correctAnswer: 3,
    explanation: "In the Promotion Mix, combine Advertising + Sales Promotion + Personal Selling + Public Relations (PR) + Direct/Digital Marketing.",
    speedTactic: "Advertising = Long-term brand reason; Sales Promotion = Short-term 'Buy NOW' incentive (samples/BOGO/coupons)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 133,
    text: "Identify a 'Trade Promotion' tool aimed at RETAILERS/DISTRIBUTORS rather than final consumers.",
    options: [
      "Free tasting booths for shoppers",
      "Quantity volume discounts, extra free cartons per 10 bought, dealer cash bonuses, and branded display racks/refrigerators",
      "Consumer scratch-and-win recharge cards",
      "Newspaper discount coupons for households"
    ],
    correctAnswer: 1,
    explanation: "Push strategy motivates wholesalers/retailers via trade allowances; Pull strategy pulls consumers into stores demanding the brand via consumer ads/samples.",
    speedTactic: "Trade Promo = Incentives to Retailers/Wholesalers (free cartons/display racks); Consumer Promo = Samples/Coupons!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 134,
    text: "What is 'Personal Selling', and for which type of product is it MOST cost-effective?",
    options: [
      "Posting flyers for cheap table salt",
      "Selling chewing gum at traffic lights",
      "Face-to-face persuasive presentation and relationship-building by a trained sales rep—best for complex, expensive, or industrial products (medical equipment, software, real estate, insurance, cars) needing custom explanation",
      "Printing billboards along expressways"
    ],
    correctAnswer: 2,
    explanation: "Personal selling allows instant two-way objection handling and tailored quotations, though cost per contact is much higher than mass media.",
    speedTactic: "Personal Selling = 2-way face-to-face persuasion -> Best for Complex/High-value/B2B goods!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 135,
    text: "How does 'Public Relations (PR) / Publicity' differ from paid Advertising?",
    options: [
      "PR always buys prime-time TV slots",
      "PR applies only to retail shops",
      "PR hides product safety recalls",
      "Advertising buys controlled paid space/time, whereas PR builds favourable public goodwill and earned media coverage (press releases, CSR sponsorships, crisis communication) that audiences often view as more credible"
    ],
    correctAnswer: 3,
    explanation: "Earned editorial news or community goodwill builds immense credibility, though the firm cannot control reporters' exact wording like paid ads.",
    speedTactic: "Advertising = Paid controlled space; PR = Earned goodwill & media credibility (CSR/Press/Events)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 136,
    text: "In Marketing Research, distinguish 'Primary (Field) Data' from 'Secondary (Desk) Data'.",
    options: [
      "Primary data is collected FIRST-HAND for the current specific study (questionnaires, focus groups, taste tests, observation), whereas Secondary data relies on existing already-published records (NBS stats, trade journals, company sales logs)",
      "Primary data comes from old textbooks; secondary from customer interviews",
      "Primary data is always free and instant",
      "Secondary data cannot be verified"
    ],
    correctAnswer: 0,
    explanation: "Smart researchers check cheap Secondary data first before spending time and money on Primary field surveys.",
    speedTactic: "Primary = Fresh first-hand survey/experiment; Secondary = Existing published NBS/sales data!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 137,
    text: "What does the 'AIDA' model represent in crafting effective advertising copy?",
    options: [
      "Analyze, Invest, Distribute, Audit",
      "Advertise, Import, Discount, Account",
      "Attention (hook the eye/ear), Interest (engage curiosity), Desire (show benefits), Action (clear call-to-buy/click)",
      "Assess, Insure, Deliver, Approve"
    ],
    correctAnswer: 2,
    explanation: "AIDA guides advertisers from grabbing attention with a bold headline/visual all the way to a clear Action step ('Order today!').",
    speedTactic: "AIDA = Attention -> Interest -> Desire -> Action!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 138,
    text: "Which distribution strategy does a luxury watchmaker (e.g., Rolex) or luxury car brand adopt rather than Intensive Distribution?",
    options: [
      "Selling inside every rural kiosk (Intensive)",
      "Giving products away free",
      "Hawking in traffic",
      "Exclusive (or Selective) distribution—appointing only a few prestigious authorized dealers per city to preserve brand prestige, expert after-sales care, and price integrity"
    ],
    correctAnswer: 3,
    explanation: "Distribution intensities: Intensive (everywhere: bottled water, Indomie) vs Selective (selected reputable outlets: electronics, sneakers) vs Exclusive (single prestige dealer per territory: luxury cars).",
    speedTactic: "Intensive = Everyday FMCG everywhere; Selective = Mid-range/Tech; Exclusive = Luxury niche!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 139,
    text: "What is 'Product Differentiation' in a crowded consumer market (e.g., bottled water or laundry detergents)?",
    options: [
      "Distinguishing a product from rivals through unique features, formula, fragrance, packaging, warranty, or brand story to reduce pure price competition",
      "Making every brand look identical in plain white bags",
      "Cutting customer support",
      "Merging all competitors into a monopoly"
    ],
    correctAnswer: 0,
    explanation: "Differentiation earns brand loyalty so customers do not automatically abandon a product over a tiny rival discount.",
    speedTactic: "Product Differentiation = Distinct quality/design/packaging -> Escapes cutthroat price wars!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 140,
    text: "What is 'Trade Fair / Exhibition' marketing (such as the Lagos International Trade Fair or Kano Trade Fair)?",
    options: [
      "A secret board meeting",
      "A large temporary public/B2B showcase where manufacturers and exporters display live products, demonstrate machinery, distribute samples, sign wholesale distributors, and study rivals",
      "A customs auction of seized cars",
      "A court trial over trademarks"
    ],
    correctAnswer: 1,
    explanation: "Trade fairs compress months of B2B prospecting and consumer sampling into one high-traffic event.",
    speedTactic: "Trade Fair = Live product demos + B2B distributor sign-ups + Market feedback!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 141,
    text: "How does 'Influencer & Social Media Marketing' transform modern 2026 promotion compared with traditional print flyers?",
    options: [
      "It prevents two-way customer comments",
      "It eliminates product quality requirements",
      "It works only without smartphones",
      "It enables hyper-targeted demographic reach, authentic video demonstrations, real-time two-way customer engagement, and measurable click-to-purchase conversion analytics"
    ],
    correctAnswer: 3,
    explanation: "Digital attribution tracks exact Cost-Per-Click (CPC) and Return on Ad Spend (ROAS) immediately, unlike unmeasurable roadside posters.",
    speedTactic: "Digital/Influencer Marketing = Targeted + Interactive 2-way feedback + Measurable conversion data!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 142,
    text: "Why is 'After-Sales Service' (installation, warranty repairs, genuine spare parts, helpdesks) a critical competitive weapon for electronics and automobile marketers?",
    options: [
      "Buyers fear costly breakdowns; reliable warranties and spare-parts support remove purchase anxiety, earn referrals, and drive repeat upgrades",
      "It reduces initial factory warranty costs to zero",
      "It delays delivery deliberately",
      "It replaces product pricing"
    ],
    correctAnswer: 0,
    explanation: "In durable goods (ACs, solar inverters, laptops, cars), service reputation often seals the sale more than a 5% sticker discount.",
    speedTactic: "After-Sales (Warranty + Spares + Support) = Removes buyer fear + Wins repeat loyalty!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 143,
    text: "What is 'Loss of Goodwill / Brand Equity' when a company consistently ignores customer complaints or ships defective batches?",
    options: [
      "Increase in intangible brand value",
      "Erosion of the positive reputation, trust, and repeat customer preference built over years—leading customers to switch to rivals despite heavy ads",
      "Automatic increase in share price",
      "Lower insurance premiums"
    ],
    correctAnswer: 1,
    explanation: "Goodwill is a valuable intangible commercial asset earned slowly through reliability and lost rapidly through poor quality or viral scandals.",
    speedTactic: "Goodwill = Intangible reputation asset driving repeat buyers & higher resale value!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 144,
    text: "Which ethical and economic criticism is most commonly levelled against excessive Persuasive Advertising?",
    options: [
      "It teaches citizens how to save money",
      "It makes products invisible",
      "It can manipulate emotions/children, encourage wasteful materialism, confuse buyers about trivial brand differences, and pass heavy marketing costs onto consumers in higher retail prices",
      "It eliminates television stations"
    ],
    correctAnswer: 2,
    explanation: "Defenders counter that advertising funds free media/sports, drives economies of scale (lowering unit costs!), and pressures firms to uphold advertised quality.",
    speedTactic: "Ad Pros = Scale economies + Info + Media funding; Cons = Higher unit price + Materialism/Deception!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 145,
    text: "In pricing decisions, what does 'Cost-Plus Pricing' mean?",
    options: [
      "Calculating total unit production/purchase cost and adding a fixed target profit percentage (mark-up) to arrive at the selling price",
      "Setting price purely by guessing rivals' moods",
      "Selling below cost to win tenders",
      "Letting customers name any price"
    ],
    correctAnswer: 0,
    explanation: "Simple and ensures costs are covered—though if used blindly without checking competitors or buyer willingness-to-pay, a firm can overprice itself out of the market.",
    speedTactic: "Cost-Plus = Unit Cost + Target % Mark-up -> Easy/safe, ignores demand elasticity if blind!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 146,
    text: "What is 'Product Positioning' in marketing strategy?",
    options: [
      "Stacking cartons on the top shelf",
      "Shaping a clear, distinctive image of the brand in the target consumer's mind relative to competing brands (e.g., Volvo = safety, Indomie = quick family meal)",
      "Moving a factory to an industrial estate",
      "Counting warehouse pallets"
    ],
    correctAnswer: 1,
    explanation: "Positioning lives inside the CUSTOMER'S MIND, reinforced consistently by price, packaging, channel, and messaging.",
    speedTactic: "Positioning = Unique mental space occupied by a brand in the consumer's mind vs rivals!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 147,
    text: "Which promotional strategy uses 'Word-of-Mouth / Referral Marketing' (e.g., rewarding existing users when friends sign up)?",
    options: [
      "Roadside billboard leasing",
      "Door-to-door tax auditing",
      "Leveraging satisfied customers' personal recommendations—often the highest-trust, lowest-cost acquisition channel for digital apps and local services",
      "Newspaper legal notices"
    ],
    correctAnswer: 2,
    explanation: "Fintechs and learning hubs frequently use verified referral codes because peer trust converts far better than cold banner ads.",
    speedTactic: "Referral / Word-of-Mouth = Peer trust conversion at low customer-acquisition cost!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 148,
    text: "What is 'Direct-to-Consumer (D2C)' marketing?",
    options: [
      "Selling only through three layers of brokers",
      "Wholesale cash-and-carry auctions",
      "Exporting crude oil by tanker",
      "Manufacturers or creators selling directly to end buyers via owned websites, WhatsApp Business, social commerce, or brand outlets without middlemen"
    ],
    correctAnswer: 3,
    explanation: "D2C retains retail margins, captures direct first-party customer feedback, and lets niche Nigerian skincare, fashion, and food brands scale nationwide.",
    speedTactic: "D2C = Producer -> End consumer directly (higher margin + direct customer data)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 149,
    text: "During the 'Maturity' stage of a product's life cycle, what tactical moves help a company delay Decline?",
    options: [
      "Stopping all quality checks and cutting support",
      "Product modification (new flavours/sizes like sachet packs), entering new geographic markets, fresh ad campaigns, and loyalty promotions ('extension strategies')",
      "Doubling prices arbitrarily",
      "Halving distribution outlets"
    ],
    correctAnswer: 1,
    explanation: "Classic extension examples: Coca-Cola Zero/mini cans, baking soda promoted for fridge deodorizing, or small single-use sachets reaching low-income segments.",
    speedTactic: "PLC Extension = New uses + New packaging/flavours + New markets to revive Maturity!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 150,
    text: "Why is 'Test Marketing' (launching a new snack in two cities like Ibadan and Enugu first) smart before a full national rollout?",
    options: [
      "It guarantees national bankruptcy",
      "It hides the product from buyers",
      "It measures real consumer repeat purchase, price sensitivity, and distribution bugs at small controlled cost—preventing a costly nationwide flop if flaws appear",
      "It violates NAFDAC regulations"
    ],
    correctAnswer: 2,
    explanation: "Stages of New Product Development: Idea generation -> Screening -> Concept testing -> Business analysis -> Prototype -> Test Marketing -> Commercialization.",
    speedTactic: "Test Marketing = Small real-city pilot before full launch -> Minimizes costly national failure!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 151,
    text: "What does 'Merchandising' inside a retail supermarket entail?",
    options: [
      "Auditing tax returns",
      "Clearing customs at ports",
      "Drilling water boreholes",
      "In-store product presentation—eye-level shelf placement, neat facings, clear price tags, lighting, end-cap displays, and point-of-sale banners designed to boost basket size"
    ],
    correctAnswer: 3,
    explanation: "'Eye level is buy level'—manufacturers even negotiate prime shelf placement because clean merchandising lifts immediate sales.",
    speedTactic: "Merchandising = Strategic in-store display & eye-level shelf presentation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 152,
    text: "What is 'Co-Branding' (e.g., an airline + a bank launching a co-branded rewards debit card)?",
    options: [
      "Two complementary established brands partnering on a joint product or promotion to combine customer bases and shared prestige",
      "Two firms suing each other over trademarks",
      "Selling unbranded bulk rice",
      "Liquidating a subsidiary"
    ],
    correctAnswer: 0,
    explanation: "Both partners gain credibility and cross-sell into each other's loyal customer pools.",
    speedTactic: "Co-Branding = Two non-competing brands teaming up on one joint offer!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 153,
    text: "How does 'Convenience Goods' (salt, pure water, toothpaste) differ from 'Shopping Goods' (smartphones, suits, furniture) in consumer buying behaviour?",
    options: [
      "Consumers spend weeks comparing bottled water prices across cities",
      "Shopping goods are always cheaper than salt",
      "Convenience goods are bought frequently with minimal comparison effort (needing wide intensive placement), whereas Shopping goods are costlier/infrequent items where buyers compare style, quality, warranty, and price across stores",
      "Convenience goods require custom bank mortgages"
    ],
    correctAnswer: 2,
    explanation: "Four consumer-goods classes: Convenience (staples/impulse), Shopping (compare price/quality), Specialty (unique prestige brand buyers seek out), Unsought (life insurance/fire extinguishers).",
    speedTactic: "Convenience=Frequent/Minimal effort; Shopping=Compare; Specialty=Loyal pursuit; Unsought=Insurance!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 154,
    text: "Why are 'Life Insurance' and 'Smoke Detectors' classified as 'Unsought Goods' in marketing?",
    options: [
      "Because no one is legally allowed to buy them",
      "Because they expire in 24 hours",
      "Because they are sold only on beaches",
      "Because ordinary consumers rarely think about or actively seek them until triggered by life events, legal rules, or persuasive personal selling/advertising"
    ],
    correctAnswer: 3,
    explanation: "Unsought goods rely heavily on proactive personal selling and educational awareness campaigns rather than passive shelf display.",
    speedTactic: "Unsought Goods = Buyers don't hunt for them naturally (Insurance/Funeral plans) -> Needs active selling!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 155,
    text: "What does 'Customer Relationship Management (CRM)' software help modern businesses achieve?",
    options: [
      "Tracking customer purchase history, preferences, support tickets, and birthday/loyalty offers so personalized retention drives higher lifetime customer value",
      "Deleting customer phone numbers",
      "Increasing factory electricity voltage",
      "Replacing accountants with billboards"
    ],
    correctAnswer: 0,
    explanation: "Keeping an existing happy customer costs a fraction of acquiring a brand-new stranger.",
    speedTactic: "CRM = Track customer data/history -> Personalized retention & higher lifetime value!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 156,
    text: "Which promotional error occurs when a company designs a brilliant TV ad featuring a funny celebrity, yet viewers remember the joke and CANNOT recall the product's brand name?",
    options: [
      "Excessive brand recall",
      "Creative distraction ('vampire effect')—failing to tie the attention hook closely to the brand identity and value proposition",
      "Penetration pricing",
      "Vertical integration"
    ],
    correctAnswer: 1,
    explanation: "Great ads connect entertainment directly to the brand name and key benefit rather than letting celebrity humour overshadow the product.",
    speedTactic: "Vampire Effect = Entertaining celebrity/joke steals spotlight away from the actual BRAND!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 157,
    text: "What is 'Loss-of-Value / Price Discrimination' (e.g., cinemas or airlines charging students/seniors or off-peak flyers less than peak business travellers)?",
    options: [
      "Illegal counterfeiting of tickets",
      "Refusing cash payments",
      "Selling defective seats to students",
      "Charging different customer segments different prices for essentially the same service based on willingness/ability to pay or time of use—maximizing capacity utilization and revenue"
    ],
    correctAnswer: 3,
    explanation: "Price discrimination works only when segments have different price elasticities AND buyers cannot easily resell cheap tickets to high-paying groups.",
    speedTactic: "Price Discrimination = Different prices by segment/peak time for same service (Airlines/Cinemas)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 158,
    text: "In an 'Advertising Agency', which department plans WHICH channels (Instagram, TV, radio, billboards) and time slots deliver the best reach within the client's budget?",
    options: [
      "Media Buying / Media Planning department",
      "Warehouse dispatch unit",
      "Accounts payable",
      "Legal litigation desk"
    ],
    correctAnswer: 0,
    explanation: "Agency workflow: Account Executive (client liaison) -> Research/Strategy -> Creative (copy/art/video) -> Media Planning & Buying -> Production/Analytics.",
    speedTactic: "Creative = Designs ad; Media Planning/Buying = Picks channels & negotiates ad slots!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 159,
    text: "Why is 'Trade Credit' (buying goods now and paying 30–60 days later) often considered a quiet form of sales promotion in B2B commerce?",
    options: [
      "It forces buyers to shut down",
      "Giving retail stockists 30–60 days to sell goods before paying encourages hesitant retailers to stock larger quantities and new product lines",
      "It doubles retail prices immediately",
      "It cancels product warranties"
    ],
    correctAnswer: 1,
    explanation: "Suppliers offering reliable credit terms win prime retail shelf space over cash-only competitors—provided credit vetting prevents bad debts.",
    speedTactic: "B2B Trade Credit = Helps retailers stock more now & pay from sales proceeds!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 160,
    text: "What single goal unifies Product, Price, Place, and Promotion in a coherent Marketing Strategy?",
    options: [
      "Maximizing warehouse dust",
      "Spending the largest possible advertising budget regardless of sales",
      "Delivering superior customer satisfaction profitably while building durable competitive advantage over rivals",
      "Ignoring customer feedback"
    ],
    correctAnswer: 2,
    explanation: "Every element of the marketing mix must harmonize—a luxury product (Product) needs selective prestige stores (Place), premium pricing (Price), and refined branding (Promotion).",
    speedTactic: "Marketing Mix Alignment = Harmonize 4 Ps to satisfy target customers profitably!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
