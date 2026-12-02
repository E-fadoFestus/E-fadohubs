import { Question } from '../questionTypes';
import { WAEC_LIKELY_REPEATED_TAG } from './english';

export const waecCrsQuestions: Question[] = [
  {
    id: 14001,
    text: 'In the first creation story (Genesis 1), what did God create on the fourth day?',
    options: [
      'Dry land and vegetation',
      'Sun, moon, and stars',
      'Sea creatures and birds',
      'Man in His own image'
    ],
    correctAnswer: 1,
    topic: 'Creation & Sovereignty of God',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Day 1: Light; Day 2: Firmament; Day 3: Land/plants; Day 4: Sun, moon, stars; Day 5: Fish/birds; Day 6: Animals & Humanity.',
    speedTactic: 'Count days: 1-Light, 2-Sky, 3-Land, 4-Lights in sky.',
  },
  {
    id: 14002,
    text: 'Why did Joseph\'s brothers initially sell him to Ishmaelite traders?',
    options: [
      'He stole their father\'s flock',
      'Jealousy over Jacob\'s special love and Joseph\'s dreams',
      'He refused to visit Egypt',
      'He broke the Covenant tablets'
    ],
    correctAnswer: 1,
    topic: 'Leadership (Joseph)',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Jacob\'s coat of many colours and Joseph\'s prophetic dreams sparked intense envy among his elder brothers.',
    speedTactic: 'Coat + dreams -> jealousy -> sold for 20 shekels of silver.',
  },
  {
    id: 14003,
    text: 'At Mount Carmel, Prophet Elijah challenged the 450 prophets of Baal primarily to demonstrate:',
    options: [
      'His personal skill at farming',
      'That the LORD (Yahweh) is the true and living God above Baal',
      'That King Ahab should invade Syria',
      'The location of Solomon\'s temple'
    ],
    correctAnswer: 1,
    topic: 'Supremacy of God (Elijah)',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Elijah prayed for fire from heaven to turn Israel\'s heart back from Baalism to Yahweh.',
    speedTactic: 'Mount Carmel showdown = Yahweh vs Baal.',
  },
  {
    id: 14004,
    text: 'Which prophet strongly condemned social injustice, bribery in the courts, and exploitation of the poor in Israel?',
    options: ['Amos', 'Jonah', 'Obadiah', 'Nahum'],
    correctAnswer: 0,
    topic: 'Social Justice & True Religion',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Prophet Amos declared: "Let justice roll down like waters, and righteousness like an ever-flowing stream."',
    speedTactic: 'Social justice prophet = Amos; Unconditional love/forgiveness = Hosea.',
  },
  {
    id: 14005,
    text: 'During the temptation of Jesus in the wilderness, what scripture did He quote against turning stones into bread?',
    options: [
      '"Man shall not live by bread alone"',
      '"Love your neighbour as yourself"',
      '"Blessed are the peacemakers"',
      '"I am the Good Shepherd"'
    ],
    correctAnswer: 0,
    topic: 'Baptism & Temptation of Jesus',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Jesus quoted Deuteronomy 8:3: "Man shall not live by bread alone, but by every word that proceeds from the mouth of God."',
    speedTactic: 'Bread temptation -> "Man shall not live by bread alone."',
  },
  {
    id: 14006,
    text: 'In the Parable of the Good Samaritan, Jesus taught that one\'s "neighbour" is:',
    options: [
      'Only a fellow member of the same tribe',
      'Anyone in genuine need regardless of ethnic or religious background',
      'Only priests and Levites',
      'A rich landowner in Jerusalem'
    ],
    correctAnswer: 1,
    topic: 'Teachings of Jesus',
    difficulty: 'Easy',
    explanation: 'A Samaritan showed compassion to the wounded traveller whom the Priest and Levite passed by.',
    speedTactic: 'Good Samaritan = Universal neighbourly love without prejudice.',
  },
  {
    id: 14007,
    text: 'On the Day of Pentecost (Acts 2), what happened immediately after the disciples were filled with the Holy Spirit?',
    options: [
      'They fled Jerusalem in fear',
      'They began to speak in other tongues as the Spirit gave utterance',
      'Saul was appointed High Priest',
      'The temple veil tore in two'
    ],
    correctAnswer: 1,
    topic: 'The Early Church (Acts)',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Tongues of fire rested on each disciple and they proclaimed God\'s wonders in languages understood by pilgrims.',
    speedTactic: 'Pentecost = Holy Spirit + speaking in tongues + Peter\'s sermon (3,000 converted).',
  },
  {
    id: 14008,
    text: 'In Paul\'s letter to Philemon, why did Paul write on behalf of Onesimus?',
    options: [
      'To ask Philemon to welcome back his runaway slave Onesimus as a Christian brother',
      'To collect taxes for Rome',
      'To appoint Timothy bishop of Antioch',
      'To condemn eating meat in Corinth'
    ],
    correctAnswer: 0,
    topic: 'Epistles (Christian Living)',
    difficulty: 'Easy',
    likelyRepeated: true,
    likelyRepeatedTag: WAEC_LIKELY_REPEATED_TAG,
    explanation: 'Paul appealed to Philemon in love to forgive and receive Onesimus back, no longer merely as a slave but as a brother.',
    speedTactic: 'Philemon + Onesimus = Forgiveness & Christian brotherhood.',
  },
];
