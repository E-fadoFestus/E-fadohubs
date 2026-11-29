import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Metals, Alloys & Qualitative Analysis';
const TAG = LIKELY_REPEATED_TAG;

export const chemistryTopic08: Question[] = [
  {
    id: 281,
    text: "Why is cryolite (Na₃AlF₆) added to purified bauxite (Al₂O₃) during the electrolytic extraction of aluminium?",
    options: [
      "To oxidize aluminium ions to aluminium",
      "To lower the melting point of alumina from ~2050°C to ~950°C and improve conductivity",
      "To prevent oxygen from reacting with the carbon anodes",
      "To precipitate iron(III) oxide impurities"
    ],
    correctAnswer: 1,
    explanation: "Pure Al₂O₃ melts above 2000°C, which would consume huge electrical energy. Dissolving it in molten cryolite drops the operating temperature to around 950°C.",
    speedTactic: "Cryolite = lowers Al₂O₃ melting point (~2050°C -> ~950°C) to save energy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 282,
    text: "In the extraction of aluminium, why must the graphite (carbon) anodes be replaced periodically?",
    options: [
      "They dissolve in molten aluminium",
      "Oxygen liberated at the anode burns the hot carbon away as CO₂ and CO",
      "Cryolite reacts chemically with graphite to form aluminium carbide",
      "They melt at 950°C"
    ],
    correctAnswer: 1,
    explanation: "At ~950°C, oxygen gas produced at the anode oxidizes the carbon electrodes: C(s) + O₂(g) -> CO₂(g), steadily wearing them down.",
    speedTactic: "Anode produces O₂ -> burns hot C anodes into CO₂ -> must replace regularly!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 283,
    text: "In the blast furnace extraction of iron from haematite (Fe₂O₃), what is the primary reducing agent?",
    options: ["Limestone (CaCO₃)", "Carbon(II) oxide (CO)", "Nitrogen gas", "Slag (CaSiO₃)"],
    correctAnswer: 1,
    explanation: "Coke burns to CO₂ which reacts with more coke to give CO(g); CO reduces Fe₂O₃ in the furnace stack: Fe₂O₃ + 3CO -> 2Fe + 3CO₂.",
    speedTactic: "Main iron-ore reducer in blast furnace = CO (carbon(II) oxide)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 284,
    text: "What is the role of limestone (CaCO₃) inside the iron blast furnace?",
    options: [
      "To act as the main fuel",
      "To decompose to CaO, which combines with acidic sandy SiO₂ impurity to form molten slag (CaSiO₃)",
      "To oxidize iron back into iron(III) oxide",
      "To convert cast iron directly into stainless steel"
    ],
    correctAnswer: 1,
    explanation: "CaCO₃ -> CaO + CO₂; basic CaO reacts with acidic silica gangue (SiO₂) to form low-melting calcium trioxosilicate(IV) slag (CaSiO₃), which floats on molten iron.",
    speedTactic: "Limestone -> CaO + SiO₂ -> CaSiO₃ (slag floats over molten iron)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 285,
    text: "Which pair of metals are extracted commercially by ELECTROLYSIS of their fused salts rather than chemical reduction with carbon?",
    options: [
      "Iron and Zinc",
      "Copper and Tin",
      "Sodium and Aluminium",
      "Lead and Silver"
    ],
    correctAnswer: 2,
    explanation: "Reactive metals high in the activity series (K, Na, Ca, Mg, Al) form very stable oxides/chlorides that carbon cannot reduce, so electrolysis of their molten compounds is required.",
    speedTactic: "K, Na, Ca, Mg, Al = top of series -> ELECTROLYSIS! Zn, Fe, Sn, Pb = carbon reduction!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 286,
    text: "Which alloy consists of Copper and Zinc, and which consists of Copper and Tin respectively?",
    options: [
      "Bronze (Cu+Zn) and Brass (Cu+Sn)",
      "Brass (Cu+Zn) and Bronze (Cu+Sn)",
      "Solder (Cu+Zn) and Pewter (Cu+Sn)",
      "Duralumin (Cu+Zn) and Steel (Cu+Sn)"
    ],
    correctAnswer: 1,
    explanation: "Brass is an alloy of copper and zinc (musical instruments, hinges), while bronze is an alloy of copper and tin (statues, medals, coins).",
    speedTactic: "BroNZe = Cu + tiN (no Z!); BraSS = Cu + Zinc!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 287,
    text: "Which metal alloy is specifically used in aircraft construction because of its lightness and high strength?",
    options: ["Solder", "Brass", "Duralumin", "Permalloy"],
    correctAnswer: 2,
    explanation: "Duralumin (~95% Al with Cu, Mg, Mn) combines aluminium's low density with much greater strength, making it ideal for aircraft bodies.",
    speedTactic: "Duralumin = Aluminium alloy -> light + strong -> aircraft!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 288,
    text: "What are the major components of 'solder', used for joining electrical wires and plumbing pipes?",
    options: [
      "Copper and Zinc",
      "Lead and Tin",
      "Iron and Chromium",
      "Aluminium and Magnesium"
    ],
    correctAnswer: 1,
    explanation: "Soft solder is an alloy of lead and tin (~50% Pb, 50% Sn) prized for having a lower melting point than either pure metal.",
    speedTactic: "Solder = Lead + Tin (low melting point to join wires cleanly)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 289,
    text: "In qualitative analysis, an aqueous salt gives a WHITE precipitate with NaOH(aq) that DISSOLVES in excess NaOH(aq), and ALSO gives a WHITE precipitate with NH₃(aq) that DISSOLVES in excess NH₃(aq). Which cation is present?",
    options: ["Al³⁺", "Pb²⁺", "Zn²⁺", "Ca²⁺"],
    correctAnswer: 2,
    explanation: "Al³⁺, Pb²⁺, and Zn²⁺ all dissolve in excess NaOH (amphoteric hydroxides), but ONLY Zn²⁺ dissolves in excess aqueous NH₃ (forming [Zn(NH₃)₄]²⁺).",
    speedTactic: "Dissolves in BOTH excess NaOH AND excess NH₃ = Zn²⁺ ONLY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 290,
    text: "Which cation gives a WHITE precipitate with dilute HCl (soluble in hot water) and a bright YELLOW precipitate with potassium iodide (KI) solution?",
    options: ["Ca²⁺", "Pb²⁺", "Zn²⁺", "Mg²⁺"],
    correctAnswer: 1,
    explanation: "Pb²⁺ forms white PbCl₂ (crystallizes back on cooling hot water) and bright golden-yellow PbI₂ with KI(aq).",
    speedTactic: "Yellow ppt with KI + white ppt with HCl that dissolves on heating = Pb²⁺!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 291,
    text: "What colour precipitate is formed when aqueous NaOH is added to a solution containing Iron(II) ions (Fe²⁺) vs Iron(III) ions (Fe³⁺)?",
    options: [
      "Fe²⁺ gives reddish-brown; Fe³⁺ gives dirty green",
      "Fe²⁺ gives dirty green; Fe³⁺ gives reddish-brown",
      "Both give white precipitates",
      "Fe²⁺ gives blue; Fe³⁺ gives black"
    ],
    correctAnswer: 1,
    explanation: "Fe(OH)₂ is dirty green (slowly oxidizes to brown at the surface in air), whereas Fe(OH)₃ is reddish-brown; neither dissolves in excess NaOH or NH₃.",
    speedTactic: "Fe²⁺ = dirty GREEN; Fe³⁺ = reddish-BROWN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 292,
    text: "Which salt gives a WHITE precipitate with barium chloride (BaCl₂) that is INSOLUBLE in excess dilute HCl?",
    options: [
      "Sodium trioxocarbonate(IV) (Na₂CO₃)",
      "Sodium trioxosulfate(IV) (Na₂SO₃)",
      "Sodium tetraoxosulfate(VI) (Na₂SO₄)",
      "Sodium trioxonitrate(V) (NaNO₃)"
    ],
    correctAnswer: 2,
    explanation: "Ba²⁺ forms white precipitates with CO₃²⁻, SO₃²⁻, and SO₄²⁻, but ONLY barium tetraoxosulfate(VI) (BaSO₄) resists dissolving in dilute HCl.",
    speedTactic: "BaCl₂ white ppt INSOLUBLE in dilute HCl = SO₄²⁻ (sulfate) test!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 293,
    text: "How are chloride (Cl⁻) ions confirmed in aqueous solution?",
    options: [
      "Add BaCl₂ followed by dil. H₂SO₄ -> blue precipitate",
      "Acidify with dilute HNO₃, add AgNO₃ -> white curdy precipitate (AgCl) soluble in excess NH₃(aq)",
      "Add FeSO₄ and conc. H₂SO₄ -> brown ring",
      "Add KI -> yellow precipitate"
    ],
    correctAnswer: 1,
    explanation: "Ag⁺ + Cl⁻ -> AgCl(s) (white precipitate, turns violet in light and dissolves readily in aqueous ammonia to form [Ag(NH₃)₂]⁺).",
    speedTactic: "HNO₃ + AgNO₃ -> white ppt soluble in NH₃(aq) = Cl⁻!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 294,
    text: "In a flame test, what colours do Sodium (Na⁺), Potassium (K⁺), and Calcium (Ca²⁺) ions impart respectively?",
    options: [
      "Lilac, golden-yellow, brick-red",
      "Golden-yellow, lilac (pale violet), brick-red",
      "Apple-green, crimson, blue-green",
      "Brick-red, golden-yellow, lilac"
    ],
    correctAnswer: 1,
    explanation: "Flame colours: Na⁺ = golden-yellow, K⁺ = lilac, Ca²⁺ = brick-red, Cu²⁺ = blue-green, Ba²⁺ = apple-green.",
    speedTactic: "Na⁺ = Yellow, K⁺ = Lilac, Ca²⁺ = Brick-red, Cu²⁺ = Blue-green!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 295,
    text: "Why does aluminium resist corrosion in moist air despite sitting high in the reactivity series?",
    options: [
      "Aluminium does not react with oxygen at any temperature",
      "It rapidly forms a thin, tough, impervious layer of aluminium oxide (Al₂O₃) that protects the metal underneath",
      "It has a completely filled d-subshell",
      "It reacts with nitrogen to form a gold coating"
    ],
    correctAnswer: 1,
    explanation: "Aluminium is self-passivating: its surface immediately forms a tightly adhering, non-porous Al₂O₃ film preventing further air or water attack.",
    speedTactic: "Aluminium = invisible protective Al₂O₃ armour skin!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 296,
    text: "Which statement explains why aluminium dissolves in BOTH dilute HCl and concentrated NaOH(aq)?",
    options: [
      "Aluminium is a transition metal",
      "Aluminium and its oxide/hydroxide are amphoteric",
      "Aluminium forms an alloy with sodium",
      "Aluminium has a low melting point"
    ],
    correctAnswer: 1,
    explanation: "Amphoteric metals (Zn, Al, Pb, Sn) react with both acids (forming Al³⁺ + H₂) and hot concentrated alkalis (forming aluminate ions [Al(OH)₄]⁻ + H₂).",
    speedTactic: "ZAP metals (Zn, Al, Pb) are AMPHOTERIC — dissolve in BOTH strong acid and excess NaOH!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 297,
    text: "What happens when a piece of sodium metal is dropped into cold water?",
    options: [
      "It sinks and produces oxygen gas silently",
      "It melts into a silvery ball, darts on the surface with a hissing sound, and gives H₂ + alkaline NaOH",
      "It dissolves slowly without any gas",
      "It always burns with a lilac flame"
    ],
    correctAnswer: 1,
    explanation: "2Na + 2H₂O -> 2NaOH + H₂. Heat of reaction melts Na (m.p. 98°C), and hydrogen pushes the ball across the surface (potassium burns with a lilac flame).",
    speedTactic: "Na darts & hisses (yellow spark if lit); K catches fire immediately with LILAC flame!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 298,
    text: "Which characteristic is typical of transition metals (such as Fe, Cu, Cr, Mn) compared with Group 1 metals?",
    options: [
      "Low melting points and soft texture",
      "Only one fixed oxidation state (+1)",
      "Variable oxidation states, coloured ions, catalytic activity, and complex ion formation",
      "Inability to conduct electricity"
    ],
    correctAnswer: 2,
    explanation: "Partially filled 3d orbitals give transition elements variable oxidation states, coloured hydrated ions/compounds, strong catalytic power, and complex-ion chemistry.",
    speedTactic: "Transition metals = Variable oxidation states + Coloured ions + Catalysts + Complexes!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 299,
    text: "Why is pure iron (wrought iron) rarely used directly for heavy structural girders, whereas steel is used instead?",
    options: [
      "Pure iron melts below 100°C",
      "Alloying iron with controlled amounts of carbon (and other metals) makes steel much harder and stronger",
      "Pure iron does not conduct electricity",
      "Steel is lighter than aluminium"
    ],
    correctAnswer: 1,
    explanation: "Adding 0.1–1.5% carbon disrupts the regular iron crystal layers so atoms cannot slide easily over one another, greatly raising hardness and tensile strength.",
    speedTactic: "Carbon atoms lock iron layers from sliding -> steel is much harder & stronger than pure iron!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 300,
    text: "What is the main difference between galvanizing iron and tin-plating iron if the coating gets scratched?",
    options: [
      "Tin protects iron sacrificially while zinc accelerates rusting",
      "Zinc (more reactive) still protects iron sacrificially; tin (less reactive) causes iron to rust faster once scratched",
      "Neither coating allows iron to rust when scratched",
      "Both zinc and tin react explosively with rainwater"
    ],
    correctAnswer: 1,
    explanation: "Zinc is above iron in the reactivity series, so it oxidizes preferentially (cathodic/sacrificial protection). Tin is below iron, so once scratched, iron becomes the anode and corrodes rapidly.",
    speedTactic: "Zn > Fe -> Zn sacrifices itself! Sn < Fe -> scratched tin makes Fe rust FASTER!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 301,
    text: "In the thermal decomposition of metal trioxonitrates(V), how do KNO₃/NaNO₃ differ from Cu(NO₃)₂/Pb(NO₃)₂?",
    options: [
      "KNO₃ gives K₂O + NO₂ + O₂, while Cu(NO₃)₂ gives Cu + N₂",
      "KNO₃ gives nitrite (KNO₂) + O₂ only, while Cu(NO₃)₂ gives CuO + NO₂ + O₂",
      "Neither decomposes on heating",
      "Both produce ammonia gas"
    ],
    correctAnswer: 1,
    explanation: "Group 1 nitrates (except LiNO₃) decompose only to metal nitrite + O₂; moderately reactive metal nitrates (Ca to Cu) give metal oxide + brown NO₂ + O₂.",
    speedTactic: "Na/K nitrate -> Nitrite + O₂; Ca..Cu nitrate -> Oxide + brown NO₂ + O₂; Ag/Hg -> Metal + NO₂ + O₂!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 302,
    text: "Which metal trioxocarbonate(IV) does NOT decompose when heated strongly over a Bunsen flame?",
    options: ["CaCO₃", "CuCO₃", "Na₂CO₃", "ZnCO₃"],
    correctAnswer: 2,
    explanation: "Sodium and potassium carbonates (Na₂CO₃, K₂CO₃) are thermally stable and melt without decomposing at Bunsen temperatures.",
    speedTactic: "Na₂CO₃ and K₂CO₃ NEVER decompose on heating in a Bunsen flame!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 303,
    text: "Which metal is commonly extracted from its sulfide ore (cassiterite is SnO₂, while zinc blende is ZnS and galena is PbS) by roasting in air followed by carbon reduction?",
    options: ["Sodium", "Magnesium", "Zinc (from ZnS)", "Aluminium"],
    correctAnswer: 2,
    explanation: "Zinc blende (ZnS) is roasted in air to ZnO + SO₂, and the ZnO is then reduced with coke/CO in a furnace to obtain metallic zinc.",
    speedTactic: "ZnS (zinc blende) --roast--> ZnO --coke--> Zn!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 304,
    text: "What is observed when magnesium ribbon is heated in air and then the white ash is dissolved in water?",
    options: [
      "A purple gas escapes and the solution is acidic",
      "A dazzling white flame forms white MgO (and some Mg₃N₂), giving an alkaline solution",
      "A yellow ash forms that does not react with water",
      "Brown NO₂ gas is released"
    ],
    correctAnswer: 1,
    explanation: "Magnesium burns with a brilliant white flame forming basic MgO (plus trace Mg₃N₂); MgO reacts slightly with water to form alkaline Mg(OH)₂.",
    speedTactic: "Mg burns with dazzling white light -> basic white ash MgO -> alkaline solution!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 305,
    text: "In the purification of impure blister copper by electrolysis, what are the anode, cathode, and electrolyte?",
    options: [
      "Anode: pure copper; Cathode: impure copper; Electrolyte: NaCl(aq)",
      "Anode: impure copper; Cathode: pure copper; Electrolyte: acidified CuSO₄(aq)",
      "Anode: platinum; Cathode: graphite; Electrolyte: molten CuO",
      "Anode: zinc; Cathode: pure copper; Electrolyte: dil. H₂SO₄"
    ],
    correctAnswer: 1,
    explanation: "Impure copper forms the anode (dissolving as Cu²⁺ while noble metals Ag/Au drop as anode slime) and pure copper deposits onto a thin pure copper cathode.",
    speedTactic: "Electrorefining: IMPURE at Anode -> dissolves -> deposits on PURE Cathode!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 306,
    text: "Which cation gives a WHITE precipitate with NaOH(aq) that is INSOLUBLE in excess NaOH(aq) AND gives NO visible precipitate with NH₃(aq)?",
    options: ["Ca²⁺", "Al³⁺", "Zn²⁺", "Pb²⁺"],
    correctAnswer: 0,
    explanation: "Ca(OH)₂ is white and insoluble in excess NaOH; with weak base NH₃(aq), [OH⁻] is too low to exceed the Ksp of Ca(OH)₂, so no precipitate appears.",
    speedTactic: "White ppt in NaOH (insoluble in excess) + NO ppt with NH₃(aq) = Ca²⁺!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 307,
    text: "How do you distinguish Al³⁺ from Pb²⁺ in aqueous solution, given both form white precipitates that dissolve in excess NaOH(aq) and remain insoluble in excess NH₃(aq)?",
    options: [
      "Add dilute HCl or KI(aq): Pb²⁺ gives a white ppt with HCl (and yellow ppt with KI), whereas Al³⁺ gives no precipitate",
      "Add phenolphthalein",
      "Warm with NaOH",
      "Add litmus paper"
    ],
    correctAnswer: 0,
    explanation: "Both Al³⁺ and Pb²⁺ behave identically with NaOH and NH₃, so adding HCl (white PbCl₂) or KI (yellow PbI₂) immediately confirms Pb²⁺.",
    speedTactic: "Al³⁺ vs Pb²⁺ tie-breaker: add HCl (white) or KI (yellow) -> positive for Pb²⁺!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 308,
    text: "Stainless steel owes its high resistance to rusting primarily to alloying iron with:",
    options: ["Lead and Tin", "Chromium and Nickel", "Sodium and Calcium", "Copper and Zinc"],
    correctAnswer: 1,
    explanation: "Stainless steel typically contains ~18% chromium and ~8% nickel; chromium forms a tough, self-healing chromium(III) oxide passive layer.",
    speedTactic: "Stainless steel = Fe + Cr + Ni (Chromium creates an invisible rust-proof skin)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 309,
    text: "Which pair of conditions are BOTH essential for iron to rust?",
    options: [
      "Dry oxygen and nitrogen",
      "Water (moisture) and oxygen",
      "Carbon dioxide and dry air",
      "Pure oil and oxygen"
    ],
    correctAnswer: 1,
    explanation: "Rusting is hydrated iron(III) oxide (Fe₂O₃·xH₂O) formation, requiring both H₂O and O₂ (salt or acid merely accelerates the electrochemical process).",
    speedTactic: "Rusting needs BOTH Water + Oxygen (missing either one = zero rust)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 310,
    text: "Why is a block of magnesium attached to the steel hull of ocean-going ships or underground steel pipelines?",
    options: [
      "To make the ship heavier",
      "To act as a sacrificial anode because magnesium is more reactive than iron",
      "To increase the boiling point of seawater",
      "To coat the hull with magnesium carbonate"
    ],
    correctAnswer: 1,
    explanation: "Magnesium loses electrons more readily than iron, corroding preferentially while keeping the steel structure cathodic and protected.",
    speedTactic: "Mg or Zn blocks bolted to steel ships/pipes = SACRIFICIAL PROTECTION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 311,
    text: "In qualitative anion testing, warming a salt with dilute HCl gives a colourless, odourless gas that turns limewater milky. Which anion is present?",
    options: ["SO₄²⁻", "Cl⁻", "CO₃²⁻ (or HCO₃⁻)", "NO₃⁻"],
    correctAnswer: 2,
    explanation: "Carbonates and hydrogencarbonates effervesce immediately with dilute HCl, releasing odourless CO₂ gas which turns limewater milky.",
    speedTactic: "Odourless gas + turns limewater milky = CO₂ from CO₃²⁻ / HCO₃⁻!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 312,
    text: "Which metal hydroxide is AMPHOTERIC and also dissolves in excess NaOH(aq) to form a colourless solution?",
    options: ["Cu(OH)₂", "Fe(OH)₃", "Al(OH)₃", "Mg(OH)₂"],
    correctAnswer: 2,
    explanation: "Al(OH)₃ reacts with acids to form Al³⁺ and with excess OH⁻ to form soluble tetrahydroxoaluminate(III), [Al(OH)₄]⁻.",
    speedTactic: "Amphoteric hydroxides: Al(OH)₃, Zn(OH)₂, Pb(OH)₂ -> dissolve in BOTH acid & excess NaOH!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 313,
    text: "What happens when zinc powder is added to aqueous copper(II) tetraoxosulfate(VI) (CuSO₄)?",
    options: [
      "No reaction occurs",
      "The blue colour fades to colourless and reddish-brown copper deposits",
      "Hydrogen gas evolves violently and copper dissolves",
      "A green precipitate of ZnSO₄ forms"
    ],
    correctAnswer: 1,
    explanation: "Zinc is higher than copper in the reactivity series, so it displaces Cu²⁺: Zn(s) + CuSO₄(aq) -> ZnSO₄(aq) + Cu(s).",
    speedTactic: "Zn > Cu -> Zn kicks Cu out: blue solution fades + brown copper coats zinc!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 314,
    text: "Which statement accurately describes the reaction of copper with dilute hydrochloric acid?",
    options: [
      "Copper dissolves rapidly releasing hydrogen gas",
      "No reaction occurs because copper lies below hydrogen in the activity series",
      "Copper forms green copper(I) chloride and chlorine gas",
      "Copper reduces HCl to methane"
    ],
    correctAnswer: 1,
    explanation: "Copper has a positive standard reduction potential (+0.34 V) and lies below H₂ in the electrochemical series, so it cannot displace H₂ from non-oxidizing acids like dil. HCl.",
    speedTactic: "Cu, Ag, Hg, Au are below H₂ -> NO reaction with dilute HCl or dil. H₂SO₄!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 315,
    text: "Why is bauxite (impure Al₂O₃·2H₂O) first digested in hot concentrated NaOH in the Bayer process before electrolysis?",
    options: [
      "To convert alumina into aluminium metal directly",
      "To dissolve amphoteric Al₂O₃ as sodium aluminate while insoluble Fe₂O₃ ('red mud') is filtered off",
      "To lower the boiling point of water",
      "To precipitate silicon dioxide as pure quartz"
    ],
    correctAnswer: 1,
    explanation: "Amphoteric Al₂O₃ dissolves in hot conc. NaOH while basic Fe₂O₃ does not, allowing impurities to be filtered away before precipitating pure Al(OH)₃ and calcining to Al₂O₃.",
    speedTactic: "Bayer process: hot NaOH dissolves amphoteric Al₂O₃, leaving Fe₂O₃ behind to filter off!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 316,
    text: "What is the principal ore of Lead, and what is the principal ore of Tin?",
    options: [
      "Lead: Galena (PbS); Tin: Cassiterite (SnO₂)",
      "Lead: Bauxite; Tin: Haematite",
      "Lead: Malachite; Tin: Cinnabar",
      "Lead: Sphalerite; Tin: Magnetite"
    ],
    correctAnswer: 0,
    explanation: "Galena (PbS) is the major ore of lead; cassiterite or tinstone (SnO₂) is the main ore of tin (mined notably in Nigeria's Jos Plateau).",
    speedTactic: "Galena = PbS; Cassiterite = SnO₂; Haematite = Fe₂O₃; Bauxite = Al₂O₃·2H₂O!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 317,
    text: "When a small piece of iron wire is placed in aqueous silver trioxonitrate(V) (AgNO₃), what forms?",
    options: [
      "Silver metal deposits and pale green Fe(NO₃)₂ solution forms",
      "Oxygen gas is evolved",
      "No change occurs",
      "Iron(III) chloride precipitates"
    ],
    correctAnswer: 0,
    explanation: "Iron lies above silver in the electrochemical series, displacing Ag⁺ ions as shiny silver crystals while oxidizing to Fe²⁺.",
    speedTactic: "Fe > Ag -> Fe displaces silver metal!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 318,
    text: "What is the purpose of adding a tiny amount of potassium hexacyanoferrate(III) or potassium thiocyanate (KSCN) when testing for Fe³⁺?",
    options: [
      "KSCN produces an immediate blood-red colouration with Fe³⁺",
      "KSCN produces a bright yellow precipitate with Fe³⁺",
      "KSCN turns blue litmus red",
      "KSCN bleaches Fe³⁺ colourless"
    ],
    correctAnswer: 0,
    explanation: "Fe³⁺(aq) + SCN⁻(aq) -> [Fe(SCN)]²⁺(aq), giving a sensitive and unmistakable blood-red solution.",
    speedTactic: "Fe³⁺ + KSCN -> BLOOD-RED solution!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 319,
    text: "Which property explains why copper is preferred over iron for household hot-water pipes and electrical wiring?",
    options: [
      "Copper is less dense than aluminium",
      "Copper has very high electrical/thermal conductivity and resists corrosion by hot water",
      "Copper is magnetic",
      "Copper reacts rapidly with steam"
    ],
    correctAnswer: 1,
    explanation: "Copper is unreactive toward water/steam (below H₂ in reactivity) and has the second-highest electrical and thermal conductivity among common metals.",
    speedTactic: "Copper = unreactive with water + top conductor -> pipes and wires!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 320,
    text: "Which statement correctly differentiates cast iron (pig iron) from wrought iron?",
    options: [
      "Cast iron contains ~3–4% carbon (hard and brittle); wrought iron is nearly pure iron (<0.1% carbon, malleable)",
      "Wrought iron has more carbon than cast iron",
      "Cast iron is softer and more malleable than wrought iron",
      "Wrought iron cannot be welded"
    ],
    correctAnswer: 0,
    explanation: "Pig/cast iron from the blast furnace has ~3–4% C making it brittle (used for engine blocks, grates), whereas wrought iron (<0.1% C) is malleable and tough.",
    speedTactic: "Cast iron = high C (3–4%, brittle); Steel = 0.1–1.5% C; Wrought iron = <0.1% C (purest, malleable)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
