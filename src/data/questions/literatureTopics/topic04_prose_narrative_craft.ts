import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Prose Fiction: Types, Characterization & Narrative Techniques';
const TAG = LIKELY_REPEATED_TAG;

export const literatureTopic04: Question[] = [
  {
    id: 121,
    text: "How are the three main prose fiction lengths—SHORT STORY, NOVELLA, and NOVEL—principally distinguished?",
    options: [
      "Short stories never have dialogue",
      "By scope and structural focus: Short Story is compact (one central incident/mood); Novella occupies middle length (concentrated single drama); Novel is extended, exploring multiple characters, subplots, and rich social landscapes",
      "Novels must never exceed 50 pages",
      "Novellas are always written in verse"
    ],
    correctAnswer: 1,
    explanation: "Edgar Allan Poe emphasized a short story's 'unity of effect' (readable in one sitting), whereas novels weave complex webs across decades or communities.",
    speedTactic: "Single tight punch = Short Story; Middle length = Novella; Broad multi-subplot canvas = Novel!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 122,
    text: "What distinguishes 'FIRST-PERSON POINT OF VIEW ('I')' from 'THIRD-PERSON OMNISCIENT POINT OF VIEW'?",
    options: [
      "First-person narrators know every secret inside enemies' minds simultaneously",
      "First-person narration places an inside character ('I') telling the story from their subjective, limited perspective; Third-person Omniscient uses an all-knowing outside narrator ('he/she/they') who sees inside multiple minds and places",
      "Omniscient narrators cannot describe settings",
      "First-person narration never uses past tense"
    ],
    correctAnswer: 1,
    explanation: "Note also 'Third-Person Limited' (sticks closely inside ONE character's consciousness using he/she) and 'Unreliable Narrator' (a biased 'I' whose self-deception readers gradually see through).",
    speedTactic: "'I' inside story (limited/subjective) = 1st Person; All-seeing outside 'He/She' = 3rd Person Omniscient!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 123,
    text: "In E. M. Forster's famous classification ('Aspects of the Novel'), how does a 'ROUND CHARACTER' differ from a 'FLAT CHARACTER'?",
    options: [
      "Round characters are physically overweight",
      "A Round character is complex, multi-dimensional, capable of surprising growth and inner contradiction; a Flat character is built around one single predictable trait or catchphrase",
      "Flat characters are always protagonists",
      "Round characters never change"
    ],
    correctAnswer: 1,
    explanation: "Similarly, Dynamic characters undergo meaningful inner transformation across the plot, while Static characters remain essentially unchanged from start to finish.",
    speedTactic: "Complex & surprising = ROUND; 1-trait caricature = FLAT; Changes inside = DYNAMIC; Unchanged = STATIC!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 124,
    text: "What is 'STREAM OF CONSCIOUSNESS' as a narrative technique (pioneered by James Joyce, Virginia Woolf, and William Faulkner)?",
    options: [
      "A strict chronological diary of historic battles",
      "An interior narrative mode mimicking the raw, unbroken, associative flow of a character's fleeting thoughts, memories, sensory impressions, and half-formed feelings without neat grammatical filtering",
      "A boat journey down the River Niger",
      "Omniscient third-person moral lecturing"
    ],
    correctAnswer: 1,
    explanation: "Rather than tidily summarizing thoughts, stream of consciousness plunges readers directly inside the associative leaps of human consciousness.",
    speedTactic: "Raw, associative inner flow of unfiltered thoughts/memories = STREAM OF CONSCIOUSNESS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 125,
    text: "What is 'FORESHADOWING' in prose narrative?",
    options: [
      "Drawing dark shadows behind illustrations",
      "Planting subtle clues, ominous dreams, warnings, or symbolic incidents early in a story that hint at dramatic events or tragedies to come later",
      "Summarizing Chapter 10 at the back of the book",
      "Jumping backward twenty years"
    ],
    correctAnswer: 1,
    explanation: "Foreshadowing builds suspense and makes a shocking climax feel earned and inevitable in hindsight (e.g., Unoka's warning or Ikemefuna's eerie folk song in Things Fall Apart).",
    speedTactic: "Early subtle hints pointing toward future climax/doom = FORESHADOWING!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 126,
    text: "How does 'FLASHBACK (Analepsis)' function inside a novel?",
    options: [
      "Skipping ten years into the future",
      "Temporarily interrupting the present narrative timeline to recount an earlier past event that illuminates a character's trauma, motive, or hidden secret",
      "Ending every chapter with dialogue",
      "Repeating the exact same paragraph twice"
    ],
    correctAnswer: 1,
    explanation: "Whereas Foreshadowing drops clues about the future and Flashforward (Prolepsis) leaps ahead, Flashback (Analepsis) steps backward in time.",
    speedTactic: "Interrupt present to revisit PAST = FLASHBACK (Analepsis)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 127,
    text: "Which prose sub-genre traces a young protagonist's moral, emotional, and psychological maturation from innocent childhood into adult self-knowledge (a 'coming-of-age' novel)?",
    options: [
      "Picaresque novel",
      "Bildungsroman",
      "Gothic romance",
      "Detective thriller"
    ],
    correctAnswer: 1,
    explanation: "Classic Bildungsromans include Charlotte Brontë's 'Jane Eyre', Dickens's 'Great Expectations', Camara Laye's 'The African Child', and Tsitsi Dangarembga's 'Nervous Conditions'.",
    speedTactic: "Coming-of-age / Psychological growth novel = BILDUNGSROMAN!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 128,
    text: "What defines a 'PICARESQUE NOVEL'?",
    options: [
      "A tragic royal genealogy in blank verse",
      "An episodic narrative following a witty, roguish lower-class wanderer ('picaro') surviving by cunning across varied levels of corrupt society",
      "A collection of love sonnets",
      "A haunted-castle horror tale"
    ],
    correctAnswer: 1,
    explanation: "Marked by loose episodic adventures rather than tight dramatic plotting, picaresque tales (like 'Tom Jones' or 'Huckleberry Finn') satirize hypocritical society from below.",
    speedTactic: "Episodic adventures of a clever roguish wanderer satirizing society = PICARESQUE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 129,
    text: "What is the key difference between 'PLOT' and 'STORY' (as E. M. Forster famously illustrated with 'The king died and then the queen died' vs 'The king died and then the queen died of grief')?",
    options: [
      "Story is longer than plot by 100 pages",
      "Story is simply a chronological timeline of events ('what happened next?'), whereas Plot emphasizes CAUSALITY—why events happen and how choices trigger consequences",
      "Plot ignores cause and effect completely",
      "Story must always start in medias res"
    ],
    correctAnswer: 1,
    explanation: "'Died, then died' = chronological Story; 'died OF GRIEF' = causal Plot linking character motive to consequence.",
    speedTactic: "Chronology ('and then?') = STORY; Cause & Effect ('why?') = PLOT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 130,
    text: "Which literary feature characterizes a 'GOTHIC NOVEL' (such as Mary Shelley's 'Frankenstein' or Emily Brontë's 'Wuthering Heights')?",
    options: [
      "Lighthearted urban shopping comedies",
      "Brooding isolated castles/moors, supernatural omens or ancestral curses, stormy weather, madness, and psychological terror",
      "Dry parliamentary statistics",
      "Strict celebration of factory machinery"
    ],
    correctAnswer: 1,
    explanation: "Gothic fiction explores repressed dread, decayed aristocracy, and the dark uncanny edges of human ambition.",
    speedTactic: "Gloomy castles + Supernatural dread + Madness + Stormy atmosphere = GOTHIC FICTION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 131,
    text: "What is 'DIRECT CHARACTERIZATION' versus 'INDIRECT CHARACTERIZATION'?",
    options: [
      "Direct uses metaphors; Indirect uses footnotes",
      "Direct characterization explicitly TELLS the reader a trait ('Okonkwo was fearless and impatient'), whereas Indirect characterization SHOWS the trait through speech, actions, thoughts, appearance, and other characters' reactions",
      "Indirect characterization avoids dialogue",
      "Direct characterization forbids adjectives"
    ],
    correctAnswer: 1,
    explanation: "Skilled novelists pair brief direct statements with rich indirect 'showing' ('Show, don't merely tell').",
    speedTactic: "Narrator TELLS trait outright = Direct; Reader infers from Actions/Speech = Indirect!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 132,
    text: "What makes a first-person narrator an 'UNRELIABLE NARRATOR'?",
    options: [
      "The book has missing pages from the printer",
      "Because of naivety, intense jealousy, prejudice, madness, or self-serving dishonesty, the narrator's account contradicts clues in the story—forcing readers to read between the lines",
      "The narrator uses third-person pronouns",
      "The narrator speaks in prose"
    ],
    correctAnswer: 1,
    explanation: "Wait—think of Chief Nanga's circle or Poe's insane narrators or Ishiguro's Stevens: recognizing an unreliable narrator unlocks deep dramatic irony!",
    speedTactic: "Biased, naive, or lying 'I' narrator whose gaps readers spot = UNRELIABLE NARRATOR!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 133,
    text: "What is a 'FRAME NARRATIVE (Story within a Story)'—as in 'Frankenstein', 'Wuthering Heights', or 'The Arabian Nights'?",
    options: [
      "Printing decorative borders on chapters",
      "An outer narrative situation (such as travelers around a fire or Lockwood visiting Thrushcross Grange) enclosing one or more inner stories told by participants",
      "A biography with framed photographs",
      "A novel consisting of one 2-page letter"
    ],
    correctAnswer: 1,
    explanation: "Frame narratives layer perspectives, letting readers test an inner tale through the outer listener's skepticism or wonder.",
    speedTactic: "Outer narrative enclosing an inner story ('story within a story') = FRAME NARRATIVE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 134,
    text: "How does 'SUSPENSE' keep readers turning pages in prose fiction?",
    options: [
      "Revealing the entire ending on page one with zero danger",
      "Creating tense, uncertain anticipation about what dangerous or decisive turn will strike characters the reader has grown to care about",
      "Inserting long unrelated essays",
      "Eliminating all antagonists"
    ],
    correctAnswer: 1,
    explanation: "Mystery ('who did it?'), ticking clocks, cliffhanger chapter breaks, and moral dilemmas generate gripping suspense.",
    speedTactic: "Tense anxious uncertainty about character fate = SUSPENSE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 135,
    text: "What is a 'SUBPLOT' in a full-length novel?",
    options: [
      "A blank page between chapters",
      "A secondary, parallel storyline involving supporting characters that either contrasts with, echoes, or eventually intertwines with the main plot",
      "The copyright disclaimer",
      "The main protagonist's opening monologue"
    ],
    correctAnswer: 1,
    explanation: "In 'King Lear', Gloucester's betrayal by Edmund forms a tragic subplot mirroring Lear's betrayal by Goneril and Regan.",
    speedTactic: "Secondary storyline mirroring or complicating main action = SUBPLOT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 136,
    text: "What is an 'EPIPHANY' in modern short stories and novels (notably popularized by James Joyce)?",
    options: [
      "A sudden volcanic eruption",
      "A sudden, illuminating moment of quiet spiritual or emotional insight in which an ordinary sight or phrase reveals profound personal truth to a character",
      "A violent battle scene",
      "An alphabetical index"
    ],
    correctAnswer: 1,
    explanation: "Many modern short stories end not in dramatic external action, but in a piercing inner epiphany changing how the protagonist sees life.",
    speedTactic: "Sudden quiet flash of deep self-realization = EPIPHANY!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 137,
    text: "Which type of prose work blends historical settings and real past events (such as the Nigerian Civil War or French Revolution) with invented characters experiencing those upheavals?",
    options: [
      "Historical Novel",
      "Science Fiction",
      "Pastoral Elegy",
      "Limerick"
    ],
    correctAnswer: 0,
    explanation: "Examples include Chimamanda Adichie's 'Half of a Yellow Sun', Charles Dickens's 'A Tale of Two Cities', and Leo Tolstoy's 'War and Peace'.",
    speedTactic: "Invented characters lived through real historical era/war = HISTORICAL NOVEL!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 138,
    text: "What distinguishes 'SCIENCE FICTION' from 'FANTASY' in speculative prose?",
    options: [
      "Science fiction uses talking dragons exclusively",
      "Science fiction extrapolates plausibly from real scientific/technological principles (space travel, AI, dystopian bioengineering), whereas Fantasy builds magical realms governed by sorcery, myth, or supernatural rules",
      "Fantasy never features heroes",
      "Science fiction must be written as epic poetry"
    ],
    correctAnswer: 1,
    explanation: "Speculative dystopian novels (like Orwell's '1984' or Nnedi Okorafor's Africanfuturist works) interrogate technology and power through extrapolated worlds.",
    speedTactic: "Extrapolated science/tech = Sci-Fi; Magic & mythic realms = Fantasy!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 139,
    text: "What is 'DYSTOPIAN FICTION' (as opposed to Utopian fiction)?",
    options: [
      "A glowing portrait of a flawless paradise",
      "Imaginative fiction depicting a nightmarish, oppressive, or dehumanized future society—ruled by surveillance, propaganda, or ecological ruin—to warn present readers",
      "A manual on medieval etiquette",
      "A travel brochure"
    ],
    correctAnswer: 1,
    explanation: "George Orwell's '1984' and Aldous Huxley's 'Brave New World' stand as landmark dystopian warnings.",
    speedTactic: "Perfect ideal society = Utopia; Nightmarish oppressive society = DYSTOPIA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 140,
    text: "What does 'SECOND-PERSON NARRATION ('You')' achieve on the rare occasions an author employs it?",
    options: [
      "It bores readers with third-person detachment",
      "It directly addresses 'you' as the central actor/experiencer, pulling the reader uncomfortably or intimately inside the protagonist's shoes",
      "It eliminates all verbs",
      "It automatically becomes drama"
    ],
    correctAnswer: 1,
    explanation: "Used striking effect in parts of Adichie's 'The Thing Around Your Neck' or Chimamanda/Calvino/McInerney stories, 'you' commands immediate complicity.",
    speedTactic: "Rare narrative addressing 'YOU' directly as protagonist = 2nd-Person POV!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 141,
    text: "What is 'OMNISCIENT INTRUSIVE NARRATOR' (common in 19th-century Victorian novels by Dickens, Eliot, or Fielding)?",
    options: [
      "A narrator who disappears completely from dialogue",
      "An all-knowing narrator who pauses the action directly to lecture, philosophize, crack jokes, or address 'Dear Reader' on human nature",
      "A first-person child narrator",
      "A tape recording with no narrator"
    ],
    correctAnswer: 1,
    explanation: "In contrast, an 'Objective / Dramatic Third-Person Narrator' acts like a neutral camera reporting only visible actions and spoken words without judging.",
    speedTactic: "Pauses story to preach/comment to 'Dear Reader' = INTRUSIVE OMNISCIENT; Neutral camera = OBJECTIVE POV!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 142,
    text: "What is a 'PROLEPSIS (Flashforward)' in prose structure?",
    options: [
      "Going back to childhood memories",
      "Brief narrative leap forward in time revealing a future outcome before returning to present plot events (e.g., 'Years later, standing in exile, she would remember this quiet rain')",
      "Deleting the final chapter",
      "Repeating dialogue three times"
    ],
    correctAnswer: 1,
    explanation: "While less common than analepsis (flashback), flashforward creates poignant fatalism by contrasting present innocence with known future doom.",
    speedTactic: "Sudden jump AHEAD to future fate = FLASHFORWARD (Prolepsis)!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 143,
    text: "What defines an 'ANTI-HERO' in modern prose and drama?",
    options: [
      "A villain who burns down cities joyfully",
      "A central protagonist lacking traditional noble heroism—often cynical, cowardly, morally compromised, passive, or alienated—whom the narrative still invites readers to understand",
      "A flawless superhero",
      "An invisible background extra"
    ],
    correctAnswer: 1,
    explanation: "Examples span Obi Okonkwo ('No Longer at Ease') or Meursault ('The Stranger'): ordinary, flawed individuals overwhelmed by modern pressures.",
    speedTactic: "Unheroic, flawed or alienated protagonist = ANTI-HERO!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 144,
    text: "How does 'PACE / TEMPO' operate in narrative prose?",
    options: [
      "The physical speed at which a reader flips paper",
      "The manipulated rhythm of storytelling—slowing down with lush sensory detail during contemplative scenes, and accelerating with short crisp sentences and rapid dialogue during crises",
      "The number of illustrations per chapter",
      "Always summarizing ten years in every sentence"
    ],
    correctAnswer: 1,
    explanation: "Varying sentence length and scene-vs-summary pacing controls emotional tension effectively.",
    speedTactic: "Short punchy sentences = Fast action pace; Long sensory paragraphs = Slow reflective pace!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 145,
    text: "What is 'MOTIVATION' in credible fictional characterization?",
    options: [
      "A pep talk written on the back cover",
      "The believable inner psychological, emotional, or material reasons driving a character to speak or act the way they do",
      "Random unpredictable behaviour with zero explanation",
      "The author's royalty earnings"
    ],
    correctAnswer: 1,
    explanation: "Okonkwo's fierce hatred of weakness in 'Things Fall Apart' is deeply motivated by shame over his gentle, indebted father Unoka.",
    speedTactic: "Believable inner WHY behind character's actions = MOTIVATION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 146,
    text: "Which prose type consists of brief, pithy traditional wisdom statements handed down orally (e.g., Chinua Achebe's 'palm-oil with which words are eaten')?",
    options: [
      "Proverbs (Aphorisms)",
      "Epics",
      "Melodramas",
      "Novelettes"
    ],
    correctAnswer: 0,
    explanation: "Proverbs condense ancestral observation into memorable figurative language, anchoring West African oral rhetoric and prose fiction.",
    speedTactic: "'Palm-oil with which words are eaten' = PROVERBS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 147,
    text: "What distinguishes a 'MEMOIR' from a formal 'AUTOBIOGRAPHY'?",
    options: [
      "Memoirs are always written by journalists about politicians",
      "An autobiography chronicles the writer's entire life chronologically from birth onward, whereas a memoir focuses selectively on a specific period, relationship, or thematic turning point (e.g., Mandela's prison years or Soyinka's childhood in Aké)",
      "Memoirs are pure fantasy",
      "Autobiographies omit childhood"
    ],
    correctAnswer: 1,
    explanation: "Both use first-person non-fiction reflection, with memoir prioritizing emotional theme and selected memory over exhaustive cradle-to-present chronology.",
    speedTactic: "Full birth-to-present life story = Autobiography; Focused life phase/memory = MEMOIR!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 148,
    text: "What is 'CLIFFHANGER' as a structural prose/serial device?",
    options: [
      "Mountain-climbing geography textbooks",
      "Ending a chapter or installment abruptly at a moment of acute peril or shocking revelation so the reader feels compelled to keep reading",
      "Writing exclusively happy resolutions",
      "Omitting punctuation"
    ],
    correctAnswer: 1,
    explanation: "Perfected by serialized Victorian novelists like Charles Dickens, cliffhangers maximize narrative momentum.",
    speedTactic: "Stopping a chapter right at peak shock/danger = CLIFFHANGER!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 149,
    text: "What is 'ROMAN À CLEF' ('novel with a key')?",
    options: [
      "A mystery about lost house keys",
      "A fictionalized novel in which thinly disguised characters and events represent real living public figures, politicians, or scandals",
      "A dictionary of literary forms",
      "A medieval sonnet cycle"
    ],
    correctAnswer: 1,
    explanation: "Authors sometimes disguise real political leaders or literary rivals behind fictional names to evade censorship or libel while satirizing actual scandals.",
    speedTactic: "Real people/events thinly disguised as fictional characters = ROMAN À CLEF!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 150,
    text: "How does 'FREE INDIRECT DISCOURSE' blend third-person grammar with first-person emotional immediacy?",
    options: [
      "It prints every thought inside giant quotation marks",
      "Without quotation marks or 'she thought', the third-person narrator's voice subtly absorbs the character's private idiom, exclamations, and biases ('Why hadn't he written sooner? Could he dare forget her?')",
      "It uses only present-tense stage directions",
      "It bans all questions"
    ],
    correctAnswer: 1,
    explanation: "Mastered by Jane Austen, Flaubert, and Virginia Woolf, free indirect style delivers intimate irony while keeping third-person flexibility.",
    speedTactic: "Third-person he/she absorbing character's unfiltered inner voice without 'he thought' = FREE INDIRECT DISCOURSE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 151,
    text: "In prose fiction, what does 'VERBAL SYMBOLISM' achieve when an object like a broken calabash, dusty road, or fading lantern appears repeatedly?",
    options: [
      "It merely pads the page count",
      "The physical object keeps its concrete literal reality in the story while simultaneously standing for a larger abstract idea (shattered tradition, life's journey, dying hope)",
      "It replaces every human character",
      "It turns prose into a shopping list"
    ],
    correctAnswer: 1,
    explanation: "Unlike a mere sign with one fixed code (red traffic light = stop), a literary symbol radiates rich, layered associations.",
    speedTactic: "Literal object carrying deeper layered abstract meaning = SYMBOL!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 152,
    text: "What is 'ANECDOTE' in prose writing or essays?",
    options: [
      "An antidote against snake venom",
      "A brief, engaging, often amusing or revealing story about a real person or incident used to illustrate a wider point",
      "A 500-page historical epic",
      "A rhyme scheme"
    ],
    correctAnswer: 1,
    explanation: "Essayists, biographers, and speakers open with pithy anecdotes to humanize abstract arguments.",
    speedTactic: "Short revealing real-life incident illustrating a point = ANECDOTE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 153,
    text: "Which narrative element does 'ATMOSPHERE' primarily depend on in opening paragraphs?",
    options: [
      "Only the font size",
      "Sensory setting details, weather/lighting, pacing, and connotative diction establishing the emotional climate (dread, nostalgia, chaos, serenity)",
      "Only the index",
      "Only footnotes"
    ],
    correctAnswer: 1,
    explanation: "Dickens's dense London fog opening 'Bleak House' or Achebe's harmattan stillness immediately immerses readers in mood.",
    speedTactic: "Emotional climate built by setting + weather + sensory diction = ATMOSPHERE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 154,
    text: "What is a 'BIOGRAPHY' vs a 'HAGIOGRAPHY'?",
    options: [
      "A biography is always imaginary fiction",
      "A serious biography strives for balanced, evidence-based portrayal including flaws and virtues, whereas hagiography uncritically idolizes its subject as a flawless saint",
      "Hagiography attacks the subject bitterly",
      "Biography covers only 24 hours"
    ],
    correctAnswer: 1,
    explanation: "Originally meaning saints' lives, 'hagiography' today critiques sycophantic biographies that erase human failings.",
    speedTactic: "Balanced life history = Biography; Uncritical saintly worship = HAGIOGRAPHY!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 155,
    text: "What is 'EXPOSITORY ESSAY' vs 'ARGUMENTATIVE / POLEMICAL ESSAY'?",
    options: [
      "Both invent fictional talking animals",
      "Expository prose informs, explains, or analyzes a topic objectively, whereas argumentative/polemical prose takes a contested stand and marshals evidence to persuade or refute opponents",
      "Polemical essays avoid taking sides",
      "Expository prose uses rhyming stanzas"
    ],
    correctAnswer: 1,
    explanation: "Recognized non-fiction essay traditions span Montaigne (personal/reflective), Bacon (aphoristic), and modern political/literary criticism.",
    speedTactic: "Explain/Inform objectively = Expository; Defend contested stand = Argumentative/Polemical!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 156,
    text: "Why do writers use 'DIALECT / PIDGIN / CODE-SWITCHING' in Nigerian and postcolonial prose dialogue?",
    options: [
      "Because the writers lack formal schooling",
      "To render characters' socio-economic class, region, humour, intimacy, and cultural authenticity vividly rather than making market traders speak like Oxford professors",
      "To confuse all readers intentionally",
      "To lengthen sentences arbitrarily"
    ],
    correctAnswer: 1,
    explanation: "Compare Cyprian Ekwensi, Chinua Achebe ('A Man of the People' where Chief Nanga switches effortlessly between English and Pidgin), and Ken Saro-Wiwa ('Sozaboy's 'rotten English').",
    speedTactic: "Pidgin / Dialect in dialogue = Authenticity, Class/Region identity & Satirical realism!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 157,
    text: "What is 'OPEN ENDING (Ambiguous Resolution)' in modern short stories or novels?",
    options: [
      "The printer accidentally left out the final chapter",
      "Deliberately leaving the final outcome unresolved or morally ambiguous—forcing readers to weigh clues and reflect long after closing the book",
      "Explaining every character's grandchildren fifty years later",
      "Repeating Chapter One verbatim at the end"
    ],
    correctAnswer: 1,
    explanation: "Unlike tidy Victorian epilogues marrying off every hero, modern fiction often stops at an open moral crossroads (e.g., Stockton's 'The Lady, or the Tiger?').",
    speedTactic: "Unresolved deliberate final ambiguity = OPEN ENDING!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 158,
    text: "What is an 'ARCHETYPE' in literary characterization and plot (studied by Carl Jung and Northrop Frye)?",
    options: [
      "A forgotten minor typo",
      "A universal, primordial character pattern, symbol, or plot motif recurring across diverse world cultures and myths—such as the Wise Old Mentor, the Hero's Quest, the Trickster, or Death-and-Rebirth",
      "A specific architectural blueprint for theatres",
      "A two-line witty poem"
    ],
    correctAnswer: 1,
    explanation: "From Tortoise/Ananse tricksters in West African folklore to Odysseus and Prometheus, archetypes tap shared human patterns.",
    speedTactic: "Universal cross-cultural pattern (Hero Quest, Trickster, Wise Elder) = ARCHETYPE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 159,
    text: "Which element of a novel ensures that a character's sudden change of heart feels earned rather than forced?",
    options: [
      "Deus ex machina",
      "Gradual psychological buildup, plausible pressure of crisis, and consistent internal motivation",
      "Changing the character's name halfway",
      "Adding ten unrelated villains"
    ],
    correctAnswer: 1,
    explanation: "Plausible character development bridges initial traits through tested conflict toward genuine transformation.",
    speedTactic: "Earned character change = Gradual conflict pressure + Plausible motivation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 160,
    text: "In summarizing the narrator's relationship to events, which clue immediately confirms 'THIRD-PERSON LIMITED' rather than 'OMNISCIENT' narration?",
    options: [
      "The narrator uses 'I' throughout",
      "The narrator uses 'he/she' yet accesses the private thoughts and perceptions of ONLY ONE character, remaining blind to what other characters are secretly thinking",
      "The narrator reads every character's mind across three continents",
      "There are stage directions before every speech"
    ],
    correctAnswer: 1,
    explanation: "Distinguishing Limited ('he/she' tethered to one mind) from Omniscient ('he/she' knowing all minds) is a classic JAMB prose comprehension check.",
    speedTactic: "'He/She' locked inside ONE character's thoughts only = 3rd-Person LIMITED!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  }
];
