import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Poetry: Forms, Stanza Structure, Meter, Rhythm & Sound Devices';
const TAG = LIKELY_REPEATED_TAG;

export const literatureTopic05: Question[] = [
  {
    id: 161,
    text: "How do the SHAKESPEAREAN (English) SONNET and the PETRARCHAN (Italian) SONNET differ in structural division and rhyme scheme?",
    options: [
      "Shakespearean sonnets have 10 lines; Petrarchan sonnets have 20 lines",
      "Both have 14 lines (usually iambic pentameter), BUT the Shakespearean sonnet divides into 3 quatrains + a closing rhyming couplet (ABAB CDCD EFEF GG), whereas the Petrarchan sonnet divides into an octave (ABBAABBA) + a sestet (CDECDE or CDCDCD)",
      "Petrarchan sonnets never rhyme",
      "Shakespearean sonnets forbid final couplets"
    ],
    correctAnswer: 1,
    explanation: "Notice the 'volta' (thematic turn): in Petrarchan sonnets it occurs at Line 9 (entering the sestet); in Shakespearean sonnets it frequently strikes at Line 9 or right at the punchy Line 13–14 couplet.",
    speedTactic: "14 lines! Petrarchan = Octave (8, ABBAABBA) + Sestet (6); Shakespearean = 3 Quatrains + Couplet (ABAB CDCD EFEF GG)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 162,
    text: "What is an 'ELEGY' (or 'DIRGE') in poetry?",
    options: [
      "A lighthearted five-line nonsense poem",
      "A solemn, meditative poem of lamentation mourning the death of a friend, hero, or vanished beauty—often moving from grief toward consolation",
      "A war boast sung before battle",
      "A riddle about animals"
    ],
    correctAnswer: 1,
    explanation: "Famous examples include Thomas Gray's 'Elegy Written in a Country Churchyard', Milton's 'Lycidas', and traditional African funeral dirges (a dirge is typically shorter and meant to be sung/chanted at burial).",
    speedTactic: "Poem mourning the dead = ELEGY / DIRGE (short sung funeral lament)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 163,
    text: "How does 'BLANK VERSE' differ from 'FREE VERSE'?",
    options: [
      "Both avoid all meter and rhyme equally",
      "Blank verse has a strict regular METER (unrhymed iambic pentameter—used by Shakespeare and Milton), whereas Free verse deliberately abandons BOTH regular meter and fixed end-rhyme",
      "Free verse must rhyme in couplets",
      "Blank verse has zero lines"
    ],
    correctAnswer: 1,
    explanation: "This distinction is a classic JAMB favourite: Blank = NO RHYME, YES METER (unrhymed iambic pentameter); Free = NO RHYME, NO FIXED METER!",
    speedTactic: "Blank Verse = Unrhymed + REGULAR METER (Iambic Pentameter); Free Verse = NO fixed rhyme + NO fixed meter!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 164,
    text: "Identify the metrical foot and line length of: 'The curfew tolls the knell of parting day' (da-DUM / da-DUM / da-DUM / da-DUM / da-DUM).",
    options: [
      "Trochaic tetrameter",
      "Iambic pentameter (five unstressed-stressed feet = 10 syllables)",
      "Dactylic hexameter",
      "Anapestic trimeter"
    ],
    correctAnswer: 1,
    explanation: "An iamb is an unstressed syllable followed by a stressed one (da-DUM); 'penta-' means five feet per line (10 syllables total).",
    speedTactic: "5 × (unstressed + STRESSED) = IAMBIC PENTAMETER (10 syllables)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 165,
    text: "What is an 'ODE'?",
    options: [
      "A bitter satirical insult",
      "A dignified, lofty lyric poem formally addressing and praising a noble subject, person, season, or abstract ideal (e.g., Keats's 'Ode to a Nightingale' or Shelley's 'Ode to the West Wind')",
      "A brief humorous epigram",
      "A ballad about shipwrecks"
    ],
    correctAnswer: 1,
    explanation: "Derived from Greek choral songs (Pindaric, Horatian, and Irregular odes), odes sustain elevated tone and serious reflection.",
    speedTactic: "Lofty dignified praise/address poem = ODE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 166,
    text: "What distinguishes a 'BALLAD' from a 'LYRIC' poem?",
    options: [
      "Ballads never tell stories",
      "A ballad is a NARRATIVE song-poem recounting a dramatic folk story (love tragedy, betrayal, heroism) in simple quatrains with refrains, whereas a lyric expresses personal inner emotion without an extended narrative plot",
      "Lyrics must always be 500 lines long",
      "Ballads must use blank verse only"
    ],
    correctAnswer: 1,
    explanation: "Oral 'folk ballads' passed anonymously through song; 'literary ballads' (like Coleridge's 'The Rime of the Ancient Mariner') imitate their crisp dramatic storytelling.",
    speedTactic: "Dramatic folk story in catchy quatrains = BALLAD; Brief personal emotion song = LYRIC!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 167,
    text: "What is an 'EPIC' poem (such as Homer's 'Iliad', Virgil's 'Aeneid', or Sundiata oral epics)?",
    options: [
      "A 14-line love poem",
      "A vast, elevated narrative poem celebrating heroic deeds of legendary or national heroes whose struggles shape the destiny of a people or civilization",
      "A five-line witty limerick",
      "A short rustic dialogue"
    ],
    correctAnswer: 1,
    explanation: "Traditional epic conventions include invoking a Muse, beginning in medias res, grand battles/journeys, supernatural intervention, and extended 'epic similes'.",
    speedTactic: "Grand national heroic long narrative poem = EPIC!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 168,
    text: "What is 'ENJAMBMENT (Run-on Line)' in poetry, and what effect does it create?",
    options: [
      "Putting a full stop at the end of every single line",
      "Continuing a grammatical sentence and thought across a line break without terminal punctuation, creating fluid momentum, urgency, or surprise at the next line's start",
      "Repeating the first word of a stanza",
      "Inserting a silent comma mid-line"
    ],
    correctAnswer: 1,
    explanation: "Contrast Enjambment (run-on flow across line ends) vs. End-Stopped lines (punctuation pauses at line ends) vs. Caesura (a deliberate pause inside the middle of a line).",
    speedTactic: "Thought flows straight over line break without punctuation = ENJAMBMENT; Pause mid-line = CAESURA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 169,
    text: "Identify the traditional stanza names for stanzas of 2, 3, 4, 6, and 8 lines respectively:",
    options: [
      "Octave, sestet, quatrain, tercet, couplet",
      "Couplet (2), Tercet (3), Quatrain (4), Sestet (6), Octave (8)",
      "Quatrain (2), Couplet (3), Sestet (4), Octave (6), Tercet (8)",
      "Sonnet, epic, ballad, ode, elegy"
    ],
    correctAnswer: 1,
    explanation: "Also note: five-line stanza = Cinquain / Quintain; seven-line stanza (ABABBCC) = Rhyme Royal; nine-line stanza = Spenserian stanza.",
    speedTactic: "2=Couplet, 3=Tercet, 4=Quatrain, 5=Quintain, 6=Sestet, 8=Octave!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 170,
    text: "What is a 'HEROIC COUPLET' (mastered by Geoffrey Chaucer, John Dryden, and Alexander Pope)?",
    options: [
      "Two unrhymed lines of free verse",
      "Two consecutive rhyming lines written in iambic pentameter that usually form a complete, self-contained witty thought",
      "A 14-line Petrarchan poem",
      "A humorous 5-line limerick"
    ],
    correctAnswer: 1,
    explanation: "Pope's closed heroic couplets pack crisp antithesis and satirical wit ('True wit is nature to advantage dressed / What oft was thought, but ne'er so well expressed').",
    speedTactic: "Pair of rhyming Iambic Pentameter lines (AA BB) = HEROIC COUPLET!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 171,
    text: "What is a 'PASTORAL' poem (or Pastoral Elegy like Milton's 'Lycidas')?",
    options: [
      "A poem set inside smoky industrial coal mines",
      "Poetry idealizing peaceful rural shepherd life, meadows, flocks, and harmony with unspoiled nature—often contrasting rural simplicity against corrupt city courts",
      "A church sermon",
      "A sea-battle chronicle"
    ],
    correctAnswer: 1,
    explanation: "Pastoral convention (dating from Theocritus and Virgil) uses idealized shepherds ('pastors') to explore love, loss, or quiet social critique.",
    speedTactic: "Idealized shepherds, green pastures & rural innocence = PASTORAL!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 172,
    text: "What is a 'LIMERICK'?",
    options: [
      "A solemn 14-line elegy",
      "A short, lighthearted humorous poem of five anapestic lines following the strict rhyme scheme AABBA (with lines 1, 2, 5 longer than 3, 4)",
      "A West African warrior chant",
      "A 17-syllable Japanese nature poem"
    ],
    correctAnswer: 1,
    explanation: "Edward Lear popularized the bouncy, comical five-line AABBA limerick.",
    speedTactic: "5-line funny AABBA poem = LIMERICK!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 173,
    text: "What defines a traditional Japanese 'HAIKU'?",
    options: [
      "Fourteen rhyming lines about love",
      "An unrhymed three-line nature-focused poem following a strict 5–7–5 syllable structure (17 syllables total) capturing a vivid seasonal flash",
      "Two heroic couplets",
      "An epic spanning 24 books"
    ],
    correctAnswer: 1,
    explanation: "Haikus condense immediate sensory stillness into 5–7–5 syllables without rhyme.",
    speedTactic: "3 unrhymed lines, 5–7–5 syllables (17 total) = HAIKU!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 174,
    text: "Determine the RHYME SCHEME of this four-line stanza: 'Beneath the mango shade we sat at noon / While golden weavers stitched the palm-tree height / And softly hummed the market's distant tune / Until the sunset quenched the burning light.'",
    options: [
      "AABB",
      "ABAB (Alternate rhyme)",
      "ABBA (Enclosed rhyme)",
      "AAAA"
    ],
    correctAnswer: 1,
    explanation: "noon (A) / height (B) / tune (A) / light (B) -> ABAB alternating rhyme.",
    speedTactic: "Label each new end-sound A, B, C... noon/tune=A, height/light=B -> ABAB!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 175,
    text: "What is an 'EYE RHYME' (Sight Rhyme) in English poetry—e.g., pairing 'love' with 'move', or 'cough' with 'bough'?",
    options: [
      "Words spelled differently that sound identical",
      "Words whose ending spellings look identical to the eye yet are pronounced differently by the ear",
      "Rhyming inside the middle of one line",
      "Words containing three syllables"
    ],
    correctAnswer: 1,
    explanation: "Sometimes arising from historical pronunciation shifts (e.g., Shakespeare's 'prove/love'), eye rhymes deceive the eye while mismatching the ear.",
    speedTactic: "Looks identical in spelling ('love'/'move'), sounds different = EYE RHYME!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 176,
    text: "What is 'INTERNAL RHYME' (as in Edgar Allan Poe's 'Once upon a midnight dreary, while I pondered, weak and weary')?",
    options: [
      "Rhyme occurring only between stanza titles",
      "Rhyming words placed inside the same single poetic line ('dreary' and 'weary')—often adding musical chime and speed",
      "Slant rhyme at the end of two stanzas",
      "Absence of all sound devices"
    ],
    correctAnswer: 1,
    explanation: "Internal rhyme chimes mid-line rather than waiting for the line-end.",
    speedTactic: "Two rhyming words within the SAME line ('dreary'/'weary') = INTERNAL RHYME!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 177,
    text: "What is a 'REFRAIN' in lyric poems and traditional ballads?",
    options: [
      "Avoiding figurative language altogether",
      "A word, line, or short group of lines repeated regularly at intervals—usually at the close of every stanza—to anchor emotional mood and rhythm",
      "A break in metric feet",
      "A poem with zero stanzas"
    ],
    correctAnswer: 1,
    explanation: "Refrains descend from communal choral singing ('And still they sang...', 'Nevermore!').",
    speedTactic: "Repeated line/chorus at end of stanzas = REFRAIN!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 178,
    text: "What distinguishes a 'PANEGYRIC (Eulogy / Praise Poem)' in African and classical poetry?",
    options: [
      "Mourning a fallen soldier quietly",
      "Exuberant, formal ceremonial praise celebrating a king, lineage, deity, hunter, or heroic community's achievements—such as Yoruba Oriki or Zulu Izibongo",
      "Mocking a corrupt merchant",
      "Narrating a tragic murder mystery"
    ],
    correctAnswer: 1,
    explanation: "Oral panegyrics (Oriki, Kirari, Izibongo) weave ancestral epithets, animal metaphors, and historical deeds to exalt status and inspire honour.",
    speedTactic: "Formal praise chant (Yoruba Oriki / Zulu Izibongo) = PANEGYRIC / PRAISE POEM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 179,
    text: "What is a 'DRAMATIC MONOLOGUE' in poetry (perfected by Robert Browning in 'My Last Duchess' and T. S. Eliot in 'Prufrock')?",
    options: [
      "A poem spoken by an impartial omniscient narrator",
      "A poem spoken entirely by a single fictional speaker (distinct from the poet) to a silent listener at a tense dramatic moment—inadvertently revealing the speaker's own character flaws",
      "Two lovers singing a duet",
      "A five-act prose play"
    ],
    correctAnswer: 1,
    explanation: "In 'My Last Duchess', the arrogant Duke boasts to a silent envoy and accidentally reveals he had his smiling young wife murdered!",
    speedTactic: "1 fictional speaker + 1 silent listener + accidental self-revelation = DRAMATIC MONOLOGUE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 180,
    text: "Identify the rhythmic foot in: 'TY-ger! TY-ger! BURN-ing BRIGHT' (STRESSED + unstressed: DUM-da / DUM-da).",
    options: [
      "Iambic",
      "Trochaic",
      "Anapestic",
      "Dactylic"
    ],
    correctAnswer: 1,
    explanation: "Memorize the 4 main English feet: Iamb (da-DUM), Trochee (DUM-da), Anapest (da-da-DUM), Dactyl (DUM-da-da), plus Spondee (DUM-DUM).",
    speedTactic: "da-DUM = Iamb; DUM-da = Trochee; da-da-DUM = Anapest; DUM-da-da = Dactyl!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 181,
    text: "What is 'CAESURA' in poetic meter?",
    options: [
      "Adding an extra stanza at the end",
      "A distinct rhythmic pause or grammatical break occurring inside the middle of a verse line—marked by a comma, dash, semicolon, or full stop ('To err is human; || to forgive, divine')",
      "Rhyming the first and last words of a line",
      "Writing in free verse"
    ],
    correctAnswer: 1,
    explanation: "Marked with double bars (||) in scansion, a caesura breaks monotony and sharpens antithetical balance or dramatic hesitation.",
    speedTactic: "Mid-line rhythmic pause marked by punctuation = CAESURA!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 182,
    text: "What is 'SLANT RHYME (Half / Imperfect / Near Rhyme)'?",
    options: [
      "Printing lines diagonally down the page",
      "Words sharing similar consonant or vowel echoes without exact full rhyme—such as 'home / same', 'bridge / grudge', or 'soul / all'",
      "Exact matching sounds like 'day / play'",
      "Rhyming two identical words ('moon / moon')"
    ],
    correctAnswer: 1,
    explanation: "Used subtly by Emily Dickinson and Wilfred Owen, slant rhyme creates subtle dissonance matching grief, war trauma, or modern uncertainty.",
    speedTactic: "Close-but-imperfect sound match ('soul/all', 'bridge/grudge') = SLANT / HALF RHYME!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 183,
    text: "What is 'EUPHONY' versus 'CACOPHONY' in poetic sound texture?",
    options: [
      "Euphony uses only trumpets; Cacophony uses flutes",
      "Euphony uses smooth, flowing liquids/nasals/long vowels (l, m, n, r, s) to create musical sweetness, whereas Cacophony uses harsh explosive/guttural consonants (k, g, p, b, t, d, ch) to convey clashing violence or ugliness",
      "Cacophony means silent reading",
      "Euphony applies only to elegies"
    ],
    correctAnswer: 1,
    explanation: "Keats's 'Season of mists and mellow fruitfulness' exudes euphony; Wilfred Owen's 'guttering, choking, drowning' grates with deliberate cacophony.",
    speedTactic: "Smooth melodic sound (l, m, n, r) = EUPHONY; Harsh jarring clatter (k, g, t, d, ch) = CACOPHONY!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 184,
    text: "What is 'SIBILANCE' in sound-pattern analysis (e.g., 'Softly the silver serpent slid across silent sand')?",
    options: [
      "Repeating hard 'k' and 'g' sounds",
      "A specific type of alliteration/consonance repeating hissing or hushing 's', 'sh', 'z', or soft 'c' sounds to mimic whispers, wind, secrecy, or serpents",
      "Repeating long 'o' vowels",
      "Rhyming at line ends"
    ],
    correctAnswer: 1,
    explanation: "Sibilance whispers or hisses through 's/sh' sounds—effective for sleepy calm or sinister threat.",
    speedTactic: "Repeated 's' / 'sh' hissing whisper sound = SIBILANCE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 185,
    text: "What is an 'OCCASIONAL POEM'?",
    options: [
      "A poem published only once every century",
      "A poem composed specifically to commemorate a particular public or personal event—such as an independence day, royal wedding, graduation, or statesman's funeral",
      "A poem containing hidden riddles",
      "A poem written strictly in Latin"
    ],
    correctAnswer: 1,
    explanation: "Tennyson's 'Ode on the Death of the Duke of Wellington' and Maya Angelou's presidential inauguration poems are famous occasional pieces.",
    speedTactic: "Poem written for a specific public/private event = OCCASIONAL POEM!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 186,
    text: "What is the 'VOLTA' (turn) in a sonnet?",
    options: [
      "A river in Ghana",
      "The decisive shift in thought, tone, question-to-answer, or perspective inside a sonnet—traditionally at Line 9 in Petrarchan sonnets or Line 13 in Shakespearean couplets",
      "The poet's pen name",
      "The meter's first syllable"
    ],
    correctAnswer: 1,
    explanation: "Look for pivot words like 'Yet', 'But', 'However', or 'Then' signaling the sonnet's intellectual twist.",
    speedTactic: "Sonnet's pivot/turn in argument ('But / Yet') = VOLTA!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 187,
    text: "What is 'POETIC LICENSE'?",
    options: [
      "A government tax certificate needed before selling poetry books",
      "A writer's accepted artistic freedom to bend standard grammar, spelling, word order (inversion), or strict historical fact for rhythm, rhyme, or emotional intensity",
      "Copying another poet's poem word-for-word",
      "Writing exclusively in prose"
    ],
    correctAnswer: 1,
    explanation: "Examples include syntactic inversion ('Deep into that darkness peering') or coining compounds to serve meter and imagery.",
    speedTactic: "Artistic freedom to bend grammar/syntax/fact for poetic effect = POETIC LICENSE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 188,
    text: "What is 'STANZA' in poetry structurally equivalent to in prose?",
    options: [
      "A comma",
      "A paragraph—grouping unified lines of verse together, separated from the next group by blank space",
      "An appendix",
      "A footnote"
    ],
    correctAnswer: 1,
    explanation: "Just as paragraphs organize prose thoughts, stanzas organize verse into rhythmic, thematic units (while continuous unspaced verse is 'stichic', as in Milton's Paradise Lost).",
    speedTactic: "Poetry's 'paragraph' = STANZA!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 189,
    text: "What is a 'PERSONA' in lyric poetry?",
    options: [
      "Always the poet's own legal autobiography",
      "The fictional speaker or voice mask adopted by the poet to narrate or feel through the poem (never automatically assumed identical to the poet's real self)",
      "The silent listener",
      "The publisher's editor"
    ],
    correctAnswer: 1,
    explanation: "Just as a male poet may write in the voice of a grieving mother or an ancient king, calling the poem's speaker 'the persona' avoids biographical confusion.",
    speedTactic: "Speaking voice/mask inside the poem = PERSONA (not always the poet personally)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 190,
    text: "What is a 'MOCK-EPIC (Mock-Heroic)' poem like Alexander Pope's 'The Rape of the Lock'?",
    options: [
      "A solemn tragedy about world wars",
      "A comic satire treating a trivial everyday mishap (snipping a curl of hair) with the grand pompous style, gods, invocations, and battles of a classical epic",
      "An unrhymed haiku",
      "A lament for dead kings"
    ],
    correctAnswer: 1,
    explanation: "Contrast creates razor-sharp comedy: magnifying petty vanity in grandiose Homeric dress exposes how absurd upper-class pride really is.",
    speedTactic: "Trivial topic + Grand epic style to satirize vanity = MOCK-EPIC!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 191,
    text: "Identify the rhyme pattern ABBA in a four-line stanza (as used in Tennyson's 'In Memoriam' and Petrarchan quatrains).",
    options: [
      "Alternate rhyme",
      "Enclosed (Envelope) rhyme",
      "Couplet rhyme",
      "Monorhyme"
    ],
    correctAnswer: 1,
    explanation: "The outer A lines wrap around the inner B couplet like an envelope (ABBA).",
    speedTactic: "AABB = Couplets; ABAB = Alternate; ABBA = ENCLOSED / ENVELOPE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 192,
    text: "What is 'CONCRETE (Shape / Pattern) POETRY'?",
    options: [
      "Poems written about cement factories",
      "Poetry whose printed typography visually arranges words on the page into the shape of its subject (wings, hourglass, altar, raindrop)",
      "Oral poetry chanted around fires",
      "Strict blank verse"
    ],
    correctAnswer: 1,
    explanation: "From George Herbert's 'Easter Wings' to modern visual poets, the page layout itself becomes an expressive icon.",
    speedTactic: "Words arranged visually into a picture/shape on the page = CONCRETE POETRY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 193,
    text: "What is 'SCANSION' in prosody?",
    options: [
      "Scanning a book onto PDF",
      "Analyzing poetic lines systematically by marking stressed (/) and unstressed (˘) syllables and dividing feet to identify meter",
      "Translating Yoruba praise songs",
      "Writing prose summaries"
    ],
    correctAnswer: 1,
    explanation: "Scanning reveals metrical regularity and expressive variations (like a trochaic substitution at the start of an iambic line).",
    speedTactic: "Marking stresses & counting metrical feet in verse = SCANSION!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 194,
    text: "What is an 'AUBADE' vs a 'SERENADE'?",
    options: [
      "Both are funeral dirges",
      "An Aubade is a dawn poem/song of lovers parting at daybreak, whereas a Serenade is an evening love song performed beneath a beloved's window",
      "Aubades are always religious",
      "Serenades are epic war poems"
    ],
    correctAnswer: 1,
    explanation: "Romeo and Juliet's dawn farewell ('It was the lark, the herald of the morn') is a celebrated dramatic aubade!",
    speedTactic: "Dawn lovers' parting song = AUBADE; Evening love song = SERENADE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 195,
    text: "What is an 'IDYLL'?",
    options: [
      "A bitter political attack",
      "A short poem (or prose vignette) evoking a serene, picturesque scene of simple rustic life, innocence, or tranquil beauty",
      "A noisy battle epic",
      "A five-line limerick"
    ],
    correctAnswer: 1,
    explanation: "Rooted in Greek 'eidyllion' ('little picture'), idylls capture peaceful pastoral vignettes.",
    speedTactic: "Serene picturesque rustic vignette = IDYLL!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 196,
    text: "What is 'RHYTHM' in poetry?",
    options: [
      "Only end-rhyme matching",
      "The natural musical flow and pulse created by recurring beats, stresses, pauses, line lengths, and phrasing (present in both metered and free verse)",
      "The exact number of commas",
      "Dictionary definitions of nouns"
    ],
    correctAnswer: 1,
    explanation: "Even free verse without rigid meter relies heavily on cadence, repetition, and line breaks to forge compelling rhythm.",
    speedTactic: "Flowing beat/cadence of stressed sounds & pauses = RHYTHM (Meter is regular measured rhythm)!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 197,
    text: "Which term denotes a 19-line French poetic form built on just TWO repeating rhymes and two alternating refrains (5 tercets + 1 quatrain—famously Dylan Thomas's 'Do not go gentle into that good night')?",
    options: [
      "Villanelle",
      "Ballad",
      "Haiku",
      "Spoken word"
    ],
    correctAnswer: 0,
    explanation: "Villanelles weave obsessive cyclical emotion through two repeating lines ('Do not go gentle...' / 'Rage, rage against the dying of the light').",
    speedTactic: "19 lines, 5 tercets + quatrain, 2 alternating refrains (Dylan Thomas) = VILLANELLE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 198,
    text: "What is 'FEMININE RHYME' vs 'MASCULINE RHYME'?",
    options: [
      "Poetry written solely by women vs men",
      "Masculine rhyme matches a single final STRESSED syllable ('cat / hat', 'inspire / desire'), whereas Feminine rhyme matches a stressed syllable followed by one or more unstressed syllables ('motion / ocean', 'dying / flying')",
      "Eye rhyme vs slant rhyme",
      "Free verse vs blank verse"
    ],
    correctAnswer: 1,
    explanation: "In Byron's comic verse, playful double/triple feminine rhymes produce witty bounce, while masculine rhymes end crisply.",
    speedTactic: "Single final stressed rhyme ('day/play') = Masculine; Multi-syllable trailing unstressed ('flying/crying') = Feminine!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 199,
    text: "What is an 'EPITHALAMION'?",
    options: [
      "A graveyard lament",
      "A celebratory lyric poem or song honouring a bride and groom on their wedding day (such as Edmund Spenser's 'Epithalamion' or J. P. Clark's 'Olokun' / Okigbo motifs)",
      "A bitter political satire",
      "A ship's logbook"
    ],
    correctAnswer: 1,
    explanation: "Wedding celebration songs span classical antiquity and traditional African marriage chants.",
    speedTactic: "Wedding celebration poem/song = EPITHALAMION!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 200,
    text: "How does 'SPENSERIAN SONNET' (ABAB BCBC CDCD EE) differ from the 'SHAKESPEAREAN SONNET' (ABAB CDCD EFEF GG)?",
    options: [
      "Spenserian sonnets have 18 lines",
      "Edmund Spenser's sonnet interlocks its three quatrains using chain rhymes (B links 1–2, C links 2–3) before ending in a couplet EE, whereas Shakespeare's quatrains introduce fresh rhymes each stanza",
      "Spenserian sonnets have no couplet",
      "Shakespearean sonnets use only two rhymes total"
    ],
    correctAnswer: 1,
    explanation: "Interlocking ABAB BCBC CDCD EE creates musical continuity across Spenser's 'Amoretti'.",
    speedTactic: "Interlinked chain quatrains ABAB BCBC CDCD EE = SPENSERIAN SONNET!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  }
];
