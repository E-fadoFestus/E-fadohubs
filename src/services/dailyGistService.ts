import {
  addDoc,
  auth,
  collection,
  db,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  storage,
  storageRef,
  uploadBytesResumable,
  getDownloadURL,
} from '../firebase';
import { getBackendUrl } from '../config/backend';
import type { UserProfile } from '../types';

export type DailyGistChoice = 'A' | 'B';

export type DailyGistWinner = 'A' | 'B' | 'Tie' | null;

export interface DailyGistComputedResult {
  countA: number;
  countB: number;
  total: number;
  pctA: number;
  pctB: number;
  winner: DailyGistWinner;
}

export interface DailyGistDoc {
  dateKey: string;
  question: string;
  optionALabel: string;
  optionBLabel: string;
  optionADesc: string;
  optionBDesc: string;
  imageAUrl: string | null;
  imageBUrl: string | null;
  sponsorName: string;
  sponsorTagline: string;
  sponsorLogoUrl: string | null;
  votesA: number;
  votesB: number;
  updatedAt?: any;
  updatedBy?: string;
  standardizedAnswer?: string;
  answerStatus?: 'draft' | 'approved';
  answerApprovedBy?: string;
  answerApprovedAt?: any;
  resultA?: number;
  resultB?: number;
  resultTotal?: number;
  winner?: DailyGistWinner;
}

export interface DailyGistVoteDoc {
  userId: string;
  userName?: string;
  userPhoto?: string;
  choice: DailyGistChoice;
  reason: string;
  dateKey: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface DailyGistReplyDoc {
  id: string;
  uid: string;
  name: string;
  photo: string;
  text: string;
  createdAt?: any;
}

export const DAILY_GIST_ADMIN_EMAILS = [
  'efado226@gmail.com',
  'efadofestus@gmail.com',
  'festdanemh@gmail.com',
];

export const MAX_REASON_LENGTH = 280;
export const MAX_REPLY_LENGTH = 300;

export function isDailyGistAdmin(user: UserProfile | null | undefined): boolean {
  if (!user) return false;
  const email = String(user.email || '').trim().toLowerCase();
  if (email && DAILY_GIST_ADMIN_EMAILS.includes(email)) return true;
  if (String((user as any).role || '').trim().toLowerCase() === 'admin') return true;
  if ((user as any).isAdmin === true) return true;
  return false;
}

/**
 * Returns the YYYY-MM-DD key in Africa/Lagos (WAT, UTC+1) so the daily reset
 * always aligns with 12:00 Midnight Nigerian time.
 */
export function getLagosDateKey(nowMs: number = Date.now()): string {
  const lagosOffsetMs = 60 * 60 * 1000;
  const d = new Date(nowMs + lagosOffsetMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Returns HH:MM:SS remaining until 12:00 Midnight Africa/Lagos (WAT, UTC+1).
 */
export function formatCountdownToLagosMidnight(nowMs: number = Date.now()): string {
  const lagosOffsetMs = 60 * 60 * 1000;
  const lagosNow = new Date(nowMs + lagosOffsetMs);
  const nextMidnightUtcMs =
    Date.UTC(
      lagosNow.getUTCFullYear(),
      lagosNow.getUTCMonth(),
      lagosNow.getUTCDate() + 1,
      0,
      0,
      0,
      0
    ) - lagosOffsetMs;
  const diffSec = Math.max(0, Math.floor((nextMidnightUtcMs - nowMs) / 1000));
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

export function getDefaultDailyGist(dateKey: string = getLagosDateKey()): DailyGistDoc {
  return {
    dateKey,
    question: 'Is one wife better than many wives?',
    optionALabel: 'One Wife Is Better',
    optionBLabel: 'Many Wives Are Better',
    optionADesc: 'One man, one wife, one love at home.',
    optionBDesc: 'A larger family with shared support at home.',
    imageAUrl: null,
    imageBUrl: null,
    sponsorName: '',
    sponsorTagline: '',
    sponsorLogoUrl: null,
    votesA: 0,
    votesB: 0,
  };
}

/**
 * Returns the previous YYYY-MM-DD key in Africa/Lagos (WAT, UTC+1).
 */
export function getPreviousLagosDateKey(nowMs: number = Date.now()): string {
  const lagosOffsetMs = 60 * 60 * 1000;
  const d = new Date(nowMs + lagosOffsetMs);
  const prev = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - 1));
  const y = prev.getUTCFullYear();
  const m = String(prev.getUTCMonth() + 1).padStart(2, '0');
  const day = String(prev.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computeDailyResult(rawA: number, rawB: number): DailyGistComputedResult {
  const countA = Math.max(0, Math.floor(Number(rawA) || 0));
  const countB = Math.max(0, Math.floor(Number(rawB) || 0));
  const total = countA + countB;
  if (total === 0) {
    return { countA: 0, countB: 0, total: 0, pctA: 0, pctB: 0, winner: null };
  }
  const pctA = Math.round((countA / total) * 100);
  const pctB = 100 - pctA;
  const winner: DailyGistWinner = countA > countB ? 'A' : countB > countA ? 'B' : 'Tie';
  return { countA, countB, total, pctA, pctB, winner };
}

function normalizeDailyGist(dateKey: string, raw: Record<string, any> | undefined): DailyGistDoc {
  const fallback = getDefaultDailyGist(dateKey);
  if (!raw) return fallback;
  const rawStatus = String(raw.answerStatus || '').toLowerCase();
  const answerStatus: 'draft' | 'approved' | undefined =
    rawStatus === 'approved' ? 'approved' : rawStatus === 'draft' ? 'draft' : undefined;
  const rawWinner = String(raw.winner || '');
  const winner: DailyGistWinner | undefined =
    rawWinner === 'A' || rawWinner === 'B' || rawWinner === 'Tie'
      ? rawWinner
      : raw.winner === null
        ? null
        : undefined;
  return {
    dateKey,
    question: String(raw.question || fallback.question).trim() || fallback.question,
    optionALabel: String(raw.optionALabel || fallback.optionALabel).trim() || fallback.optionALabel,
    optionBLabel: String(raw.optionBLabel || fallback.optionBLabel).trim() || fallback.optionBLabel,
    optionADesc: String(raw.optionADesc ?? fallback.optionADesc).trim(),
    optionBDesc: String(raw.optionBDesc ?? fallback.optionBDesc).trim(),
    imageAUrl: raw.imageAUrl ? String(raw.imageAUrl) : null,
    imageBUrl: raw.imageBUrl ? String(raw.imageBUrl) : null,
    sponsorName: String(raw.sponsorName || '').trim(),
    sponsorTagline: String(raw.sponsorTagline || '').trim(),
    sponsorLogoUrl: raw.sponsorLogoUrl ? String(raw.sponsorLogoUrl) : null,
    votesA: Math.max(0, Math.floor(Number(raw.votesA) || 0)),
    votesB: Math.max(0, Math.floor(Number(raw.votesB) || 0)),
    updatedAt: raw.updatedAt,
    updatedBy: raw.updatedBy ? String(raw.updatedBy) : undefined,
    standardizedAnswer: raw.standardizedAnswer ? String(raw.standardizedAnswer) : undefined,
    answerStatus,
    answerApprovedBy: raw.answerApprovedBy ? String(raw.answerApprovedBy) : undefined,
    answerApprovedAt: raw.answerApprovedAt,
    resultA: typeof raw.resultA === 'number' ? Math.max(0, Math.floor(raw.resultA)) : undefined,
    resultB: typeof raw.resultB === 'number' ? Math.max(0, Math.floor(raw.resultB)) : undefined,
    resultTotal:
      typeof raw.resultTotal === 'number' ? Math.max(0, Math.floor(raw.resultTotal)) : undefined,
    winner,
  };
}

/**
 * Subscribe to the live daily question & real vote counts for `dateKey`.
 * Always emits real Firestore counts (0 when no votes exist yet).
 */
export function subscribeDailyGist(
  dateKey: string,
  onData: (gist: DailyGistDoc) => void,
  onError?: (err: Error) => void
): () => void {
  const ref = doc(db, 'daily_gists', dateKey);
  return onSnapshot(
    ref,
    (snap) => {
      onData(normalizeDailyGist(dateKey, snap.exists() ? (snap.data() as Record<string, any>) : undefined));
    },
    (err) => {
      console.warn('[dailyGist] listen error', err);
      onData(getDefaultDailyGist(dateKey));
      onError?.(err);
    }
  );
}

/**
 * Subscribe to the signed-in user's own vote document for `dateKey`.
 */
export function subscribeMyDailyVote(
  dateKey: string,
  uid: string | undefined,
  onData: (vote: DailyGistVoteDoc | null) => void
): () => void {
  if (!uid || uid === 'guest-preview') {
    onData(null);
    return () => {};
  }
  const ref = doc(db, 'daily_gists', dateKey, 'votes', uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const d = snap.data() as Record<string, any>;
      onData({
        userId: String(d.userId || uid),
        userName: d.userName ? String(d.userName) : undefined,
        userPhoto: d.userPhoto ? String(d.userPhoto) : undefined,
        choice: d.choice === 'B' ? 'B' : 'A',
        reason: String(d.reason || ''),
        dateKey: String(d.dateKey || dateKey),
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
      });
    },
    (err) => {
      console.warn('[dailyGist] my vote listen error', err);
      onData(null);
    }
  );
}

function toTimestampMs(val: any): number {
  if (!val) return 0;
  if (typeof val.toMillis === 'function') return Number(val.toMillis()) || 0;
  if (typeof val.seconds === 'number') return val.seconds * 1000;
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

/**
 * Subscribe in real time to today's vote reasons from daily_gists/{dateKey}/votes,
 * sorted newest first client-side (no composite index required).
 */
export function subscribeDailyGistVotes(
  dateKey: string,
  onData: (votes: DailyGistVoteDoc[]) => void,
  onError?: (err: Error) => void,
  maxCount: number = 50
): () => void {
  const q = query(collection(db, 'daily_gists', dateKey, 'votes'), limit(maxCount));
  return onSnapshot(
    q,
    (snap) => {
      const list: DailyGistVoteDoc[] = snap.docs
        .map((d) => {
          const raw = d.data() as Record<string, any>;
          return {
            userId: String(raw.userId || d.id),
            userName: raw.userName ? String(raw.userName) : 'EFADO Member',
            userPhoto: raw.userPhoto ? String(raw.userPhoto) : undefined,
            choice: raw.choice === 'B' ? ('B' as const) : ('A' as const),
            reason: String(raw.reason || ''),
            dateKey: String(raw.dateKey || dateKey),
            createdAt: raw.createdAt,
            updatedAt: raw.updatedAt,
          };
        })
        .filter((v) => v.reason.trim().length > 0);
      list.sort(
        (a, b) =>
          toTimestampMs(b.updatedAt || b.createdAt) - toTimestampMs(a.updatedAt || a.createdAt)
      );
      onData(list);
    },
    (err) => {
      console.warn('[dailyGist] live votes feed error', err);
      onData([]);
      onError?.(err);
    }
  );
}

/**
 * Subscribe in real time to likes under daily_gists/{dateKey}/votes/{voteUid}/likes.
 */
export function subscribeVoteLikes(
  dateKey: string,
  voteUid: string,
  currentUid: string | undefined,
  onData: (state: { count: number; likedByMe: boolean }) => void
): () => void {
  const q = query(collection(db, 'daily_gists', dateKey, 'votes', voteUid, 'likes'), limit(500));
  return onSnapshot(
    q,
    (snap) => {
      const likedByMe = Boolean(
        currentUid && currentUid !== 'guest-preview' && snap.docs.some((d) => d.id === currentUid)
      );
      onData({ count: snap.size, likedByMe });
    },
    () => {
      onData({ count: 0, likedByMe: false });
    }
  );
}

/**
 * Toggle one like per authenticated user under daily_gists/{dateKey}/votes/{voteUid}/likes/{uid}.
 */
export async function toggleVoteLike(params: {
  dateKey: string;
  voteUid: string;
  user: UserProfile;
  currentlyLiked: boolean;
}): Promise<void> {
  const uid = String(params.user?.uid || '').trim();
  if (!uid || uid === 'guest-preview') {
    throw new Error('Please sign in to like this reason.');
  }
  const ref = doc(db, 'daily_gists', params.dateKey, 'votes', params.voteUid, 'likes', uid);
  if (params.currentlyLiked) {
    await deleteDoc(ref);
  } else {
    await setDoc(ref, {
      uid,
      createdAt: serverTimestamp(),
    });
  }
}

/**
 * Subscribe in real time to replies under daily_gists/{dateKey}/votes/{voteUid}/replies,
 * sorted newest first client-side (no composite index required).
 */
export function subscribeVoteReplies(
  dateKey: string,
  voteUid: string,
  onData: (replies: DailyGistReplyDoc[]) => void,
  maxCount: number = 100
): () => void {
  const q = query(
    collection(db, 'daily_gists', dateKey, 'votes', voteUid, 'replies'),
    limit(maxCount)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: DailyGistReplyDoc[] = snap.docs
        .map((d) => {
          const raw = d.data() as Record<string, any>;
          return {
            id: d.id,
            uid: String(raw.uid || ''),
            name: String(raw.name || 'EFADO Member'),
            photo: String(raw.photo || ''),
            text: String(raw.text || ''),
            createdAt: raw.createdAt,
          };
        })
        .filter((r) => r.text.trim().length > 0);
      items.sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));
      onData(items);
    },
    () => {
      onData([]);
    }
  );
}

/**
 * Post a reply (max 300 chars) under daily_gists/{dateKey}/votes/{voteUid}/replies/{replyId}.
 */
export async function addVoteReply(params: {
  dateKey: string;
  voteUid: string;
  user: UserProfile;
  text: string;
}): Promise<void> {
  const uid = String(params.user?.uid || '').trim();
  if (!uid || uid === 'guest-preview') {
    throw new Error('Please sign in to reply.');
  }
  const cleanText = String(params.text || '').trim();
  if (!cleanText) {
    throw new Error('Please write a reply first.');
  }
  if (cleanText.length > MAX_REPLY_LENGTH) {
    throw new Error(`Reply must be ${MAX_REPLY_LENGTH} characters or less.`);
  }
  const colRef = collection(db, 'daily_gists', params.dateKey, 'votes', params.voteUid, 'replies');
  await addDoc(colRef, {
    uid,
    name: String(params.user.displayName || 'EFADO Member').slice(0, 80),
    photo: String(params.user.photoURL || '').slice(0, 500),
    text: cleanText,
    createdAt: serverTimestamp(),
  });
}

/**
 * Delete a reply under daily_gists/{dateKey}/votes/{voteUid}/replies/{replyId}.
 * Firestore rules allow deleting only own reply (or admin).
 */
export async function deleteVoteReply(params: {
  dateKey: string;
  voteUid: string;
  replyId: string;
}): Promise<void> {
  const ref = doc(db, 'daily_gists', params.dateKey, 'votes', params.voteUid, 'replies', params.replyId);
  await deleteDoc(ref);
}

/**
 * Atomically submits a user's single daily vote + written reason.
 * - First vote today: creates vote doc and increments votesA or votesB by 1.
 * - Change vote same day: swaps counter (-1 old, +1 new) and updates vote doc.
 * - Edit reason only (same choice): updates vote doc without changing vote counts.
 */
export async function submitDailyGistVoteAndReason(params: {
  dateKey: string;
  user: UserProfile;
  choice: DailyGistChoice;
  reason: string;
}): Promise<{ choice: DailyGistChoice; reason: string; changedChoice: boolean; isFirstVote: boolean }> {
  const { dateKey, user, choice } = params;
  const uid = String(user?.uid || '').trim();
  if (!uid || uid === 'guest-preview') {
    throw new Error('Please sign in to vote and submit your reason.');
  }
  const cleanReason = String(params.reason || '').trim().slice(0, MAX_REASON_LENGTH);
  if (!cleanReason) {
    throw new Error('Please write a short reason before submitting.');
  }

  const gistRef = doc(db, 'daily_gists', dateKey);
  const voteRef = doc(db, 'daily_gists', dateKey, 'votes', uid);
  const defaults = getDefaultDailyGist(dateKey);

  let isFirstVote = false;
  let changedChoice = false;

  await runTransaction(db, async (tx) => {
    const [gistSnap, voteSnap] = await Promise.all([tx.get(gistRef), tx.get(voteRef)]);
    const existingVote = voteSnap.exists() ? (voteSnap.data() as Record<string, any>) : null;
    const oldChoice: DailyGistChoice | null =
      existingVote?.choice === 'A' || existingVote?.choice === 'B' ? existingVote.choice : null;

    if (!oldChoice) {
      isFirstVote = true;
      changedChoice = true;
      tx.set(voteRef, {
        userId: uid,
        userName: String(user.displayName || 'EFADO Member').slice(0, 80),
        userPhoto: String(user.photoURL || '').slice(0, 500),
        choice,
        reason: cleanReason,
        dateKey,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (!gistSnap.exists()) {
        tx.set(gistRef, {
          dateKey,
          question: defaults.question,
          optionALabel: defaults.optionALabel,
          optionBLabel: defaults.optionBLabel,
          optionADesc: defaults.optionADesc,
          optionBDesc: defaults.optionBDesc,
          votesA: choice === 'A' ? 1 : 0,
          votesB: choice === 'B' ? 1 : 0,
          updatedAt: serverTimestamp(),
        });
      } else {
        const raw = gistSnap.data() as Record<string, any>;
        const curA = Math.max(0, Math.floor(Number(raw.votesA) || 0));
        const curB = Math.max(0, Math.floor(Number(raw.votesB) || 0));
        tx.update(gistRef, {
          votesA: choice === 'A' ? curA + 1 : curA,
          votesB: choice === 'B' ? curB + 1 : curB,
          updatedAt: serverTimestamp(),
        });
      }
      return;
    }

    // Existing vote today — update reason and optionally swap choice atomically
    tx.update(voteRef, {
      userId: uid,
      userName: String(user.displayName || existingVote?.userName || 'EFADO Member').slice(0, 80),
      userPhoto: String(user.photoURL || existingVote?.userPhoto || '').slice(0, 500),
      choice,
      reason: cleanReason,
      dateKey,
      updatedAt: serverTimestamp(),
    });

    if (oldChoice !== choice) {
      changedChoice = true;
      const raw = gistSnap.exists() ? (gistSnap.data() as Record<string, any>) : {};
      const curA = Math.max(0, Math.floor(Number(raw.votesA) || 0));
      const curB = Math.max(0, Math.floor(Number(raw.votesB) || 0));
      const nextA = choice === 'A' ? curA + 1 : Math.max(0, curA - 1);
      const nextB = choice === 'B' ? curB + 1 : Math.max(0, curB - 1);
      if (gistSnap.exists()) {
        tx.update(gistRef, {
          votesA: nextA,
          votesB: nextB,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(gistRef, {
          dateKey,
          question: defaults.question,
          optionALabel: defaults.optionALabel,
          optionBLabel: defaults.optionBLabel,
          optionADesc: defaults.optionADesc,
          optionBDesc: defaults.optionBDesc,
          votesA: choice === 'A' ? 1 : 0,
          votesB: choice === 'B' ? 1 : 0,
          updatedAt: serverTimestamp(),
        });
      }
    }
  });

  return { choice, reason: cleanReason, changedChoice, isFirstVote };
}

/**
 * Compresses an admin-selected image tightly so even two inline fallback images
 * stay well under Firestore's 1MB document limit.
 */
async function compressHeroImageDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const src = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
      img.onload = () => {
        const tryEncode = (maxSide: number, quality: number): string => {
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            const ratio = Math.min(maxSide / width, maxSide / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return src;
          ctx.drawImage(img, 0, 0, width, height);
          return canvas.toDataURL('image/jpeg', quality);
        };

        let encoded = tryEncode(800, 0.74);
        if (encoded.length > 260_000) {
          encoded = tryEncode(640, 0.62);
        }
        if (encoded.length > 280_000) {
          encoded = tryEncode(512, 0.52);
        }
        if (encoded.length > 350_000) {
          reject(new Error('Image is still too large. Please choose a smaller image.'));
          return;
        }
        resolve(encoded);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads an admin-selected A/B split hero image.
 * Tries Firebase Storage first; falls back to tightly compressed inline JPEG data URL.
 */
export async function uploadDailyGistOptionImage(
  dateKey: string,
  side: DailyGistChoice,
  file: File
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  try {
    const safeName = `${side}_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const ref = storageRef(storage, `nexus/daily-gist/${dateKey}/${safeName}`);
    const url = await new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(ref, file);
      const timer = window.setTimeout(() => reject(new Error('Storage timeout')), 12000);
      task.on(
        'state_changed',
        undefined,
        (err) => {
          window.clearTimeout(timer);
          reject(err);
        },
        async () => {
          window.clearTimeout(timer);
          try {
            const downloadUrl = await getDownloadURL(task.snapshot.ref);
            resolve(downloadUrl);
          } catch (e) {
            reject(e);
          }
        }
      );
    });
    if (url) return url;
  } catch (err) {
    console.warn('[dailyGist] Storage upload fallback to compressed image', err);
  }
  return compressHeroImageDataUrl(file);
}

/**
 * Admin-only save for Today's Big Question, labels, descriptions, A/B images & sponsor.
 * Preserves existing live votesA / votesB counters inside Firestore.
 */
export async function saveDailyGistConfig(
  dateKey: string,
  payload: {
    question: string;
    optionALabel: string;
    optionBLabel: string;
    optionADesc?: string;
    optionBDesc?: string;
    imageAUrl?: string | null;
    imageBUrl?: string | null;
    sponsorName?: string;
    sponsorTagline?: string;
  },
  adminUser: UserProfile
): Promise<void> {
  if (!isDailyGistAdmin(adminUser)) {
    throw new Error('Only EFADO admins can edit the daily question.');
  }
  const cleanQuestion = String(payload.question || '').trim();
  const cleanA = String(payload.optionALabel || '').trim();
  const cleanB = String(payload.optionBLabel || '').trim();
  if (!cleanQuestion || !cleanA || !cleanB) {
    throw new Error('Question, Option A label, and Option B label are required.');
  }

  const gistRef = doc(db, 'daily_gists', dateKey);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(gistRef);
    const existing = snap.exists() ? (snap.data() as Record<string, any>) : null;
    tx.set(
      gistRef,
      {
        dateKey,
        question: cleanQuestion.slice(0, 220),
        optionALabel: cleanA.slice(0, 80),
        optionBLabel: cleanB.slice(0, 80),
        optionADesc: String(payload.optionADesc ?? '').trim().slice(0, 140),
        optionBDesc: String(payload.optionBDesc ?? '').trim().slice(0, 140),
        imageAUrl: payload.imageAUrl ?? null,
        imageBUrl: payload.imageBUrl ?? null,
        sponsorName: String(payload.sponsorName ?? '').trim().slice(0, 80),
        sponsorTagline: String(payload.sponsorTagline ?? '').trim().slice(0, 120),
        votesA: Math.max(0, Math.floor(Number(existing?.votesA) || 0)),
        votesB: Math.max(0, Math.floor(Number(existing?.votesB) || 0)),
        updatedAt: serverTimestamp(),
        updatedBy: String(adminUser.uid || ''),
      },
      { merge: true }
    );
  });
}

/**
 * Utility to compute integer percentages from real vote counts.
 * Returns 0/0 when totalVotes === 0 (never fakes percentages).
 */
export function computeVoteStats(votesA: number, votesB: number) {
  const safeA = Math.max(0, Math.floor(Number(votesA) || 0));
  const safeB = Math.max(0, Math.floor(Number(votesB) || 0));
  const total = safeA + safeB;
  if (total === 0) {
    return { votesA: 0, votesB: 0, total: 0, pctA: 0, pctB: 0, hasVotes: false };
  }
  const pctA = Math.round((safeA / total) * 100);
  const pctB = 100 - pctA;
  return { votesA: safeA, votesB: safeB, total, pctA, pctB, hasVotes: true };
}

/**
 * Subscribe to a past day's Daily Gist document AND its votes subcollection,
 * computing total votes, count A, count B, percentages, and winner directly from votes.
 */
export function subscribeDailyGistResult(
  dateKey: string,
  onData: (payload: {
    gist: DailyGistDoc;
    hasDoc: boolean;
    result: DailyGistComputedResult;
    loaded: boolean;
  }) => void,
  onError?: (err: Error) => void
): () => void {
  let gistData: DailyGistDoc = getDefaultDailyGist(dateKey);
  let hasDoc = false;
  let gistReady = false;
  let votesReady = false;
  let countA = 0;
  let countB = 0;

  const emit = () => {
    onData({
      gist: gistData,
      hasDoc,
      result: computeDailyResult(countA, countB),
      loaded: gistReady && votesReady,
    });
  };

  const unsubDoc = onSnapshot(
    doc(db, 'daily_gists', dateKey),
    (snap) => {
      hasDoc = snap.exists();
      gistData = normalizeDailyGist(
        dateKey,
        snap.exists() ? (snap.data() as Record<string, any>) : undefined
      );
      gistReady = true;
      emit();
    },
    (err) => {
      console.warn('[dailyGist] result doc error', err);
      gistReady = true;
      emit();
      onError?.(err);
    }
  );

  const unsubVotes = onSnapshot(
    query(collection(db, 'daily_gists', dateKey, 'votes'), limit(2000)),
    (snap) => {
      let a = 0;
      let b = 0;
      snap.forEach((d) => {
        const ch = (d.data() as Record<string, any>)?.choice;
        if (ch === 'A') a += 1;
        else if (ch === 'B') b += 1;
      });
      countA = a;
      countB = b;
      votesReady = true;
      emit();
    },
    (err) => {
      console.warn('[dailyGist] result votes error', err);
      votesReady = true;
      emit();
      onError?.(err);
    }
  );

  return () => {
    unsubDoc();
    unsubVotes();
  };
}

/**
 * Admin-only save for the standardized answer (draft or approved) and computed result snapshot
 * on daily_gists/{dateKey}. Built so Phase 4B AI generation can prefill the same fields.
 */
export async function saveDailyGistStandardizedAnswer(params: {
  dateKey: string;
  adminUser: UserProfile;
  standardizedAnswer: string;
  status: 'draft' | 'approved';
  result: DailyGistComputedResult;
  question?: string;
  optionALabel?: string;
  optionBLabel?: string;
}): Promise<void> {
  if (!isDailyGistAdmin(params.adminUser)) {
    throw new Error('Only EFADO admins can manage standardized answers.');
  }
  const cleanAnswer = String(params.standardizedAnswer || '').trim();
  if (!cleanAnswer) {
    throw new Error('Please write the standardized answer first.');
  }
  const gistRef = doc(db, 'daily_gists', params.dateKey);
  const payload: Record<string, any> = {
    dateKey: params.dateKey,
    standardizedAnswer: cleanAnswer.slice(0, 3000),
    answerStatus: params.status,
    resultA: params.result.countA,
    resultB: params.result.countB,
    resultTotal: params.result.total,
    winner: params.result.winner,
    updatedAt: serverTimestamp(),
    updatedBy: String(params.adminUser.uid || ''),
  };
  if (params.question) payload.question = String(params.question).trim().slice(0, 220);
  if (params.optionALabel) payload.optionALabel = String(params.optionALabel).trim().slice(0, 80);
  if (params.optionBLabel) payload.optionBLabel = String(params.optionBLabel).trim().slice(0, 80);
  if (params.status === 'approved') {
    payload.answerApprovedBy = String(
      params.adminUser.email || params.adminUser.displayName || params.adminUser.uid || ''
    ).slice(0, 120);
    payload.answerApprovedAt = serverTimestamp();
  }
  await setDoc(gistRef, payload, { merge: true });
}

/**
 * Subscribe to past daily_gists archive documents, newest first (limit 30).
 * Excludes `todayDateKey` so only past days are shown.
 */
export function subscribeDailyGistArchive(
  todayDateKey: string,
  onData: (items: DailyGistDoc[]) => void,
  onError?: (err: Error) => void,
  maxCount: number = 30
): () => void {
  const q = query(collection(db, 'daily_gists'), limit(maxCount));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => normalizeDailyGist(d.id, d.data() as Record<string, any>))
        .filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.dateKey) && item.dateKey !== todayDateKey);
      list.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
      onData(list.slice(0, maxCount));
    },
    (err) => {
      console.warn('[dailyGist] archive listen error', err);
      onData([]);
      onError?.(err);
    }
  );
}

export interface DailyGistTopReason {
  choice: DailyGistChoice;
  reason: string;
  likes: number;
}

/**
 * Fetches up to `maxReasons` written reasons for `dateKey` ranked by likes count
 * (descending), breaking ties by newest timestamp. One-time reads only.
 */
export async function fetchTopDailyGistReasons(
  dateKey: string,
  maxReasons: number = 10
): Promise<DailyGistTopReason[]> {
  const votesSnap = await getDocs(query(collection(db, 'daily_gists', dateKey, 'votes'), limit(100)));
  const candidates = votesSnap.docs
    .map((d) => {
      const raw = d.data() as Record<string, any>;
      return {
        voteUid: d.id,
        choice: raw.choice === 'B' ? ('B' as const) : ('A' as const),
        reason: String(raw.reason || '').trim(),
        tsMs: toTimestampMs(raw.updatedAt || raw.createdAt),
      };
    })
    .filter((item) => item.reason.length > 0);

  if (candidates.length === 0) return [];

  // Sort newest first before capping per-vote like-count lookups to keep reads bounded
  candidates.sort((a, b) => b.tsMs - a.tsMs);
  const capped = candidates.slice(0, 30);

  const enriched = await Promise.all(
    capped.map(async (item) => {
      let likes = 0;
      try {
        const likesSnap = await getDocs(
          query(collection(db, 'daily_gists', dateKey, 'votes', item.voteUid, 'likes'), limit(500))
        );
        likes = likesSnap.size;
      } catch {
        likes = 0;
      }
      return {
        choice: item.choice,
        reason: item.reason,
        likes,
        tsMs: item.tsMs,
      };
    })
  );

  enriched.sort((a, b) => {
    if (b.likes !== a.likes) return b.likes - a.likes;
    return b.tsMs - a.tsMs;
  });

  return enriched.slice(0, maxReasons).map(({ choice, reason, likes }) => ({
    choice,
    reason,
    likes,
  }));
}

/**
 * Phase 4B: Requests a balanced 120-180 word standardized answer draft from the
 * existing /api/efado-ai server endpoint (admin only, never auto-publishes).
 */
export async function generateDailyGistStandardizedAnswer(params: {
  dateKey: string;
  adminUser: UserProfile;
  question: string;
  optionALabel: string;
  optionBLabel: string;
  result: DailyGistComputedResult;
}): Promise<{ text: string; reasonsUsed: number }> {
  if (!isDailyGistAdmin(params.adminUser)) {
    throw new Error('Only EFADO admins can generate standardized answers.');
  }
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in again as an admin to generate with AI.');
  }

  const [idToken, topReasons] = await Promise.all([
    currentUser.getIdToken(),
    fetchTopDailyGistReasons(params.dateKey, 10),
  ]);

  const res = await fetch(getBackendUrl('/api/efado-ai'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      mode: 'gist_standardized_answer',
      question: params.question,
      optionALabel: params.optionALabel,
      optionBLabel: params.optionBLabel,
      countA: params.result.countA,
      countB: params.result.countB,
      total: params.result.total,
      pctA: params.result.pctA,
      pctB: params.result.pctB,
      winner: params.result.winner,
      topReasons,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.success || !data?.reply) {
    throw new Error(
      String(data?.message || data?.reply || 'Could not generate standardized answer right now.')
    );
  }

  return {
    text: String(data.reply).trim(),
    reasonsUsed: topReasons.length,
  };
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const clean = base64.includes(',') ? base64.split(',').pop() || '' : base64;
  const binary = window.atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'image/png' });
}

/**
 * Strictly uploads an AI-generated Daily Gist image blob to Firebase Storage.
 * Never falls back to base64 data URLs.
 */
async function uploadDailyGistGeneratedImage(
  dateKey: string,
  side: DailyGistChoice,
  blob: Blob,
  mimeType: string
): Promise<string> {
  const ext = mimeType.includes('jpeg') || mimeType.includes('jpg')
    ? 'jpg'
    : mimeType.includes('webp')
      ? 'webp'
      : 'png';
  const fileName = `${side}_ai_${Date.now()}.${ext}`;
  const ref = storageRef(storage, `nexus/daily-gist/${dateKey}/${fileName}`);
  const downloadUrl = await new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(ref, blob, { contentType: mimeType || 'image/png' });
    const timer = window.setTimeout(
      () => reject(new Error(`Firebase Storage upload timed out for Option ${side}.`)),
      20000
    );
    task.on(
      'state_changed',
      undefined,
      (err) => {
        window.clearTimeout(timer);
        reject(
          new Error(
            err?.message || `Firebase Storage upload failed for Option ${side}.`
          )
        );
      },
      async () => {
        window.clearTimeout(timer);
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          if (!url || !url.startsWith('http')) {
            reject(new Error(`Firebase Storage did not return a valid URL for Option ${side}.`));
            return;
          }
          resolve(url);
        } catch (e: any) {
          reject(
            new Error(
              e?.message || `Could not fetch download URL from Firebase Storage for Option ${side}.`
            )
          );
        }
      }
    );
  });
  return downloadUrl;
}

/**
 * Phase 5B: Generates an illustration for Option A or B via existing /api/efado-ai
 * (server-side GEMINI_API_KEY_NEW, gemini-3.1-flash-lite-image, admin only), then
 * uploads directly to Firebase Storage and returns the download URL.
 * Does NOT write to Firestore — URL is saved only when admin taps Save Live Question.
 */
export async function generateDailyGistOptionImage(params: {
  dateKey: string;
  side: DailyGistChoice;
  question: string;
  optionLabel: string;
  optionDesc?: string;
  adminUser: UserProfile;
}): Promise<{ url: string; model: string }> {
  if (!isDailyGistAdmin(params.adminUser)) {
    throw new Error('Only EFADO admins can generate Daily Gist images.');
  }
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in again as an admin to generate images.');
  }
  const cleanQuestion = String(params.question || '').trim();
  const cleanOption = String(params.optionLabel || '').trim();
  if (!cleanQuestion || !cleanOption) {
    throw new Error(`Enter the question and Option ${params.side} label first.`);
  }

  const idToken = await currentUser.getIdToken();
  const res = await fetch(getBackendUrl('/api/efado-ai'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      mode: 'gist_generate_image',
      side: params.side,
      question: cleanQuestion,
      optionLabel: cleanOption,
      optionDesc: String(params.optionDesc || '').trim(),
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.success || !data?.imageBase64) {
    throw new Error(
      String(data?.message || `Could not generate Option ${params.side} image right now.`)
    );
  }

  const mimeType = String(data.mimeType || 'image/png');
  const blob = base64ToBlob(String(data.imageBase64), mimeType);
  const url = await uploadDailyGistGeneratedImage(params.dateKey, params.side, blob, mimeType);
  return {
    url,
    model: String(data.model || 'gemini-3.1-flash-lite-image'),
  };
}


