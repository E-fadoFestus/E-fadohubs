import {
  db,
  auth,
  storage,
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  increment,
  onSnapshot,
  serverTimestamp,
  storageRef,
  uploadBytesResumable,
  getDownloadURL,
} from '../firebase';
import { arrayUnion, arrayRemove, DocumentSnapshot } from 'firebase/firestore';

export type NexusLanguageCode =
  | 'english'
  | 'pidgin'
  | 'yoruba'
  | 'igbo'
  | 'hausa'
  | 'french'
  | 'spanish'
  | 'arabic'
  | 'portuguese';
import { getBackendUrl } from '../config/backend';
import { UserProfile } from '../types';
import {
  ReactionKey,
  normalizeEfadoPhone,
  toWhatsAppDialDigits,
  fileToSafeDataUrl,
} from '../components/nexus/nexusTypes';
import {
  lookupEfadoLocalDictionary,
  makeTranslationCacheDocId,
  normalizeTranslationText,
} from '../lib/efado-local-dictionary';
import { reportEarnActionSilent } from './efadoGrowthApi';

export const AI_RESTING_MESSAGE =
  'AI is resting, free limit reached. Your original is saved in Vault, will translate when quota returns. Tap to retry.';
export const TRANSLATION_UNAVAILABLE_MESSAGE = 'Translation unavailable, sent as original';
export const USER_DAILY_LIMIT_MESSAGE =
  'Free AI limit finished for today, message will send as original. Common phrases will still translate. Try tomorrow.';

export type TranslationSource = 'same_language' | 'local_dictionary' | 'cache' | 'gemini';

async function getFirestoreCachedTranslation(
  fromLang: string,
  targetLang: NexusLanguageCode,
  text: string
): Promise<string | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  const normFrom = String(fromLang || 'auto').toLowerCase().trim() || 'auto';
  const ids = [makeTranslationCacheDocId(normFrom, targetLang, text)];
  if (normFrom !== 'auto') ids.push(makeTranslationCacheDocId('auto', targetLang, text));
  for (const cacheId of ids) {
    try {
      const snap = await getDoc(doc(db, 'efado_translation_cache', cacheId));
      if (snap.exists()) {
        const data = snap.data() || {};
        const translatedText = String(data.translatedText || '').trim();
        if (translatedText) {
          setLocalCachedTranslation(targetLang, text, translatedText);
          return translatedText;
        }
      }
    } catch {
      // Non-blocking
    }
  }
  return null;
}

async function saveFirestoreCachedTranslation(
  fromLang: string,
  targetLang: NexusLanguageCode,
  originalText: string,
  translatedText: string,
  model = 'gemini-3.5-flash-lite'
): Promise<void> {
  setLocalCachedTranslation(targetLang, originalText, translatedText);
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  const normFrom = String(fromLang || 'auto').toLowerCase().trim() || 'auto';
  const cacheId = makeTranslationCacheDocId(normFrom, targetLang, originalText);
  const nowIso = new Date().toISOString();
  try {
    await setDoc(
      doc(db, 'efado_translation_cache', cacheId),
      {
        originalText: originalText.slice(0, 3000),
        normalizedText: normalizeTranslationText(originalText).slice(0, 3000),
        fromLanguage: normFrom,
        toLanguage: targetLang,
        translatedText: translatedText.slice(0, 5000),
        createdAtIso: nowIso,
        lastUsedAtIso: nowIso,
        createdAt: serverTimestamp(),
        neverExpires: true,
        provider: 'gemini',
        model,
        hitCount: 1,
      },
      { merge: true }
    );
  } catch {
    // Non-blocking
  }
}

const TX_LOCAL_CACHE_KEY = 'efado_nexus_tx_cache_v1';
const TX_LOCAL_CACHE_MAX = 500;
let memoryTxCache: Record<string, string> | null = null;

function normTxCacheKey(lang: NexusLanguageCode, text: string): string {
  return `${lang}::${text.replace(/\s+/g, ' ').trim().toLowerCase()}`;
}

function loadTxCache(): Record<string, string> {
  if (memoryTxCache) return memoryTxCache;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(TX_LOCAL_CACHE_KEY) : null;
    memoryTxCache = raw ? JSON.parse(raw) : {};
  } catch {
    memoryTxCache = {};
  }
  return memoryTxCache!;
}

export function getLocalCachedTranslation(lang: NexusLanguageCode, text: string): string | null {
  const cache = loadTxCache();
  return cache[normTxCacheKey(lang, text)] || null;
}

export function setLocalCachedTranslation(lang: NexusLanguageCode, text: string, translated: string): void {
  const cache = loadTxCache();
  const key = normTxCacheKey(lang, text);
  if (key in cache) delete cache[key];
  cache[key] = translated;
  const keys = Object.keys(cache);
  while (keys.length > TX_LOCAL_CACHE_MAX) {
    const oldest = keys.shift();
    if (oldest) delete cache[oldest];
  }
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TX_LOCAL_CACHE_KEY, JSON.stringify(cache));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function isLikelySameLanguageClient(
  text: string,
  targetLang: NexusLanguageCode,
  sourceLang?: NexusLanguageCode
): boolean {
  if (sourceLang && sourceLang === targetLang) return true;
  const clean = String(text || '').trim();
  if (!clean) return true;
  if (/^[\d\s.,!?;:'"()\-_@#$%^&*+=<>\/\\[\]{}|~`]+$/.test(clean)) return true;
  if (/^https?:\/\/\S+$/i.test(clean)) return true;
  if (/^EFADO-[A-Z0-9-]+$/i.test(clean)) return true;
  if (targetLang === 'english') {
    const hasNonAscii = /[ẹọṣịụṅàáâãäåèéêëìíîïòóôõöùúûüñçÀ-ÿ\u0600-\u06FF]/i.test(clean);
    if (hasNonAscii) return false;
    const hasNonEnglishWord =
      /\b(abeg|wahala|wetin|dey|sabi|oya|no be|pikin|chop|oga|na so|shey|omo|bawo|eku|se o|kedu|nne|sannu|yaya|ina kwana|bonjour|merci|comment|vous|hola|gracias|buenos|obrigado|como esta|bom dia)\b/i.test(
        clean
      );
    if (hasNonEnglishWord) return false;
    const hasEnglishCue =
      /\b(the|is|are|was|were|have|has|had|will|would|can|could|please|thank|thanks|hello|hi|good|morning|afternoon|evening|when|where|what|who|how|why|yes|no|okay|ok|see|you|we|they|my|your|our|for|from|with|about|today|tomorrow|now|meeting|class|seminar|send|money|payment|done|ready|wait|coming|home|time|start|starting)\b/i.test(
        clean
      );
    if (hasEnglishCue) return true;
  }
  return false;
}

async function fetchAiWithTimeout(url: string, init: RequestInit, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const json = await res.json().catch(() => ({}));
    return { res, json };
  } catch (err: any) {
    if (err?.name === 'AbortError' || /abort|timeout/i.test(String(err?.message || ''))) {
      throw new Error(AI_RESTING_MESSAGE);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

const actionLocks = new Set<string>();

function requireActiveUser(user: UserProfile | null | undefined): UserProfile {
  if (!user || !user.uid || user.uid === 'guest-preview' || !auth.currentUser) {
    throw new Error('Please sign in first so your message and posts can be saved.');
  }
  return user;
}

function getOwnerMeta(user: UserProfile) {
  const ownerName = user.displayName || user.email?.split('@')[0] || 'EFADO Member';
  return {
    userId: user.uid,
    authorId: user.uid,
    ownerName,
    authorName: ownerName,
    authorPhoto: user.photoURL || '',
    phone: (user as any).phone || (user as any).phoneNumber || '',
    hub: 'NEXUS',
  };
}

function acquireLock(key: string): boolean {
  if (actionLocks.has(key)) return false;
  actionLocks.add(key);
  return true;
}

function releaseLock(key: string) {
  actionLocks.delete(key);
}

export async function logNexusError(area: string, err: any, userId?: string) {
  const message = String(err?.message || err || 'Unknown error').slice(0, 480);
  console.error(`[EFADO Nexus Error][${area}]`, err);
  try {
    const id = `err_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await setDoc(doc(db, 'efado_errors', id), {
      id,
      area: area.slice(0, 110),
      message,
      userId: userId || auth.currentUser?.uid || 'anonymous',
      createdAtIso: new Date().toISOString(),
    });
  } catch {
    // Non-blocking error telemetry
  }
}

export const efadoNexusApi = {
  logError: logNexusError,

  identity: {
    async savePhoneNumber(user: UserProfile, rawPhone: string) {
      const active = requireActiveUser(user);
      const normalized = normalizeEfadoPhone(rawPhone);
      if (normalized.length < 10) {
        throw new Error('Please enter a valid WhatsApp / phone number (at least 10 digits).');
      }
      await setDoc(
        doc(db, 'users', active.uid),
        {
          phoneNumber: normalized,
          phone: normalized,
          normalizedPhone: normalized,
          updatedAtIso: new Date().toISOString(),
        },
        { merge: true }
      );
      return normalized;
    },

    async getReferralCode(user: UserProfile) {
      const active = requireActiveUser(user);
      const existing = (user as any).referralCode;
      if (existing) return String(existing);
      const code = `EFD${active.uid.slice(0, 6).toUpperCase()}`;
      try {
        await setDoc(doc(db, 'users', active.uid), { referralCode: code }, { merge: true });
      } catch {}
      return code;
    },
  },

  contacts: {
    async syncContacts(
      user: UserProfile,
      rawContacts: Array<{ name: string; phone: string }>
    ): Promise<{
      matched: Array<{ id: string; name: string; normalizedPhone: string; matchedUid: string; matchedName: string; matchedPhoto?: string }>;
      uninvited: Array<{ id: string; name: string; rawPhone: string; normalizedPhone: string }>;
    }> {
      const active = requireActiveUser(user);
      if (!Array.isArray(rawContacts) || rawContacts.length === 0) {
        throw new Error('Select at least one contact after granting permission.');
      }

      // Fetch registered users for phone matching (public display fields only)
      const usersSnap = await getDocs(query(collection(db, 'users'), limit(200)));
      const phoneLookup = new Map<string, { uid: string; name: string; photoURL?: string }>();
      usersSnap.docs.forEach((d) => {
        if (d.id === active.uid) return;
        const data = d.data() || {};
        const candidates = [data.phoneNumber, data.phone, data.normalizedPhone].filter(Boolean);
        for (const c of candidates) {
          const norm = normalizeEfadoPhone(String(c));
          if (norm.length >= 10) {
            phoneLookup.set(norm, {
              uid: d.id,
              name: String(data.displayName || data.fullName || 'EFADO Member'),
              photoURL: data.photoURL || '',
            });
          }
        }
      });

      const matched: Array<{ id: string; name: string; normalizedPhone: string; matchedUid: string; matchedName: string; matchedPhoto?: string }> = [];
      const uninvited: Array<{ id: string; name: string; rawPhone: string; normalizedPhone: string }> = [];
      const nowIso = new Date().toISOString();

      for (const item of rawContacts.slice(0, 100)) {
        const norm = normalizeEfadoPhone(item.phone);
        if (norm.length < 10) continue;
        const cid = `c_${norm}`;
        const hit = phoneLookup.get(norm);
        const docPayload = {
          id: cid,
          ownerUid: active.uid,
          name: (item.name || norm).slice(0, 110),
          rawPhone: item.phone.slice(0, 38),
          normalizedPhone: norm,
          matched: Boolean(hit),
          matchedUid: hit?.uid || '',
          matchedName: hit?.name || '',
          matchedPhoto: hit?.photoURL || '',
          syncedAtIso: nowIso,
        };
        await setDoc(doc(db, 'users', active.uid, 'syncedContacts', cid), docPayload, { merge: true });
        if (hit) {
          matched.push({
            id: cid,
            name: docPayload.name,
            normalizedPhone: norm,
            matchedUid: hit.uid,
            matchedName: hit.name,
            matchedPhoto: hit.photoURL,
          });
        } else {
          uninvited.push({
            id: cid,
            name: docPayload.name,
            rawPhone: item.phone,
            normalizedPhone: norm,
          });
        }
      }

      return { matched, uninvited };
    },

    async sendInvite(
      user: UserProfile,
      input: { invitedNumber: string; invitedName?: string; channel: 'WHATSAPP' | 'FACEBOOK'; referralCode: string }
    ) {
      const active = requireActiveUser(user);
      const dayKey = new Date().toISOString().slice(0, 10);
      const existingSnap = await getDocs(
        query(collection(db, 'invites'), where('inviterId', '==', active.uid), limit(50))
      );
      const todayCount = existingSnap.docs.filter((d) => d.data()?.dayKey === dayKey).length;
      if (todayCount >= 20) {
        throw new Error('Daily invite limit reached (max 20 invites per day to protect your account).');
      }

      const inviteId = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const cleanNumber = normalizeEfadoPhone(input.invitedNumber || '');
      await setDoc(doc(db, 'invites', inviteId), {
        inviteId,
        inviterId: active.uid,
        inviterName: active.displayName || 'EFADO Member',
        invitedNumber: cleanNumber || 'FACEBOOK_SHARE',
        invitedName: (input.invitedName || cleanNumber || 'Friend').slice(0, 110),
        channel: input.channel,
        status: 'SENT',
        dayKey,
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });

      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://e-fado.com';
      const inviteLink = `${origin}/?ref=${encodeURIComponent(input.referralCode)}`;
      const msgText = `Join me and our group on EFADO Nexus Hub! Connect directly here: https://efado.com/join/${encodeURIComponent(input.referralCode)} (${inviteLink})`;
      const dial = toWhatsAppDialDigits(cleanNumber);
      const whatsappUrl = dial
        ? `https://wa.me/${dial}?text=${encodeURIComponent(msgText)}`
        : `https://wa.me/?text=${encodeURIComponent(msgText)}`;
      const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteLink)}&quote=${encodeURIComponent(msgText)}`;

      return { inviteId, inviteLink, whatsappUrl, facebookUrl, remainingToday: 19 - todayCount };
    },

    async sendGroupInviteNotice(
      user: UserProfile,
      input: { targetUid: string; targetName: string; groupId: string; groupName: string }
    ) {
      const active = requireActiveUser(user);
      await addDoc(collection(db, 'efado_notifications'), {
        userId: input.targetUid,
        fromUid: active.uid,
        fromName: active.displayName || 'EFADO Member',
        type: 'GROUP_INVITE',
        groupId: input.groupId,
        groupName: input.groupName,
        title: `Group Invite: ${input.groupName}`,
        body: `${active.displayName || 'A friend'} invited you to join ${input.groupName}. Accept or Decline.`,
        status: 'PENDING',
        isRead: false,
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
    },

    async respondGroupInvite(user: UserProfile, notificationId: string, groupId: string, accept: boolean) {
      const active = requireActiveUser(user);
      if (accept && groupId) {
        await updateDoc(doc(db, 'gist_groups', groupId), {
          members: arrayUnion(active.uid),
          memberCount: increment(1),
        }).catch(() => {});
      }
      await updateDoc(doc(db, 'efado_notifications', notificationId), {
        status: accept ? 'ACCEPTED' : 'DECLINED',
        isRead: true,
      });
    },
  },

  upload: {
    async uploadMedia(
      user: UserProfile,
      file: File,
      folder: 'chat' | 'vibes' | 'moments' | 'status' | 'assembly' | 'vault',
      onProgress?: (pct: number) => void
    ): Promise<string> {
      const active = requireActiveUser(user);
      const MAX_BYTES = 500 * 1024 * 1024;
      if (file.size > MAX_BYTES) {
        throw new Error('File exceeds 500MB limit.');
      }

      // Try Firebase Storage first
      try {
        const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const ref = storageRef(storage, `nexus/${folder}/${active.uid}/${safeName}`);
        const url = await new Promise<string>((resolve, reject) => {
          const task = uploadBytesResumable(ref, file);
          const timeout = setTimeout(() => reject(new Error('Storage upload timeout')), 15000);
          task.on(
            'state_changed',
            (snap) => {
              if (snap.totalBytes > 0 && onProgress) {
                onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
              }
            },
            (err) => {
              clearTimeout(timeout);
              reject(err);
            },
            async () => {
              clearTimeout(timeout);
              const downloadUrl = await getDownloadURL(task.snapshot.ref);
              resolve(downloadUrl);
            }
          );
        });
        if (url) return url;
      } catch (storageErr) {
        console.warn('[Storage upload fallback]', storageErr);
      }

      // Fallback 1: Chunk upload for video/audio/files
      if (file.type.startsWith('video/') || file.type.startsWith('audio/') || file.size > 400 * 1024) {
        try {
          const uploadId = `up_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
          const chunkSize = 750 * 1024;
          const totalChunks = Math.max(1, Math.ceil(file.size / chunkSize));
          for (let i = 0; i < totalChunks; i++) {
            const slice = file.slice(i * chunkSize, Math.min(file.size, (i + 1) * chunkSize));
            const b64 = await new Promise<string>((res, rej) => {
              const reader = new FileReader();
              reader.onload = () => res(String(reader.result || ''));
              reader.onerror = () => rej(new Error('Chunk read failed'));
              reader.readAsDataURL(slice);
            });
            const resp = await fetch(getBackendUrl('/api/uploadReelChunk'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                uploadId,
                chunkIndex: i,
                totalChunks,
                chunkData: b64,
                fileName: file.name,
                mimeType: file.type || 'application/octet-stream',
                userId: active.uid,
              }),
            });
            if (!resp.ok) throw new Error('Chunk upload rejected');
            const json = await resp.json().catch(() => ({}));
            if (onProgress) onProgress(Math.round(((i + 1) / totalChunks) * 100));
            if (json?.completed && json?.videoUrl) {
              return String(json.videoUrl);
            }
          }
        } catch (chunkErr) {
          console.warn('[Chunk upload fallback]', chunkErr);
        }
      }

      // Fallback 2: Inline data URL strictly capped at 450KB raw (~600KB base64) to respect Firestore 1MB doc limit
      return fileToSafeDataUrl(file, 450 * 1024);
    },
  },

  feed: {
    async fetchPostsPage(cursorDoc?: DocumentSnapshot | null, pageSize = 20) {
      const q = cursorDoc
        ? query(collection(db, 'social_posts'), orderBy('createdAt', 'desc'), startAfter(cursorDoc), limit(pageSize))
        : query(collection(db, 'social_posts'), orderBy('createdAt', 'desc'), limit(pageSize));
      const snap = await getDocs(q);
      return {
        items: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
        lastDoc: snap.docs[snap.docs.length - 1] || null,
        hasMore: snap.docs.length === pageSize,
      };
    },

    async createPost(
      user: UserProfile,
      input: {
        content: string;
        category?: string;
        groupId?: string;
        feeling?: string;
        location?: string;
        taggedFriends?: string[];
        media?: Array<{ type: 'image' | 'video' | 'audio' | 'file'; url: string; name?: string }>;
        poll?: { question: string; options: Array<{ label: string; votes: string[] }> };
        event?: { title: string; date: string; location: string; rsvps?: Record<string, 'YES' | 'MAYBE' | 'NO'> };
        marketplaceItem?: { title: string; price: number; condition?: string };
      }
    ) {
      const active = requireActiveUser(user);
      const clean = (input.content || '').trim();
      if (clean.length < 2 && (!input.media || input.media.length === 0) && !input.poll && !input.event && !input.marketplaceItem) {
        throw new Error('Please write something, pick a photo/video, or create a poll before publishing.');
      }

      const lockKey = `${active.uid}:createPost`;
      if (!acquireLock(lockKey)) {
        throw new Error('Publishing is already in progress. Please wait.');
      }

      try {
        try {
          const vRes = await fetch(getBackendUrl('/api/nexus/validate-post'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: active.uid, content: clean || 'Shared media post', kind: 'post' }),
          });
          if (!vRes.ok) {
            const errJson = await vRes.json().catch(() => ({}));
            if (errJson?.message) throw new Error(errJson.message);
          }
        } catch (netErr: any) {
          if (netErr?.message?.includes('characters') || netErr?.message?.includes('sign in')) {
            throw netErr;
          }
        }

        const meta = getOwnerMeta(active);
        const docData: any = {
          ...meta,
          content: clean || (input.event ? `Event: ${input.event.title}` : input.poll ? input.poll.question : input.marketplaceItem ? `${input.marketplaceItem.title} — ₦${input.marketplaceItem.price.toLocaleString()}` : 'Shared update'),
          category: input.category || (input.marketplaceItem ? 'MARKETPLACE' : 'GENERAL'),
          feeling: input.feeling || '',
          location: input.location || '',
          taggedFriends: input.taggedFriends || [],
          media: input.media || [],
          likes: [],
          reactions: {},
          savedBy: [],
          shares: 0,
          comments: [],
          status: 'active',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        };
        if (input.groupId) docData.groupId = input.groupId;
        if ((input as any).continent) docData.continent = (input as any).continent;
        if (input.poll) docData.poll = input.poll;
        if (input.event) docData.event = input.event;
        if (input.marketplaceItem) docData.marketplaceItem = input.marketplaceItem;

        const ref = await addDoc(collection(db, 'social_posts'), docData);
        void reportEarnActionSilent({
          userId: active.uid,
          action: 'POST',
          text: String(docData.content || ''),
          referenceId: ref.id,
          displayName: meta.ownerName,
          photoURL: active.photoURL || '',
        });
        return { id: ref.id };
      } catch (err: any) {
        await logNexusError('feed.createPost', err, active.uid);
        throw new Error(err?.message?.includes('sign in') || err?.message?.includes('write') ? err.message : 'Not sent, please try again.');
      } finally {
        releaseLock(lockKey);
      }
    },

    async toggleLikePost(user: UserProfile, postId: string, currentlyLiked: boolean) {
      const active = requireActiveUser(user);
      try {
        await updateDoc(doc(db, 'social_posts', postId), {
          likes: currentlyLiked ? arrayRemove(active.uid) : arrayUnion(active.uid),
        });
      } catch (err) {
        await logNexusError('feed.toggleLikePost', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async reactToPost(user: UserProfile, postId: string, reaction: ReactionKey, currentReactions: Record<string, string[]>) {
      const active = requireActiveUser(user);
      try {
        const next: Record<string, string[]> = {};
        for (const [k, uids] of Object.entries(currentReactions || {})) {
          next[k] = (Array.isArray(uids) ? uids : []).filter((u) => u !== active.uid);
        }
        const alreadySame = Array.isArray(currentReactions?.[reaction]) && currentReactions[reaction].includes(active.uid);
        if (!alreadySame) {
          next[reaction] = [...(next[reaction] || []), active.uid];
        }
        await updateDoc(doc(db, 'social_posts', postId), { reactions: next });
        return next;
      } catch (err) {
        await logNexusError('feed.reactToPost', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async addComment(user: UserProfile, postId: string, text: string, parentCommentId?: string) {
      const active = requireActiveUser(user);
      const clean = text.trim();
      if (clean.length < 1 || clean.length > 1000) {
        throw new Error('Please write a comment before sending.');
      }
      try {
        const meta = getOwnerMeta(active);
        const commentObj = {
          id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          parentCommentId: parentCommentId || null,
          userId: meta.userId,
          authorId: meta.authorId,
          authorName: meta.ownerName,
          text: clean,
          createdAtIso: new Date().toISOString(),
        };
        await updateDoc(doc(db, 'social_posts', postId), {
          comments: arrayUnion(commentObj),
        });
        void reportEarnActionSilent({
          userId: active.uid,
          action: 'COMMENT',
          text: clean,
          targetId: postId,
          referenceId: commentObj.id,
          displayName: meta.ownerName,
          photoURL: active.photoURL || '',
        });
        return commentObj;
      } catch (err) {
        await logNexusError('feed.addComment', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async rsvpEvent(user: UserProfile, postId: string, currentEvent: any, choice: 'YES' | 'MAYBE' | 'NO') {
      const active = requireActiveUser(user);
      try {
        const nextRsvps = { ...(currentEvent?.rsvps || {}), [active.uid]: choice };
        await updateDoc(doc(db, 'social_posts', postId), {
          event: { ...(currentEvent || {}), rsvps: nextRsvps },
        });
      } catch (err) {
        await logNexusError('feed.rsvpEvent', err, active.uid);
        throw new Error('Could not save RSVP.');
      }
    },

    async sharePost(postId: string) {
      try {
        await updateDoc(doc(db, 'social_posts', postId), {
          shares: increment(1),
        });
      } catch (err) {
        console.error('[sharePost]', err);
      }
    },

    async toggleSavePost(user: UserProfile, postId: string, currentlySaved: boolean) {
      const active = requireActiveUser(user);
      try {
        await updateDoc(doc(db, 'social_posts', postId), {
          savedBy: currentlySaved ? arrayRemove(active.uid) : arrayUnion(active.uid),
        });
      } catch (err) {
        await logNexusError('feed.toggleSavePost', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async votePoll(user: UserProfile, postId: string, currentPoll: any, optionIndex: number) {
      const active = requireActiveUser(user);
      if (!currentPoll || !Array.isArray(currentPoll.options)) return;
      try {
        const updatedOptions = currentPoll.options.map((opt: any, idx: number) => {
          const votes = Array.isArray(opt.votes) ? opt.votes.filter((u: string) => u !== active.uid) : [];
          if (idx === optionIndex) votes.push(active.uid);
          return { ...opt, votes };
        });
        await updateDoc(doc(db, 'social_posts', postId), {
          poll: { ...currentPoll, options: updatedOptions },
        });
      } catch (err) {
        await logNexusError('feed.votePoll', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async createGroup(
      user: UserProfile,
      name: string,
      description: string,
      category: string,
      opts?: { privacy?: 'PUBLIC' | 'PRIVATE'; rules?: string; onlyAdminsCanPost?: boolean }
    ) {
      const active = requireActiveUser(user);
      const cleanName = name.trim();
      if (cleanName.length < 3) throw new Error('Group name must be at least 3 characters.');
      const slug = `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-${Date.now().toString(36).slice(-4)}`;
      try {
        const meta = getOwnerMeta(active);
        const payload = {
          id: slug,
          ...meta,
          name: cleanName,
          description: description.trim() || 'Community group on EFADO Gist World',
          category: category || 'Community',
          privacy: opts?.privacy || 'PUBLIC',
          rules: opts?.rules || 'Be respectful. No spam or scams.',
          onlyAdminsCanPost: Boolean(opts?.onlyAdminsCanPost),
          admins: [active.uid],
          members: [active.uid],
          memberCount: 1,
          maxMembers: 100000,
          status: 'active',
          type: 'GROUP',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        };
        await setDoc(doc(db, 'gist_groups', slug), payload);
        await setDoc(doc(db, 'groups', slug), payload).catch(() => {});
        return slug;
      } catch (err) {
        await logNexusError('feed.createGroup', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async joinGroup(user: UserProfile, groupId: string, isMember: boolean) {
      const active = requireActiveUser(user);
      try {
        await updateDoc(doc(db, 'gist_groups', groupId), {
          members: isMember ? arrayRemove(active.uid) : arrayUnion(active.uid),
          memberCount: increment(isMember ? -1 : 1),
        });
      } catch (err) {
        await logNexusError('feed.joinGroup', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async ensureAndJoinGroup(
      user: UserProfile | null | undefined,
      input: { groupId: string; name: string; description?: string; category?: string }
    ): Promise<{ id: string; name: string; joined: boolean }> {
      const cleanId = input.groupId.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 64);
      const cleanName = input.name.trim();
      if (!user || !user.uid || user.uid === 'guest-preview' || !auth.currentUser) {
        return { id: cleanId, name: cleanName, joined: false };
      }
      try {
        const meta = getOwnerMeta(user);
        await setDoc(
          doc(db, 'gist_groups', cleanId),
          {
            id: cleanId,
            name: cleanName,
            description: (input.description || `${cleanName} aspirants chat & admission alerts`).trim(),
            category: input.category || 'Post-UTME Admissions',
            members: arrayUnion(user.uid),
            status: 'active',
            type: 'GROUP',
            userId: meta.userId,
            authorId: meta.authorId,
            ownerName: meta.ownerName,
            updatedAt: serverTimestamp(),
            updatedAtIso: new Date().toISOString(),
          },
          { merge: true }
        );
        return { id: cleanId, name: cleanName, joined: true };
      } catch (err) {
        console.error('[ensureAndJoinGroup]', err);
        return { id: cleanId, name: cleanName, joined: false };
      }
    },

    async createPage(user: UserProfile, title: string, category: string, bio: string) {
      const active = requireActiveUser(user);
      if (title.trim().length < 2) throw new Error('Please enter a page name.');
      try {
        const meta = getOwnerMeta(active);
        const ref = await addDoc(collection(db, 'nexus_pages'), {
          ...meta,
          title: title.trim(),
          category: category.trim() || 'Business & Community',
          bio: bio.trim() || 'Official EFADO Gist World Page',
          followers: [active.uid],
          likes: [active.uid],
          viewsCount: 1,
          status: 'active',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('feed.createPage', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async toggleFollowPage(user: UserProfile, pageId: string, isFollowing: boolean) {
      const active = requireActiveUser(user);
      try {
        await updateDoc(doc(db, 'nexus_pages', pageId), {
          followers: isFollowing ? arrayRemove(active.uid) : arrayUnion(active.uid),
        });
      } catch (err) {
        await logNexusError('feed.toggleFollowPage', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },
  },

  social: {
    async toggleFollow(user: UserProfile, targetUid: string, targetName: string, currentlyFollowing: boolean) {
      const active = requireActiveUser(user);
      if (!targetUid || targetUid === active.uid) return;
      const followId = `${active.uid}_${targetUid}`;
      if (currentlyFollowing) {
        await deleteDoc(doc(db, 'follows', followId)).catch(() => {});
        await updateDoc(doc(db, 'users', active.uid), { following: arrayRemove(targetUid) }).catch(() => {});
        await updateDoc(doc(db, 'users', targetUid), { followers: arrayRemove(active.uid) }).catch(() => {});
      } else {
        await setDoc(doc(db, 'follows', followId), {
          id: followId,
          followerId: active.uid,
          followerName: active.displayName || 'EFADO Member',
          followingId: targetUid,
          followingName: targetName || 'EFADO Member',
          status: 'FOLLOWING',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        await setDoc(doc(db, 'users', active.uid), { following: arrayUnion(targetUid) }, { merge: true }).catch(() => {});
        await setDoc(doc(db, 'users', targetUid), { followers: arrayUnion(active.uid) }, { merge: true }).catch(() => {});
      }
    },

    async friendAction(
      user: UserProfile,
      targetUid: string,
      targetName: string,
      action: 'SEND_REQUEST' | 'ACCEPT' | 'DECLINE' | 'UNFRIEND' | 'BLOCK'
    ) {
      const active = requireActiveUser(user);
      if (!targetUid || targetUid === active.uid) return;
      if (action === 'SEND_REQUEST') {
        await setDoc(doc(db, 'users', targetUid), { friendRequestsIn: arrayUnion(active.uid) }, { merge: true });
        await setDoc(doc(db, 'users', active.uid), { friendRequestsOut: arrayUnion(targetUid) }, { merge: true });
        await addDoc(collection(db, 'efado_notifications'), {
          userId: targetUid,
          fromUid: active.uid,
          fromName: active.displayName || 'EFADO Member',
          type: 'FRIEND_REQUEST',
          title: 'New Friend Request',
          body: `${active.displayName || 'Someone'} sent you a friend request on EFADO.`,
          isRead: false,
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
      } else if (action === 'ACCEPT') {
        await setDoc(doc(db, 'users', active.uid), {
          friends: arrayUnion(targetUid),
          friendRequestsIn: arrayRemove(targetUid),
        }, { merge: true });
        await setDoc(doc(db, 'users', targetUid), {
          friends: arrayUnion(active.uid),
          friendRequestsOut: arrayRemove(active.uid),
        }, { merge: true });
      } else if (action === 'DECLINE') {
        await setDoc(doc(db, 'users', active.uid), { friendRequestsIn: arrayRemove(targetUid) }, { merge: true });
      } else if (action === 'UNFRIEND') {
        await setDoc(doc(db, 'users', active.uid), { friends: arrayRemove(targetUid) }, { merge: true });
        await setDoc(doc(db, 'users', targetUid), { friends: arrayRemove(active.uid) }, { merge: true });
      } else if (action === 'BLOCK') {
        await setDoc(doc(db, 'users', active.uid), {
          blockedUsers: arrayUnion(targetUid),
          friends: arrayRemove(targetUid),
          following: arrayRemove(targetUid),
        }, { merge: true });
      }
      return targetName;
    },
  },

  stories: {
    async createStory(
      user: UserProfile,
      input: {
        caption: string;
        mediaUrl?: string;
        kind?: 'story' | 'highlight';
        bgTone?: string;
        stickerPoll?: { question: string; optionA: string; optionB: string };
        musicTrack?: string;
        closeFriendsOnly?: boolean;
      }
    ) {
      const active = requireActiveUser(user);
      if (!input.caption.trim() && !input.mediaUrl) {
        throw new Error('Please write a story note or add a photo.');
      }
      try {
        const meta = getOwnerMeta(active);
        const ref = await addDoc(collection(db, 'nexus_stories'), {
          ...meta,
          caption: input.caption.trim(),
          mediaUrl: input.mediaUrl || '',
          kind: input.kind || 'story',
          bgTone: input.bgTone || 'bg-indigo-100',
          stickerPoll: input.stickerPoll || null,
          musicTrack: input.musicTrack || '',
          closeFriendsOnly: Boolean(input.closeFriendsOnly),
          views: 1,
          viewers: [active.uid],
          status: 'active',
          expiresAtMs: Date.now() + 24 * 60 * 60 * 1000,
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('stories.createStory', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },
  },

  connect: {
    async fetchMessagesPage(roomId: string, cursorDoc?: DocumentSnapshot | null, pageSize = 50) {
      const q = cursorDoc
        ? query(
            collection(db, 'gist_chat_messages'),
            where('roomId', '==', roomId),
            orderBy('createdAt', 'desc'),
            startAfter(cursorDoc),
            limit(pageSize)
          )
        : query(
            collection(db, 'gist_chat_messages'),
            where('roomId', '==', roomId),
            orderBy('createdAt', 'desc'),
            limit(pageSize)
          );
      const snap = await getDocs(q);
      return {
        items: snap.docs.map((d) => ({ id: d.id, ...d.data() })).reverse(),
        lastDoc: snap.docs[snap.docs.length - 1] || null,
        hasMore: snap.docs.length === pageSize,
      };
    },

    async sendMessage(
      user: UserProfile,
      input: {
        roomId: string;
        content: string;
        msgType?: 'text' | 'voice' | 'file' | 'image' | 'video' | 'circle_video' | 'broadcast' | 'status' | 'sticker' | 'gif' | 'location' | 'contact' | 'poll' | 'money' | 'market' | 'quiz' | 'assignment' | 'seminar_notice';
        mediaUrl?: string;
        fileName?: string;
        voiceDuration?: number;
        transcript?: string;
        disappearing?: boolean;
        disappearingHours?: number;
        viewOnce?: boolean;
        replyTo?: { id: string; senderName: string; snippet: string };
        poll?: { question: string; options: Array<{ label: string; votes: string[] }> };
        moneyReceipt?: any;
        marketProduct?: any;
        quizData?: any;
        assignmentData?: any;
        seminarCode?: string;
        topic?: string;
        forwardedFrom?: string;
        deliveryState?: 'ready' | 'preparing' | 'failed';
        vaultEntryId?: string;
      }
    ) {
      const active = requireActiveUser(user);
      const clean = (input.content || '').trim();
      if (!clean && !input.mediaUrl && !input.poll && !input.moneyReceipt && !input.marketProduct && !input.quizData && !input.assignmentData) {
        throw new Error('Please type a message or attach a file or voice note.');
      }
      const lockKey = `${active.uid}:sendMsg:${input.roomId}:${clean.slice(0, 20)}`;
      if (!acquireLock(lockKey)) return;
      try {
        const meta = getOwnerMeta(active);
        const nowMs = Date.now();
        const disappearMs = input.disappearingHours
          ? nowMs + input.disappearingHours * 3600 * 1000
          : input.disappearing
            ? nowMs + 24 * 3600 * 1000
            : null;
        const payload = {
          ...meta,
          roomId: input.roomId,
          senderId: active.uid,
          senderName: meta.ownerName,
          senderPhoto: active.photoURL || '',
          content: clean || (input.fileName ? `Shared file: ${input.fileName}` : input.poll ? input.poll.question : 'Media message'),
          msgType: input.msgType || 'text',
          mediaUrl: input.mediaUrl || null,
          fileName: input.fileName || null,
          voiceDuration: input.voiceDuration || 0,
          transcript: input.transcript || null,
          disappearing: Boolean(input.disappearing || input.disappearingHours),
          expiresAtMs: disappearMs,
          viewOnce: Boolean(input.viewOnce),
          viewOnceOpenedBy: [],
          replyTo: input.replyTo || null,
          poll: input.poll || null,
          moneyReceipt: input.moneyReceipt || null,
          marketProduct: input.marketProduct || null,
          quizData: input.quizData || null,
          assignmentData: input.assignmentData || null,
          seminarCode: input.seminarCode || null,
          topic: input.topic || null,
          forwardedFrom: input.forwardedFrom || null,
          deliveryState: input.deliveryState || 'ready',
          vaultEntryId: input.vaultEntryId || null,
          reactions: {},
          starredBy: [],
          readBy: [active.uid],
          deletedFor: [],
          status: 'sent',
          createdAtMs: nowMs,
          timestamp: serverTimestamp(),
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        };
        const ref = await addDoc(collection(db, 'gist_chat_messages'), payload);
        await setDoc(doc(db, 'chats', input.roomId), {
          id: input.roomId,
          lastMessage: payload.content.slice(0, 120),
          lastSenderName: meta.ownerName,
          updatedAtIso: payload.createdAtIso,
          timestamp: serverTimestamp(),
        }, { merge: true }).catch(() => {});
        if (input.roomId.startsWith('dm_')) {
          const rest = input.roomId.slice(3);
          const peerId = rest.split('_').find((part) => part && part !== active.uid);
          if (peerId) {
            void reportEarnActionSilent({
              userId: active.uid,
              action: 'CHAT',
              targetId: peerId,
              referenceId: ref.id,
              displayName: meta.ownerName,
              photoURL: active.photoURL || '',
            });
          }
        }
        return ref.id;
      } catch (err) {
        await logNexusError('connect.sendMessage', err, active.uid);
        throw new Error('Not sent, please try again.');
      } finally {
        releaseLock(lockKey);
      }
    },

    async editMessage(user: UserProfile, msgId: string, newContent: string, createdAtMs?: number) {
      const active = requireActiveUser(user);
      if (createdAtMs && Date.now() - createdAtMs > 15 * 60 * 1000) {
        throw new Error('Messages can only be edited within 15 minutes.');
      }
      await updateDoc(doc(db, 'gist_chat_messages', msgId), {
        content: newContent.trim(),
        edited: true,
        editedAtIso: new Date().toISOString(),
      });
    },

    async deleteMessage(user: UserProfile, msgId: string, mode: 'FOR_ME' | 'FOR_EVERYONE') {
      const active = requireActiveUser(user);
      if (mode === 'FOR_EVERYONE') {
        await updateDoc(doc(db, 'gist_chat_messages', msgId), {
          content: 'This message was deleted',
          mediaUrl: null,
          deletedForEveryone: true,
        });
      } else {
        await updateDoc(doc(db, 'gist_chat_messages', msgId), {
          deletedFor: arrayUnion(active.uid),
        });
      }
    },

    async reactMessage(user: UserProfile, msgId: string, emoji: string, currentReactions: Record<string, string[]>) {
      const active = requireActiveUser(user);
      const next: Record<string, string[]> = {};
      for (const [k, list] of Object.entries(currentReactions || {})) {
        next[k] = (Array.isArray(list) ? list : []).filter((u) => u !== active.uid);
      }
      const had = Array.isArray(currentReactions?.[emoji]) && currentReactions[emoji].includes(active.uid);
      if (!had) next[emoji] = [...(next[emoji] || []), active.uid];
      await updateDoc(doc(db, 'gist_chat_messages', msgId), { reactions: next });
    },

    async toggleStarMessage(user: UserProfile, msgId: string, currentlyStarred: boolean) {
      const active = requireActiveUser(user);
      await updateDoc(doc(db, 'gist_chat_messages', msgId), {
        starredBy: currentlyStarred ? arrayRemove(active.uid) : arrayUnion(active.uid),
      });
    },

    async openViewOnce(user: UserProfile, msgId: string) {
      const active = requireActiveUser(user);
      await updateDoc(doc(db, 'gist_chat_messages', msgId), {
        viewOnceOpenedBy: arrayUnion(active.uid),
      });
    },

    async voteChatPoll(user: UserProfile, msgId: string, currentPoll: any, idx: number) {
      const active = requireActiveUser(user);
      if (!currentPoll || !Array.isArray(currentPoll.options)) return;
      const options = currentPoll.options.map((o: any, i: number) => {
        const votes = (Array.isArray(o.votes) ? o.votes : []).filter((u: string) => u !== active.uid);
        if (i === idx) votes.push(active.uid);
        return { ...o, votes };
      });
      await updateDoc(doc(db, 'gist_chat_messages', msgId), {
        poll: { ...currentPoll, options },
      });
    },

    async updateChatPreference(
      user: UserProfile,
      roomId: string,
      pref: { pinned?: boolean; archived?: boolean; muted?: boolean; lockedPin?: string; wallpaper?: string }
    ) {
      const active = requireActiveUser(user);
      await setDoc(
        doc(db, 'users', active.uid),
        {
          chatPrefs: { [roomId]: pref },
        },
        { merge: true }
      );
    },

    async setTypingState(user: UserProfile, roomId: string, typing: boolean) {
      const active = requireActiveUser(user);
      await setDoc(
        doc(db, 'chats', roomId),
        {
          typingUser: typing ? active.displayName || 'Member' : '',
          typingAtMs: typing ? Date.now() : 0,
        },
        { merge: true }
      ).catch(() => {});
    },

    async setRecordingState(user: UserProfile, roomId: string, recording: boolean) {
      const active = requireActiveUser(user);
      await setDoc(
        doc(db, 'chats', roomId),
        {
          recordingUser: recording ? active.displayName || 'Member' : '',
          recordingAtMs: recording ? Date.now() : 0,
        },
        { merge: true }
      ).catch(() => {});
    },

    async saveMessageTranscript(msgId: string, transcript: string, language = 'english') {
      if (!msgId || !transcript.trim()) return;
      await updateDoc(doc(db, 'gist_chat_messages', msgId), {
        transcript: transcript.trim().slice(0, 3000),
        transcriptLanguage: language,
      }).catch(() => {});
    },

    async updateDeliveredMessage(
      msgId: string,
      patch: { content?: string; mediaUrl?: string | null; fileName?: string | null; deliveryState?: 'ready' | 'preparing' | 'failed'; transcript?: string | null }
    ) {
      if (!msgId) return;
      await updateDoc(doc(db, 'gist_chat_messages', msgId), patch);
    },

    async createCommunity(user: UserProfile, name: string, description: string, groupIds: string[]) {
      const active = requireActiveUser(user);
      const id = `comm_${Date.now()}`;
      await setDoc(doc(db, 'communities', id), {
        id,
        ownerId: active.uid,
        ownerName: active.displayName || 'Admin',
        name: name.trim(),
        description: description.trim() || 'EFADO Connect Community',
        groupIds,
        members: [active.uid],
        announcementRoomId: `${id}_announcements`,
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
      return id;
    },

    async createBroadcastChannel(user: UserProfile, name: string, description: string) {
      const active = requireActiveUser(user);
      const id = `chan_${Date.now()}`;
      await setDoc(doc(db, 'channels', id), {
        id,
        ownerId: active.uid,
        ownerName: active.displayName || 'Creator',
        name: name.trim(),
        description: description.trim() || 'EFADO Connect Broadcast Channel',
        followers: [active.uid],
        followerCount: 1,
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
      return id;
    },

    async toggleFollowChannel(user: UserProfile, channelId: string, following: boolean) {
      const active = requireActiveUser(user);
      await updateDoc(doc(db, 'channels', channelId), {
        followers: following ? arrayRemove(active.uid) : arrayUnion(active.uid),
        followerCount: increment(following ? -1 : 1),
      });
    },

    async createConnectStatus(
      user: UserProfile,
      input: {
        kind: 'TEXT' | 'PHOTO' | 'VIDEO' | 'VOICE';
        text: string;
        mediaUrl?: string;
        privacy: 'CONTACTS' | 'EXCEPT' | 'ONLY_SHARE_WITH';
        targetIds?: string[];
        bgCss?: string;
        musicTag?: string;
        pollQuestion?: string;
        pollOptions?: string[];
      }
    ) {
      const active = requireActiveUser(user);
      const statusId = `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'statuses', statusId), {
        statusId,
        userId: active.uid,
        ownerName: active.displayName || 'EFADO Member',
        ownerPhoto: active.photoURL || '',
        kind: input.kind,
        text: input.text.trim(),
        mediaUrl: input.mediaUrl || '',
        privacy: input.privacy,
        targetIds: input.targetIds || [],
        bgCss: input.bgCss || '',
        musicTag: input.musicTag || '',
        pollQuestion: input.pollQuestion || '',
        pollOptions: input.pollOptions || [],
        viewers: [active.uid],
        viewerNames: [active.displayName || 'You'],
        expiresAtMs: Date.now() + 24 * 60 * 60 * 1000,
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
      return statusId;
    },

    async markStatusViewed(user: UserProfile, statusId: string) {
      const active = requireActiveUser(user);
      await updateDoc(doc(db, 'statuses', statusId), {
        viewers: arrayUnion(active.uid),
        viewerNames: arrayUnion(active.displayName || 'EFADO Member'),
      }).catch(() => {});
    },

    async startCallRecord(
      user: UserProfile,
      input: { roomId: string; calleeId: string; calleeName: string; callType: 'VOICE' | 'VIDEO' | 'GROUP_VOICE' | 'GROUP_VIDEO' }
    ) {
      const active = requireActiveUser(user);
      const callId = `call_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'calls', callId), {
        callId,
        callerId: active.uid,
        callerName: active.displayName || 'EFADO Member',
        calleeId: input.calleeId || input.roomId,
        calleeName: input.calleeName || 'EFADO Room',
        roomId: input.roomId,
        callType: input.callType,
        status: 'ACTIVE',
        encryptedNotice: true,
        joinLink: `${typeof window !== 'undefined' ? window.location.origin : 'https://e-fado.com'}/?call=${callId}`,
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
      return callId;
    },

    async endCallRecord(callId: string, status: 'DONE' | 'MISSED' = 'DONE') {
      await updateDoc(doc(db, 'calls', callId), {
        status,
        endedAtIso: new Date().toISOString(),
      }).catch(() => {});
    },

    async startCallRoom(
      user: UserProfile,
      input: { title: string; callType: 'voice' | 'video' | 'live'; roomId?: string }
    ) {
      const active = requireActiveUser(user);
      try {
        const meta = getOwnerMeta(active);
        const ref = await addDoc(collection(db, 'gist_live_rooms'), {
          ...meta,
          hostId: active.uid,
          hostName: meta.ownerName,
          title: input.title.trim() || `${meta.ownerName} Call Room`,
          callType: input.callType,
          roomId: input.roomId || 'general',
          participants: [active.uid],
          status: 'live',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('connect.startCallRoom', err, active.uid);
        throw new Error('Could not start room. Please try again.');
      }
    },

    async endCallRoom(roomId: string) {
      try {
        await updateDoc(doc(db, 'gist_live_rooms', roomId), {
          status: 'ended',
          endedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('[endCallRoom]', err);
      }
    },
  },

  live: {
    async startLive(
      user: UserProfile,
      input: { hub: 'vibes' | 'gist-world' | 'assembly'; mode: 'VIDEO' | 'AUDIO_PODCAST'; title: string; continent?: string }
    ) {
      const active = requireActiveUser(user);
      const liveId = `live_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const nowIso = new Date().toISOString();
      const payload = {
        liveId,
        hostId: active.uid,
        hostName: active.displayName || 'EFADO Creator',
        hostPhoto: active.photoURL || '',
        hub: input.hub,
        mode: input.mode,
        continent: input.continent || 'Africa',
        title: input.title.trim() || 'EFADO Live Stream',
        status: 'LIVE',
        viewerCount: 1,
        likesCount: 0,
        likedBy: [],
        giftsTotal: 0,
        pkScoreHost: 0,
        pkScoreGuest: 0,
        handRaisedUsers: [],
        mutedViewers: [],
        removedViewers: [],
        replaySaved: false,
        replayUrl: '',
        replayType: input.mode === 'AUDIO_PODCAST' ? 'audio' : 'video',
        createdAt: serverTimestamp(),
        createdAtIso: nowIso,
      };
      await setDoc(doc(db, 'lives', liveId), payload);
      await setDoc(doc(db, 'gist_live_rooms', liveId), {
        ...payload,
        callType: input.mode === 'AUDIO_PODCAST' ? 'voice' : 'live',
        status: 'live',
      }).catch(() => {});
      return liveId;
    },

    async endLive(user: UserProfile, liveId: string) {
      const active = requireActiveUser(user);
      const snap = await getDoc(doc(db, 'lives', liveId));
      if (snap.exists() && snap.data()?.hostId !== active.uid) {
        throw new Error('Only the host can end this live stream.');
      }
      await updateDoc(doc(db, 'lives', liveId), {
        status: 'ENDED',
        endedAtIso: new Date().toISOString(),
      });
      await updateDoc(doc(db, 'gist_live_rooms', liveId), {
        status: 'ended',
        endedAt: serverTimestamp(),
      }).catch(() => {});
    },

    async sendComment(user: UserProfile, liveId: string, text: string, giftAmount = 0) {
      const active = requireActiveUser(user);
      await addDoc(collection(db, 'live_comments'), {
        liveId,
        userId: active.uid,
        userName: active.displayName || 'Viewer',
        text: text.trim().slice(0, 380),
        giftAmount,
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
      if (giftAmount > 0) {
        await updateDoc(doc(db, 'lives', liveId), {
          giftsTotal: increment(giftAmount),
          pkScoreHost: increment(giftAmount),
        }).catch(() => {});
      }
    },

    async likeLive(user: UserProfile, liveId: string) {
      const active = requireActiveUser(user);
      await updateDoc(doc(db, 'lives', liveId), {
        likesCount: increment(1),
        likedBy: arrayUnion(active.uid),
      }).catch(() => {});
    },

    async raiseHand(user: UserProfile, liveId: string, raise: boolean) {
      const active = requireActiveUser(user);
      await updateDoc(doc(db, 'lives', liveId), {
        handRaisedUsers: raise ? arrayUnion(active.displayName || active.uid) : arrayRemove(active.displayName || active.uid),
      }).catch(() => {});
    },

    async moderateViewer(liveId: string, viewerLabel: string, action: 'MUTE' | 'REMOVE') {
      await updateDoc(doc(db, 'lives', liveId), {
        [action === 'MUTE' ? 'mutedViewers' : 'removedViewers']: arrayUnion(viewerLabel),
      });
    },

    async reportLive(user: UserProfile, liveId: string, reason: string) {
      const active = requireActiveUser(user);
      await addDoc(collection(db, 'help_inbox'), {
        userId: active.uid,
        userName: active.displayName || 'Reporter',
        hub: 'EFADO Live Moderation',
        subject: 'Other',
        message: `Report Live ${liveId}: ${reason}`,
        status: 'New',
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
    },

    async saveReplay(
      user: UserProfile,
      input: { liveId: string; hub: 'vibes' | 'gist-world' | 'assembly'; title: string; videoUrl: string; mediaType?: 'video' | 'audio'; continent?: string }
    ) {
      const active = requireActiveUser(user);
      const mediaType = input.mediaType === 'audio' ? 'audio' : 'video';
      let postId = '';
      if (input.hub === 'vibes') {
        postId = await efadoNexusApi.vibes.publishVibe(active, {
          caption: `${input.title} (Live Replay)`,
          videoUrl: input.videoUrl,
        });
      } else {
        const res = await efadoNexusApi.feed.createPost(active, {
          content: `${input.title} (Live Replay)`,
          category: 'LIVE_REPLAY',
          ...(input.continent ? { continent: input.continent } : {}),
          media: input.videoUrl ? [{ type: mediaType, url: input.videoUrl, name: `${input.title}.webm` }] : [],
        } as any);
        postId = res.id;
      }
      await updateDoc(doc(db, 'lives', input.liveId), {
        replaySaved: true,
        replayUrl: input.videoUrl || '',
        replayType: mediaType,
        replayPostId: postId,
      });
      return postId;
    },

    async deleteReplay(liveId: string, replayPostId?: string, colName: 'reels' | 'social_posts' = 'reels') {
      if (replayPostId) {
        await deleteDoc(doc(db, colName, replayPostId)).catch(() => {});
      }
      await updateDoc(doc(db, 'lives', liveId), { replaySaved: false, replayPostId: '' }).catch(() => {});
    },
  },

  vibes: {
    async publishVibe(
      user: UserProfile,
      input: { caption: string; videoUrl: string; soundTitle?: string; filterName?: string; duetFrom?: string; textOverlay?: string }
    ) {
      const active = requireActiveUser(user);
      if (!input.videoUrl) throw new Error('Please upload or choose a short video.');
      const lockKey = `${active.uid}:publishVibe`;
      if (!acquireLock(lockKey)) throw new Error('Upload already in progress.');
      try {
        const meta = getOwnerMeta(active);
        const ref = await addDoc(collection(db, 'reels'), {
          ...meta,
          videoUrl: input.videoUrl,
          caption: input.caption.trim() || 'EFADO Vibes Short Video',
          soundTitle: input.soundTitle || 'Original EFADO Sound',
          filterName: input.filterName || 'Natural Bright',
          duetFrom: input.duetFrom || '',
          textOverlay: input.textOverlay || '',
          likes: [],
          favouritedBy: [],
          comments: [],
          shares: 0,
          views: 1,
          status: 'active',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('vibes.publishVibe', err, active.uid);
        throw new Error('Not sent, please try again.');
      } finally {
        releaseLock(lockKey);
      }
    },

    async toggleLikeVibe(user: UserProfile, reelId: string, currentlyLiked: boolean) {
      const active = requireActiveUser(user);
      try {
        await updateDoc(doc(db, 'reels', reelId), {
          likes: currentlyLiked ? arrayRemove(active.uid) : arrayUnion(active.uid),
        });
      } catch (err) {
        await logNexusError('vibes.toggleLikeVibe', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async toggleFavouriteVibe(user: UserProfile, reelId: string, currentlyFav: boolean) {
      const active = requireActiveUser(user);
      await updateDoc(doc(db, 'reels', reelId), {
        favouritedBy: currentlyFav ? arrayRemove(active.uid) : arrayUnion(active.uid),
      });
    },

    async addVibeComment(user: UserProfile, reelId: string, text: string) {
      const active = requireActiveUser(user);
      if (!text.trim()) throw new Error('Please enter a comment.');
      try {
        const meta = getOwnerMeta(active);
        await updateDoc(doc(db, 'reels', reelId), {
          comments: arrayUnion({
            id: `vc_${Date.now()}`,
            userId: meta.userId,
            user: meta.ownerName,
            text: text.trim(),
            createdAtIso: new Date().toISOString(),
          }),
        });
      } catch (err) {
        await logNexusError('vibes.addVibeComment', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async shareVibe(reelId: string) {
      try {
        await updateDoc(doc(db, 'reels', reelId), { shares: increment(1) });
      } catch (err) {
        console.error('[shareVibe]', err);
      }
    },
  },

  moments: {
    async createMoment(
      user: UserProfile,
      input: {
        caption: string;
        photoUrl: string;
        photos?: string[];
        hashtags?: string[];
        taggedPeople?: string[];
        location?: string;
        audience: 'public' | 'close_friends' | 'archive';
        highlightTitle?: string;
      }
    ) {
      const active = requireActiveUser(user);
      if (!input.photoUrl && (!input.photos || input.photos.length === 0)) {
        throw new Error('Please add a clear photo for your Moment.');
      }
      try {
        const meta = getOwnerMeta(active);
        const photos = (input.photos && input.photos.length > 0 ? input.photos : [input.photoUrl]).slice(0, 10);
        const ref = await addDoc(collection(db, 'nexus_moments'), {
          ...meta,
          caption: input.caption.trim() || 'EFADO Moment',
          photoUrl: photos[0],
          photos,
          hashtags: input.hashtags || [],
          taggedPeople: input.taggedPeople || [],
          location: input.location || '',
          audience: input.audience,
          highlightTitle: input.highlightTitle || '',
          likes: [],
          savedBy: [],
          comments: [],
          status: input.audience === 'archive' ? 'archived' : 'active',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('moments.createMoment', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async toggleLikeMoment(user: UserProfile, momentId: string, liked: boolean) {
      const active = requireActiveUser(user);
      try {
        await updateDoc(doc(db, 'nexus_moments', momentId), {
          likes: liked ? arrayRemove(active.uid) : arrayUnion(active.uid),
        });
      } catch (err) {
        await logNexusError('moments.toggleLikeMoment', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async toggleSaveMoment(user: UserProfile, momentId: string, saved: boolean) {
      const active = requireActiveUser(user);
      try {
        await updateDoc(doc(db, 'nexus_moments', momentId), {
          savedBy: saved ? arrayRemove(active.uid) : arrayUnion(active.uid),
        });
      } catch (err) {
        await logNexusError('moments.toggleSaveMoment', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async addMomentComment(user: UserProfile, momentId: string, text: string) {
      const active = requireActiveUser(user);
      if (!text.trim()) throw new Error('Please write a comment.');
      try {
        const meta = getOwnerMeta(active);
        await updateDoc(doc(db, 'nexus_moments', momentId), {
          comments: arrayUnion({
            id: `mc_${Date.now()}`,
            userId: meta.userId,
            authorName: meta.ownerName,
            text: text.trim(),
            createdAtIso: new Date().toISOString(),
          }),
        });
      } catch (err) {
        await logNexusError('moments.addMomentComment', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async toggleCloseFriend(user: UserProfile, targetNameOrUid: string, isClose: boolean) {
      const active = requireActiveUser(user);
      try {
        await setDoc(
          doc(db, 'users', active.uid),
          {
            closeFriends: isClose ? arrayRemove(targetNameOrUid) : arrayUnion(targetNameOrUid),
          },
          { merge: true }
        );
      } catch (err) {
        await logNexusError('moments.toggleCloseFriend', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },
  },

  assembly: {
    async createChannel(
      user: UserProfile,
      input: { name: string; description: string; kind: 'channel' | 'group' | 'broadcast'; maxMembers: number; broadcastOnly?: boolean; topic?: string }
    ) {
      const active = requireActiveUser(user);
      if (input.name.trim().length < 3) throw new Error('Channel name must be at least 3 characters.');
      try {
        const meta = getOwnerMeta(active);
        const ref = await addDoc(collection(db, 'gist_communities'), {
          ...meta,
          name: input.name.trim(),
          description: input.description.trim() || 'Public EFADO Assembly Space',
          kind: input.kind,
          broadcastOnly: Boolean(input.broadcastOnly || input.kind === 'broadcast'),
          topic: input.topic || 'General',
          maxMembers: Math.max(100, Math.min(1000000, Number(input.maxMembers || 1000000))),
          members: [active.uid],
          memberCount: 1,
          slowModeSeconds: 0,
          autoResponder: 'Welcome to the channel! Please read pinned updates first.',
          pinnedMessage: '',
          status: 'active',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('assembly.createChannel', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async postChannelMessage(
      user: UserProfile,
      input: {
        channelId: string;
        content: string;
        msgKind?: 'announcement' | 'message' | 'poll' | 'file' | 'assistant';
        fileName?: string;
        fileUrl?: string;
        topic?: string;
        silent?: boolean;
        scheduledFor?: string;
        poll?: { question: string; options: Array<{ label: string; votes: string[] }> };
      }
    ) {
      const active = requireActiveUser(user);
      const clean = (input.content || '').trim();
      if (!clean && !input.poll && !input.fileUrl) {
        throw new Error('Please write an update or attach a file or poll.');
      }
      try {
        const meta = getOwnerMeta(active);
        const ref = await addDoc(collection(db, 'nexus_assembly_messages'), {
          ...meta,
          channelId: input.channelId,
          content: clean || (input.poll ? input.poll.question : `File: ${input.fileName}`),
          msgKind: input.msgKind || 'message',
          fileName: input.fileName || null,
          fileUrl: input.fileUrl || null,
          topic: input.topic || 'General',
          silent: Boolean(input.silent),
          scheduledFor: input.scheduledFor || null,
          poll: input.poll || null,
          views: 1,
          reactions: {},
          comments: [],
          pinned: false,
          status: input.scheduledFor ? 'scheduled' : 'active',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('assembly.postChannelMessage', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async broadcastToAllChannels(user: UserProfile, channelIds: string[], content: string) {
      const active = requireActiveUser(user);
      const clean = content.trim();
      if (!clean) throw new Error('Write your broadcast announcement first.');
      for (const cid of channelIds.slice(0, 25)) {
        await efadoNexusApi.assembly.postChannelMessage(active, {
          channelId: cid,
          content: clean,
          msgKind: 'announcement',
        });
      }
    },

    async reactChannelMessage(user: UserProfile, msgId: string, emoji: string, current: Record<string, string[]>) {
      const active = requireActiveUser(user);
      const next: Record<string, string[]> = {};
      for (const [k, v] of Object.entries(current || {})) {
        next[k] = (Array.isArray(v) ? v : []).filter((u) => u !== active.uid);
      }
      const had = Array.isArray(current?.[emoji]) && current[emoji].includes(active.uid);
      if (!had) next[emoji] = [...(next[emoji] || []), active.uid];
      await updateDoc(doc(db, 'nexus_assembly_messages', msgId), { reactions: next });
    },

    async addChannelComment(user: UserProfile, msgId: string, text: string) {
      const active = requireActiveUser(user);
      await updateDoc(doc(db, 'nexus_assembly_messages', msgId), {
        comments: arrayUnion({
          id: `ac_${Date.now()}`,
          userId: active.uid,
          authorName: active.displayName || 'Member',
          text: text.trim(),
          createdAtIso: new Date().toISOString(),
        }),
      });
    },

    async voteChannelPoll(user: UserProfile, msgId: string, currentPoll: any, optionIndex: number) {
      const active = requireActiveUser(user);
      if (!currentPoll || !Array.isArray(currentPoll.options)) return;
      try {
        const nextOptions = currentPoll.options.map((o: any, i: number) => {
          const votes = Array.isArray(o.votes) ? o.votes.filter((u: string) => u !== active.uid) : [];
          if (i === optionIndex) votes.push(active.uid);
          return { ...o, votes };
        });
        await updateDoc(doc(db, 'nexus_assembly_messages', msgId), {
          poll: { ...currentPoll, options: nextOptions },
        });
      } catch (err) {
        await logNexusError('assembly.voteChannelPoll', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async pinMessage(channelId: string, msgId: string, content: string) {
      try {
        await updateDoc(doc(db, 'nexus_assembly_messages', msgId), { pinned: true });
        await updateDoc(doc(db, 'gist_communities', channelId), { pinnedMessage: content.slice(0, 280) });
      } catch (err) {
        await logNexusError('assembly.pinMessage', err);
        throw new Error('Not sent, please try again.');
      }
    },

    async updateChannelSettings(channelId: string, settings: { slowModeSeconds?: number; autoResponder?: string; broadcastOnly?: boolean }) {
      try {
        await updateDoc(doc(db, 'gist_communities', channelId), settings);
      } catch (err) {
        await logNexusError('assembly.updateChannelSettings', err);
        throw new Error('Not sent, please try again.');
      }
    },
  },

  mindPro: {
    async askEfadoAi(input: {
      mode: 'write_gist' | 'reply_chat' | 'smart_replies' | 'create_advert' | 'plan_business' | 'reason_partner';
      prompt: string;
      userName: string;
      faculty?: string;
    }) {
      const clean = input.prompt.trim();
      if (clean.length < 2) throw new Error('Please write your question or topic first.');
      const { res, json } = await fetchAiWithTimeout(getBackendUrl('/api/nexus/mind-pro/ai'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: input.mode,
          prompt: clean,
          userName: input.userName || 'Member',
          faculty: input.faculty,
        }),
      });
      if (res.status === 429 || res.status === 504) {
        throw new Error(json?.message || 'Please try again in a minute.');
      }
      if (!res.ok || !json?.success || !json?.reply) {
        throw new Error(json?.message || 'Please try again in a minute.');
      }
      return String(json.reply);
    },

    async getSmartReplies(
      lastMessageText: string,
      userName: string,
      targetLanguage: NexusLanguageCode = 'english'
    ): Promise<string[]> {
      const { res, json } = await fetchAiWithTimeout(getBackendUrl('/api/nexus/smart-replies'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lastMessage: lastMessageText,
          userName: userName || 'Member',
          targetLanguage,
        }),
      });
      if (res.status === 429 || res.status === 504) {
        throw new Error(json?.message || AI_RESTING_MESSAGE);
      }
      if (!res.ok || !json?.success || !Array.isArray(json?.suggestions) || json.suggestions.length === 0) {
        throw new Error(json?.message || AI_RESTING_MESSAGE);
      }
      return json.suggestions.slice(0, 3);
    },

    async verifyVoiceMark(user: UserProfile, audioDurationSec: number, phrase: string, audioUrl?: string) {
      const active = requireActiveUser(user);
      const res = await fetch(getBackendUrl('/api/nexus/voice-verify'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: active.uid,
          audioDurationSec,
          phrase,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Could not verify Voice Mark. Please try again.');
      }
      const meta = getOwnerMeta(active);
      await addDoc(collection(db, 'nexus_mind_pro_entries'), {
        ...meta,
        section: 'voice_mark',
        faculty: 'Voice Mark',
        title: `Voice Signature (${json.voiceMarkCode})`,
        content: phrase.trim() || 'EFADO Voice Mark Registered',
        audioUrl: audioUrl || '',
        voiceMarkCode: json.voiceMarkCode,
        likes: [],
        comments: [],
        status: 'verified',
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
      return json;
    },

    async createFacultyEntry(
      user: UserProfile,
      input: {
        faculty: 'Reason' | 'Logic' | 'Truth' | 'Wisdom' | 'Debate' | 'Ideas';
        title: string;
        content: string;
      }
    ) {
      const active = requireActiveUser(user);
      if (input.title.trim().length < 3 || input.content.trim().length < 5) {
        throw new Error('Please write a clear title and thoughtful note.');
      }
      try {
        const meta = getOwnerMeta(active);
        const ref = await addDoc(collection(db, 'nexus_mind_pro_entries'), {
          ...meta,
          section: 'faculty',
          faculty: input.faculty,
          title: input.title.trim(),
          content: input.content.trim(),
          likes: [],
          comments: [],
          status: 'active',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('mindPro.createFacultyEntry', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async toggleLikeEntry(user: UserProfile, entryId: string, liked: boolean) {
      const active = requireActiveUser(user);
      try {
        await updateDoc(doc(db, 'nexus_mind_pro_entries', entryId), {
          likes: liked ? arrayRemove(active.uid) : arrayUnion(active.uid),
        });
      } catch (err) {
        await logNexusError('mindPro.toggleLikeEntry', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async addEntryComment(user: UserProfile, entryId: string, text: string) {
      const active = requireActiveUser(user);
      if (!text.trim()) throw new Error('Please write your response first.');
      try {
        const meta = getOwnerMeta(active);
        await updateDoc(doc(db, 'nexus_mind_pro_entries', entryId), {
          comments: arrayUnion({
            id: `mp_${Date.now()}`,
            userId: meta.userId,
            authorName: meta.ownerName,
            text: text.trim(),
            createdAtIso: new Date().toISOString(),
          }),
        });
      } catch (err) {
        await logNexusError('mindPro.addEntryComment', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async saveMindTechNote(
      user: UserProfile,
      input: { title: string; note: string; focusMinutes?: number; memoryScore?: number }
    ) {
      const active = requireActiveUser(user);
      try {
        const meta = getOwnerMeta(active);
        const ref = await addDoc(collection(db, 'nexus_mind_pro_sessions'), {
          ...meta,
          title: input.title.trim() || 'Mind Pro Focus Session',
          note: input.note.trim() || 'Completed study and clarity drill.',
          focusMinutes: Number(input.focusMinutes || 0),
          memoryScore: Number(input.memoryScore || 0),
          status: 'completed',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('mindPro.saveMindTechNote', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },

    async sendHumanChatMessage(
      user: UserProfile,
      input: { topic: 'Human Support' | 'Mentor Guidance' | 'Verified Expert' | 'Real Friend Chat'; message: string }
    ) {
      const active = requireActiveUser(user);
      if (input.message.trim().length < 3) {
        throw new Error('Please write what you want to discuss with a real person.');
      }
      try {
        const meta = getOwnerMeta(active);
        const ref = await addDoc(collection(db, 'help_inbox'), {
          userId: meta.userId,
          userEmail: active.email || '',
          userName: meta.ownerName,
          phone: meta.phone || 'Not provided',
          hub: `EFADO Mind Pro (${input.topic})`,
          subject: 'Other',
          message: `[${input.topic}] ${input.message.trim()}`,
          status: 'New',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
        return ref.id;
      } catch (err) {
        await logNexusError('mindPro.sendHumanChatMessage', err, active.uid);
        throw new Error('Not sent, please try again.');
      }
    },
  },

  extra: {
    async translateTextDetailed(
      text: string,
      targetLanguage: NexusLanguageCode,
      options?: { sourceLanguage?: NexusLanguageCode; forceRetry?: boolean; userId?: string }
    ): Promise<{
      translatedText: string;
      source: TranslationSource;
      cached?: boolean;
      skipped?: boolean;
      usedToday?: number;
      remainingToday?: number;
    }> {
      const clean = String(text || '').trim();
      if (!clean) return { translatedText: '', source: 'same_language', skipped: true };
      const fromLang = options?.sourceLanguage || 'auto';

      if (isLikelySameLanguageClient(clean, targetLanguage, options?.sourceLanguage)) {
        return { translatedText: clean, source: 'same_language', skipped: true };
      }

      const dictHit = lookupEfadoLocalDictionary(clean, targetLanguage);
      if (dictHit) {
        return { translatedText: dictHit.translatedText, source: 'local_dictionary' };
      }

      const localHit = getLocalCachedTranslation(targetLanguage, clean);
      if (localHit) {
        return { translatedText: localHit, source: 'cache', cached: true };
      }

      const fsHit = await getFirestoreCachedTranslation(fromLang, targetLanguage, clean);
      if (fsHit) {
        return { translatedText: fsHit, source: 'cache', cached: true };
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        console.warn('GEMINI API FAILED - USING FALLBACK', { targetLanguage, reason: 'OFFLINE' });
        throw new Error(TRANSLATION_UNAVAILABLE_MESSAGE);
      }

      try {
        const userId = options?.userId || auth.currentUser?.uid || undefined;
        const { res, json } = await fetchAiWithTimeout(getBackendUrl('/api/translate'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: clean,
            targetLanguage,
            sourceLanguage: options?.sourceLanguage,
            forceRetry: Boolean(options?.forceRetry),
            userId,
          }),
        });
        if (res.ok && json?.success && json?.translatedText) {
          const out = String(json.translatedText);
          const source: TranslationSource =
            json.source === 'local_dictionary'
              ? 'local_dictionary'
              : json.source === 'same_language' || json.skipped
                ? 'same_language'
                : json.source === 'cache' || json.cached
                  ? 'cache'
                  : 'gemini';
          if (source === 'gemini') {
            console.log('GEMINI API CALLED - SUCCESS', {
              route: '/api/translate',
              targetLanguage,
              model: json.model || 'gemini-3.5-flash-lite',
            });
            void saveFirestoreCachedTranslation(fromLang, targetLanguage, clean, out, json.model || 'gemini-3.5-flash-lite');
          } else if (source === 'cache') {
            setLocalCachedTranslation(targetLanguage, clean, out);
          }
          return {
            translatedText: out,
            source,
            cached: source === 'cache',
            skipped: source === 'same_language',
            usedToday: json.usedToday,
            remainingToday: json.remainingToday,
          };
        }
        if (json?.limitReached || json?.reason === 'DAILY_FREE_LIMIT_REACHED') {
          throw new Error(USER_DAILY_LIMIT_MESSAGE);
        }
        console.warn('GEMINI API FAILED - USING FALLBACK', {
          route: '/api/translate',
          targetLanguage,
          status: res.status,
          reason: json?.reason || 'UPSTREAM_ERROR',
        });
        throw new Error(TRANSLATION_UNAVAILABLE_MESSAGE);
      } catch (err: any) {
        if (err?.message === USER_DAILY_LIMIT_MESSAGE) {
          throw err;
        }
        console.warn('GEMINI API FAILED - USING FALLBACK', {
          route: '/api/translate',
          targetLanguage,
          reason: err?.message || 'NETWORK_ERROR',
        });
        throw new Error(TRANSLATION_UNAVAILABLE_MESSAGE);
      }
    },

    async translateText(
      text: string,
      targetLanguage: NexusLanguageCode,
      options?: { sourceLanguage?: NexusLanguageCode; forceRetry?: boolean; userId?: string }
    ): Promise<string> {
      const detailed = await efadoNexusApi.extra.translateTextDetailed(text, targetLanguage, options);
      return detailed.translatedText;
    },

    async transcribeVoice(
      inputOrBase64?:
        | string
        | {
            audioBase64?: string;
            audioUrl?: string;
            mimeType?: string;
            targetLanguage?: NexusLanguageCode;
            forceTranslate?: boolean;
          },
      mimeType = 'audio/webm',
      transcriptHint = ''
    ): Promise<string> {
      const payload =
        typeof inputOrBase64 === 'object' && inputOrBase64 !== null
          ? inputOrBase64
          : {
              audioBase64: inputOrBase64 || '',
              mimeType,
              transcriptHint,
            };
      const { res, json } = await fetchAiWithTimeout(getBackendUrl('/api/nexus/voice-transcribe'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 429 || res.status === 504) {
        throw new Error('Please try again in a minute.');
      }
      if (!res.ok || !json?.success || !json?.transcript) {
        throw new Error(json?.message || 'Could not convert voice note to text. Please try again.');
      }
      return String(json.transcript);
    },

    async synthesizeSpeech(
      text: string,
      language: NexusLanguageCode = 'english',
      voice = 'Kore'
    ): Promise<string> {
      const { res, json } = await fetchAiWithTimeout(getBackendUrl('/api/nexus/tts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language, voice }),
      });
      if (res.status === 429 || res.status === 504) {
        throw new Error('Please try again in a minute.');
      }
      if (!res.ok || !json?.success || !json?.audioBase64) {
        throw new Error(json?.message || 'Text-to-voice is unavailable right now.');
      }
      return `data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`;
    },

    async summarizeChat(
      messages: Array<{ senderName?: string; content?: string; transcript?: string }>,
      roomName: string,
      targetLanguage: NexusLanguageCode = 'english'
    ): Promise<string> {
      const { res, json } = await fetchAiWithTimeout(getBackendUrl('/api/nexus/summarize-chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, roomName, targetLanguage }),
      });
      if (res.status === 429 || res.status === 504) {
        throw new Error('Please try again in a minute.');
      }
      if (!res.ok || !json?.success || !json?.summary) {
        throw new Error(json?.message || 'Could not summarize this chat right now.');
      }
      return String(json.summary);
    },

    async rewriteText(
      text: string,
      mode: 'grammar' | 'formal' | 'friendly' | 'pidgin',
      forceRetry = false
    ): Promise<string> {
      const { res, json } = await fetchAiWithTimeout(getBackendUrl('/api/nexus/rewrite'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, mode, forceRetry }),
      });
      if (res.status === 429 || res.status === 504) {
        throw new Error(json?.message || AI_RESTING_MESSAGE);
      }
      if (!res.ok || !json?.success || !json?.rewrittenText) {
        throw new Error(json?.message || AI_RESTING_MESSAGE);
      }
      return String(json.rewrittenText);
    },

    async sendMoneyInChat(input: {
      receiverId: string;
      receiverName: string;
      amount: number;
      kind: 'CASH' | 'COIN' | 'AIRTIME';
      phone?: string;
      network?: string;
      note?: string;
      roomId: string;
    }) {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Please sign in first to send money in chat.');
      const res = await fetch(getBackendUrl('/api/nexus/chat-transfer'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Transfer failed.');
      }
      return json.receipt;
    },

    async processCreatorVault(input: {
      mode: 'translate' | 'rewrite' | 'voice_translate';
      text: string;
      targetLanguage?: NexusLanguageCode;
      sourceLanguage?: NexusLanguageCode;
      rewriteMode?: 'grammar' | 'formal' | 'friendly' | 'pidgin';
      voice?: string;
      forceRetry?: boolean;
      userId?: string;
      ownerId?: string;
      roomId?: string;
      messageId?: string;
      vaultEntryId?: string;
    }): Promise<
      | {
          success: true;
          mode: 'translate' | 'rewrite' | 'voice_translate';
          deliveredText?: string;
          deliveredAudioBase64?: string;
          deliveredMimeType?: string;
          targetLanguage?: string;
          source?: TranslationSource;
          cached?: boolean;
          skipped?: boolean;
          fallback?: 'original';
        }
      | {
          success: false;
          reason: string;
          resting?: boolean;
          limitReached?: boolean;
          queued?: boolean;
          queueId?: string;
          status?: string;
          nextRetryAtMs?: number;
          fallback?: 'original';
          recipientPlaceholder: string;
          message: string;
        }
    > {
      const fromLang = input.sourceLanguage || 'auto';
      const userId = input.userId || input.ownerId || auth.currentUser?.uid || undefined;

      if (input.mode === 'translate' && input.targetLanguage) {
        if (isLikelySameLanguageClient(input.text, input.targetLanguage, input.sourceLanguage)) {
          return {
            success: true,
            mode: 'translate',
            deliveredText: input.text.trim(),
            targetLanguage: input.targetLanguage,
            source: 'same_language',
            skipped: true,
          };
        }
        const dictHit = lookupEfadoLocalDictionary(input.text, input.targetLanguage);
        if (dictHit) {
          return {
            success: true,
            mode: 'translate',
            deliveredText: dictHit.translatedText,
            targetLanguage: input.targetLanguage,
            source: 'local_dictionary',
          };
        }
        const localHit = getLocalCachedTranslation(input.targetLanguage, input.text);
        if (localHit) {
          return {
            success: true,
            mode: 'translate',
            deliveredText: localHit,
            targetLanguage: input.targetLanguage,
            source: 'cache',
            cached: true,
          };
        }
        const fsHit = await getFirestoreCachedTranslation(fromLang, input.targetLanguage, input.text);
        if (fsHit) {
          return {
            success: true,
            mode: 'translate',
            deliveredText: fsHit,
            targetLanguage: input.targetLanguage,
            source: 'cache',
            cached: true,
          };
        }
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          console.warn('GEMINI API FAILED - USING FALLBACK', { targetLanguage: input.targetLanguage, reason: 'OFFLINE' });
          return {
            success: false,
            fallback: 'original',
            reason: 'OFFLINE',
            resting: true,
            recipientPlaceholder: TRANSLATION_UNAVAILABLE_MESSAGE,
            message: TRANSLATION_UNAVAILABLE_MESSAGE,
          };
        }
      }
      try {
        const { res, json } = await fetchAiWithTimeout(getBackendUrl('/api/nexus/creator-vault/process'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...input, userId, originalText: input.text }),
        });
        if (res.ok && json?.success) {
          const source: TranslationSource | undefined =
            json.source === 'local_dictionary'
              ? 'local_dictionary'
              : json.source === 'same_language' || json.skipped
                ? 'same_language'
                : json.source === 'cache' || json.cached
                  ? 'cache'
                  : input.mode === 'translate'
                    ? 'gemini'
                    : undefined;
          if (input.mode === 'translate' && input.targetLanguage && json.deliveredText) {
            if (source === 'gemini') {
              void saveFirestoreCachedTranslation(
                fromLang,
                input.targetLanguage,
                input.text,
                String(json.deliveredText),
                json.model || 'gemini-3.5-flash-lite'
              );
            } else if (source === 'cache') {
              setLocalCachedTranslation(input.targetLanguage, input.text, String(json.deliveredText));
            }
          }
          if (source === 'gemini') {
            console.log('GEMINI API CALLED - SUCCESS', {
              route: '/api/nexus/creator-vault/process',
              mode: input.mode,
              targetLanguage: input.targetLanguage,
              model: json.model || 'gemini-3.5-flash-lite',
            });
          }
          return {
            success: true,
            mode: input.mode,
            deliveredText: json.deliveredText,
            deliveredAudioBase64: json.deliveredAudioBase64,
            deliveredMimeType: json.deliveredMimeType,
            targetLanguage: json.targetLanguage,
            source,
            cached: source === 'cache',
            skipped: source === 'same_language',
          };
        }
        const limitHit = Boolean(json?.limitReached || json?.reason === 'DAILY_FREE_LIMIT_REACHED');
        const msg = limitHit ? USER_DAILY_LIMIT_MESSAGE : TRANSLATION_UNAVAILABLE_MESSAGE;
        console.warn('GEMINI API FAILED - USING FALLBACK', {
          route: '/api/nexus/creator-vault/process',
          mode: input.mode,
          targetLanguage: input.targetLanguage,
          status: res.status,
          reason: json?.reason || 'UPSTREAM_ERROR',
        });
        return {
          success: false,
          fallback: 'original',
          limitReached: limitHit,
          reason: json?.reason || (res.status === 429 ? 'QUOTA_EXCEEDED' : res.status === 504 ? 'TIMEOUT' : 'upstream_error'),
          resting: Boolean(json?.resting || res.status === 429 || res.status === 504),
          recipientPlaceholder: msg,
          message: msg,
        };
      } catch (err: any) {
        console.warn('GEMINI API FAILED - USING FALLBACK', {
          route: '/api/nexus/creator-vault/process',
          mode: input.mode,
          targetLanguage: input.targetLanguage,
          reason: err?.message || 'NETWORK_ERROR',
        });
        return {
          success: false,
          fallback: 'original',
          reason: 'network_or_timeout',
          resting: true,
          recipientPlaceholder: TRANSLATION_UNAVAILABLE_MESSAGE,
          message: TRANSLATION_UNAVAILABLE_MESSAGE,
        };
      }
    },

    async enqueueOfflineAi(input: {
      ownerId: string;
      roomId: string;
      messageId?: string;
      vaultEntryId?: string;
      originalText: string;
      sourceLanguage?: NexusLanguageCode;
      targetLanguage: NexusLanguageCode;
    }) {
      try {
        const res = await fetch(getBackendUrl('/api/nexus/offline-queue/enqueue'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        return await res.json().catch(() => null);
      } catch {
        return null;
      }
    },

    async getOfflineAiQueue(ownerId: string) {
      if (!ownerId) return [];
      try {
        const res = await fetch(getBackendUrl(`/api/nexus/offline-queue?ownerId=${encodeURIComponent(ownerId)}`));
        const json = await res.json().catch(() => ({}));
        return Array.isArray(json?.items) ? json.items : [];
      } catch {
        return [];
      }
    },

    async flushOfflineAiQueue(ownerId: string, forceAll = false) {
      try {
        const res = await fetch(getBackendUrl('/api/nexus/offline-queue/flush'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ownerId, forceAll }),
        });
        const json = await res.json().catch(() => ({}));
        return {
          resolvedCount: Number(json?.resolvedCount || 0),
          items: Array.isArray(json?.items) ? json.items : [],
        };
      } catch {
        return { resolvedCount: 0, items: [] };
      }
    },

    async getAiQuotaStatus(userId?: string) {
      const qs = userId ? `?userId=${encodeURIComponent(userId)}` : '';
      const res = await fetch(getBackendUrl(`/api/nexus/ai-quota-status${qs}`));
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error('Quota status unavailable.');
      return json;
    },
  },

  notifications: {
    async markAsRead(notificationId: string) {
      try {
        await updateDoc(doc(db, 'efado_notifications', notificationId), { isRead: true });
      } catch {}
    },
    async markAllAsRead(notificationIds: string[]) {
      for (const nid of notificationIds.slice(0, 50)) {
        await updateDoc(doc(db, 'efado_notifications', nid), { isRead: true }).catch(() => {});
      }
    },
    async deleteItem(collectionName: string, docId: string) {
      await deleteDoc(doc(db, collectionName, docId));
    },
  },

  gistWorld: {
    async getOverview() {
      const res = await fetch(getBackendUrl('/api/gist-world/overview'));
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Overview unavailable');
      return json;
    },

    async fetchFeed(params?: { continent?: string; category?: string; kind?: string; search?: string; limit?: number }) {
      const qs = new URLSearchParams();
      if (params?.continent) qs.set('continent', params.continent);
      if (params?.category) qs.set('category', params.category);
      if (params?.kind) qs.set('kind', params.kind);
      if (params?.search) qs.set('search', params.search);
      if (params?.limit) qs.set('limit', String(params.limit));
      const res = await fetch(getBackendUrl(`/api/gist-world/feed?${qs.toString()}`));
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Feed unavailable');
      return json;
    },

    async createGlobalPost(
      user: UserProfile,
      input: {
        content: string;
        continent?: string;
        category?: string;
        groupId?: string;
        feeling?: string;
        location?: string;
        taggedFriends?: string[];
        media?: Array<{ type: 'image' | 'video' | 'audio' | 'file'; url: string; name?: string }>;
        poll?: { question: string; options: Array<{ label: string; votes: string[] }> };
        event?: { title: string; date: string; location: string; rsvps?: Record<string, 'YES' | 'MAYBE' | 'NO'> };
        marketplaceItem?: { title: string; price: number; condition?: string };
      }
    ) {
      const active = requireActiveUser(user);
      const token = await auth.currentUser?.getIdToken().catch(() => '');
      if (token) {
        try {
          const res = await fetch(getBackendUrl('/api/gist-world/feed/post'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ...input,
              authorName: active.displayName || active.email?.split('@')[0] || 'EFADO Member',
              authorPhoto: active.photoURL || '',
            }),
          });
          const json = await res.json().catch(() => ({}));
          if (res.ok && json?.success) {
            return { id: String(json.id), post: json.post };
          }
          if (res.status >= 400 && res.status < 500 && json?.message) {
            throw new Error(json.message);
          }
        } catch (err: any) {
          if (err?.message?.includes('exceed') || err?.message?.includes('Too many')) throw err;
        }
      }
      return efadoNexusApi.feed.createPost(active, input as any);
    },

    async fetchStories(continent?: string) {
      const qs = continent ? `?continent=${encodeURIComponent(continent)}` : '';
      const res = await fetch(getBackendUrl(`/api/gist-world/stories${qs}`));
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Stories unavailable');
      return json;
    },

    async createGlobalStory(
      user: UserProfile,
      input: { caption: string; mediaUrl?: string; continent?: string; location?: string; kind?: 'story' | 'highlight' }
    ) {
      const active = requireActiveUser(user);
      const token = await auth.currentUser?.getIdToken().catch(() => '');
      if (token) {
        try {
          const res = await fetch(getBackendUrl('/api/gist-world/stories'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ...input,
              ownerName: active.displayName || active.email?.split('@')[0] || 'EFADO Member',
              authorPhoto: active.photoURL || '',
            }),
          });
          const json = await res.json().catch(() => ({}));
          if (res.ok && json?.success) return String(json.id);
        } catch {}
      }
      return efadoNexusApi.stories.createStory(active, input);
    },

    async markStoryViewed(storyId: string) {
      const token = await auth.currentUser?.getIdToken().catch(() => '');
      if (!token) return;
      await fetch(getBackendUrl(`/api/gist-world/stories/${encodeURIComponent(storyId)}/view`), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    },

    async fetchGroups(params?: { continent?: string; search?: string }) {
      const qs = new URLSearchParams();
      if (params?.continent) qs.set('continent', params.continent);
      if (params?.search) qs.set('search', params.search);
      const res = await fetch(getBackendUrl(`/api/gist-world/groups?${qs.toString()}`));
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Groups unavailable');
      return json;
    },

    async createGroupOrChannel(
      user: UserProfile,
      input: {
        kind: 'GROUP' | 'CHANNEL';
        name: string;
        description: string;
        category?: string;
        continent?: string;
        privacy?: 'PUBLIC' | 'PRIVATE';
        rules?: string;
        onlyAdminsCanPost?: boolean;
      }
    ) {
      const active = requireActiveUser(user);
      const token = await auth.currentUser?.getIdToken().catch(() => '');
      if (token) {
        try {
          const res = await fetch(getBackendUrl('/api/gist-world/groups'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ...input,
              ownerName: active.displayName || active.email?.split('@')[0] || 'EFADO Member',
            }),
          });
          const json = await res.json().catch(() => ({}));
          if (res.ok && json?.success) return json;
        } catch {}
      }
      if (input.kind === 'CHANNEL') {
        const id = await efadoNexusApi.connect.createBroadcastChannel(active, input.name, input.description);
        return { success: true, id, kind: 'CHANNEL' };
      }
      const id = await efadoNexusApi.feed.createGroup(active, input.name, input.description, input.category || 'Community', {
        privacy: input.privacy,
        rules: input.rules,
        onlyAdminsCanPost: input.onlyAdminsCanPost,
      });
      return { success: true, id, kind: 'GROUP' };
    },

    async fetchLiveEvents(continent?: string) {
      const qs = continent ? `?continent=${encodeURIComponent(continent)}` : '';
      const res = await fetch(getBackendUrl(`/api/gist-world/live-events${qs}`));
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Live & Events unavailable');
      return json;
    },

    async fetchPollsTrends(continent?: string) {
      const qs = continent ? `?continent=${encodeURIComponent(continent)}` : '';
      const res = await fetch(getBackendUrl(`/api/gist-world/polls-trends${qs}`));
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Polls & Trends unavailable');
      return json;
    },

    async createPoll(user: UserProfile, input: { question: string; options: string[]; continent?: string }) {
      const active = requireActiveUser(user);
      const token = await auth.currentUser?.getIdToken().catch(() => '');
      if (token) {
        try {
          const res = await fetch(getBackendUrl('/api/gist-world/polls'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ...input,
              authorName: active.displayName || active.email?.split('@')[0] || 'EFADO Member',
            }),
          });
          const json = await res.json().catch(() => ({}));
          if (res.ok && json?.success) return json;
        } catch {}
      }
      return efadoNexusApi.feed.createPost(active, {
        content: input.question,
        category: 'POLL',
        poll: {
          question: input.question,
          options: input.options.map((label) => ({ label, votes: [] })),
        },
      });
    },

    async fetchCreators() {
      const token = await auth.currentUser?.getIdToken().catch(() => '');
      const res = await fetch(getBackendUrl('/api/gist-world/creators'), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Creators & Rewards unavailable');
      return json;
    },

    async claimReward(user: UserProfile, rewardId: string) {
      requireActiveUser(user);
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error('Please sign in first to claim your reward.');
      const res = await fetch(getBackendUrl('/api/gist-world/creators/claim-reward'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rewardId }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Could not claim reward.');
      }
      return json;
    },

    async exploreContinent(continent: string) {
      const res = await fetch(getBackendUrl(`/api/gist-world/explore?continent=${encodeURIComponent(continent)}`));
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Continent explore unavailable');
      return json;
    },

    async searchGlobal(q: string, continent?: string) {
      const qs = new URLSearchParams({ q });
      if (continent) qs.set('continent', continent);
      const res = await fetch(getBackendUrl(`/api/gist-world/search?${qs.toString()}`));
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Search failed');
      return json;
    },
  },
};

export interface EfadoWebRtcCallbacks {
  onLocalStream?: (stream: MediaStream) => void;
  onRemoteStream?: (stream: MediaStream) => void;
  onStatus?: (status: 'connecting' | 'connected' | 'reconnecting' | 'ended') => void;
}

export async function startEfadoWebRtcSession(
  opts: {
    collectionName: 'lives' | 'calls';
    sessionId: string;
    role: 'host' | 'viewer';
    video: boolean;
    quality?: 'low' | 'medium' | 'high';
    recordReplay?: boolean;
  },
  callbacks: EfadoWebRtcCallbacks = {}
) {
  let localStream: MediaStream | null = null;
  let pc: RTCPeerConnection | null = null;
  let recorder: MediaRecorder | null = null;
  const recordedChunks: Blob[] = [];
  let reconnectTimer: any = null;
  let stopped = false;

  const videoConstraints =
    opts.quality === 'low'
      ? { width: 426, height: 240, frameRate: 15 }
      : opts.quality === 'medium'
        ? { width: 854, height: 480, frameRate: 24 }
        : { width: 1280, height: 720, frameRate: 30 };

  callbacks.onStatus?.('connecting');

  let mediaMimeType = opts.video ? 'video/webm' : 'audio/webm';

  if (opts.role === 'host') {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        localStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            noiseSuppression: true,
            echoCancellation: true,
            autoGainControl: true,
          },
          video: opts.video ? videoConstraints : false,
        });
      } catch (primaryMediaErr) {
        if (opts.video) {
          // Graceful fallback to mic-only if camera hardware is unavailable
          localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false }).catch(() => null);
          mediaMimeType = 'audio/webm';
        }
        if (!localStream) {
          throw primaryMediaErr;
        }
      }
    }
    if (localStream) {
      callbacks.onLocalStream?.(localStream);

      if (opts.recordReplay && typeof MediaRecorder !== 'undefined') {
        try {
          const preferredTypes = opts.video
            ? ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
            : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
          const supportedMime = preferredTypes.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
          recorder = supportedMime
            ? new MediaRecorder(localStream, { mimeType: supportedMime })
            : new MediaRecorder(localStream);
          if (recorder.mimeType) mediaMimeType = recorder.mimeType.split(';')[0];
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) recordedChunks.push(ev.data);
          };
          recorder.start(1000);
        } catch {
          // Recording optional if codec unsupported
        }
      }
    }
  }

  let unsubSig: (() => void) | null = null;

  const createPeer = async () => {
    if (stopped) return;
    unsubSig?.();
    pc?.close();
    pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    if (localStream) {
      localStream.getTracks().forEach((track) => pc?.addTrack(track, localStream!));
    }

    const remoteStream = new MediaStream();
    pc.ontrack = (ev) => {
      ev.streams[0]?.getTracks().forEach((t) => remoteStream.addTrack(t));
      callbacks.onRemoteStream?.(remoteStream);
    };

    pc.onconnectionstatechange = () => {
      if (!pc || stopped) return;
      if (pc.connectionState === 'connected') {
        callbacks.onStatus?.('connected');
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        callbacks.onStatus?.('reconnecting');
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(() => {
          if (!stopped) createPeer().catch(() => {});
        }, 5000);
      }
    };

    const sigRef = collection(db, opts.collectionName, opts.sessionId, 'signals');
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        addDoc(sigRef, {
          fromRole: opts.role,
          type: 'candidate',
          candidate: ev.candidate.toJSON(),
          createdAtIso: new Date().toISOString(),
        }).catch(() => {});
      }
    };

    if (opts.role === 'host') {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await setDoc(
        doc(db, opts.collectionName, opts.sessionId, 'signals', 'offer'),
        { type: 'offer', sdp: offer.sdp, createdAtIso: new Date().toISOString() },
        { merge: true }
      ).catch(() => {});
    } else {
      const offerSnap = await getDoc(doc(db, opts.collectionName, opts.sessionId, 'signals', 'offer'));
      if (offerSnap.exists() && offerSnap.data()?.sdp) {
        await pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp: offerSnap.data()!.sdp }));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await setDoc(
          doc(db, opts.collectionName, opts.sessionId, 'signals', 'answer'),
          { type: 'answer', sdp: answer.sdp, createdAtIso: new Date().toISOString() },
          { merge: true }
        ).catch(() => {});
      }
    }

    unsubSig = onSnapshot(query(sigRef, limit(50)), (snap) => {
      snap.docChanges().forEach(async (chg) => {
        if (chg.type !== 'added' && chg.type !== 'modified') return;
        const d = chg.doc.data() as any;
        if (!pc) return;
        if (opts.role === 'host' && chg.doc.id === 'answer' && d?.sdp && !pc.currentRemoteDescription) {
          await pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp: d.sdp })).catch(() => {});
        } else if (d?.type === 'candidate' && d?.fromRole !== opts.role && d?.candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(d.candidate)).catch(() => {});
        }
      });
    });

    callbacks.onStatus?.('connected');
  };

  await createPeer().catch(() => {});

  return {
    getLocalStream: () => localStream,
    setMuted: (muted: boolean) => {
      localStream?.getAudioTracks().forEach((t) => {
        t.enabled = !muted;
      });
    },
    setCameraEnabled: (enabled: boolean) => {
      localStream?.getVideoTracks().forEach((t) => {
        t.enabled = enabled;
      });
    },
    flipCamera: async () => {
      if (!localStream || !opts.video) return;
      const currentTrack = localStream.getVideoTracks()[0];
      const currentFacing = currentTrack?.getSettings()?.facingMode || 'user';
      const nextFacing = currentFacing === 'user' ? 'environment' : 'user';
      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: nextFacing },
      });
      const nextTrack = nextStream.getVideoTracks()[0];
      if (nextTrack) {
        if (currentTrack) {
          localStream.removeTrack(currentTrack);
          currentTrack.stop();
        }
        localStream.addTrack(nextTrack);
        const sender = pc?.getSenders().find((s) => s.track?.kind === 'video');
        await sender?.replaceTrack(nextTrack).catch(() => {});
        callbacks.onLocalStream?.(localStream);
      }
    },
    startScreenShare: async () => {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        throw new Error('Screen sharing is not supported on this device.');
      }
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const screenTrack = screenStream.getVideoTracks()[0];
      if (screenTrack && pc) {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
        if (sender) {
          await sender.replaceTrack(screenTrack).catch(() => {});
        } else {
          pc.addTrack(screenTrack, screenStream);
        }
        callbacks.onLocalStream?.(screenStream);
      }
      return screenStream;
    },
    stopScreenShare: async (screenStream?: MediaStream | null) => {
      screenStream?.getTracks().forEach((t) => t.stop());
      const camTrack = localStream?.getVideoTracks()[0];
      if (camTrack && pc) {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
        await sender?.replaceTrack(camTrack).catch(() => {});
        if (localStream) callbacks.onLocalStream?.(localStream);
      }
    },
    replaceVideoTrack: async (nextTrack: MediaStreamTrack | null, previewStream?: MediaStream | null) => {
      const target = nextTrack || localStream?.getVideoTracks()[0] || null;
      if (target && pc) {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
        if (sender) {
          await sender.replaceTrack(target).catch(() => {});
        }
      }
      if (previewStream) callbacks.onLocalStream?.(previewStream);
      else if (localStream) callbacks.onLocalStream?.(localStream);
    },
    replaceAudioTrack: async (nextTrack: MediaStreamTrack | null) => {
      const target = nextTrack || localStream?.getAudioTracks()[0] || null;
      if (target && pc) {
        const sender = pc.getSenders().find((s) => s.track?.kind === 'audio');
        if (sender) {
          await sender.replaceTrack(target).catch(() => {});
        }
      }
    },
    stop: async (): Promise<Blob | null> => {
      stopped = true;
      clearTimeout(reconnectTimer);
      unsubSig?.();
      callbacks.onStatus?.('ended');
      const replayBlob = await new Promise<Blob | null>((resolve) => {
        if (recorder && recorder.state !== 'inactive') {
          recorder.onstop = () => {
            resolve(
              recordedChunks.length > 0
                ? new Blob(recordedChunks, { type: mediaMimeType })
                : null
            );
          };
          recorder.stop();
        } else {
          resolve(
            recordedChunks.length > 0
              ? new Blob(recordedChunks, { type: mediaMimeType })
              : null
          );
        }
      });
      localStream?.getTracks().forEach((t) => t.stop());
      pc?.close();
      return replayBlob;
    },
  };
}


