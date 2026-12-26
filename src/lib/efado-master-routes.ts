import crypto from 'crypto';
import type express from 'express';
import { getServerDb } from './server-firestore.js';
import { verifyBearerUser } from './wallet-security.js';
import { verifyAnyBossAdminRequest } from './boss-admin-session-registry.js';
import { isIntentionEngineEnabled, isMasterApiEnabled } from './efado-feature-flags.js';
import {
  executeMasterGateway,
  getMasterGatewayStatsToday,
  type MasterGatewayRequest,
} from './efado-master-gateway.js';
import {
  buildDeterministicIntentionPlan,
  classifyIntentionCategories,
  normalizeLagosDateKey,
  type IntentionCategory,
  type IntentionStep,
} from './efado-intention-rules.js';
import { creditCoinsServerSide } from './nexus-growth-routes.js';

const ADMIN_EMAILS = new Set([
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
]);

function safeId(raw: unknown, maxLen = 96): string {
  return String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9._@-]/g, '')
    .slice(0, maxLen);
}

function safeText(raw: unknown, maxLen = 1200): string {
  return String(raw || '').trim().slice(0, maxLen);
}

function safeHttpsOrEmpty(raw: unknown): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString().slice(0, 600);
  } catch {
    return '';
  }
  return '';
}

async function resolveAdmin(req: express.Request): Promise<{ email: string } | null> {
  const boss = await verifyAnyBossAdminRequest(req, false).catch(() => null);
  if (boss?.email) return { email: boss.email };
  const bearer = await verifyBearerUser(req).catch(() => null);
  if (bearer?.email && ADMIN_EMAILS.has(bearer.email.toLowerCase())) {
    return { email: bearer.email };
  }
  return null;
}

async function resolveUser(
  req: express.Request
): Promise<{ uid: string; email?: string; name?: string } | null> {
  const bearer = await verifyBearerUser(req).catch(() => null);
  if (bearer?.uid) {
    return { uid: bearer.uid, email: bearer.email, name: bearer.name };
  }
  return null;
}

async function fetchLiveSponsoredTasksPreview(): Promise<
  Array<{ id: string; title: string; rewardCoins?: number }>
> {
  try {
    const db = getServerDb();
    const snap = await db.collection('sponsored_tasks').get();
    const active: Array<{ id: string; title: string; rewardCoins?: number }> = [];
    for (const d of snap?.docs || []) {
      const row = d.data ? d.data() : {};
      if (row.active === false || row.status === 'closed' || row.status === 'paused') continue;
      if (row.remainingSlots !== undefined && Number(row.remainingSlots) <= 0) continue;
      const title = String(row.title || row.name || '').trim();
      if (!title) continue;
      active.push({
        id: String(d.id),
        title: title.slice(0, 120),
        rewardCoins: Number(row.rewardCoins || row.coinsReward || 0) || undefined,
      });
      if (active.length >= 3) break;
    }
    return active;
  } catch {
    return [];
  }
}

export function sanitizeIntentionForSharedView(doc: Record<string, any>) {
  // Strictly strips any private/personal fields when viewed by Family Circle members.
  return {
    id: doc.id,
    ownerName: String(doc.ownerName || 'EFADO Family Member'),
    originalText: String(doc.originalText || ''),
    inputLanguage: String(doc.inputLanguage || 'english'),
    categories: Array.isArray(doc.categories) ? doc.categories : [],
    targetDate: doc.targetDate || null,
    summary: String(doc.summary || ''),
    encouragement: String(doc.encouragement || ''),
    progressPercent: Number(doc.progressPercent || 0),
    status: String(doc.status || 'active'),
    steps: Array.isArray(doc.steps)
      ? doc.steps.map((s: any) => ({
          stepId: s.stepId,
          title: s.title,
          description: s.description,
          category: s.category,
          hubTarget: s.hubTarget,
          hubLabel: s.hubLabel,
          actionLabel: s.actionLabel,
          deepLink: s.deepLink,
          status: s.status,
          dayNumber: s.dayNumber || 1,
          completedAtIso: s.completedAtIso || null,
        }))
      : [],
    encouragements: Array.isArray(doc.encouragements) ? doc.encouragements.slice(-20) : [],
    isOwner: false,
    sharedWithCount: Array.isArray(doc.sharedWith) ? doc.sharedWith.length : 0,
    dateLagos: doc.dateLagos || '',
    createdAtIso: doc.createdAtIso || '',
    updatedAtIso: doc.updatedAtIso || '',
  };
}

function computeProgressPercent(steps: IntentionStep[]): number {
  if (!Array.isArray(steps) || steps.length === 0) return 0;
  const done = steps.filter((s) => s.status === 'completed').length;
  return Math.round((done / steps.length) * 100);
}

/**
 * Core intention creator used by both /create and offline /sync-queue.
 * Strictly idempotent via clientRequestId so retries never duplicate plans.
 * NEVER debits or touches user wallet balance.
 */
export async function createIntentionCore(params: {
  userId: string;
  userName?: string;
  userEmail?: string;
  originalText: string;
  inputMode?: 'text' | 'voice';
  inputLanguage?: string;
  clientRequestId?: string;
  answers?: Record<string, string>;
  forceDisablePrimaryGemini?: boolean;
}) {
  const db = getServerDb();
  const safeUid = safeId(params.userId, 80);
  const text = safeText(params.originalText, 1200);
  if (text.length < 3) {
    throw new Error('Please write or speak at least a short goal.');
  }

  const clientReqKey = params.clientRequestId
    ? `idem_${crypto.createHash('sha256').update(`${safeUid}:${params.clientRequestId}`).digest('hex').slice(0, 32)}`
    : '';

  // Idempotency check for offline/queued retries
  if (clientReqKey) {
    const idemRef = db.collection('efado_intention_idempotency').doc(clientReqKey);
    const idemSnap = await idemRef.get().catch(() => null);
    if (idemSnap?.exists) {
      const existingId = String(idemSnap.data()?.intentionId || '');
      if (existingId) {
        const existingDoc = await db.collection('efado_intentions').doc(existingId).get().catch(() => null);
        if (existingDoc?.exists) {
          return {
            deduplicated: true,
            intention: { id: existingDoc.id, ...(existingDoc.data() || {}), isOwner: true },
          };
        }
      }
    }
  }

  const liveTasks = await fetchLiveSponsoredTasksPreview();
  const deterministic = buildDeterministicIntentionPlan(text, {
    answers: params.answers,
    liveSponsoredTasks: liveTasks,
  });

  // Route through Master API Gateway for richer encouragement/summary (automatic fallback to deterministic)
  const gatewayRes = await executeMasterGateway(
    {
      userId: safeUid,
      hub: deterministic.categories[0]?.toUpperCase().replace(/[^A-Z]/g, '_') || 'INTENTION',
      taskType: 'intention_plan',
      language: params.inputLanguage || deterministic.detectedLanguage,
      complexity: deterministic.categories.length >= 2 ? 'complex' : 'fast',
      jsonMode: true,
      cacheable: true,
      systemInstruction:
        'You are the EFADO Intention Engine for African families in Nigeria (understands English and Nigerian Pidgin). Return ONLY valid JSON with keys: {"summary": string (max 160 chars), "encouragement": string (warm, practical Nigerian encouragement max 180 chars), "stepTips": string[] (one concise tip per step, matching step count)}. Never promise automatic wallet debits or medical diagnosis.',
      prompt: `User intention (${deterministic.detectedLanguage}): "${text}"\nCategories: ${deterministic.categories.join(', ')}\nSteps: ${deterministic.steps.map((s) => s.title).join(' | ')}`,
      localFallback: () => ({
        summary: deterministic.summary,
        encouragement: deterministic.encouragement,
        stepTips: [],
      }),
    },
    { forceDisablePrimaryGemini: params.forceDisablePrimaryGemini }
  );

  let finalSummary = deterministic.summary;
  let finalEncouragement = deterministic.encouragement;
  if (gatewayRes.ok && gatewayRes.outputText) {
    try {
      const cleaned = gatewayRes.outputText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned);
      if (parsed?.summary && typeof parsed.summary === 'string') {
        finalSummary = parsed.summary.trim().slice(0, 220);
      }
      if (parsed?.encouragement && typeof parsed.encouragement === 'string') {
        finalEncouragement = parsed.encouragement.trim().slice(0, 260);
      }
      if (Array.isArray(parsed?.stepTips)) {
        deterministic.steps = deterministic.steps.map((step, idx) => {
          const tip = parsed.stepTips[idx];
          if (typeof tip === 'string' && tip.trim().length > 5 && tip.trim().length < 220) {
            return { ...step, description: `${step.description} Tip: ${tip.trim()}` };
          }
          return step;
        });
      }
    } catch {
      // Keep deterministic plan intact
    }
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const dateLagos = normalizeLagosDateKey(nowMs);
  const intentionId = `int_${nowMs}_${crypto.randomBytes(4).toString('hex')}`;

  const docData = {
    id: intentionId,
    userId: safeUid,
    ownerName: safeText(params.userName || params.userEmail?.split('@')[0] || 'EFADO Member', 80),
    originalText: text,
    inputMode: params.inputMode === 'voice' ? 'voice' : 'text',
    inputLanguage: safeText(params.inputLanguage || deterministic.detectedLanguage, 20),
    categories: deterministic.categories,
    budgetNaira: deterministic.budgetNaira,
    targetDate: deterministic.targetDate,
    examType: deterministic.examType,
    summary: finalSummary,
    encouragement: finalEncouragement,
    clarifyingQuestions: deterministic.clarifyingQuestions,
    clarifyingAnswers: params.answers || {},
    steps: deterministic.steps,
    progressPercent: 0,
    status: 'active',
    sharedWith: [] as string[],
    sharedWithEmails: [] as string[],
    encouragements: [] as Array<{ fromName: string; fromUserId: string; message: string; createdAtIso: string }>,
    providerUsed: gatewayRes.providerUsed || 'efado_rule_engine',
    fallbackUsed: Boolean(gatewayRes.fallbackUsed),
    cacheHit: Boolean(gatewayRes.cacheHit),
    clientRequestId: params.clientRequestId ? safeText(params.clientRequestId, 80) : '',
    dateLagos,
    createdAtMs: nowMs,
    createdAtIso: nowIso,
    updatedAtMs: nowMs,
    updatedAtIso: nowIso,
  };

  await db.collection('efado_intentions').doc(intentionId).set(docData);
  if (clientReqKey) {
    await db.collection('efado_intention_idempotency').doc(clientReqKey).set({
      intentionId,
      userId: safeUid,
      createdAtMs: nowMs,
    });
  }

  return {
    deduplicated: false,
    intention: { ...docData, isOwner: true },
    gatewayMeta: {
      providerUsed: gatewayRes.providerUsed,
      modelUsed: gatewayRes.modelUsed,
      fallbackUsed: gatewayRes.fallbackUsed,
      cacheHit: gatewayRes.cacheHit,
    },
  };
}

export async function getIntentionAdminStatsToday() {
  const dateLagos = normalizeLagosDateKey();
  const db = getServerDb();
  const [intSnap, masterStats, proofSnap] = await Promise.all([
    db.collection('efado_intentions').get().catch(() => null),
    getMasterGatewayStatsToday().catch(() => ({
      dateLagos,
      masterApiEnabled: isMasterApiEnabled(),
      totalCallsToday: 0,
      successCallsToday: 0,
      failuresToday: 0,
      fallbackCountToday: 0,
      cacheHitsToday: 0,
      providersBreakdown: {},
      configuredSecondaryProviders: [],
    })),
    db.collection('efado_proof_of_help').get().catch(() => null),
  ]);

  let intentionsCreatedToday = 0;
  let completedStepsToday = 0;
  let activePlans = 0;
  let totalCompletedPlans = 0;
  const categoryCounts: Record<string, number> = {};

  for (const d of intSnap?.docs || []) {
    const row = d.data ? d.data() : {};
    if (row.dateLagos === dateLagos) intentionsCreatedToday += 1;
    if (row.status === 'active') activePlans += 1;
    if (row.status === 'completed') totalCompletedPlans += 1;
    const cats = Array.isArray(row.categories) ? row.categories : [];
    for (const c of cats) {
      const k = String(c);
      categoryCounts[k] = (categoryCounts[k] || 0) + 1;
    }
    const steps = Array.isArray(row.steps) ? row.steps : [];
    for (const s of steps) {
      if (s?.status === 'completed' && String(s.completedAtIso || '').startsWith(dateLagos)) {
        completedStepsToday += 1;
      }
    }
  }

  const topCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([category, count]) => ({ category, count }));

  return {
    dateLagos,
    masterApiEnabled: isMasterApiEnabled(),
    intentionEngineEnabled: isIntentionEngineEnabled(),
    intentionsCreatedToday,
    completedStepsToday,
    activePlans,
    totalCompletedPlans,
    proofOfHelpCount: proofSnap?.docs?.length || 0,
    topCategories,
    masterApi: masterStats,
  };
}

export function registerEfadoMasterRoutes(app: express.Express): void {
  // 1. Public feature-flag status (never leaks keys or secrets)
  app.get('/api/efado/master/status', (_req, res) => {
    res.json({
      success: true,
      masterApiEnabled: isMasterApiEnabled(),
      intentionEngineEnabled: isIntentionEngineEnabled(),
      dateLagos: normalizeLagosDateKey(),
    });
  });

  // 2. Central Master API Gateway route (authenticated)
  app.post('/api/efado/master/route', async (req, res) => {
    try {
      if (!isMasterApiEnabled()) {
        return res.status(503).json({
          success: false,
          disabled: true,
          error: 'EFADO Master API Gateway is currently turned off.',
        });
      }
      const user = await resolveUser(req);
      if (!user) {
        return res.status(401).json({ success: false, error: 'Please sign in first.' });
      }
      const prompt = safeText(req.body?.prompt, 4000);
      if (!prompt) {
        return res.status(400).json({ success: false, error: 'Prompt text is required.' });
      }
      const hub = safeText(req.body?.hub || 'GENERAL', 40).toUpperCase();
      const taskType = (['classify', 'intention_plan', 'short_reply', 'complex_reasoning', 'route_query'].includes(
        String(req.body?.taskType)
      )
        ? String(req.body.taskType)
        : 'route_query') as MasterGatewayRequest['taskType'];

      const detectedCategories: IntentionCategory[] = classifyIntentionCategories(prompt);
      const result = await executeMasterGateway({
        userId: user.uid,
        hub: hub === 'AUTO' ? detectedCategories[0] : hub,
        taskType,
        prompt,
        language: safeText(req.body?.language || 'english', 20),
        complexity: req.body?.complexity === 'complex' ? 'complex' : 'fast',
        cacheable: req.body?.cacheable !== false,
        systemInstruction:
          'You are the EFADO Master Assistant for Nigerian and African families. Be practical, concise, respectful, and never claim to move wallet money or give medical diagnoses.',
        localFallback: () =>
          JSON.stringify({
            categories: detectedCategories,
            note: 'Routed safely through EFADO offline planner while AI provider cools down.',
          }),
      });

      if (result.rateLimited) {
        return res.status(429).json({ success: false, ...result });
      }
      return res.json({
        success: result.ok,
        routedHub: hub === 'AUTO' ? detectedCategories[0] : hub,
        categories: detectedCategories,
        ...result,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || 'Master Gateway error.',
      });
    }
  });

  // 3. Master API Admin read-only stats
  app.get('/api/efado/master/admin-stats', async (req, res) => {
    try {
      const admin = await resolveAdmin(req);
      if (!admin) {
        return res.status(403).json({ success: false, error: 'Admin access required.' });
      }
      const stats = await getMasterGatewayStatsToday();
      return res.json({ success: true, stats });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to load Master API stats.' });
    }
  });

  // 4. Create Intention Plan (text or voice transcript, multi-Hub, idempotent, zero auto-debit)
  app.post('/api/efado/intention/create', async (req, res) => {
    try {
      if (!isIntentionEngineEnabled()) {
        return res.status(503).json({
          success: false,
          disabled: true,
          error: 'EFADO Intention Engine is currently paused by feature flag.',
        });
      }
      const user = await resolveUser(req);
      if (!user) {
        return res.status(401).json({ success: false, error: 'Please sign in to create an intention plan.' });
      }

      const result = await createIntentionCore({
        userId: user.uid,
        userName: user.name,
        userEmail: user.email,
        originalText: String(req.body?.text || req.body?.originalText || ''),
        inputMode: req.body?.inputMode === 'voice' ? 'voice' : 'text',
        inputLanguage: safeText(req.body?.language || '', 20),
        clientRequestId: safeText(req.body?.clientRequestId || '', 80),
        answers: req.body?.answers && typeof req.body.answers === 'object' ? req.body.answers : undefined,
      });

      return res.json({ success: true, ...result });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: err?.message || 'Could not create intention plan.',
      });
    }
  });

  // 5. List caller's own intentions + Family Circle shared plans (private fields stripped)
  app.get('/api/efado/intention/list', async (req, res) => {
    try {
      if (!isIntentionEngineEnabled()) {
        return res.json({ success: true, disabled: true, intentions: [], sharedIntentions: [] });
      }
      const user = await resolveUser(req);
      if (!user) {
        return res.status(401).json({ success: false, error: 'Please sign in to view intentions.' });
      }
      const db = getServerDb();
      const userEmailLower = String(user.email || '').toLowerCase().trim();
      const [ownSnap, allSnap] = await Promise.all([
        db.collection('efado_intentions').where('userId', '==', user.uid).get(),
        db.collection('efado_intentions').get().catch(() => null),
      ]);

      const intentions = (ownSnap?.docs || [])
        .map((d: any) => ({ id: d.id, ...(d.data ? d.data() : {}), isOwner: true }))
        .sort((a: any, b: any) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0))
        .slice(0, 30);

      const sharedIntentions: any[] = [];
      for (const d of allSnap?.docs || []) {
        const row = d.data ? d.data() : {};
        if (row.userId === user.uid) continue;
        const sharedUids = Array.isArray(row.sharedWith) ? row.sharedWith : [];
        const sharedEmails = Array.isArray(row.sharedWithEmails)
          ? row.sharedWithEmails.map((e: string) => String(e).toLowerCase())
          : [];
        if (sharedUids.includes(user.uid) || (userEmailLower && sharedEmails.includes(userEmailLower))) {
          sharedIntentions.push(sanitizeIntentionForSharedView({ id: d.id, ...row }));
        }
      }
      sharedIntentions.sort((a, b) => Number(Date.parse(b.updatedAtIso || '') || 0) - Number(Date.parse(a.updatedAtIso || '') || 0));

      return res.json({
        success: true,
        intentions,
        sharedIntentions: sharedIntentions.slice(0, 20),
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to load intentions.' });
    }
  });

  // 6. Answer clarifying questions (refines existing intention plan safely)
  app.post('/api/efado/intention/answer', async (req, res) => {
    try {
      if (!isIntentionEngineEnabled()) {
        return res.status(503).json({ success: false, disabled: true, error: 'Intention Engine is paused.' });
      }
      const user = await resolveUser(req);
      if (!user) return res.status(401).json({ success: false, error: 'Unauthorized' });

      const intentionId = safeId(req.body?.intentionId);
      const answers = req.body?.answers && typeof req.body.answers === 'object' ? req.body.answers : {};
      const db = getServerDb();
      const ref = db.collection('efado_intentions').doc(intentionId);
      const snap = await ref.get();
      if (!snap?.exists) return res.status(404).json({ success: false, error: 'Intention not found.' });
      const existing = snap.data() || {};
      if (existing.userId !== user.uid) {
        return res.status(403).json({ success: false, error: 'Only the plan owner can update answers.' });
      }

      const mergedAnswers = { ...(existing.clarifyingAnswers || {}), ...answers };
      const liveTasks = await fetchLiveSponsoredTasksPreview();
      const refined = buildDeterministicIntentionPlan(existing.originalText, {
        answers: mergedAnswers,
        liveSponsoredTasks: liveTasks,
      });

      // Preserve completion status on steps whose hubTarget already completed
      const oldSteps: IntentionStep[] = Array.isArray(existing.steps) ? existing.steps : [];
      const mergedSteps = refined.steps.map((s) => {
        const match = oldSteps.find((o) => o.stepId === s.stepId || (o.hubTarget === s.hubTarget && o.status === 'completed'));
        if (match && match.status === 'completed') {
          return {
            ...s,
            status: 'completed' as const,
            coinsAwarded: match.coinsAwarded,
            coinsAwardedAtIso: match.coinsAwardedAtIso,
            completedAtIso: match.completedAtIso,
            proofNote: match.proofNote,
          };
        }
        return s;
      });

      const nowMs = Date.now();
      const progressPercent = computeProgressPercent(mergedSteps);
      const updatePayload = {
        budgetNaira: refined.budgetNaira,
        targetDate: refined.targetDate,
        examType: refined.examType,
        summary: refined.summary,
        clarifyingQuestions: refined.clarifyingQuestions,
        clarifyingAnswers: mergedAnswers,
        steps: mergedSteps,
        progressPercent,
        status: progressPercent === 100 ? 'completed' : 'active',
        updatedAtMs: nowMs,
        updatedAtIso: new Date(nowMs).toISOString(),
      };
      await ref.set(updatePayload, { merge: true });
      return res.json({ success: true, intention: { ...existing, ...updatePayload, id: intentionId, isOwner: true } });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: err?.message || 'Could not update answers.' });
    }
  });

  // 7. Complete an action step + award existing EFADO Coins ONCE ONLY + record Proof of Help
  app.post('/api/efado/intention/step-complete', async (req, res) => {
    try {
      if (!isIntentionEngineEnabled()) {
        return res.status(503).json({ success: false, disabled: true, error: 'Intention Engine is paused.' });
      }
      const user = await resolveUser(req);
      if (!user) return res.status(401).json({ success: false, error: 'Unauthorized' });

      const intentionId = safeId(req.body?.intentionId);
      const stepId = safeId(req.body?.stepId);
      const proofNote = safeText(req.body?.proofNote || '', 400);
      const proofUrl = safeHttpsOrEmpty(req.body?.proofUrl);
      const helperUserId = safeId(req.body?.helperUserId || '', 80);

      if (!intentionId || !stepId) {
        return res.status(400).json({ success: false, error: 'intentionId and stepId are required.' });
      }

      const db = getServerDb();
      const ref = db.collection('efado_intentions').doc(intentionId);
      const snap = await ref.get();
      if (!snap?.exists) return res.status(404).json({ success: false, error: 'Intention not found.' });
      const doc = snap.data() || {};
      if (doc.userId !== user.uid) {
        return res.status(403).json({ success: false, error: 'Only the plan owner can complete steps.' });
      }

      const steps: IntentionStep[] = Array.isArray(doc.steps) ? [...doc.steps] : [];
      const idx = steps.findIndex((s) => s.stepId === stepId);
      if (idx === -1) return res.status(404).json({ success: false, error: 'Step not found.' });

      const targetStep = { ...steps[idx] };
      const alreadyCompleted = targetStep.status === 'completed';
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();

      let coinsAwardedNow = 0;
      let coinsReason = 'ALREADY_AWARDED';

      // Reuse existing EFADO Coins wallet system strictly ONCE per step via deterministic historyId!
      if (!targetStep.coinsAwarded && Number(targetStep.coinsReward || 0) > 0) {
        const coinRes = await creditCoinsServerSide({
          userId: user.uid,
          amount: Number(targetStep.coinsReward || 0),
          category: 'intention_step',
          label: `Intention Step: ${targetStep.title.slice(0, 60)}`,
          pending: true,
          referenceId: `${intentionId}:${stepId}`,
          historyId: `intention_${intentionId}_${stepId}`,
          meta: { displayName: user.name },
        });
        if (coinRes.credited) {
          coinsAwardedNow = coinRes.amount;
          coinsReason = 'CREDITED';
          targetStep.coinsAwarded = true;
          targetStep.coinsAwardedAtIso = nowIso;
        } else {
          coinsReason = coinRes.reason || 'SKIPPED';
          if (coinRes.reason === 'ALREADY_AWARDED') {
            targetStep.coinsAwarded = true;
          }
        }
      }

      targetStep.status = 'completed';
      if (!alreadyCompleted) targetStep.completedAtIso = nowIso;
      if (proofNote) targetStep.proofNote = proofNote;
      if (proofUrl) targetStep.proofUrl = proofUrl;
      if (helperUserId && helperUserId !== user.uid) targetStep.helperUserId = helperUserId;
      steps[idx] = targetStep;

      const progressPercent = computeProgressPercent(steps);
      const nextStatus = progressPercent === 100 ? 'completed' : 'active';

      await ref.set(
        {
          steps,
          progressPercent,
          status: nextStatus,
          updatedAtMs: nowMs,
          updatedAtIso: nowIso,
        },
        { merge: true }
      );

      // Record Proof of Help foundation (separate collection, never alters Nexus ranking yet!)
      let proofOfHelpRecorded = false;
      if (helperUserId && helperUserId !== user.uid && !alreadyCompleted) {
        const proofId = `poh_${intentionId}_${stepId}`;
        await db.collection('efado_proof_of_help').doc(proofId).set({
          proofId,
          intentionId,
          stepId,
          ownerUserId: user.uid,
          helperUserId,
          category: targetStep.category,
          note: proofNote || `Helped complete: ${targetStep.title}`,
          verified: true,
          dateLagos: normalizeLagosDateKey(nowMs),
          createdAtMs: nowMs,
          createdAtIso: nowIso,
        });
        proofOfHelpRecorded = true;
      }

      return res.json({
        success: true,
        alreadyCompleted,
        coinsAwardedNow,
        coinsReason,
        proofOfHelpRecorded,
        intention: {
          ...doc,
          id: intentionId,
          steps,
          progressPercent,
          status: nextStatus,
          updatedAtIso: nowIso,
          isOwner: true,
        },
      });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: err?.message || 'Failed to complete step.' });
    }
  });

  // 8. Family Circle Sharing (view progress & encourage ONLY — zero wallet/PIN/private data!)
  app.post('/api/efado/intention/share', async (req, res) => {
    try {
      const user = await resolveUser(req);
      if (!user) return res.status(401).json({ success: false, error: 'Unauthorized' });

      const intentionId = safeId(req.body?.intentionId);
      const memberIdentifier = safeText(req.body?.memberEmailOrId || req.body?.member || '', 120);
      if (!intentionId || !memberIdentifier) {
        return res.status(400).json({ success: false, error: 'intentionId and family member email or UID required.' });
      }

      const db = getServerDb();
      const ref = db.collection('efado_intentions').doc(intentionId);
      const snap = await ref.get();
      if (!snap?.exists) return res.status(404).json({ success: false, error: 'Intention not found.' });
      const doc = snap.data() || {};
      if (doc.userId !== user.uid) {
        return res.status(403).json({ success: false, error: 'Only the owner can share this plan.' });
      }

      const sharedWith: string[] = Array.isArray(doc.sharedWith) ? [...doc.sharedWith] : [];
      const sharedWithEmails: string[] = Array.isArray(doc.sharedWithEmails) ? [...doc.sharedWithEmails] : [];

      if (memberIdentifier.includes('@')) {
        const lower = memberIdentifier.toLowerCase();
        if (!sharedWithEmails.includes(lower)) sharedWithEmails.push(lower);
      } else {
        const cleanUid = safeId(memberIdentifier, 80);
        if (cleanUid && cleanUid !== user.uid && !sharedWith.includes(cleanUid)) {
          sharedWith.push(cleanUid);
        }
      }

      const nowMs = Date.now();
      await ref.set(
        {
          sharedWith: sharedWith.slice(0, 15),
          sharedWithEmails: sharedWithEmails.slice(0, 15),
          updatedAtMs: nowMs,
          updatedAtIso: new Date(nowMs).toISOString(),
        },
        { merge: true }
      );

      return res.json({
        success: true,
        sharedWithCount: sharedWith.length + sharedWithEmails.length,
        privacyNote: 'Family Circle can view progress and send encouragement only — never your wallet, PIN, or private data.',
      });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: err?.message || 'Could not share plan.' });
    }
  });

  // 9. Family Circle encouragement message
  app.post('/api/efado/intention/encourage', async (req, res) => {
    try {
      const user = await resolveUser(req);
      if (!user) return res.status(401).json({ success: false, error: 'Unauthorized' });

      const intentionId = safeId(req.body?.intentionId);
      const message = safeText(req.body?.message || '', 280);
      if (!intentionId || message.length < 2) {
        return res.status(400).json({ success: false, error: 'Encouragement message is required.' });
      }

      const db = getServerDb();
      const ref = db.collection('efado_intentions').doc(intentionId);
      const snap = await ref.get();
      if (!snap?.exists) return res.status(404).json({ success: false, error: 'Intention not found.' });
      const doc = snap.data() || {};

      const emailLower = String(user.email || '').toLowerCase();
      const isAllowed =
        doc.userId === user.uid ||
        (Array.isArray(doc.sharedWith) && doc.sharedWith.includes(user.uid)) ||
        (emailLower &&
          Array.isArray(doc.sharedWithEmails) &&
          doc.sharedWithEmails.map((e: string) => String(e).toLowerCase()).includes(emailLower));

      if (!isAllowed) {
        return res.status(403).json({ success: false, error: 'You are not part of this Family Circle.' });
      }

      const encouragements = Array.isArray(doc.encouragements) ? [...doc.encouragements] : [];
      encouragements.push({
        fromUserId: user.uid,
        fromName: safeText(user.name || user.email?.split('@')[0] || 'Family Member', 60),
        message,
        createdAtIso: new Date().toISOString(),
      });

      const nowMs = Date.now();
      await ref.set(
        {
          encouragements: encouragements.slice(-25),
          updatedAtMs: nowMs,
          updatedAtIso: new Date(nowMs).toISOString(),
        },
        { merge: true }
      );

      return res.json({ success: true, encouragements: encouragements.slice(-25) });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: err?.message || 'Could not send encouragement.' });
    }
  });

  // 10. Sync offline/queued intentions safely with clientRequestId deduplication
  app.post('/api/efado/intention/sync-queue', async (req, res) => {
    try {
      if (!isIntentionEngineEnabled()) {
        return res.status(503).json({ success: false, disabled: true, error: 'Intention Engine is paused.' });
      }
      const user = await resolveUser(req);
      if (!user) return res.status(401).json({ success: false, error: 'Unauthorized' });

      const items = Array.isArray(req.body?.items) ? req.body.items.slice(0, 10) : [];
      const results: any[] = [];
      for (const item of items) {
        try {
          const r = await createIntentionCore({
            userId: user.uid,
            userName: user.name,
            userEmail: user.email,
            originalText: String(item?.text || item?.originalText || ''),
            inputMode: item?.inputMode === 'voice' ? 'voice' : 'text',
            inputLanguage: safeText(item?.language || '', 20),
            clientRequestId: safeText(item?.clientRequestId || '', 80),
          });
          results.push({ ok: true, clientRequestId: item?.clientRequestId || '', deduplicated: r.deduplicated, id: r.intention.id });
        } catch (err: any) {
          results.push({ ok: false, clientRequestId: item?.clientRequestId || '', error: err?.message || 'Skipped' });
        }
      }
      return res.json({ success: true, results });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: err?.message || 'Queue sync failed.' });
    }
  });

  // 11. Read-only Admin View stats (NO debit or plan mutation controls!)
  app.get('/api/efado/intention/admin-stats', async (req, res) => {
    try {
      const admin = await resolveAdmin(req);
      if (!admin) {
        return res.status(403).json({ success: false, error: 'Admin access required.' });
      }
      const stats = await getIntentionAdminStatsToday();
      return res.json({ success: true, stats });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || 'Failed to load intention stats.' });
    }
  });
}
