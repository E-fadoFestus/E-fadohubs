import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Literary Movements, Oral Tradition & Critical Terms';
const TAG = LIKELY_REPEATED_TAG;

export const literatureTopic06: Question[] = [
  {
    id: 201,
    text: "What was the 'NEGRITUDE' literary and cultural movement pioneered in Paris in the 1930s by Léopold Sédar Senghor, Aimé Césaire, and Léon-Gontran Damas?",
    options: [
      "A European movement promoting colonial assimilation",
      "A proud assertion of Black cultural identity, ancestral African beauty, dignity, and solidarity rejecting French assimilationist racism and colonial self-hatred",
      "A movement banning poetry in Africa",
      "An English Victorian industrial school"
    ],
    correctAnswer: 1,
    explanation: "Celebrated in Senghor's 'Black Woman' and Césaire's 'Notebook of a Return to the Native Land', Negritude inspired pride—though later Anglophone writers like Soyinka joked 'A tiger does not proclaim its tigritude; it pounces.'",
    speedTactic: "1930s Francophone Black pride movement (Senghor, Césaire, Damas) = NEGRITUDE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 202,
    text: "Which core values defined European 'ROMANTICISM' (Wordsworth, Coleridge, Keats, Byron, Shelley, late 18th–early 19th century) in reaction against Enlightenment Neoclassicism?",
    options: [
      "Cold rationalism, strict court rules, and factory smoke",
      "Deep reverence for wild nature, intense personal emotion, imagination, childhood innocence, freedom/rebellion, and ordinary rustic speech",
      "Total indifference to human feelings",
      "Exclusive praise of Greek aristocratic couplets"
    ],
    correctAnswer: 1,
    explanation: "Wordsworth's 1798 'Lyrical Ballads' Preface defined poetry as 'the spontaneous overflow of powerful feelings... recollected in tranquillity'.",
    speedTactic: "Romanticism = Emotion + Wild Nature + Imagination + Common folk + Liberty (vs Neoclassical Reason/Rules)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 203,
    text: "How did 'REALISM' and 'NATURALISM' in 19th-century prose differ from 'ROMANTICISM'?",
    options: [
      "Realism portrayed enchanted fairies and winged horses",
      "Realism depicted ordinary middle- and working-class life faithfully without idealization, while Naturalism went further—portraying humans harshly shaped by heredity, poverty, and bleak environment",
      "Naturalism refused to describe poverty",
      "Romanticism focused purely on factory wage ledgers"
    ],
    correctAnswer: 1,
    explanation: "Realism (George Eliot, Balzac, Tolstoy) showed life as it actually is; Naturalism (Émile Zola, Thomas Hardy's bleaker moments) viewed fate through scientific determinism.",
    speedTactic: "Romanticism = Idealized passion/nature; Realism = Unvarnished everyday life; Naturalism = Deterministic heredity & harsh environment!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 204,
    text: "What characterized 'MODERNISM' in early 20th-century literature (T. S. Eliot, James Joyce, Virginia Woolf, Ezra Pound)?",
    options: [
      "Strict adherence to tidy Victorian marriage plots",
      "Radical experimentation—stream of consciousness, fragmented non-linear time, free verse, obscure mythic allusions, and themes of postwar alienation and spiritual disillusionment",
      "Simple medieval ballads",
      "Refusing to write about cities"
    ],
    correctAnswer: 1,
    explanation: "'Make it new!' (Pound) shattered linear realism in works like Eliot's 'The Waste Land' (1922) and Joyce's 'Ulysses' (1922).",
    speedTactic: "Modernism = Fragmented time + Stream of consciousness + Alienation + Experimental free verse!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 205,
    text: "What is 'POSTCOLONIAL LITERATURE' (such as Achebe, Ngũgĩ, Adichie, Soyinka, Derek Walcott)?",
    options: [
      "Travel diaries written strictly by European colonial governors",
      "Writing from formerly colonized societies that 'writes back' to imperial distortions, reclaims indigenous dignity and history, and confronts neo-colonial corruption, cultural hybridity, and identity conflicts",
      "Novels set exclusively before 1500 AD",
      "Purely apolitical nature haikus"
    ],
    correctAnswer: 1,
    explanation: "Achebe famously stated his novels taught Africans that their past 'was not one long night of savagery from which the first Europeans acting on God's behalf delivered them.'",
    speedTactic: "Postcolonial Lit = 'Writing back' to empire + Reclaiming native history + Critiquing post-independence disillusionment!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 206,
    text: "In AFRICAN ORAL LITERATURE (Orature), what distinguishes a 'MYTH' from a 'LEGEND' and a 'FOLKTALE'?",
    options: [
      "Myths always star modern city politicians",
      "A Myth is a sacred traditional narrative explaining cosmic origins, gods, or creation (accepted as sacred truth); a Legend recounts exaggerated heroic feats rooted partly in historical figures/places; a Folktale is openly fictional entertainment/moral storytelling (often featuring trickster animals)",
      "Folktales must be believed literally as history",
      "Legends never involve humans"
    ],
    correctAnswer: 1,
    explanation: "Remember: Creation & gods (Obatala/Oduduwa creation) = Myth; Historical warrior-kings (Sundiata, Moremi, Queen Amina) = Legend; Tortoise/Ananse stories = Folktale!",
    speedTactic: "Gods/Origins (sacred) = MYTH; Historical hero/warrior = LEGEND; Animal/entertainment fiction = FOLKTALE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 207,
    text: "What is the role of the 'GRIOT' (or Jeli / Oral Bard) in traditional West African societies (such as Mali, Senegal, Gambia, and Northern Nigeria)?",
    options: [
      "Printing weekly glossy magazines",
      "Serving as living oral historian, genealogist, royal praise-singer, moral adviser, and musician preserving communal memory through epic chants (e.g., Epic of Sundiata) accompanied by kora or ngoni",
      "Acting purely as silent stone carvers",
      "Collecting colonial customs tariffs"
    ],
    correctAnswer: 1,
    explanation: "Amadou Hampâté Bâ famously declared: 'In Africa, an old man/griot dying is a library burning to the ground.'",
    speedTactic: "West African oral historian, praise-singer & musician = GRIOT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 208,
    text: "Which two performance features keep ORAL LITERATURE alive and participatory compared with silent print reading?",
    options: [
      "Footnotes and ISBN numbers",
      "Live audience participation (call-and-response refrains, clapping, riddles) and dynamic improvisation by the performer using voice modulation, mime, drums, and gesture",
      "Hardcover bindings",
      "Copyright lawyers"
    ],
    correctAnswer: 1,
    explanation: "Because oral literature exists in performance, every retelling adapts tone, gestures, and topical jokes to its live audience.",
    speedTactic: "Oral Tradition hallmark = Live Performance + Call-and-Response + Improvisation!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 209,
    text: "What was the 'HARLEM RENAISSANCE' of the 1920s (Langston Hughes, Claude McKay, Zora Neale Hurston, Countee Cullen)?",
    options: [
      "A European architectural style",
      "A vibrant flowering of African-American literature, jazz, art, and intellectual pride centered in Harlem, New York—celebrating Black heritage while protesting racial segregation and influencing Negritude writers",
      "A 1990s Nigerian film wave",
      "A British Elizabethan theatre guild"
    ],
    correctAnswer: 1,
    explanation: "Langston Hughes's jazz-inflected poetry and Claude McKay's 'If We Must Die' directly inspired Senghor and Césaire in Paris.",
    speedTactic: "1920s Black American artistic flowering (Langston Hughes, McKay, Hurston) = HARLEM RENAISSANCE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 210,
    text: "What defines 'METAPHYSICAL POETRY' of 17th-century England (John Donne, George Herbert, Andrew Marvell)?",
    options: [
      "Simple nursery rhymes for toddlers",
      "Daring intellectual 'conceits' (yoking violently unlike things like lovers and compasses or fleas), abrupt conversational openings, paradoxes, and logical argumentation blending erotic passion with theology and science",
      "Purely rural shepherd songs",
      "Strict political propaganda pamphlets"
    ],
    correctAnswer: 1,
    explanation: "Samuel Johnson coined 'metaphysical' noting how 'the most heterogeneous ideas are yoked by violence together'—revived admiringly by T. S. Eliot.",
    speedTactic: "Intellectual conceits + Abrupt conversational starts + Paradox (John Donne) = METAPHYSICAL POETRY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 211,
    text: "What was the 'ENGLISH RENAISSANCE (Elizabethan & Jacobean Era, c. 1558–1625)' celebrated for?",
    options: [
      "Banning theatres across London",
      "An extraordinary golden age of drama (Shakespeare, Marlowe, Ben Jonson), sonnet sequences, humanist rediscovery of classical antiquity, and linguistic richness",
      "Exclusively realistic factory novels",
      "Abolishing blank verse"
    ],
    correctAnswer: 1,
    explanation: "Energized by humanism, overseas exploration, and public playhouses like The Globe, the English Renaissance produced towering poetic drama.",
    speedTactic: "Elizabethan Golden Age (Shakespeare, Marlowe, Spenser, Globe Theatre) = ENGLISH RENAISSANCE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 212,
    text: "What characterized 'NEOCLASSICISM (Augustan Age, c. 1660–1789)'—represented by Alexander Pope, Jonathan Swift, and Samuel Johnson?",
    options: [
      "Wild unrestrained emotion and free verse",
      "Order, reason, restraint, social decorum, crisp heroic couplets, admiration for Roman/Greek classics, and biting public satire (Gulliver's Travels, The Rape of the Lock)",
      "Gothic ghosts and horror",
      "Stream-of-consciousness novels"
    ],
    correctAnswer: 1,
    explanation: "Rejecting Civil War fanaticism, Augustan writers prized civic balance, wit, and sharp social satire.",
    speedTactic: "Reason + Balance + Heroic Couplets + Satire (Pope, Swift, Johnson) = NEOCLASSICISM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 213,
    text: "Which landmark debate over LANGUAGE IN AFRICAN LITERATURE pitted Ngũgĩ wa Thiong'o against Chinua Achebe?",
    options: [
      "Whether plays should have stage directions",
      "Ngũgĩ argued African writers must abandon European languages and write primarily in indigenous African tongues (like Gĩkũyũ) to decolonize the mind, whereas Achebe advocated 'Africanizing' English—bending it creatively with proverbs and rhythms to reach broad Pan-African audiences",
      "Whether novels should never be printed",
      "Whether poets should stop using metaphors"
    ],
    correctAnswer: 1,
    explanation: "Both respected African oral traditions: Achebe reshaped English to carry 'the weight of my African experience', while Ngũgĩ shifted to writing fiction/plays in Gĩkũyũ first before translation.",
    speedTactic: "Write in native African tongues = Ngũgĩ wa Thiong'o ('Decolonising the Mind'); Africanize English = Chinua Achebe!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 214,
    text: "What is 'MAGICAL REALISM' (associated with Gabriel García Márquez and African writers like Ben Okri in 'The Famished Road')?",
    options: [
      "Separating fairy tales completely from real history",
      "Weaving supernatural, spiritual, or impossible occurrences seamlessly into an otherwise gritty, ordinary realistic world as an accepted part of everyday reality (e.g., Azaro the abiku spirit-child navigating Nigerian street politics)",
      "Technical manuals on stage lighting",
      "Cold statistical journalism"
    ],
    correctAnswer: 1,
    explanation: "Unlike pure fantasy set in alien worlds, magical realism anchors uncanny spiritual phenomena right inside concrete social and political realities.",
    speedTactic: "Supernatural woven matter-of-factly into gritty everyday reality (Okri, Márquez) = MAGICAL REALISM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 215,
    text: "What was 'ONITSHA MARKET LITERATURE' in 1940s–1960s Nigeria (e.g., Cyprian Ekwensi's 'When Love Whispers', Ogali A. Ogali's 'Veronica My Daughter')?",
    options: [
      "Latin translations imported from Oxford",
      "A lively, locally printed popular Nigerian pamphlet literature sold cheaply at Onitsha Main Market—covering urban romance, moral warnings, letter-writing guides, and anti-colonial politics for newly literate youth",
      "Strictly royal Yoruba court poetry",
      "Government agricultural circulars"
    ],
    correctAnswer: 1,
    explanation: "Onitsha pamphlets democratized creative writing in post-war West Africa and launched early careers like Cyprian Ekwensi.",
    speedTactic: "Popular 1940s–60s Nigerian market pamphlets ('Veronica My Daughter') = ONITSHA MARKET LITERATURE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 216,
    text: "What does 'FEMINIST / WOMANIST LITERARY CRITICISM' examine in texts by writers like Flora Nwapa, Buchi Emecheta, Mariama Bâ, and Chimamanda Adichie?",
    options: [
      "Only rhyming couplets in war poetry",
      "How patriarchal traditions, marriage laws, education gaps, and economic structures constrain women—and how female solidarity, resilience, and voice challenge marginalization",
      "Counting male heroes' battle victories",
      "Excluding women's experiences from literature"
    ],
    correctAnswer: 1,
    explanation: "Note Chikwenye Okonjo Ogunyemi & Alice Walker's 'Womanism' / Catherine Acholonu's 'Motherism' / Molara Ogundipe-Leslie's 'Stiwanism' framing African gender realities alongside cultural/colonial contexts.",
    speedTactic: "Challenging patriarchy + Highlighting female agency & solidarity = FEMINIST / WOMANIST CRITICISM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 217,
    text: "What is 'INTERTEXTUALITY'?",
    options: [
      "Reading two separate books at the same dining table",
      "The deliberate way a literary text echoes, quotes, adapts, or talks back to an earlier text—such as Achebe's title 'Things Fall Apart' echoing Yeats, or Ola Rotimi's 'The Gods Are Not to Blame' reworking Sophocles' 'Oedipus Rex'",
      "Printing indexes at the back of textbooks",
      "Writing exclusively in silence"
    ],
    correctAnswer: 1,
    explanation: "Authors constantly converse across centuries through allusion, parody, adaptation, and rewriting.",
    speedTactic: "Text echoing, quoting, or adapting an earlier famous text = INTERTEXTUALITY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 218,
    text: "What is the critical concept 'SUSPENSION OF DISBELIEF' vs 'VERISIMILITUDE' vs 'POETIC TRUTH'?",
    options: [
      "They forbid readers from enjoying myths",
      "Poetic truth captures universal emotional or human truth beyond literal historical fact (Aristotle famously judged poetry 'more philosophical than history' because history shows what happened, while poetry shows what MAY universally happen)",
      "History is always fictional",
      "Poetic truth means dictionary accuracy only"
    ],
    correctAnswer: 1,
    explanation: "Characters like Okonkwo or Macbeth never existed literally yet illuminate universal truths about pride, ambition, and culture clash.",
    speedTactic: "Aristotle: History tells particular past facts; Poetry/Lit reveals universal HUMAN/POETIC TRUTH!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 219,
    text: "What is 'VICTORIAN LITERATURE' (1837–1901: Charles Dickens, Charlotte Brontë, Thomas Hardy, Alfred Tennyson, Robert Browning)?",
    options: [
      "Short Japanese haikus exclusively",
      "Literature wrestling with industrial poverty, child labour, class hypocrisy, evolutionary doubt vs faith, and women's restricted social roles during rapid industrial expansion",
      "Medieval knight songs",
      "21st-century cyber-thrillers"
    ],
    correctAnswer: 1,
    explanation: "Victorian social-problem novels ('Hard Times', 'Oliver Twist') combined sweeping plots with fierce moral reform.",
    speedTactic: "Industrial poverty + Class hypocrisy + Faith vs Science doubt (Dickens, Brontës, Hardy) = VICTORIAN AGE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 220,
    text: "What is 'AETIOLOGICAL TALE (Why-Story)' in African oral folklore?",
    options: [
      "A battle march",
      "A folktale invented to imaginatively explain WHY a natural feature or animal trait exists today—such as why the tortoise has a cracked shell or why the sun and sky live far above earth",
      "A tragic love sonnet",
      "A market price list"
    ],
    correctAnswer: 1,
    explanation: "Think of Ekwefi's tortoise story in 'Things Fall Apart' explaining why Tortoise's shell is patchy and rough!",
    speedTactic: "Folktale explaining 'WHY' nature/animal trait exists (cracked tortoise shell) = AETIOLOGICAL TALE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 221,
    text: "What is a 'TRICKSTER TALE' in West African and Diaspora oral tradition?",
    options: [
      "Stories about unbeatable giants crushing weaklings",
      "Stories celebrating a small, physically weak yet razor-witted figure (Tortoise / Ijapa / Mbe in Nigeria; Ananse the Spider in Ghana; Br'er Rabbit in African-American lore) outsmarting powerful beasts—or occasionally getting punished for greed",
      "Royal military lists",
      "Church hymns"
    ],
    correctAnswer: 1,
    explanation: "Trickster tales entertain while teaching communal prudence: brains outwit brawn, yet overreaching greed backfires.",
    speedTactic: "Small clever hero outwitting giants (Tortoise / Ananse) = TRICKSTER TALE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 222,
    text: "What does 'BILDUNG' or 'LITERATURE OF DISILLUSIONMENT' refer to in African writing of the late 1960s and 1970s (e.g., Achebe's 'A Man of the People', Armah's 'The Beautyful Ones Are Not Yet Born')?",
    options: [
      "Uncritical celebration of post-independence ministers",
      "Bitter satirical novels exposing how new indigenous elites betrayed independence dreams through bribery, rigged elections, decadence, and cynicism",
      "Pre-colonial pastoral epics",
      "Praise chants for colonial governors"
    ],
    correctAnswer: 1,
    explanation: "Second-phase postcolonial African novels shifted target from white colonial officers to corrupt post-independence politicians ('the beautyful ones are not yet born').",
    speedTactic: "Post-independence betrayal & corruption satire (A Man of the People, Armah) = LITERATURE OF DISILLUSIONMENT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 223,
    text: "What does 'AFFECTIVE FALLACY' vs 'INTENTIONAL FALLACY' warn literary critics against (Wimsatt & Beardsley, New Criticism)?",
    options: [
      "Reading poems carefully line by line",
      "Intentional Fallacy warns against judging a work solely by what the author supposedly intended privately; Affective Fallacy warns against reducing a work's objective craft merely to a reader's passing emotional tears or goosebumps",
      "Checking rhyme schemes",
      "Studying metaphors"
    ],
    correctAnswer: 1,
    explanation: "New Critics insisted the text itself—its words, irony, structure, and tensions—remains the primary evidence in literary criticism.",
    speedTactic: "Over-relying on author's private intent = Intentional Fallacy; Over-relying on reader's raw tears = Affective Fallacy!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 224,
    text: "What is 'PLAGIARISM' vs legitimate 'INFLUENCE / ALLUSION'?",
    options: [
      "Both are identical crimes",
      "Plagiarism steals another writer's exact words or ideas deceitfully without credit, whereas Influence/Allusion openly builds upon, echoes, or pays tribute to predecessors to create fresh original meaning",
      "Allusion hides original sources deceitfully",
      "Plagiarism is encouraged in universities"
    ],
    correctAnswer: 1,
    explanation: "Shakespeare transformed older chronicles into fresh masterpieces; copying without attribution is plagiarism.",
    speedTactic: "Stealing without credit = Plagiarism; Creative tribute/echo = Allusion/Influence!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 225,
    text: "What was the 'MBARI CLUB' (founded in Ibadan in 1961 by Ulli Beier, Wole Soyinka, Chinua Achebe, Christopher Okigbo, and J. P. Clark)?",
    options: [
      "A colonial football league",
      "A pivotal Nigerian cultural, publishing, and artistic hub fostering independent African theatre, modernist poetry, visual art, and 'Black Orpheus' literary journal at the dawn of independence",
      "A military barracks",
      "An oil refinery"
    ],
    correctAnswer: 1,
    explanation: "Mbari Publications (Ibadan) published seminal first editions of Okigbo, Soyinka, Clark, Alex La Guma, and Dennis Brutus.",
    speedTactic: "1961 Ibadan post-independence literary/arts powerhouse = MBARI CLUB!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 226,
    text: "What is 'LITERARY CRITICISM' in its constructive academic sense?",
    options: [
      "Trashing every book angrily with insults",
      "Systematic interpretation, analysis, and evaluation of a literary work's meaning, craft, historical context, and artistic strengths or weaknesses using textual evidence",
      "Counting typos only",
      "Rewriting plots to make them happier"
    ],
    correctAnswer: 1,
    explanation: "Criticism illuminates how form and content interact rather than merely saying 'I liked it' or 'it was boring'.",
    speedTactic: "Evidence-based analysis & evaluation of meaning + craft = LITERARY CRITICISM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 227,
    text: "What does a 'MARXIST CRITICAL APPROACH' look for when reading a novel or play?",
    options: [
      "Only syllable counts and rhyme schemes",
      "Class struggle, economic exploitation, wealth inequality, ideological conditioning, and how property ownership shapes characters' power and tragedy",
      "Only supernatural ghosts",
      "Only botanical names of trees"
    ],
    correctAnswer: 1,
    explanation: "Applied prominently to Ngũgĩ's 'Petals of Blood', Festus Iyayi's 'Violence', and Femi Osofisan's plays, Marxist criticism foregrounds class oppression and workers' resistance.",
    speedTactic: "Class conflict, poverty & economic power lens = MARXIST CRITICISM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 228,
    text: "What is 'ANTHROPOMORPHISM' in folktales and fables (e.g., Orwell's 'Animal Farm' or Tortoise tales)?",
    options: [
      "Measuring human skeletons",
      "Depicting animals, gods, or objects actually talking, wearing clothes, holding councils, and acting fully like human characters across an entire story (going beyond a fleeting poetic personification)",
      "Using strict rhyme schemes",
      "Writing biographies of kings"
    ],
    correctAnswer: 1,
    explanation: "Personification can be a brief metaphor ('the trees danced'); anthropomorphism turns Napoleon the pig or Tortoise into a sustained talking agent.",
    speedTactic: "Sustained talking/voting/scheming animals acting like humans = ANTHROPOMORPHISM!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 229,
    text: "What is a 'SAGA'?",
    options: [
      "A two-line love joke",
      "An extended, sweeping prose chronicle—originally medieval Norse/Icelandic—tracing heroic exploits and feuds across several generations of a family or clan",
      "A dramatic soliloquy",
      "A five-line limerick"
    ],
    correctAnswer: 1,
    explanation: "Today, multi-generational family epics (spanning grandparents to grandchildren across decades) are commonly termed family sagas.",
    speedTactic: "Multi-generational sweeping heroic/family chronicle = SAGA!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 230,
    text: "What is 'BURLESQUE' in comedy and satire?",
    options: [
      "Solemn funeral chanting",
      "Ridiculous exaggeration or grotesque caricature imitating a serious subject or pompous genre in an absurdly low or comic manner",
      "Strict academic essay writing",
      "Historical journalism"
    ],
    correctAnswer: 1,
    explanation: "High burlesque (mock-heroic) treats trivial things grandly; low burlesque treats heroic things vulgarly and clownishly.",
    speedTactic: "Grotesque comic exaggeration mocking serious topics/styles = BURLESQUE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 231,
    text: "What is 'EXISTENTIALISM' in modern literature (Albert Camus, Jean-Paul Sartre, Samuel Beckett)?",
    options: [
      "Belief that fate neatly solves every problem automatically",
      "Philosophical exploration of human freedom, anxiety, absurdity of an indifferent universe, and each individual's lonely responsibility to forge authentic meaning through choice",
      "Blind obedience to feudal lords",
      "Pastoral harmony with sheep"
    ],
    correctAnswer: 1,
    explanation: "Existentialist fiction probes alienation and moral choice when traditional certainties collapse.",
    speedTactic: "Absurd universe + Lonely human freedom & responsibility (Camus, Sartre, Beckett) = EXISTENTIALISM!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 232,
    text: "Which Nigerian poet and dramatist became the FIRST African (and Black) laureate to win the NOBEL PRIZE IN LITERATURE in 1986?",
    options: [
      "Chinua Achebe",
      "Wole Soyinka",
      "J. P. Clark",
      "Niyi Osundare"
    ],
    correctAnswer: 1,
    explanation: "Awarded in 1986 for fashioning 'the drama of existence' with Yoruba myth, biting political satire, and lyrical richness across works like 'Death and the King's Horseman', 'The Lion and the Jewel', and 'The Interpreters'.",
    speedTactic: "1986 1st African Nobel Laureate in Literature = WOLE SOYINKA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 233,
    text: "Which classic 1958 novel by Chinua Achebe stands globally as the founding cornerstone of modern African English-language fiction?",
    options: [
      "Arrow of God",
      "Things Fall Apart",
      "No Longer at Ease",
      "Anthills of the Savannah"
    ],
    correctAnswer: 1,
    explanation: "Published in 1958, 'Things Fall Apart' reimagined pre-colonial Igbo society from the inside—honouring both its nobility and tragic rigidities—before colonial disruption.",
    speedTactic: "1958 landmark African novel (Okonkwo, Umuofia) = THINGS FALL APART (Chinua Achebe)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 234,
    text: "What is 'PROVERBIAL / ORAL CADENCE' in African written literature?",
    options: [
      "Eliminating all indigenous metaphors",
      "Translating African rhetorical wisdom, call-and-response rhythm, praise epithets, and proverbs organically into European or indigenous print texts",
      "Copying Shakespearean sonnets without adaptation",
      "Using purely mathematical symbols"
    ],
    correctAnswer: 1,
    explanation: "Writers like Achebe, Okot p'Bitek ('Song of Lawino'), Mazisi Kunene, and Kofi Awoonor infuse English/French with vibrant oral music and proverb authority.",
    speedTactic: "Infusing modern print with oral rhythm, dirge & proverbs = ORAL CADENCE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 235,
    text: "What is 'ECOCRITICISM' in contemporary African and global literary study?",
    options: [
      "Studying strictly grammar errors",
      "Analyzing how literature portrays the relationship between humans and the natural environment—including oil-spill devastation in the Niger Delta, deforestation, and climate justice (e.g., Niyi Osundare, Tanure Ojaide, Helon Habila's 'Oil on Water')",
      "Studying ancient Roman theatre tickets",
      "Counting monetary prices in novels"
    ],
    correctAnswer: 1,
    explanation: "Ecocriticism links poetic beauty and ecological advocacy—vital in Niger Delta poetry and prose.",
    speedTactic: "Literature + Nature/Oil pollution/Environmental justice lens = ECOCRITICISM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 236,
    text: "What is 'DIDACTIC ORAL POETRY' such as traditional riddles and lullabies?",
    options: [
      "Solemn adult mourning chants only",
      "Playful yet instructional oral forms—riddles sharpen children's observation and metaphorical quick-thinking, while lullabies soothe infants and subtly express maternal anxieties",
      "Parliamentary statutes",
      "Written epic novels"
    ],
    correctAnswer: 1,
    explanation: "Oral genres serve clear social functions: work songs synchronize farm/paddling effort, riddles train wit, and war songs stir courage.",
    speedTactic: "Riddles = Metaphor/wit training; Work songs = Rhythm coordination; Lullabies = Soothing + Mother's voice!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 237,
    text: "Which term describes when an author deliberately leaves out realistic explanations and introduces surreal dream-logic, absurd contradictions, or broken clocks?",
    options: [
      "Strict historical biography",
      "Surrealism / Avant-garde experimentalism",
      "Neoclassical decorum",
      "Pastoral elegy"
    ],
    correctAnswer: 1,
    explanation: "Surrealism taps unconscious dreams, jarring juxtapositions, and irrational symbols to break stale conventional logic.",
    speedTactic: "Dream-logic & bizarre unconscious imagery = SURREALISM!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 238,
    text: "What distinguishes 'POPULAR (Commercial) FICTION' from 'LITERARY FICTION'?",
    options: [
      "Popular fiction has zero plot",
      "Popular/genre fiction prioritizes fast-paced plot thrills, formula comfort, and mass entertainment (romance, crime, spy thrillers), whereas literary fiction prioritizes psychological depth, stylistic artistry, moral complexity, and enduring thematic resonance",
      "Literary fiction forbids compelling plots",
      "Popular fiction is always written in verse"
    ],
    correctAnswer: 1,
    explanation: "Masterpieces (like Dostoevsky's 'Crime and Punishment' or Achebe's novels) often combine gripping storytelling with profound literary insight.",
    speedTactic: "Formula fast entertainment = Genre/Popular; Deep character/style/complexity = Literary Fiction!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 239,
    text: "What is 'CATHARSIS' vs 'POETIC JUSTICE' in classical critical expectations?",
    options: [
      "Both require comedies to end in funerals",
      "Catharsis purges the spectator's pity and fear even when noble innocent victims suffer alongside the flawed hero (like Cordelia or Desdemona), whereas strict poetic justice insists every character get neat moral desert",
      "Poetic justice bans tragedies",
      "Catharsis applies only to limericks"
    ],
    correctAnswer: 1,
    explanation: "Neoclassical critic Thomas Rymer famously complained Shakespeare's 'Othello' and 'King Lear' violated neat poetic justice—precisely because raw tragedy achieves deeper catharsis!",
    speedTactic: "Emotional release (pity/fear) despite unfair suffering = CATHARSIS; Neat reward/punishment = POETIC JUSTICE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 240,
    text: "Why is studying BOTH African and Non-African texts emphasized in the JAMB Literature syllabus?",
    options: [
      "To confuse candidates with unrelated alphabets",
      "To develop cross-cultural literary empathy—seeing how universal human passions (ambition, grief, injustice, love, freedom) express themselves uniquely across African, British, American, and global traditions",
      "Because African writers never wrote plays",
      "To replace English grammar completely"
    ],
    correctAnswer: 1,
    explanation: "Comparing Shakespearean tragedy alongside Soyinka or Rotimi reveals shared human dilemmas framed through rich distinct traditions.",
    speedTactic: "African + Non-African texts = Universal human themes through diverse cultural artistry!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  }
];
