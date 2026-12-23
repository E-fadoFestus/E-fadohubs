/**
 * EFADO Smart Translator — Local Dictionary (200 Common Nigerian Phrases)
 * Zero API calls. Zero quota. Instant offline translation across:
 * English (en) / Nigerian Pidgin (pcm) / Yoruba (yo) / Igbo (ig) / Hausa (ha).
 *
 * Scoped strictly to EFADO Connect Chat + Nexus Hub.
 */

export type LocalDictLang = 'english' | 'pidgin' | 'yoruba' | 'igbo' | 'hausa';

export interface LocalPhraseEntry {
  english: string;
  pidgin: string;
  yoruba: string;
  igbo: string;
  hausa: string;
  aliases?: string[];
}

export const EFADO_LOCAL_DICTIONARY: LocalPhraseEntry[] = [
  // 1-20: Greetings & Courtesy
  { english: 'good morning', pidgin: 'Good morning o', yoruba: 'E kaaro', igbo: 'Ututu oma', hausa: 'Ina kwana', aliases: ['gm', 'morning', 'good morning o'] },
  { english: 'good afternoon', pidgin: 'Good afternoon o', yoruba: 'E kaasan', igbo: 'Ehihie oma', hausa: 'Ina wuni', aliases: ['afternoon'] },
  { english: 'good evening', pidgin: 'Good evening o', yoruba: 'E ku irole', igbo: 'Mgbede oma', hausa: 'Barka da yamma', aliases: ['evening'] },
  { english: 'good night', pidgin: 'Sleep well o', yoruba: 'O daaro', igbo: 'Ka chi fo', hausa: 'Mu kwana lafiya', aliases: ['gn', 'goodnight'] },
  { english: 'hello', pidgin: 'How far', yoruba: 'Bawo ni', igbo: 'Kedu', hausa: 'Sannu', aliases: ['hi', 'hey', 'hello there'] },
  { english: 'how are you', pidgin: 'How you dey?', yoruba: 'Se alaafia ni?', igbo: 'Kedu ka i mere?', hausa: 'Yaya kake?', aliases: ['how r u', 'hru'] },
  { english: 'how are you doing', pidgin: 'How body dey?', yoruba: 'Bawo ni ara re?', igbo: 'Kedu ka ahu gi di?', hausa: 'Yaya lafiyarka?', aliases: ['how you doing'] },
  { english: 'thank you', pidgin: 'Thank you well well', yoruba: 'E se', igbo: 'Daalu', hausa: 'Na gode', aliases: ['thanks', 'tnx', 'ty', 'thank u'] },
  { english: 'thank you very much', pidgin: 'I appreciate you die', yoruba: 'E se pupo', igbo: 'Daalu nke ukwuu', hausa: 'Na gode sosai', aliases: ['tysm', 'thanks a lot'] },
  { english: 'welcome', pidgin: 'You welcome', yoruba: 'E kaabo', igbo: 'Nnoo', hausa: 'Barka da zuwa', aliases: ['welcome back'] },
  { english: 'you are welcome', pidgin: 'No mention am', yoruba: 'Ko tope', igbo: 'Nsogbu adighi', hausa: 'Ba komai', aliases: ['youre welcome', 'np'] },
  { english: 'please', pidgin: 'Abeg', yoruba: 'E joo', igbo: 'Biko', hausa: 'Don Allah', aliases: ['pls', 'plz'] },
  { english: 'sorry', pidgin: 'No vex o', yoruba: 'E ma binu', igbo: 'Ndo', hausa: 'Yi hakuri', aliases: ['so sorry', 'my bad'] },
  { english: 'excuse me', pidgin: 'Abeg give me chance', yoruba: 'E joo e gba mi laaye', igbo: 'Biko nye m ohere', hausa: 'Gafara', aliases: ['pardon me'] },
  { english: 'i am fine', pidgin: 'I dey kampe', yoruba: 'Mo wa daadaa', igbo: 'A di m mma', hausa: 'Lafiya lau', aliases: ['im fine', 'i am good', 'i dey fine'] },
  { english: 'we are fine', pidgin: 'We dey alright', yoruba: 'A wa daadaa', igbo: 'Anyi di mma', hausa: 'Muna lafiya', aliases: ['all good'] },
  { english: 'long time no see', pidgin: 'Long time o, I no see you', yoruba: 'O pe ti a ti ri ra', igbo: 'O teela m huru gi', hausa: 'Kwana biyu', aliases: ['long time'] },
  { english: 'nice to meet you', pidgin: 'I glad say we meet', yoruba: 'Inu mi dun lati pade re', igbo: 'Obi di m uto ihu gi', hausa: 'Na ji dadin ganin ka' },
  { english: 'have a nice day', pidgin: 'Make your day sweet', yoruba: 'Ojo re a dara', igbo: 'Nwee ubochi oma', hausa: 'A yi wuni lafiya', aliases: ['have a good day'] },
  { english: 'have a safe trip', pidgin: 'Journey mercies o', yoruba: 'Ona a dara', igbo: 'Ije oma', hausa: 'Allah ya kiyaye hanya', aliases: ['safe journey', 'safe trip'] },

  // 21-40: Everyday Replies & Reactions
  { english: 'yes', pidgin: 'Yes o', yoruba: 'Beeni', igbo: 'Ee', hausa: 'Eh', aliases: ['yeah', 'yep'] },
  { english: 'no', pidgin: 'No o', yoruba: 'Beeko', igbo: 'Mba', hausa: 'A a', aliases: ['nope', 'nah'] },
  { english: 'okay', pidgin: 'No wahala', yoruba: 'O dara', igbo: 'O di mma', hausa: 'To', aliases: ['ok', 'alright', 'noted'] },
  { english: 'no problem', pidgin: 'No wahala at all', yoruba: 'Ko si wahala', igbo: 'Nsogbu adighi', hausa: 'Ba matsala', aliases: ['no wahala', 'no worries'] },
  { english: 'well done', pidgin: 'Well done o', yoruba: 'E ku ise', igbo: 'Jisie ike', hausa: 'Sannu da aiki', aliases: ['welldone'] },
  { english: 'congratulations', pidgin: 'Big congrats o!', yoruba: 'E ku oriire', igbo: 'Ekele m gi', hausa: 'Barka da murna', aliases: ['congrats'] },
  { english: 'happy birthday', pidgin: 'Happy birthday to you o!', yoruba: 'E ku odun ibi', igbo: 'Ncheta ubochi omumu oma', hausa: 'Barka da ranar haihuwa', aliases: ['hbd'] },
  { english: 'god bless you', pidgin: 'God go bless you plenty', yoruba: 'Olorun a bukun fun o', igbo: 'Chukwu gozie gi', hausa: 'Allah ya saka maka', aliases: ['gbu', 'bless you'] },
  { english: 'thank god', pidgin: 'Thank God o', yoruba: 'Ope ni fun Olorun', igbo: 'Ekele diri Chukwu', hausa: 'Alhamdulillah', aliases: ['praise god'] },
  { english: 'by god grace', pidgin: 'By God grace', yoruba: 'Lase Olorun', igbo: 'Site n amara Chukwu', hausa: 'Da yardar Allah', aliases: ['by gods grace', 'god willing'] },
  { english: 'amen', pidgin: 'Amen o', yoruba: 'Ase', igbo: 'Isee', hausa: 'Amin' },
  { english: 'good luck', pidgin: 'Success go follow you', yoruba: 'Oriire lo ma je', igbo: 'Nwe ihe oma', hausa: 'Allah ya bada sa a', aliases: ['all the best'] },
  { english: 'i understand', pidgin: 'I grab am', yoruba: 'O ye mi', igbo: 'Aghotara m', hausa: 'Na gane', aliases: ['understood'] },
  { english: 'i do not understand', pidgin: 'I no grab am', yoruba: 'Ko ye mi', igbo: 'Aghotaghi m', hausa: 'Ban gane ba', aliases: ['i dont understand'] },
  { english: 'you are right', pidgin: 'Na true you talk', yoruba: 'Ooto lo so', igbo: 'I kwuru eziokwu', hausa: 'Gaskiya ne', aliases: ['true talk'] },
  { english: 'it is true', pidgin: 'Na true o', yoruba: 'Ooto ni', igbo: 'O bu eziokwu', hausa: 'Gaskiya ne', aliases: ['really'] },
  { english: 'do not worry', pidgin: 'No panic at all', yoruba: 'Ma se daamu', igbo: 'Echegbula onwe gi', hausa: 'Kada ka damu', aliases: ['dont worry'] },
  { english: 'take care', pidgin: 'Take care of yourself o', yoruba: 'Se itoju ara re', igbo: 'Lezie onwe gi anya', hausa: 'Ka kula da kanka' },
  { english: 'be careful', pidgin: 'Shine your eye well', yoruba: 'Sora o', igbo: 'Kpachara anya', hausa: 'Ka yi hankali' },
  { english: 'forgive me', pidgin: 'Abeg forgive me', yoruba: 'Darijin mi', igbo: 'Gbaghara m', hausa: 'Ka yafe min' },

  // 41-65: Movement & Location
  { english: 'i am coming', pidgin: 'I dey come', yoruba: 'Mo n bo', igbo: 'A na m abia', hausa: 'Ina zuwa', aliases: ['im coming', 'i dey come', 'omw'] },
  { english: 'i am on my way', pidgin: 'I dey road now', yoruba: 'Mo wa loju ona', igbo: 'A no m n uzo', hausa: 'Ina kan hanya', aliases: ['on my way'] },
  { english: 'where are you', pidgin: 'Where you dey?', yoruba: 'Nibo lo wa?', igbo: 'Ebee ka i no?', hausa: 'Ina kake?', aliases: ['where r u', 'where u dey'] },
  { english: 'what are you doing', pidgin: 'Wetin you dey do?', yoruba: 'Kini o n se?', igbo: 'Kedu ihe i na eme?', hausa: 'Me kake yi?', aliases: ['wyd'] },
  { english: 'i am at home', pidgin: 'I dey house', yoruba: 'Mo wa nile', igbo: 'A no m n ulo', hausa: 'Ina gida', aliases: ['im home', 'at home'] },
  { english: 'i am at work', pidgin: 'I dey office', yoruba: 'Mo wa nibi ise', igbo: 'A no m n oru', hausa: 'Ina wurin aiki', aliases: ['at work'] },
  { english: 'i am in school', pidgin: 'I dey school', yoruba: 'Mo wa ni ile iwe', igbo: 'A no m n ulo akwukwo', hausa: 'Ina makaranta' },
  { english: 'i am in traffic', pidgin: 'Hold-up don catch me', yoruba: 'Mo wa ninu go-slow', igbo: 'A no m na traffic', hausa: 'Ina cikin cunkoson ababen hawa', aliases: ['stuck in traffic'] },
  { english: 'i have arrived', pidgin: 'I don reach', yoruba: 'Mo ti de', igbo: 'Eruola m', hausa: 'Na iso', aliases: ['i just reached', 'arrived'] },
  { english: 'come here', pidgin: 'Come dis side', yoruba: 'Wa sibi', igbo: 'Bia ebe a', hausa: 'Zo nan' },
  { english: 'wait for me', pidgin: 'Abeg wait for me', yoruba: 'Duro de mi', igbo: 'Chere m', hausa: 'Jira ni', aliases: ['wait a minute'] },
  { english: 'hold on', pidgin: 'Hold on small', yoruba: 'Se suuru die', igbo: 'Chere ntakiri', hausa: 'Dan jira', aliases: ['one moment', 'just a second'] },
  { english: 'let us go', pidgin: 'Oya make we move', yoruba: 'Je ka lo', igbo: 'Ka anyi gaa', hausa: 'Mu tafi', aliases: ['lets go', 'oya'] },
  { english: 'i am going home', pidgin: 'I dey go house', yoruba: 'Mo n lo sile', igbo: 'A na m ala ulo', hausa: 'Zan tafi gida' },
  { english: 'i am leaving now', pidgin: 'I dey comot now', yoruba: 'Mo n kuro bayii', igbo: 'A na m apu ugbu a', hausa: 'Zan fita yanzu', aliases: ['leaving now'] },
  { english: 'see you tomorrow', pidgin: 'We go see tomorrow', yoruba: 'O di ola', igbo: 'Ka anyi hu echi', hausa: 'Sai gobe', aliases: ['see u tomorrow'] },
  { english: 'see you later', pidgin: 'Later we go yarn', yoruba: 'O digba miiran', igbo: 'Ka anyi hu emesia', hausa: 'Sai anjima', aliases: ['ttyl', 'catch you later'] },
  { english: 'see you soon', pidgin: 'We go see sharp sharp', yoruba: 'A o ri ra laipe', igbo: 'Anyi ga ahu n oge adighi anya', hausa: 'Sai nan ba da jimawa ba' },
  { english: 'when are you coming', pidgin: 'Which time you go show?', yoruba: 'Igbawo lo ma wa?', igbo: 'Olee mgbe i ga abia?', hausa: 'Yaushe zaka zo?' },
  { english: 'are you there', pidgin: 'You dey there?', yoruba: 'Se o wa nibe?', igbo: 'I no ebe ahu?', hausa: 'Kana nan?' },
  { english: 'i will meet you there', pidgin: 'I go meet you for there', yoruba: 'Ma pade re nibe', igbo: 'M ga ezu gi ebe ahu', hausa: 'Zan hadu da kai a can' },
  { english: 'open the door', pidgin: 'Open the door abeg', yoruba: 'Si ilekun', igbo: 'Meghee uzo', hausa: 'Bude kofa' },
  { english: 'please sit down', pidgin: 'Abeg siddon', yoruba: 'E joo e joko', igbo: 'Biko nodu ala', hausa: 'Don Allah zauna' },
  { english: 'where is it', pidgin: 'Where e dey?', yoruba: 'Nibo lo wa?', igbo: 'Ebee ka o di?', hausa: 'Ina yake?' },
  { english: 'go well', pidgin: 'Go well o', yoruba: 'Ma lo daadaa', igbo: 'Gaa nke oma', hausa: 'A sauka lafiya' },

  // 66-90: Love, Family & Emotions
  { english: 'i love you', pidgin: 'I love you die', yoruba: 'Mo ni fe re', igbo: 'A huru m gi n anya', hausa: 'Ina son ka', aliases: ['ily', 'love you'] },
  { english: 'i miss you', pidgin: 'I dey miss you bad', yoruba: 'Okan mi n fe ri o', igbo: 'A na m agugu gi', hausa: 'Ina kewarka', aliases: ['miss you'] },
  { english: 'how is your family', pidgin: 'How your people dey?', yoruba: 'Bawo ni awon ara ile?', igbo: 'Kedu maka ezinulo gi?', hausa: 'Yaya iyali?', aliases: ['how is family'] },
  { english: 'greet your family', pidgin: 'Tell your people I hail', yoruba: 'Ba mi ki awon ara ile', igbo: 'Keleere m ndi ezinulo gi', hausa: 'Ka gaishe da iyali' },
  { english: 'greet everyone', pidgin: 'Greet everybody for me', yoruba: 'Ba mi ki gbogbo won', igbo: 'Keleere m onye obula', hausa: 'Ka gaishe da kowa' },
  { english: 'my friend', pidgin: 'My guy', yoruba: 'Ore mi', igbo: 'Enyi m', hausa: 'Abokina', aliases: ['my guy', 'bro'] },
  { english: 'my brother', pidgin: 'My brother o', yoruba: 'Arakunrin mi', igbo: 'Nwanne m nwoke', hausa: 'Dan uwana' },
  { english: 'my sister', pidgin: 'My sister o', yoruba: 'Arabinrin mi', igbo: 'Nwanne m nwanyi', hausa: 'Yar uwata' },
  { english: 'thank you mom', pidgin: 'Thank you Mummy', yoruba: 'E se Maami', igbo: 'Daalu Nne m', hausa: 'Na gode Mama', aliases: ['thank you mum', 'thanks mom'] },
  { english: 'thank you dad', pidgin: 'Thank you Daddy', yoruba: 'E se Baami', igbo: 'Daalu Nna m', hausa: 'Na gode Baba', aliases: ['thanks dad'] },
  { english: 'i am happy', pidgin: 'My body sweet me', yoruba: 'Inu mi dun', igbo: 'Obi di m uto', hausa: 'Ina farin ciki' },
  { english: 'i am sad', pidgin: 'My mind no dey sweet', yoruba: 'Inu mi baje', igbo: 'Obi adighi m uto', hausa: 'Ina bakin ciki' },
  { english: 'i am tired', pidgin: 'Body don tire me', yoruba: 'O re mi', igbo: 'Ike gwuru m', hausa: 'Na gaji', aliases: ['so tired'] },
  { english: 'i am hungry', pidgin: 'Hunger dey wire me', yoruba: 'Ebi n pa mi', igbo: 'Aguu na agu m', hausa: 'Ina jin yunwa', aliases: ['hungry'] },
  { english: 'i am thirsty', pidgin: 'I wan drink water', yoruba: 'Oungbe n gbe mi', igbo: 'Akpiri kporo m nku', hausa: 'Ina jin kishirwa' },
  { english: 'i have eaten', pidgin: 'I don chop', yoruba: 'Mo ti jeun', igbo: 'Erigo m nri', hausa: 'Na ci abinci', aliases: ['i don chop', 'ive eaten'] },
  { english: 'have you eaten', pidgin: 'You don chop?', yoruba: 'Se o ti jeun?', igbo: 'I rigo nri?', hausa: 'Ka ci abinci?', aliases: ['u don chop'] },
  { english: 'the food is delicious', pidgin: 'Dis food sweet die', yoruba: 'Ounje yi dun pupo', igbo: 'Nri a di uto nke ukwuu', hausa: 'Abinci yana da dadi', aliases: ['food is sweet'] },
  { english: 'i am sick', pidgin: 'Body no too strong', yoruba: 'Ara mi o ya', igbo: 'Ahu adighi m mma', hausa: 'Ba ni da lafiya', aliases: ['not feeling well'] },
  { english: 'get well soon', pidgin: 'Quick recovery o', yoruba: 'Olorun a wo e san', igbo: 'Nwee ahu ike ngwa ngwa', hausa: 'Allah ya sauwake', aliases: ['quick recovery'] },
  { english: 'i am proud of you', pidgin: 'I proud of you well well', yoruba: 'Mo gberaga fun o', igbo: 'A na m enwe mpako maka gi', hausa: 'Ina alfahari da kai' },
  { english: 'you are beautiful', pidgin: 'You fine die', yoruba: 'O rewa pupo', igbo: 'I mara mma', hausa: 'Kin yi kyau' },
  { english: 'you are handsome', pidgin: 'You set die', yoruba: 'O dara pupo', igbo: 'I mara mma', hausa: 'Ka yi kyau' },
  { english: 'sleep tight', pidgin: 'Sleep sweet o', yoruba: 'Sun dada', igbo: 'Rahụ nke oma', hausa: 'Ka kwana lafiya' },
  { english: 'do not be angry', pidgin: 'No vex abeg', yoruba: 'Ma binu', igbo: 'Ewezela iwe', hausa: 'Kada ka yi fushi', aliases: ['no vex'] },

  // 91-120: Money, Market & Business
  { english: 'how much', pidgin: 'How much be am?', yoruba: 'Eelo ni?', igbo: 'Ego ole?', hausa: 'Nawa ne?', aliases: ['how much is this', 'price'] },
  { english: 'i want to buy', pidgin: 'I wan buy am', yoruba: 'Mo fe ra a', igbo: 'A choro m izuta ya', hausa: 'Ina so in saya', aliases: ['i want to order'] },
  { english: 'it is too expensive', pidgin: 'E cost too much o', yoruba: 'O won ju', igbo: 'O di oke onu', hausa: 'Yayi tsada sosai', aliases: ['too expensive'] },
  { english: 'reduce the price', pidgin: 'Abeg cut price small', yoruba: 'E dinku owo re', igbo: 'Biko belata onu ahia', hausa: 'Ka rage farashi', aliases: ['last price'] },
  { english: 'what is the last price', pidgin: 'Wetin be your last price?', yoruba: 'Kini owo ikehin?', igbo: 'Kedu onu ikpeazu?', hausa: 'Menene farashin karshe?' },
  { english: 'i have paid', pidgin: 'I don pay', yoruba: 'Mo ti san owo', igbo: 'Akwuola m ugwo', hausa: 'Na biya', aliases: ['payment sent', 'paid'] },
  { english: 'have you received the money', pidgin: 'You don see the alert?', yoruba: 'Se o ti gba owo?', igbo: 'I natala ego ahu?', hausa: 'Ka samu kudin?', aliases: ['did you see the alert'] },
  { english: 'i received it', pidgin: 'I don see am', yoruba: 'Mo ti gba a', igbo: 'Anatala m ya', hausa: 'Na karba', aliases: ['seen', 'received'] },
  { english: 'send your account number', pidgin: 'Drop your aza', yoruba: 'Fi nomba akanti re ranse', igbo: 'Zite nomba akanti gi', hausa: 'Aiko da lambar asusun ka', aliases: ['send account', 'drop aza'] },
  { english: 'send the receipt', pidgin: 'Abeg send receipt', yoruba: 'Fi risiti ranse', igbo: 'Zite akwukwo nnata', hausa: 'Aiko da rasit' },
  { english: 'i will pay tomorrow', pidgin: 'I go settle you tomorrow', yoruba: 'Ma san owo lola', igbo: 'M ga akwu ugwo echi', hausa: 'Zan biya gobe' },
  { english: 'no money now', pidgin: 'Sapa dey hold me now', yoruba: 'Ko si owo bayii', igbo: 'Ego adighi ugbu a', hausa: 'Babu kudi yanzu', aliases: ['i am broke'] },
  { english: 'is it available', pidgin: 'E still dey ground?', yoruba: 'Se o si wa?', igbo: 'O ka di?', hausa: 'Yana nan?', aliases: ['still available'] },
  { english: 'out of stock', pidgin: 'E don finish o', yoruba: 'O ti tan', igbo: 'O gwusila', hausa: 'Ya kare', aliases: ['sold out'] },
  { english: 'deliver it today', pidgin: 'Bring am come today', yoruba: 'Gbe e wa loni', igbo: 'Weta ya taa', hausa: 'Kawo shi yau' },
  { english: 'what is the delivery fee', pidgin: 'How much for dispatch?', yoruba: 'Eelo ni owo ifiranse?', igbo: 'Ego ole ka mbufe di?', hausa: 'Nawa ne kudin isarwa?' },
  { english: 'send your location', pidgin: 'Drop your location', yoruba: 'Fi ibi ti o wa ranse', igbo: 'Zite ebe i no', hausa: 'Aiko da inda kake' },
  { english: 'it is genuine', pidgin: 'Na original', yoruba: 'Ojulowo ni', igbo: 'O bu ezigbo ya', hausa: 'Na asali ne' },
  { english: 'do you have another one', pidgin: 'You get another one?', yoruba: 'Se o ni miiran?', igbo: 'I nwere nke ozo?', hausa: 'Kana da wani?' },
  { english: 'confirm the order', pidgin: 'Confirm am sharp', yoruba: 'Jeri si ase naa', igbo: 'Kwenye na ihe m choro', hausa: 'Tabbatar da oda' },
  { english: 'thank you for buying', pidgin: 'Thanks for your patronage', yoruba: 'E se fun rira', igbo: 'Daalu maka izuta', hausa: 'Na gode da ciniki' },
  { english: 'we are open', pidgin: 'We dey open now', yoruba: 'A ti si', igbo: 'Anyi emeghela', hausa: 'Muna bude' },
  { english: 'we are closed', pidgin: 'We don close', yoruba: 'A ti ti', igbo: 'Anyi emechila', hausa: 'Mun rufe' },
  { english: 'i am checking now', pidgin: 'I dey check am now', yoruba: 'Mo n ye wo bayii', igbo: 'A na m enyocha ya ugbu a', hausa: 'Ina dubawa yanzu' },
  { english: 'deal done', pidgin: 'Na confirmed deal', yoruba: 'O ti pari', igbo: 'Emela ya', hausa: 'An kammala' },
  { english: 'please wait for confirmation', pidgin: 'Abeg wait make e confirm', yoruba: 'E joo e duro fun ijeri', igbo: 'Biko chere nkwenye', hausa: 'Don Allah jira tabbatarwa' },
  { english: 'transfer successful', pidgin: 'Transfer don go', yoruba: 'Owo ti lo', igbo: 'Ego agala', hausa: 'An tura kudi' },
  { english: 'network is slow', pidgin: 'Network dey do anyhow', yoruba: 'Netiwoki ko yara', igbo: 'Netwok adighi ngwa ngwa', hausa: 'Hanyar sadarwa tana da jinkiri', aliases: ['bad network'] },
  { english: 'there is no light', pidgin: 'NEPA don take light', yoruba: 'Ko si ina', igbo: 'Oku adighi', hausa: 'Babu wuta', aliases: ['no light', 'nepa took light'] },
  { english: 'up nepa', pidgin: 'Up NEPA! Light don come', yoruba: 'Ina ti de!', igbo: 'Oku abiala!', hausa: 'Wuta ta dawo!', aliases: ['light is back'] },

  // 121-150: Calls, Chatting & Messaging
  { english: 'call me back', pidgin: 'Abeg flash me back', yoruba: 'Pe mi pada', igbo: 'Kpoo m azu', hausa: 'Kira ni baya', aliases: ['call me'] },
  { english: 'i will call you later', pidgin: 'I go call you later', yoruba: 'Ma pe o nigba miiran', igbo: 'M ga akpo gi emesia', hausa: 'Zan kira ka anjima' },
  { english: 'i am busy right now', pidgin: 'My hand full right now', yoruba: 'Mo ni ise lowo bayii', igbo: 'Oru di m n aka ugbu a', hausa: 'Ina aiki yanzu', aliases: ['im busy', 'busy'] },
  { english: 'reply me', pidgin: 'Answer me abeg', yoruba: 'Da mi lohun', igbo: 'Zaa m', hausa: 'Amsa ni' },
  { english: 'send me a voice note', pidgin: 'Drop voice note abeg', yoruba: 'Fi ohun ranse si mi', igbo: 'Zitere m ozi olu', hausa: 'Aiko min da sakon murya' },
  { english: 'i cannot hear you', pidgin: 'I no hear you well', yoruba: 'Mi o gbo e', igbo: 'Anughi m gi', hausa: 'Ba na jin ka', aliases: ['cant hear you'] },
  { english: 'speak louder', pidgin: 'Talk loud small', yoruba: 'Soro soke', igbo: 'Kwuo ike', hausa: 'Yi magana da karfi' },
  { english: 'did you get my message', pidgin: 'You see my message?', yoruba: 'Se o ri ifiranse mi?', igbo: 'I huru ozi m?', hausa: 'Ka ga sakona?' },
  { english: 'send the picture', pidgin: 'Drop the pic abeg', yoruba: 'Fi aworan ranse', igbo: 'Zite foto ahu', hausa: 'Aiko da hoton', aliases: ['send photo'] },
  { english: 'send the video', pidgin: 'Abeg send the video', yoruba: 'Fi fidio ranse', igbo: 'Zite vidiyo ahu', hausa: 'Aiko da bidiyon' },
  { english: 'my battery is low', pidgin: 'My phone wan die', yoruba: 'Batiri mi ti fe ku', igbo: 'Batiri m di ala', hausa: 'Batirina ya yi kasa', aliases: ['low battery'] },
  { english: 'i am charging my phone', pidgin: 'My phone dey charge', yoruba: 'Mo n gba ago mi ni ina', igbo: 'A na m echaji ekwenti m', hausa: 'Ina cajin wayata' },
  { english: 'turn on your camera', pidgin: 'Open your video abeg', yoruba: 'Tan kamẹra re', igbo: 'Gbanwuo kamera gi', hausa: 'Kunna kyamara ka' },
  { english: 'check your inbox', pidgin: 'Check your DM', yoruba: 'Wo apoti ifiranse re', igbo: 'Lelee igbe ozi gi', hausa: 'Duba sakonka' },
  { english: 'good news', pidgin: 'Sweet news o!', yoruba: 'Iroyin ayo', igbo: 'Ozi oma', hausa: 'Labari mai dadi' },
  { english: 'no news yet', pidgin: 'Nothing yet o', yoruba: 'Ko si iroyin sibe', igbo: 'Onwebeghi ozi', hausa: 'Babu labari tukuna' },
  { english: 'tell me everything', pidgin: 'Gist me full story', yoruba: 'So gbogbo re fun mi', igbo: 'Kooro m ihe niile', hausa: 'Fada min komai', aliases: ['give me gist'] },
  { english: 'i will tell you later', pidgin: 'I go gist you later', yoruba: 'Ma so fun o nigba miiran', igbo: 'M ga agwa gi emesia', hausa: 'Zan fada maka anjima' },
  { english: 'that is amazing', pidgin: 'Dis thing mad o!', yoruba: 'Eyi dara gan', igbo: 'Nke a di egwu', hausa: 'Wannan yana da ban mamaki', aliases: ['awesome', 'amazing'] },
  { english: 'that is funny', pidgin: 'Dis thing funny die', yoruba: 'Eyi panilerin', igbo: 'Nke a na achima ochi', hausa: 'Wannan yana da ban dariya', aliases: ['funny', 'lol'] },
  { english: 'stop playing', pidgin: 'No dey whine me', yoruba: 'Ma fi mi sere', igbo: 'Kwusi egwu', hausa: 'Daina wasa' },
  { english: 'are you serious', pidgin: 'You dey serious?', yoruba: 'Se looto ni?', igbo: 'I na ekwu eziokwu?', hausa: 'Da gaske kake?' },
  { english: 'i am joking', pidgin: 'Na cruise I dey catch', yoruba: 'Mo n sere ni', igbo: 'A na m egwu egwu', hausa: 'Ina wasa ne', aliases: ['just kidding'] },
  { english: 'good job', pidgin: 'You try well well', yoruba: 'O se daadaa', igbo: 'I mere nke oma', hausa: 'Kayi kokari', aliases: ['nice work'] },
  { english: 'let me know', pidgin: 'Just holla me', yoruba: 'Je ki n mo', igbo: 'Mee ka m mara', hausa: 'Sanar da ni', aliases: ['lmk'] },
  { english: 'i forgot', pidgin: 'E comot my head', yoruba: 'Mo gbagbe', igbo: 'Echezoro m', hausa: 'Na manta' },
  { english: 'remind me', pidgin: 'Abeg remind me later', yoruba: 'Ran mi leti', igbo: 'Chetara m', hausa: 'Tuna min' },
  { english: 'share the link', pidgin: 'Drop the link', yoruba: 'Pin opo naa', igbo: 'Kesaa njiko ahu', hausa: 'Raba hanyar' },
  { english: 'join the group', pidgin: 'Enter the group', yoruba: 'Darapo mo egbe', igbo: 'Banye na otu ahu', hausa: 'Shiga kungiyar' },
  { english: 'welcome to the group', pidgin: 'Welcome inside house', yoruba: 'E kaabo si inu egbe', igbo: 'Nnoo na otu a', hausa: 'Barka da shigowa kungiya' },

  // 151-175: Time, Plans & Meeting
  { english: 'good morning everyone', pidgin: 'Good morning house', yoruba: 'E kaaro gbogbo eyin', igbo: 'Ututu oma onye obula', hausa: 'Barka da safiya kowa' },
  { english: 'today', pidgin: 'Today', yoruba: 'Loni', igbo: 'Taa', hausa: 'Yau' },
  { english: 'tomorrow', pidgin: 'Tomorrow', yoruba: 'Lola', igbo: 'Echi', hausa: 'Gobe' },
  { english: 'yesterday', pidgin: 'Yesterday', yoruba: 'Lana', igbo: 'Unyaahu', hausa: 'Jiya' },
  { english: 'right now', pidgin: 'Sharp sharp now', yoruba: 'Bayii bayii', igbo: 'Ugbu a', hausa: 'Yanzu nan', aliases: ['now'] },
  { english: 'very soon', pidgin: 'E no go tey', yoruba: 'Laipe', igbo: 'N oge adighi anya', hausa: 'Nan ba da jimawa ba' },
  { english: 'what time is it', pidgin: 'What time e don be?', yoruba: 'Ago meloo lo lu?', igbo: 'Olee mgbe o bu?', hausa: 'Karfe nawa ne?' },
  { english: 'we have a meeting', pidgin: 'Meeting dey today', yoruba: 'A ni ipade', igbo: 'Anyi nwere nzuko', hausa: 'Muna da taro' },
  { english: 'when is the meeting', pidgin: 'When meeting go start?', yoruba: 'Igbawo ni ipade?', igbo: 'Olee mgbe nzuko ga amalite?', hausa: 'Yaushe ne taron?' },
  { english: 'i will be late', pidgin: 'I fit reach late small', yoruba: 'Ma pe die', igbo: 'M ga eru azu', hausa: 'Zan yi latti' },
  { english: 'i am ready', pidgin: 'I don set', yoruba: 'Mo ti setan', igbo: 'A di m njikere', hausa: 'Na shirya', aliases: ['ready'] },
  { english: 'are you ready', pidgin: 'You don set?', yoruba: 'Se o ti setan?', igbo: 'I di njikere?', hausa: 'Ka shirya?' },
  { english: 'let us start', pidgin: 'Make we start am', yoruba: 'Je ka bere', igbo: 'Ka anyi malite', hausa: 'Mu fara', aliases: ['lets start'] },
  { english: 'we are done', pidgin: 'We don finish', yoruba: 'A ti pari', igbo: 'Anyi emechala', hausa: 'Mun gama', aliases: ['done'] },
  { english: 'thank you for waiting', pidgin: 'Thanks as you wait', yoruba: 'E se fun suuru', igbo: 'Daalu maka ichere', hausa: 'Na gode da jira' },
  { english: 'happy weekend', pidgin: 'Enjoy your weekend o', yoruba: 'E ku ipari ose', igbo: 'Nwee ngwụcha izu oma', hausa: 'A yi karshen mako lafiya' },
  { english: 'happy new week', pidgin: 'Blessings for dis new week', yoruba: 'E ku ose tuntun', igbo: 'Izu ohuru oma', hausa: 'Barka da sabon mako' },
  { english: 'happy new month', pidgin: 'Happy new month o!', yoruba: 'E ku osu tuntun', igbo: 'Onwa ohuru oma', hausa: 'Barka da sabon wata', aliases: ['hnm'] },
  { english: 'happy new year', pidgin: 'Happy new year o!', yoruba: 'E ku odun tuntun', igbo: 'Afo ohuru oma', hausa: 'Barka da sabuwar shekara', aliases: ['hny'] },
  { english: 'merry christmas', pidgin: 'Merry Christmas o!', yoruba: 'E ku odun Keresimesi', igbo: 'Ekeresimesi oma', hausa: 'Barka da Kirsimeti' },
  { english: 'happy sunday', pidgin: 'Happy Sunday o!', yoruba: 'E ku ojo isinmi', igbo: 'Ubochi Uka oma', hausa: 'Barka da Lahadi' },
  { english: 'happy friday', pidgin: 'TGIF! Happy Friday', yoruba: 'E ku ojo Jimoh', igbo: 'Fraide oma', hausa: 'Barka da Juma a', aliases: ['jummah mubarak'] },
  { english: 'it is raining', pidgin: 'Rain dey fall o', yoruba: 'Ojo n ro', igbo: 'Mmiri na ezo', hausa: 'Ana ruwan sama' },
  { english: 'it is very hot', pidgin: 'Heat dey choke today', yoruba: 'Ooru po gan', igbo: 'Okpomoku di oke', hausa: 'Akwai zafi sosai' },
  { english: 'good morning sir', pidgin: 'Good morning Boss', yoruba: 'E kaaro Oga', igbo: 'Ututu oma Oga', hausa: 'Ina kwana Yallabai' },

  // 176-200: Help, Safety, Respect & Study
  { english: 'help me', pidgin: 'Abeg help me', yoruba: 'Ran mi lowo', igbo: 'Nyere m aka', hausa: 'Taimake ni', aliases: ['please help'] },
  { english: 'can you help me', pidgin: 'You fit help me?', yoruba: 'Se o le ran mi lowo?', igbo: 'I nwere ike inyere m aka?', hausa: 'Za ka iya taimaka min?' },
  { english: 'i need your help', pidgin: 'I need your hand o', yoruba: 'Mo nilo iranlowo re', igbo: 'Achoro m enyemaka gi', hausa: 'Ina bukatar taimakon ka' },
  { english: 'what happened', pidgin: 'Wetin happen?', yoruba: 'Kini o sele?', igbo: 'Kedu ihe mere?', hausa: 'Me ya faru?', aliases: ['wetin sup'] },
  { english: 'everything will be fine', pidgin: 'All go set by God grace', yoruba: 'Gbogbo re ma dara', igbo: 'Ihe niile ga adi mma', hausa: 'Komai zai gyaru' },
  { english: 'do not give up', pidgin: 'No give up o', yoruba: 'Ma juwosile', igbo: 'Adala mba', hausa: 'Kada ka karaya' },
  { english: 'keep it up', pidgin: 'Carry go!', yoruba: 'Ma ba ise re lo', igbo: 'Gaa n ihu', hausa: 'Ci gaba da kokari' },
  { english: 'read your books', pidgin: 'Face your book well', yoruba: 'Ka iwe re daadaa', igbo: 'Guo akwukwo gi', hausa: 'Karanta littattafanka' },
  { english: 'pass your exams', pidgin: 'You go crush dat exam', yoruba: 'O ma yege ninu idanwo', igbo: 'I ga agafe ule gi', hausa: 'Za ka ci jarrabawa' },
  { english: 'good morning ma', pidgin: 'Good morning Mummy', yoruba: 'E kaaro Maami', igbo: 'Ututu oma Nne', hausa: 'Ina kwana Hajiya' },
  { english: 'what is your name', pidgin: 'Wetin be your name?', yoruba: 'Kini oruko re?', igbo: 'Kedu aha gi?', hausa: 'Menene sunan ka?' },
  { english: 'my name is', pidgin: 'My name na', yoruba: 'Oruko mi ni', igbo: 'Aha m bu', hausa: 'Sunana shine' },
  { english: 'where are you from', pidgin: 'Which side you come from?', yoruba: 'Ibo lo ti wa?', igbo: 'Ebee ka i si?', hausa: 'Daga ina kake?' },
  { english: 'please repeat that', pidgin: 'Abeg talk am again', yoruba: 'E joo e tun so', igbo: 'Biko kwugharia ya', hausa: 'Don Allah sake fada' },
  { english: 'one second please', pidgin: 'Give me one second abeg', yoruba: 'E duro die', igbo: 'Nye m otu nkeji', hausa: 'Dan dakata' },
  { english: 'i will pray for you', pidgin: 'I go pray for you', yoruba: 'Ma gbadura fun o', igbo: 'M ga ekpe ekpere maka gi', hausa: 'Zan yi maka addua' },
  { english: 'pray for me', pidgin: 'Remember me for prayer', yoruba: 'Gbadura fun mi', igbo: 'Kpeere m ekpere', hausa: 'Yi min addua' },
  { english: 'stay blessed', pidgin: 'Blessings always o', yoruba: 'Wa ninu ibukun', igbo: 'Noo na ngozi', hausa: 'Kasance cikin albarka' },
  { english: 'peace be upon you', pidgin: 'Peace dey with you', yoruba: 'Alaafia fun e', igbo: 'Udo diri gi', hausa: 'Aminci ya tabbata gare ka' },
  { english: 'welcome home', pidgin: 'Welcome back house', yoruba: 'E kaabo sile', igbo: 'Nnoo n ulo', hausa: 'Barka da dawowa gida' },
  { english: 'take it easy', pidgin: 'Take am easy o', yoruba: 'Rora se e', igbo: 'Jiri ya nwayo', hausa: 'Yi a hankali' },
  { english: 'calm down', pidgin: 'Chill small abeg', yoruba: 'Farabale', igbo: 'Wetuo obi gi', hausa: 'Kwantar da hankali' },
  { english: 'trust me', pidgin: 'Hold my word', yoruba: 'Gbekele mi', igbo: 'Tukwasi m obi', hausa: 'Amince da ni' },
  { english: 'i trust you', pidgin: 'I dey trust you well', yoruba: 'Mo gbekele o', igbo: 'A na m atukwasi gi obi', hausa: 'Na amince da kai' },
  { english: 'goodbye', pidgin: 'Bye bye o', yoruba: 'O dabo', igbo: 'Ka o di', hausa: 'Sai anjima', aliases: ['bye', 'bye bye'] },
];

export const EFADO_LOCAL_DICTIONARY_COUNT = EFADO_LOCAL_DICTIONARY.length;

function normalizePhrase(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[!.,?;:]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeLangKey(raw: string): LocalDictLang | null {
  const k = String(raw || '').toLowerCase().trim();
  if (k === 'en' || k === 'eng' || k === 'english') return 'english';
  if (k === 'pcm' || k === 'pidgin' || k === 'naija' || k === 'nigerian pidgin') return 'pidgin';
  if (k === 'yo' || k === 'yoruba' || k === 'yorùbá') return 'yoruba';
  if (k === 'ig' || k === 'igbo') return 'igbo';
  if (k === 'ha' || k === 'hausa') return 'hausa';
  return null;
}

const PHRASE_INDEX = new Map<string, LocalPhraseEntry>();
for (const entry of EFADO_LOCAL_DICTIONARY) {
  const keys = [
    entry.english,
    entry.pidgin,
    entry.yoruba,
    entry.igbo,
    entry.hausa,
    ...(entry.aliases || []),
  ];
  for (const k of keys) {
    const norm = normalizePhrase(k);
    if (norm && !PHRASE_INDEX.has(norm)) {
      PHRASE_INDEX.set(norm, entry);
    }
  }
}

export type LocalDictLookupResult = {
  translatedText: string;
  source: 'local_dictionary';
  matchedPhrase: string;
};

export function normalizeTranslationText(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Pure-JS deterministic 64-bit FNV-1a-derived Firestore document ID (works identically on browser + Node/Vercel ESM).
 */
export function makeTranslationCacheDocId(
  fromLanguage: string,
  toLanguage: string,
  originalText: string
): string {
  const normFrom = String(fromLanguage || 'auto').toLowerCase().trim() || 'auto';
  const normTo = String(toLanguage || 'english').toLowerCase().trim() || 'english';
  const normText = normalizeTranslationText(originalText);
  const input = `${normFrom}__${normTo}__${normText}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const slugLen = normText.length.toString(36);
  return `tx_${normFrom}_${normTo}_${hex1}${hex2}_${slugLen}`;
}

export function lookupEfadoLocalDictionary(
  text: string,
  targetLanguage: string
): LocalDictLookupResult | null {
  const targetKey = normalizeLangKey(targetLanguage);
  if (!targetKey) return null;
  const norm = normalizePhrase(text);
  if (!norm) return null;
  const hit = PHRASE_INDEX.get(norm);
  if (!hit) return null;
  const translatedText = hit[targetKey];
  if (!translatedText) return null;
  return {
    translatedText,
    source: 'local_dictionary',
    matchedPhrase: hit.english,
  };
}
