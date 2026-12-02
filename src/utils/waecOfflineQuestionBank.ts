import type { WaecSubject } from '../data/waecExamData';

const WAEC_DB_NAME = 'efado_waec_cbt_offline_db';
const WAEC_DB_VERSION = 1;
const STORE_SUBJECTS = 'subjects';
const STORE_META = 'metadata';
const WAEC_META_LS_KEY = 'efado_waec_offline_sync_meta';

export interface WaecOfflineVaultStatus {
  isSynced: boolean;
  totalQuestionsStored: number;
  subjectCount: number;
  lastSyncedAt: string | null;
  storageEngine: 'IndexedDB' | 'LocalStorage';
}

function openWaecVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(WAEC_DB_NAME, WAEC_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_SUBJECTS)) {
        db.createObjectStore(STORE_SUBJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open WAEC IndexedDB'));
  });
}

export function readWaecOfflineSyncMeta(): WaecOfflineVaultStatus {
  try {
    const raw = localStorage.getItem(WAEC_META_LS_KEY);
    if (raw) {
      return JSON.parse(raw) as WaecOfflineVaultStatus;
    }
  } catch {
    // ignore storage read error
  }
  return {
    isSynced: false,
    totalQuestionsStored: 0,
    subjectCount: 0,
    lastSyncedAt: null,
    storageEngine: 'IndexedDB',
  };
}

export async function syncAllWaecQuestionsToDevice(
  subjects: WaecSubject[]
): Promise<WaecOfflineVaultStatus> {
  const totalQuestionsStored = subjects.reduce((sum, s) => sum + (s.questions?.length || 0), 0);
  const nowIso = new Date().toISOString();

  const status: WaecOfflineVaultStatus = {
    isSynced: totalQuestionsStored > 0,
    totalQuestionsStored,
    subjectCount: subjects.length,
    lastSyncedAt: nowIso,
    storageEngine: 'IndexedDB',
  };

  try {
    const db = await openWaecVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SUBJECTS, STORE_META], 'readwrite');
      const subjectStore = tx.objectStore(STORE_SUBJECTS);
      const metaStore = tx.objectStore(STORE_META);

      subjects.forEach((subject) => {
        subjectStore.put({
          id: subject.id,
          name: subject.name,
          category: subject.category,
          isCore: subject.isCore,
          questions: subject.questions,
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
        reject(tx.error || new Error('WAEC IndexedDB write failed'));
      };
    });
  } catch {
    status.storageEngine = 'LocalStorage';
  }

  try {
    localStorage.setItem(WAEC_META_LS_KEY, JSON.stringify(status));
  } catch {
    // ignore quota errors
  }

  return status;
}

export async function loadWaecSubjectsFromOfflineVault(
  fallbackSubjects: WaecSubject[]
): Promise<WaecSubject[]> {
  try {
    const db = await openWaecVaultDB();
    const cachedSubjects = await new Promise<WaecSubject[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SUBJECTS, 'readonly');
      const store = tx.objectStore(STORE_SUBJECTS);
      const req = store.getAll();
      req.onsuccess = () => {
        db.close();
        resolve((req.result as WaecSubject[]) || []);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });

    if (cachedSubjects && cachedSubjects.length > 0) {
      const cachedMap = new Map<string, WaecSubject>();
      cachedSubjects.forEach((s) => cachedMap.set(s.id, s));
      return fallbackSubjects.map((fallback) => {
        const cached = cachedMap.get(fallback.id);
        return cached && cached.questions?.length >= fallback.questions.length ? cached : fallback;
      });
    }
  } catch {
    // Fallback gracefully to bundled WAEC subject bank
  }

  return fallbackSubjects;
}
