import type { NecoSubject } from '../data/necoExamData';

const NECO_DB_NAME = 'efado_neco_cbt_offline_db';
const NECO_DB_VERSION = 1;
const STORE_SUBJECTS = 'subjects';
const STORE_META = 'metadata';
const NECO_META_LS_KEY = 'efado_neco_offline_sync_meta';

export interface NecoOfflineVaultStatus {
  isSynced: boolean;
  totalQuestionsStored: number;
  subjectCount: number;
  lastSyncedAt: string | null;
  storageEngine: 'IndexedDB' | 'LocalStorage';
}

function openNecoVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(NECO_DB_NAME, NECO_DB_VERSION);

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
    request.onerror = () => reject(request.error || new Error('Failed to open NECO IndexedDB'));
  });
}

export function readNecoOfflineSyncMeta(): NecoOfflineVaultStatus {
  try {
    const raw = localStorage.getItem(NECO_META_LS_KEY);
    if (raw) {
      return JSON.parse(raw) as NecoOfflineVaultStatus;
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

export async function syncAllNecoQuestionsToDevice(
  subjects: NecoSubject[]
): Promise<NecoOfflineVaultStatus> {
  const totalQuestionsStored = subjects.reduce((sum, s) => sum + (s.questions?.length || 0), 0);
  const nowIso = new Date().toISOString();

  const status: NecoOfflineVaultStatus = {
    isSynced: totalQuestionsStored > 0,
    totalQuestionsStored,
    subjectCount: subjects.length,
    lastSyncedAt: nowIso,
    storageEngine: 'IndexedDB',
  };

  try {
    const db = await openNecoVaultDB();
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
        reject(tx.error || new Error('NECO IndexedDB write failed'));
      };
    });
  } catch {
    status.storageEngine = 'LocalStorage';
  }

  try {
    localStorage.setItem(NECO_META_LS_KEY, JSON.stringify(status));
  } catch {
    // ignore quota errors
  }

  return status;
}

export async function loadNecoSubjectsFromOfflineVault(
  fallbackSubjects: NecoSubject[]
): Promise<NecoSubject[]> {
  try {
    const db = await openNecoVaultDB();
    const cachedSubjects = await new Promise<NecoSubject[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SUBJECTS, 'readonly');
      const store = tx.objectStore(STORE_SUBJECTS);
      const req = store.getAll();
      req.onsuccess = () => {
        db.close();
        resolve((req.result as NecoSubject[]) || []);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });

    if (cachedSubjects && cachedSubjects.length > 0) {
      const cachedMap = new Map<string, NecoSubject>();
      cachedSubjects.forEach((s) => cachedMap.set(s.id, s));
      return fallbackSubjects.map((fallback) => {
        const cached = cachedMap.get(fallback.id);
        return cached && cached.questions?.length >= fallback.questions.length ? cached : fallback;
      });
    }
  } catch {
    // Fallback gracefully to bundled NECO subject bank
  }

  return fallbackSubjects;
}
