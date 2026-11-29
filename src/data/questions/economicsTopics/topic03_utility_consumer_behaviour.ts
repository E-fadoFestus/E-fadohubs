import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Theory of Consumer Behaviour & Utility';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic03: Question[] = [
  {
    id: 81,
    text: "In consumer utility theory, what does TOTAL UTILITY (TU) measure when MARGINAL UTILITY (MU) equals ZERO?",
    options: [
      "Total utility is zero",
      "Total utility reaches its MAXIMUM (saturation point)",
      "Total utility is negative",
      "Average utility is rising"
    ],
    correctAnswer: 1,
    explanation: "Each extra unit adds MU to TU. While MU > 0, TU rises; at the exact unit where MU = 0, TU stops rising and hits its peak before turning downward when MU becomes negative (disutility).",
    speedTactic: "Golden Utility Rule: When MU = 0, TU is at MAXIMUM! When MU < 0, TU falls!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 82,
    text: "Suppose consuming 1, 2, 3, and 4 sachets of cold water yields Total Utility of 15, 27, 35, and 38 utils respectively. What is the Marginal Utility (MU) of the 3rd sachet?",
    options: ["35 utils", "12 utils", "8 utils", "3 utils"],
    correctAnswer: 2,
    explanation: "MU₃ = TU₃ − TU₂ = 35 − 27 = 8 utils.",
    speedTactic: "MUₙ = TUₙ − TUₙ₋₁ -> 35 − 27 = 8 utils!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 83,
    text: "What does the Law of Diminishing Marginal Utility state?",
    options: [
      "Total satisfaction drops to zero as soon as you buy a second unit",
      "As a consumer consumes successive additional units of the same commodity within a given period, the extra satisfaction (MU) from each additional unit eventually declines",
      "Higher prices always increase satisfaction",
      "Consumers prefer paying higher prices"
    ],
    correctAnswer: 1,
    explanation: "While total utility increases up to saturation, each consecutive slice of bread or cup of water satisfies a less urgent need than the previous one, so MU falls.",
    speedTactic: "Each extra unit in one sitting gives LESS extra joy (MU ↓) -> explains downward-sloping Demand curve!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 84,
    text: "When a rational consumer buys TWO goods X and Y with fixed income, what is the Equimarginal Principle for UTILITY MAXIMIZATION?",
    options: [
      "MUₓ = MUᵧ regardless of price",
      "MUₓ / Pₓ = MUᵧ / Pᵧ (marginal utility per naira spent is equal across all goods, and total spending equals income)",
      "Pₓ × Qₓ = 0",
      "TUₓ = TUᵧ"
    ],
    correctAnswer: 1,
    explanation: "To squeeze maximum satisfaction from every naira, the last naira spent on X must yield the same extra utils as the last naira spent on Y: MUₓ/Pₓ = MUᵧ/Pᵧ.",
    speedTactic: "Consumer Equilibrium = EQUAL MARGINAL UTILITY PER NAIRA: MUₓ/Pₓ = MUᵧ/Pᵧ!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 85,
    text: "For a single commodity X sold at price Pₓ = ₦50 per unit, how many units should a utility-maximizing consumer buy if her MU schedule is: Unit 1 = 80, Unit 2 = 65, Unit 3 = 50, Unit 4 = 35 (assuming 1 util = ₦1)?",
    options: ["1 unit", "2 units", "3 units", "4 units"],
    correctAnswer: 2,
    explanation: "A rational buyer keeps buying as long as MU ≥ P. Unit 1 (80>50), Unit 2 (65>50), Unit 3 (50=50 -> equilibrium!), stop before Unit 4 (35<50).",
    speedTactic: "Single-good equilibrium: Stop exactly where MU = Price (50 = 50 -> 3rd unit)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 86,
    text: "If currently MUₓ / Pₓ = 12 utils/₦ while MUᵧ / Pᵧ = 6 utils/₦, what should a utility-maximizing consumer do?",
    options: [
      "Buy more Y and less X",
      "Buy MORE X and LESS Y until MUₓ/Pₓ falls and MUᵧ/Pᵧ rises to equality",
      "Stop buying both goods",
      "Spend less than full budget"
    ],
    correctAnswer: 1,
    explanation: "Because X gives twice as many utils per naira (12 vs 6), shifting spending from Y to X lowers MUₓ (diminishing MU) and raises MUᵧ until MUₓ/Pₓ = MUᵧ/Pᵧ.",
    speedTactic: "Always shift naira toward the HIGHER MU/P side (12 > 6 -> buy MORE X, LESS Y)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 87,
    text: "How does Ordinal Utility Theory (Indifference Curve analysis) differ from Cardinal Utility Theory?",
    options: [
      "Cardinal theory assumes utility can be measured numerically in 'utils'; Ordinal theory requires consumers only to RANK preference bundles without measuring exact utils",
      "Ordinal theory requires measuring satisfaction in kilograms",
      "Cardinal theory rejects diminishing marginal utility",
      "Both require indifference curves to slope upward"
    ],
    correctAnswer: 0,
    explanation: "Marshall's cardinal approach assigns numerical utils; Hicks and Allen's ordinal approach simply asks whether bundle A is preferred, inferior, or indifferent to bundle B.",
    speedTactic: "Cardinal = Counting utils (10, 20, 30); Ordinal = Ordering/Ranking (1st, 2nd, 3rd via Indifference Curves)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 88,
    text: "What does a single INDIFFERENCE CURVE represent?",
    options: [
      "All combinations of two goods that cost the exact same amount of money",
      "All combinations of two goods that give a consumer the SAME level of total satisfaction (utility)",
      "All outputs a firm can produce at zero cost",
      "Combinations where total utility is zero"
    ],
    correctAnswer: 1,
    explanation: "Moving along one indifference curve trades off some of Good Y for more of Good X while keeping total satisfaction unchanged.",
    speedTactic: "Indifference curve = EQUAL SATISFACTION bundles; Budget line = EQUAL COST bundles!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 89,
    text: "Which property explains why standard indifference curves are CONVEX to the origin (bowed inward)?",
    options: [
      "Increasing marginal rate of substitution",
      "Diminishing Marginal Rate of Substitution (MRS): as a consumer has more of X and less of Y, she is willing to give up fewer units of Y for each extra unit of X",
      "Constant prices in the market",
      "Goods are always perfect complements"
    ],
    correctAnswer: 1,
    explanation: "Scarcity of Y makes each remaining unit of Y more precious relative to abundant X, so the slope |ΔY/ΔX| = MRS flattens as you move rightward.",
    speedTactic: "Convex indifference curve = DIMINISHING MRS (slope gets flatter rightward)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 90,
    text: "Why can two indifference curves of the same rational consumer NEVER intersect?",
    options: [
      "Because prices are always changing",
      "Intersection would violate transitivity/consistency of preferences—one bundle at the crossing point cannot yield two different satisfaction levels simultaneously",
      "Because consumers hate having choices",
      "Because income is infinite"
    ],
    correctAnswer: 1,
    explanation: "Higher curves represent strictly higher utility; if two curves crossed, the intersection point would belong to both high and low utility simultaneously, contradicting transitivity.",
    speedTactic: "Crossing indifference curves break TRANSITIVITY (same bundle can't give two different utilities)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 91,
    text: "In indifference-curve analysis, at what point does a consumer reach EQUILIBRIUM (maximum utility within her budget)?",
    options: [
      "At the vertical intercept of the budget line",
      "Where the budget line is TANGENT to the highest attainable indifference curve (slope MRS = Pₓ/Pᵧ)",
      "Where an indifference curve crosses the origin",
      "At the lowest indifference curve"
    ],
    correctAnswer: 1,
    explanation: "Tangency equates the consumer's subjective willingness to trade (MRS = MUₓ/MUᵧ) with the market's objective price ratio (Pₓ/Pᵧ).",
    speedTactic: "Ordinal Equilibrium = Budget line TANGENT to highest IC -> MRS = Pₓ/Pᵧ!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 92,
    text: "A student has ₦1,200 to spend on pens (₦100 each) and notebooks (₦200 each). What is the equation of her budget line and its intercepts?",
    options: [
      "100Q_pen + 200Q_book = 1200; max 12 pens or 6 notebooks",
      "200Q_pen + 100Q_book = 1200; max 6 pens or 12 notebooks",
      "Q_pen + Q_book = 1200",
      "100Q_pen × 200Q_book = 1200"
    ],
    correctAnswer: 0,
    explanation: "All-pens intercept = 1200/100 = 12 pens; all-notebooks intercept = 1200/200 = 6 notebooks; budget equation is 100Qₚ + 200Q_b = 1200.",
    speedTactic: "Budget intercepts = Income ÷ Price -> 1200÷100 = 12 pens, 1200÷200 = 6 notebooks!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 93,
    text: "What happens to a consumer's BUDGET LINE if her money income DOUBLES while the prices of both goods remain constant?",
    options: [
      "It becomes steeper",
      "It shifts PARALLEL outward to the right (slope −Pₓ/Pᵧ stays identical)",
      "It pivots inward on one axis only",
      "It stays in the exact same place"
    ],
    correctAnswer: 1,
    explanation: "Since neither price changed, the slope −Pₓ/Pᵧ is unchanged, while both intercepts double, producing a parallel outward shift.",
    speedTactic: "Income ↑ (Prices fixed) -> PARALLEL shift OUT; Price of X ↓ (Income fixed) -> PIVOTS out on X-axis!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 94,
    text: "How does Adam Smith's 'Paradox of Value' (Water–Diamond Paradox) get resolved using Marginal Utility?",
    options: [
      "Diamonds have zero total utility",
      "Water has huge TOTAL utility because we need it to live, yet its abundant supply makes its MARGINAL utility tiny; diamonds are scarce so their MARGINAL utility (and price) is huge",
      "Water is cheaper to transport",
      "Diamonds give higher total utility than water"
    ],
    correctAnswer: 1,
    explanation: "Market price reflects MARGINAL utility (value of one extra unit), not total utility. Abundant water has low MU; scarce diamonds have very high MU.",
    speedTactic: "Price depends on MARGINAL utility, not Total utility -> Water: high TU, low MU; Diamond: low TU, high MU!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 95,
    text: "What are the two components into which a price fall for Good X decomposes (Slutsky / Hicks decomposition)?",
    options: [
      "Inflation effect and tax effect",
      "Substitution effect (X is relatively cheaper than Y) and Income effect (consumer's real purchasing power rose)",
      "Fixed cost effect and marginal cost effect",
      "Supply effect and export effect"
    ],
    correctAnswer: 1,
    explanation: "A lower price triggers a Substitution Effect (always increases Qₓ) plus an Income Effect (increases Qₓ for normal goods, decreases Qₓ for inferior goods).",
    speedTactic: "Total Price Effect = SUBSTITUTION Effect (always −ΔP) + INCOME Effect (+ for normal, − for inferior)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 96,
    text: "What shape do indifference curves take for PERFECT COMPLEMENTS (e.g., strictly paired left shoes and right shoes)?",
    options: [
      "Straight downward-sloping lines with constant slope",
      "L-shaped (right-angled) curves",
      "Upward-sloping straight lines",
      "Perfect circles"
    ],
    correctAnswer: 1,
    explanation: "Having 5 left shoes and 1 right shoe yields no more utility than 1 pair (1 left, 1 right), creating rigid 90° L-shaped indifference curves.",
    speedTactic: "Perfect Substitutes = STRAIGHT lines; Perfect Complements (Left+Right shoes) = L-SHAPED (90°)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 97,
    text: "What shape do indifference curves take for PERFECT SUBSTITUTES (e.g., two brands of identical ₦500 notes or indistinguishable white table salt)?",
    options: [
      "L-shaped right angles",
      "Downward-sloping STRAIGHT lines (constant MRS)",
      "Horizontal lines",
      "Vertical lines"
    ],
    correctAnswer: 1,
    explanation: "When goods substitute at a fixed 1:1 ratio regardless of quantity held, MRS stays constant, making the indifference curve a straight line.",
    speedTactic: "Perfect Substitutes = straight line (constant MRS)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 98,
    text: "If Total Utility from consuming 5 apples is 90 utils and from 6 apples is 86 utils, what is the Marginal Utility of the 6th apple?",
    options: ["+4 utils", "−4 utils (disutility)", "+86 utils", "0 utils"],
    correctAnswer: 1,
    explanation: "MU₆ = TU₆ − TU₅ = 86 − 90 = −4 utils, indicating overconsumption past saturation (disutility).",
    speedTactic: "TU fell from 90 to 86 -> MU = 86 − 90 = −4 (negative utility / disutility)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 99,
    text: "Why does a consumer's demand curve slope downward according to Cardinal Marginal Utility theory?",
    options: [
      "Because total utility falls from the first unit",
      "Because diminishing MU means each extra unit brings less satisfaction, so the consumer will only buy extra units if the price falls to match the lower MU",
      "Because consumer income falls when prices fall",
      "Because sellers force lower prices"
    ],
    correctAnswer: 1,
    explanation: "At equilibrium MUₓ = Pₓ (when MU is in money terms). As Q increases, MU falls, so P must fall to induce larger purchases.",
    speedTactic: "Diminishing MU -> each extra unit worth less -> buyer demands more ONLY at lower P!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 100,
    text: "Which assumption of consumer choice states that if a consumer prefers Bundle A to Bundle B and prefers Bundle B to Bundle C, she MUST prefer Bundle A to Bundle C?",
    options: ["Completeness", "Transitivity (consistency)", "Non-satiation", "Diminishing returns"],
    correctAnswer: 1,
    explanation: "Transitivity guarantees logical consistency in preference rankings and prevents indifference curves from crossing.",
    speedTactic: "A > B and B > C -> A > C = TRANSITIVITY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 101,
    text: "What does 'consumer's budget constraint' mean when Income = ₦2,000, Pₓ = ₦100, and Pᵧ = ₦200?",
    options: [
      "She must buy 20 units of both goods",
      "Any affordable bundle (x, y) must satisfy 100x + 200y ≤ 2000",
      "She can spend ₦3,000 freely",
      "Prices must equal zero"
    ],
    correctAnswer: 1,
    explanation: "Total expenditure PₓX + PᵧY cannot exceed available disposable income M.",
    speedTactic: "Affordable set = PₓX + PᵧY ≤ Income!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 102,
    text: "When a consumer experiences a Giffen-good response to a price rise in a staple food, how do the substitution and income effects compare?",
    options: [
      "Substitution effect is larger than income effect",
      "It is a strongly inferior good whose NEGATIVE income effect is larger in magnitude than the substitution effect",
      "Income effect is positive",
      "Both effects equal zero"
    ],
    correctAnswer: 1,
    explanation: "When price rises on a Giffen staple, the substitution effect pushes Q down, but the real-income drop forces poor buyers to buy even more of the inferior staple—outweighing the substitution effect.",
    speedTactic: "Giffen good = Inferior good where |Income Effect| > |Substitution Effect| -> P ↑ makes Q ↑!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 103,
    text: "What is the Marginal Rate of Substitution (MRSₓᵧ) equal to at any point along an indifference curve?",
    options: [
      "Pₓ × Pᵧ",
      "The ratio of marginal utilities MUₓ / MUᵧ (and equals −ΔY/ΔX along the curve)",
      "TUₓ + TUᵧ",
      "Average utility divided by income"
    ],
    correctAnswer: 1,
    explanation: "Along an indifference curve, dU = MUₓ·dX + MUᵧ·dY = 0, so −dY/dX = MRSₓᵧ = MUₓ / MUᵧ.",
    speedTactic: "MRSₓᵧ = −ΔY/ΔX = MUₓ / MUᵧ!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 104,
    text: "If marginal utility of goods A, B, and C are all 20, 40, and 60 utils respectively, and their prices are ₦10, ₦20, and ₦30, is the consumer in equilibrium?",
    options: [
      "No, she should buy more C",
      "Yes, because MU/P = 2 utils per naira for ALL three goods (20/10 = 40/20 = 60/30 = 2)",
      "No, because MU of C is highest",
      "Yes, only if she stops buying A"
    ],
    correctAnswer: 1,
    explanation: "20/10 = 2, 40/20 = 2, and 60/30 = 2. Even though MUs differ, MU per naira is equal across all three goods, satisfying equimarginal equilibrium.",
    speedTactic: "Divide each MU by its Price: 20/10 = 2, 40/20 = 2, 60/30 = 2 -> ALL EQUAL -> Equilibrium!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 105,
    text: "Which term defines the extra money a consumer is willing to pay for 4 units minus the total market amount actually paid?",
    options: ["Total utility", "Consumer surplus", "Producer rent", "Opportunity cost"],
    correctAnswer: 1,
    explanation: "Summing (MUᵢ − Price) across units 1 to 4 gives the total monetary consumer surplus earned on the purchase.",
    speedTactic: "Sum of (What I'd pay − Price actually paid) = CONSUMER SURPLUS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 106,
    text: "Suppose a buyer values 3 mangoes at ₦150 (1st), ₦120 (2nd), and ₦90 (3rd), and the market price is ₦90 per mango. What is her total consumer surplus?",
    options: ["₦360", "₦270", "₦90", "₦60"],
    correctAnswer: 2,
    explanation: "Total willingness to pay = 150 + 120 + 90 = ₦360. Actual amount paid = 3 × ₦90 = ₦270. Consumer surplus = 360 − 270 = ₦90 (i.e., 60 + 30 + 0).",
    speedTactic: "(150−90) + (120−90) + (90−90) = 60 + 30 + 0 = ₦90!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 107,
    text: "In consumer theory, 'UTILITY' is best defined as:",
    options: [
      "The physical usefulness or nutritional value of a product",
      "The subjective satisfaction or pleasure a consumer derives from consuming a good or service",
      "The cost of electricity and water bills",
      "The selling price of a good"
    ],
    correctAnswer: 1,
    explanation: "Utility is purely subjective satisfaction, not objective moral/medical usefulness—even unhealthy cigarettes have economic utility to smokers willing to pay for them.",
    speedTactic: "Utility = SATISFACTION (subjective, NOT physical usefulness or morality)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 108,
    text: "Which form of utility is created when a trader transports yams from Benue farms to Lagos markets?",
    options: ["Form utility", "Place utility", "Time utility", "Possession utility"],
    correctAnswer: 1,
    explanation: "Form utility changes raw material shape (flour -> bread); Place utility moves goods where they are scarce; Time utility stores goods (cold storage) until needed later.",
    speedTactic: "Factory changes shape = Form | Transport moves = PLACE | Warehouse stores = Time!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 109,
    text: "Which statement is TRUE about the 'non-satiation' (more is preferred to less) assumption in indifference curve maps?",
    options: [
      "Indifference curves closer to the origin represent higher utility",
      "Any indifference curve lying FURTHER to the northeast (up and right) always represents a strictly HIGHER level of utility",
      "Consumers prefer zero units of everything",
      "Indifference curves must slope upward"
    ],
    correctAnswer: 1,
    explanation: "With 'more is better', bundles containing more of both X and Y sit on higher curves farther northeast from the origin.",
    speedTactic: "Indifference Map: Further UP-RIGHT (northeast) = HIGHER utility!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 110,
    text: "When total utility increases at a DECREASING rate as consumption grows from 1 to 4 units, what is Marginal Utility doing?",
    options: [
      "Rising rapidly",
      "Positive (> 0) and falling steadily",
      "Negative (< 0)",
      "Constant"
    ],
    correctAnswer: 1,
    explanation: "Total utility's slope IS marginal utility. Rising at a slower and slower pace means the slope (MU) is still positive, but shrinking.",
    speedTactic: "TU rising slower -> MU is POSITIVE & FALLING!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 111,
    text: "Which limitation makes Cardinal Utility Theory difficult to apply strictly in real life?",
    options: [
      "Consumers never buy food",
      "Utility is psychological and subjective, so satisfaction cannot be measured accurately in fixed numerical units ('utils') or compared across two different people",
      "Prices are always negative",
      "Money has no purchasing power"
    ],
    correctAnswer: 1,
    explanation: "Unlike kilograms or metres, no physical 'utilometer' exists to measure satisfaction numerically or assume constant marginal utility of money.",
    speedTactic: "Cardinal weakness = you can't measure joy in exact 'utils' or compare person A's utils to person B's!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 112,
    text: "In an indifference map, what happens to the budget line if the price of Good X (on the horizontal axis) FALLS while income and the price of Good Y stay unchanged?",
    options: [
      "The vertical Y-intercept doubles",
      "The budget line pivots OUTWARD along the horizontal X-axis (flatter slope), increasing real purchasing power",
      "The entire budget line shifts inward",
      "Both intercepts stay fixed"
    ],
    correctAnswer: 1,
    explanation: "Maximum affordable Y (M/Pᵧ) is unchanged, while maximum affordable X (M/Pₓ) increases, rotating the line outward around the fixed Y-intercept.",
    speedTactic: "Pₓ falls -> Y-intercept stays anchored, X-intercept swings OUT rightward!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 113,
    text: "What does an INCOME CONSUMPTION CURVE (ICC) trace in indifference curve analysis?",
    options: [
      "Equilibrium points as price of X changes",
      "Successive consumer equilibrium tangency points as money income increases while prices stay constant",
      "Zero utility combinations",
      "Firm profit maximization"
    ],
    correctAnswer: 1,
    explanation: "Shifting the budget line outward in parallel traces the Income Consumption Curve (from which Engel curves are derived), while pivoting the budget line by changing Pₓ traces the Price Consumption Curve (PCC).",
    speedTactic: "Income changes -> Income Consumption Curve (ICC); Price changes -> Price Consumption Curve (PCC)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 114,
    text: "What is an ENGEL CURVE?",
    options: [
      "A curve showing total cost vs output",
      "A curve plotting equilibrium quantity purchased of a good against consumer INCOME (sloping upward for normal goods, downward for inferior goods)",
      "A curve showing marginal product of labour",
      "A curve showing tariff revenue"
    ],
    correctAnswer: 1,
    explanation: "Named after Ernst Engel, an Engel curve links household income directly to quantity demanded of a good; Engel's Law notes food's budget share falls as income rises.",
    speedTactic: "Engel Curve = Quantity vs INCOME (upward = normal, downward = inferior)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 115,
    text: "How is AVERAGE UTILITY (AU) calculated when Total Utility for 5 oranges is 75 utils?",
    options: ["375 utils", "70 utils", "15 utils", "5 utils"],
    correctAnswer: 2,
    explanation: "Average Utility = Total Utility ÷ Quantity = 75 ÷ 5 = 15 utils per orange.",
    speedTactic: "AU = TU ÷ Q = 75 ÷ 5 = 15!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 116,
    text: "Why is 'Time Utility' created when cold-storage warehouses preserve fresh fish or yam tubers from harvest season until the off-season?",
    options: [
      "They change fish into oil",
      "They make commodities available at a future time when scarcity and consumer utility are much higher",
      "They reduce storage costs to zero",
      "They move fish across borders"
    ],
    correctAnswer: 1,
    explanation: "Warehousing and refrigeration bridge seasonal gaps, adding time utility by holding supply until demand peaks.",
    speedTactic: "Storage/Warehousing across seasons = TIME UTILITY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 117,
    text: "Which condition could cause a rational consumer to buy ONLY Good X (a 'corner solution') rather than both X and Y?",
    options: [
      "When X and Y are perfect complements",
      "When X and Y are perfect substitutes and MUₓ/Pₓ exceeds MUᵧ/Pᵧ everywhere",
      "When X has negative marginal utility",
      "When income is zero"
    ],
    correctAnswer: 1,
    explanation: "With straight-line indifference curves (perfect substitutes), a flatter/steeper budget line hits its highest indifference curve at an axis corner.",
    speedTactic: "Perfect substitutes (straight IC) -> usually CORNER SOLUTION (buy 100% of cheaper-per-util good)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 118,
    text: "If TU₁ = 20, TU₂ = 35, TU₃ = 45, TU₄ = 50, TU₅ = 50, which unit brings ZERO marginal utility (the saturation point)?",
    options: ["3rd unit", "4th unit", "5th unit", "2nd unit"],
    correctAnswer: 2,
    explanation: "MU₅ = TU₅ − TU₄ = 50 − 50 = 0 utils; total utility peaks at 50 on the 5th unit.",
    speedTactic: "No increase from 4th (50) to 5th (50) -> MU₅ = 0 (saturation at 5th unit)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 119,
    text: "Which assumption of Cardinal Utility Theory holds that the enjoyment gained from the last naira spent does NOT change as a consumer spends her budget?",
    options: [
      "Constant marginal utility of money",
      "Infinite income",
      "Zero opportunity cost",
      "Upward-sloping indifference curves"
    ],
    correctAnswer: 0,
    explanation: "Marshall assumed a constant marginal utility of money as an unchanging yardstick, though in reality each extra naira gives less MU to a billionaire than to a student.",
    speedTactic: "Marshall's yardstick assumption = Constant Marginal Utility of Money!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 120,
    text: "Which behavioural pattern describes consumers buying an item primarily because neighbours and celebrities are buying it ('keeping up with the Joneses')?",
    options: [
      "Snob effect",
      "Bandwagon effect",
      "Giffen paradox",
      "Free-rider effect"
    ],
    correctAnswer: 1,
    explanation: "The bandwagon effect boosts demand as more people own the item (fashion/social proof), whereas the snob effect lowers demand among exclusivity seekers when everyone owns it.",
    speedTactic: "Copy the crowd = BANDWAGON effect; Avoid what everyone has = SNOB effect!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  }
];
