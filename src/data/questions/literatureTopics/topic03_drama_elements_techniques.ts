import { Question, LIKELY_REPEATED_TAG } from '../../questionTypes';

const TOPIC = 'Drama: Elements, Forms & Dramatic Techniques';
const TAG = LIKELY_REPEATED_TAG;

export const literatureTopic03: Question[] = [
  {
    id: 81,
    text: "What distinguishes DRAMA fundamentally from Prose and Poetry?",
    options: [
      "Drama never contains conflict",
      "Drama is specifically written to be PERFORMED on stage before a live audience through dialogue, movement, gesture, costume, and stage action rather than solely silent private reading",
      "Drama forbids female characters",
      "Drama must never use prose sentences"
    ],
    correctAnswer: 1,
    explanation: "Because plays live through live enactment, playwrights rely heavily on spoken dialogue, visual cues, and stage directions instead of omniscient narration.",
    speedTactic: "Drama's essence = Written for LIVE STAGE PERFORMANCE via Dialogue + Action!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 82,
    text: "What is the purpose of 'STAGE DIRECTIONS' (usually italicized or bracketed inside a play script)?",
    options: [
      "Words the actors shout aloud to the audience",
      "Playwright's instructions guiding actors' entrances/exits, facial expressions, tone of voice, physical blocking, lighting, sound effects, and set layout",
      "Legal copyrights printed on the back cover",
      "Rhyme schemes of choruses"
    ],
    correctAnswer: 1,
    explanation: "Stage directions are NOT spoken aloud; they help directors, designers, and readers visualize how the scene physically unfolds.",
    speedTactic: "Italicized unspoken cues for movement, lighting & tone = STAGE DIRECTIONS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 83,
    text: "How does a 'SOLILOQUY' differ from a 'MONOLOGUE' and an 'ASIDE' in drama?",
    options: [
      "A soliloquy is always sung by twenty chorus members",
      "A Soliloquy is spoken by a character ALONE on stage revealing private inner thoughts to the audience; a Monologue is a long speech addressed to OTHER characters present on stage; an Aside is a brief whispered remark to the audience unheard by other characters nearby",
      "An aside lasts an entire five-act play",
      "There is no difference between soliloquy and monologue"
    ],
    correctAnswer: 1,
    explanation: "Think of Hamlet alone asking 'To be, or not to be' (Soliloquy) vs. Mark Antony addressing the Roman crowd (Monologue) vs. Iago muttering a quick scheme behind Othello's back (Aside).",
    speedTactic: "Alone speaking thoughts = SOLILOQUY; Long speech to others on stage = MONOLOGUE; Quick secret whisper to audience = ASIDE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 84,
    text: "What is 'DRAMATIC IRONY' on stage?",
    options: [
      "An actor forgetting his lines",
      "A situation where the audience possesses vital truth (such as a traitor's plot or concealed identity) that one or more characters on stage remain dangerously blind to",
      "A funny slapstick chase",
      "Turning off all stage spotlights"
    ],
    correctAnswer: 1,
    explanation: "When Duncan praises Macbeth's castle as 'pleasant' right after the audience saw Lady Macbeth plot his murder there, Shakespeare generates chilling dramatic irony.",
    speedTactic: "Audience knows crucial secret while stage character is clueless = DRAMATIC IRONY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 85,
    text: "How is a play traditionally subdivided structurally?",
    options: [
      "Into stanzas and cantos",
      "Into ACTS (major structural movements) and SCENES (smaller units marked by a change of place, time, or character grouping)",
      "Into chapters and footnotes",
      "Into octaves and sestets"
    ],
    correctAnswer: 1,
    explanation: "Classical/Elizabethan drama often follows five acts (Exposition -> Rising Action -> Climax -> Falling Action -> Denouement/Catastrophe), while modern plays frequently use two or three acts.",
    speedTactic: "Play divisions = ACTS -> broken into SCENES!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 86,
    text: "What are the 'THREE CLASSICAL UNITIES' prescribed by neoclassical critics interpreting Aristotle's 'Poetics'?",
    options: [
      "Unity of Comedy, Tragedy, and Farce",
      "Unity of Action (one single main plot), Unity of Time (events unfolding within 24 hours / one day), and Unity of Place (confined to a single setting)",
      "Unity of Costume, Makeup, and Ticket Price",
      "Unity of Prose, Verse, and Song"
    ],
    correctAnswer: 1,
    explanation: "Sophocles' 'Oedipus Rex' strictly observes Action, Time, and Place; Shakespeare boldly broke the unities of time and place (e.g., jumping between Venice and Cyprus, or 16 years in The Winter's Tale).",
    speedTactic: "3 Classical Unities = Action (1 plot) + Time (<=24 hrs) + Place (1 location)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 87,
    text: "What is 'COMIC RELIEF' inside an intense tragedy (such as the drunken Porter scene in Macbeth or the Gravediggers in Hamlet)?",
    options: [
      "Cancelling the sad ending altogether",
      "A brief humorous scene or witty servant banter inserted right after a harrowing tragic moment to release audience tension and heighten the tragic contrast",
      "Handing out free refreshments at intermission",
      "Adding extra ghosts on stage"
    ],
    correctAnswer: 1,
    explanation: "Rather than breaking the tragic spell, Shakespeare's comic relief deepens horror by contrasting everyday earthy humour with royal bloodletting.",
    speedTactic: "Brief humour inside tragedy easing tension & sharpening contrast = COMIC RELIEF!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 88,
    text: "How does a 'FARCE' differ from 'HIGH COMEDY (Comedy of Manners)'?",
    options: [
      "Farce relies on subtle intellectual wit in aristocratic drawing rooms",
      "Farce relies on outrageous physical slapstick, improbable mistaken identities, slamming doors, and exaggerated absurdity solely to provoke belly laughs, whereas Comedy of Manners mocks fashionable social hypocrisy through sparkling verbal wit",
      "High comedy ends in multiple murders",
      "Farce has zero dialogue"
    ],
    correctAnswer: 1,
    explanation: "Shakespeare's 'The Comedy of Errors' features farcical twin confusion; Sheridan's 'The Rivals' or Wilde's 'The Importance of Being Earnest' exemplifies Comedy of Manners.",
    speedTactic: "Slapstick & absurd mix-ups = FARCE; Witty mockery of elite etiquette = COMEDY OF MANNERS!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 89,
    text: "What defines a 'TRAGICOMEDY'?",
    options: [
      "A play with zero dialogue",
      "A hybrid play blending serious, near-tragic crises and moral peril with comic vitality, ultimately averting catastrophe for a bittersweet or reconciled resolution",
      "A purely slapstick pantomime",
      "A tragic poem recited by one speaker"
    ],
    correctAnswer: 1,
    explanation: "Examples include Shakespeare's 'The Merchant of Venice' or 'The Tempest' and Samuel Beckett's 'Waiting for Godot' (labeled a tragicomedy in two acts).",
    speedTactic: "Serious tragic threat + Comic elements + No final hero death = TRAGICOMEDY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 90,
    text: "How does 'MELODRAMA' differ from true 'TRAGEDY'?",
    options: [
      "Melodrama explores complex moral ambiguity inside a noble hero",
      "Melodrama relies on sensational thrills, heightened background music, stock one-dimensional angels vs villains, and a contrived happy rescue—whereas true tragedy probes complex flawed humanity facing inevitable suffering",
      "Tragedy always ends in weddings",
      "Melodrama forbids music or villains"
    ],
    correctAnswer: 1,
    explanation: "In melodrama, pure heroes and moustache-twirling villains collide amidst sensational plots ending in poetic justice; tragedy probes deeper inner human frailty.",
    speedTactic: "Sensational good-vs-evil thrills + Happy ending = MELODRAMA; Complex flaw + Inevitable downfall = TRAGEDY!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 91,
    text: "What does 'DRAMATIS PERSONAE' at the front of a play script list?",
    options: [
      "All upcoming theatre ticket prices",
      "The complete cast of characters appearing in the play, often with brief notes on their social rank or family relationships",
      "The playwright's biography",
      "A dictionary of Latin grammar"
    ],
    correctAnswer: 1,
    explanation: "Latin for 'the persons of the drama', the dramatis personae helps readers track roles, kinship, and status before Act I begins.",
    speedTactic: "List of all characters at start of a play = DRAMATIS PERSONAE!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 92,
    text: "What is 'MIME / PANTOMIME' in theatrical performance?",
    options: [
      "Singing opera arias at top volume",
      "Expressing character, emotion, and dramatic narrative silently through pure bodily gesture, posture, and facial expression without spoken dialogue",
      "Reading stage directions aloud to a blindfolded crowd",
      "Reciting heroic poetry"
    ],
    correctAnswer: 1,
    explanation: "Mime highlights physical theatre—frequently integrated into traditional African festival drama and Soyinka's stagecraft.",
    speedTactic: "Silent acting using only body gesture & facial expression = MIME!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 93,
    text: "In Aristotelian tragedy, what does 'HUBRIS' denote?",
    options: [
      "Humble obedience to the gods",
      "Excessive, overweening pride and arrogance that blinds a tragic hero into defying divine warnings or moral limits, hastening their downfall",
      "A comic mask worn in Athens",
      "Stage lighting cues"
    ],
    correctAnswer: 1,
    explanation: "Creon's stubborn pride in 'Antigone' or Oedipus's intellectual arrogance exemplifies classic tragic hubris.",
    speedTactic: "Blind overweening pride inviting ruin = HUBRIS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 94,
    text: "What was the function of the 'CHORUS' in Ancient Greek tragedy (and in modern African drama like Ola Rotimi's 'The Gods Are Not to Blame')?",
    options: [
      "Selling snacks in the aisles",
      "A collective group of performers chanting, dancing, commenting morally on events, supplying backstory, and voicing the conscience or anxieties of the community",
      "Playing exclusively silent stagehands",
      "Replacing all main protagonists"
    ],
    correctAnswer: 1,
    explanation: "In Greek drama (Sophocles) and African adaptations (Rotimi, Clark-Bekederemo), the chorus bridges actors and audience through communal commentary.",
    speedTactic: "Communal group commenting, singing & framing moral issues = THE CHORUS!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 95,
    text: "What is 'DENOUEMENT (Resolution)' vs 'CATASTROPHE' at the end of a play?",
    options: [
      "Denouement opens Act I",
      "Denouement ('untying the knot') is the general final unraveling and resolution of plot complications after the climax (often applied to comedies/mysteries), whereas Catastrophe specifically names the fatal tragic downfall ending a tragedy",
      "Catastrophe means a joyful wedding",
      "Both occur before the exposition"
    ],
    correctAnswer: 1,
    explanation: "Freytag's Pyramid runs: Exposition -> Inciting Incident -> Rising Action -> Climax -> Falling Action -> Denouement (or Catastrophe in tragedy).",
    speedTactic: "Final untying of plot = DENOUEMENT; Tragic deadly ending = CATASTROPHE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 96,
    text: "What is 'FLASHBACK' in stagecraft (such as Willy Loman's memories in 'Death of a Salesman' or Elesin's past)?",
    options: [
      "Shining bright white spotlights into spectators' eyes",
      "Interrupting chronological present action on stage via lighting/sound shifts to enact an earlier past event explaining current conflict or guilt",
      "Ending the play prematurely",
      "Lowering the front curtain for intermission"
    ],
    correctAnswer: 1,
    explanation: "On stage, sudden dim amber lighting, flute music, or costume shifts often signal a character reliving traumatic or nostalgic memories.",
    speedTactic: "Stage jump back into earlier past events = FLASHBACK!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 97,
    text: "What is 'PROPS (Stage Properties)' vs 'COSTUME' in theatre production?",
    options: [
      "Props are the actors' spoken lines",
      "Props are portable physical objects handled or placed on stage during action (swords, letters, calabash, crown), whereas Costumes are the clothing and accessories worn by actors to signal rank, era, and personality",
      "Costumes are nailed into the stage floor",
      "Props refer exclusively to the theatre building roof"
    ],
    correctAnswer: 1,
    explanation: "Desdemona's handkerchief in 'Othello' or Baroka's fly-whisk in 'The Lion and the Jewel' are pivotal dramatic props.",
    speedTactic: "Movable stage objects (sword, letter, calabash) = PROPS; Clothing/attire = COSTUME!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 98,
    text: "What does 'CLIMAX' represent in Freytag's dramatic structure?",
    options: [
      "The quiet opening introduction of characters",
      "The point of peak emotional tension and decisive turning point where the protagonist's fortune tilts irreversibly toward victory or ruin",
      "The backstage curtain call",
      "The minor comic subplot"
    ],
    correctAnswer: 1,
    explanation: "Everything in Rising Action builds toward the Climax; afterward, Falling Action tracks consequences down to resolution.",
    speedTactic: "Peak tension & decisive turning point = CLIMAX!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 99,
    text: "What is a 'PROTAGONIST' vs an 'ANTAGONIST' in drama?",
    options: [
      "Protagonist is always a minor servant",
      "The Protagonist is the central leading character around whose conflict the drama revolves, while the Antagonist is the primary opposing force (a rival person, society, fate, or inner flaw) obstructing the protagonist",
      "Antagonist must always be evil and ugly",
      "Every play has ten protagonists and zero conflict"
    ],
    correctAnswer: 1,
    explanation: "Note that an antagonist does not have to be a wicked villain—in a tragedy of a villain-hero like Macbeth, righteous Macduff acts as the moral antagonist!",
    speedTactic: "Central hero/focus = PROTAGONIST; Main opposing force = ANTAGONIST!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 100,
    text: "What is 'CASTING' and 'AUDITION' in preparing a play for the stage?",
    options: [
      "Writing the script after opening night",
      "Auditioning is testing prospective actors' voice, presence, and suitability, while Casting is the director's selection and assignment of actors to specific roles",
      "Designing the theatre roof",
      "Printing playbills"
    ],
    correctAnswer: 1,
    explanation: "Matching actors convincingly to characters ('typecasting' or versatile casting) plus weeks of 'rehearsals' bring the printed script to life.",
    speedTactic: "Tryouts = Audition; Assigning roles = Casting; Practicing scenes = Rehearsal!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 101,
    text: "In theatre architecture, what is the 'PROSCENIUM ARCH' stage?",
    options: [
      "Actors performing in a circle surrounded 360° by spectators",
      "A traditional picture-frame stage separated from the seated audience by a framed front arch and curtain—maintaining an invisible 'fourth wall'",
      "Outdoor street carnival carts",
      "Radio voice-only drama"
    ],
    correctAnswer: 1,
    explanation: "Contrast Proscenium ('picture frame' with fourth wall) vs Theatre-in-the-Round / Arena (audience on all sides) vs Thrust stage (jutting into audience on three sides).",
    speedTactic: "Picture-frame front arch + Curtain = PROSCENIUM; 360° circle = ARENA / IN-THE-ROUND!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 102,
    text: "What does 'BREAKING THE FOURTH WALL' mean in modern theatre (such as Bertolt Brecht's Epic Theatre)?",
    options: [
      "Demolishing the backstage brick wall with hammers",
      "Actors directly acknowledging, questioning, or conversing with the audience, shattering realistic stage illusion to provoke critical thought",
      "Closing the curtain permanently",
      "Silencing the sound system"
    ],
    correctAnswer: 1,
    explanation: "Brecht's 'alienation / estrangement effect' (Verfremdungseffekt) used placards, songs, and breaking the fourth wall so audiences analyze social injustice rather than passively weeping.",
    speedTactic: "Speaking directly to spectators & shattering illusion = BREAKING THE FOURTH WALL (Brechtian Epic Theatre)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 103,
    text: "Which drama sub-genre uses witty mockery, disguise, and romantic courtship obstacles (often ending in marriage) to celebrate social reconciliation?",
    options: [
      "Revenge Tragedy",
      "Romantic Comedy",
      "Closet Drama",
      "Morality Play"
    ],
    correctAnswer: 1,
    explanation: "Shakespeare's 'Twelfth Night' and 'As You Like It' blend playful disguises, love misunderstandings, and joyful marriages uniting divided families.",
    speedTactic: "Witty courtship, disguise & celebratory marriage ending = ROMANTIC COMEDY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 104,
    text: "What is 'CLOSET DRAMA'?",
    options: [
      "A play performed strictly inside tiny bedrooms",
      "A play written in dialogue form intended primarily to be READ privately or in small literary circles rather than staged before large theatres (e.g., Milton's 'Samson Agonistes' or Shelley's 'Prometheus Unbound')",
      "A comedy about fashion wardrobes",
      "An unscripted street skit"
    ],
    correctAnswer: 1,
    explanation: "Romantic poets often wrote verse dramas too philosophical or sweeping for 19th-century stage mechanics—making them 'closet dramas'.",
    speedTactic: "Dialogue play meant to be READ rather than staged = CLOSET DRAMA!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 105,
    text: "What is 'STICHOMYTHIA' in classical and Shakespearean dramatic dialogue?",
    options: [
      "A five-page speech by one king",
      "Rapid-fire single-line verbal sparring exchanged alternately back-and-forth between two arguing characters—often echoing or twisting each other's words",
      "Silent dancing by peasants",
      "Offstage trumpet fanfare"
    ],
    correctAnswer: 1,
    explanation: "Seen in Sophocles' 'Oedipus Rex' or Shakespeare's 'Richard III', rapid single-line exchanges spike tension like sword thrusts.",
    speedTactic: "Rapid ping-pong single-line duel between two speakers = STICHOMYTHIA!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 106,
    text: "What is the dramatic function of a 'FOIL' character (e.g., cool, calculating Fortinbras or impulsive Laertes vs. hesitant Prince Hamlet)?",
    options: [
      "Wrapping props in shiny silver paper",
      "A contrasting character whose contrasting traits, values, or choices highlight and sharpen the protagonist's defining qualities",
      "Delivering the closing epilogue only",
      "Directing stage lighting"
    ],
    correctAnswer: 1,
    explanation: "Like contrasting silver foil placed beneath a gem, a foil character makes the hero's strengths or flaws shine clearer.",
    speedTactic: "Contrasting character who throws hero's traits into sharp relief = FOIL!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 107,
    text: "What was a medieval 'MORALITY PLAY' (most famously 'Everyman')?",
    options: [
      "A historical chronicle of Roman emperors",
      "An allegorical drama where personified vices and virtues (Good Deeds, Knowledge, Fellowship, Greed) battle for a representative human soul's salvation",
      "A bawdy bedroom farce",
      "A pastoral shepherd dialogue"
    ],
    correctAnswer: 1,
    explanation: "Unlike Mystery Plays (biblical stories) and Miracle Plays (saints' lives), Morality Plays dramatized inner ethical temptation using allegorical figures.",
    speedTactic: "Medieval plays: Mystery = Bible stories; Miracle = Saints' lives; MORALITY = Virtues vs Vices (Everyman)!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 108,
    text: "What is 'EXPOSITION' in Act I of a well-crafted play?",
    options: [
      "Executing the villain in Act V",
      "Supplying essential opening background—introducing characters, relationships, setting, and the brewing conflict—so the audience understands the dramatic stakes",
      "Closing the theatre curtains",
      "Inserting comic songs at the end"
    ],
    correctAnswer: 1,
    explanation: "Playwrights convey exposition naturally through tense opening dialogue (like sentinels whispering about a ghost in Hamlet) rather than dull lectures.",
    speedTactic: "Opening setup of setting, characters & conflict = EXPOSITION!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 109,
    text: "What does 'CONFLICT' serve as in every gripping drama?",
    options: [
      "An optional decoration omitted in serious plays",
      "The lifeblood and driving engine of dramatic plot—whether external (person vs person, individual vs society/tradition, human vs nature/gods) or internal (conscience vs ambition inside one mind)",
      "A backstage quarrel among stagehands",
      "A printed typo"
    ],
    correctAnswer: 1,
    explanation: "Without meaningful conflict—desire meeting obstacles—drama stalls into static conversation.",
    speedTactic: "Engine driving drama forward (External or Internal clash) = CONFLICT!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 110,
    text: "How does 'RADIO DRAMA' compensate for the complete absence of visible scenery, costumes, and facial gestures?",
    options: [
      "By sending photographs in the mail",
      "Through vivid acoustic cues—distinctive voice acting, sound effects (footsteps, thunder, doors creaking), music bridges, and descriptive dialogue locating characters",
      "By playing pure silence for thirty minutes",
      "By relying strictly on mime"
    ],
    correctAnswer: 1,
    explanation: "In radio plays (like Soyinka's early BBC radio scripts), listeners 'see with their ears' via soundscape and expressive vocal inflection.",
    speedTactic: "Radio Drama tools = Expressive voice + Sound effects (SFX) + Music + Descriptive dialogue!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 111,
    text: "What is 'STAGE BLOCKING'?",
    options: [
      "Locking theatre doors against latecomers",
      "The director's planned choreography of where and when actors stand, cross, sit, or turn on stage so sightlines, balance, and emotional focus remain clear",
      "Stacking wooden boxes behind the theatre",
      "Censoring political lines"
    ],
    correctAnswer: 1,
    explanation: "Effective blocking prevents actors from masking one another and visually reinforces power shifts (who stands elevated vs kneeling).",
    speedTactic: "Planned actor movement & positioning on stage = BLOCKING!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 112,
    text: "What is a 'PROMPT BOOK' and who is the 'PROMPTER' in live theatre?",
    options: [
      "A book of audience tickets",
      "The Prompt Book is the master stage-manager's script recording all cues (lighting, sound, blocking), while the Prompter sits offstage ready to whisper missed lines to actors",
      "The playwright's unpublished diary",
      "The lead comedian"
    ],
    correctAnswer: 1,
    explanation: "Together with the Stage Manager, the prompt book coordinates technical precision every performance night.",
    speedTactic: "Master cue script = Prompt Book; Offstage line helper = Prompter!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 113,
    text: "What is 'SATIRICAL COMEDY' (as exemplified by Ben Jonson's 'Volpone' or Soyinka's 'The Trials of Brother Jero')?",
    options: [
      "Purely slapstick clowning with zero message",
      "Comedy that exposes human greed, hypocrisy, fake piety, or corrupt power to mocking laughter in order to deflate pretense",
      "Tragic poetry mourning dead warriors",
      "Silent ballet"
    ],
    correctAnswer: 1,
    explanation: "Brother Jero's beach-prophet swindling exposes gullibility and religious hypocrisy through razor-sharp satirical comedy.",
    speedTactic: "Mocking hypocrisy/greed via laughter = SATIRICAL COMEDY!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 114,
    text: "What is the 'CURTAIN CALL' at the end of a dramatic performance?",
    options: [
      "The opening announcement asking guests to silence phones",
      "The cast returning to the front of the stage after the final scene to bow and acknowledge the audience's applause",
      "The director shouting corrections mid-Act 2",
      "A backstage fire drill"
    ],
    correctAnswer: 1,
    explanation: "Curtain call formally closes theatrical illusion and celebrates the ensemble's live craft.",
    speedTactic: "Post-play cast bow to applause = CURTAIN CALL!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  },
  {
    id: 115,
    text: "Which term denotes a brief, self-contained humorous skit or musical scene performed between the acts of a longer serious play?",
    options: [
      "Interlude",
      "Prologue",
      "Catastrophe",
      "Soliloquy"
    ],
    correctAnswer: 0,
    explanation: "Historically developed in Tudor halls between banquet courses or acts, an interlude offers brief light diversion or reflection.",
    speedTactic: "Short dramatic/musical bridge between main acts = INTERLUDE!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 116,
    text: "What makes a character a 'STOCK CHARACTER' (such as the boastful cowardly soldier, the miserly old father, or the cunning servant)?",
    options: [
      "Unpredictable psychological depth changing in every scene",
      "An instantly recognizable traditional stereotype recurring across comedies/melodramas with predictable traits and gestures",
      "A character who owns shares on the stock market",
      "A silent narrator"
    ],
    correctAnswer: 1,
    explanation: "From Roman Plautine comedy and Commedia dell'arte to Nigerian market plays, stock characters deliver instant comic familiarity.",
    speedTactic: "Familiar recurring stereotype (miserly father, cunning servant) = STOCK CHARACTER!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 117,
    text: "In stage terminology, what do 'UPSTAGE' and 'DOWNSTAGE' mean?",
    options: [
      "Upper balcony seats vs ground floor seats",
      "Downstage is the front area CLOSEST to the audience, while Upstage is the rear area FARTHEST from the audience (originating from historic raked/sloped stages)",
      "Left side vs right side of the lobby",
      "Act One vs Act Five"
    ],
    correctAnswer: 1,
    explanation: "Historic stages sloped upward toward the back so spectators could see—so walking away from the audience meant literally walking 'upstage'!",
    speedTactic: "Closest to audience = DOWNSTAGE; Back of stage = UPSTAGE!",
    topic: TOPIC,
    difficulty: 'Hard',
    likelyRepeated: false
  },
  {
    id: 118,
    text: "What is 'THEATRE OF THE ABSURD' (pioneered by Samuel Beckett's 'Waiting for Godot' and Eugène Ionesco)?",
    options: [
      "Strictly historical documentaries",
      "Post-WWII experimental drama presenting circular plots, fragmented nonsensical dialogue, and helpless waiting to dramatize existential alienation and the breakdown of rational meaning",
      "Victorian courtship comedies",
      "Traditional royal praise chants"
    ],
    correctAnswer: 1,
    explanation: "Breaking conventional cause-and-effect plots, Absurdist plays mirror a universe stripped of neat comforting answers ('Nothing to be done').",
    speedTactic: "Circular plot + Existential meaningless waiting (Beckett's Waiting for Godot) = THEATRE OF THE ABSURD!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: true,
    likelyRepeatedTag: TAG
  },
  {
    id: 119,
    text: "What does 'SUBTEXT' mean when an actor delivers a polite line ('I'm thrilled you stayed another week') while clenching her fists stiffly?",
    options: [
      "A small footnote printed below the page",
      "The unspoken, underlying emotion or true hidden intention pulsing beneath the literal surface dialogue",
      "Reading the prologue too fast",
      "Switching the play's setting to another city"
    ],
    correctAnswer: 1,
    explanation: "Great dramatic dialogue hides jealousy, fear, or resentment beneath ordinary small talk—revealed by pauses, subtext, and physical gesture.",
    speedTactic: "Unspoken true feeling beneath polite surface words = SUBTEXT!",
    topic: TOPIC,
    difficulty: 'Medium',
    likelyRepeated: false
  },
  {
    id: 120,
    text: "Why is 'FESTIVAL / RITUAL THEATRE' vital to understanding modern West African drama (Soyinka, Clark-Bekederemo, Rotimi, Efua Sutherland)?",
    options: [
      "Because African playwrights copied exclusively silent mime",
      "Because indigenous masquerades, drumming, proverbs, dance, call-and-response chants, and communal ritual rhythms merge seamlessly with Western dialogue to create Total Theatre",
      "Because traditional festivals forbade storytelling",
      "Because stage props were never used"
    ],
    correctAnswer: 1,
    explanation: "Modern African 'Total Theatre' fuses dialogue with song, dance, masquerade, proverb, and audience call-and-response.",
    speedTactic: "Speech + Song + Dance + Mask + Ritual participation = TOTAL THEATRE in African Drama!",
    topic: TOPIC,
    difficulty: 'Easy',
    likelyRepeated: false
  }
];
