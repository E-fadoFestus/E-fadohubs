import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Electoral Systems, Franchise, Public Administration & Civil Service';
const TAG = LIKELY_REPEATED_TAG;

export const governmentTopic04: Question[] = [
  {
    id: 121,
    text: "What does 'UNIVERSAL ADULT SUFFRAGE' mean?",
    options: [
      "Only property owners and university graduates may vote",
      "Every sane adult citizen who meets the minimum statutory voting age (18+ in Nigeria) has the right to vote regardless of sex, wealth, ethnicity, or religion",
      "Only men over 30 may cast ballots",
      "Citizens vote strictly by hereditary rank"
    ],
    correctAnswer: 1,
    explanation: "Replacing older property, literacy, and gender restrictions (e.g., Northern Nigeria granted women suffrage in 1976/1979), universal adult suffrage guarantees equal 'one person, one vote'.",
    speedTactic: "All sane adult citizens (18+) vote equally without wealth/gender/tribe bars = UNIVERSAL ADULT SUFFRAGE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 122,
    text: "How does a 'SIMPLE MAJORITY (First-Past-The-Post / Plurality)' electoral system work, and what is its classic weakness?",
    options: [
      "Every candidate must win at least 75% of all votes",
      "The candidate with the highest single vote count wins even without securing over 50% of total votes cast; its weakness is that a minority of votes can elect a winner when opponents split the vote",
      "Seats are shared strictly in exact proportion to national party votes",
      "There is always a mandatory second runoff round"
    ],
    correctAnswer: 1,
    explanation: "FPTP is simple, cheap, and fosters stable single-party governments, yet 'wasted votes' and disproportional seat totals can leave a party with 40% of votes holding 65% of seats.",
    speedTactic: "Highest vote wins even if <50% = SIMPLE MAJORITY (FPTP) -> Simple & decisive, but distorts vote-to-seat fairness!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 123,
    text: "Which electoral system awards parliamentary seats to each party in close proportion to its share of total valid votes cast, giving smaller parties and minorities fair representation?",
    options: [
      "First-Past-The-Post",
      "Proportional Representation (PR)",
      "Electoral College",
      "Unopposed nomination"
    ],
    correctAnswer: 1,
    explanation: "Used in countries like South Africa, Germany, and Israel (Party-List or Single Transferable Vote), PR eliminates wasted votes though it often produces coalition governments.",
    speedTactic: "% of Votes ≈ % of Seats -> PROPORTIONAL REPRESENTATION (Fair to minorities, often creates coalitions)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 124,
    text: "What is the purpose of a 'SECOND BALLOT (Run-off)' electoral system?",
    options: [
      "To let losing candidates rerun indefinitely",
      "To guarantee the eventual winner commands an ABSOLUTE MAJORITY (>50%) by holding a decisive runoff between the top two candidates if nobody clears 50% in round one",
      "To eliminate constituency boundaries",
      "To appoint judges"
    ],
    correctAnswer: 1,
    explanation: "Used in French presidential elections (and required in Nigeria's presidential runoff provisions if no candidate wins majority + 25% spread in 2/3 of states), runoffs ensure broad legitimacy.",
    speedTactic: "Nobody hits >50% in Round 1 -> Top 2 face off in Round 2 = SECOND BALLOT / RUN-OFF!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 125,
    text: "Under Nigeria's 1999 Constitution (Section 134), what dual threshold must a Presidential candidate satisfy to win outright on the first ballot?",
    options: [
      "Win 25% of votes in Lagos and Abuja only",
      "Secure the highest number of valid votes cast AND at least 25% (one-quarter) of votes cast in at least two-thirds of all 36 States and the FCT",
      "Win 80% of all votes nationwide",
      "Receive unanimous endorsement from State Governors"
    ],
    correctAnswer: 1,
    explanation: "The geographic spread requirement prevents a candidate backed heavily by only one densely populated region from winning without cross-regional national support.",
    speedTactic: "Nigeria Presidential Win = Highest votes + ≥25% in at least 2/3 of States (+ FCT)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 126,
    text: "How does a 'BY-ELECTION' differ from a 'GENERAL ELECTION'?",
    options: [
      "A by-election replaces all 360 members simultaneously",
      "A by-election is held in ONE specific constituency to fill a mid-term vacancy caused by death, resignation, or disqualification of its sitting representative",
      "A by-election is strictly a referendum on the constitution",
      "A general election covers only local councils"
    ],
    correctAnswer: 1,
    explanation: "General elections renew the whole legislature at regular intervals; a by-election fills an isolated mid-term seat vacancy.",
    speedTactic: "Whole country/parliament renewed = General Election; One vacant seat mid-term = BY-ELECTION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 127,
    text: "What distinguishes a 'PLEBISCITE / REFERENDUM' from an ordinary parliamentary election?",
    options: [
      "Voters choose individual ministers",
      "Citizens vote directly 'Yes' or 'No' on a specific constitutional, territorial, or public policy question (e.g., 1961 Southern Cameroons plebiscite or Brexit)",
      "Only senators cast votes",
      "Candidates campaign with no issue on the ballot"
    ],
    correctAnswer: 1,
    explanation: "In Nigeria's history, the 1961 UN plebiscite let Northern and Southern Cameroons choose between joining Nigeria or Cameroon, and 1963 saw the Mid-West Region referendum.",
    speedTactic: "Direct Yes/No vote by citizens on an ISSUE or TERRITORY = REFERENDUM / PLEBISCITE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 128,
    text: "What is a 'RECALL' mechanism in democratic representation?",
    options: [
      "Asking an ambassador to return home briefly",
      "A constitutional procedure allowing registered voters in a constituency to petition and vote to remove an underperforming legislator before their term expires",
      "Recounting spoiled ballots after midnight",
      "Cancelling a party primary"
    ],
    correctAnswer: 1,
    explanation: "Section 69 of Nigeria's 1999 Constitution permits recall if >50% of registered voters in the constituency sign a petition verified by INEC and confirmed in a referendum.",
    speedTactic: "Constituents petitioning & voting out their MP mid-term = RECALL!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 129,
    text: "Which body has served as Nigeria's federal electoral management agency since 1998, succeeding FEDECO (1978), NEC (1987), and NECON (1995)?",
    options: [
      "ECOWAS Electoral Bureau",
      "Independent National Electoral Commission (INEC)",
      "National Population Commission (NPC)",
      "Code of Conduct Bureau"
    ],
    correctAnswer: 1,
    explanation: "INEC conducts presidential, national/state assembly, and governorship elections, registers parties, updates voter rolls, and demarcates constituencies (while SIECs run local council polls).",
    speedTactic: "1979 = FEDECO; 1993 = NEC; 1995 = NECON; 1999–present = INEC!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 130,
    text: "Why is 'INDIRECT ELECTION' (such as the US Electoral College or electing Nigerian Senate leaders) sometimes criticized compared with direct popular election?",
    options: [
      "It costs zero money",
      "An intermediary college can occasionally elect a candidate who lost the nationwide popular vote, weakening direct voter accountability and tempting bribery of electors",
      "It eliminates voter registration entirely",
      "It forces citizens to vote twice on the same day"
    ],
    correctAnswer: 1,
    explanation: "While indirect elections filter populism and protect small states, critics warn they dilute 'one person, one vote' and isolate winners from grassroots voters.",
    speedTactic: "Indirect Election Con = Winner may lose popular vote + Easier to bribe small electoral college!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 131,
    text: "Which four classic principles define the British-inherited NIGERIAN CIVIL SERVICE?",
    options: [
      "Partisanship, publicity, short tenure, and profit-sharing",
      "Political neutrality, anonymity, permanence (security of tenure), and impartiality",
      "Military hierarchy, secrecy of statutes, hereditary rank, and electoral campaigning",
      "Annual dismissal after every election"
    ],
    correctAnswer: 1,
    explanation: "Civil servants advise ministers candidly without partisan bias (neutrality), stay out of public credit/blame (anonymity), serve successive governments (permanence), and treat all citizens equally (impartiality).",
    speedTactic: "Civil Service 4 Pillars = Neutrality + Anonymity + Permanence + Impartiality!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 132,
    text: "What does the civil service principle of 'ANONYMITY' require?",
    options: [
      "Civil servants must wear masks at work",
      "Civil servants work behind the scenes advising ministers without taking public praise or blame—their Minister defends ministry policy before Parliament and the public",
      "Civil servants write anonymous newspaper editorials attacking the President",
      "Citizens cannot know which ministry handles passports"
    ],
    correctAnswer: 1,
    explanation: "Anonymity shields career bureaucrats from partisan political firefights so they can loyally serve whichever party wins power.",
    speedTactic: "Minister takes public praise/blame; Civil servant stays behind curtain = ANONYMITY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 133,
    text: "Why does the civil service require 'POLITICAL NEUTRALITY' from career officers?",
    options: [
      "So civil servants never vote in general elections",
      "So career officers serve incoming and outgoing governments with equal professional loyalty rather than resigning or sabotaging rivals upon party turnover",
      "So ministries never draft national plans",
      "So politicians run all clerical typing pools"
    ],
    correctAnswer: 1,
    explanation: "Civil servants may vote privately as citizens, but may not hold partisan party office or campaign openly while serving.",
    speedTactic: "Serve ANY elected government loyally without partisan campaigning = POLITICAL NEUTRALITY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 134,
    text: "What is the main operational difference between the traditional CIVIL SERVICE (Ministries) and PUBLIC CORPORATIONS (Parastatals like NNPC formerly, FAAN, or Water Boards)?",
    options: [
      "Public corporations make criminal statutes",
      "Civil service ministries perform core sovereign administration under direct ministerial control and annual budget rules, whereas public corporations are statutory bodies created to deliver commercial/utility services with flexible business-style management",
      "Civil service ministries operate solely for private shareholders",
      "Public corporations never charge user fees"
    ],
    correctAnswer: 1,
    explanation: "Parastatals enjoy separate legal personality ('can sue and be sued'), autonomous boards, and day-to-day operational flexibility free from rigid ministry red tape.",
    speedTactic: "Ministries = Core administration + strict civil rules; Public Corporations = Statutory commercial/utility bodies + flexible board!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 135,
    text: "Which persistent problem has historically crippled efficiency in many Nigerian PUBLIC CORPORATIONS?",
    options: [
      "Total absence of government funding",
      "Political interference in board appointments, overstaffing/nepotism, corruption, lack of commercial pricing autonomy, and chronic reliance on treasury bailouts",
      "Excessive competition from 100 private rivals",
      "Complete exemption from audit laws"
    ],
    correctAnswer: 1,
    explanation: "Patronage hiring and ministerial meddling pushed Nigeria toward commercialization and privatization (e.g., BPE, NITEL, NEPA/PHCN unbundling).",
    speedTactic: "Public Corporation ailments = Political interference + Nepotism + Corruption + Unprofitable pricing!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 136,
    text: "What historic reform did Nigeria's '1976 LOCAL GOVERNMENT REFORM' (under the Obasanjo military administration) introduce?",
    options: [
      "Abolished all local governments nationwide",
      "Recognized Local Government uniformly as a distinct THIRD TIER of Nigeria's federation with elected councils, defined functions, and statutory federal revenue allocations",
      "Merged all councils into traditional emirates exclusively",
      "Placed local councils under British District Officers"
    ],
    correctAnswer: 1,
    explanation: "Before 1976, each Region/State ran different Native Authority/council models; the 1976 Reform standardized single-tier local governments nationwide (later embedded in the 1979 & 1999 Constitutions, now 774 LGAs).",
    speedTactic: "1976 Local Gov't Reform = Uniform THIRD TIER across Nigeria + Statutory Revenue Allocation!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 137,
    text: "Which local taxes and functions are constitutionally assigned to LOCAL GOVERNMENTS in Nigeria's Fourth Schedule (1999 Constitution)?",
    options: [
      "Issuing passports and commanding fighter jets",
      "Primary healthcare clinics, primary education support, market stalls, motor parks, naming of streets, birth/death registration, tenement rates, and refuse disposal",
      "Minting naira notes and signing foreign treaties",
      "Hearing Supreme Court appeals"
    ],
    correctAnswer: 1,
    explanation: "Local governments bring grassroots services—markets, sanitation, feeder roads, primary clinics, and vital registries—closest to communities.",
    speedTactic: "LGA tasks = Markets, Motor Parks, Primary clinics, Refuse, Street naming, Tenement rates!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 138,
    text: "Which chronic institutional flaw undermines the autonomy of Nigeria's 774 Local Governments in practice?",
    options: [
      "Excessive control by the United Nations",
      "State governments diverting statutory LGA funds via State–Local Government Joint Accounts, dissolving elected chairmen arbitrarily, and installing Caretaker Committees",
      "Complete absence of any federal revenue share",
      "Oversight by foreign embassies"
    ],
    correctAnswer: 1,
    explanation: "Despite constitutional recognition (and recent Supreme Court affirmation of LGA financial autonomy), joint-account deductions and caretaker appointments historically weakened grassroots accountability.",
    speedTactic: "LGA weakness = State–LGA Joint Account hijacks + Arbitrary Caretaker Committees!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 139,
    text: "What was the key change introduced in Nigeria's Civil Service by the 1988 Civil Service Reform (Dotun Philips Panel), later reversed by the 1995 Ayida Panel?",
    options: [
      "Lowering retirement age to 25",
      "Making Ministers both Chief Executives and Accounting Officers and renaming Permanent Secretaries as political 'Directors-General' whose tenure ended with the appointing regime—before Ayida restored Permanent Secretaries as permanent Accounting Officers",
      "Eliminating all federal ministries",
      "Moving the civil service headquarters to Lagos"
    ],
    correctAnswer: 1,
    explanation: "The 1988 Decree 43 politicized Permanent Secretaries (making them Directors-General); the 1995 Ayida Review restored stability, neutrality, and the title of Permanent Secretary as Accounting Officer.",
    speedTactic: "1988 Dotun Philips = Politicized DG + Minister as Accounting Officer; 1995 Ayida = Restored Permanent Secretary!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 140,
    text: "In public administration, what does 'BUREAUCRACY' (as analyzed by Max Weber) strictly denote?",
    options: [
      "Bribery at highway checkpoints only",
      "A hierarchical organization governed by clear division of labour, written rules, merit recruitment, impersonal records, and fixed authority channels—though excess rigidity causes 'red tapism'",
      "Lawless street anarchy",
      "Electing clerks every six months"
    ],
    correctAnswer: 1,
    explanation: "Weber saw rational bureaucracy as the most efficient large-scale administrative engine, though pathological rule-worship creates 'red tape' delays.",
    speedTactic: "Weberian Bureaucracy = Hierarchy + Written rules + Merit + Impersonality (Dark side = Red Tapism)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 141,
    text: "Why is 'SECRET BALLOTING' considered essential for free and fair democratic elections?",
    options: [
      "Because candidates never see the final vote totals",
      "Because casting votes privately shields voters from intimidation, employer retaliation, or vote-buying verification",
      "Because it allows underage children to vote",
      "Because it eliminates voter registers"
    ],
    correctAnswer: 1,
    explanation: "Secrecy of the ballot protects voter conscience from coercion, unlike open queue voting (Option A4 / Open Ballot System).",
    speedTactic: "Private voting booth -> Prevents intimidation & coercion = SECRET BALLOT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 142,
    text: "What was 'OPTION A4' used during Nigeria's June 12, 1993 presidential primary/election period under NEC (Humphrey Nwosu)?",
    options: [
      "A computer algorithm for seat allocation",
      "An open-secret ballot/grassroots nomination ladder starting from Ward to State to National level, paired with open queueing/modified secret balloting to curb rigging",
      "Banning all presidential candidates",
      "Foreign embassy voting"
    ],
    correctAnswer: 1,
    explanation: "NEC Chairman Prof. Humphrey Nwosu pioneered Option A4 (ward-to-national grassroots primaries) and modified open-secret balloting in the widely praised June 12, 1993 election.",
    speedTactic: "1993 NEC (Humphrey Nwosu) ward-up grassroots model + Modified Open-Secret Ballot = OPTION A4!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 143,
    text: "Which function is performed by an independent ELECTORAL COMMISSION BEFORE election day?",
    options: [
      "Swearing in the Chief Justice",
      "Delimiting constituencies fairly, registering eligible voters and parties, screening candidates' statutory eligibility, and educating voters",
      "Appointing State Governors",
      "Passing the national budget"
    ],
    correctAnswer: 1,
    explanation: "Independent pre-election preparation—clean voter registers (BVAS/biometric accreditation), unbiased constituency boundaries, and logistics—determines electoral credibility.",
    speedTactic: "Before voting: Delimit constituencies + Register voters & parties + Voter education = ELECTORAL COMMISSION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 144,
    text: "How does the 'CIVIL SERVICE COMMISSION' protect the integrity of the public service?",
    options: [
      "By campaigning for the ruling party",
      "By handling recruitment, promotion, transfer, and discipline of civil servants strictly on merit and federal character rather than political favouritism",
      "By auditing commercial banks",
      "By arresting tax evaders"
    ],
    correctAnswer: 1,
    explanation: "Independent Civil Service Commissions prevent the 'spoils system' where politicians fire competent officials after each election to reward party loyalists.",
    speedTactic: "Merit hiring, promotion & discipline shielding staff from spoils politics = CIVIL SERVICE COMMISSION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 145,
    text: "What is the 'SPOILS SYSTEM' (Patronage System) in public administration?",
    options: [
      "Throwing away expired files",
      "A winning political party dismissing existing civil servants and handing public jobs purely to loyal party supporters regardless of merit",
      "Recruiting graduates via competitive exams",
      "Giving pensions to retired judges"
    ],
    correctAnswer: 1,
    explanation: "Associated with 19th-century US politics ('to the victor belong the spoils'), patronage undermines continuity and competence, prompting modern merit-based civil service laws.",
    speedTactic: "Giving gov't jobs to party cronies after winning = SPOILS SYSTEM (opposite of Merit System)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 146,
    text: "Which administrative class in the traditional Civil Service is responsible for advising ministers on high-level policy formulation and drafting memoranda?",
    options: [
      "Clerical class",
      "Administrative class",
      "Messengerial/Auxiliary class",
      "Artisan class"
    ],
    correctAnswer: 1,
    explanation: "Traditional civil service grading runs: Administrative class (policy advisors/Permanent Secretaries) -> Executive class (daily supervision) -> Professional/Technical -> Clerical -> Auxiliary/Messengerial.",
    speedTactic: "Policy advice & top leadership = ADMINISTRATIVE Class; Daily operational supervision = EXECUTIVE Class!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 147,
    text: "Why is 'COMMERCIALIZATION' applied to certain state-owned enterprises instead of outright PRIVATIZATION?",
    options: [
      "To close the company completely",
      "To retain 100% government ownership while restructuring management to eliminate subsidies, charge cost-reflective tariffs, and operate profitably like private firms",
      "To give away shares for free to foreign banks",
      "To abolish financial audits"
    ],
    correctAnswer: 1,
    explanation: "Full or partial commercialization retains strategic state ownership while enforcing profit accountability and ending perennial bailouts.",
    speedTactic: "Keep state ownership + Run strictly for profit without subsidies = COMMERCIALIZATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 148,
    text: "What is a 'SINGLE-MEMBER CONSTITUENCY' versus a 'MULTI-MEMBER CONSTITUENCY'?",
    options: [
      "Single-member seats permit only one candidate on the ballot",
      "A single-member constituency elects exactly ONE representative to Parliament (typical of FPTP), whereas a multi-member constituency elects TWO or more representatives (common in Proportional Representation)",
      "Multi-member constituencies allow one voter to sit in Parliament",
      "Single-member seats exist only in local councils"
    ],
    correctAnswer: 1,
    explanation: "Nigeria's 360 Federal Constituencies are single-member districts, while each State forms a 3-seat unit for the Senate (split into 3 single-member Senatorial Districts).",
    speedTactic: "1 MP per district = Single-Member; Multiple MPs per larger district = Multi-Member!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 149,
    text: "Which body settles legal disputes over declared election outcomes in Nigeria (e.g., allegations of rigging or candidate disqualification)?",
    options: [
      "INEC returning officers alone",
      "Election Petition Tribunals (and Court of Appeal / Supreme Court on appeal)",
      "The Federal Executive Council",
      "The Inspector-General of Police"
    ],
    correctAnswer: 1,
    explanation: "Once INEC declares a winner, aggrieved candidates must challenge the return before specialized Election Petition Tribunals (or Court of Appeal for Presidential petitions) within strict statutory timelines.",
    speedTactic: "Challenge declared election results in = ELECTION PETITION TRIBUNAL / COURTS (not INEC)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 150,
    text: "Which factor MOST undermines free and fair elections in developing democracies?",
    options: [
      "Publishing polling unit results promptly",
      "Vote buying, ballot-box snatching/thuggery, partisan bias by electoral umpires/security agencies, and inflated voter registers",
      "Independent domestic and foreign election observers",
      "Biometric voter accreditation"
    ],
    correctAnswer: 1,
    explanation: "Electoral integrity demands impartial referees, transparent counting at polling units, secure logistics, and zero intimidation or monetization.",
    speedTactic: "Threats to fair polls = Vote-buying + Thuggery + Biased umpires + Ghost voters!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 151,
    text: "In public corporations, how does 'MINISTERIAL CONTROL' balance against operational autonomy?",
    options: [
      "Ministers manage daily payroll of clerks",
      "The supervising Minister sets broad national policy direction, appoints/monitors boards, and answers to Parliament, while avoiding micromanagement of daily commercial operations",
      "Parliament forbids ministers from reading annual reports",
      "Judges run railway timetables"
    ],
    correctAnswer: 1,
    explanation: "Parliament checks parastatals through budget approvals, Public Accounts scrutiny, and ministerial question time.",
    speedTactic: "Minister = Broad policy + Board oversight; Management = Daily commercial operations!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 152,
    text: "What does 'DISENFRANCHISEMENT' mean?",
    options: [
      "Opening extra polling booths on election day",
      "Depriving a citizen or group of the legal right to vote—such as minors under 18, convicted prisoners (in some laws), or certified persons of unsound mind",
      "Extending voting hours by two hours",
      "Allowing diaspora citizens to vote"
    ],
    correctAnswer: 1,
    explanation: "Enfranchisement grants voting rights; disenfranchisement denies or removes them either legally (underage, insanity, treason conviction) or illegally (intimidation, deliberate register deletion).",
    speedTactic: "Granting vote = Enfranchisement; Stripping/denying vote = DISENFRANCHISEMENT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 153,
    text: "Which feature describes the 'SINGLE TRANSFERABLE VOTE (STV)' variant of Proportional Representation?",
    options: [
      "Voters mark a single X for one party logo only",
      "Voters rank candidates in multi-member constituencies by order of preference (1, 2, 3...), transferring surplus or eliminated votes until seats fill by quota",
      "The runner-up automatically loses all votes",
      "Only party bosses pick candidates in secret"
    ],
    correctAnswer: 1,
    explanation: "Used in Ireland and Malta, STV gives voters personal choice among individual candidates while maintaining proportional fairness.",
    speedTactic: "Rank candidates 1, 2, 3 in multi-member seats + surplus/lowest-vote transfers = STV!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 154,
    text: "Why are 'ELECTORAL COLLEGE' votes used in US Presidential elections instead of a straight national popular tally?",
    options: [
      "To save paper ballots",
      "To preserve federalism by giving smaller states weighted electoral influence alongside populous states",
      "Because Americans have no voter register",
      "To guarantee a tie every four years"
    ],
    correctAnswer: 1,
    explanation: "Each US state holds electors equal to its Senators (2) plus Representatives, reflecting the 1787 federal compromise.",
    speedTactic: "US Electoral College = Federal compromise protecting smaller states!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 155,
    text: "Which reform measure directly reduces 'RED TAPISM' (excessive bureaucratic delay) inside government ministries?",
    options: [
      "Adding ten extra signature stamps to every file",
      "E-governance/digital portals, clear service-delivery timelines (SERVICOM charters), and decentralizing routine approvals to front-line officers",
      "Banning telephones inside offices",
      "Eliminating staff training"
    ],
    correctAnswer: 1,
    explanation: "Digital workflows and customer-service charters like Nigeria's SERVICOM streamline clearance bottlenecks and curb petty bribery.",
    speedTactic: "Cure Red Tape = Digital e-government + SERVICOM charters + Delegation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 156,
    text: "Which Nigerian constitution first lowered the voting age from 21 to 18 nationwide and extended full voting rights to women across all states?",
    options: [
      "Clifford Constitution of 1922",
      "1979 Second Republic Constitution (following the 1976 local election reforms)",
      "Macpherson Constitution of 1951",
      "Richards Constitution of 1946"
    ],
    correctAnswer: 1,
    explanation: "While Southern women gained suffrage in the 1950s, Northern women were excluded in the 1959/64 federal elections until the 1976 decree and 1979 Constitution universalized adult suffrage at age 18.",
    speedTactic: "Voting age 18 + Full nationwide women's suffrage in Nigeria = 1976/1979!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 157,
    text: "What is the difference between a 'STATUTORY INSTRUMENT (Bye-law)' passed by a Local Government and an 'ACT OF PARLIAMENT'?",
    options: [
      "Bye-laws override the Constitution",
      "A local government bye-law is delegated legislation valid ONLY within that council area and must never contradict federal/state laws or the enabling statute",
      "Acts of Parliament apply only to villages",
      "Bye-laws require Supreme Court approval before voting"
    ],
    correctAnswer: 1,
    explanation: "Local councils make bye-laws (e.g., market sanitation, street trading) under state enabling laws; courts strike them down if ultra vires.",
    speedTactic: "Local council rule within its territory under enabling law = BYE-LAW!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 158,
    text: "What is 'ELECTORAL MALPRACTICE' when a presiding officer deliberately fails to paste polling-unit result sheets publicly or alters figures at a collation center?",
    options: [
      "Civic enlightenment",
      "Election rigging / result falsification",
      "Proportional representation",
      "Alternative voting"
    ],
    correctAnswer: 1,
    explanation: "Collation-stage alteration is why transparent polling-unit posting and electronic result transmission (like INEC's IReV) are vital.",
    speedTactic: "Altering tallies at collation / hiding unit sheets = RIGGING / MALPRACTICE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 159,
    text: "Which Nigerian agency (established in 1970 and empowered under the 1999 Constitution) oversees federal civil service appointments, promotions, and discipline?",
    options: [
      "Federal Civil Service Commission (FCSC)",
      "Independent Corrupt Practices Commission",
      "National Assembly Service",
      "Debt Management Office"
    ],
    correctAnswer: 0,
    explanation: "The Federal Civil Service Commission (FCSC) handles civil service merit appointments while reflecting Federal Character principles.",
    speedTactic: "Federal civil service hiring/promotion = FEDERAL CIVIL SERVICE COMMISSION (FCSC)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 160,
    text: "Why must a Public Corporation be granted 'FINANCIAL AUTONOMY' (separate bank accounts and commercial tariffs) rather than relying solely on civil service ministry vote-books?",
    options: [
      "So managers can skip external audits",
      "So it can respond rapidly to market input costs, invest in equipment maintenance, and track true profit-and-loss viability without waiting months for treasury releases",
      "So it never pays staff salaries",
      "So it can issue national passports"
    ],
    correctAnswer: 1,
    explanation: "Commercial public utilities (power, rail, ports, water) stall if every spare-part purchase requires rigid ministry bureaucratic warrants.",
    speedTactic: "Public Corporation needs Financial Autonomy -> Fast maintenance, commercial agility & clear P&L!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  }
];
