import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Cost, Revenue & Market Structures';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic05: Question[] = [
  {
    id: 161,
    text: "A bakery pays ₦100,000 monthly rent for its shop (even if zero loaves are baked) and spends ₦300 per loaf on flour, yeast, and power. At 500 loaves, what are Total Fixed Cost (TFC), Total Variable Cost (TVC), and Total Cost (TC)?",
    options: [
      "TFC = ₦100,000; TVC = ₦150,000; TC = ₦250,000",
      "TFC = ₦150,000; TVC = ₦100,000; TC = ₦250,000",
      "TFC = ₦100,000; TVC = ₦300; TC = ₦100,300",
      "TFC = ₦0; TVC = ₦150,000; TC = ₦150,000"
    ],
    correctAnswer: 0,
    explanation: "TFC = ₦100,000 (independent of output); TVC = 500 × ₦300 = ₦150,000; TC = TFC + TVC = ₦250,000.",
    speedTactic: "TC = TFC + TVC; TFC stays flat even at Q = 0!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 162,
    text: "What shape does the Average Fixed Cost (AFC = TFC / Q) curve ALWAYS have as output Q increases continuously?",
    options: [
      "A horizontal straight line",
      "A U-shaped curve",
      "A continuously downward-sloping rectangular hyperbola approaching zero without ever touching the Q-axis",
      "An upward-sloping line"
    ],
    correctAnswer: 2,
    explanation: "Because constant TFC is spread over more and more units ('spreading the overhead'), AFC falls steadily as Q grows.",
    speedTactic: "AFC = TFC/Q -> falls forever toward 0 (rectangular hyperbola); AC, AVC, MC = U-shaped!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 163,
    text: "At what point does the Marginal Cost (MC) curve ALWAYS intersect the Average Total Cost (ATC/AC) and Average Variable Cost (AVC) curves?",
    options: [
      "At their maximum points",
      "At their exact MINIMUM (lowest) points from below",
      "At zero output",
      "Where MC equals zero"
    ],
    correctAnswer: 1,
    explanation: "Whenever MC < AC, the extra unit lowers the average; whenever MC > AC, it pulls the average up—so MC cuts both AVC and AC from below right at their minimum points.",
    speedTactic: "MC cuts AVC and AC from BELOW at their exact MINIMUM points!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 164,
    text: "Which universal profit-maximization rule applies to EVERY firm in ANY market structure (whether perfect competition or monopoly)?",
    options: [
      "Maximize Total Revenue (MR = 0)",
      "Produce the output where Marginal Cost equals Marginal Revenue (MC = MR) with MC rising through MR",
      "Minimize Average Fixed Cost",
      "Set Total Cost equal to Total Revenue"
    ],
    correctAnswer: 1,
    explanation: "If MR > MC, producing one more unit adds more to revenue than cost, increasing profit; if MC > MR, it cuts profit. Thus profit peaks where MC = MR (and MC cuts MR from below).",
    speedTactic: "Profit Maximization ALWAYS = MC = MR (with MC rising)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 165,
    text: "In PERFECT COMPETITION, why is an individual firm called a 'PRICE TAKER' and why is its demand curve perfectly horizontal (P = AR = MR)?",
    options: [
      "Because it holds a patent on the product",
      "Because thousands of tiny firms sell identical homogeneous products, so any single firm raising its price loses 100% of buyers",
      "Because the government sets all wages",
      "Because transport costs are infinite"
    ],
    correctAnswer: 1,
    explanation: "With identical products, perfect information, and tiny market share per firm, the firm takes the market price as given and can sell any output at that price, making P = AR = MR.",
    speedTactic: "Perfect Competition firm: Horizontal D -> P = AR = MR (Price Taker)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 166,
    text: "In the LONG RUN, why can firms in PERFECT COMPETITION earn ONLY normal profits (P = minimum LAC) and NOT persistent supernormal profits?",
    options: [
      "Because the government confiscates all supernormal profits",
      "Because freedom of entry allows new firms to enter whenever supernormal profits exist, shifting industry supply right and driving price down until P = minimum AC",
      "Because variable costs become infinite",
      "Because consumers stop buying in the long run"
    ],
    correctAnswer: 1,
    explanation: "Zero barriers to entry/exit eliminate long-run abnormal profits or losses, leaving surviving firms at the break-even minimum of LAC (normal profit = opportunity cost of entrepreneur).",
    speedTactic: "Free entry/exit -> Long-run Perfect Competition = NORMAL PROFIT ONLY (P = min LAC)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 167,
    text: "In the short run, when should a competitive firm temporarily SHUT DOWN production immediately rather than keep operating at a loss?",
    options: [
      "Whenever Price falls below Average Total Cost (P < ATC)",
      "Whenever Price falls below minimum Average Variable Cost (P < AVC)",
      "Whenever Marginal Cost rises",
      "Whenever Fixed Cost is positive"
    ],
    correctAnswer: 1,
    explanation: "If P > AVC (even if P < ATC), each unit covers its variable cost and contributes something toward unavoidable fixed rent; if P < AVC, operating loses even more money than shutting down.",
    speedTactic: "Short-run Shutdown Point: P < min AVC (if AVC < P < ATC, keep running to cover part of Fixed Cost)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 168,
    text: "How does a MONOPOLIST's Marginal Revenue (MR) curve relate to its downward-sloping Average Revenue (AR = Demand) curve?",
    options: [
      "MR lies above AR everywhere",
      "MR equals AR everywhere",
      "MR lies BELOW AR at every positive output (with twice the negative slope of a linear demand curve)",
      "MR is always vertical"
    ],
    correctAnswer: 2,
    explanation: "To sell one extra unit, a single-price monopolist must cut price not only on that unit but on all prior units too, making MR < P (= AR).",
    speedTactic: "Downward Demand (Monopoly/Monopolistic Comp): MR lies BELOW AR (cuts Q-axis at HALF the distance of AR)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 169,
    text: "Which three conditions are strictly required for a monopolist to practice profitable PRICE DISCRIMINATION (charging different prices for the same good, e.g., student vs adult cinema tickets)?",
    options: [
      "Perfect competition, identical elasticities, and free resale",
      "Monopoly power (downward demand), ability to separate markets (preventing cheap resale/arbitrage), and DIFFERENT price elasticities of demand across buyer groups",
      "Equal incomes across all buyers",
      "Government price ceilings"
    ],
    correctAnswer: 1,
    explanation: "The seller charges higher prices to the inelastic segment (business travellers) and lower prices to the elastic segment (students) while preventing students from reselling to executives.",
    speedTactic: "Price Discrimination needs: 1. Market power + 2. No resale + 3. Different Elasticities (higher P for inelastic)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 170,
    text: "What distinguishes MONOPOLISTIC COMPETITION (e.g., hair salons, restaurants, sachet water brands) from Perfect Competition?",
    options: [
      "High legal barriers blocking all new firms",
      "PRODUCT DIFFERENTIATION (branding, packaging, quality, location) giving each firm a slightly downward-sloping demand curve alongside free entry/exit",
      "Only one single seller in the entire country",
      "Identical homogeneous wheat"
    ],
    correctAnswer: 1,
    explanation: "Monopolistic competition combines many sellers and free long-run entry (so long-run profits fall to normal) with product differentiation and heavy non-price competition (advertising).",
    speedTactic: "Monopolistic Competition = Many sellers + Free entry + PRODUCT DIFFERENTIATION (brands/ads)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 171,
    text: "Which market structure consists of a FEW dominant large firms whose pricing and output decisions are mutually interdependent (e.g., mobile telecom networks or cement giants)?",
    options: ["Perfect competition", "Monopoly", "Oligopoly", "Monopsony"],
    correctAnswer: 2,
    explanation: "In oligopoly, each firm's profit depends heavily on how its few rivals react—producing price rigidity (kinked demand), non-price advertising wars, or formal cartels (e.g., OPEC).",
    speedTactic: "FEW dominant firms + Mutual Interdependence + Cartels/Price rigidity = OLIGOPOLY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 172,
    text: "What is a 'NATURAL MONOPOLY' (e.g., regional water pipes or electricity transmission grid)?",
    options: [
      "A monopoly created by selling natural flowers",
      "An industry where huge fixed infrastructure costs cause Long-Run Average Cost to keep falling across the entire market demand, so ONE single firm supplies at lower cost than two or more competitors",
      "A firm selling crude oil",
      "A perfectly competitive farm"
    ],
    correctAnswer: 1,
    explanation: "Duplicating water mains or power grids wastes massive capital; one regulated monopoly achieves lowest unit cost due to continuous technical economies of scale.",
    speedTactic: "Falling LRAC across whole market (water/rail/power grid) = NATURAL MONOPOLY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 173,
    text: "At Q = 10 units, a firm's Total Cost is ₦400; at Q = 11 units, Total Cost rises to ₦455. What is the Marginal Cost (MC) of the 11th unit?",
    options: ["₦40", "₦41.36", "₦55", "₦455"],
    correctAnswer: 2,
    explanation: "MC₁₁ = TC₁₁ − TC₁₀ = ₦455 − ₦400 = ₦55.",
    speedTactic: "MC = ΔTC / ΔQ = 455 − 400 = ₦55!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 174,
    text: "What is the key difference between ACCOUNTING PROFIT and ECONOMIC PROFIT?",
    options: [
      "Accounting profit subtracts ONLY explicit money outlays; Economic profit subtracts BOTH explicit costs AND implicit opportunity costs (e.g., owner's foregone salary/rent = normal profit)",
      "Economic profit is always bigger than accounting profit",
      "Accounting profit ignores variable costs",
      "Both equal zero under monopoly"
    ],
    correctAnswer: 0,
    explanation: "Normal profit is the minimum return needed to keep an entrepreneur from leaving for her next best alternative. Zero economic profit still means positive accounting profit (normal profit)!",
    speedTactic: "Economic Profit = Revenue − (Explicit + Implicit costs); Zero Economic Profit = Normal Accounting Profit!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 175,
    text: "In a market where there is ONLY ONE BUYER (for example, a single large mining company hiring all workers in a remote town), what is this buyer-side market structure called?",
    options: ["Monopoly", "Monopsony", "Duopoly", "Oligopoly"],
    correctAnswer: 1,
    explanation: "Monopoly = single seller; Monopsony = single buyer (exercising downward wage/price power); Duopoly = two sellers.",
    speedTactic: "1 Seller = MonoPOLY; 1 Buyer = MonoPSONY; 2 Sellers = DUOPOLY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 176,
    text: "Which type of Cartel agreement (like OPEC in crude oil) attempts to maximize joint industry profits among oligopolists?",
    options: [
      "Cutting prices endlessly until P = MC",
      "Colluding openly or tacitly to restrict collective output (quotas) and hold market price above competitive levels",
      "Giving products away free",
      "Removing all barriers to entry"
    ],
    correctAnswer: 1,
    explanation: "A cartel coordinates member production quotas so the group behaves like a joint monopolist, though members face temptation to cheat on quotas.",
    speedTactic: "Cartel (OPEC) = Collusive Oligopoly fixing QUOTAS to keep price high!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 177,
    text: "If Total Revenue increases from ₦1,200 (at 10 units) to ₦1,320 (at 12 units), what is the Marginal Revenue per unit between 10 and 12 units?",
    options: ["₦120", "₦60", "₦110", "₦132"],
    correctAnswer: 1,
    explanation: "MR = ΔTR / ΔQ = (1320 − 1200) / (12 − 10) = 120 / 2 = ₦60.",
    speedTactic: "Watch ΔQ = 2! MR = ΔTR ÷ ΔQ = 120 ÷ 2 = ₦60!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 178,
    text: "Why does the KINKED DEMAND CURVE model explain price rigidity (sticky prices) in non-collusive oligopoly?",
    options: [
      "Rivals match price INCREASES immediately but ignore cuts",
      "Rivals IGNORE a firm's price hike (making demand elastic above current price) but MATCH any price cut (making demand inelastic below current price), creating a vertical gap in MR",
      "Oligopolists never calculate costs",
      "Marginal cost is always zero"
    ],
    correctAnswer: 1,
    explanation: "Neither raising price (losing customers to rivals) nor cutting price (sparking a destructive price war) pays off; the kink leaves a discontinuous MR gap so MC can shift without changing P*.",
    speedTactic: "Kinked demand: Rivals MATCH price cuts, IGNORE hikes -> vertical gap in MR -> sticky price!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 179,
    text: "Which barrier to entry protects a pharmaceutical company's monopoly over a newly invented medicine for 20 years?",
    options: [
      "Lack of advertising",
      "Legal patent protection granting exclusive production rights",
      "Horizontal demand curve",
      "Low fixed costs"
    ],
    correctAnswer: 1,
    explanation: "Patents, copyrights, exclusive ownership of scarce raw minerals, massive economies of scale, and state franchises legally/economically block rival entry.",
    speedTactic: "Monopoly barriers = Patents, State franchise, Control of key raw material, Huge Economies of Scale!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 180,
    text: "Why is Total Revenue (TR) maximized when Marginal Revenue equals ZERO (MR = 0), rather than at MC = MR?",
    options: [
      "Because fixed costs become zero",
      "Because each unit sold while MR > 0 adds to TR, whereas MR < 0 reduces TR—so TR peaks where MR = 0 (at |PED| = 1)",
      "Because costs are negative",
      "Because Average Revenue is zero"
    ],
    correctAnswer: 1,
    explanation: "Revenue maximization (MR = 0) ignores costs and pushes sales up to the unitary-elastic midpoint; profit maximization stops earlier where MC = MR (as long as MC > 0).",
    speedTactic: "Max PROFIT = (MC = MR); Max REVENUE = (MR = 0, where |PED| = 1)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 181,
    text: "In a firm's cost schedule, if Average Total Cost (ATC) is ₦50 and Average Variable Cost (AVC) is ₦35 at Q = 20 units, what is Total Fixed Cost (TFC)?",
    options: ["₦15", "₦300", "₦700", "₦1,000"],
    correctAnswer: 1,
    explanation: "AFC = ATC − AVC = 50 − 35 = ₦15 per unit. Therefore TFC = AFC × Q = 15 × 20 = ₦300.",
    speedTactic: "AFC = AC − AVC = 50 − 35 = 15; TFC = 15 × 20 = ₦300!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 182,
    text: "Why does the vertical gap between the ATC curve and the AVC curve grow narrower and narrower as output Q increases?",
    options: [
      "Because Marginal Cost becomes negative",
      "Because that vertical gap equals Average Fixed Cost (AFC = ATC − AVC), which falls steadily as Q rises",
      "Because Variable Cost shrinks to zero",
      "Because rent increases with output"
    ],
    correctAnswer: 1,
    explanation: "Since ATC = AVC + AFC, the vertical distance between ATC and AVC is AFC, which shrinks continuously as fixed costs spread over larger output.",
    speedTactic: "Gap between AC & AVC = AFC -> shrinks steadily as Q increases!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 183,
    text: "Which inefficiency characterizes an unregulated MONOPOLY compared with Perfect Competition under identical cost conditions?",
    options: [
      "Monopoly produces MORE output at a LOWER price",
      "Monopoly restricts output below the socially efficient level (P > MC) and charges a higher price, creating a deadweight welfare loss",
      "Monopoly earns zero profit in both short and long run",
      "Monopoly always operates at minimum LAC"
    ],
    correctAnswer: 1,
    explanation: "Because a monopolist raises price above marginal cost (P > MC) and restricts output, mutually beneficial trades are lost (deadweight loss).",
    speedTactic: "Monopoly vs Perfect Comp: Higher Price + Lower Output + P > MC (allocatively inefficient)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 184,
    text: "What is the 'LONG-RUN AVERAGE COST (LRAC) ENVELOPE CURVE'?",
    options: [
      "The sum of all marginal costs",
      "A smooth U-shaped curve tangent to the underside of all possible short-run average cost (SRAC) curves, showing the lowest unit cost for each output when plant size can vary",
      "A straight line through the origin",
      "The total fixed cost line"
    ],
    correctAnswer: 1,
    explanation: "In the long run a firm chooses whichever factory size (SRAC curve) minimizes unit cost; its downward portion reflects economies of scale and upward portion diseconomies of scale.",
    speedTactic: "LRAC = 'Envelope / Planning curve' wrapping the bottom of all SRAC curves!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 185,
    text: "In a firm producing Q = 100 units at price P = ₦25 with Average Total Cost ATC = ₦18, what is the firm's total economic profit?",
    options: ["₦700", "₦1,800", "₦2,500", "₦7"],
    correctAnswer: 0,
    explanation: "Profit per unit = P − ATC = 25 − 18 = ₦7. Total profit = 7 × 100 = ₦700 (or TR 2,500 − TC 1,800 = ₦700).",
    speedTactic: "Total Profit = (P − ATC) × Q = (25 − 18) × 100 = ₦700!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 186,
    text: "Why is Average Revenue (AR = TR / Q) ALWAYS identical to the Market Price (P) for a single-price firm?",
    options: [
      "Because TR = P × Q, dividing TR by Q always leaves P",
      "Because fixed cost is zero",
      "Because marginal cost equals price",
      "Because demand is vertical"
    ],
    correctAnswer: 0,
    explanation: "AR = (P × Q) / Q = P, which is why the Average Revenue curve IS the firm's demand curve.",
    speedTactic: "AR = (P × Q) ÷ Q = P ALWAYS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 187,
    text: "Which type of cost does NOT enter into Marginal Cost (MC) calculations in the short run?",
    options: ["Raw material cost", "Hourly production wages", "Fixed cost (like annual building rent)", "Electricity per machine-hour"],
    correctAnswer: 2,
    explanation: "Since TFC does not change when output changes by 1 unit (ΔTFC = 0), MC = ΔTC/ΔQ = ΔTVC/ΔQ—fixed costs have zero effect on MC!",
    speedTactic: "Fixed costs do NOT change with output -> ZERO effect on Marginal Cost (MC)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 188,
    text: "What is the 'SHORT-RUN SUPPLY CURVE' of a perfectly competitive firm?",
    options: [
      "Its entire Average Total Cost curve",
      "The rising portion of its Marginal Cost (MC) curve lying AT OR ABOVE the minimum of Average Variable Cost (AVC)",
      "Its Average Fixed Cost curve",
      "A vertical line at zero output"
    ],
    correctAnswer: 1,
    explanation: "Because a competitive firm chooses Q where P = MC (provided P ≥ min AVC to avoid shutting down), its MC curve above min AVC traces how much it supplies at every price.",
    speedTactic: "Competitive Firm Supply Curve = MC curve ABOVE min AVC!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 189,
    text: "Which government tool is most effective for curbing abuse of market power by a private NATURAL MONOPOLY without breaking its economies of scale?",
    options: [
      "Banning the product completely",
      "Public regulation / price capping (e.g., setting P closer to AC or MC) or public ownership",
      "Doubling import tariffs",
      "Forcing 50 tiny firms to dig duplicate water pipes"
    ],
    correctAnswer: 1,
    explanation: "Breaking up a natural monopoly destroys economies of scale; regulatory commissions instead cap tariffs and enforce quality standards.",
    speedTactic: "Natural Monopoly fix = Price/Quality REGULATION (keep 1 low-cost network, cap prices)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 190,
    text: "Which long-run outcome distinguishes MONOPOLISTIC COMPETITION from Perfect Competition?",
    options: [
      "Monopolistic competitors earn huge permanent supernormal profits",
      "Both earn zero economic (normal) profit in the long run, but monopolistic competition stops to the LEFT of minimum LAC, leaving 'excess capacity'",
      "Perfect competitors advertise heavily on TV",
      "Monopolistic competitors sell identical unbranded salt"
    ],
    correctAnswer: 1,
    explanation: "Because a monopolistic competitor faces a downward-sloping demand curve tangent to LAC on its falling portion, equilibrium output is smaller than minimum-cost capacity (excess capacity).",
    speedTactic: "Long-run Monopolistic Competition = Normal profit (D tangent to falling LAC) + EXCESS CAPACITY!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 191,
    text: "What is 'NORMAL PROFIT' in Economics?",
    options: [
      "A 50% markup on sales",
      "The minimum return required to keep the entrepreneur's time and capital in the current business (equal to implicit opportunity cost, already included inside Economic Total Cost)",
      "Windfall monopoly gains",
      "Gross revenue before paying rent"
    ],
    correctAnswer: 1,
    explanation: "When TR = Economic TC (where Economic TC includes the entrepreneur's minimum acceptable return), the firm makes normal profit; anything above that is supernormal (economic) profit.",
    speedTactic: "Normal profit = minimum stay-in-business return (= zero economic profit)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 192,
    text: "Why is 'ADVERTISING' virtually absent in Perfect Competition (e.g., an individual garri seller in an open market) yet massive in Monopolistic Competition and Oligopoly?",
    options: [
      "Garri sellers cannot afford radio",
      "With homogeneous identical goods and horizontal demand, an individual farmer can already sell all she grows at market price—ads would only benefit rivals too",
      "Advertising is illegal in agriculture",
      "Perfect competitors sell luxury perfumes"
    ],
    correctAnswer: 1,
    explanation: "Competitive sellers already sell unlimited output at P* without persuading buyers, whereas differentiated brands (telecoms, sodas, soaps) rely on persuasive ads to shift brand demand rightward.",
    speedTactic: "Homogeneous goods -> zero brand ads (Perfect Comp); Differentiated brands -> heavy ads (Monop. Comp/Oligopoly)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 193,
    text: "Suppose a firm's Total Fixed Cost is ₦1,000 and its Marginal Cost is constant at ₦20 per unit. What is its Total Cost at Q = 50 units?",
    options: ["₦1,020", "₦1,500", "₦2,000", "₦5,000"],
    correctAnswer: 2,
    explanation: "With constant MC = ₦20, TVC = 20 × 50 = ₦1,000. TC = TFC + TVC = 1,000 + 1,000 = ₦2,000.",
    speedTactic: "TC = 1,000 + (20 × 50) = 1,000 + 1,000 = ₦2,000!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 194,
    text: "What happens when an economist says a firm is operating at its 'BREAK-EVEN POINT' (zero supernormal profit)?",
    options: [
      "Total Revenue equals Total Cost (TR = TC, so P = ATC)",
      "Total Revenue equals zero",
      "Fixed Cost equals Variable Cost",
      "Price falls below Average Variable Cost"
    ],
    correctAnswer: 0,
    explanation: "At break-even, Total Revenue covers all explicit and implicit costs (TR = TC), meaning P = ATC and economic profit is zero (earning normal profit).",
    speedTactic: "Break-Even = TR = TC (or P = ATC) -> Normal profit!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 195,
    text: "Which condition makes a firm's Marginal Cost curve rise steeply after a few units of output?",
    options: [
      "Falling wages",
      "The Law of Diminishing Marginal Returns: as Marginal Product falls, each extra unit requires more variable labour hours, pushing Marginal Cost upward",
      "Increasing economies of scale",
      "Zero variable costs"
    ],
    correctAnswer: 1,
    explanation: "MC = wage / MP_L. Therefore MC is the mirror image of Marginal Product—when MP peaks and falls, MC bottoms out and rises!",
    speedTactic: "MC = w / MP -> MP rises means MC falls; MP falls (diminishing returns) means MC RISES!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 196,
    text: "What is 'DUMPING' in international monopoly pricing?",
    options: [
      "Throwing spoilt fish into the ocean",
      "A monopolist selling a product in a foreign export market at a LOWER price than in its protected domestic market (or below domestic AC)",
      "Raising domestic wages",
      "Building a local warehouse"
    ],
    correctAnswer: 1,
    explanation: "When domestic demand is inelastic (protected by tariffs) and foreign demand is elastic, a price-discriminating firm sells cheaper abroad to capture share or clear excess stock.",
    speedTactic: "Dumping = selling cheaper ABROAD than at HOME (international price discrimination)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 197,
    text: "If a single-price monopolist has MC = 20 and sells where demand gives P = 50 − 2Q (so MR = 50 − 4Q), find its profit-maximizing output Q* and price P*.",
    options: [
      "Q* = 15, P* = 20",
      "Q* = 7.5, P* = 35",
      "Q* = 10, P* = 30",
      "Q* = 25, P* = 50"
    ],
    correctAnswer: 1,
    explanation: "Set MR = MC: 50 − 4Q = 20 -> 4Q = 30 -> Q* = 7.5. Always read Price off the DEMAND curve (NOT MR!): P* = 50 − 2(7.5) = 35.",
    speedTactic: "1. Set MR = MC -> Q*=7.5; 2. Plug Q* into DEMAND P = 50 − 2(7.5) = 35 (never read P off MR)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 198,
    text: "Which feature is shared by BOTH Perfect Competition and Monopolistic Competition?",
    options: [
      "Identical unbranded products",
      "Many firms and free entry/exit in the long run (resulting in normal profit only)",
      "Horizontal firm demand curves",
      "Zero advertising"
    ],
    correctAnswer: 1,
    explanation: "Both feature numerous sellers and zero barriers to entry/exit, driving long-run economic profits to zero; they differ on product homogeneity vs differentiation.",
    speedTactic: "Shared by Perfect & Monop. Comp: MANY sellers + FREE entry/exit + NORMAL long-run profit!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 199,
    text: "In a contestable market, why may even a sole incumbent firm charge prices close to Average Cost rather than high monopoly prices?",
    options: [
      "Because it forgets to maximize profit",
      "Because the credible threat of 'hit-and-run' entry by potential competitors forces it to keep prices competitive",
      "Because consumers are wealthy",
      "Because marginal cost is zero"
    ],
    correctAnswer: 1,
    explanation: "Low sunk costs make entry and exit costless, so potential competition disciplines existing firms almost as effectively as actual rivals.",
    speedTactic: "Contestable market = Low sunk costs -> threat of HIT-AND-RUN entry disciplines monopoly!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 200,
    text: "Which curve lies at its minimum point when a firm operates at its OPTIMUM SCALE in the long run?",
    options: [
      "Total Fixed Cost",
      "Long-Run Average Cost (LRAC)",
      "Total Revenue",
      "Average Fixed Cost"
    ],
    correctAnswer: 1,
    explanation: "Optimum firm size is the output scale where Long-Run Average Cost reaches its lowest possible value (Minimum Efficient Scale / bottom of LRAC).",
    speedTactic: "Optimum Firm Size = Minimum point of LONG-RUN AVERAGE COST (LRAC)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
