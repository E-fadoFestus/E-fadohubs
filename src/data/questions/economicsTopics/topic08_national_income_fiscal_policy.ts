import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'National Income Accounting, Multiplier & Public Finance';
const TAG = LIKELY_REPEATED_TAG;

export const economicsTopic08: Question[] = [
  {
    id: 281,
    text: "What is the exact conceptual difference between GROSS DOMESTIC PRODUCT (GDP) and GROSS NATIONAL PRODUCT / INCOME (GNP / GNI)?",
    options: [
      "GDP includes exports while GNP excludes exports",
      "GDP measures total output produced WITHIN a country's geographic borders regardless of owner nationality; GNP = GDP + Net Factor Income from Abroad (citizens' earnings abroad minus foreigners' earnings locally)",
      "GNP subtracts depreciation while GDP adds it",
      "GDP measures only agricultural goods"
    ],
    correctAnswer: 1,
    explanation: "GDP is territory-based (within borders); GNP/GNI is nationality-based (GDP + factor income earned abroad by citizens − factor income remitted out by foreign firms).",
    speedTactic: "GDP = Geography (inside borders); GNP = Nationals (GDP + Net Factor Income from Abroad)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 282,
    text: "How do we convert GROSS National Product (GNP) into NET National Product (NNP)?",
    options: [
      "Add indirect taxes",
      "Subtract Depreciation (Capital Consumption Allowance)",
      "Add subsidies",
      "Divide by total population"
    ],
    correctAnswer: 1,
    explanation: "Gross figures include replacement investment for worn-out machines; subtracting depreciation yields Net output (NNP = GNP − Depreciation).",
    speedTactic: "GROSS − Depreciation = NET ALWAYS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 283,
    text: "In the EXPENDITURE METHOD of computing GDP at market prices, which formula is used?",
    options: [
      "Wages + Rent + Interest + Profit",
      "C + I + G + (X − M)",
      "C + S + T",
      "GDP − Depreciation"
    ],
    correctAnswer: 1,
    explanation: "Aggregate expenditure sums Household Consumption (C) + Gross Private Investment (I) + Government Purchases (G) + Net Exports (Exports X − Imports M).",
    speedTactic: "Expenditure GDP = C + I + G + (X − M)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 284,
    text: "Why are TRANSFER PAYMENTS (such as student bursaries, old-age pensions, or unemployment relief) EXCLUDED from National Income calculations?",
    options: [
      "They are paid in foreign currency",
      "They represent pure redistributions of income with NO corresponding current production of goods or services",
      "They are too small to count",
      "Only private firms make transfer payments"
    ],
    correctAnswer: 1,
    explanation: "National income counts payments earned for productive factor services (wages, rent, interest, profit); transfer payments shift money without creating new output.",
    speedTactic: "Exclude from GDP: Transfer payments (pensions/gifts) + Intermediate goods + Second-hand sales + Illegal black market!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 285,
    text: "How is the 'PROBLEM OF DOUBLE COUNTING' avoided in the Output (Value-Added) Method of measuring National Income?",
    options: [
      "By ignoring services completely",
      "By counting ONLY the market value of FINAL goods/services OR summing the VALUE ADDED at each production stage (e.g., farmer + miller + baker)",
      "By multiplying output by 2",
      "By omitting exports"
    ],
    correctAnswer: 1,
    explanation: "Adding both wheat, flour, and the final bread counts wheat three times; summing value added at each stage equals the price of the final bread.",
    speedTactic: "Stop Double Counting: Count FINAL goods ONLY (or sum VALUE ADDED at each stage)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 286,
    text: "If an economy's Marginal Propensity to Consume (MPC) is 0.80, what is the value of the Keynesian Investment/Government Spending Multiplier (k)?",
    options: ["0.8", "1.25", "4.0", "5.0"],
    correctAnswer: 3,
    explanation: "MPS = 1 − MPC = 1 − 0.80 = 0.20. Multiplier k = 1 / (1 − MPC) = 1 / MPS = 1 / 0.20 = 5.0.",
    speedTactic: "Multiplier k = 1 ÷ (1 − MPC) = 1 ÷ MPS -> 1 ÷ 0.20 = 5!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 287,
    text: "Using the multiplier k = 5 (where MPC = 0.8), if autonomous government infrastructure spending rises by ₦20 billion, by how much does equilibrium National Income increase?",
    options: ["₦16 billion", "₦25 billion", "₦100 billion", "₦200 billion"],
    correctAnswer: 2,
    explanation: "ΔY = k × ΔG = 5 × ₦20 billion = ₦100 billion.",
    speedTactic: "ΔY = k × ΔInjection = 5 × 20 = ₦100 billion!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 288,
    text: "In the Circular Flow of Income (open economy with government), which THREE variables act as 'LEAKAGES' (withdrawals) vs 'INJECTIONS'?",
    options: [
      "Leakages: Investment, Gov't spending, Exports; Injections: Savings, Taxes, Imports",
      "Leakages: Savings (S), Taxes (T), Imports (M); Injections: Investment (I), Government spending (G), Exports (X)",
      "Leakages: Wages and Rent; Injections: Inflation",
      "All six are leakages"
    ],
    correctAnswer: 1,
    explanation: "Savings, taxes, and import spending divert income out of the domestic circular flow; investment, government purchases, and export sales inject spending back in (equilibrium requires S + T + M = I + G + X).",
    speedTactic: "Leakages = S + T + M (Save, Tax, Import); Injections = I + G + X (Invest, Gov't spend, Export)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 289,
    text: "Why is REAL GDP per capita a better gauge of average living standards over time than NOMINAL GDP?",
    options: [
      "Nominal GDP ignores services",
      "Real GDP removes price inflation distortion (using constant base-year prices) and dividing by population accounts for population growth",
      "Real GDP includes illegal drugs",
      "Nominal GDP excludes oil exports"
    ],
    correctAnswer: 1,
    explanation: "If prices double while physical output stays flat, Nominal GDP doubles falsely. Deflating by CPI/GDP deflator and dividing by population gives real output per person.",
    speedTactic: "Real GDP per head corrects for BOTH Inflation (constant prices) AND Population size!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 290,
    text: "Even Real GDP per capita has well-known limitations as a welfare measure because it omits:",
    options: [
      "Bank loans and exports",
      "Income inequality (distribution), unpaid household/subsistence work, leisure time, and environmental pollution/externalities",
      "Government defence spending",
      "Automobile manufacturing"
    ],
    correctAnswer: 1,
    explanation: "A high average GDP per head could hide extreme poverty alongside billionaire wealth, uncounted subsistence farming/housework, toxic air pollution, or 80-hour workweeks.",
    speedTactic: "GDP per head misses: Inequality + Subsistence/Unpaid housework + Pollution + Leisure!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 291,
    text: "How do DIRECT TAXES (e.g., Personal Income Tax, Company Profits Tax) differ from INDIRECT TAXES (e.g., VAT, Excise Duty, Import Tariff)?",
    options: [
      "Indirect taxes cannot be shifted to consumers",
      "Direct taxes are levied on income/wealth where impact and incidence rest on the SAME taxpayer; indirect taxes are levied on goods/expenditure and sellers shift part of the burden onto buyers via higher prices",
      "Only indirect taxes raise government revenue",
      "Direct taxes are always regressive"
    ],
    correctAnswer: 1,
    explanation: "With PAYE income tax, you bear the tax directly; with VAT or import duties, the importer/retailer remits the tax while shifting it into retail prices.",
    speedTactic: "Direct = on Income/Profit (cannot shift); Indirect = on Goods/Spending (shifted in price: VAT/Excise/Tariff)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 292,
    text: "Which tax system takes a LARGER PERCENTAGE of income from low-income households than from high-income households (for example, a flat ₦5,000 poll tax or high VAT on basic food)?",
    options: ["Progressive tax", "Proportional tax", "Regressive tax", "Capital gains tax"],
    correctAnswer: 2,
    explanation: "A ₦5,000 flat tax is 10% of a ₦50,000 wage but only 0.5% of a ₦1,000,000 salary—its effective percentage tax rate FALLS as income rises (regressive).",
    speedTactic: "Tax % rises with income = PROGRESSIVE (PAYE); % stays flat = PROPORTIONAL; % falls as income rises = REGRESSIVE (VAT/flat levy)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 293,
    text: "Which four 'Canons (Principles) of Good Taxation' were famously outlined by Adam Smith?",
    options: [
      "Secrecy, unpredictability, heaviness, and speed",
      "Equity (fairness/ability to pay), Certainty, Convenience, and Economy (low collection cost)",
      "Progressivity, inflation, tariffs, and borrowing",
      "Uniformity, scarcity, portability, and divisibility"
    ],
    correctAnswer: 1,
    explanation: "Smith's four canons require taxes to match ability to pay (Equity), have clear timing/amount (Certainty), suit payment timing like PAYE (Convenience), and cost little to collect relative to yield (Economy).",
    speedTactic: "Adam Smith's 4 Tax Canons (ECCE): Equity + Certainty + Convenience + Economy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 294,
    text: "Given Country X has GDP at market prices = ₦500bn, Indirect Taxes = ₦40bn, and Subsidies = ₦15bn, calculate GDP at FACTOR COST.",
    options: ["₦555bn", "₦525bn", "₦475bn", "₦445bn"],
    correctAnswer: 2,
    explanation: "Market prices inflate values by indirect taxes and lower them by subsidies: GDP(factor cost) = GDP(market price) − Indirect Taxes + Subsidies = 500 − 40 + 15 = ₦475bn.",
    speedTactic: "Factor Cost = Market Price − Indirect Tax + Subsidy = 500 − 40 + 15 = ₦475bn!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 295,
    text: "What is a GOVERNMENT BUDGET DEFICIT, and when is running a planned deficit deliberately recommended by Keynesian fiscal policy?",
    options: [
      "Tax revenue exceeds spending; recommended during hyperinflation",
      "Planned government expenditure EXCEEDS projected revenue; recommended during an economic RECESSION/depression to stimulate aggregate demand and jobs",
      "Imports equal exports",
      "Printing coins without minting"
    ],
    correctAnswer: 1,
    explanation: "During a slump with high unemployment, deficit spending injects net demand into the circular flow (contrasted with a budget surplus used to cool an overheating inflationary boom).",
    speedTactic: "Budget Deficit (G > T) -> fight RECESSION; Budget Surplus (T > G) -> fight BOOM INFLATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 296,
    text: "How does 'CROWDING OUT' occur when a government finances a large persistent budget deficit by borrowing heavily from domestic commercial banks?",
    options: [
      "Private firms borrow more cheaply at 0%",
      "Heavy government borrowing bids up market interest rates, discouraging private businesses from borrowing for productive capital investment",
      "Commercial banks double their branches",
      "Tax revenues triple instantly"
    ],
    correctAnswer: 1,
    explanation: "When government competes aggressively for scarce domestic loanable funds, interest rates rise and squeeze ('crowd out') private-sector investment.",
    speedTactic: "Gov't borrows heavily domestically -> Interest rates UP -> Private investment squeezed = CROWDING OUT!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 297,
    text: "Given a simple closed-economy consumption function C = 200 + 0.75Y (in ₦ billions) and autonomous Investment I = 100, find equilibrium National Income Y*.",
    options: ["₦400 billion", "₦800 billion", "₦1,200 billion", "₦1,500 billion"],
    correctAnswer: 2,
    explanation: "Y = C + I -> Y = 200 + 0.75Y + 100 -> 0.25Y = 300 -> Y* = 300 / 0.25 = ₦1,200 billion.",
    speedTactic: "Y = (Autonomous C + I) ÷ (1 − MPC) = (200 + 100) ÷ 0.25 = 300 × 4 = ₦1,200bn!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 298,
    text: "What is the key difference between INTERNAL (domestic) PUBLIC DEBT and EXTERNAL (foreign) PUBLIC DEBT?",
    options: [
      "Internal debt is owed by citizens to foreign banks; external debt is owed to domestic citizens",
      "Internal debt (e.g., FGN bonds held by local banks/pensioners) redistributes taxes and interest within the same country; external debt requires earning foreign exchange via exports to service principal and interest abroad",
      "Internal debt has no interest",
      "External debt never needs repayment"
    ],
    correctAnswer: 1,
    explanation: "Servicing external debt drains foreign currency reserves and real domestic output transferred abroad, whereas domestic debt stays inside the domestic circular flow.",
    speedTactic: "Internal debt = 'we owe ourselves' (naira stay home); External debt = drains FX reserves & real exports!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 299,
    text: "In Nigeria's federal fiscal federalism, which tier of spending represents CAPITAL EXPENDITURE rather than RECURRENT EXPENDITURE?",
    options: [
      "Monthly salaries of civil servants and ministry stationery",
      "Construction of highways, railways, hydroelectric dams, and university laboratories",
      "Annual electricity bills of ministries",
      "Routine fuel allowances"
    ],
    correctAnswer: 1,
    explanation: "Recurrent expenditure covers ongoing operational costs (wages, maintenance, debt interest), while capital expenditure creates durable physical/social assets.",
    speedTactic: "Recurrent = Monthly Salaries/Maintenance; Capital = Long-term Roads, Dams, Schools, Hospitals!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 300,
    text: "What is 'PERSONAL DISPOSABLE INCOME' (PDI)?",
    options: [
      "Gross National Product plus exports",
      "Personal Income minus Direct Personal Income Taxes (the net income households actually control to spend on consumption or save: PDI = C + S)",
      "Total company profits before tax",
      "Only government salaries"
    ],
    correctAnswer: 1,
    explanation: "Once PAYE and direct personal levies are deducted from Personal Income, households allocate the remainder between Consumption (C) and Saving (S).",
    speedTactic: "Disposable Income (Yd) = Personal Income − Direct Taxes = C + S!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 301,
    text: "What is an 'AUTOMATIC STABILIZER' in fiscal policy?",
    options: [
      "A special parliamentary vote every month",
      "Built-in budget features—such as progressive income taxes and unemployment benefits—that automatically dampen booms (rising taxes) and cushion recessions (falling taxes/higher welfare) without new legislation",
      "Devaluing the naira manually",
      "Setting fixed bread prices"
    ],
    correctAnswer: 1,
    explanation: "In a boom, rising incomes push earners into higher tax brackets automatically cooling spending; in a slump, tax takes fall automatically leaving more disposable income.",
    speedTactic: "No new bill needed -> Progressive tax + Welfare automatically smooth cycles = AUTOMATIC STABILIZER!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 302,
    text: "Which concept refers to a situation where high marginal tax rates discourage extra overtime work, drive businesses into tax evasion, and ultimately REDUCE total government tax revenue (illustrated by the Laffer Curve)?",
    options: [
      "Keynesian multiplier",
      "Disincentive effect of excessive direct taxation (past the optimal tax rate on the Laffer curve)",
      "Paradox of thrift",
      "Okun's law"
    ],
    correctAnswer: 1,
    explanation: "At 0% tax revenue is 0; at 100% tax nobody works so revenue is 0; between them, pushing rates past the revenue-maximizing peak shrinks the tax base.",
    speedTactic: "Laffer Curve = inverted U linking Tax Rate vs Revenue -> too-high rates hurt incentives & cut revenue!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 303,
    text: "What does the 'PARADOX OF THRIFT' (John Maynard Keynes) warn about during a recession?",
    options: [
      "Saving always doubles GDP during a slump",
      "If ALL households simultaneously try to save more by cutting consumption during a recession, aggregate demand plunges, shrinking national income and leaving total savings lower or unchanged",
      "Banks refuse to accept deposits",
      "Saving causes hyperinflation"
    ],
    correctAnswer: 1,
    explanation: "What is prudent for one family (cutting spending to save) becomes self-defeating when everyone does it simultaneously in a demand-deficient slump.",
    speedTactic: "Paradox of Thrift = everyone tries to save more in recession -> AD crashes -> GDP & total saving fall!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 304,
    text: "In the Income Method of National Income accounting, why is 'IMPUTED RENT' on owner-occupied houses included in GDP?",
    options: [
      "To punish homeowners with taxes",
      "Because housing provides real shelter services whether rented to a tenant or lived in by the owner—omitting owner-occupied housing would artificially shrink GDP whenever tenants buy homes",
      "Because houses are capital exports",
      "Because banks require it"
    ],
    correctAnswer: 1,
    explanation: "Consistent national accounts value housing services identically regardless of tenure by imputing market-equivalent rent to owner-occupied homes.",
    speedTactic: "Imputed rent ensures GDP doesn't drop just because a renter buys her own house!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 305,
    text: "What is a 'DEFLATIONARY GAP' vs an 'INFLATIONARY GAP' in Keynesian macroeconomics?",
    options: [
      "Deflationary gap = aggregate demand falls SHORT of full-employment output (causing unemployment); Inflationary gap = aggregate demand EXCEEDS full-employment output (pulling prices up)",
      "Inflationary gap causes massive unemployment",
      "Deflationary gap causes rising prices",
      "Both occur only when MPC = 0"
    ],
    correctAnswer: 0,
    explanation: "When AD < Y_full, idle factories create a deflationary/recessionary gap; when AD > Y_full, output cannot expand further so excess spending creates an inflationary gap.",
    speedTactic: "AD < Full Employment = Deflationary Gap (fix: cut T / raise G); AD > Full Employment = Inflationary Gap (fix: raise T / cut G)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 306,
    text: "If Disposable Income rises from ₦200bn to ₦250bn and Consumption rises from ₦180bn to ₦220bn, calculate both the Marginal Propensity to Consume (MPC) and the Marginal Propensity to Save (MPS).",
    options: [
      "MPC = 0.9, MPS = 0.1",
      "MPC = 0.8, MPS = 0.2",
      "MPC = 0.75, MPS = 0.25",
      "MPC = 0.88, MPS = 0.12"
    ],
    correctAnswer: 1,
    explanation: "ΔC = 220 − 180 = 40. ΔY = 250 − 200 = 50. MPC = ΔC / ΔY = 40 / 50 = 0.80. Since MPC + MPS = 1, MPS = 1 − 0.80 = 0.20.",
    speedTactic: "MPC = ΔC ÷ ΔY = 40 ÷ 50 = 0.8 -> MPS = 1 − 0.8 = 0.2!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 307,
    text: "Which tax is an AD VALOREM tax rather than a SPECIFIC tax?",
    options: [
      "₦500 per carton of bottled drinks regardless of value",
      "A 7.5% Value Added Tax (VAT) calculated as a percentage of the selling price/value added",
      "₦200 per kilogram of imported rice",
      "A fixed ₦1,000 flat poll levy"
    ],
    correctAnswer: 1,
    explanation: "Ad valorem ('according to value') taxes charge a percentage of price/value (like 7.5% VAT), whereas specific taxes charge a flat naira sum per physical unit.",
    speedTactic: "Ad valorem = % of VALUE (VAT); Specific = fixed ₦ per physical UNIT (kg/litre)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 308,
    text: "What is 'INCIDENCE OF TAXATION'?",
    options: [
      "The day Parliament passes the finance bill",
      "Who ultimately bears the actual final money burden of a tax after prices and wages adjust (impact = who hands cash to taxman; incidence = who suffers the final economic burden)",
      "The cost of printing tax receipts",
      "Illegal tax evasion"
    ],
    correctAnswer: 1,
    explanation: "A manufacturer pays excise duty initially (impact), but passes much of it onto shoppers via higher shelf prices (final incidence).",
    speedTactic: "IMPACT = first payer to taxman; INCIDENCE = final bearer of the money burden!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 309,
    text: "Why is the VALUE ADDED TAX (VAT) often praised for raising huge stable revenue yet criticized by equity advocates?",
    options: [
      "It is difficult to collect and kills exports",
      "It has a broad tax base and is relatively hard to evade at every stage, yet as a flat consumption rate it tends to be REGRESSIVE against poorer families who spend most of their income",
      "Only millionaires pay VAT",
      "It applies strictly to income"
    ],
    correctAnswer: 1,
    explanation: "Because poor households spend nearly 100% of income on consumption while rich households save a large fraction, VAT takes a higher share of a poor family's income unless essentials are zero-rated.",
    speedTactic: "VAT pro = Broad base/hard to evade; Con = Regressive unless basic food/medicine exempted!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 310,
    text: "Which institution handles federal tax collection for Company Income Tax, VAT, and Petroleum Profits Tax in Nigeria?",
    options: [
      "Central Bank of Nigeria (CBN)",
      "Federal Inland Revenue Service (FIRS)",
      "Nigeria Customs Service only",
      "Debt Management Office (DMO)"
    ],
    correctAnswer: 1,
    explanation: "FIRS administers federal corporate/VAT/PPT taxes, State Internal Revenue Services collect personal PAYE taxes, and Customs collects import/excise border duties.",
    speedTactic: "Federal Corporate/VAT taxes = FIRS; State PAYE = SIRS; Border duties = Customs; Debt = DMO!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 311,
    text: "What happens if an economy has Nominal GDP of ₦600 trillion in 2025 and the GDP Price Deflator (with base year 2020 = 100) is 200?",
    options: [
      "Real GDP = ₦1,200 trillion",
      "Real GDP = ₦300 trillion",
      "Real GDP = ₦400 trillion",
      "Real GDP = ₦600 trillion"
    ],
    correctAnswer: 1,
    explanation: "Real GDP = (Nominal GDP / GDP Deflator) × 100 = (600 / 200) × 100 = ₦300 trillion.",
    speedTactic: "Real GDP = (Nominal GDP ÷ Deflator) × 100 = (600 ÷ 200) × 100 = ₦300T!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 312,
    text: "What is the 'BALANCED BUDGET MULTIPLIER' when government spending increases by ₦50bn AND lump-sum taxes increase by the exact same ₦50bn (assuming MPC = 0.8)?",
    options: ["0", "1 (Net GDP rises by ₦50bn)", "4", "5"],
    correctAnswer: 1,
    explanation: "Spending multiplier = 1/(1−0.8) = +5 (raises Y by +250bn). Tax multiplier = −MPC/(1−MPC) = −4 (lowers Y by −200bn). Net ΔY = +250 − 200 = +₦50bn -> Balanced budget multiplier ALWAYS equals 1!",
    speedTactic: "Balanced Budget Multiplier (ΔG = ΔT) ALWAYS equals +1 (ΔY = ΔG)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 313,
    text: "Which Nigerian fiscal arrangement divides federally collected revenues (into the Federation Account) vertically among the Federal, State, and Local Governments?",
    options: [
      "Monetary Policy Committee",
      "Revenue Allocation Formula (administered via FAAC / RMAFC)",
      "Stock Exchange listing rules",
      "Import tariff schedule"
    ],
    correctAnswer: 1,
    explanation: "The Revenue Mobilisation Allocation and Fiscal Commission (RMAFC) advises on vertical (FG/State/LG) and horizontal (population, equality, derivation, internal revenue effort) sharing.",
    speedTactic: "Sharing Federation Account across FG/States/LGs = REVENUE ALLOCATION (FAAC/RMAFC)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 314,
    text: "In National Income accounting, what is 'STOCK APPRECIATION' (inventory revaluation) and why is it deducted from nominal profits in the Income Method?",
    options: [
      "It represents actual extra physical goods produced",
      "It is purely a paper profit caused by rising prices of unsold inventory sitting in warehouses rather than new real production",
      "It is an export subsidy",
      "It represents workers' overtime pay"
    ],
    correctAnswer: 1,
    explanation: "Only physical changes in inventories reflect current production; price inflation on existing stock must be stripped out.",
    speedTactic: "Deduct Stock Appreciation because inflation on old warehouse goods is NOT new output!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 315,
    text: "Which of the following is an example of TAX AVOIDANCE (legal) vs TAX EVASION (illegal)?",
    options: [
      "Hiding cash sales off the books is legal tax avoidance",
      "Claiming legitimate statutory pension/mortgage reliefs to minimize tax legally is TAX AVOIDANCE; deliberately under-reporting income or falsifying invoices is criminal TAX EVASION",
      "Both are criminal felonies",
      "Neither changes tax paid"
    ],
    correctAnswer: 1,
    explanation: "Tax avoidance uses lawful exemptions and loopholes; tax evasion breaks the law through concealment or fraud.",
    speedTactic: "Tax AVOIDANCE = legal use of reliefs/loopholes; Tax EVASION = illegal hiding/fraud!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 316,
    text: "Given C = 1,200, I = 400, G = 350, X = 250, and M = 300 (in ₦bn), what is GDP at market prices?",
    options: ["₦2,500bn", "₦1,900bn", "₦2,200bn", "₦1,800bn"],
    correctAnswer: 1,
    explanation: "GDP = C + I + G + (X − M) = 1,200 + 400 + 350 + (250 − 300) = 1,950 − 50 = ₦1,900bn.",
    speedTactic: "1200 + 400 + 350 + 250 − 300 = 1950 − 50 = ₦1,900bn!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 317,
    text: "Why is 'DEBT SERVICING' (interest + principal repayments) a dangerous fiscal burden when public debt grows too rapidly relative to government revenue?",
    options: [
      "It creates free roads",
      "Rising debt-service payments swallow a huge share of annual tax revenue, leaving little money for healthcare, education, and capital infrastructure",
      "It automatically eliminates inflation",
      "It doubles export volume"
    ],
    correctAnswer: 1,
    explanation: "High debt-service-to-revenue ratios force governments into more borrowing ('debt trap') or sharp cuts to essential social and capital budgets.",
    speedTactic: "High debt servicing crowds out health, schools, & roads -> risks Debt Trap!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 318,
    text: "What is the 'ACCELERATOR PRINCIPLE' in macroeconomics?",
    options: [
      "Taxes accelerate consumer spending",
      "Induced net investment (demand for new machines/factories) depends on the RATE OF CHANGE (growth) of consumer demand/output—so even a slowdown in consumption growth can cause investment to fall",
      "Banks accelerate inflation by cutting rates",
      "Exports always equal imports"
    ],
    correctAnswer: 1,
    explanation: "Interaction between Keynes's Multiplier and the Accelerator explains why business cycles (booms and recessions) swing more violently in capital-goods industries.",
    speedTactic: "Multiplier = ΔI -> bigger ΔY; Accelerator = ΔY (rate of growth) -> bigger ΔI!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 319,
    text: "Which income components are summed together in the INCOME METHOD of calculating Gross Domestic Income?",
    options: [
      "Savings + Taxes + Imports",
      "Compensation of employees (wages/salaries) + Rent + Interest + Mixed/self-employed income + Corporate profits (plus indirect taxes less subsidies for market prices)",
      "Exports + Consumption + Pension transfers",
      "Only government salaries"
    ],
    correctAnswer: 1,
    explanation: "Every naira spent on final output becomes factor income (wages + rent + interest + profits), reconciling Income and Expenditure GDP.",
    speedTactic: "Income GDP = Wages + Rent + Interest + Profits (+ Depreciation + Net Indirect Taxes for GDP at m.p.)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 320,
    text: "Why does financing a government budget deficit by 'WAYS AND MEANS' (borrowing directly from the Central Bank / printing money) fuel rapid inflation?",
    options: [
      "It removes cash from commercial banks",
      "It injects brand-new high-powered money into the economy without matching increases in real goods output",
      "It raises income taxes automatically",
      "It reduces consumer demand"
    ],
    correctAnswer: 1,
    explanation: "Monetizing deficits directly expands the monetary base (M in MV = PT); unlike borrowing genuine savings from the public, Central Bank deficit financing creates inflationary excess demand.",
    speedTactic: "Borrowing directly from Central Bank (printing money) = Monetizing Deficit -> fuels INFLATION!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
