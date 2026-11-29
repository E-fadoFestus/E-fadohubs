import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Theory of Demand, Supply & Elasticity';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic02: Question[] = [
  {
    id: 41,
    text: "According to the Law of Demand, ceteris paribus, what is the relationship between the price of a normal good and the quantity demanded?",
    options: [
      "Direct (positive) relationship",
      "Inverse (negative) relationship: lower price leads to higher quantity demanded",
      "Zero relationship",
      "Exponential upward curve"
    ],
    correctAnswer: 1,
    explanation: "As price falls, consumers substitute toward the cheaper good and enjoy higher real purchasing power, increasing quantity demanded (downward-sloping demand curve).",
    speedTactic: "Law of Demand = P ↓ -> Qd ↑ (INVERSE slope downward left-to-right)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 42,
    text: "What is the critical distinction between a MOVEMENT ALONG a demand curve and a SHIFT of the entire demand curve?",
    options: [
      "Income causes movement along the curve; price shifts the curve",
      "A change in the good's OWN price causes movement along the same curve (change in quantity demanded); changes in income, tastes, or related goods' prices shift the curve (change in demand)",
      "Advertising causes movement along the curve",
      "There is no economic difference"
    ],
    correctAnswer: 1,
    explanation: "Only the commodity's own price moves buyers from one point to another along a fixed demand curve; non-price determinants shift the curve left or right.",
    speedTactic: "OWN Price = MOVEMENT along curve; Non-price factor (Income/Tastes/Pop/Sub price) = SHIFT of curve!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 43,
    text: "When the price of coffee rises sharply, what happens to the demand curve for TEA (a close substitute), ceteris paribus?",
    options: [
      "Demand for tea shifts leftward",
      "Demand for tea shifts rightward (increases at every price)",
      "Quantity demanded of tea falls",
      "Supply of coffee shifts left"
    ],
    correctAnswer: 1,
    explanation: "When coffee becomes expensive, consumers switch to cheaper tea, raising demand for tea at every price (positive cross-price elasticity).",
    speedTactic: "Substitutes: Price of A ↑ -> Demand for B ↑ (shifts RIGHT)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 44,
    text: "Which situation creates an EXCEPTIONAL (upward-sloping) demand curve where higher price actually increases quantity demanded?",
    options: [
      "Inferior Giffen staple foods (like basic garri/potatoes among very poor households) and Veblen ostentation/status goods",
      "Ordinary salt and matches",
      "Fresh tomatoes in harvest season",
      "Public electricity"
    ],
    correctAnswer: 0,
    explanation: "For Giffen goods, a steep price hike leaves poor households unable to afford meat, forcing them to buy MORE of the staple; for Veblen luxury prestige goods, high prices signal status.",
    speedTactic: "Abnormal upward demand = GIFFEN staple goods + VEBLEN luxury status goods + Fear of shortage!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 45,
    text: "When the price of a packet of biscuits increases from ₦200 to ₦240 (a 20% rise), quantity demanded falls from 500 to 450 packets (a 10% drop). Calculate the Price Elasticity of Demand (PED) magnitude.",
    options: ["0.2", "0.5 (inelastic)", "2.0 (elastic)", "1.0 (unitary)"],
    correctAnswer: 1,
    explanation: "|PED| = %ΔQd / %ΔP = 10% / 20% = 0.5. Because 0.5 < 1, demand is price inelastic.",
    speedTactic: "PED = %ΔQ ÷ %ΔP = (50/500) ÷ (40/200) = 10% ÷ 20% = 0.5 (<1 = Inelastic)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 46,
    text: "If demand for a product is PRICE ELASTIC (|PED| > 1), what should a firm do to INCREASE total sales revenue (TR = P × Q)?",
    options: [
      "Raise the price sharply",
      "Lower the price, because quantity demanded rises by a larger percentage than price falls",
      "Keep price unchanged and stop advertising",
      "Restrict output to zero"
    ],
    correctAnswer: 1,
    explanation: "When |PED| > 1, lowering price triggers a proportionally bigger surge in quantity sold, increasing Total Revenue. Raising price raises TR ONLY when demand is INELASTIC.",
    speedTactic: "Elastic (>1): Cut P to raise TR! Inelastic (<1): Raise P to raise TR! Unitary (=1): TR stays constant!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 47,
    text: "Which good has the MOST INELASTIC price elasticity of demand (|PED| close to zero)?",
    options: [
      "Designer wristwatches",
      "Life-saving insulin injections for diabetics or common table salt",
      "Luxury foreign holidays",
      "One particular brand of bottled soda"
    ],
    correctAnswer: 1,
    explanation: "Essentials with no close substitutes (insulin, salt) and tiny budget shares show very low price sensitivity (inelastic demand).",
    speedTactic: "No close substitutes + Necessity/Habit = INELASTIC (<1); Many substitutes + Luxury = ELASTIC (>1)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 48,
    text: "A consumer's monthly income rises from ₦100,000 to ₦120,000 (+20%), and her purchases of second-hand clothes drop from 10 to 8 items (−20%). What is the Income Elasticity of Demand (YED) and what type of good is this?",
    options: [
      "+1.0; luxury good",
      "−1.0; inferior good",
      "+0.5; normal necessity",
      "0.0; perfectly inelastic good"
    ],
    correctAnswer: 1,
    explanation: "YED = %ΔQd / %ΔY = (−20%) / (+20%) = −1.0. Negative income elasticity (YED < 0) defines an inferior good.",
    speedTactic: "YED < 0 = INFERIOR good; 0 < YED < 1 = Normal necessity; YED > 1 = LUXURY good!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 49,
    text: "If Cross-Price Elasticity of Demand (XED) between Good X and Good Y is +1.8, what is the relationship between X and Y?",
    options: [
      "Complementary goods",
      "Close substitutes",
      "Unrelated independent goods",
      "Inferior goods"
    ],
    correctAnswer: 1,
    explanation: "Positive XED (> 0) means rising price of Y increases demand for X—the hallmark of substitutes. Negative XED (< 0) indicates complements.",
    speedTactic: "XED POSITIVE (+): Substitutes; XED NEGATIVE (−): Complements; XED = 0: Unrelated!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 50,
    text: "Given linear market equations Qd = 100 − 2P and Qs = 20 + 2P, find the equilibrium price (P*) and equilibrium quantity (Q*).",
    options: [
      "P* = 15, Q* = 70",
      "P* = 20, Q* = 60",
      "P* = 25, Q* = 50",
      "P* = 40, Q* = 20"
    ],
    correctAnswer: 1,
    explanation: "At equilibrium, Qd = Qs: 100 − 2P = 20 + 2P -> 80 = 4P -> P* = 20. Substitute back: Q* = 100 − 2(20) = 60.",
    speedTactic: "Set Qd = Qs: 100 − 2P = 20 + 2P -> 4P = 80 -> P = 20, Q = 60!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 51,
    text: "Using the same market (Qd = 100 − 2P, Qs = 20 + 2P), what occurs if the government imposes a binding MAXIMUM PRICE CEILING of ₦15 (below the ₦20 equilibrium)?",
    options: [
      "Excess supply (surplus) of 20 units",
      "Excess demand (shortage) of 20 units (Qd = 70 vs Qs = 50)",
      "Market clears with zero queue",
      "Equilibrium price rises to ₦25"
    ],
    correctAnswer: 1,
    explanation: "At P = 15: Qd = 100 − 30 = 70, while Qs = 20 + 30 = 50 -> shortage = 70 − 50 = 20 units (leading to queues, rationing, or black markets).",
    speedTactic: "Effective Ceiling (max price BELOW Pe) -> SHORTAGE (Qd > Qs)! Effective Floor (min price ABOVE Pe) -> SURPLUS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 52,
    text: "Which consequence commonly results from a government setting a binding MINIMUM WAGE (price floor) ABOVE the market equilibrium wage for unskilled labour?",
    options: [
      "Acute shortage of workers",
      "A surplus of labour seeking work (unemployment) because labour supplied exceeds labour demanded",
      "Decrease in product prices",
      "Zero effect on employment"
    ],
    correctAnswer: 1,
    explanation: "Like an agricultural price floor, a minimum wage above equilibrium raises quantity of labour supplied while reducing firms' quantity of labour demanded, creating a labour surplus.",
    speedTactic: "Price FLOOR above equilibrium -> Excess supply (for crops = unsold surplus; for wages = unemployment)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 53,
    text: "What does a VERTICAL demand curve (parallel to the Price axis) represent?",
    options: [
      "Perfectly elastic demand (PED = ∞)",
      "Perfectly inelastic demand (PED = 0): quantity demanded stays fixed regardless of price",
      "Unitary elastic demand (PED = 1)",
      "Abnormal Giffen demand"
    ],
    correctAnswer: 1,
    explanation: "A vertical demand line shows zero quantity response to any price change (PED = 0); a horizontal demand line represents perfectly elastic demand (PED = ∞).",
    speedTactic: "Vertical = I (Perfectly Inelastic, PED=0); Horizontal = Flat/Elastic (Perfectly Elastic, PED=∞)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 54,
    text: "When a specific per-unit indirect tax (excise duty) is imposed on cigarettes whose demand is HIGHLY INELASTIC, who bears the greater burden (incidence) of the tax?",
    options: [
      "Producers pay 100% of the tax",
      "Consumers bear most of the tax via sharply higher retail prices",
      "Foreign tourists pay it",
      "Tax revenue falls to zero"
    ],
    correctAnswer: 1,
    explanation: "Whichever side of the market is LESS elastic bears the larger tax burden; since cigarette demand is inelastic, sellers pass most of the tax onto buyers.",
    speedTactic: "Tax incidence rule: The MORE INELASTIC side pays MORE of the tax (Inelastic Demand -> Consumer pays more)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 55,
    text: "Which factor causes a RIGHTWARD shift of the SUPPLY curve for maize?",
    options: [
      "A sharp rise in fertilizer and diesel prices",
      "Introduction of high-yielding drought-resistant seeds and good rainfall",
      "A new per-unit tax on maize farmers",
      "A fall in the market price of maize"
    ],
    correctAnswer: 1,
    explanation: "Lower production costs, better technology/seeds, favourable weather, and government subsidies increase supply at every price, shifting S rightward.",
    speedTactic: "Lower cost / Better tech / Good weather / Subsidy -> Supply shifts RIGHT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 56,
    text: "What is 'JOINT SUPPLY'?",
    options: [
      "Two factories merging together",
      "Goods necessarily produced together from a single production process (e.g., beef and leather hides, or palm oil and palm kernels)",
      "Goods demanded together like tea and sugar",
      "Government rationing of bread"
    ],
    correctAnswer: 1,
    explanation: "In joint supply, producing more beef automatically increases the supply of cowhides; similarly refining crude oil yields petrol, kerosene, and bitumen jointly.",
    speedTactic: "Joint SUPPLY = One source gives two products (Beef + Hide, Mutton + Wool); Joint DEMAND = Complements (Car + Petrol)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 57,
    text: "What is 'DERIVED DEMAND'?",
    options: [
      "Demand for two substitute soft drinks",
      "Demand for a factor of production or input (e.g., bricklayers, cement, teachers) arising not for its own sake but because of demand for the final product (houses, education)",
      "Demand that disappears when income rises",
      "Demand for free goods"
    ],
    correctAnswer: 1,
    explanation: "Firms hire carpenters and buy timber only because consumers demand furniture and houses—hence factor demand is derived from output demand.",
    speedTactic: "Derived demand = demand for inputs/labour driven by demand for final output (e.g., Builders wanted because Houses wanted)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 58,
    text: "What happens to equilibrium price and equilibrium quantity when DEMAND increases (shifts right) while SUPPLY remains unchanged?",
    options: [
      "Both equilibrium price and equilibrium quantity decrease",
      "Both equilibrium price and equilibrium quantity increase",
      "Price falls and quantity rises",
      "Price rises and quantity falls"
    ],
    correctAnswer: 1,
    explanation: "At the old equilibrium price, rightward demand shift creates temporary excess demand, bidding price up and inducing higher quantity supplied until a new higher P* and Q* settle.",
    speedTactic: "D ↑ (S fixed) -> P ↑ AND Q ↑; S ↑ (D fixed) -> P ↓ AND Q ↑!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 59,
    text: "What happens to equilibrium price and equilibrium quantity when SUPPLY increases (shifts right) while DEMAND remains unchanged?",
    options: [
      "Price rises and quantity falls",
      "Price falls and quantity rises",
      "Both price and quantity fall",
      "Both price and quantity rise"
    ],
    correctAnswer: 1,
    explanation: "Bumper harvests or technological cost drops shift supply rightward, creating surplus at the old price so price drops and equilibrium quantity expands.",
    speedTactic: "Supply shifts RIGHT -> P ↓ and Q ↑!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 60,
    text: "Why is the Price Elasticity of Supply (PES) of fresh agricultural crops (like tomatoes) usually INELASTIC in the short run compared with factory-made plastic buckets?",
    options: [
      "Tomatoes have infinite substitutes",
      "Agricultural crops depend on biological growing seasons and perishability, preventing instant output expansion when price spikes",
      "Farmers refuse higher profits",
      "Plastic buckets take 5 years to manufacture"
    ],
    correctAnswer: 1,
    explanation: "In the momentary/short run, harvested tomato supply is fixed by planting decisions months earlier and cannot be stored easily, making PES low (<1).",
    speedTactic: "Long gestation / perishable / zero spare stock (farm crops) = INELASTIC supply in short run!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 61,
    text: "Calculate the Price Elasticity of Supply (PES) if price rises from ₦50 to ₦75 (+50%) and quantity supplied increases from 200 to 350 units (+75%).",
    options: ["0.67", "1.5 (elastic)", "1.0", "2.5"],
    correctAnswer: 1,
    explanation: "PES = %ΔQs / %ΔP = [(150/200)×100] / [(25/50)×100] = 75% / 50% = 1.5.",
    speedTactic: "PES = %ΔQs ÷ %ΔP = 75% ÷ 50% = 1.5 (>1 = Elastic)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 62,
    text: "What is 'CONSUMER SURPLUS' on a standard demand-and-supply diagram?",
    options: [
      "Unsold stock sitting in a warehouse",
      "The extra benefit (area below the demand curve and above the market price) consumers enjoy because they were willing to pay more than the actual equilibrium price",
      "Total revenue minus fixed cost",
      "Government budget surplus"
    ],
    correctAnswer: 1,
    explanation: "If a buyer values a bottle of water at ₦500 but buys it at the ₦200 market price, she gains ₦300 of consumer surplus; summing across all units gives the triangle under D above P*.",
    speedTactic: "Consumer Surplus = Willingness to Pay − Actual Price Paid (triangle under D above P*)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 63,
    text: "What is 'COMPOSITE DEMAND'?",
    options: [
      "Demand for a single good that has SEVERAL competing alternative uses (e.g., crude oil for petrol/plastics/power, or steel for cars/bridges/ships)",
      "Demand for goods consumed together",
      "Demand for one brand of milk",
      "Aggregate demand for exports only"
    ],
    correctAnswer: 0,
    explanation: "When a commodity like milk (cheese, butter, drinking milk) or electricity serves multiple uses, higher demand in one use raises its price for all uses.",
    speedTactic: "Composite demand = ONE good with MANY uses (Milk -> butter/cheese/yogurt; Steel -> cars/buildings)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 64,
    text: "If demand is UNITARY ELASTIC (|PED| = 1) along a rectangular hyperbola demand curve, what happens to total expenditure (P × Q) when price rises by 10%?",
    options: [
      "Total expenditure rises by 10%",
      "Total expenditure falls by 10%",
      "Total expenditure remains completely unchanged",
      "Total expenditure doubles"
    ],
    correctAnswer: 2,
    explanation: "At |PED| = 1, the percentage rise in P is exactly offset by an equal percentage drop in Q, keeping P × Q constant.",
    speedTactic: "Unitary elastic (PED = 1) -> rectangular hyperbola -> P × Q is ALWAYS CONSTANT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 65,
    text: "Why is a supply curve usually backward-bending for INDIVIDUAL LABOUR HOURS at very high wage rates?",
    options: [
      "Workers hate earning higher wages",
      "Above a high target income, the income effect outweighs the substitution effect—workers prefer more leisure time over extra overtime hours",
      "Governments ban overtime at high wages",
      "Firms fire all workers when productivity rises"
    ],
    correctAnswer: 1,
    explanation: "Initially higher wages tempt workers to substitute work for leisure; once income is very high, workers 'buy' more leisure by working fewer hours.",
    speedTactic: "Backward-bending labour supply = high wages -> Income effect beats Substitution effect -> choose LEISURE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 66,
    text: "Using the MIDPOINT (arc) elasticity formula, calculate PED when price falls from ₦10 to ₦8 and quantity rises from 40 to 60 units.",
    options: ["1.0", "1.8", "2.25", "0.55"],
    correctAnswer: 1,
    explanation: "%ΔQ (midpoint) = (60−40)/50 = 20/50 = 0.40 (40%). %ΔP (midpoint) = (8−10)/9 = −2/9 ≈ −0.2222. |PED| = 0.40 / (2/9) = 0.40 × 4.5 = 1.8.",
    speedTactic: "Midpoint PED = [(ΔQ/avgQ)] ÷ [(ΔP/avgP)] = (20/50) ÷ (2/9) = 0.4 × 4.5 = 1.8!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 67,
    text: "How does a LINEAR downward-sloping demand curve's price elasticity vary as you move DOWNWARD from the vertical price intercept toward the horizontal quantity axis?",
    options: [
      "Elasticity is constant along the whole straight line",
      "Elasticity falls continuously from ∞ at the price axis, through 1 at the exact midpoint, down to 0 at the quantity axis",
      "Elasticity rises from 0 to ∞",
      "It is always less than 1"
    ],
    correctAnswer: 1,
    explanation: "Although slope ΔP/ΔQ is constant on a straight line, P/Q decreases continuously moving downward: PED > 1 on the upper half, = 1 at the midpoint, and < 1 on the lower half.",
    speedTactic: "Straight demand line: Top half = ELASTIC (>1) | Midpoint = UNITARY (=1) | Bottom half = INELASTIC (<1)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 68,
    text: "What happens to the equilibrium price and quantity of a good if BOTH Demand increases AND Supply decreases simultaneously?",
    options: [
      "Equilibrium price definitely rises; change in equilibrium quantity is indeterminate without magnitudes",
      "Equilibrium price definitely falls",
      "Equilibrium quantity definitely doubles",
      "Both price and quantity definitely fall"
    ],
    correctAnswer: 0,
    explanation: "Higher demand pushes P up, and lower supply also pushes P up—so P definitely rises! However, demand pulls Q up while supply pulls Q down, leaving net Q ambiguous.",
    speedTactic: "D ↑ + S ↓: BOTH push Price UP (certain!), opposite effects on Q (ambiguous)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 69,
    text: "Which market situation exists at any price strictly ABOVE the market equilibrium price (P > Pe)?",
    options: [
      "Excess demand (shortage) driving price upward",
      "Excess supply (surplus) putting downward pressure on price",
      "Market clearing equilibrium",
      "Black market queues by buyers"
    ],
    correctAnswer: 1,
    explanation: "Above equilibrium price, sellers want to supply more than buyers want to buy (Qs > Qd), creating unsold surpluses that push sellers to cut prices back toward Pe.",
    speedTactic: "Price ABOVE Pe -> Qs > Qd -> SURPLUS -> price pushed DOWN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 70,
    text: "If two commodities are in COMPETITIVE SUPPLY (such as maize and cassava competing for the same farmland), what happens when the price of maize rises sharply?",
    options: [
      "Farmers plant more cassava too",
      "Farmers switch acreage to maize, causing the supply curve of cassava to shift leftward",
      "Demand for cassava turns negative",
      "Both supplies double"
    ],
    correctAnswer: 1,
    explanation: "In competitive supply, producing more of one crop withdraws shared land/labour from the other, reducing the competing crop's supply.",
    speedTactic: "Competitive supply = compete for same land/inputs -> Price of Maize ↑ -> Supply of Cassava ↓!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 71,
    text: "Which demand factor causes the demand curve for umbrellas in Lagos to shift sharply rightward in June compared with January?",
    options: [
      "Change in consumer income",
      "Seasonal weather conditions (rainy season changing tastes/needs)",
      "Fall in price of umbrellas",
      "Increase in plastic tariffs"
    ],
    correctAnswer: 1,
    explanation: "Seasonal climate changes shift demand outward for rain gear at every price during wet months.",
    speedTactic: "Rainy season boosts umbrella demand at every price -> RIGHTWARD demand shift!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 72,
    text: "When a straight-line supply curve passes directly through the ORIGIN (0,0), what is its Price Elasticity of Supply (PES) at every point along the line?",
    options: ["0", "Less than 1", "Exactly 1 (unitary elastic)", "Infinity"],
    correctAnswer: 2,
    explanation: "Any straight-line supply curve starting from the origin has constant ratio Q/P equal to slope ΔQ/ΔP, yielding PES = (ΔQ/ΔP)(P/Q) = 1 everywhere.",
    speedTactic: "Linear Supply Geometry Trick: Cuts P-axis -> PES > 1; Passes ORIGIN -> PES = 1; Cuts Q-axis -> PES < 1!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 73,
    text: "How does a government SUBSIDY paid to rice farmers affect the rice market equilibrium?",
    options: [
      "Supply shifts left; price rises and quantity falls",
      "Supply shifts right (downward by subsidy amount); equilibrium price falls and quantity increases",
      "Demand shifts left",
      "No change in quantity"
    ],
    correctAnswer: 1,
    explanation: "A per-unit subsidy lowers farmers' marginal cost, shifting the supply curve rightward so consumers enjoy a lower price and higher output.",
    speedTactic: "Subsidy -> lowers cost -> S shifts RIGHT -> P ↓, Q ↑! (Opposite of indirect tax!)",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 74,
    text: "Which statement explains why the market demand curve is derived by summing individual demand curves HORIZONTALLY?",
    options: [
      "Because prices are added together for each consumer",
      "Because at each given market price, total market quantity demanded equals the sum of all individual buyers' quantities demanded",
      "Because supply equals zero",
      "Because income is divided equally"
    ],
    correctAnswer: 1,
    explanation: "At any price P, Q_market(P) = q₁(P) + q₂(P) + ... + qₙ(P), which adds along the horizontal quantity axis.",
    speedTactic: "Market Demand = HORIZONTAL sum of individual quantities at each price!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 75,
    text: "What is 'SPECULATIVE DEMAND' (an exception to the law of demand)?",
    options: [
      "Buying less when prices rise",
      "Buying MORE of an asset/commodity (e.g., shares, land, foreign currency) when its price starts rising because buyers expect prices to rise even higher soon",
      "Buying salt at fixed prices",
      "Government stockpiling grain"
    ],
    correctAnswer: 1,
    explanation: "In stock or currency markets, rising prices trigger expectations of further appreciation, causing speculators to demand larger quantities at higher prices.",
    speedTactic: "Expecting even higher prices tomorrow -> buy MORE today as price rises = SPECULATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 76,
    text: "A firm raises its product price by 15% and discovers its total revenue stays EXACTLY the same. What is the price elasticity of demand?",
    options: ["0 (perfectly inelastic)", "0.5 (inelastic)", "1.0 (unitary elastic)", "2.5 (elastic)"],
    correctAnswer: 2,
    explanation: "By the total-revenue test, only unitary elasticity (|PED| = 1) keeps TR = P × Q unchanged when price changes.",
    speedTactic: "TR unchanged when P changes -> |PED| = 1 (Unitary)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 77,
    text: "Given market demand Qd = 60 − 3P and supply Qs = 10 + 2P, calculate the Total Revenue earned by sellers at equilibrium.",
    options: ["₦100", "₦240", "₦300", "₦600"],
    correctAnswer: 2,
    explanation: "60 − 3P = 10 + 2P -> 50 = 5P -> P* = 10. Q* = 60 − 3(10) = 30. Total Revenue = P* × Q* = 10 × 30 = ₦300.",
    speedTactic: "Find P* (10) & Q* (30) -> Multiply P* × Q* = ₦300!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 78,
    text: "Why is 'Producer Surplus' represented graphically by the area ABOVE the supply curve and BELOW the equilibrium market price?",
    options: [
      "Because it measures total tax paid",
      "Because the supply curve shows the minimum marginal price producers were willing to accept, and they receive the higher equilibrium price P* on all prior units",
      "Because fixed costs are always zero",
      "Because consumers pay less than cost"
    ],
    correctAnswer: 1,
    explanation: "Every intra-marginal unit costs less to supply than P*, so the difference between P* and the supply curve is net producer surplus.",
    speedTactic: "Producer Surplus = Actual Price received (P*) − Minimum acceptable cost (above S, below P*)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 79,
    text: "Which factor makes the demand for a good MORE PRICE ELASTIC over a 5-year period than over 1 week?",
    options: [
      "Habits strengthen over 5 years",
      "Time horizon: over longer periods consumers discover substitutes and adjust consumption habits (e.g., buying fuel-efficient cars when petrol rises)",
      "Incomes fall to zero in 5 years",
      "Supply curves become vertical"
    ],
    correctAnswer: 1,
    explanation: "In the short run buyers are locked into existing appliances and routines; over time they substitute alternatives, increasing |PED|.",
    speedTactic: "Longer time horizon = MORE time to find substitutes = HIGHER elasticity (both PED & PES)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 80,
    text: "What does a Cobweb model in agricultural economics explain?",
    options: [
      "How banks print currency",
      "Cyclical price and output fluctuations in farming caused by a one-season production lag between planting decisions (based on last season's price) and harvest",
      "Monopoly pricing of electricity",
      "Tariffs on imported textiles"
    ],
    correctAnswer: 1,
    explanation: "When high prices this year prompt farmers to overplant for next year, next year's bumper harvest crashes prices, causing underplanting the year after—creating cobweb price cycles.",
    speedTactic: "Cobweb theorem = farm price cycles caused by PLANTING-TO-HARVEST TIME LAG!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  }
];
