import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Basic Concepts, Political Ideologies & Systems of Government';
const TAG = LIKELY_REPEATED_TAG;

export const governmentTopic01: Question[] = [
  {
    id: 1,
    text: "Which four essential attributes MUST exist for a political community to qualify as a sovereign STATE in international law?",
    options: [
      "Oil wealth, written constitution, bicameral parliament, and a single language",
      "Defined territory, permanent population, organized government, and sovereignty",
      "Political parties, military bases abroad, state religion, and unitary rule",
      "Shared ancestry, common currency, colonial history, and federal courts"
    ],
    correctAnswer: 1,
    explanation: "Under the Montevideo Convention and classical political science, a State requires a defined territory, permanent population, effective government, and sovereignty (independence from external control).",
    speedTactic: "4 Pillars of a State = Territory + Population + Government + Sovereignty!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 2,
    text: "How does POLITICAL POWER differ fundamentally from POLITICAL AUTHORITY?",
    options: [
      "Power is inherited only by monarchs, whereas authority belongs only to judges",
      "Power is the capacity to compel obedience even through coercion or sanctions, whereas authority is the recognized, legitimate RIGHT to command obedience",
      "Authority relies solely on military force, whereas power relies on persuasion",
      "There is no difference; both terms are synonymous"
    ],
    correctAnswer: 1,
    explanation: "An armed robber wields raw power without authority; a democratically elected judge or president exercises authority—rightful, accepted power backed by law or custom.",
    speedTactic: "Power = Ability to force compliance; Authority = Recognized RIGHT to rule!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 3,
    text: "According to Max Weber's classic typology, which three pure sources of LEGITIMATE AUTHORITY exist in societies?",
    options: [
      "Economic, military, and judicial authority",
      "Traditional, charismatic, and legal-rational authority",
      "Federal, unitary, and confederal authority",
      "Absolute, constitutional, and colonial authority"
    ],
    correctAnswer: 1,
    explanation: "Weber identified Traditional (custom/monarchy), Charismatic (extraordinary personal magnetism of a leader), and Legal-Rational (impersonal written laws and office rules) authority.",
    speedTactic: "Weber's 3 Authorities: Traditional (custom), Charismatic (heroic personality), Legal-Rational (constitution/law)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 4,
    text: "What does 'EXTERNAL SOVEREIGNTY' of a state signify?",
    options: [
      "The right of citizens to vote in local council elections",
      "Freedom from subjugation or dictation by any foreign power in conducting domestic and foreign affairs",
      "Supremacy of the Senate over the House of Representatives",
      "Control of local markets by municipal councils"
    ],
    correctAnswer: 1,
    explanation: "Internal sovereignty is supreme legal authority over persons and associations inside borders; external sovereignty is legal equality and independence among sovereign nations.",
    speedTactic: "Internal = Supreme inside borders; External = Independence from foreign control!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 5,
    text: "Which political thinker formulated the theory of 'SOVEREIGNTY' in his 1576 work 'Six Books of the Commonwealth' and defined it as supreme power over citizens unrestrained by law?",
    options: [
      "John Locke",
      "Jean Bodin",
      "Baron de Montesquieu",
      "Karl Marx"
    ],
    correctAnswer: 1,
    explanation: "French jurist Jean Bodin pioneered modern sovereignty theory; later thinkers like Locke and Rousseau emphasized popular sovereignty vested in the people.",
    speedTactic: "Father of Sovereignty concept = Jean Bodin (1576); Popular Sovereignty = Jean-Jacques Rousseau!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 6,
    text: "What distinguishes a 'NATION' from a 'STATE' in political science?",
    options: [
      "A nation always has a seat at the UN, whereas a state never does",
      "A nation is a psychological and cultural community bound by shared history, language, or heritage, whereas a state is a legal-political entity possessing territory, government, and sovereignty",
      "A nation must be federal, while a state is always unitary",
      "A state has no citizens, only subjects"
    ],
    correctAnswer: 1,
    explanation: "A group like the Yoruba, Kurds, or Scots can constitute a cultural nation without separate statehood, while multi-ethnic states like Nigeria contain many cultural nationalities.",
    speedTactic: "Nation = Cultural/emotional bond (history, language); State = Legal/sovereign machine (territory + gov't)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 7,
    text: "Which concept refers to citizens' voluntary acceptance and moral belief that their government has a rightful claim to rule and deserves obedience?",
    options: [
      "Coercion",
      "Legitimacy",
      "Gerrymandering",
      "Totalitarianism"
    ],
    correctAnswer: 1,
    explanation: "Legitimacy rests on consent, free elections, rule of law, and effective governance—contrasting with bare military force.",
    speedTactic: "Popular acceptance that rulers have the rightful mandate to govern = LEGITIMACY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 8,
    text: "How is 'POLITICAL SOCIALIZATION' accurately defined?",
    options: [
      "Nationalizing private factories by government decree",
      "The lifelong process through which individuals acquire political attitudes, values, beliefs, and civic behaviour via family, school, peers, and media",
      "Holding rallies exclusively on weekends",
      "Converting a monarchy into a military junta"
    ],
    correctAnswer: 1,
    explanation: "Agents of political socialization—family, schools, religious bodies, peer groups, political parties, and mass media—shape how citizens view authority and participation.",
    speedTactic: "Learning civic values from family, school, peers & media = POLITICAL SOCIALIZATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 9,
    text: "Which political culture, identified by Almond and Verba, characterizes citizens who are aware of government outputs (taxes, laws) yet believe they have zero influence over political inputs or decisions?",
    options: [
      "Participant political culture",
      "Subject political culture",
      "Parochial political culture",
      "Egalitarian political culture"
    ],
    correctAnswer: 1,
    explanation: "Almond & Verba distinguished: Parochial (unaware of central politics), Subject (aware of outputs/obeys passively without participating in inputs), and Participant (actively votes, petitions, engages).",
    speedTactic: "Parochial = Unaware; Subject = Obeys outputs passively; Participant = Actively shapes inputs!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 10,
    text: "What distinguishes a 'CONFEDERAL' system of government from a 'FEDERAL' system?",
    options: [
      "In a confederation, the central government is supreme and states are mere agencies",
      "In a confederation, constituent states retain ultimate sovereignty and can legally secede, leaving the central body weak and dependent; in a federation, sovereignty is constitutionally divided and component states cannot unilaterally secede",
      "A confederation always uses a presidential system",
      "A federation forbids local governments"
    ],
    correctAnswer: 1,
    explanation: "In a confederation (e.g., Senegambia 1982 or early US Articles of Confederation), the center acts only on delegated authority from sovereign member states.",
    speedTactic: "Confederation = Weak center + States keep sovereignty/secession right; Federation = Dual sovereignty + Indissoluble union!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 11,
    text: "Which factor MOST strongly makes a UNITARY system of government suitable for countries like Britain, France, or Ghana?",
    options: [
      "Vast continental landmass with deep ethnic antagonism",
      "Relatively compact geography, cultural homogeneity, and the desire for uniform national laws and lower administrative duplication",
      "Absence of any parliament",
      "Need for 36 separate state constitutions"
    ],
    correctAnswer: 1,
    explanation: "Unitary states concentrate supreme constitutional authority in one central legislature, making policy execution uniform and cheaper where deep regional cleavages do not demand federalism.",
    speedTactic: "Unitary best for = Compact territory + Cultural homogeneity + Uniform policy & lower cost!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 12,
    text: "In a PARLIAMENTARY (Cabinet) system of government, what does the doctrine of 'COLLECTIVE RESPONSIBILITY' require?",
    options: [
      "Only the President may speak to journalists",
      "All Cabinet Ministers must publicly support every cabinet decision in Parliament and resign together if a Vote of No Confidence passes against the government",
      "Judges and legislators share the same offices",
      "Opposition parties automatically join the Cabinet"
    ],
    correctAnswer: 1,
    explanation: "Under Westminster collective responsibility, ministers debate privately behind closed doors, present a united public front (or resign individually if dissenting), and stand or fall together.",
    speedTactic: "Cabinet stands or falls together on a Vote of No Confidence = COLLECTIVE RESPONSIBILITY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 13,
    text: "Which structural feature clearly distinguishes a PRESIDENTIAL system (e.g., Nigeria 1999, USA) from a PARLIAMENTARY system (e.g., UK, Nigeria 1960–66)?",
    options: [
      "Fusion of Executive and Legislature in the Presidential system",
      "In the Presidential system, one person is BOTH Head of State and Head of Government with a fixed tenure and strict separation from the legislature; in the Parliamentary system, those two offices are split and ministers sit inside Parliament",
      "Parliamentary Prime Ministers are directly elected on a national ballot separate from MPs",
      "Presidential cabinets are removed by a simple parliamentary Vote of No Confidence"
    ],
    correctAnswer: 1,
    explanation: "Presidential = Single executive (Head of State + Gov't), separate election, fixed term, non-sitting cabinet. Parliamentary = Dual executive (Monarch/Ceremonial President + PM), fusion of powers.",
    speedTactic: "Presidential = Single executive + Fixed term + Separation of powers; Parliamentary = Dual executive + Fusion + No-Confidence vote!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 14,
    text: "Under a Presidential system of government, how can a sitting President constitutionally be removed before the end of a fixed term?",
    options: [
      "By a simple Vote of No Confidence on budget policy",
      "By formal IMPEACHMENT by the Legislature for gross misconduct/treason/bribery",
      "By an executive order from the Inspector-General of Police",
      "By petition from a single opposition party leader"
    ],
    correctAnswer: 1,
    explanation: "Because a President has an independent popular mandate and fixed tenure, removal requires the high constitutional threshold of impeachment for gross misconduct—not mere policy disagreement.",
    speedTactic: "Presidential early removal = IMPEACHMENT for gross misconduct (NOT Vote of No Confidence)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 15,
    text: "What is the central ideological principle of MARXIST SOCIALISM (Communism as theorized by Karl Marx and Friedrich Engels)?",
    options: [
      "Unregulated private monopolies should own all factories",
      "Historical change is driven by class struggle between bourgeoisie and proletariat, culminating in collective public ownership of the means of production and a classless society",
      "Feudal landlords must inherit all arable farmland forever",
      "Religious clerics must control industrial banks"
    ],
    correctAnswer: 1,
    explanation: "Marxism analyzes society via dialectical/historical materialism and advocates abolishing private capital ownership so workers collectively own factories and land.",
    speedTactic: "Marxism = Class struggle (Bourgeoisie vs Proletariat) -> Public ownership of production -> Classless society!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 16,
    text: "Which political ideology prioritizes extreme ultra-nationalism, a single totalitarian dictator, suppression of labour unions and opposition, and glorification of war and the state above the individual?",
    options: [
      "Liberal Democracy",
      "Fascism",
      "Welfarism",
      "Anarchism"
    ],
    correctAnswer: 1,
    explanation: "Associated with Mussolini's Italy (and Nazi variants under Hitler), Fascism rejects democracy, socialism, and individual rights in favour of absolute state supremacy.",
    speedTactic: "Extreme nationalism + One dictator + Militarism + Anti-democracy/anti-communism = FASCISM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 17,
    text: "In medieval FEUDALISM, what formed the core economic and political relationship between a King/Lord and a Vassal?",
    options: [
      "Universal adult suffrage via secret ballots",
      "Land (a fief) granted by a lord to a vassal in return for military service, loyalty, and agricultural dues from serfs",
      "Free trade agreements across sovereign republics",
      "Stock exchange ownership of joint-stock corporations"
    ],
    correctAnswer: 1,
    explanation: "Feudalism was decentralized agrarian hierarchy grounded in land tenure—kings/lords granted fiefs to vassals while tied peasants (serfs) worked the soil.",
    speedTactic: "Feudalism = Land (Fief) exchanged for military loyalty & serf labour!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 18,
    text: "How does 'TOTALITARIANISM' go beyond ordinary 'AUTHORITARIANISM'?",
    options: [
      "Totalitarian states hold free multi-party elections every two years",
      "While an authoritarian regime monopolizes political power yet leaves private family/religious/cultural spheres partly alone, a totalitarian regime seeks total control over ALL public and private life via official ideology, mass surveillance, and terror",
      "Authoritarianism requires a written constitution",
      "Totalitarianism guarantees freedom of the press"
    ],
    correctAnswer: 1,
    explanation: "Totalitarianism penetrates classrooms, art, religion, family loyalty, and youth groups with one mandatory ideology (e.g., Stalinism, Nazism).",
    speedTactic: "Authoritarian = Controls politics; Totalitarian = Controls EVERYTHING (thought, media, family, faith, economy)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 19,
    text: "What distinguishes 'DIRECT DEMOCRACY' from 'INDIRECT (Representative) DEMOCRACY'?",
    options: [
      "Direct democracy bans citizens from voting",
      "In direct democracy (as in ancient Athens or Swiss referendums), citizens personally gather or vote directly on laws; in representative democracy, voters elect legislators to make laws on their behalf",
      "Representative democracy only exists in monarchies",
      "Direct democracy has no majority rule"
    ],
    correctAnswer: 1,
    explanation: "Because modern nations have millions of citizens, representative democracy prevails, supplemented occasionally by referendums, plebiscites, and recalls.",
    speedTactic: "Direct = Citizens vote laws themselves (Athens / Referendum); Representative = Elect MPs to decide!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 20,
    text: "What is the primary distinction between a 'CONSTITUTIONAL MONARCHY' (like Britain or Sweden) and an 'ABSOLUTE MONARCHY'?",
    options: [
      "Constitutional monarchs rule without any parliament",
      "In a constitutional monarchy, the monarch reigns as a ceremonial Head of State whose powers are strictly limited by constitution and elected Parliament; an absolute monarch exercises unrestricted executive, legislative, and judicial authority",
      "Absolute monarchs are elected every four years",
      "Constitutional monarchs command supreme military coups"
    ],
    correctAnswer: 1,
    explanation: "In Britain, 'the Queen/King reigns but does not govern'—real executive governance rests with the Prime Minister and Cabinet accountable to Parliament.",
    speedTactic: "Constitutional Monarch = Reigns, doesn't govern (symbolic); Absolute Monarch = Total unchecked power!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 21,
    text: "Which term describes a system of government where supreme political authority is held by religious priests claiming divine guidance?",
    options: [
      "Plutocracy",
      "Theocracy",
      "Gerontocracy",
      "Aristocracy"
    ],
    correctAnswer: 1,
    explanation: "Theocracy = rule by religious authorities/divine law; Plutocracy = rule by the wealthy; Gerontocracy = rule by elders; Aristocracy = rule by noble elites.",
    speedTactic: "Theo (God/Priests) = Theocracy; Pluto (Wealth) = Plutocracy; Geron (Elders) = Gerontocracy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 22,
    text: "Why is 'DELEGATED LEGISLATION'—laws or regulations made by ministers, agencies, or local councils under powers granted by Parliament—essential in modern states?",
    options: [
      "To abolish the Supreme Court",
      "To save parliamentary time, handle technical/specialist details (like aviation or drug safety), and respond swiftly to emergencies",
      "To prevent elections from taking place",
      "To remove judicial review permanently"
    ],
    correctAnswer: 1,
    explanation: "Parliament passes broad Enabling Acts and delegates technical rule-making (statutory instruments, bye-laws, orders-in-council) subject to legislative and judicial safeguards.",
    speedTactic: "Delegated Legislation = Saves Parliament time + Expert technical detail + Rapid emergency action!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 23,
    text: "In a FEDERAL system like Nigeria's 1999 Constitution, how are legislative powers organized across lists?",
    options: [
      "All powers belong to local councils alone",
      "Exclusive List (Federal only, e.g., Defence, Currency, Foreign Affairs), Concurrent List (both Federal & State, where Federal prevails on conflict), and Residual List (States only)",
      "States control nuclear weapons and currency",
      "Concurrent List belongs exclusively to the judiciary"
    ],
    correctAnswer: 1,
    explanation: "Under Nigeria's federal division, Exclusive (68 items) belongs solely to the National Assembly; Concurrent is shared (federal law overrides under the 'doctrine of covering the field'); Residual stays with States.",
    speedTactic: "Exclusive = Center only; Concurrent = Both (Center wins clash); Residual = States only!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 24,
    text: "Which political principle explains why 'JUDICIAL REVIEW' is crucial inside a federal state?",
    options: [
      "It enables judges to appoint army generals",
      "An independent Supreme/Constitutional Court interprets the written constitution and resolves boundary disputes between the Federal government and component States",
      "It eliminates all state taxes",
      "It fuses the executive with the legislature"
    ],
    correctAnswer: 1,
    explanation: "Because federalism divides sovereign jurisdiction between two tiers, an impartial Supreme Court must umpire disputes and strike down unconstitutional statutes.",
    speedTactic: "Federal Umpire resolving Center-vs-State clashes = INDEPENDENT SUPREME COURT via Judicial Review!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 25,
    text: "What is 'COLLEGIALITY' or a 'COLLEGIATE EXECUTIVE' (as practiced by Switzerland's 7-member Federal Council)?",
    options: [
      "Rule by university vice-chancellors",
      "Executive power shared jointly among an equal collective council of members rotating the ceremonial presidency, rather than vested in a single President",
      "Absolute rule by one hereditary emperor",
      "Military junta led by one general"
    ],
    correctAnswer: 1,
    explanation: "Switzerland's seven Federal Councillors jointly exercise executive authority and rotate the annual presidency as first among equals to accommodate linguistic diversity.",
    speedTactic: "Shared multi-person equal executive council (Switzerland) = COLLEGIATE EXECUTIVE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 26,
    text: "Which statement accurately captures the core idea of 'CAPITALISM' as a politico-economic system?",
    options: [
      "State planning commissions own all farms and factories",
      "Private ownership of productive capital, profit motive, market competition, and limited state interference in resource allocation",
      "Mandatory equal wages for all occupations",
      "Abolition of private contracts and inheritance"
    ],
    correctAnswer: 1,
    explanation: "Capitalism (championed by Adam Smith) centers on private property rights, free enterprise, consumer choice, and price-signal coordination.",
    speedTactic: "Capitalism = Private property + Profit motive + Free market competition!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 27,
    text: "Why do critics warn against 'OLIGARCHY' within ostensibly democratic organizations or political parties (Robert Michels' 'Iron Law of Oligarchy')?",
    options: [
      "Because power tends to concentrate in the hands of a small entrenched leadership elite even in democratic groups",
      "Because all voters attend every daily meeting",
      "Because oligarchies eliminate all bureaucracy",
      "Because elders always step down early"
    ],
    correctAnswer: 0,
    explanation: "Robert Michels argued that large organizations require professional leaders who gradually control information, funds, and nominations, turning power oligarchic.",
    speedTactic: "Rule by a small privileged clique = OLIGARCHY (Michels' Iron Law)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 28,
    text: "What does 'POLITICAL APATHY' mean, and which cause most commonly fuels it in emerging democracies?",
    options: [
      "High turnout at town-hall rallies",
      "Widespread citizen indifference and refusal to vote or engage in politics, often driven by rigging, unfulfilled promises, poverty, or fear of electoral violence",
      "Mandatory compulsory voting laws",
      "Active membership in civic watchdog NGOs"
    ],
    correctAnswer: 1,
    explanation: "When citizens believe elections are pre-rigged or leaders ignore public welfare, voter turnout drops and apathy deepens.",
    speedTactic: "Citizen withdrawal/refusal to participate due to cynicism or violence = POLITICAL APATHY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 29,
    text: "How does 'DECONCENTRATION' differ from 'DEVOLUTION' in administrative decentralization?",
    options: [
      "Deconcentration creates sovereign independent states",
      "Deconcentration merely delegates routine field tasks to central ministry branch officers accountable upward to the capital, whereas devolution transfers genuine legal decision-making and taxing powers to elected regional or local councils",
      "Devolution abolishes all local elections",
      "They are identical processes"
    ],
    correctAnswer: 1,
    explanation: "Sending federal ministry field directors to state capitals is deconcentration; creating elected Scottish Parliament or local councils with statutory budgets is devolution.",
    speedTactic: "Deconcentration = Field offices obeying Center; Devolution = Legal autonomy to elected local/regional bodies!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 30,
    text: "Which philosopher of the Social Contract argued in 'Leviathan' (1651) that life in the State of Nature was 'solitary, poor, nasty, brutish, and short', justifying an absolute sovereign to maintain order?",
    options: [
      "John Locke",
      "Thomas Hobbes",
      "Baron de Montesquieu",
      "John Stuart Mill"
    ],
    correctAnswer: 1,
    explanation: "Hobbes favored an absolute sovereign for peace; Locke ('Two Treatises') argued citizens retain natural rights to life, liberty, and property and may replace tyrannical rulers; Rousseau championed the 'General Will'.",
    speedTactic: "Hobbes = Absolute Sovereign ('nasty, brutish, short'); Locke = Natural Rights & Consent; Rousseau = General Will!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 31,
    text: "What is a 'REPUBLIC' in constitutional classification?",
    options: [
      "Any state governed exclusively by military generals",
      "A state in which the Head of State is an elected (or non-hereditary) President/representative rather than a hereditary monarch, and sovereignty derives from the people",
      "A one-party dictatorship by definition",
      "A colony governed by a Governor-General"
    ],
    correctAnswer: 1,
    explanation: "Nigeria became a republic on October 1, 1963, replacing Queen Elizabeth II (represented by Governor-General) with an indigenous President as Head of State.",
    speedTactic: "No hereditary King/Queen as Head of State -> REPUBLIC (Nigeria Oct 1, 1963)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 32,
    text: "Why is 'SECULARISM' enshrined in Nigeria's 1999 Constitution (Section 10)?",
    options: [
      "To ban citizens from practicing religion privately",
      "To prohibit the Federation or any State from adopting any religion as a State Religion, ensuring equal freedom of worship for all citizens",
      "To compel every citizen to join a single faith",
      "To hand Parliament to clergy"
    ],
    correctAnswer: 1,
    explanation: "Section 10 forbids establishing a state religion while Section 38 guarantees individual freedom of thought, conscience, and religion.",
    speedTactic: "Secular State = No official State Religion + Freedom of worship for all!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 33,
    text: "Which advantage is commonly cited for a 'FEDERAL SYSTEM' in a large, multi-ethnic country like Nigeria?",
    options: [
      "Elimination of all state legislatures and governors",
      "Accommodates ethnic/cultural diversity ('unity in diversity'), guards against central tyranny, brings government closer to grassroots, and fosters healthy inter-state development competition",
      "Lowest possible administrative cost compared to unitary states",
      "Complete abolition of local taxes"
    ],
    correctAnswer: 1,
    explanation: "While federalism is costlier and risks regional friction or duplication, it preserves national unity across diverse nationalities while respecting local autonomy.",
    speedTactic: "Federalism pro = Unity in diversity + Grassroots proximity + Checks central despotism!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 34,
    text: "What is 'PLURALISM' in democratic theory?",
    options: [
      "Concentration of all media in one state ministry",
      "A society where power is dispersed among multiple competing interest groups, churches, unions, parties, and associations rather than monopolized by one elite",
      "Banning multi-party competition",
      "Rule by military decree"
    ],
    correctAnswer: 1,
    explanation: "Pluralist democracy relies on bargaining and checks among diverse civil society, labour, business, and regional groups.",
    speedTactic: "Power shared/contested across diverse associations & interest groups = PLURALISM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 35,
    text: "What does 'GERRYMANDERING' mean in electoral politics?",
    options: [
      "Granting voting rights to 18-year-olds",
      "Manipulating the boundaries of electoral constituencies to give one political party or candidate an unfair advantage",
      "Installing electronic ballot scanners",
      "Counting overseas diaspora votes"
    ],
    correctAnswer: 1,
    explanation: "Named after Massachusetts Governor Elbridge Gerry (1812), gerrymandering packs or cracks opponent voters across weirdly shaped districts.",
    speedTactic: "Crooked redrawing of constituency borders to favour a party = GERRYMANDERING!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 36,
    text: "Which political concept refers to the transfer of state-owned enterprises (such as telecoms, power, or steel) into private ownership and management?",
    options: [
      "Nationalization",
      "Privatization",
      "Indigenization",
      "Collectivization"
    ],
    correctAnswer: 1,
    explanation: "Privatization sells public corporations to private investors; Commercialization retains state ownership while ordering management to operate strictly for profit; Nationalization takes private firms into state hands.",
    speedTactic: "State -> Private = Privatization; Private -> State = Nationalization; State-owned run for profit = Commercialization!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 37,
    text: "In a Parliamentary system, who formally dissolves Parliament to trigger a snap general election before the maximum term expires?",
    options: [
      "The Chief Justice independently",
      "The Head of State (Monarch or Ceremonial President) acting on the advice of the Prime Minister",
      "The Speaker of the Senate alone",
      "The Electoral Commission Chairman"
    ],
    correctAnswer: 1,
    explanation: "Unlike the fixed calendar of a Presidential system, a Prime Minister losing a confidence vote (or seeking an advantageous mandate) advises the Head of State to dissolve Parliament.",
    speedTactic: "Parliamentary dissolution = Head of State acting on PRIME MINISTER'S advice!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 38,
    text: "What is a 'COALITION GOVERNMENT' and why does it frequently arise in multi-party parliamentary systems?",
    options: [
      "An alliance formed exclusively by military officers",
      "A joint cabinet formed by two or more political parties pooling parliamentary seats when no single party wins an outright legislative majority",
      "A single party winning 95% of all seats",
      "A temporary caretaker court"
    ],
    correctAnswer: 1,
    explanation: "In hung parliaments (common under proportional representation or multi-party systems like Nigeria's NPC–NCNC coalition of 1959), parties negotiate a shared governing majority.",
    speedTactic: "No party gets >50% seats -> Two+ parties team up to form CABINET = COALITION GOVERNMENT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 39,
    text: "Which concept defines 'POLITICAL PARTICIPATION' in its broadest democratic sense?",
    options: [
      "Only contesting for the Presidency",
      "All lawful activities by citizens aimed at influencing government selection and policies—including voting, campaigning, petitioning, peaceful protest, and joining parties or civic groups",
      "Paying income taxes quietly without civic interest",
      "Working exclusively as a civil servant"
    ],
    correctAnswer: 1,
    explanation: "Participation spans conventional acts (voting, party membership, writing MPs) and lawful non-violent collective action (demonstrations, petitions).",
    speedTactic: "Voting + Campaigning + Petitioning + Peaceful protest = POLITICAL PARTICIPATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 40,
    text: "Why is 'COMMUNALISM' in traditional pre-colonial African societies often contrasted with Western individualism?",
    options: [
      "Because traditional communities owned nuclear arsenals",
      "Because land, labour solidarity, and social welfare were organized collectively around extended kinship and mutual obligation rather than atomized private property",
      "Because traditional African societies forbade agriculture",
      "Because there were no age-grades or family heads"
    ],
    correctAnswer: 1,
    explanation: "African communalism emphasized kinship land stewardship ('owned by the dead, living, and unborn'), mutual aid cooperatives, and consensus harmony.",
    speedTactic: "African Communalism = Collective kinship land & mutual solidarity!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  }
];
