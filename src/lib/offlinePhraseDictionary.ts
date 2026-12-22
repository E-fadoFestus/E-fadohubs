/**
 * Built-in offline phrase dictionary for common everyday Nigerian & family phrases
 * across English, Nigerian Pidgin, Yorùbá, Igbo, and Hausa.
 * Used as Smart Fallback when Gemini returns 429 / quota resting or device is offline.
 */

export type OfflineDictLang = 'english' | 'pidgin' | 'yoruba' | 'igbo' | 'hausa' | 'french' | 'spanish' | 'arabic' | 'portuguese';

type PhraseRow = {
  english: string;
  pidgin: string;
  yoruba: string;
  igbo: string;
  hausa: string;
  aliases?: string[];
};

const PHRASE_ROWS: PhraseRow[] = [
  {
    english: 'hello',
    pidgin: 'How far',
    yoruba: 'Báwo ni',
    igbo: 'Kedu',
    hausa: 'Sannu',
    aliases: ['hi', 'hey', 'hello there'],
  },
  {
    english: 'good morning',
    pidgin: 'Good morning o',
    yoruba: 'Ẹ káàárọ̀',
    igbo: 'Ụtụtụ ọma',
    hausa: 'Ina kwana',
    aliases: ['morning'],
  },
  {
    english: 'good afternoon',
    pidgin: 'Good afternoon o',
    yoruba: 'Ẹ káàsán',
    igbo: 'Ehihie ọma',
    hausa: 'Ina wuni',
    aliases: ['afternoon'],
  },
  {
    english: 'good evening',
    pidgin: 'Good evening o',
    yoruba: 'Ẹ kú ìrọ̀lẹ́',
    igbo: 'Mgbede ọma',
    hausa: 'Barka da yamma',
    aliases: ['evening'],
  },
  {
    english: 'good night',
    pidgin: 'Sleep well o, good night',
    yoruba: 'Ó dàárọ̀',
    igbo: 'Ka chi foo',
    hausa: 'Mu kwana lafiya',
    aliases: ['goodnight', 'sleep well'],
  },
  {
    english: 'how are you',
    pidgin: 'How you dey?',
    yoruba: 'Ṣé àlàáfíà ni o wà?',
    igbo: 'Kedu ka ị mere?',
    hausa: 'Yaya kake?',
    aliases: ['how are you doing', 'how you doing', 'how is it going', 'how far'],
  },
  {
    english: 'i am fine',
    pidgin: 'I dey kampe',
    yoruba: 'Àlàáfíà ni mo wà',
    igbo: 'Adị m mma',
    hausa: 'Lafiya lau nake',
    aliases: ['i am good', 'i am okay', 'im fine', 'fine thank you'],
  },
  {
    english: 'thank you',
    pidgin: 'Thank you well well',
    yoruba: 'Ẹ ṣé púpọ̀',
    igbo: 'Daalụ',
    hausa: 'Na gode',
    aliases: ['thanks', 'thank you very much', 'thanks a lot', 'tanks'],
  },
  {
    english: 'you are welcome',
    pidgin: 'No wahala, you welcome',
    yoruba: 'Kò tọ́pẹ́',
    igbo: 'Ndewo, ọ dịghị mkpa',
    hausa: 'Ba komai',
    aliases: ['welcome', 'no problem', 'no worries'],
  },
  {
    english: 'please',
    pidgin: 'Abeg',
    yoruba: 'Ẹ jọ̀wọ́',
    igbo: 'Biko',
    hausa: 'Don Allah',
    aliases: ['plz', 'pls'],
  },
  {
    english: 'sorry',
    pidgin: 'Sorry o, no vex',
    yoruba: 'Ẹ má bínú',
    igbo: 'Ndo',
    hausa: 'Yi hakuri',
    aliases: ['i am sorry', 'im sorry', 'my bad'],
  },
  {
    english: 'yes',
    pidgin: 'Yes o',
    yoruba: 'Bẹ́ẹ̀ ni',
    igbo: 'Ee',
    hausa: 'Eh',
    aliases: ['yeah', 'yep', 'sure'],
  },
  {
    english: 'no',
    pidgin: 'No o',
    yoruba: 'Rárá',
    igbo: 'Mba',
    hausa: 'A’a',
    aliases: ['nope'],
  },
  {
    english: 'okay',
    pidgin: 'Okay, I hear you',
    yoruba: 'Ó dára',
    igbo: 'Ọ dị mma',
    hausa: 'To',
    aliases: ['ok', 'alright', 'got it'],
  },
  {
    english: 'come home',
    pidgin: 'Come house',
    yoruba: 'Wá sí ilé',
    igbo: 'Bịa n’ụlọ',
    hausa: 'Zo gida',
    aliases: ['please come home', 'come back home'],
  },
  {
    english: 'i am coming home',
    pidgin: 'I dey come house',
    yoruba: 'Mo ń bọ̀ sí ilé',
    igbo: 'Ana m abịa n’ụlọ',
    hausa: 'Ina zuwa gida',
    aliases: ['coming home', 'on my way home'],
  },
  {
    english: 'i am on my way',
    pidgin: 'I dey road',
    yoruba: 'Mo wà lójú ọ̀nà',
    igbo: 'Anọ m n’ụzọ',
    hausa: 'Ina kan hanya',
    aliases: ['on my way', 'coming now'],
  },
  {
    english: 'wait for me',
    pidgin: 'Wait for me small',
    yoruba: 'Dúró dè mí',
    igbo: 'Chere m',
    hausa: 'Jira ni',
    aliases: ['please wait', 'wait'],
  },
  {
    english: 'call me',
    pidgin: 'Give me call',
    yoruba: 'Pe mí',
    igbo: 'Kpọọ m',
    hausa: 'Kira ni',
    aliases: ['please call me', 'call me back'],
  },
  {
    english: 'i love you',
    pidgin: 'I love you plenty',
    yoruba: 'Mo nífẹ̀ẹ́ rẹ',
    igbo: 'Ahụrụ m gị n’anya',
    hausa: 'Ina son ka',
    aliases: ['love you', 'i love you mum', 'love you mum'],
  },
  {
    english: 'have you eaten',
    pidgin: 'You don chop?',
    yoruba: 'Ṣé o ti jẹun?',
    igbo: 'Ị riela nri?',
    hausa: 'Ka ci abinci?',
    aliases: ['did you eat', 'have you eaten today'],
  },
  {
    english: 'good luck',
    pidgin: 'Success go follow you',
    yoruba: 'Kí Ọlọ́run ran ọ́ lọ́wọ́',
    igbo: 'Ihe gaa gị nke ọma',
    hausa: 'Allah ya ba da sa’a',
    aliases: ['all the best', 'best wishes'],
  },
  {
    english: 'god bless you',
    pidgin: 'God bless you plenty',
    yoruba: 'Ọlọ́run á bùkún ọ',
    igbo: 'Chukwu gọzie gị',
    hausa: 'Allah ya saka maka da alheri',
    aliases: ['bless you'],
  },
  {
    english: 'see you later',
    pidgin: 'We go see later',
    yoruba: 'Ó dàbọ̀ di ìgbà mìíràn',
    igbo: 'Ka anyị hụ emesịa',
    hausa: 'Sai an jima',
    aliases: ['see you soon', 'talk later'],
  },
  {
    english: 'see you tomorrow',
    pidgin: 'We go see tomorrow',
    yoruba: 'Ó dọ̀la',
    igbo: 'Ka anyị hụ echi',
    hausa: 'Sai gobe',
  },
  {
    english: 'where are you',
    pidgin: 'Where you dey?',
    yoruba: 'Ibo lo wà?',
    igbo: 'Ebee ka ị nọ?',
    hausa: 'Ina kake?',
  },
  {
    english: 'what happened',
    pidgin: 'Wetin happen?',
    yoruba: 'Kí ló ṣẹlẹ̀?',
    igbo: 'Gịnị mere?',
    hausa: 'Me ya faru?',
  },
  {
    english: 'what is the time',
    pidgin: 'Wetin time talk?',
    yoruba: 'Aago mélòó ló lù?',
    igbo: 'Kedu oge ọ bụ?',
    hausa: 'Karfe nawa ne?',
  },
  {
    english: 'i have sent the money',
    pidgin: 'I don send the money',
    yoruba: 'Mo ti fi owó náà ránṣẹ́',
    igbo: 'Ezigara m ego ahụ',
    hausa: 'Na tura kudin',
    aliases: ['money sent', 'payment sent', 'i sent the money'],
  },
  {
    english: 'i received it',
    pidgin: 'I don see am',
    yoruba: 'Mo ti gbà á',
    igbo: 'Enwetala m ya',
    hausa: 'Na karba',
    aliases: ['received', 'got it thanks'],
  },
  {
    english: 'send me your account number',
    pidgin: 'Abeg send your account number',
    yoruba: 'Ẹ jọ̀wọ́ fi nọ́mbà àkáǹtì yín ránṣẹ́ sí mi',
    igbo: 'Biko ziga m nọmba akaụntụ gị',
    hausa: 'Don Allah aiko min lambar asusunka',
    aliases: ['send account number'],
  },
  {
    english: 'well done',
    pidgin: 'Well done o, you try',
    yoruba: 'Ẹ kú iṣẹ́',
    igbo: 'Jisie ike',
    hausa: 'Sannu da aiki',
  },
  {
    english: 'congratulations',
    pidgin: 'Congrats! Big win!',
    yoruba: 'Ẹ kú oríire',
    igbo: 'Ekele m gị',
    hausa: 'Barka da murna',
    aliases: ['congrats'],
  },
  {
    english: 'happy birthday',
    pidgin: 'Happy birthday to you! More grace!',
    yoruba: 'Ẹ kú ọjọ́ ìbí',
    igbo: 'Ezi ụbọchị ọmụmụ',
    hausa: 'Barka da ranar haihuwa',
  },
  {
    english: 'safe journey',
    pidgin: 'Travel safe o',
    yoruba: 'Ìrìnàjò àyọ̀',
    igbo: 'Ije ọma',
    hausa: 'Allah ya kiyaye hanya',
    aliases: ['travel safe', 'safe trip'],
  },
  {
    english: 'the class is starting now',
    pidgin: 'The class don start now',
    yoruba: 'Kíláàsì ti ń bẹ̀rẹ̀ báyìí',
    igbo: 'Klasị ahụ amalitela ugbu a',
    hausa: 'Ajin ya fara yanzu',
    aliases: ['class is starting', 'seminar is starting', 'the seminar is starting now'],
  },
  {
    english: 'when is the seminar starting',
    pidgin: 'When the seminar go start?',
    yoruba: 'Ìgbà wo ni ìdánilẹ́kọ̀ọ́ náà máa bẹ̀rẹ̀?',
    igbo: 'Olee mgbe ọmụmụ ihe ahụ ga-amalite?',
    hausa: 'Yaushe taron karawa juna sani zai fara?',
    aliases: ['when is the class starting', 'when does the seminar start'],
  },
  {
    english: 'take care',
    pidgin: 'Take care of yourself o',
    yoruba: 'Ṣọ́ra rẹ',
    igbo: 'Leba anya n’onwe gị',
    hausa: 'Ka kula da kanka',
    aliases: ['take care of yourself'],
  },
  {
    english: 'i miss you',
    pidgin: 'I dey miss you plenty',
    yoruba: 'Àárò rẹ ń kọ̀ mí',
    igbo: 'Ị na-agụ m agụụ',
    hausa: 'Ina kewar ka',
  },
  {
    english: 'goodbye',
    pidgin: 'Bye bye o',
    yoruba: 'Ó dàbọ̀',
    igbo: 'Ka ọ dị',
    hausa: 'Sai an jima',
    aliases: ['bye', 'bye bye'],
  },
];

function normalizePhrase(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface OfflineDictResult {
  translatedText: string;
  matchedPhrase: string;
  source: 'offline_dictionary';
}

export function translateWithOfflineDictionary(
  text: string,
  targetLanguage: OfflineDictLang
): OfflineDictResult | null {
  if (!['english', 'pidgin', 'yoruba', 'igbo', 'hausa'].includes(targetLanguage)) {
    return null;
  }
  const key = normalizePhrase(text);
  if (!key) return null;

  const lang = targetLanguage as 'english' | 'pidgin' | 'yoruba' | 'igbo' | 'hausa';

  for (const row of PHRASE_ROWS) {
    const candidates = [
      row.english,
      row.pidgin,
      row.yoruba,
      row.igbo,
      row.hausa,
      ...(row.aliases || []),
    ].map(normalizePhrase);

    if (candidates.includes(key)) {
      return {
        translatedText: row[lang],
        matchedPhrase: row.english,
        source: 'offline_dictionary',
      };
    }
  }

  // Exact greeting + trailing name pattern (e.g. "good morning mum", "hello john", "thank you mum")
  const matchPrefix = key.match(/^(hello|hi|good morning|good afternoon|good evening|good night|thank you|thanks|please|sorry|come home|i love you|take care|i miss you)\s+([a-z0-9'\s]{1,24})$/i);
  if (matchPrefix) {
    const base = normalizePhrase(matchPrefix[1]);
    const tail = matchPrefix[2].trim();
    const row = PHRASE_ROWS.find((r) => r.english === base || (r.aliases || []).map(normalizePhrase).includes(base));
    if (row) {
      return {
        translatedText: `${row[lang]} ${tail.charAt(0).toUpperCase() + tail.slice(1)}`,
        matchedPhrase: row.english,
        source: 'offline_dictionary',
      };
    }
  }

  return null;
}
