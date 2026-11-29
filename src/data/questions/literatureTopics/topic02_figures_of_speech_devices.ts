import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Figures of Speech, Tropes & Rhetorical Devices';
const TAG = LIKELY_REPEATED_TAG;

export const literatureTopic02: Question[] = [
  {
    id: 41,
    text: "Identify the dominant figure of speech in: 'Corruption is a termite quietly hollowing out the pillars of the nation.'",
    options: [
      "Simile",
      "Metaphor",
      "Oxymoron",
      "Apostrophe"
    ],
    correctAnswer: 1,
    explanation: "Corruption is directly equated with a termite without using 'like' or 'as'—a classic metaphor asserting shared destructive stealth.",
    speedTactic: "Direct equation (A IS B, no 'like/as') = METAPHOR!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 42,
    text: "Which figure of speech appears in: 'Her laughter rippled across the courtyard like cool rain on baked red earth'?",
    options: [
      "Metaphor",
      "Simile",
      "Paradox",
      "Euphemism"
    ],
    correctAnswer: 1,
    explanation: "Using explicit comparative markers ('like' or 'as') to link two essentially unlike things (laughter and cool rain) creates a simile.",
    speedTactic: "Explicit comparison using 'LIKE' or 'AS' = SIMILE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 43,
    text: "Identify the device in: 'The old mud walls shivered under the November harmattan and whispered secrets of bygone harvests.'",
    options: [
      "Metonymy",
      "Personification",
      "Litotes",
      "Pun"
    ],
    correctAnswer: 1,
    explanation: "Inanimate mud walls are endowed with human actions and traits ('shivered', 'whispered secrets')—personification.",
    speedTactic: "Giving human feelings/actions to objects, animals, or ideas = PERSONIFICATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 44,
    text: "What figure of speech is illustrated by: 'O Death, why do you harvest the bright morning blossoms and spare the withered weeds?'",
    options: [
      "Hyperbole",
      "Apostrophe (also involving personification/metaphor)",
      "Oxymoron",
      "Onomatopoeia"
    ],
    correctAnswer: 1,
    explanation: "Direct address to an absent person, dead hero, or abstract force ('O Death', 'O Nigeria', 'O Liberty') as though present and capable of listening is Apostrophe.",
    speedTactic: "Direct speech to an absent person or abstract idea ('O Death...') = APOSTROPHE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 45,
    text: "Which figure of speech is at work in: 'The White House announced fresh trade talks, while Aso Rock welcomed the delegation'?",
    options: [
      "Synecdoche",
      "Metonymy",
      "Simile",
      "Paradox"
    ],
    correctAnswer: 1,
    explanation: "Metonymy substitutes a closely associated attribute or place ('the Crown' = monarchy; 'Aso Rock' = Nigerian Presidency; 'the pen' = writing) for the thing itself.",
    speedTactic: "Associated symbol/place standing for something ('Crown'=King, 'White House'=US Pres, 'Pen'=writing) = METONYMY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 46,
    text: "How does 'SYNECDOCHE' differ subtly from 'METONYMY' in: 'Fifty eager hands built the village bridge, and all mouths were fed'?",
    options: [
      "Synecdoche always uses 'like' or 'as'",
      "Synecdoche uses an actual physical PART of a thing to represent the WHOLE (or whole for part—'hands' = workers, 'wheels' = car), whereas metonymy uses an external associated item ('crown' = king)",
      "Metonymy only refers to human body parts",
      "Synecdoche means exaggeration"
    ],
    correctAnswer: 1,
    explanation: "'Hands' and 'mouths' are literal physical parts of the workers/villagers standing for whole persons—classic synecdoche.",
    speedTactic: "Physical PART for WHOLE ('hands' = workers, 'sail' = ship, 'bread' = food) = SYNECDOCHE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 47,
    text: "Identify the paired device in: 'Cruel kindness', 'deafening silence', and 'open secret'.",
    options: [
      "Paradox",
      "Oxymoron",
      "Euphemism",
      "Tautology"
    ],
    correctAnswer: 1,
    explanation: "Placing two directly contradictory words side-by-side in a compressed phrase is an Oxymoron.",
    speedTactic: "Two opposite words placed side-by-side ('cruel kindness', 'bitter-sweet') = OXYMORON!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 48,
    text: "How does a 'PARADOX' differ from an 'OXYMORON' in: 'The child is father of the man' (Wordsworth) or 'More haste, less speed'?",
    options: [
      "Paradox is always nonsensical with zero truth",
      "A paradox is a seemingly self-contradictory STATEMENT or proposition that reveals a deeper truth on reflection, whereas an oxymoron jams two opposite words side-by-side",
      "Oxymoron spans five paragraphs",
      "Paradox never uses contrasting ideas"
    ],
    correctAnswer: 1,
    explanation: "Childhood habits shape adult character ('child is father of the man')—a full paradoxical statement hiding wisdom beneath surface contradiction.",
    speedTactic: "Full self-contradictory statement hiding deep truth = PARADOX; Two colliding adjacent words = OXYMORON!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 49,
    text: "What figure of speech is used in: 'When Auntie Mary passed on to glory last Friday, the family was forced to downsize its staff'?",
    options: [
      "Hyperbole",
      "Euphemism",
      "Invective",
      "Sarcasm"
    ],
    correctAnswer: 1,
    explanation: "'Passed on to glory' softens 'died', and 'downsize' softens 'fire/sack workers'—both are mild, polite substitutions (euphemisms) for harsh realities.",
    speedTactic: "Polite/mild phrase replacing harsh or taboo truth ('passed away', 'downsize') = EUPHEMISM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 50,
    text: "Identify the figure of speech in: 'I have walked a million miles across that market queue and cried an ocean of tears!'",
    options: [
      "Litotes",
      "Hyperbole",
      "Understatement",
      "Pun"
    ],
    correctAnswer: 1,
    explanation: "Deliberate, extravagant exaggeration ('million miles', 'ocean of tears') not meant literally is Hyperbole.",
    speedTactic: "Deliberate wild exaggeration for emphasis = HYPERBOLE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 51,
    text: "What figure of speech appears in: 'Winning an Olympic gold medal in record time was no small achievement for the young sprinter'?",
    options: [
      "Hyperbole",
      "Litotes (a form of understatement using negated opposite)",
      "Oxymoron",
      "Apostrophe"
    ],
    correctAnswer: 1,
    explanation: "Litotes affirms a strong positive by negating its opposite ('no small achievement' = huge achievement; 'not bad at all' = excellent).",
    speedTactic: "Negative + Opposite word to strongly affirm ('no small feat', 'not uncommon') = LITOTES!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 52,
    text: "Which device uses words whose natural sound mimics the real-world noise they denote—such as 'the sizzle of akara in hot oil, the hiss of tyres, and the boom of distant thunder'?",
    options: [
      "Assonance",
      "Onomatopoeia",
      "Allusion",
      "Chiasmus"
    ],
    correctAnswer: 1,
    explanation: "'Sizzle', 'hiss', and 'boom' echo the actual physical sounds directly.",
    speedTactic: "Sound-imitating words ('hiss', 'buzz', 'splash', 'clatter') = ONOMATOPOEIA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 53,
    text: "Identify the sound pattern in: 'Boldly the blacksmith beat bronze blades beneath bright stars.'",
    options: [
      "Onomatopoeia",
      "Alliteration",
      "Rhyme",
      "Pun"
    ],
    correctAnswer: 1,
    explanation: "Repetition of the same initial consonant sound ('b' in boldly, blacksmith, beat, bronze, blades, beneath, bright) across close words is Alliteration.",
    speedTactic: "Repeated INITIAL consonant sound = ALLITERATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 54,
    text: "How do 'ASSONANCE' and 'CONSONANCE' differ from initial alliteration in: 'Slowly the low cold boat moaned' vs 'Mike likes his new bike'?",
    options: [
      "Assonance repeats consonant clusters; consonance repeats only first letters",
      "Assonance repeats identical VOWEL sounds inside nearby words ('slow/low/cold/boat/moaned' = long 'o'), whereas Consonance repeats identical CONSONANT sounds internally or at word ends ('Mike/likes/bike' = 'k')",
      "Assonance applies only to prose",
      "Consonance means identical spelling with zero sound match"
    ],
    correctAnswer: 1,
    explanation: "Listen to sounds, not letters: 'slow/low/boat/moaned' shares the long /əʊ/ vowel (Assonance); 'pitter/patter' shares internal/end /t/ and /r/ consonants (Consonance).",
    speedTactic: "Internal VOWEL echo = ASSONANCE; Internal/Final CONSONANT echo = CONSONANCE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 55,
    text: "What figure of speech is used when a lawyer advises a client: 'Seven days without a good meal makes one weak'?",
    options: [
      "Oxymoron",
      "Pun (Paronomasia)",
      "Allusion",
      "Euphemism"
    ],
    correctAnswer: 1,
    explanation: "Playing humorously on homophones 'week' (seven days) and 'weak' (frail) is a classic Pun.",
    speedTactic: "Play on words with double meaning or matching sound ('weak'/'week') = PUN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 56,
    text: "Identify the rhetorical device in: 'Let us never negotiate out of fear, but let us never fear to negotiate' (J. F. Kennedy).",
    options: [
      "Chiasmus (crossed/inverted parallel structure)",
      "Anaphora",
      "Climax",
      "Euphemism"
    ],
    correctAnswer: 0,
    explanation: "Chiasmus reverses grammatical order in successive clauses (A–B / B–A: 'negotiate ... fear' -> 'fear ... negotiate'), creating memorable symmetry.",
    speedTactic: "Criss-cross AB -> BA reversal ('Ask not what country for you -> what you for country') = CHIASMUS!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 57,
    text: "Which device repeats the same opening word or phrase at the start of successive clauses—as in: 'We shall fight on the beaches, we shall fight on the landing grounds, we shall fight in the fields'?",
    options: [
      "Epiphora",
      "Anaphora",
      "Zeugma",
      "Meiosis"
    ],
    correctAnswer: 1,
    explanation: "Anaphora hammers the same opening phrase ('We shall fight...') to build oratorical momentum; repeating at the END of clauses is Epiphora/Epistrophe.",
    speedTactic: "Repeated phrase at START of successive lines/clauses = ANAPHORA!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 58,
    text: "Identify the device in: 'When the governor claimed his new pothole-filled highway was a marvel of modern engineering, commuters nodded in bitter gratitude.'",
    options: [
      "Simile",
      "Verbal Irony / Sarcasm",
      "Allusion",
      "Synecdoche"
    ],
    correctAnswer: 1,
    explanation: "Saying the opposite of what is meant ('marvel', 'gratitude' for ruined roads) to sting or criticize is verbal irony / bitter sarcasm.",
    speedTactic: "Saying opposite of literal truth; sharp mocking edge = VERBAL IRONY / SARCASM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 59,
    text: "How does 'SITUATIONAL IRONY' work in a story?",
    options: [
      "The reader knows a killer hides behind the door while the hero walks in",
      "An outcome turns out sharply contrary to what characters or expectations reasonably anticipated—such as a fire station burning down or a pickpocket having his own pocket picked",
      "A character deliberately tells a sarcastic joke",
      "Two words rhyme at the end of a stanza"
    ],
    correctAnswer: 1,
    explanation: "Distinguish the three ironies: Verbal (word vs intended meaning), Situational (expected outcome vs actual twist), Dramatic (audience knows secret character doesn't).",
    speedTactic: "Expected vs Actual plot twist = SITUATIONAL IRONY; Audience knows secret = DRAMATIC IRONY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 60,
    text: "Identify the device in: 'Don't behave like a modern Judas when your friend trusts you, or think yourself Achilles with no heel.'",
    options: [
      "Biblical and Classical Allusion",
      "Onomatopoeia",
      "Litotes",
      "Euphemism"
    ],
    correctAnswer: 0,
    explanation: "Indirectly referencing well-known religious, historical, mythological, or literary figures ('Judas' = betrayal; 'Achilles' heel' = fatal weakness) enriches compressed meaning via Allusion.",
    speedTactic: "Reference to history, Bible, myth, or famous literature = ALLUSION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 61,
    text: "What figure of speech links two sharply contrasting ideas in balanced grammatical symmetry: 'Man proposes, God disposes' or 'To err is human; to forgive, divine'?",
    options: [
      "Antithesis",
      "Apostrophe",
      "Metonymy",
      "Pun"
    ],
    correctAnswer: 0,
    explanation: "Antithesis places opposing concepts inside parallel grammatical halves to sharpen contrast.",
    speedTactic: "Opposite ideas in balanced parallel structure ('United we stand, divided we fall') = ANTITHESIS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 62,
    text: "Identify the device in: 'He came, he saw, he conquered' (escalating order of impact) vs 'In the wreckage he lost his crown, his kingdom, and his socks.'",
    options: [
      "Both are euphemisms",
      "The first is Climax (ascending importance), whereas the second is Anticlimax / Bathos (sudden drop to the trivial)",
      "Both are synecdoche",
      "The first is pun; the second is simile"
    ],
    correctAnswer: 1,
    explanation: "Climax arranges ideas from least to greatest intensity; Anticlimax builds up solemnly and plunges into triviality ('socks').",
    speedTactic: "Ascending build-up = CLIMAX; Sudden laughable drop = ANTICLIMAX!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 63,
    text: "What rhetorical device is used when a speaker asks: 'If winter comes, can spring be far behind?' (expecting no spoken answer because the implied answer is obvious)?",
    options: [
      "Rhetorical Question",
      "Soliloquy",
      "Pun",
      "Asyndeton"
    ],
    correctAnswer: 0,
    explanation: "A rhetorical question asserts an emphatic point ('Spring will surely follow!') by framing it as an unanswerable or self-evident question.",
    speedTactic: "Question asked for persuasive emphasis without needing a reply = RHETORICAL QUESTION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 64,
    text: "Identify the device in: 'She broke his car window and his heart in one afternoon.'",
    options: [
      "Zeugma (Syllepsis)",
      "Apostrophe",
      "Alliteration",
      "Allegory"
    ],
    correctAnswer: 0,
    explanation: "Yoking one verb ('broke') simultaneously to two objects—one literal ('car window') and one figurative ('his heart')—is Zeugma (specifically syllepsis).",
    speedTactic: "One verb governing two nouns in literal + figurative senses ('took his hat and his leave') = ZEUGMA!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 65,
    text: "What is 'TRANSFERRED EPITHET (Hypallage)' in: 'The tired farmer walked home along the weary road through a sleepless night'?",
    options: [
      "A road actually feeling sleepy",
      "An adjective ('weary', 'sleepless') grammatically attached to an inanimate noun ('road', 'night') even though it logically describes the human experiencer ('tired farmer')",
      "A repeated vowel sound",
      "A biblical quotation"
    ],
    correctAnswer: 1,
    explanation: "Nights cannot sleep and roads do not grow weary—the adjective is transferred from the person onto the surrounding setting.",
    speedTactic: "Human feeling adjective moved onto object ('sleepless pillow', 'weary miles') = TRANSFERRED EPITHET!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 66,
    text: "Identify the poetic device in: 'I could hear the sweet silver chimes of velvet voices' (blending senses like sound + taste + touch + sight).",
    options: [
      "Synesthesia",
      "Litotes",
      "Bathos",
      "Euphemism"
    ],
    correctAnswer: 0,
    explanation: "Synesthesia describes one sensory experience in terms belonging to another sense ('loud shirt', 'sweet voice', 'bitter cold', 'warm colour').",
    speedTactic: "Blending/crossing senses ('sweet sound', 'loud colour', 'bitter cold') = SYNESTHESIA!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 67,
    text: "What figure of speech occurs in: 'We waited in the rain for hours, waiting in silence, waiting for a bus that never arrived, returning back again to empty rooms' (Wait—focus strictly on 'returning back again' or 'free gift')?",
    options: [
      "Oxymoron",
      "Tautology / Pleonasm (needless repetition of the same meaning)",
      "Climax",
      "Chiasmus"
    ],
    correctAnswer: 1,
    explanation: "'Return' already means 'go back', and a 'gift' is already 'free'—redundant phrasing like 'repeat again' or 'return back' is Tautology (a stylistic flaw unless deliberate for emphasis).",
    speedTactic: "Needless repetition of identical meaning ('free gift', 'return back') = TAUTOLOGY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 68,
    text: "Which device uses a deliberate substitution of a harsh, insulting, or derogatory word/label in place of a neutral one—e.g., calling a greedy official 'a bloodsucking parasite'?",
    options: [
      "Euphemism",
      "Dysphemism / Invective",
      "Litotes",
      "Pastoral"
    ],
    correctAnswer: 1,
    explanation: "Dysphemism is the opposite of Euphemism: replacing neutral terms with blunt, scornful, or ugly expressions ('worm food' for corpse, 'parasite' for official).",
    speedTactic: "Polite sugar-coating = Euphemism; Harsh/ugly label = DYSPHEMISM (opposite of Euphemism)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 69,
    text: "What is an 'EXTENDED METAPHOR (Conceit)'?",
    options: [
      "A two-word simile",
      "A single controlling comparison sustained and developed elaborately across several lines, stanzas, or an entire poem—such as Donne comparing two lovers' souls to the twin legs of a geometric compass",
      "A literal historical biography",
      "A rhyme scheme ABAB"
    ],
    correctAnswer: 1,
    explanation: "Metaphysical poets like John Donne excelled at startling intellectual extended metaphors called 'conceits' (e.g., 'A Valediction: Forbidding Mourning').",
    speedTactic: "Elaborate metaphor stretched across stanza/poem (e.g. lovers = compass legs) = CONCEIT / EXTENDED METAPHOR!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 70,
    text: "Identify the device in: 'More than fifty sails docked at Calabar harbour before dusk.'",
    options: [
      "Apostrophe",
      "Synecdoche ('sails' = whole ships)",
      "Hyperbole",
      "Oxymoron"
    ],
    correctAnswer: 1,
    explanation: "A sail is a physical part of a ship standing for the entire vessel—classic synecdoche.",
    speedTactic: "'Sails' for 'Ships' = Physical PART for WHOLE = SYNECDOCHE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 71,
    text: "What is 'ASYNDETON' in rhetoric (as opposed to 'POLYSYNDETON')?",
    options: [
      "Repeating conjunctions ('and... and... and...') before every item",
      "Omitting conjunctions between words or clauses ('I came, I saw, I conquered') to create speed, urgency, and punchy rhythm",
      "Reversing word order",
      "Asking a question"
    ],
    correctAnswer: 1,
    explanation: "Asyndeton drops 'and' for brisk pace ('I came, I saw, I conquered'); Polysyndeton multiplies 'and/or' ('and lions and tigers and bears') for overwhelming accumulation.",
    speedTactic: "No 'and' (fast punchy list) = ASYNDETON; Extra 'and... and... and' = POLYSYNDETON!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 72,
    text: "Which device uses a specific proper name (a real or fictional character) as a common label for a quality—for example, calling a wise judge 'a Solomon' or a generous friend 'a Good Samaritan'?",
    options: [
      "Antonomasia",
      "Onomatopoeia",
      "Anaphora",
      "Bathos"
    ],
    correctAnswer: 0,
    explanation: "Antonomasia substitutes a famous proper name for a trait ('a Casanova', 'a Scrooge', 'a Solomon') or an epithet for a proper name ('The Bard' for Shakespeare).",
    speedTactic: "Famous name standing for a trait ('a Solomon', 'a Judas', 'The Bard') = ANTONOMASIA!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 73,
    text: "Identify the figure of speech in: 'Money talks, while poverty walks quietly out the back door.'",
    options: [
      "Personification and Antithesis",
      "Onomatopoeia only",
      "Euphemism",
      "Pun"
    ],
    correctAnswer: 0,
    explanation: "Both abstract concepts ('money', 'poverty') perform human acts (talking, walking) in balanced contrast (Antithesis).",
    speedTactic: "Money talking + Poverty walking = PERSONIFICATION (plus balanced contrast = Antithesis)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 74,
    text: "What figure of speech is illustrated by: 'The kettle is boiling fiercely on the stove'?",
    options: [
      "Oxymoron",
      "Metonymy (the container 'kettle' stands for the water inside it)",
      "Simile",
      "Paradox"
    ],
    correctAnswer: 1,
    explanation: "Metal kettles don't boil—the water inside does; substituting container for contents ('the whole stadium cheered', 'drink the cup') is Metonymy.",
    speedTactic: "Container named for its contents ('kettle boils', 'drink the cup', 'stage applauded') = METONYMY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 75,
    text: "Which figure of speech appears in: 'Youth is nimble, age is lame; youth is hot and bold, age is weak and cold'?",
    options: [
      "Apostrophe",
      "Antithesis (and Parallelism)",
      "Euphemism",
      "Onomatopoeia"
    ],
    correctAnswer: 1,
    explanation: "Youth and Age are systematically contrasted in matching grammatical clauses (parallelism + antithesis).",
    speedTactic: "Point-by-point paired opposites = ANTITHESIS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 76,
    text: "Identify the device in: 'Our new mayor's inaugural speech was an ocean of words and a drop of sense.'",
    options: [
      "Metaphor and Antithesis",
      "Simile",
      "Alliteration only",
      "Apostrophe"
    ],
    correctAnswer: 0,
    explanation: "Volume of empty talk ('ocean of words') is metaphorically contrasted with scarcity of wisdom ('drop of sense').",
    speedTactic: "'Ocean of words' vs 'drop of sense' = METAPHOR + ANTITHESIS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 77,
    text: "What is 'MEIOSIS' (Understatement) in literature?",
    options: [
      "Wild exaggeration of minor wounds",
      "Deliberately downplaying something enormous or tragic for ironic effect—like Mercutio in Romeo and Juliet calling his fatal sword wound 'a scratch'",
      "Repeating a chorus three times",
      "Cell division in biology"
    ],
    correctAnswer: 1,
    explanation: "Litotes is one subtype of understatement (meiosis); Mercutio's 'ay, ay, a scratch' despite bleeding to death is unforgettable dramatic meiosis.",
    speedTactic: "Deliberately minimizing something huge/fatal ('just a scratch' for mortal wound) = MEIOSIS / UNDERSTATEMENT!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 78,
    text: "What device is 'CIRCUMLOCUTION (Periphrasis)'?",
    options: [
      "Speaking in crisp one-syllable commands",
      "Using unnecessarily roundabout, wordy phrasing instead of direct plain speech—e.g., calling rain 'the liquid precipitation descending from atmospheric vapour'",
      "Addressing an absent ghost",
      "Rhyming three lines together"
    ],
    correctAnswer: 1,
    explanation: "Writers sometimes mock pompous politicians or bureaucrats by giving them bloated circumlocution.",
    speedTactic: "Talk around in long-winded circles instead of plain words = CIRCUMLOCUTION!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 79,
    text: "Identify the figure of speech in: 'A blind man led the parade while the loudest applause came from silent empty benches.'",
    options: [
      "Simile",
      "Irony / Paradoxical contrast",
      "Onomatopoeia",
      "Anaphora"
    ],
    correctAnswer: 1,
    explanation: "'Silent empty benches' cannot applaud—producing sharp ironic exposure of an unpopular ruler's hollow ceremony (also containing oxymoronic tension).",
    speedTactic: "Stark gap between claim ('loudest applause') and reality ('empty benches') = IRONY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 80,
    text: "Why should students NEVER confuse a 'METAPHOR' with a 'PERSONIFICATION' on JAMB exams?",
    options: [
      "Because personification uses 'like' or 'as'",
      "Both avoid 'like/as', BUT personification specifically attributes HUMAN life/traits to a non-human object or idea ('the wind wept'), whereas a metaphor compares two things broadly where neither needs to be human ('life is a dusty highway')",
      "Because metaphor is only in drama",
      "Because personification applies only to animals"
    ],
    correctAnswer: 1,
    explanation: "If the comparison gives specifically HUMAN voice, emotion, or limbs to wind, trees, or death, pick Personification; if it equates non-human to non-human ('hope is a candle'), pick Metaphor!",
    speedTactic: "Non-human acts HUMAN = Personification; A equated with non-human B = Metaphor!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
