import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Organs of Government, Citizenship, Political Parties & Pressure Groups';
const TAG = LIKELY_REPEATED_TAG;

export const governmentTopic03: Question[] = [
  {
    id: 81,
    text: "Beyond enacting laws, which crucial OVERSIGHT function does a democratic LEGISLATURE perform over the Executive?",
    options: [
      "Commanding army battalions directly on the battlefield",
      "Approving the national budget ('power of the purse'), scrutinizing ministry spending via Public Accounts Committees, confirming key nominees, and investigating executive misconduct",
      "Sentencing criminals in magistrate courts",
      "Printing banknotes at the mint"
    ],
    correctAnswer: 1,
    explanation: "Parliament checks executive power through budget control (Appropriation Bills), ministerial questioning, committee probes, treaty/nominee confirmation, and impeachment.",
    speedTactic: "Legislature checks Executive = Lawmaking + Budget approval ('Power of the Purse') + Oversight probes + Confirmations!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 82,
    text: "Why do FEDERAL states overwhelmingly adopt a BICAMERAL legislature (two chambers, such as Nigeria's Senate and House of Representatives)?",
    options: [
      "Because two chambers guarantee zero legislative delay",
      "To balance representation by population in the Lower House with equal state/regional representation in the Upper House (Senate), while providing a second revising chamber against hasty bills",
      "To double legislators' salaries for fun",
      "Because unicameral parliaments cannot pass budgets"
    ],
    correctAnswer: 1,
    explanation: "In Nigeria, the House of Representatives (360 seats) reflects population distribution while the Senate gives every State 3 equal seats (plus 1 for FCT = 109) to protect smaller states.",
    speedTactic: "Bicameralism in Federations = Population chamber (House) + Equal-state protection chamber (Senate, 3 per state)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 83,
    text: "What is the primary disadvantage of a BICAMERAL legislature compared with a UNICAMERAL legislature?",
    options: [
      "Too few voices are heard",
      "Higher financial cost of maintaining two chambers and potential legislative delay or deadlock between both houses",
      "Inability to revise hasty bills",
      "Lack of representation for minority states"
    ],
    correctAnswer: 1,
    explanation: "Unicameralism (e.g., Nigerian State Houses of Assembly or Ghana's Parliament) is cheaper and swifter, whereas bicameralism costs more and slows bills during harmonization disputes.",
    speedTactic: "Bicameral Con = Costly + Slower/deadlock risk; Unicameral Pro = Cheaper + Faster!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 84,
    text: "At what stage of the lawmaking process in a legislature is a Bill thoroughly examined clause-by-clause, amended, and subjected to public hearings?",
    options: [
      "First Reading",
      "Committee Stage (after Second Reading)",
      "Presidential Assent",
      "Gazetting"
    ],
    correctAnswer: 1,
    explanation: "First Reading = formal title introduction; Second Reading = debate on general principles; Committee Stage = detailed clause-by-clause scrutiny & public hearing; Report Stage; Third Reading = final vote before Presidential Assent.",
    speedTactic: "1st = Title only; 2nd = Main debate; COMMITTEE STAGE = Clause-by-clause surgery; 3rd = Final vote -> Assent!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 85,
    text: "What is a 'PRIVATE MEMBER'S BILL' versus an 'EXECUTIVE (Government) BILL'?",
    options: [
      "A private bill applies strictly to private companies only",
      "An Executive Bill is introduced by the President/Cabinet ministers reflecting government policy, whereas a Private Member's Bill is sponsored by an individual backbench or opposition legislator",
      "A Private Member's Bill bypasses the Third Reading",
      "Executive Bills never need parliamentary votes"
    ],
    correctAnswer: 1,
    explanation: "Note the distinction: a 'Private Member's Bill' deals with public policy initiated by a single MP/Senator, whereas a 'Private Bill' affects only a specific individual, locality, or corporation.",
    speedTactic: "Executive Bill = Proposed by Gov't/Cabinet; Private Member's Bill = Proposed by an individual MP!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 86,
    text: "Under Nigeria's 1999 Constitution, what happens if the President WITHHOLDS ASSENT (vetoes) a bill passed by the National Assembly?",
    options: [
      "The bill dies permanently with no recourse",
      "If both chambers of the National Assembly pass the bill again by a two-thirds (2/3) majority of EACH House, it becomes law WITHOUT presidential assent",
      "The Supreme Court automatically signs it",
      "The bill goes to a national referendum"
    ],
    correctAnswer: 1,
    explanation: "Section 58(5) provides a 2/3 veto override across both the Senate and House of Representatives, checking arbitrary executive vetoes.",
    speedTactic: "Presidential Veto Override in Nigeria = Re-pass by 2/3 majority in BOTH Houses!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 87,
    text: "What does 'PARLIAMENTARY PRIVILEGE' protect legislators from while debating inside the legislative chamber?",
    options: [
      "Paying income tax on private businesses",
      "Civil defamation (libel/slander) lawsuits or arrest for statements made honestly on the floor of Parliament during legislative proceedings",
      "Criminal prosecution for murder committed outside Parliament",
      "Contesting future elections"
    ],
    correctAnswer: 1,
    explanation: "Freedom of parliamentary debate allows MPs to expose corruption or critique ministers candidly on the chamber floor without fear of gagging libel suits.",
    speedTactic: "Parliamentary Privilege = Immunity from libel/arrest for speeches inside the chamber!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 88,
    text: "What is a 'FILIBUSTER' in legislative procedure?",
    options: [
      "A unanimous fast-track vote",
      "Deliberately prolonging debate with marathon speeches or procedural motions to delay or block a bill from coming to a vote",
      "Assigning bills to standing committees",
      "Reading out the national budget"
    ],
    correctAnswer: 1,
    explanation: "Opponents sometimes talk out the clock (filibuster) until a legislative session ends, unless stopped by a 'cloture' (closure) motion.",
    speedTactic: "Talking endlessly to stall/kill a bill = FILIBUSTER (ended by Cloture)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 89,
    text: "Which core responsibilities define the EXECUTIVE organ of government?",
    options: [
      "Interpreting statutes and imposing prison sentences",
      "Formulating public policy, implementing laws passed by the legislature, maintaining internal security/defence, conducting foreign diplomacy, and preparing the national budget",
      "Invalidating constitutional clauses unilaterally",
      "Acting exclusively as election observers"
    ],
    correctAnswer: 1,
    explanation: "Led by the President/Prime Minister and Cabinet alongside civil servants, police, and armed forces, the Executive enforces laws and administers daily governance.",
    speedTactic: "Legislature = MAKES law; Executive = IMPLEMENTS law & policy; Judiciary = INTERPRETS law!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 90,
    text: "What is the 'PREROGATIVE OF MERCY' exercised by a President or State Governor?",
    options: [
      "Appointing ambassadors abroad",
      "Constitutional power (often advised by a Council/Committee on Prerogative of Mercy) to grant full pardon, commute death sentences to life terms, or remit fines for convicted persons",
      "Dismissing Supreme Court justices arbitrarily",
      "Raising import tariffs"
    ],
    correctAnswer: 1,
    explanation: "A limited quasi-judicial executive power, the prerogative of mercy corrects miscarriages of justice or grants clemency.",
    speedTactic: "Executive power to grant pardon/remit sentences = PREROGATIVE OF MERCY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 91,
    text: "Which court sits at the apex of Nigeria's judicial hierarchy with final appellate jurisdiction over constitutional and electoral presidential petitions?",
    options: [
      "High Court of Justice",
      "Supreme Court of Nigeria",
      "Customary Court of Appeal",
      "Magistrate Court"
    ],
    correctAnswer: 1,
    explanation: "Hierarchy from apex downward: Supreme Court -> Court of Appeal -> Federal/State High Courts, Sharia/Customary Courts of Appeal -> Magistrate/Area/Customary Courts.",
    speedTactic: "Highest court in Nigeria = SUPREME COURT (hears presidential election appeals from Court of Appeal)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 92,
    text: "How are the two main birth-right rules of CITIZENSHIP known in international law?",
    options: [
      "Ultra vires and Habeas corpus",
      "Jus sanguinis (citizenship by blood/parentage) and Jus soli (citizenship by place/soil of birth)",
      "Mandamus and Certiorari",
      "De facto and De jure"
    ],
    correctAnswer: 1,
    explanation: "Under Nigeria's 1999 Constitution (Section 25), citizenship by birth follows jus sanguinis (at least one parent or grandparent is Nigerian), whereas countries like the USA apply jus soli.",
    speedTactic: "Jus Sanguinis = Blood/Parentage (Nigeria); Jus Soli = Soil/Place of birth (USA)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 93,
    text: "Which three legal routes allow a person to acquire NIGERIAN CITIZENSHIP under Sections 25–27 of the 1999 Constitution?",
    options: [
      "Tourism visa, land purchase, and passport stamp",
      "By Birth, by Registration (e.g., foreign woman married to a Nigerian man), and by Naturalization (long-term resident meeting strict statutory criteria)",
      "By paying customs duties, joining a union, and voting once",
      "By honorary chieftaincy title alone"
    ],
    correctAnswer: 1,
    explanation: "Section 25 = Birth; Section 26 = Registration; Section 27 = Naturalization (requires 15 years' residence, good character, local community acceptance, loyalty oath, etc.).",
    speedTactic: "3 Routes to Nigerian Citizenship = Birth (Sec 25), Registration (Sec 26), Naturalization (Sec 27)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 94,
    text: "Under Nigeria's 1999 Constitution, which citizen CANNOT be deprived of Nigerian citizenship by the government?",
    options: [
      "A citizen by Naturalization convicted of treason",
      "A citizen by BIRTH",
      "A citizen by Registration",
      "An honorary alien resident"
    ],
    correctAnswer: 1,
    explanation: "Section 30 permits deprivation of citizenship by registration or naturalization in cases of disloyalty, treason, or prolonged foreign imprisonment within 7 years—NEVER citizenship by birth.",
    speedTactic: "Citizenship by BIRTH in Nigeria is irrevocable (cannot be stripped; dual citizenship allowed for birth citizens)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 95,
    text: "What distinguishes a 'POLITICAL PARTY' from a 'PRESSURE (Interest) GROUP'?",
    options: [
      "Political parties never run candidates in elections",
      "A political party seeks to win elections and directly capture/control governmental power, whereas a pressure group seeks to influence government policy from outside without fielding candidates to rule",
      "Pressure groups always have broader multi-sector manifestos than political parties",
      "Political parties exist only in military regimes"
    ],
    correctAnswer: 1,
    explanation: "Examples of pressure groups: NLC (labour), ASUU (academic), NBA (lawyers), NMA (doctors), MAN (manufacturers). They lobby, strike, or litigate to protect members' interests without forming cabinets.",
    speedTactic: "Political Party = Wants to WIN & RULE; Pressure Group = Wants to INFLUENCE policy without ruling!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 96,
    text: "Which group is an example of a 'PROMOTIONAL (Cause) PRESSURE GROUP' rather than a 'SECTIONAL/OCCUPATIONAL' pressure group?",
    options: [
      "Nigerian Medical Association (NMA)",
      "Amnesty International or an Environmental Conservation NGO campaigning for a broad public cause open to anyone",
      "Nigerian Bar Association (NBA)",
      "Academic Staff Union of Universities (ASUU)"
    ],
    correctAnswer: 1,
    explanation: "Sectional groups (NMA, NBA, NLC) defend members' specific economic/professional interests; promotional/cause groups champion general causes (human rights, anti-corruption, environment).",
    speedTactic: "Defends own job/pay (NLC, ASUU, NBA) = Sectional; Campaigns for public cause (Human Rights, Climate) = Promotional!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 97,
    text: "Which tactic is typically used by legitimate PRESSURE GROUPS when lobbying or negotiating with government?",
    options: [
      "Launching military coups",
      "Lobbying legislators, presenting memoranda, media campaigns, peaceful demonstrations, litigation in court, and (for unions) lawful strikes",
      "Printing counterfeit currency",
      "Dissolving the Supreme Court"
    ],
    correctAnswer: 1,
    explanation: "Pressure groups link citizens to policymakers via petitions, expert committee briefs, strikes/boycotts, and test-case lawsuits.",
    speedTactic: "Pressure group methods = Lobbying, Petitions, Media blitz, Strikes, Lawsuits, Peaceful protests!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 98,
    text: "Why is a 'TWO-PARTY SYSTEM' (e.g., USA, UK traditionally, or Nigeria's aborted Third Republic SDP & NRC) often praised for governmental stability?",
    options: [
      "It forbids voters from ever changing the ruling party",
      "It tends to produce clear single-party legislative majorities, coherent opposition accountability, and avoids fragile multi-party coalitions—while simplifying voter choice",
      "It eliminates all political campaigning",
      "It guarantees every minor ideology gets cabinet seats"
    ],
    correctAnswer: 1,
    explanation: "Critics note that two-party dominance can stifle minor viewpoints, yet it fosters stable alternating governments and clear policy accountability.",
    speedTactic: "Two-Party Pro = Clear majority + Strong opposition + Stable gov't; Con = Narrower ideological choice!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 99,
    text: "What danger is most strongly associated with a 'ONE-PARTY SYSTEM' (de jure single-party rule)?",
    options: [
      "Excessive alternation of ruling presidents",
      "Suppression of organized dissent, erosion of accountability, and drift toward authoritarian dictatorship where party and state fuse together",
      "Frequent hung parliaments",
      "Too many competing party manifestos"
    ],
    correctAnswer: 1,
    explanation: "Though proponents claim one-party rule curbs ethnic division and speeds decisions, banning rivals eliminates electoral checks on corruption and tyranny.",
    speedTactic: "One-Party Con = Kills opposition, breeds corruption & dictatorship!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 100,
    text: "In multi-party democracies, what role does the 'OFFICIAL OPPOSITION' (Shadow Cabinet in Westminster systems) play?",
    options: [
      "Sabotaging national bridges and power plants",
      "Actively scrutinizing government bills, exposing executive waste, offering alternative policies, and standing ready as a government-in-waiting",
      "Refusing to attend legislative debates permanently",
      "Appointing army chiefs"
    ],
    correctAnswer: 1,
    explanation: "Constructive opposition keeps democratic governance transparent and gives voters a credible alternative at the next election.",
    speedTactic: "Opposition role = Check ruling party + Critique policy + Present alternative government!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 101,
    text: "What is a 'PARTY MANIFESTO'?",
    options: [
      "A confidential list of campaign donors",
      "A published written declaration outlining a political party's ideology, programmes, and policy promises to voters before an election",
      "A court warrant for arrest",
      "A tally sheet issued after polls close"
    ],
    correctAnswer: 1,
    explanation: "Manifestos enable voters to compare competing economic, education, security, and healthcare plans and later judge incumbent performance.",
    speedTactic: "Published blueprint of party promises before elections = MANIFESTO!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 102,
    text: "How is 'PUBLIC OPINION' most accurately measured scientifically in modern democracies?",
    options: [
      "Asking only the President's cabinet aides",
      "Conducting representative random-sample opinion polls and surveys alongside tracking election results, referendums, and town-hall debates",
      "Reading anonymous rumours alone",
      "Counting newspaper advertisements"
    ],
    correctAnswer: 1,
    explanation: "Stratified/random sample polling gives reliable snapshots of citizen sentiment compared with unscientific street anecdotes.",
    speedTactic: "Scientific measurement of Public Opinion = Stratified Random Opinion Polls + Referendums!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 103,
    text: "What is a 'ZERO-PARTY SYSTEM'?",
    options: [
      "A country with over 50 registered parties",
      "An electoral arrangement where candidates contest strictly as individuals on personal merit without any political party sponsorship or banners",
      "A system where elections are completely abolished",
      "A military monarchy"
    ],
    correctAnswer: 1,
    explanation: "Nigeria experimented briefly with a zero-party option during local government elections under military transition decrees (e.g., 1987/1996).",
    speedTactic: "Candidates run individually without parties = ZERO-PARTY SYSTEM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 104,
    text: "Which duty is a legal and civic OBLIGATION of a citizen toward the state, rather than an optional privilege?",
    options: [
      "Becoming a Senate President",
      "Obeying lawful statutes, paying honest taxes, defending the country when lawfully called, and respecting national symbols and others' rights",
      "Winning a government contract",
      "Travelling abroad annually"
    ],
    correctAnswer: 1,
    explanation: "Rights and duties are reciprocal: taxes fund public goods, law obedience sustains peace, and jury/civic service upholds justice.",
    speedTactic: "Core Citizen Duties = Obey laws + Pay taxes + Defend nation + Vote & respect rights!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 105,
    text: "What is the role of the 'PARTY WHIP' inside a legislative chamber?",
    options: [
      "To physically flog absent MPs",
      "To enforce party discipline, mobilize members to attend key debates, and ensure MPs vote along the party line during crucial divisions",
      "To act as Chief Justice",
      "To count public ballots on election day"
    ],
    correctAnswer: 1,
    explanation: "Chief Whips maintain attendance, pair absent MPs, and communicate party voting directives ('three-line whip').",
    speedTactic: "MP enforcing attendance & party-line voting in Parliament = PARTY WHIP!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 106,
    text: "How does a 'POLITICAL PARTY' serve as an agent of national integration in a diverse state?",
    options: [
      "By restricting membership to one small clan",
      "By recruiting members across ethnic, religious, and regional lines (as mandated by Nigeria's Constitution requiring parties' executive boards to reflect federal character) to rally voters behind shared national programmes",
      "By abolishing all state capitals",
      "By banning regional languages"
    ],
    correctAnswer: 1,
    explanation: "Section 222–223 of Nigeria's 1999 Constitution requires political parties to maintain offices in Abuja, reflect federal character in their leadership, and avoid ethnic/religious exclusivity.",
    speedTactic: "Parties aggregate diverse interests & recruit nationwide -> NATIONAL INTEGRATION!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 107,
    text: "What is 'CROSS-CARPETING' (defection / floor-crossing) in legislative politics?",
    options: [
      "Replacing old rugs inside Parliament",
      "An elected legislator abandoning the political party on whose platform they won their seat to join another party mid-term",
      "Crossing from the gallery to the press box",
      "Voting jointly on an emergency bill"
    ],
    correctAnswer: 1,
    explanation: "Section 68(1)(g) of Nigeria's 1999 Constitution stipulates an MP forfeits their seat upon defecting before term end unless there is a proven division/merger in the sponsoring party.",
    speedTactic: "MP switching parties mid-term = CROSS-CARPETING (loses seat in Nigeria unless party splits/merges)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 108,
    text: "Which function of political parties involves identifying, training, and nominating qualified candidates for public leadership?",
    options: [
      "Judicial adjudication",
      "Political recruitment and leadership training",
      "Currency minting",
      "Censorship"
    ],
    correctAnswer: 1,
    explanation: "Through youth wings, party primaries, and local committees, parties recruit and socialize future legislators, governors, and ministers.",
    speedTactic: "Finding & fielding candidates via primaries = POLITICAL RECRUITMENT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 109,
    text: "Why is 'ANOMIC PRESSURE GROUP' activity (such as sudden riots or spontaneous street blockades) considered risky compared with 'ASSOCIATIONAL' pressure groups?",
    options: [
      "Because anomic groups have large permanent headquarters",
      "Because anomic groups erupt spontaneously without formal organization or steady leadership, often turning violent and destructive before dialogue occurs",
      "Because associational groups never engage government",
      "Because anomic groups always file Supreme Court briefs first"
    ],
    correctAnswer: 1,
    explanation: "Gabriel Almond classified interest groups into Institutional (army/bureaucracy), Associational (NLC/NBA), Non-associational (kinship/ethnic), and Anomic (spontaneous riots/protests).",
    speedTactic: "Formal union/professional body = Associational; Sudden spontaneous mob/protest = Anomic!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 110,
    text: "What distinguishes an 'ELITE / CADRE PARTY' (such as early conservative parliamentary cliques) from a 'MASS PARTY' (Maurice Duverger's typology)?",
    options: [
      "Cadre parties enroll millions of dues-paying working-class members",
      "Cadre parties rely on small circles of wealthy notables and local influentials, whereas Mass parties actively recruit millions of ordinary dues-paying citizens nationwide with structured branches",
      "Mass parties never contest general elections",
      "Cadre parties exist only in socialist states"
    ],
    correctAnswer: 1,
    explanation: "Duverger distinguished small-notable Cadre parties from broad grass-roots Mass parties financed by small membership dues.",
    speedTactic: "Few wealthy notables = Cadre/Elite Party; Millions of grassroots branch members = Mass Party!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 111,
    text: "What is the constitutional role of the 'SPEAKER' of a House of Representatives or House of Assembly?",
    options: [
      "Leading the ruling party's street rallies",
      "Presiding impartially over debates, maintaining parliamentary order, interpreting standing orders, and representing the House institutionally",
      "Drafting presidential executive orders",
      "Prosecuting criminal suspects in High Court"
    ],
    correctAnswer: 1,
    explanation: "Though elected from among members, the Speaker guards chamber decorum, recognizes speakers fairly, puts questions to vote, and signs certified bills.",
    speedTactic: "Presiding umpire of Lower House debate & Standing Orders = THE SPEAKER!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 112,
    text: "In a Parliamentary system, what is the role of the 'MACE' inside the legislative chamber?",
    options: [
      "A weapon used during floor fights",
      "The ceremonial symbol of parliamentary authority; without the Mace resting in its proper place, the House cannot validly sit or pass laws",
      "A ballot box for secret voting",
      "The Prime Minister's personal seal"
    ],
    correctAnswer: 1,
    explanation: "Carried in by the Sergeant-at-Arms, the Mace symbolizes the constitutional authority of the legislature.",
    speedTactic: "Ceremonial staff symbolizing Parliament's valid sitting authority = THE MACE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 113,
    text: "Why can 'PRESSURE GROUPS' sometimes undermine democratic equality in politics?",
    options: [
      "Because they always have too few members",
      "Because wealthy corporate or well-organized elite lobbies can exert disproportionate influence over politicians, drowning out unorganized poor citizens or sparking disruptive nationwide strikes",
      "Because they organize voter education drives",
      "Because they publish research reports"
    ],
    correctAnswer: 1,
    explanation: "Special-interest capture and self-serving strikes can distort budgets away from general public welfare toward narrow well-funded groups.",
    speedTactic: "Pressure group risk = Rich/loud lobbies hijack policy over unorganized majority!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 114,
    text: "What is a 'QUORUM' in legislative procedure?",
    options: [
      "A two-thirds majority required for impeachment",
      "The minimum number of members required to be physically present in the chamber for legislative business to be validly conducted",
      "The final speech on a bill",
      "A committee of retired judges"
    ],
    correctAnswer: 1,
    explanation: "Under Nigeria's Section 54, a quorum of the Senate or House of Representatives is one-third (1/3) of all members of that House.",
    speedTactic: "Minimum members needed to sit validly = QUORUM (1/3 in Nigeria's NASS)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 115,
    text: "How does 'DUAL CITIZENSHIP' apply under Nigeria's 1999 Constitution (Section 28)?",
    options: [
      "It is strictly banned for all Nigerians including those born in Lagos",
      "A Nigerian citizen BY BIRTH may lawfully hold dual citizenship of another country, whereas an applicant acquiring Nigerian citizenship by Registration or Naturalization must generally renounce prior foreign citizenship",
      "Only registered foreigners may hold dual citizenship",
      "Dual citizens lose the right to own land in Nigeria"
    ],
    correctAnswer: 1,
    explanation: "Section 28 targets non-birth acquisitions while protecting Nigerians by birth who also hold foreign citizenship by birth or naturalization abroad.",
    speedTactic: "Nigerian by BIRTH = Can keep dual citizenship; Naturalized/Registered = Must renounce prior foreign citizenship!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 116,
    text: "Which branch of the Executive consists of career, non-partisan permanent officials (Permanent Secretaries, Directors) rather than elected politicians?",
    options: [
      "The Political Executive (President and Ministers)",
      "The Administrative / Bureaucratic Executive (Civil Service)",
      "The Judiciary",
      "The Senate"
    ],
    correctAnswer: 1,
    explanation: "Ministers come and go with elections (Political Executive), while career civil servants supply institutional memory and non-partisan execution.",
    speedTactic: "Elected/appointed politicians = Political Executive; Career permanent officials = Civil Service!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 117,
    text: "What does 'STARE DECISIS' mean in common-law judicial decision-making?",
    options: [
      "Judges ignore all earlier rulings",
      "Courts follow and respect binding legal precedents set in earlier decisions by higher courts on similar facts",
      "Legislators retry court cases",
      "Citizens vote directly on prison terms"
    ],
    correctAnswer: 1,
    explanation: "Judicial precedent (stare decisis—'let the decision stand') ensures predictability, consistency, and fairness across courts.",
    speedTactic: "Follow higher courts' earlier binding rulings = STARE DECISIS (Judicial Precedent)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 118,
    text: "Which factor MOST strongly shapes PUBLIC OPINION in a country with high illiteracy and poor print circulation?",
    options: [
      "Academic law journals",
      "Radio broadcasts (especially in local languages), community/religious leaders, and word-of-mouth town criers",
      "Parliamentary Hansard transcripts",
      "Stock exchange prospectuses"
    ],
    correctAnswer: 1,
    explanation: "Local-language radio, religious pulpits, and traditional gatherings reach rural and non-literate populations far faster than elite newspapers.",
    speedTactic: "Reach mass grassroots opinion where literacy is low = Local-language RADIO + Community/Religious leaders!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 119,
    text: "In legislative terms, what is the difference between 'PROROGATION' and 'DISSOLUTION' of Parliament?",
    options: [
      "Both mean holding a fresh general election immediately",
      "Prorogation ends a single parliamentary session while keeping the same elected Parliament intact for the next session; Dissolution terminates the Parliament completely and triggers a fresh general election",
      "Dissolution happens only during lunch breaks",
      "Prorogation abolishes the Senate permanently"
    ],
    correctAnswer: 1,
    explanation: "Adjournment = brief recess; Prorogation = closes a session; Dissolution = terminates the entire assembly for new elections.",
    speedTactic: "Adjourn = Brief break; Prorogue = Close one session; Dissolve = End Parliament -> General Election!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 120,
    text: "Which Constitutional Court action protects citizens when the Executive passes a retroactive or discriminatory statute?",
    options: [
      "Issuing an executive decree",
      "Exercising Judicial Review to declare the offending statute unconstitutional, null, and void",
      "Dissolving political parties",
      "Raising value-added tax"
    ],
    correctAnswer: 1,
    explanation: "Judicial review ensures neither executive nor legislature breaches entrenched constitutional protections.",
    speedTactic: "Courts voiding unconstitutional laws = JUDICIAL REVIEW!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
