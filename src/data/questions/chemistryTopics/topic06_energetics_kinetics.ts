import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Chemical Energetics, Kinetics & Equilibrium';
const TAG = LIKELY_REPEATED_TAG;

export const chemistryTopic06: Question[] = [
  {
    id: 201,
    text: "In an exothermic chemical reaction, what is the sign of the enthalpy change (ΔH) and how does the energy of the products compare to the reactants?",
    options: [
      "ΔH is positive; products have higher energy than reactants",
      "ΔH is negative; products have lower energy than reactants",
      "ΔH is negative; products have higher energy than reactants",
      "ΔH is zero; products and reactants have equal energy"
    ],
    correctAnswer: 1,
    explanation: "Exothermic reactions release heat to the surroundings, so the products end up at lower enthalpy than the reactants (ΔH = H_products − H_reactants < 0).",
    speedTactic: "EXOthermic = heat EXits -> system loses heat -> ΔH is NEGATIVE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 202,
    text: "For the reversible Haber process N₂(g) + 3H₂(g) ⇌ 2NH₃(g) (ΔH = −92 kJ/mol), which change increases the equilibrium yield of ammonia?",
    options: [
      "Decreasing the total pressure",
      "Increasing the temperature strongly",
      "Increasing the pressure and lowering the temperature",
      "Adding finely divided iron catalyst"
    ],
    correctAnswer: 2,
    explanation: "4 moles of gas form 2 moles of gas, so higher pressure shifts equilibrium right. Since the forward reaction is exothermic (ΔH < 0), lower temperature also shifts equilibrium right. A catalyst only speeds attainment of equilibrium.",
    speedTactic: "4 gas moles -> 2 gas moles (high P helps) + Exothermic (low T helps). Catalysts NEVER shift yield!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 203,
    text: "How does a catalyst accelerate the rate of a chemical reaction?",
    options: [
      "By increasing the kinetic energy of reactant molecules",
      "By decreasing the enthalpy change (ΔH) of the reaction",
      "By providing an alternative pathway with lower activation energy",
      "By shifting the position of equilibrium toward products"
    ],
    correctAnswer: 2,
    explanation: "A catalyst offers an alternative reaction mechanism with a lower activation energy barrier (Ea), so more colliding particles possess sufficient energy to react.",
    speedTactic: "Catalyst = lowers Activation Energy (Ea) only; ΔH and equilibrium position stay unchanged!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 204,
    text: "Given ΔG = ΔH − TΔS, a reaction is guaranteed to be spontaneous at ALL temperatures when:",
    options: [
      "ΔH < 0 and ΔS > 0",
      "ΔH > 0 and ΔS < 0",
      "ΔH < 0 and ΔS < 0",
      "ΔH > 0 and ΔS > 0"
    ],
    correctAnswer: 0,
    explanation: "Spontaneity requires ΔG < 0. When ΔH is negative and ΔS is positive, −TΔS is also negative for every T > 0, making ΔG strictly negative at all temperatures.",
    speedTactic: "Always spontaneous = ΔH(−) and ΔS(+): both terms in ΔH − TΔS stay negative!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 205,
    text: "Calculate the standard enthalpy change ΔH° for C(s) + O₂(g) -> CO₂(g) given: C(s) + ½O₂(g) -> CO(g) ΔH₁ = −110.5 kJ/mol and CO(g) + ½O₂(g) -> CO₂(g) ΔH₂ = −283.0 kJ/mol.",
    options: ["−172.5 kJ/mol", "−393.5 kJ/mol", "+393.5 kJ/mol", "−141.5 kJ/mol"],
    correctAnswer: 1,
    explanation: "By Hess's Law, adding the two equations cancels CO(g) and sums the enthalpies: ΔH° = −110.5 + (−283.0) = −393.5 kJ/mol.",
    speedTactic: "Hess's Law: Add the two steps directly -> −110.5 + (−283.0) = −393.5 kJ/mol!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 206,
    text: "What is the equilibrium constant expression Kc for the homogeneous reaction 2SO₂(g) + O₂(g) ⇌ 2SO₃(g)?",
    options: [
      "[SO₃]² / ([SO₂]²[O₂])",
      "([SO₂]²[O₂]) / [SO₃]²",
      "2[SO₃] / (2[SO₂] + [O₂])",
      "[SO₃] / ([SO₂][O₂])"
    ],
    correctAnswer: 0,
    explanation: "Kc places product molar concentrations raised to their stoichiometric coefficients in the numerator and reactant molar concentrations raised to their coefficients in the denominator.",
    speedTactic: "Kc = Products^coeff / Reactants^coeff -> [SO₃]² / ([SO₂]²[O₂])!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 207,
    text: "Which process is accompanied by a DECREASE in entropy (ΔS < 0)?",
    options: [
      "Melting of ice at 0°C",
      "Evaporation of ethanol",
      "Condensation of steam to liquid water",
      "Dissolving ammonium chloride in water"
    ],
    correctAnswer: 2,
    explanation: "Gas molecules are far more disordered than liquid molecules, so condensing steam (gas -> liquid) decreases randomness and gives ΔS < 0.",
    speedTactic: "Entropy order: Gas >> Liquid > Solid. Moving toward Liquid/Solid lowers entropy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 208,
    text: "Why does powdered calcium carbonate react much faster with dilute HCl than large marble chips of the same mass?",
    options: [
      "Powder has a higher activation energy",
      "Powder provides a larger exposed surface area for collisions",
      "Powder increases the concentration of the acid",
      "Powder shifts the reaction enthalpy to become more exothermic"
    ],
    correctAnswer: 1,
    explanation: "Crushing marble chips into powder exposes far more solid surface area, increasing the frequency of effective collisions per second.",
    speedTactic: "Smaller particle size = larger surface area = more collisions/sec = faster rate!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 209,
    text: "For the reaction 2NO(g) + O₂(g) ⇌ 2NO₂(g) (ΔH = −114 kJ/mol), what happens to the value of Kc when temperature increases?",
    options: [
      "Kc increases",
      "Kc decreases",
      "Kc stays constant",
      "Kc doubles"
    ],
    correctAnswer: 1,
    explanation: "For an exothermic forward reaction, raising temperature shifts equilibrium in the endothermic reverse direction, lowering [NO₂] and increasing [NO] and [O₂], so Kc decreases.",
    speedTactic: "Only temperature changes Kc! Heat + Exothermic reaction shifts left -> Kc drops!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 210,
    text: "A chemical reaction has ΔH = −60 kJ/mol and TΔS = −20 kJ/mol at 300 K. What is ΔG and is the reaction feasible?",
    options: [
      "−80 kJ/mol; feasible",
      "−40 kJ/mol; feasible",
      "+40 kJ/mol; not feasible",
      "+80 kJ/mol; not feasible"
    ],
    correctAnswer: 1,
    explanation: "ΔG = ΔH − TΔS = −60 − (−20) = −60 + 20 = −40 kJ/mol. Because ΔG < 0, the reaction is thermodynamically feasible.",
    speedTactic: "ΔG = −60 − (−20) = −40 kJ/mol; negative ΔG means spontaneous/feasible!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 211,
    text: "If the rate law for A + 2B -> C is Rate = k[A][B]², what happens to the reaction rate when [B] is doubled while [A] remains constant?",
    options: [
      "It doubles",
      "It triples",
      "It quadruples",
      "It remains unchanged"
    ],
    correctAnswer: 2,
    explanation: "Since the reaction is second order with respect to B, doubling [B] multiplies the rate by 2² = 4.",
    speedTactic: "Rate ∝ [B]² -> doubling [B] gives 2² = 4× faster!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 212,
    text: "For the heterogeneous equilibrium CaCO₃(s) ⇌ CaO(s) + CO₂(g), what is the correct expression for Kp?",
    options: [
      "Kp = [CaO][CO₂] / [CaCO₃]",
      "Kp = P(CO₂)",
      "Kp = 1 / P(CO₂)",
      "Kp = P(CaO) × P(CO₂)"
    ],
    correctAnswer: 1,
    explanation: "Pure solids have constant activities equal to 1 and are omitted from Kp and Kc expressions, leaving only the gaseous species CO₂.",
    speedTactic: "Exclude pure solids (s) and pure liquids (l) from K expressions -> only P(CO₂) remains!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 213,
    text: "Which statement accurately describes a system in dynamic chemical equilibrium?",
    options: [
      "Both forward and reverse reactions have completely stopped",
      "Concentrations of reactants and products are necessarily equal",
      "The rate of the forward reaction equals the rate of the reverse reaction",
      "Reactants are completely converted into products"
    ],
    correctAnswer: 2,
    explanation: "At dynamic equilibrium, forward and reverse processes continue at equal rates so macroscopic concentrations remain constant over time (though not necessarily equal).",
    speedTactic: "Equilibrium = EQUAL RATES (forward = reverse), CONSTANT (not equal) concentrations!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 214,
    text: "The standard enthalpy of neutralization between any strong acid and strong alkali in dilute aqueous solution is approximately −57.3 kJ/mol because:",
    options: [
      "All salts formed have identical lattice energies",
      "The net ionic reaction is always H⁺(aq) + OH⁻(aq) -> H₂O(l)",
      "Strong acids do not ionize completely in water",
      "Water evaporates during every neutralization"
    ],
    correctAnswer: 1,
    explanation: "Strong acids and strong bases are fully dissociated in dilute water, so neutralization always reduces to H⁺(aq) + OH⁻(aq) -> H₂O(l), releasing about 57.3 kJ per mole of water formed.",
    speedTactic: "Strong acid + strong base always gives ~ −57.3 kJ/mol because net reaction is just H⁺ + OH⁻ -> H₂O!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 215,
    text: "Why is the enthalpy of neutralization of ethanoic acid (CH₃COOH) with NaOH slightly less exothermic (about −55.2 kJ/mol) than −57.3 kJ/mol?",
    options: [
      "Ethanoic acid is a strong tribasic acid",
      "Some heat is absorbed to ionize the weak ethanoic acid molecules",
      "Sodium ethanoate does not dissolve in water",
      "Carbon dioxide gas escapes during neutralization"
    ],
    correctAnswer: 1,
    explanation: "Ethanoic acid is a weak acid that is only partially ionized; part of the heat released by H⁺ + OH⁻ -> H₂O is consumed to drive complete dissociation of CH₃COOH.",
    speedTactic: "Weak acid/base absorbs a bit of energy to finish ionizing -> magnitude < 57.3 kJ/mol!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 216,
    text: "Raising the temperature of a reacting mixture increases the reaction rate mainly because:",
    options: [
      "It lowers the activation energy of the reaction",
      "It decreases the enthalpy of the products",
      "A much larger fraction of molecules have kinetic energy ≥ activation energy",
      "It turns endothermic reactions into exothermic ones"
    ],
    correctAnswer: 2,
    explanation: "Increasing temperature shifts the Maxwell–Boltzmann energy distribution toward higher energies, dramatically increasing the proportion of collisions exceeding Ea.",
    speedTactic: "Higher T = more molecules beat Ea (Ea itself doesn't move; only a catalyst lowers Ea)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 217,
    text: "For the equilibrium PCl₅(g) ⇌ PCl₃(g) + Cl₂(g), how does increasing the total pressure at constant temperature affect the equilibrium mixture?",
    options: [
      "Shifts to the right, producing more Cl₂",
      "Shifts to the left, producing more PCl₅",
      "Produces no shift because the moles of gas are equal",
      "Increases the equilibrium constant Kp"
    ],
    correctAnswer: 1,
    explanation: "1 mole of gas on the left produces 2 moles of gas on the right. By Le Chatelier's Principle, increasing pressure shifts equilibrium toward fewer gas moles (left, forming PCl₅).",
    speedTactic: "1 gas mole ⇌ 2 gas moles: higher pressure favors the side with FEWER moles -> left!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 218,
    text: "In an energy profile diagram, the activation energy of the FORWARD reaction is 80 kJ/mol and that of the REVERSE reaction is 130 kJ/mol. What is ΔH for the forward reaction?",
    options: ["+50 kJ/mol", "−50 kJ/mol", "+210 kJ/mol", "−210 kJ/mol"],
    correctAnswer: 1,
    explanation: "ΔH = Ea(forward) − Ea(reverse) = 80 − 130 = −50 kJ/mol. Since ΔH < 0, the forward reaction is exothermic.",
    speedTactic: "Always: ΔH = Ea(fwd) − Ea(rev) = 80 − 130 = −50 kJ/mol!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 219,
    text: "Which statement correctly explains why burning wood does not start spontaneously at room temperature even though combustion is strongly exothermic?",
    options: [
      "Wood has a positive ΔH of combustion",
      "The reaction requires an initial input of activation energy",
      "Oxygen is absent from air at room temperature",
      "Entropy decreases when wood burns"
    ],
    correctAnswer: 1,
    explanation: "Kinetic stability arises from a high activation energy barrier; a spark or match supplies Ea so the exothermic reaction can sustain itself.",
    speedTactic: "Thermodynamically favorable (ΔG < 0) can still be kinetically slow if Ea is high!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 220,
    text: "For the equilibrium H₂(g) + I₂(g) ⇌ 2HI(g), increasing the pressure by compressing the container will:",
    options: [
      "Shift equilibrium toward HI",
      "Shift equilibrium toward H₂ and I₂",
      "Have no effect on the position of equilibrium",
      "Increase the value of Kc"
    ],
    correctAnswer: 2,
    explanation: "There are 2 moles of gas on the reactant side and 2 moles of gas on the product side (Δn_gas = 0), so pressure changes do not shift the equilibrium position.",
    speedTactic: "2 gas moles on left = 2 gas moles on right -> pressure has ZERO effect on equilibrium!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 221,
    text: "In the Contact Process: 2SO₂(g) + O₂(g) ⇌ 2SO₃(g) (ΔH = −197 kJ/mol), why is an operating temperature around 450°C chosen rather than 200°C?",
    options: [
      "To increase the equilibrium yield of SO₃",
      "Because V₂O₅ catalyst is ineffective and reaction rate is too slow at 200°C",
      "Because SO₃ decomposes completely below 400°C",
      "To make the reaction endothermic"
    ],
    correctAnswer: 1,
    explanation: "Although lower temperatures favor higher equilibrium yield in an exothermic reaction, 450°C is a compromise temperature so the V₂O₅ catalyst works fast enough economically.",
    speedTactic: "450°C in Haber/Contact = compromise between fast RATE and reasonable YIELD!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 222,
    text: "If 2.0 g of methane (CH₄, molar mass = 16 g/mol) burns completely to release 111.25 kJ of heat, what is the molar enthalpy of combustion of methane?",
    options: ["−222.5 kJ/mol", "−445.0 kJ/mol", "−890.0 kJ/mol", "−1780 kJ/mol"],
    correctAnswer: 2,
    explanation: "Moles of CH₄ = 2.0 / 16 = 0.125 mol (1/8 mol). Heat per mole = −111.25 / 0.125 = −111.25 × 8 = −890.0 kJ/mol.",
    speedTactic: "2 g CH₄ = 1/8 mol -> multiply 111.25 by 8 -> −890 kJ/mol!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 223,
    text: "What are the units of the equilibrium constant Kc for the reaction N₂(g) + 3H₂(g) ⇌ 2NH₃(g)?",
    options: ["mol dm⁻³", "mol⁻¹ dm³", "mol⁻² dm⁶", "dimensionless (no units)"],
    correctAnswer: 2,
    explanation: "Kc = [NH₃]² / ([N₂][H₂]³). Units = (mol dm⁻³)² / (mol dm⁻³)⁴ = (mol dm⁻³)⁻² = mol⁻² dm⁶.",
    speedTactic: "Δn = 2 − 4 = −2 -> raise (mol dm⁻³) to −2 -> mol⁻² dm⁶!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 224,
    text: "Which instrument is commonly used in the school laboratory to measure the heat change of a neutralization reaction in solution?",
    options: [
      "Barometer",
      "Polystyrene cup calorimeter",
      "Hydrometer",
      "Eudiometer"
    ],
    correctAnswer: 1,
    explanation: "An insulated polystyrene (Styrofoam) cup fitted with a thermometer acts as a constant-pressure coffee-cup calorimeter to minimize heat loss.",
    speedTactic: "Heat of reaction in aqueous solution -> insulated cup calorimeter!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 225,
    text: "For the endothermic dissociation N₂O₄(g) ⇌ 2NO₂(g) (colourless ⇌ brown, ΔH > 0), placing a sealed bulb of the equilibrium mixture in hot water will:",
    options: [
      "Make the gas paler because equilibrium shifts left",
      "Make the gas darker brown because equilibrium shifts right",
      "Leave the colour unchanged",
      "Condense all NO₂ into liquid N₂O₄"
    ],
    correctAnswer: 1,
    explanation: "Heating favors the endothermic forward direction, producing more brown NO₂ gas and intensifying the brown colour.",
    speedTactic: "Endothermic + Heat -> shifts right toward brown NO₂ -> darker brown!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 226,
    text: "How is the instantaneous rate of reaction determined from a graph of volume of gas evolved versus time?",
    options: [
      "By finding the area under the curve",
      "By calculating the gradient (slope) of the tangent at that time",
      "By reading the maximum volume reached on the y-axis",
      "By multiplying total time by initial volume"
    ],
    correctAnswer: 1,
    explanation: "Reaction rate is Δ[product]/Δt, which equals the slope of the tangent line drawn to the concentration/volume-versus-time curve at the specific instant.",
    speedTactic: "Rate at time t = SLOPE (gradient) of the tangent at t!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 227,
    text: "Why does the reaction between excess marble chips and dilute HCl slow down steadily and eventually stop?",
    options: [
      "The activation energy keeps increasing",
      "The acid concentration drops as H⁺ ions are consumed until they are used up",
      "Calcium chloride acts as an inhibitor",
      "Carbon dioxide dissolves back to form marble"
    ],
    correctAnswer: 1,
    explanation: "As HCl reacts, [H⁺] decreases, lowering collision frequency until the limiting reagent (HCl) is exhausted and the reaction ceases.",
    speedTactic: "Rate slows because reactant concentration falls; stops when limiting reagent finishes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 228,
    text: "Which factor does NOT affect the rate of the aqueous reaction between sodium thiosulfate and dilute hydrochloric acid?",
    options: [
      "Concentration of sodium thiosulfate",
      "Temperature of the reacting mixture",
      "Changing atmospheric pressure slightly",
      "Presence of an appropriate catalyst"
    ],
    correctAnswer: 2,
    explanation: "Reactions involving only liquids/aqueous solutions have negligible volume change, so ordinary pressure changes do not affect their reaction rate.",
    speedTactic: "Pressure affects rates/equilibria ONLY when GASES are involved!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 229,
    text: "Standard enthalpy of formation ΔH°f is defined as the enthalpy change when:",
    options: [
      "1 mole of a compound burns completely in oxygen",
      "1 mole of a compound is formed from its constituent elements in their standard states",
      "1 mole of gaseous atoms is formed from an element",
      "1 mole of solute dissolves in excess water"
    ],
    correctAnswer: 1,
    explanation: "By definition, ΔH°f refers to forming 1 mole of a compound from its elements in their standard states at 298 K and 1 atm (or 1 bar).",
    speedTactic: "Formation = 1 mol compound FROM elements in standard states (ΔH°f of any free element = 0)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 230,
    text: "Using bond energies (C=C: 612, H–H: 436, C–C: 348, C–H: 413 kJ/mol), estimate ΔH for C₂H₄(g) + H₂(g) -> C₂H₆(g) (which breaks one C=C and one H–H, and forms one C–C and two new C–H bonds).",
    options: ["−126 kJ/mol", "+126 kJ/mol", "−244 kJ/mol", "+244 kJ/mol"],
    correctAnswer: 0,
    explanation: "Bonds broken = 612 + 436 = 1048 kJ. Bonds formed = 348 + 2(413) = 1174 kJ. ΔH = Broken − Formed = 1048 − 1174 = −126 kJ/mol.",
    speedTactic: "ΔH = Σ(Bonds Broken) − Σ(Bonds Formed) -> (612+436) − (348+826) = −126 kJ/mol!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 231,
    text: "If the reaction quotient Q is GREATER than the equilibrium constant Kc (Q > Kc), in which direction will the reaction proceed spontaneously?",
    options: [
      "Forward direction to make more products",
      "Reverse direction to make more reactants",
      "It is already at equilibrium",
      "Neither direction; it stops completely"
    ],
    correctAnswer: 1,
    explanation: "When Q > Kc, there are too many products relative to reactants compared to equilibrium, so the reverse reaction dominates until Q decreases to equal Kc.",
    speedTactic: "Think alphabetically: Q > K -> arrow points LEFT (<) toward reactants!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 232,
    text: "Which statement is TRUE about the standard enthalpy of formation ΔH°f of O₂(g) and N₂(g) at 298 K and 1 atm?",
    options: [
      "Both are positive",
      "Both are negative",
      "Both are equal to zero",
      "They depend on the container volume"
    ],
    correctAnswer: 2,
    explanation: "By convention, the standard enthalpy of formation of any pure element in its most stable allotropic form at standard conditions is zero.",
    speedTactic: "ΔH°f of any element in its standard state (O₂(g), C(graphite), Na(s)) = 0!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 233,
    text: "A reaction has ΔH = +45 kJ/mol and ΔS = +150 J K⁻¹ mol⁻¹. Above what minimum temperature does the reaction become spontaneous?",
    options: ["200 K", "250 K", "300 K", "450 K"],
    correctAnswer: 2,
    explanation: "Convert ΔS to kJ: 150 J = 0.150 kJ K⁻¹ mol⁻¹. At crossover ΔG = 0 -> T = ΔH / ΔS = 45 / 0.150 = 300 K. Above 300 K, TΔS > ΔH so ΔG < 0.",
    speedTactic: "Watch units! Convert J to kJ first: T = 45 ÷ 0.15 = 300 K!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 234,
    text: "What happens to the rate of decomposition of hydrogen peroxide when manganese(IV) oxide (MnO₂) is added?",
    options: [
      "The rate increases and MnO₂ is completely used up",
      "The rate increases and MnO₂ can be recovered unchanged",
      "The rate decreases because MnO₂ absorbs oxygen",
      "No gas is formed unless heated to 500°C"
    ],
    correctAnswer: 1,
    explanation: "MnO₂ acts as a heterogeneous catalyst for 2H₂O₂ -> 2H₂O + O₂, speeding up decomposition while remaining chemically unchanged at the end.",
    speedTactic: "MnO₂ catalyzes H₂O₂ breakdown and is recovered unchanged in mass and chemistry!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 235,
    text: "In the equilibrium Fe³⁺(aq) + SCN⁻(aq) ⇌ [Fe(SCN)]²⁺(aq) (deep red), what happens when a few drops of concentrated FeCl₃ solution are added?",
    options: [
      "The red colour fades",
      "The deep red colour intensifies",
      "A white precipitate of Fe(OH)₃ forms",
      "Kc increases immediately"
    ],
    correctAnswer: 1,
    explanation: "Adding Fe³⁺ increases reactant concentration, shifting equilibrium right by Le Chatelier's Principle to form more deep-red [Fe(SCN)]²⁺ complex.",
    speedTactic: "Add reactant (Fe³⁺) -> equilibrium shifts RIGHT -> deeper red!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 236,
    text: "Why does white phosphorus ignite spontaneously in air while red phosphorus does not?",
    options: [
      "White phosphorus is a liquid",
      "White phosphorus has a much lower activation energy due to strained P₄ bonds",
      "Red phosphorus does not contain phosphorus atoms",
      "Red phosphorus reacts endothermically with oxygen"
    ],
    correctAnswer: 1,
    explanation: "White phosphorus consists of strained tetrahedral P₄ molecules with high reactivity and very low activation energy for oxidation compared to polymeric red phosphorus.",
    speedTactic: "White P₄ has strained 60° bond angles -> very low Ea -> catches fire in air!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 237,
    text: "A chemical reaction absorbs 50 J of heat and does 20 J of work on the surroundings (w = −20 J). What is the change in internal energy ΔU?",
    options: ["+70 J", "+30 J", "−30 J", "−70 J"],
    correctAnswer: 1,
    explanation: "By the First Law of Thermodynamics, ΔU = q + w = +50 + (−20) = +30 J.",
    speedTactic: "First Law: ΔU = q + w -> heat IN (+50) + work OUT (−20) = +30 J!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 238,
    text: "Photochemical reactions such as the reaction of methane with chlorine require:",
    options: [
      "A magnetic field",
      "Ultraviolet light (photons) to initiate free-radical formation",
      "High pressure without light",
      "A strong alkali catalyst"
    ],
    correctAnswer: 1,
    explanation: "UV light supplies photons with enough energy to homolytically cleave Cl–Cl bonds into reactive chlorine free radicals (Cl•).",
    speedTactic: "Photochemical = light-driven (UV light splits Cl₂ into Cl• radicals)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 239,
    text: "If Kc for A + B ⇌ C is 4.0 at 500 K, what is Kc for the reverse reaction C ⇌ A + B at the same temperature?",
    options: ["−4.0", "0.25", "2.0", "16.0"],
    correctAnswer: 1,
    explanation: "Reversing a chemical equation inverts the equilibrium constant: Kc(reverse) = 1 / Kc(forward) = 1 / 4.0 = 0.25.",
    speedTactic: "Reverse equation -> take reciprocal: 1 / 4 = 0.25!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 240,
    text: "When 200 cm³ of water is heated by a burner and absorbs 8,400 J of heat (specific heat capacity of water = 4.2 J g⁻¹ °C⁻¹, density = 1 g/cm³), what is the temperature rise ΔT?",
    options: ["5°C", "10°C", "20°C", "42°C"],
    correctAnswer: 1,
    explanation: "Mass m = 200 g. Q = mcΔT -> 8400 = 200 × 4.2 × ΔT = 840 × ΔT -> ΔT = 8400 / 840 = 10°C.",
    speedTactic: "Q = mcΔT -> 200 × 4.2 = 840; 8400 ÷ 840 = 10°C!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
