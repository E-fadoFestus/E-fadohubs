import type { Subject } from '../data/examData';

const DB_NAME = 'efado_jamb_cbt_offline_db';
const DB_VERSION = 1;
const STORE_SUBJECTS = 'subjects';
const STORE_META = 'metadata';
const META_LS_KEY = 'efado_jamb_offline_sync_meta';

export interface OfflineVaultStatus {
  isSynced: boolean;
  totalQuestionsStored: number;
  subjectCount: number;
  lastSyncedAt: string | null;
  storageEngine: 'IndexedDB' | 'LocalStorage';
}

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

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
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

export function readOfflineSyncMeta(): OfflineVaultStatus {
  try {
    const raw = localStorage.getItem(META_LS_KEY);
    if (raw) {
      return JSON.parse(raw) as OfflineVaultStatus;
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

export async function syncAllJambQuestionsToDevice(subjects: Subject[]): Promise<OfflineVaultStatus> {
  const totalQuestionsStored = subjects.reduce((sum, s) => sum + (s.questions?.length || 0), 0);
  const nowIso = new Date().toISOString();

  const status: OfflineVaultStatus = {
    isSynced: totalQuestionsStored > 0,
    totalQuestionsStored,
    subjectCount: subjects.length,
    lastSyncedAt: nowIso,
    storageEngine: 'IndexedDB',
  };

  try {
    const db = await openVaultDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SUBJECTS, STORE_META], 'readwrite');
      const subjectStore = tx.objectStore(STORE_SUBJECTS);
      const metaStore = tx.objectStore(STORE_META);

      subjects.forEach((subject) => {
        subjectStore.put({
          id: subject.id,
          name: subject.name,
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
        reject(tx.error || new Error('IndexedDB write failed'));
      };
    });
  } catch {
    status.storageEngine = 'LocalStorage';
  }

  try {
    localStorage.setItem(META_LS_KEY, JSON.stringify(status));
  } catch {
    // ignore quota errors on metadata
  }

  return status;
}

export async function loadSubjectsFromOfflineVault(fallbackSubjects: Subject[]): Promise<Subject[]> {
  try {
    const db = await openVaultDB();
    const cachedSubjects = await new Promise<Subject[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SUBJECTS, 'readonly');
      const store = tx.objectStore(STORE_SUBJECTS);
      const req = store.getAll();
      req.onsuccess = () => {
        db.close();
        resolve((req.result as Subject[]) || []);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });

    if (cachedSubjects && cachedSubjects.length > 0) {
      const cachedMap = new Map<string, Subject>();
      cachedSubjects.forEach((s) => cachedMap.set(s.id, s));
      return fallbackSubjects.map((fallback) => {
        const cached = cachedMap.get(fallback.id);
        if (!cached || (cached.questions?.length || 0) < fallback.questions.length) {
          return fallback;
        }
        if (
          fallback.id === 'english' &&
          fallback.questions.some((q) => q.topic === 'WOUNDS TO WINGS - JAMB NOVEL - 150 QUESTIONS') &&
          !cached.questions.some((q) => q.topic === 'WOUNDS TO WINGS - JAMB NOVEL - 150 QUESTIONS')
        ) {
          return fallback;
        }
        return cached;
      });
    }
  } catch {
    // Fallback gracefully to bundled subject bank (still 100% available offline)
  }

  return fallbackSubjects;
}
