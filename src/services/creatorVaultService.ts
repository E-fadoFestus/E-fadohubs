import {
  collection,
  db,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from '../firebase';

export type CreatorVaultKind =
  | 'translate'
  | 'rewrite'
  | 'voice_translate'
  | 'voice_polish'
  | 'image_polish'
  | 'lyrics'
  | 'scheduled';

export type CreatorVaultStatus = 'preparing' | 'waiting_for_ai' | 'queued' | 'ready' | 'failed';

export interface CreatorVaultEntry {
  id: string;
  ownerId: string;
  roomId: string;
  roomName?: string;
  messageId?: string | null;
  kind: CreatorVaultKind;
  status: CreatorVaultStatus;
  original_text?: string | null;
  original_lyrics?: string | null;
  original_voice_url?: string | null;
  original_image_url?: string | null;
  original_file_name?: string | null;
  translated_text?: string | null;
  translated_voice_url?: string | null;
  polished_image_url?: string | null;
  polished_voice_url?: string | null;
  targetLanguage?: string | null;
  rewriteMode?: string | null;
  errorMessage?: string | null;
  retryCount?: number;
  nextRetryAtMs?: number | null;
  createdAtMs: number;
  updatedAtMs: number;
}

const VAULT_LOCAL_PREFIX = 'efado_creator_vault_v1_';

function isSignedInVaultOwner(uid?: string): boolean {
  return Boolean(uid && uid !== 'guest-preview');
}

function stripUndefined<T extends Record<string, any>>(obj: T): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

function saveLocalVaultCache(uid: string, entry: CreatorVaultEntry) {
  try {
    const key = `${VAULT_LOCAL_PREFIX}${uid}`;
    const raw = localStorage.getItem(key);
    const list: CreatorVaultEntry[] = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex((x) => x.id === entry.id);
    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);
    localStorage.setItem(key, JSON.stringify(list.slice(0, 80)));
  } catch {
    // ignore storage quota errors
  }
}

function loadLocalVaultCache(uid: string): CreatorVaultEntry[] {
  try {
    const raw = localStorage.getItem(`${VAULT_LOCAL_PREFIX}${uid}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveCreatorVaultEntry(
  uid: string,
  input: Omit<CreatorVaultEntry, 'id' | 'ownerId' | 'createdAtMs' | 'updatedAtMs'> & { id?: string }
): Promise<CreatorVaultEntry> {
  const now = Date.now();
  const id = input.id || `vault_${now}_${Math.random().toString(36).slice(2, 7)}`;
  const entry: CreatorVaultEntry = {
    id,
    ownerId: uid,
    roomId: input.roomId,
    roomName: input.roomName || '',
    messageId: input.messageId ?? null,
    kind: input.kind,
    status: input.status,
    original_text: input.original_text ? String(input.original_text).slice(0, 4000) : null,
    original_lyrics: input.original_lyrics ? String(input.original_lyrics).slice(0, 4000) : null,
    original_voice_url: input.original_voice_url || null,
    original_image_url: input.original_image_url || null,
    original_file_name: input.original_file_name || null,
    translated_text: input.translated_text ? String(input.translated_text).slice(0, 4000) : null,
    translated_voice_url: input.translated_voice_url || null,
    polished_image_url: input.polished_image_url || null,
    polished_voice_url: input.polished_voice_url || null,
    targetLanguage: input.targetLanguage || null,
    rewriteMode: input.rewriteMode || null,
    errorMessage: input.errorMessage || null,
    retryCount: input.retryCount ?? 0,
    nextRetryAtMs: input.nextRetryAtMs ?? null,
    createdAtMs: now,
    updatedAtMs: now,
  };

  saveLocalVaultCache(uid, entry);

  if (isSignedInVaultOwner(uid)) {
    try {
      await setDoc(doc(db, 'users', uid, 'creator_vault', id), stripUndefined(entry));
    } catch (err) {
      console.warn('[CreatorVault] Firestore write skipped/failed:', err);
    }
  }
  return entry;
}

export async function updateCreatorVaultEntry(
  uid: string,
  entryId: string,
  patch: Partial<Omit<CreatorVaultEntry, 'id' | 'ownerId' | 'createdAtMs'>>
): Promise<void> {
  const updatedAtMs = Date.now();
  const payload = stripUndefined({ ...patch, updatedAtMs });

  try {
    const existing = loadLocalVaultCache(uid);
    const idx = existing.findIndex((x) => x.id === entryId);
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], ...payload } as CreatorVaultEntry;
      localStorage.setItem(`${VAULT_LOCAL_PREFIX}${uid}`, JSON.stringify(existing.slice(0, 80)));
    }
  } catch {
    // ignore local cache failure
  }

  if (isSignedInVaultOwner(uid)) {
    try {
      await updateDoc(doc(db, 'users', uid, 'creator_vault', entryId), payload);
    } catch (err) {
      console.warn('[CreatorVault] Firestore update skipped/failed:', err);
    }
  }
}

export async function listCreatorVaultEntries(uid: string, maxItems = 50): Promise<CreatorVaultEntry[]> {
  const local = loadLocalVaultCache(uid);
  if (!isSignedInVaultOwner(uid)) return local;

  try {
    const q = query(
      collection(db, 'users', uid, 'creator_vault'),
      orderBy('createdAtMs', 'desc'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CreatorVaultEntry);
    const byId = new Map<string, CreatorVaultEntry>();
    for (const item of [...remote, ...local]) {
      if (!byId.has(item.id)) byId.set(item.id, item);
    }
    return Array.from(byId.values()).sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0)).slice(0, maxItems);
  } catch (err) {
    console.warn('[CreatorVault] Firestore read fallback to local cache:', err);
    return local;
  }
}

export async function deleteCreatorVaultEntry(uid: string, entryId: string): Promise<void> {
  try {
    const existing = loadLocalVaultCache(uid).filter((x) => x.id !== entryId);
    localStorage.setItem(`${VAULT_LOCAL_PREFIX}${uid}`, JSON.stringify(existing));
  } catch {
    // ignore storage errors
  }
  if (isSignedInVaultOwner(uid)) {
    await deleteDoc(doc(db, 'users', uid, 'creator_vault', entryId)).catch((err) => {
      console.warn('[CreatorVault] Firestore delete failed:', err);
    });
  }
}

const CONTACT_LANG_LOCAL_PREFIX = 'efado_contact_lang_v1_';

function safeContactDocId(contactId: string): string {
  return String(contactId || 'default').replace(/[\/\\.#$[\]]/g, '_').slice(0, 120);
}

export async function saveContactPreferredLanguage(
  uid: string,
  contactId: string,
  contactName: string,
  preferredLanguage: string
): Promise<void> {
  const safeId = safeContactDocId(contactId);
  try {
    const key = `${CONTACT_LANG_LOCAL_PREFIX}${uid}`;
    const raw = localStorage.getItem(key);
    const map = raw ? JSON.parse(raw) : {};
    map[safeId] = { contactId: safeId, contactName, preferred_language: preferredLanguage, updatedAtMs: Date.now() };
    localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // ignore localStorage errors
  }
  if (isSignedInVaultOwner(uid)) {
    try {
      await setDoc(
        doc(db, 'users', uid, 'contacts', safeId),
        {
          contactId: safeId,
          contactName: contactName || safeId,
          preferred_language: preferredLanguage,
          updatedAtMs: Date.now(),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('[ContactLang] Firestore save skipped/failed:', err);
    }
  }
}

export async function getContactPreferredLanguage(uid: string, contactId: string): Promise<string | null> {
  const safeId = safeContactDocId(contactId);
  let localVal: string | null = null;
  try {
    const raw = localStorage.getItem(`${CONTACT_LANG_LOCAL_PREFIX}${uid}`);
    const map = raw ? JSON.parse(raw) : {};
    if (map[safeId]?.preferred_language) localVal = String(map[safeId].preferred_language);
  } catch {
    // ignore
  }
  if (isSignedInVaultOwner(uid)) {
    try {
      const snap = await getDoc(doc(db, 'users', uid, 'contacts', safeId));
      if (snap.exists() && snap.data()?.preferred_language) {
        return String(snap.data().preferred_language);
      }
    } catch {
      // fall back to local value
    }
  }
  return localVal;
}

export async function deleteAllCreatorVaultData(uid: string): Promise<{ deletedCount: number }> {
  let deletedCount = 0;
  try {
    localStorage.removeItem(`${VAULT_LOCAL_PREFIX}${uid}`);
  } catch {
    // ignore storage errors
  }
  if (isSignedInVaultOwner(uid)) {
    try {
      const snap = await getDocs(query(collection(db, 'users', uid, 'creator_vault'), limit(250)));
      for (const d of snap.docs) {
        await deleteDoc(doc(db, 'users', uid, 'creator_vault', d.id)).catch(() => {});
        deletedCount += 1;
      }
    } catch (err) {
      console.warn('[CreatorVault] Bulk delete error:', err);
    }
  }
  try {
    await fetch(`/api/nexus/offline-queue/${encodeURIComponent(uid)}`, { method: 'DELETE' });
  } catch {
    // ignore when offline
  }
  return { deletedCount };
}

export async function deleteAllUserAccountData(uid: string): Promise<{
  deletedVaultCount: number;
  deletedContactsCount: number;
  authDeleted: boolean;
}> {
  const { deletedCount: deletedVaultCount } = await deleteAllCreatorVaultData(uid);
  let deletedContactsCount = 0;
  let authDeleted = false;

  try {
    localStorage.removeItem(`${CONTACT_LANG_LOCAL_PREFIX}${uid}`);
    localStorage.removeItem('efado_connect_offline_queue');
    localStorage.removeItem('efado_nexus_tx_cache_v1');
  } catch {
    // ignore storage errors
  }

  if (isSignedInVaultOwner(uid)) {
    try {
      const contactsSnap = await getDocs(query(collection(db, 'users', uid, 'contacts'), limit(250)));
      for (const d of contactsSnap.docs) {
        await deleteDoc(doc(db, 'users', uid, 'contacts', d.id)).catch(() => {});
        deletedContactsCount += 1;
      }
      const syncedSnap = await getDocs(query(collection(db, 'users', uid, 'syncedContacts'), limit(250)));
      for (const d of syncedSnap.docs) {
        await deleteDoc(doc(db, 'users', uid, 'syncedContacts', d.id)).catch(() => {});
        deletedContactsCount += 1;
      }
      await deleteDoc(doc(db, 'users', uid)).catch(() => {});
    } catch (err) {
      console.warn('[AccountDelete] Firestore cleanup warning:', err);
    }

    try {
      const { auth } = await import('../firebase');
      if (auth.currentUser && auth.currentUser.uid === uid) {
        await auth.currentUser.delete();
        authDeleted = true;
      }
    } catch {
      // May require recent sign-in; fall back to signing out cleanly
      try {
        const { auth } = await import('../firebase');
        await auth.signOut();
      } catch {
        // ignore
      }
    }
  }

  return { deletedVaultCount, deletedContactsCount, authDeleted };
}

export const RECIPIENT_PREPARING_PLACEHOLDER = 'Sender is preparing message';
export const QUEUED_SENDER_LABEL = 'Queued - will deliver';
export const NEXUS_PRIVACY_NOTE = 'Your original stays private with you. Recipient sees only final polished version.';
