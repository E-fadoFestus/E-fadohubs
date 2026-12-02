import type { PostUtmeSchool } from '../data/postUtmeExamData';
import type { PostUtmeQuestionBankGroup } from '../data/postUtmeQuestionBank';

const POST_UTME_DB_NAME = 'efado_post_utme_cbt_offline_db';
const POST_UTME_DB_VERSION = 1;
const STORE_BANKS = 'banks';
const STORE_META = 'metadata';
const POST_UTME_META_LS_KEY = 'efado_post_utme_offline_sync_meta';

export interface PostUtmeOfflineVaultStatus {
  isSynced: boolean;
  totalQuestionsStored: number;
  schoolCount: number;
  lastSyncedAt: string | null;
  storageEngine: 'IndexedDB' | 'LocalStorage';
}

function openPostUtmeVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(POST_UTME_DB_NAME, POST_UTME_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_BANKS)) {
        db.createObjectStore(STORE_BANKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open Post-UTME IndexedDB'));
  });
}

export function readPostUtmeOfflineSyncMeta(): PostUtmeOfflineVaultStatus {
  try {
    const raw = localStorage.getItem(POST_UTME_META_LS_KEY);
    if (raw) {
      return JSON.parse(raw) as PostUtmeOfflineVaultStatus;
    }
  } catch {
    // ignore storage read error
  }
  return {
    isSynced: false,
    totalQuestionsStored: 0,
    schoolCount: 0,
    lastSyncedAt: null,
    storageEngine: 'IndexedDB',
  };
}

export async function syncAllPostUtmeQuestionsToDevice(
  banks: PostUtmeQuestionBankGroup[],
  schools: PostUtmeSchool[]
): Promise<PostUtmeOfflineVaultStatus> {
  const bankQCount = banks.reduce((sum, b) => sum + (b.questions?.length || 0), 0);
  const schoolQCount = schools.reduce((sum, s) => sum + (s.pastQuestions?.length || 0), 0);
  const totalQuestionsStored = bankQCount + schoolQCount;
  const nowIso = new Date().toISOString();

  const status: PostUtmeOfflineVaultStatus = {
    isSynced: totalQuestionsStored > 0,
    totalQuestionsStored,
    schoolCount: schools.length,
    lastSyncedAt: nowIso,
    storageEngine: 'IndexedDB',
  };

  try {
    const db = await openPostUtmeVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_BANKS, STORE_META], 'readwrite');
      const bankStore = tx.objectStore(STORE_BANKS);
      const metaStore = tx.objectStore(STORE_META);

      banks.forEach((bank) => {
        bankStore.put({
          id: bank.id,
          title: bank.title,
          questions: bank.questions,
        });
      });

      metaStore.put({
        key: 'sync_status',
        ...status,
      });

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error('Post-UTME IndexedDB write failed'));
      };
    });
  } catch {
    status.storageEngine = 'LocalStorage';
  }

  try {
    localStorage.setItem(POST_UTME_META_LS_KEY, JSON.stringify(status));
  } catch {
    // ignore quota errors
  }

  return status;
}

export async function loadPostUtmeBanksFromOfflineVault(
  fallbackBanks: PostUtmeQuestionBankGroup[]
): Promise<PostUtmeQuestionBankGroup[]> {
  try {
    const db = await openPostUtmeVaultDB();
    const cached = await new Promise<PostUtmeQuestionBankGroup[]>((resolve, reject) => {
      const tx = db.transaction(STORE_BANKS, 'readonly');
      const store = tx.objectStore(STORE_BANKS);
      const req = store.getAll();
      req.onsuccess = () => {
        db.close();
        resolve((req.result as PostUtmeQuestionBankGroup[]) || []);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });

    if (cached && cached.length > 0) {
      const cachedMap = new Map<string, PostUtmeQuestionBankGroup>();
      cached.forEach((b) => cachedMap.set(b.id, b));
      return fallbackBanks.map((fallback) => {
        const hit = cachedMap.get(fallback.id);
        return hit && hit.questions?.length >= fallback.questions.length ? hit : fallback;
      });
    }
  } catch {
    // Fallback gracefully to bundled Post-UTME bank
  }

  return fallbackBanks;
}
