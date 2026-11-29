import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'International Organizations (ECOWAS, AU, UN & Commonwealth)';
const TAG = LIKELY_REPEATED_TAG;

export const governmentTopic10: Question[] = [
  {
    id: 361,
    text: "When and where was the ORGANIZATION OF AFRICAN UNITY (OAU) founded, and when was it formally succeeded by the AFRICAN UNION (AU)?",
    options: [
      "Founded 1945 in Lagos; became AU in 1991",
      "OAU founded May 25, 1963 in Addis Ababa (Ethiopia); formally transformed into the African Union (AU) in July 2002 in Durban, South Africa (following the 1999 Sirte Declaration and 2000 Lomé Constitutive Act)",
      "Founded 1975 in Abuja; became AU in 2010",
      "Founded 1960 in Accra; became AU in 1980"
    ],
    correctAnswer: 1,
    explanation: "With Diallo Telli as first OAU Secretary-General (1964) and Addis Ababa remaining the permanent headquarters, the AU upgraded OAU's decolonization focus to economic integration, democracy, and peace enforcement.",
    speedTactic: "OAU = May 25, 1963 (Addis Ababa) -> AU = July 2002 (Durban, after 2000 Lomé Act)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 362,
    text: "Which four principal institutions replaced or upgraded the old OAU machinery inside the AFRICAN UNION (AU)?",
    options: [
      "Security Council, IMF, WTO, and NATO",
      "Assembly of Heads of State and Government, Executive Council, AU Commission (replacing Secretariat), Pan-African Parliament, Peace and Security Council (PSC), and African Court of Justice/Human Rights",
      "House of Lords, Senate, and Privy Council",
      "Only a single Secretary-General"
    ],
    correctAnswer: 1,
    explanation: "Unlike the OAU's toothless Liberation/Mediation bodies, the AU created a 15-member Peace and Security Council (PSC) and Pan-African Parliament (Midrand, South Africa) plus suspension rules against military coups.",
    speedTactic: "AU upgrades over OAU = AU Commission + Peace & Security Council (PSC) + Pan-African Parliament + Anti-Coup suspension!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 363,
    text: "When and by whose primary diplomatic initiative was ECOWAS (Economic Community of West African States) established?",
    options: [
      "May 28, 1975 via the Treaty of Lagos—spearheaded notably by Nigeria (General Yakubu Gowon) and Togo (President Gnassingbé Eyadéma)",
      "October 1, 1960 in London",
      "July 2002 in Addis Ababa",
      "January 1945 in San Francisco"
    ],
    correctAnswer: 0,
    explanation: "Fifteen West African countries signed the Treaty of Lagos on May 28, 1975 (later revised in Cotonou 1993) with permanent Commission headquarters in Abuja, Nigeria.",
    speedTactic: "ECOWAS = May 28, 1975 (Treaty of Lagos) | Spearheaded by Gowon (Nigeria) & Eyadéma (Togo) | HQ: ABUJA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 364,
    text: "Where is the permanent headquarters of the ECOWAS Commission located, and where does the ECOWAS Fund (EBID — Bank for Investment and Development) sit?",
    options: [
      "Commission in Accra; Bank in Lagos",
      "ECOWAS Commission in Abuja (Nigeria); EBID (ECOWAS Bank for Investment and Development) in Lomé (Togo)",
      "Commission in Dakar; Bank in Abidjan",
      "Both sit in Addis Ababa"
    ],
    correctAnswer: 1,
    explanation: "Abuja hosts the ECOWAS Commission, Community Parliament, and Community Court of Justice, while Lomé hosts EBID.",
    speedTactic: "ECOWAS Commission/Parliament/Court = ABUJA; EBID Investment Bank = LOMÉ!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 365,
    text: "Which persistent structural obstacles have slowed ECOWAS's goal of full monetary union (single currency 'Eco') and seamless regional trade?",
    options: [
      "Too many high-speed bullet trains connecting capitals",
      "Francophone–Anglophone colonial/linguistic divide (CFA franc tied to Euro/France vs Naira/Cedi), unpaid member dues, weak intra-regional road/rail links, similar primary export profiles, and political instability/coups in the Sahel",
      "Lack of any member states",
      "Overwhelming surplus of industrial machinery"
    ],
    correctAnswer: 1,
    explanation: "Divergent inflation/fiscal convergence targets, multiple competing monetary zones (UEMOA vs WAMZ), and border delays impede deeper integration.",
    speedTactic: "ECOWAS hurdles = CFA vs WAMZ divide + Poor transport + Similar raw exports + Unpaid dues + Coups!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 366,
    text: "Which five countries hold PERMANENT SEATS AND VETO POWER on the 15-member UNITED NATIONS SECURITY COUNCIL (UNSC)?",
    options: [
      "USA, Germany, Japan, Nigeria, Brazil",
      "USA, United Kingdom, France, Russia (formerly USSR), and China",
      "India, Canada, Italy, China, South Africa",
      "USA, UK, Spain, Australia, Russia"
    ],
    correctAnswer: 1,
    explanation: "The five WWII Allied victors (P5: USA, UK, France, Russia, China) hold permanent membership and veto power, alongside 10 rotating non-permanent members elected for 2-year terms (no veto).",
    speedTactic: "UNSC Permanent Veto Five (P5) = USA, UK, France, Russia, China!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 367,
    text: "What are the SIX principal organs established by the 1945 UNITED NATIONS CHARTER (San Francisco)?",
    options: [
      "WHO, UNESCO, UNICEF, ILO, FAO, and IMF",
      "General Assembly, Security Council, Economic and Social Council (ECOSOC), Trusteeship Council (now suspended), International Court of Justice (ICJ), and the Secretariat",
      "NATO, OPEC, AU, ECOWAS, WTO, and EU",
      "Senate, House of Commons, Cabinet, and Supreme Court"
    ],
    correctAnswer: 1,
    explanation: "Note the critical distinction: WHO/UNESCO/ILO/IMF are SPECIALIZED AGENCIES of the UN, whereas the 6 Principal Organs are UNGA, UNSC, ECOSOC, Trusteeship Council, ICJ (in The Hague), and Secretariat (New York).",
    speedTactic: "6 UN Principal Organs = General Assembly + Security Council + ECOSOC + Trusteeship + ICJ (The Hague) + Secretariat!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 368,
    text: "Which UN principal organ is the ONLY one headquartered OUTSIDE New York City (sitting at the Peace Palace in The Hague, Netherlands)?",
    options: [
      "Security Council",
      "International Court of Justice (ICJ)",
      "General Assembly",
      "ECOSOC"
    ],
    correctAnswer: 1,
    explanation: "Composed of 15 independent judges elected for 9-year terms, the ICJ adjudicates legal disputes voluntarily submitted by states (like Nigeria vs Cameroon over Bakassi) and gives advisory opinions.",
    speedTactic: "ICJ = 15 judges, 9-year terms, Peace Palace at THE HAGUE, Netherlands!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 369,
    text: "How does voting in the UN GENERAL ASSEMBLY differ from voting in the UN SECURITY COUNCIL?",
    options: [
      "Nigeria has a veto in the General Assembly",
      "In the General Assembly, EVERY sovereign member state—large or small—has ONE equal vote (majority or 2/3 for key issues, resolutions mostly recommendatory); in the Security Council, substantive decisions require 9/15 votes WITH NO VETO ('concurring votes') from any of the P5",
      "General Assembly rulings are enforced immediately by nuclear missiles",
      "Security Council has 193 permanent members"
    ],
    correctAnswer: 1,
    explanation: "Because General Assembly resolutions are largely persuasive recommendations while Security Council Chapter VII resolutions are legally binding, African states demand permanent P5 UNSC reform (Ezulwini Consensus).",
    speedTactic: "UNGA = 1 country, 1 vote (non-binding); UNSC = Binding Chapter VII powers + P5 VETO!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 370,
    text: "Why did the UN TRUSTEESHIP COUNCIL formally suspend operations in 1994?",
    options: [
      "Because it ran out of funding",
      "Because it successfully fulfilled its mandate when Palau (the last UN Trust Territory—following earlier territories like Togo, Cameroon, and Tanganyika) achieved independence in 1994",
      "Because the Cold War began",
      "Because Britain vetoed its charter"
    ],
    correctAnswer: 1,
    explanation: "Created to oversee decolonization of former League Mandates and WWII territories, the Trusteeship Council completed its work when Palau attained independence in October 1994.",
    speedTactic: "Trusteeship Council suspended 1994 -> Last Trust Territory (Palau) became independent!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 371,
    text: "Which unique feature characterizes membership in the COMMONWEALTH OF NATIONS today?",
    options: [
      "Every member must adopt the British Pound Sterling",
      "A voluntary association of 56 largely former British territories (plus non-British entrants like Mozambique, Rwanda, Gabon, and Togo) sharing English heritage, parliamentary/rule-of-law ideals (Harare Declaration), sports (Commonwealth Games), and educational scholarships—without binding military obligations",
      "The British King exercises executive power inside Nigeria",
      "Members cannot belong to the African Union"
    ],
    correctAnswer: 1,
    explanation: "After the 1949 London Declaration allowed Republics (like India and later Nigeria in 1963) to remain members acknowledging the Monarch simply as symbolic Head of the Commonwealth, the group became a flexible diplomatic network.",
    speedTactic: "Commonwealth = Voluntary ex-British (+ Mozambique/Rwanda/Gabon/Togo) network promoting democracy (1991 Harare), trade & scholarships!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 372,
    text: "Under the 1991 'HARARE COMMONWEALTH DECLARATION', why was Nigeria suspended from the Commonwealth in November 1995 (and readmitted in May 1999)?",
    options: [
      "For winning the Commonwealth Games",
      "For gross human-rights violations and the execution of Ken Saro-Wiwa and the Ogoni Eight while under General Sani Abacha's military dictatorship—violating Harare principles on democracy and rule of law",
      "For adopting the naira",
      "For joining OPEC"
    ],
    correctAnswer: 1,
    explanation: "At the 1995 Auckland CHOGM, Commonwealth leaders suspended Nigeria under the Millbrook Action Programme until Obasanjo's democratic inauguration in May 1999.",
    speedTactic: "1991 Harare Declaration (democracy & rights) -> 1995 Ogoni execution -> Nigeria SUSPENDED -> Restored May 1999!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 373,
    text: "Match these key UN SPECIALIZED AGENCIES accurately to their core global mandates:",
    options: [
      "WHO = Banking; IMF = Vaccinations",
      "WHO = Global public health; UNESCO = Education, science & cultural heritage; ILO = Labour standards & workers' rights; FAO = Food & agriculture; UNICEF = Children's welfare",
      "ILO = Airspace security; FAO = Nuclear disarmament",
      "UNESCO = Oil quotas; WHO = Tariffs"
    ],
    correctAnswer: 1,
    explanation: "Note: WHO (Geneva), ILO (Geneva—only UN agency with tripartite government-employer-worker representation, founded 1919), UNESCO (Paris), FAO (Rome), UNICEF (New York), IMF/World Bank (Washington D.C.).",
    speedTactic: "WHO (Health/Geneva), UNESCO (Edu-Sci-Culture/Paris), ILO (Labour/Geneva), FAO (Food/Rome), UNICEF (Kids/NY)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 374,
    text: "Who is the CHIEF ADMINISTRATIVE OFFICER of the United Nations, appointed by the General Assembly upon recommendation of the Security Council for a renewable 5-year term?",
    options: [
      "The Chief Justice of the ICJ",
      "The UN Secretary-General (heading the Secretariat—e.g., Trygve Lie, Dag Hammarskjöld, Boutros Boutros-Ghali, Kofi Annan, Ban Ki-moon, António Guterres)",
      "The President of the World Bank",
      "The Chairman of the African Union"
    ],
    correctAnswer: 1,
    explanation: "Article 99 empowers the Secretary-General to bring any threat to international peace directly to the Security Council's attention. Ghana's Kofi Annan (1997–2006) and Egypt's Boutros Boutros-Ghali (1992–96) served from Africa.",
    speedTactic: "Head of UN Secretariat (5-yr renewable) = SECRETARY-GENERAL (African UNSG: Boutros-Ghali & Kofi Annan)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 375,
    text: "Why did the OAU fail in several post-colonial conflicts (such as Biafra, early Chad, Rwanda 1994, and Somalia) before transforming into the AU?",
    options: [
      "Because it had too much enforcement funding",
      "Rigid adherence to absolute 'non-interference' in internal affairs, absence of a standing African peacekeeping force, chronic arrears in member dues, and frequent Cold War proxy meddling",
      "Because only five African countries joined",
      "Because it had too many veto powers"
    ],
    correctAnswer: 1,
    explanation: "While the OAU brilliantly aided Southern African decolonization via its Dar es Salaam Liberation Committee, its 'dictators' club' non-interference rule crippled crisis response until the AU's 2002 launch.",
    speedTactic: "OAU Achievements = Decolonization & Border stability; Failures = Rigid non-interference + No standing army + Unpaid dues!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 376,
    text: "What was the 'UN CHAPTER VII' enforcement action versus traditional 'PEACEKEEPING'?",
    options: [
      "Peacekeeping always invades nations without consent",
      "Traditional peacekeeping deploys lightly armed neutral 'Blue Helmets' WITH host-state consent after a ceasefire, whereas Chapter VII peace enforcement authorizes military force even without host consent to halt aggression or mass atrocities",
      "Chapter VII handles agricultural loans only",
      "Peacekeeping is run exclusively by the IMF"
    ],
    correctAnswer: 1,
    explanation: "Classic examples: ONUC (Congo 1960) began as peacekeeping; Desert Storm (1991 against Iraq invading Kuwait) exemplified UNSC Chapter VII enforcement.",
    speedTactic: "Host consent + Monitor ceasefire = Peacekeeping; Coercive UNSC military mandate = Chapter VII Peace Enforcement!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 377,
    text: "Which landmark 1979 ECOWAS Protocol transformed regional mobility across West Africa, allowing citizens to visit member states visa-free for 90 days?",
    options: [
      "Protocol on Nuclear Energy",
      "ECOWAS Protocol on Free Movement of Persons, Residence and Establishment",
      "Protocol on Single Monetary Tariffs",
      "Protocol on Maritime Boundaries"
    ],
    correctAnswer: 1,
    explanation: "Using the common ECOWAS Travel Certificate / ECOWAS Passport, citizens enjoy visa-free 90-day regional entry—one of ECOWAS's most tangible achievements.",
    speedTactic: "90-day visa-free regional travel = ECOWAS Free Movement Protocol (1979)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 378,
    text: "Which two world powers caused the LEAGUE OF NATIONS (1919–1946) to collapse, teaching founders of the 1945 UN to include the USA, USSR, and Security Council enforcement teeth?",
    options: [
      "Nigeria and Ghana",
      "The League lacked major powers (the USA never joined, USSR/Germany/Japan left), lacked binding military enforcement, and failed to stop Italian (Abyssinia/Ethiopia 1935), Japanese, and Nazi aggression leading to WWII",
      "The League had too many peacekeeping soldiers",
      "The League prohibited trade treaties"
    ],
    correctAnswer: 1,
    explanation: "Replacing the weak unanimous-vote League of Nations, the 1945 UN anchored all great powers inside the Security Council with Chapter VII enforcement authority.",
    speedTactic: "Why League of Nations died -> No USA + No military teeth + Failed to stop Italy/Japan/Hitler -> Born 1945 UN!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 379,
    text: "Which African organization was founded in 1964 by the OAU to protect the status of African liberation movements fighting white-minority rule in Angola, Mozambique, Zimbabwe, Namibia, and South Africa?",
    options: [
      "ECOWAS Monitoring Group",
      "OAU Liberation Committee (headquartered in Dar es Salaam, Tanzania)",
      "Trusteeship Council",
      "Commonwealth Secretariat"
    ],
    correctAnswer: 1,
    explanation: "Operating from Tanzania with heavy financial and diplomatic backing from Nigeria, the OAU Liberation Committee coordinated arms, funds, and UN pressure until 1994 apartheid ended.",
    speedTactic: "Decolonization engine of OAU (Dar es Salaam) = OAU LIBERATION COMMITTEE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 380,
    text: "Which continent-wide AU initiative launched operationally in 2021 aims to eliminate tariffs on 90% of goods and forge a single continental market of 1.3+ billion people?",
    options: [
      "SADC",
      "African Continental Free Trade Area (AfCFTA, Secretariat in Accra, Ghana)",
      "OPEC",
      "Commonwealth Free Zone"
    ],
    correctAnswer: 1,
    explanation: "Signed in Kigali (2018) and ratified by Nigeria in 2020 with Secretariat in Accra, AfCFTA represents the AU Agenda 2063 flagship economic market.",
    speedTactic: "AU continent-wide single trade market (HQ: Accra) = AfCFTA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 381,
    text: "What is the 'ECOWAS COMMUNITY COURT OF JUSTICE' (sitting in Abuja) notably empowered to hear under its 2005 Supplementary Protocol?",
    options: [
      "Only border boundary disputes between European nations",
      "Direct human-rights violation lawsuits brought by INDIVIDUAL West African citizens against member governments without first exhausting local domestic appeals",
      "Criminal murder trials for local police stations",
      "Domestic divorce petitions"
    ],
    correctAnswer: 1,
    explanation: "Unlike the ICJ (states only), the ECOWAS Court lets individual citizens sue member states directly for human-rights breaches.",
    speedTactic: "Individual citizens can sue ECOWAS states directly for human rights = ECOWAS COURT OF JUSTICE (Abuja)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 382,
    text: "Which organ of ECOWAS comprises the Presidents/Prime Ministers of member states and acts as the organization's highest policy-making body?",
    options: [
      "ECOWAS Parliament",
      "Authority of Heads of State and Government",
      "Council of Ministers",
      "Technical Commissions"
    ],
    correctAnswer: 1,
    explanation: "ECOWAS hierarchy: Authority of Heads of State and Government (supreme) -> Council of Ministers -> ECOWAS Commission (executive, upgraded from Secretariat in 2007) -> Community Parliament -> Community Court of Justice.",
    speedTactic: "Supreme ECOWAS decision body = Authority of Heads of State and Government!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 383,
    text: "How does 'OPEC' stabilize global oil markets, and what challenge weakens OPEC's collective discipline?",
    options: [
      "OPEC sets consumer bread prices",
      "OPEC assigns production quotas to member exporters to support fair oil prices—yet quota cheating by cash-strapped members and surges in non-OPEC output (e.g., US shale) weaken price control",
      "OPEC prohibits oil refining",
      "OPEC belongs exclusively to European buyers"
    ],
    correctAnswer: 1,
    explanation: "Founded in Baghdad in September 1960 (HQ moved to Vienna in 1965), OPEC faces collective-action temptation whenever members exceed assigned barrels.",
    speedTactic: "OPEC founded 1960 (HQ: Vienna) -> Uses production quotas; Weakened by quota cheating + non-OPEC supply!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 384,
    text: "What is 'UNESCO' best known for protecting globally besides education and literacy?",
    options: [
      "Fixing exchange rates",
      "Designating World Heritage Sites, promoting scientific cooperation, and safeguarding cultural heritage and press freedom",
      "Deploying armed troops to conflict zones",
      "Managing global customs tariffs"
    ],
    correctAnswer: 1,
    explanation: "UNESCO (Paris) designated Nigerian World Heritage Sites like Sukur Cultural Landscape and Osun-Osogbo Sacred Grove.",
    speedTactic: "Education, Science, Culture & World Heritage Sites (HQ: Paris) = UNESCO!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 385,
    text: "What is the 'EZULWINI CONSENSUS' championed by the African Union regarding UNITED NATIONS REFORM?",
    options: [
      "Abolishing the UN General Assembly",
      "Africa's common demand for at least TWO permanent seats with full veto power (alongside two more non-permanent seats) on a reformed UN Security Council—for which Nigeria, South Africa, and Egypt are leading contenders",
      "Moving UN headquarters to London",
      "Disbanding UN peacekeeping"
    ],
    correctAnswer: 1,
    explanation: "Adopted in 2005 in Swaziland (Eswatini), the Ezulwini Consensus seeks to correct Africa's historical lack of permanent representation despite most UNSC agenda items concerning Africa.",
    speedTactic: "Africa's 2005 demand for 2 Permanent Veto UNSC seats = EZULWINI CONSENSUS!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 386,
    text: "Which non-aligned global organization, founded formally at the 1961 Belgrade Conference (following the 1955 Bandung Conference), brought newly independent Asian and African states together?",
    options: [
      "NATO",
      "Non-Aligned Movement (NAM)",
      "Warsaw Pact",
      "OECD"
    ],
    correctAnswer: 1,
    explanation: "Inspired by Nehru (India), Nasser (Egypt), Tito (Yugoslavia), Sukarno (Indonesia), and Nkrumah (Ghana), NAM championed decolonization, disarmament, and independence from Cold War military blocs.",
    speedTactic: "1955 Bandung -> 1961 Belgrade (Nehru, Nasser, Tito, Nkrumah) = NON-ALIGNED MOVEMENT (NAM)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 387,
    text: "Which UN body supervises ECOSOC's specialized agencies and coordinates global economic, human-rights, and sustainable development policy (SDGs)?",
    options: [
      "Trusteeship Council",
      "Economic and Social Council (ECOSOC, 54 rotating members)",
      "ICJ",
      "OPEC"
    ],
    correctAnswer: 1,
    explanation: "With 54 elected UN members serving staggered 3-year terms, ECOSOC links UN specialized agencies (WHO, UNESCO, ILO, FAO) and NGOs on development, health, and human rights.",
    speedTactic: "54-member UN coordinator of Specialized Agencies & SDGs = ECOSOC!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 388,
    text: "Why did Nigeria and South Africa cooperate in creating the 'AFRICAN PEER REVIEW MECHANISM (APRM)' under NEPAD?",
    options: [
      "To grade primary school exams",
      "So African countries voluntarily open their political, economic, and corporate governance records to impartial peer assessment by fellow Africans to raise accountability and attract investment",
      "To ban multi-party elections",
      "To replace the African Development Bank"
    ],
    correctAnswer: 1,
    explanation: "Voluntary self-monitoring through APRM signals institutional credibility without perceived Western neo-colonial imposition.",
    speedTactic: "Voluntary African governance self-audit under AU/NEPAD = APRM!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 389,
    text: "Which recent crisis tested ECOWAS's 2001 'PROTOCOL ON DEMOCRACY AND GOOD GOVERNANCE' (Zero Tolerance for Unconstitutional Change of Government)?",
    options: [
      "Peaceful elections in Ghana",
      "The wave of military coups in Mali (2020/21), Guinea (2021), Burkina Faso (2022), and Niger (2023)—resulting in suspensions, sanctions, and the 2024–25 withdrawal announcement by Mali, Burkina Faso, and Niger (AES)",
      "Creation of the naira in 1973",
      "Opening of the Abuja–Kaduna railway"
    ],
    correctAnswer: 1,
    explanation: "Testing regional solidarity and sanction limits, military juntas in Mali, Burkina Faso, and Niger formed the Alliance of Sahel States (AES) amid regional diplomatic deadlock.",
    speedTactic: "ECOWAS anti-coup rule tested by 2020–23 Sahel coups (Mali, Guinea, Burkina, Niger -> AES withdrawal crisis)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 390,
    text: "What was the 'AFRICAN DEVELOPMENT BANK (AfDB)', founded in 1964 (headquartered in Abidjan, Côte d'Ivoire), created to achieve?",
    options: [
      "Deploy peacekeeping armies",
      "Mobilize concessional and commercial capital for African infrastructure (power, roads, agriculture, water) and poverty-reduction projects—notably supported by Nigeria's Trust Fund (NTF, 1976)",
      "Print a single African passport",
      "Regulate European central banks"
    ],
    correctAnswer: 1,
    explanation: "In 1976, Nigeria established the Nigeria Trust Fund (NTF) inside the AfDB with its oil boom earnings to extend soft loans to poorer African nations.",
    speedTactic: "AfDB (HQ: Abidjan) + 1976 Nigeria Trust Fund (NTF) -> Soft infrastructure loans for Africa!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 391,
    text: "Which landmark 1981 regional human-rights treaty was adopted by the OAU in Nairobi and later domesticated into Nigerian law?",
    options: [
      "Treaty of Rome",
      "African Charter on Human and Peoples' Rights (Banjul Charter)",
      "Magna Carta",
      "Marshall Plan"
    ],
    correctAnswer: 1,
    explanation: "Domesticated by Nigeria's National Assembly (Cap A9 LFN), the African Charter uniquely combines individual civil/political rights with socio-economic and collective peoples' rights.",
    speedTactic: "1981 OAU Human Rights Treaty (Banjul Charter, domesticated in Nigeria) = AFRICAN CHARTER ON HUMAN & PEOPLES' RIGHTS!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 392,
    text: "Why is the 'VETO POWER' of the five permanent UN Security Council members frequently criticized by developing nations?",
    options: [
      "Because it passes resolutions too rapidly",
      "Because a SINGLE P5 member can unilaterally block urgent UN action to stop wars or genocide whenever its own geopolitical ally or interest is involved—paralyzing collective security",
      "Because developing states hold too many vetoes",
      "Because it applies only to cultural heritage sites"
    ],
    correctAnswer: 1,
    explanation: "Throughout the Cold War and modern conflicts (Ukraine, Gaza, Syria), P5 vetoes frequently gridlocked Security Council enforcement.",
    speedTactic: "UNSC Veto flaw = Single P5 member can paralyze UN peace action to shield itself or allies!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 393,
    text: "Which organ of the Commonwealth meets every two years (CHOGM) to deliberate on democracy, climate, trade, and suspension/readmission decisions?",
    options: [
      "Commonwealth Heads of Government Meeting (CHOGM)",
      "Commonwealth Security Council",
      "British House of Lords",
      "ECOWAS Parliament"
    ],
    correctAnswer: 0,
    explanation: "CHOGM rotates among member nations every two years, supported permanently by the London-based Commonwealth Secretariat.",
    speedTactic: "Biennial summit of Commonwealth leaders = CHOGM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 394,
    text: "What was the 'MONETARY UNION' dream of ECOWAS through the West African Monetary Zone (WAMZ — Nigeria, Ghana, Sierra Leone, Gambia, Guinea, Liberia)?",
    options: [
      "Adopting the US Dollar",
      "Converging inflation, fiscal deficits, and reserves to launch a common currency ('Eco') merging eventually with the francophone UEMOA CFA zone",
      "Banning commercial banks",
      "Returning to cowrie shells"
    ],
    correctAnswer: 1,
    explanation: "Missed macroeconomic convergence criteria (inflation <10%, deficit <3% of GDP, 3+ months import reserves) and the COVID-19/FX shocks repeatedly postponed the Eco launch.",
    speedTactic: "ECOWAS single currency project = ECO (delayed by inflation/deficit convergence & CFA disagreements)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 395,
    text: "How are 'NON-GOVERNMENTAL ORGANIZATIONS (INGOs)' like the International Committee of the Red Cross (ICRC) or Médecins Sans Frontières distinct from INTER-GOVERNMENTAL ORGANIZATIONS (IGOs) like the UN or AU?",
    options: [
      "INGOs are created by sovereign states signing formal treaties",
      "IGOs (UN, AU, ECOWAS) are formed by sovereign national governments via treaties, whereas INGOs (ICRC, Amnesty International) are private, non-profit transnational civic bodies operating across borders independently of state membership",
      "IGOs never employ diplomats",
      "INGOs possess UN Security Council veto power"
    ],
    correctAnswer: 1,
    explanation: "IGOs represent sovereign member states; INGOs mobilize private humanitarian, medical, or human-rights advocacy globally.",
    speedTactic: "Treaty of sovereign States = IGO (UN, AU, ECOWAS); Private cross-border civic/aid body = INGO (Red Cross, Amnesty)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 396,
    text: "Which landmark 1991 OAU treaty signed in Nigeria established the timetable for the African Economic Community (AEC) culminating in continental economic and monetary union?",
    options: [
      "Treaty of Lagos (1975)",
      "Abuja Treaty (1991)",
      "Lomé Convention (1975)",
      "Greentree Agreement (2006)"
    ],
    correctAnswer: 1,
    explanation: "Signed in Abuja in June 1991, the Abuja Treaty designed a 34-year, six-stage roadmap building regional blocs (ECOWAS, SADC, EAC, COMESA) into an African Economic Community (accelerated via AfCFTA).",
    speedTactic: "1991 African Economic Community roadmap signed in Nigeria = ABUJA TREATY!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 397,
    text: "Why did Nigeria help establish the 'ECOMOG' standing regional intervention precedent under the 1993 Revised ECOWAS Treaty?",
    options: [
      "To abolish all national armies",
      "Because civil wars in Liberia and Sierra Leone showed regional refugee crises and state collapse spill rapidly across borders unless ECOWAS possesses collective conflict-prevention and mediation machinery",
      "To invade Europe",
      "To enforce colonial taxes"
    ],
    correctAnswer: 1,
    explanation: "Building on ECOMOG, ECOWAS created its 1999 Mechanism for Conflict Prevention, Management, Resolution, Peacekeeping and Security.",
    speedTactic: "Cross-border spillover of Liberia/Sierra Leone wars -> ECOWAS shifted from pure trade to REGIONAL COLLECTIVE SECURITY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 398,
    text: "Which Nigerian diplomat served as Chair of the UN Special Committee Against Apartheid (1984–1994) and later Chief of Staff to the UN Secretary-General?",
    options: [
      "Professor Ibrahim Agboola Gambari",
      "Herbert Macaulay",
      "Chief Obafemi Awolowo",
      "Sir Louis Chick"
    ],
    correctAnswer: 0,
    explanation: "Prof. Ibrahim Gambari played distinguished roles at the UN, led UNAMID in Darfur, and served as Nigeria's Foreign Minister (1984–85) and Chief of Staff (2020–23).",
    speedTactic: "Long-serving Nigerian UN envoy & Anti-Apartheid Chair = PROF. IBRAHIM GAMBARI!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 399,
    text: "What is the 'INTERNATIONAL MONETARY FUND (IMF)' primarily mandated to do within the UN specialized economic system compared with the WORLD BANK?",
    options: [
      "IMF builds rural primary schools; World Bank controls nuclear weapons",
      "IMF oversees global exchange-rate stability and grants short-term loans for Balance of Payments crises, whereas the World Bank (IBRD/IDA) finances long-term capital infrastructure and poverty-reduction development projects",
      "IMF sets tariffs exclusively",
      "Both have identical mandates"
    ],
    correctAnswer: 1,
    explanation: "Created together at the 1944 Bretton Woods Conference, the IMF stabilizes macroeconomic/FX liquidity while the World Bank funds dams, power grids, education, and roads.",
    speedTactic: "1944 Bretton Woods Twins: Short-term BOP/FX rescue = IMF; Long-term development projects = WORLD BANK!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 400,
    text: "Which overall lesson best explains why active membership in ECOWAS, the African Union, the Commonwealth, and the United Nations remains vital for Nigeria?",
    options: [
      "It exempts Nigeria from paying external debts",
      "Multilateral organizations amplify Nigeria's regional trade market, pool security against terrorism/cross-border crime, resolve disputes peacefully (as over Bakassi), and give Africa collective bargaining weight in global governance",
      "It replaces Nigeria's Constitution automatically",
      "It eliminates the need for domestic productivity"
    ],
    correctAnswer: 1,
    explanation: "From peace operations (ONUC, ECOMOG, MNJTF) and AfCFTA trade to health/education aid (WHO, UNICEF, UNESCO), multilateralism multiplies sovereign reach when backed by strong domestic governance.",
    speedTactic: "Why join IGOs? Bigger trade markets + Collective security + Peaceful conflict resolution + Global voice!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  }
];
