import { User as FirebaseUser, updateProfile } from 'firebase/auth';
import {
  auth,
  db,
  doc,
  getDoc,
  getDocs,
  setDoc,
  collection,
  query,
  where,
  serverTimestamp
} from '../firebase';
import { limit } from 'firebase/firestore';
import { UserProfile } from '../types';

export interface ResolvedProfileResult {
  profile: UserProfile;
  canonicalUid: string;
  isNewProfile: boolean;
}

const ADMIN_EMAILS = new Set(['efado226@gmail.com', 'efadofestus@gmail.com']);

// Prevents concurrent login / onAuthStateChanged calls for the same UID from racing to create duplicate profiles.
const inFlightResolutions = new Map<string, Promise<ResolvedProfileResult>>();

export function generateMemberEfadoId(seedUid?: string): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  if (seedUid && seedUid.length >= 4) {
    const clean = seedUid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 2);
    return `EFADO-${clean}${String(randomDigits).slice(0, 4)}`;
  }
  return `EFADO-${randomDigits}`;
}

export function normalizeEmailAddress(email?: string | null): string {
  return String(email || '').trim().toLowerCase();
}

export function profileNeedsCompletion(profile?: Partial<UserProfile> | null): boolean {
  if (!profile) return false;
  if (profile.is_super_admin) return false;
  if (profile.profileCompleted === true) return false;
  const phone = String(profile.phoneNumber || '').trim();
  return phone.length === 0;
}

async function ensureNgnWalletPocketInitialized(canonicalUid: string): Promise<number> {
  try {
    const ngnPocketRef = doc(db, 'wallets', canonicalUid, 'NGN', 'depositWallet');
    const snap = await getDoc(ngnPocketRef);
    if (snap.exists()) {
      const data = snap.data() || {};
      return Number(data.balance ?? data.depositWallet ?? 0) || 0;
    }
    await setDoc(
      ngnPocketRef,
      {
        balance: 0,
        depositWallet: 0,
        currency: 'NGN',
        userId: canonicalUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
    return 0;
  } catch (err) {
    console.warn('[userProfileSync] Pocket init notice:', err);
    return 0;
  }
}

async function resolveProfileInternal(
  firebaseUser: FirebaseUser,
  preferredDisplayName?: string
): Promise<ResolvedProfileResult> {
  const uid = firebaseUser.uid;
  const rawEmail = String(firebaseUser.email || '').trim();
  const emailLower = normalizeEmailAddress(rawEmail);
  const resolvedRole: 'admin' | 'player' = ADMIN_EMAILS.has(emailLower) ? 'admin' : 'player';

  // 1. Primary check: exact UID document
  const uidRef = doc(db, 'users', uid);
  const uidSnap = await getDoc(uidRef).catch(() => null);

  if (uidSnap && uidSnap.exists()) {
    const existing = uidSnap.data() as UserProfile;
    const backfill: Partial<UserProfile> & Record<string, any> = {};
    if (!existing.efadoId) {
      backfill.efadoId = generateMemberEfadoId(uid);
    }
    if (emailLower && !existing.emailLower) {
      backfill.emailLower = emailLower;
    }
    if (Object.keys(backfill).length > 0) {
      backfill.updatedAt = serverTimestamp();
      setDoc(uidRef, backfill, { merge: true }).catch(() => {});
    }
    const merged: UserProfile = {
      ...existing,
      uid: existing.uid || uid,
      email: existing.email || rawEmail,
      emailLower: existing.emailLower || emailLower,
      efadoId: existing.efadoId || backfill.efadoId,
      role: resolvedRole === 'admin' ? 'admin' : existing.role || 'player'
    };
    return { profile: merged, canonicalUid: uid, isNewProfile: false };
  }

  // 2. Secondary dedup check: look up existing profile by email (one email = one profile)
  if (emailLower) {
    try {
      const usersCol = collection(db, 'users');
      let matchedDoc: { id: string; data: UserProfile } | null = null;

      const qLower = query(usersCol, where('emailLower', '==', emailLower), limit(1));
      const snapLower = await getDocs(qLower).catch(() => null);
      if (snapLower && !snapLower.empty) {
        const d = snapLower.docs[0];
        matchedDoc = { id: d.id, data: d.data() as UserProfile };
      }

      if (!matchedDoc && rawEmail) {
        const qExact = query(usersCol, where('email', '==', rawEmail), limit(1));
        const snapExact = await getDocs(qExact).catch(() => null);
        if (snapExact && !snapExact.empty) {
          const d = snapExact.docs[0];
          matchedDoc = { id: d.id, data: d.data() as UserProfile };
        }
      }

      if (!matchedDoc && rawEmail && emailLower !== rawEmail) {
        const qNorm = query(usersCol, where('email', '==', emailLower), limit(1));
        const snapNorm = await getDocs(qNorm).catch(() => null);
        if (snapNorm && !snapNorm.empty) {
          const d = snapNorm.docs[0];
          matchedDoc = { id: d.id, data: d.data() as UserProfile };
        }
      }

      if (matchedDoc) {
        const canonicalUid = matchedDoc.id;
        const existing = matchedDoc.data;
        const backfill: Record<string, any> = {
          lastLoginUid: uid
        };
        if (!existing.efadoId) {
          backfill.efadoId = generateMemberEfadoId(canonicalUid);
        }
        if (!existing.emailLower) {
          backfill.emailLower = emailLower;
        }
        setDoc(doc(db, 'users', canonicalUid), backfill, { merge: true }).catch(() => {});

        const merged: UserProfile = {
          ...existing,
          uid: existing.uid || canonicalUid,
          email: existing.email || rawEmail,
          emailLower: existing.emailLower || emailLower,
          efadoId: existing.efadoId || backfill.efadoId,
          lastLoginUid: uid,
          role: resolvedRole === 'admin' ? 'admin' : existing.role || 'player'
        };
        return { profile: merged, canonicalUid, isNewProfile: false };
      }
    } catch (lookupErr) {
      console.warn('[userProfileSync] Email deduplication query notice:', lookupErr);
    }
  }

  // 3. No existing profile found anywhere -> create ONE new profile & initialize wallet once
  const fallbackName =
    (preferredDisplayName && preferredDisplayName.trim()) ||
    (firebaseUser.displayName && firebaseUser.displayName.trim()) ||
    (rawEmail ? rawEmail.split('@')[0] : 'EFADO Member');

  const initialNgn = await ensureNgnWalletPocketInitialized(uid);
  const efadoId = generateMemberEfadoId(uid);

  const newProfile: UserProfile = {
    uid,
    email: rawEmail,
    emailLower,
    efadoId,
    displayName: fallbackName,
    fullName: fallbackName,
    photoURL: firebaseUser.photoURL || '',
    phoneNumber: firebaseUser.phoneNumber || '',
    playerWallet: 0,
    depositWallet: initialNgn,
    cashOutWallet: 0,
    miningWallet: 0,
    walletPockets: { NGN: initialNgn },
    miningProgress: { stage: 'E', collectedInStage: 0 },
    role: resolvedRole,
    createdAt: new Date().toISOString(),
    hasReceivedSignupBonus: false,
    profileCompleted: Boolean(firebaseUser.phoneNumber && firebaseUser.phoneNumber.trim()),
    lastLoginUid: uid
  };

  try {
    await setDoc(uidRef, { ...newProfile, updatedAt: serverTimestamp() }, { merge: true });
  } catch (writeErr) {
    console.warn('[userProfileSync] New user profile write notice:', writeErr);
  }

  return { profile: newProfile, canonicalUid: uid, isNewProfile: true };
}

export async function resolveOrCreateUserProfile(
  firebaseUser: FirebaseUser,
  preferredDisplayName?: string
): Promise<ResolvedProfileResult> {
  const key = firebaseUser.uid;
  const existingPromise = inFlightResolutions.get(key);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = resolveProfileInternal(firebaseUser, preferredDisplayName).finally(() => {
    inFlightResolutions.delete(key);
  });
  inFlightResolutions.set(key, promise);
  return promise;
}

export async function saveCompletedUserProfile(
  canonicalUid: string,
  updates: {
    displayName: string;
    phoneNumber: string;
    photoURL?: string;
  }
): Promise<Partial<UserProfile>> {
  const cleanName = updates.displayName.trim();
  const cleanPhone = updates.phoneNumber.trim();
  const cleanPhoto = (updates.photoURL || '').trim();

  const patch: Partial<UserProfile> & Record<string, any> = {
    displayName: cleanName,
    fullName: cleanName,
    phoneNumber: cleanPhone,
    profileCompleted: true,
    updatedAt: serverTimestamp()
  };

  if (cleanPhoto) {
    patch.photoURL = cleanPhoto;
  }

  await setDoc(doc(db, 'users', canonicalUid), patch, { merge: true });

  if (auth.currentUser) {
    const authUpdate: { displayName?: string; photoURL?: string } = { displayName: cleanName };
    if (cleanPhoto && /^https?:\/\//i.test(cleanPhoto)) {
      authUpdate.photoURL = cleanPhoto;
    }
    await updateProfile(auth.currentUser, authUpdate).catch(() => {});
  }

  return {
    displayName: cleanName,
    fullName: cleanName,
    phoneNumber: cleanPhone,
    ...(cleanPhoto ? { photoURL: cleanPhoto } : {}),
    profileCompleted: true
  };
}
