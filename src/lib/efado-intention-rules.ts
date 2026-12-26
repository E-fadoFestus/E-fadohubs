/**
 * EFADO Intention Engine — Deterministic Nigerian English & Pidgin Parser & Multi-Hub Planner.
 * Serves both as the fast pre-classifier AND as the rock-solid fallback when external AI providers
 * are unavailable or rate-limited, ensuring users always receive a structured, safe multi-Hub plan.
 */

export type IntentionCategory =
  | 'Education'
  | 'Money/Wallet'
  | 'Work/Earn'
  | 'Business'
  | 'Family'
  | 'Health Information'
  | 'Faith/Encouragement'
  | 'Social/Nexus'
  | 'Game'
  | 'Other';

export type IntentionHubTarget =
  | 'EDUCATION_HUB'
  | 'WAEC_PINS'
  | 'JAMB_PINS'
  | 'NECO_PINS'
  | 'WALLET'
  | 'SPONSORED_TASKS'
  | 'EARN_CARD'
  | 'JOB_HUB'
  | 'MARKET_HUB'
  | 'ADVERTISING_HUB'
  | 'NEXUS_FEED'
  | 'CONNECT_CHAT'
  | 'MOMENTS'
  | 'GAME_HUB'
  | 'COMMUNITY_HUB'
  | 'HEALTH_INFO'
  | 'FAITH_STEP';

export interface IntentionStep {
  stepId: string;
  title: string;
  description: string;
  category: IntentionCategory;
  hubTarget: IntentionHubTarget;
  hubLabel: string;
  actionLabel: string;
  deepLink: string;
  status: 'pending' | 'in_progress' | 'completed';
  requiresConfirmation?: boolean;
  walletSafetyNote?: string;
  coinsReward: number;
  coinsAwarded: boolean;
  coinsAwardedAtIso?: string;
  proofNote?: string;
  proofUrl?: string;
  helperUserId?: string;
  completedAtIso?: string;
  dayNumber: number;
}

export interface ClarifyingQuestion {
  id: string;
  question: string;
  placeholder: string;
  field: 'budgetNaira' | 'targetDate' | 'examType' | 'skill' | 'goalDetail';
}

export interface ParsedIntentionPlan {
  categories: IntentionCategory[];
  detectedLanguage: 'english' | 'pidgin' | 'mixed';
  budgetNaira: number | null;
  targetDate: string | null;
  examType: string | null;
  summary: string;
  encouragement: string;
  clarifyingQuestions: ClarifyingQuestion[];
  steps: IntentionStep[];
}

export function normalizeLagosDateKey(ms = Date.now()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Lagos',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().slice(0, 10);
  }
}

export function detectPidginOrEnglish(text: string): 'english' | 'pidgin' | 'mixed' {
  const lower = ` ${String(text || '').toLowerCase()} `;
  const pidginMarkers = [
    ' pikin ', ' wan ', ' dey ', ' fit ', ' abeg ', ' wahala ', ' no be ',
    ' make i ', ' make my ', ' i get ', ' wey ', ' chop ', ' sapa ', ' hustle ',
    ' wetin ', ' how far ', ' sharp ', ' omo ', ' abeg ', ' biko ', ' na ',
    ' go do ', ' house work ', ' moni ', ' school fees ', ' don ',
  ];
  let hits = 0;
  for (const m of pidginMarkers) {
    if (lower.includes(m)) hits++;
  }
  if (hits >= 2) return 'pidgin';
  if (hits === 1) return 'mixed';
  return 'english';
}

export function extractBudgetNaira(text: string): number | null {
  const s = String(text || '').replace(/,/g, '');
  // Match ₦5000, N5000, NGN 5000, 5000 naira, 5k
  const kMatch = s.match(/(?:₦|ngn|n\s*)?(\d+(?:\.\d+)?)\s*k(?:\b|\s|naira)/i);
  if (kMatch) {
    const val = Math.round(Number(kMatch[1]) * 1000);
    if (Number.isFinite(val) && val >= 50 && val <= 100_000_000) return val;
  }
  const nairaMatch = s.match(/(?:₦|ngn\s*|\bn\s*)(\d{2,9})/i);
  if (nairaMatch) {
    const val = Math.round(Number(nairaMatch[1]));
    if (Number.isFinite(val) && val >= 50 && val <= 100_000_000) return val;
  }
  const suffixMatch = s.match(/\b(\d{2,9})\s*(?:naira|ngn)\b/i);
  if (suffixMatch) {
    const val = Math.round(Number(suffixMatch[1]));
    if (Number.isFinite(val) && val >= 50 && val <= 100_000_000) return val;
  }
  return null;
}

export function extractTargetDate(text: string): string | null {
  const lower = String(text || '').toLowerCase();
  const iso = lower.match(/\b(202\d-\d{2}-\d{2})\b/);
  if (iso) return iso[1];

  const months = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
  ];
  for (let i = 0; i < months.length; i++) {
    if (lower.includes(months[i])) {
      const mNum = String(i + 1).padStart(2, '0');
      const now = new Date();
      const year = i < now.getMonth() ? now.getFullYear() + 1 : now.getFullYear();
      return `${year}-${mNum}-01`;
    }
  }
  if (lower.includes('next month')) {
    const d = new Date(Date.now() + 30 * 86400_000);
    return d.toISOString().slice(0, 10);
  }
  if (lower.includes('next week')) {
    const d = new Date(Date.now() + 7 * 86400_000);
    return d.toISOString().slice(0, 10);
  }
  if (lower.includes('this month')) {
    const d = new Date();
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return last.toISOString().slice(0, 10);
  }
  return null;
}

export function extractExamType(text: string): string | null {
  const lower = String(text || '').toLowerCase();
  if (lower.includes('waec')) return 'WAEC';
  if (lower.includes('jamb') || lower.includes('utme')) {
    return lower.includes('post') ? 'Post-UTME' : 'JAMB';
  }
  if (lower.includes('neco')) return 'NECO';
  if (lower.includes('gce')) return 'WAEC/GCE';
  return null;
}

export function classifyIntentionCategories(text: string): IntentionCategory[] {
  const lower = String(text || '').toLowerCase();
  const matched = new Set<IntentionCategory>();

  const checks: Array<[IntentionCategory, string[]]> = [
    ['Education', ['waec', 'jamb', 'neco', 'utme', 'exam', 'study', 'school', 'pikin', 'child', 'pass', 'cbt', 'class', 'learn', 'course', 'university', 'admission', 'read', 'book', 'teacher', 'lesson', 'seminar', 'nysc']],
    ['Money/Wallet', ['₦', 'naira', 'ngn', 'money', 'moni', 'save', 'saving', 'budget', 'pay', 'fund', 'wallet', 'spend', 'sapa', 'rent', 'fees', 'loan', 'debt', 'profit', '5000', '5,000', '10k', '5k']],
    ['Work/Earn', ['work', 'job', 'earn', 'hustle', 'income', 'remote', 'from house', 'from home', 'side hustle', 'task', 'gig', 'salary', 'freelance', 'money online', 'make money', 'employ', 'apply']],
    ['Business', ['business', 'sell', 'shop', 'market', 'trade', 'customer', 'advert', 'product', 'vendor', 'wholesale', 'store', 'goods', 'brand', 'promote']],
    ['Family', ['pikin', 'child', 'children', 'wife', 'husband', 'mama', 'papa', 'parent', 'family', 'brother', 'sister', 'house', 'home', 'son', 'daughter']],
    ['Health Information', ['health', 'sick', 'hospital', 'doctor', 'fever', 'malaria', 'blood', 'pregnant', 'clinic', 'medicine', 'wellness', 'exercise', 'stress', 'sleep', 'headache', 'bp', 'sugar']],
    ['Faith/Encouragement', ['pray', 'prayer', 'god', 'lord', 'church', 'mosque', 'allah', 'jesus', 'faith', 'bless', 'encourage', 'hope', 'strength', 'peace', 'grateful', 'thank god']],
    ['Social/Nexus', ['post', 'moment', 'chat', 'friend', 'connect', 'group', 'community', 'share', 'gist', 'invite', 'nexus', 'story', 'followers']],
    ['Game', ['game', 'play', 'deep sea', 'jet', 'spin', 'quiz', 'arena', 'fun', 'relax']],
  ];

  for (const [cat, keywords] of checks) {
    if (keywords.some((kw) => lower.includes(kw))) {
      matched.add(cat);
    }
  }

  if (matched.size === 0) {
    matched.add('Other');
  }
  return Array.from(matched);
}

export function buildDeterministicIntentionPlan(
  rawText: string,
  options?: {
    answers?: Record<string, string>;
    liveSponsoredTasks?: Array<{ id: string; title: string; rewardCoins?: number }>;
  }
): ParsedIntentionPlan {
  const text = String(rawText || '').trim();
  const ans = options?.answers || {};
  const categories = classifyIntentionCategories(text);
  const detectedLanguage = detectPidginOrEnglish(text);

  const budgetFromAns = ans.budgetNaira ? extractBudgetNaira(ans.budgetNaira) || Number(String(ans.budgetNaira).replace(/[^\d]/g, '')) || null : null;
  const budgetNaira = budgetFromAns || extractBudgetNaira(text);
  const targetDate = (ans.targetDate && String(ans.targetDate).trim()) || extractTargetDate(text);
  const examType = (ans.examType && String(ans.examType).trim().toUpperCase()) || extractExamType(text);
  const skill = ans.skill ? String(ans.skill).trim() : '';

  const steps: IntentionStep[] = [];
  let dayCursor = 1;

  // 1. Education steps
  if (categories.includes('Education')) {
    const label = examType || 'WAEC/JAMB';
    const targetHub: IntentionHubTarget =
      examType === 'JAMB'
        ? 'JAMB_PINS'
        : examType === 'NECO'
        ? 'NECO_PINS'
        : examType === 'WAEC' || examType === 'WAEC/GCE'
        ? 'WAEC_PINS'
        : 'EDUCATION_HUB';

    steps.push({
      stepId: `step_edu_plan_${steps.length + 1}`,
      title: `Start daily ${label} study & CBT practice plan`,
      description: `Open EFADO Education Hub, pick weak subjects first, and complete one timed 30-minute practice test today.`,
      category: 'Education',
      hubTarget: 'EDUCATION_HUB',
      hubLabel: 'Education Hub',
      actionLabel: 'Open Education Hub',
      deepLink: '/education-hub',
      status: 'pending',
      coinsReward: 20,
      coinsAwarded: false,
      dayNumber: dayCursor++,
    });

    if (examType) {
      steps.push({
        stepId: `step_edu_pin_${steps.length + 1}`,
        title: `Check ${examType} exam PIN & mock exam schedule`,
        description: `Review official ${examType} requirements inside Education Hub (only confirm payment yourself inside existing PIN flow if needed).`,
        category: 'Education',
        hubTarget: targetHub,
        hubLabel: `${examType} Section`,
        actionLabel: `Open ${examType}`,
        deepLink: `/education-hub?exam=${encodeURIComponent(examType.toLowerCase())}`,
        status: 'pending',
        requiresConfirmation: true,
        walletSafetyNote: 'No automatic debit — you always confirm any payment with your own Wallet PIN.',
        coinsReward: 15,
        coinsAwarded: false,
        dayNumber: dayCursor,
      });
    }
  }

  // 2. Money/Wallet steps (NEVER auto-debits!)
  if (categories.includes('Money/Wallet')) {
    const budgetText = budgetNaira
      ? `₦${budgetNaira.toLocaleString('en-NG')}`
      : 'your available budget';
    const splitNote = budgetNaira
      ? `Suggested split: 50% priority need (₦${Math.round(budgetNaira * 0.5).toLocaleString('en-NG')}), 30% savings buffer (₦${Math.round(budgetNaira * 0.3).toLocaleString('en-NG')}), 20% daily essentials (₦${Math.round(budgetNaira * 0.2).toLocaleString('en-NG')}).`
      : 'Write down your top 3 expenses first and reserve a small emergency buffer before spending.';

    steps.push({
      stepId: `step_wallet_budget_${steps.length + 1}`,
      title: `Review savings & budget plan for ${budgetText}`,
      description: `${splitNote} Open your EFADO Wallet to review your balance — nothing is ever moved automatically.`,
      category: 'Money/Wallet',
      hubTarget: 'WALLET',
      hubLabel: 'EFADO Wallet',
      actionLabel: 'Open Wallet (PIN Protected)',
      deepLink: '/wallet',
      status: 'pending',
      requiresConfirmation: true,
      walletSafetyNote: 'Proposal only — Intention Engine never debits or moves money. Confirm any action in Wallet with your existing PIN.',
      coinsReward: 15,
      coinsAwarded: false,
      dayNumber: 1,
    });
  }

  // 3. Work/Earn steps (linked directly to live Sponsored Tasks & Daily Earn Card)
  if (categories.includes('Work/Earn')) {
    const liveTask = options?.liveSponsoredTasks?.[0];
    steps.push({
      stepId: `step_work_tasks_${steps.length + 1}`,
      title: liveTask
        ? `Check verified Sponsored Task: "${liveTask.title}"`
        : 'Browse verified Earn & Work tasks in Nexus Hub',
      description: liveTask
        ? `A live sponsor-funded task is open right now (${liveTask.rewardCoins ? `${liveTask.rewardCoins} Coins` : 'verified reward'}).${skill ? ` Filter for your skill: ${skill}.` : ''}`
        : `Open EFADO Nexus Hub Earn Card & Sponsored Tasks to pick real remote/home-friendly verified tasks.${skill ? ` Highlighting skill: ${skill}.` : ''}`,
      category: 'Work/Earn',
      hubTarget: 'SPONSORED_TASKS',
      hubLabel: 'Nexus Sponsored Tasks',
      actionLabel: 'Open Earn & Tasks',
      deepLink: '/nexus-hub?view=earn',
      status: 'pending',
      coinsReward: 20,
      coinsAwarded: false,
      dayNumber: 1,
    });

    steps.push({
      stepId: `step_work_jobs_${steps.length + 1}`,
      title: 'Explore daily work-from-home & job opportunities',
      description: 'Check the EFADO Job Hub & complete your Daily Earn Card steps to grow your Coins while applying for real work.',
      category: 'Work/Earn',
      hubTarget: 'EARN_CARD',
      hubLabel: 'Daily Earn Card',
      actionLabel: 'Open Earn Card',
      deepLink: '/nexus-hub?view=feed',
      status: 'pending',
      coinsReward: 10,
      coinsAwarded: false,
      dayNumber: Math.max(2, dayCursor++),
    });
  }

  // 4. Business steps
  if (categories.includes('Business')) {
    steps.push({
      stepId: `step_biz_market_${steps.length + 1}`,
      title: 'List or review your offer in Modern Market / Ads',
      description: 'Create a clear product or service listing with price and Bonny/Nigeria delivery info to attract verified buyers.',
      category: 'Business',
      hubTarget: 'MARKET_HUB',
      hubLabel: 'Modern Market Hub',
      actionLabel: 'Open Market Hub',
      deepLink: '/market-hub',
      status: 'pending',
      coinsReward: 15,
      coinsAwarded: false,
      dayNumber: Math.max(2, dayCursor),
    });
  }

  // 5. Family steps
  if (categories.includes('Family')) {
    steps.push({
      stepId: `step_family_circle_${steps.length + 1}`,
      title: 'Share this plan with your Family Circle for support',
      description: 'Invite a trusted family member already on EFADO to follow progress and send encouragement (they can never view your wallet or PIN).',
      category: 'Family',
      hubTarget: 'CONNECT_CHAT',
      hubLabel: 'Family Circle & Connect',
      actionLabel: 'Message in Connect',
      deepLink: '/nexus-hub?view=connect',
      status: 'pending',
      coinsReward: 10,
      coinsAwarded: false,
      dayNumber: 2,
    });
  }

  // 6. Health Information (informational only — always encourages qualified care)
  if (categories.includes('Health Information')) {
    steps.push({
      stepId: `step_health_info_${steps.length + 1}`,
      title: 'Note key health reminder & consult a qualified clinic',
      description: 'EFADO shares general wellness reminders only — never medical diagnosis. Drink clean water, rest well, and visit a registered hospital or pharmacy for symptoms.',
      category: 'Health Information',
      hubTarget: 'HEALTH_INFO',
      hubLabel: 'Health Info Note',
      actionLabel: 'Read Safe Note',
      deepLink: '/intentions',
      status: 'pending',
      coinsReward: 10,
      coinsAwarded: false,
      dayNumber: 1,
    });
  }

  // 7. Faith/Encouragement
  if (categories.includes('Faith/Encouragement')) {
    steps.push({
      stepId: `step_faith_encourage_${steps.length + 1}`,
      title: 'Share a daily word of hope or prayer with loved ones',
      description: 'Take 2 quiet minutes for gratitude and encourage someone close via EFADO Connect or Moments.',
      category: 'Faith/Encouragement',
      hubTarget: 'MOMENTS',
      hubLabel: 'EFADO Moments',
      actionLabel: 'Post a Moment',
      deepLink: '/nexus-hub?view=moments',
      status: 'pending',
      coinsReward: 10,
      coinsAwarded: false,
      dayNumber: 1,
    });
  }

  // 8. Social/Nexus
  if (categories.includes('Social/Nexus') && !steps.some((s) => s.hubTarget === 'MOMENTS')) {
    steps.push({
      stepId: `step_nexus_share_${steps.length + 1}`,
      title: 'Post an update or Moment in Nexus Hub',
      description: 'Share your goal or milestone in Nexus Feed to build accountability and connect with helpers.',
      category: 'Social/Nexus',
      hubTarget: 'NEXUS_FEED',
      hubLabel: 'Nexus Feed',
      actionLabel: 'Open Nexus Feed',
      deepLink: '/nexus-hub',
      status: 'pending',
      coinsReward: 10,
      coinsAwarded: false,
      dayNumber: 2,
    });
  }

  // 9. Game (responsible leisure)
  if (categories.includes('Game')) {
    steps.push({
      stepId: `step_game_relax_${steps.length + 1}`,
      title: 'Enjoy a short, budgeted break in EFADO Game Arena',
      description: 'Set a clear time and budget limit before playing. Keep entertainment separate from essential family savings.',
      category: 'Game',
      hubTarget: 'GAME_HUB',
      hubLabel: 'Game Arena',
      actionLabel: 'Open Game Arena',
      deepLink: '/game-hub',
      status: 'pending',
      requiresConfirmation: true,
      walletSafetyNote: 'Never stake money meant for rent, food, or school fees.',
      coinsReward: 5,
      coinsAwarded: false,
      dayNumber: 2,
    });
  }

  // Default fallback step if Other
  if (steps.length === 0) {
    steps.push({
      stepId: 'step_general_1',
      title: 'Break your goal into one small action for today',
      description: 'Write the first concrete step you can finish in 20 minutes today and share it with a trusted friend on Connect if you need support.',
      category: 'Other',
      hubTarget: 'NEXUS_FEED',
      hubLabel: 'Nexus Hub',
      actionLabel: 'Open Nexus Hub',
      deepLink: '/nexus-hub',
      status: 'pending',
      coinsReward: 10,
      coinsAwarded: false,
      dayNumber: 1,
    });
  }

  // Build up to 3 simple clarifying questions ONLY if critical info is missing
  const clarifyingQuestions: ClarifyingQuestion[] = [];
  if ((categories.includes('Money/Wallet') || categories.includes('Business') || categories.includes('Education')) && !budgetNaira && !ans.budgetNaira) {
    clarifyingQuestions.push({
      id: 'q_budget',
      question: detectedLanguage === 'pidgin'
        ? 'How much money (₦) you get ready for this plan right now?'
        : 'What budget (in ₦) do you have set aside for this goal?',
      placeholder: 'e.g. ₦5,000',
      field: 'budgetNaira',
    });
  }
  if (!targetDate && !ans.targetDate) {
    clarifyingQuestions.push({
      id: 'q_date',
      question: detectedLanguage === 'pidgin'
        ? 'When you wan finish or reach this goal?'
        : 'When is your target date for this goal?',
      placeholder: 'e.g. Next month or 2027-05-01',
      field: 'targetDate',
    });
  }
  if (categories.includes('Education') && !examType && !ans.examType) {
    clarifyingQuestions.push({
      id: 'q_exam',
      question: detectedLanguage === 'pidgin'
        ? 'Which exam or class be the focus (WAEC, JAMB, NECO, or Secondary)?'
        : 'Which exam or class level is this for (WAEC, JAMB, NECO, or other)?',
      placeholder: 'e.g. WAEC',
      field: 'examType',
    });
  } else if (categories.includes('Work/Earn') && !skill && !ans.skill && clarifyingQuestions.length < 3) {
    clarifyingQuestions.push({
      id: 'q_skill',
      question: detectedLanguage === 'pidgin'
        ? 'Which skill or kind of work you sabi do from house?'
        : 'What skill or type of home-based work do you prefer?',
      placeholder: 'e.g. Phone sales, typing, social media, baking',
      field: 'skill',
    });
  }

  const summaryParts = [
    `Categories: ${categories.join(', ')}`,
    budgetNaira ? `Budget Proposal: ₦${budgetNaira.toLocaleString('en-NG')}` : '',
    examType ? `Exam: ${examType}` : '',
    targetDate ? `Target: ${targetDate}` : '',
  ].filter(Boolean);

  const encouragement =
    detectedLanguage === 'pidgin'
      ? 'No panic at all — step by step, you go reach this goal! Start with today own first.'
      : 'Small, steady steps win big. Complete Step 1 today and EFADO will walk with you every step of the way.';

  return {
    categories,
    detectedLanguage,
    budgetNaira,
    targetDate,
    examType,
    summary: summaryParts.join(' • '),
    encouragement,
    clarifyingQuestions: clarifyingQuestions.slice(0, 3),
    steps,
  };
}
