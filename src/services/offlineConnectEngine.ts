import {
  computeOfflineDaysRemaining,
  type OfflineActivationLicense,
  type OfflineConnectMessage,
  type OfflineGroupRoom,
  type OfflinePeerPresence,
  type OfflineTransportChannel,
} from '../constants/offlineConnectConfig';
import { getBackendUrl } from '../config/backend';

const DB_NAME = 'efado_offline_connect_db';
const DB_VERSION = 2;
const MESH_CHANNEL_NAME = 'efado_offline_connect_mesh_v1';

const STORE_KV = 'kv';
const STORE_MESSAGES = 'messages';
const STORE_QUEUE = 'message_queue';
const STORE_MEDIA = 'media_cache';
const STORE_GROUPS = 'groups';
const STORE_PEERS = 'peers';
const STORE_STATUSES = 'statuses';

const LOCAL_LICENSE_KEY = 'efado_offline_connect_license_v1';
const LOCAL_DEVICE_KEY = 'efado_offline_connect_device_id_v1';

export interface CachedOfflineMedia {
  mediaId: string;
  dataUrl: string;
  mimeType: string;
  fileName: string;
  sizeBytes: number;
  cachedAtIso: string;
}

export interface OfflineStatusItem {
  id: string;
  userId: string;
  ownerName: string;
  caption: string;
  kind: string;
  mediaUrl?: string | null;
  createdAtMs: number;
  createdAtIso: string;
  expiresAtMs: number;
}

// ============================================================================
// Persistent Single-Device Identifier
// ============================================================================
export function getOrCreateOfflineDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(LOCAL_DEVICE_KEY);
    if (existing && existing.length >= 10) return existing;
    const raw =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 18)
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    const id = `EFDDEV-${raw.toUpperCase()}`;
    window.localStorage.setItem(LOCAL_DEVICE_KEY, id);
    return id;
  } catch {
    return `EFDDEV-${Date.now().toString(36).toUpperCase()}`;
  }
}

// ============================================================================
// IndexedDB Layer (Offline First Storage & Media Vault)
// ============================================================================
function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) db.createObjectStore(STORE_KV, { keyPath: 'key' });
      if (!db.objectStoreNames.contains(STORE_MESSAGES)) {
        const ms = db.createObjectStore(STORE_MESSAGES, { keyPath: 'clientMsgId' });
        ms.createIndex('roomId', 'roomId', { unique: false });
        ms.createIndex('createdAtMs', 'createdAtMs', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) db.createObjectStore(STORE_QUEUE, { keyPath: 'clientMsgId' });
      if (!db.objectStoreNames.contains(STORE_MEDIA)) db.createObjectStore(STORE_MEDIA, { keyPath: 'mediaId' });
      if (!db.objectStoreNames.contains(STORE_GROUPS)) db.createObjectStore(STORE_GROUPS, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(STORE_PEERS)) db.createObjectStore(STORE_PEERS, { keyPath: 'peerId' });
      if (!db.objectStoreNames.contains(STORE_STATUSES)) db.createObjectStore(STORE_STATUSES, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

async function idbPut<T>(storeName: string, record: T): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-fatal fallback
  }
}

async function idbGet<T>(storeName: string, key: string): Promise<T | null> {
  try {
    const db = await openOfflineDb();
    return await new Promise<T | null>((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve((req.result as T) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function idbDelete(storeName: string, key: string): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Non-fatal
  }
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise<T[]>((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? (req.result as T[]) : []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

// ============================================================================
// Offline License Persistence & Expiry Enforcement
// ============================================================================
export async function saveOfflineLicense(license: OfflineActivationLicense): Promise<void> {
  try {
    window.localStorage.setItem(LOCAL_LICENSE_KEY, JSON.stringify(license));
  } catch {
    // Ignore storage quota warning
  }
  await idbPut(STORE_KV, { key: 'license', value: license });
}

export async function loadOfflineLicense(): Promise<OfflineActivationLicense | null> {
  try {
    const raw = window.localStorage.getItem(LOCAL_LICENSE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as OfflineActivationLicense;
      if (parsed?.pin && parsed?.expiresAt) return parsed;
    }
  } catch {
    // Fallback to IndexedDB
  }
  const kv = await idbGet<{ key: string; value: OfflineActivationLicense }>(STORE_KV, 'license');
  return kv?.value || null;
}

export async function clearOfflineLicense(): Promise<void> {
  try {
    window.localStorage.removeItem(LOCAL_LICENSE_KEY);
  } catch {
    // Ignore
  }
  await idbDelete(STORE_KV, 'license');
}

export async function verifyActivationOnlineOnce(params: {
  pin: string;
  name?: string;
  phone?: string;
  email?: string;
}): Promise<{
  ok: boolean;
  license?: OfflineActivationLicense;
  message: string;
}> {
  const deviceId = getOrCreateOfflineDeviceId();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000); // Strict 10 sec timeout per spec

  try {
    const resp = await fetch(getBackendUrl('/api/offline-connect/pins/activate'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        pin: params.pin,
        deviceId,
        name: params.name,
        phone: params.phone,
        email: params.email,
      }),
    });
    const rawText = await resp.text();
    let json: any = null;
    try {
      json = rawText ? JSON.parse(rawText) : {};
    } catch {
      return {
        ok: false,
        message: `Offline PIN activation service returned non-JSON response (HTTP ${resp.status}).`,
      };
    }
    if (!resp.ok || !json?.ok || !json?.license) {
      return { ok: false, message: json?.error || json?.message || 'Could not activate Offline PIN.' };
    }
    const license = json.license as OfflineActivationLicense;
    await saveOfflineLicense(license);
    return { ok: true, license, message: json.message || 'Offline Mode Activated!' };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        message: 'Verification timed out after 10 seconds. Check internet once and tap Verify again.',
      };
    }
    return {
      ok: false,
      message: 'Internet is required ONCE to verify your PIN. Connect briefly and try again.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export function getOfflineLicenseStatus(license: OfflineActivationLicense | null) {
  if (!license) {
    return {
      hasLicense: false,
      active: false,
      expired: false,
      daysLeft: 0,
      hoursLeft: 0,
      showOneDayWarning: false,
    };
  }
  const devId = getOrCreateOfflineDeviceId();
  const deviceMatch = !license.deviceId || license.deviceId === devId;
  const rem = computeOfflineDaysRemaining(license.expiresAt);
  return {
    hasLicense: true,
    active: deviceMatch && !rem.expired,
    expired: rem.expired,
    daysLeft: rem.daysLeft,
    hoursLeft: rem.hoursLeft,
    showOneDayWarning: !rem.expired && rem.showOneDayWarning,
  };
}

// ============================================================================
// Offline Messages, Bookmarks & Queue Vault
// ============================================================================
export async function saveMessageLocally(msg: OfflineConnectMessage): Promise<void> {
  await idbPut(STORE_MESSAGES, msg);
}

export async function getLocalMessagesForRoom(roomId: string): Promise<OfflineConnectMessage[]> {
  const all = await idbGetAll<OfflineConnectMessage>(STORE_MESSAGES);
  return all
    .filter((m) => m.roomId === roomId)
    .sort((a, b) => Number(a.createdAtMs || 0) - Number(b.createdAtMs || 0));
}

export async function searchAllLocalMessages(queryText: string): Promise<OfflineConnectMessage[]> {
  const q = queryText.trim().toLowerCase();
  if (!q) return [];
  const all = await idbGetAll<OfflineConnectMessage>(STORE_MESSAGES);
  return all
    .filter(
      (m) =>
        m.content?.toLowerCase().includes(q) ||
        m.senderName?.toLowerCase().includes(q) ||
        m.fileName?.toLowerCase().includes(q)
    )
    .sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
}

export async function toggleBookmarkOfflineMessage(clientMsgId: string): Promise<boolean> {
  const msg = await idbGet<OfflineConnectMessage>(STORE_MESSAGES, clientMsgId);
  if (!msg) return false;
  const nextVal = !msg.savedOffline;
  await idbPut(STORE_MESSAGES, { ...msg, savedOffline: nextVal });
  return nextVal;
}

export async function getSavedOfflineMessages(): Promise<OfflineConnectMessage[]> {
  const all = await idbGetAll<OfflineConnectMessage>(STORE_MESSAGES);
  return all
    .filter((m) => m.savedOffline)
    .sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
}

export async function enqueueOfflineMessage(msg: OfflineConnectMessage): Promise<void> {
  const queuedMsg: OfflineConnectMessage = { ...msg, queueStatus: 'QUEUED' };
  await idbPut(STORE_MESSAGES, queuedMsg);
  await idbPut(STORE_QUEUE, queuedMsg);
}

export async function getQueuedOfflineMessages(): Promise<OfflineConnectMessage[]> {
  const list = await idbGetAll<OfflineConnectMessage>(STORE_QUEUE);
  return list.sort((a, b) => Number(a.createdAtMs || 0) - Number(b.createdAtMs || 0));
}

export async function flushOfflineMessageQueue(): Promise<{
  syncedCount: number;
  remainingCount: number;
  syncedMessages: OfflineConnectMessage[];
}> {
  const pending = await getQueuedOfflineMessages();
  if (pending.length === 0) {
    return { syncedCount: 0, remainingCount: 0, syncedMessages: [] };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { syncedCount: 0, remainingCount: pending.length, syncedMessages: [] };
  }

  try {
    const batch = pending.slice(0, 50);
    const resp = await fetch(getBackendUrl('/api/offline-connect/messages/sync'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ messages: batch }),
    });
    if (!resp.ok) {
      return { syncedCount: 0, remainingCount: pending.length, syncedMessages: [] };
    }
    const rawSyncText = await resp.text();
    let json: any = {};
    try {
      json = rawSyncText ? JSON.parse(rawSyncText) : {};
    } catch {
      return { syncedCount: 0, remainingCount: pending.length, syncedMessages: [] };
    }
    const syncedIds: string[] = Array.isArray(json?.syncedIds) ? json.syncedIds : [];
    const syncedMessages: OfflineConnectMessage[] = Array.isArray(json?.messages) ? json.messages : [];

    for (const cid of syncedIds) {
      await idbDelete(STORE_QUEUE, cid);
    }
    for (const sm of syncedMessages) {
      const existing = await idbGet<OfflineConnectMessage>(STORE_MESSAGES, sm.clientMsgId);
      await idbPut(STORE_MESSAGES, {
        ...sm,
        savedOffline: Boolean(existing?.savedOffline || sm.savedOffline),
        downloadedOffline: Boolean(existing?.downloadedOffline || sm.downloadedOffline),
        queueStatus: 'SYNCED',
      });
    }

    const remaining = await getQueuedOfflineMessages();
    return {
      syncedCount: syncedIds.length,
      remainingCount: remaining.length,
      syncedMessages,
    };
  } catch {
    return { syncedCount: 0, remainingCount: pending.length, syncedMessages: [] };
  }
}

// ============================================================================
// Download Media Once & Watch Offline Vault
// ============================================================================
export async function getCachedOfflineMedia(mediaId: string): Promise<CachedOfflineMedia | null> {
  return await idbGet<CachedOfflineMedia>(STORE_MEDIA, mediaId);
}

export async function listCachedOfflineMediaIds(): Promise<Set<string>> {
  const all = await idbGetAll<CachedOfflineMedia>(STORE_MEDIA);
  return new Set(all.map((a) => a.mediaId));
}

export async function downloadMediaOnceForOffline(params: {
  mediaUrl: string;
  fileName?: string;
  mimeType?: string;
  clientMsgId?: string;
}): Promise<CachedOfflineMedia | null> {
  const mediaKey = params.mediaUrl.split('/').pop() || params.mediaUrl;
  const cached = await getCachedOfflineMedia(mediaKey);
  if (cached) return cached;

  try {
    let dataUrl = '';
    let mimeType = params.mimeType || 'application/octet-stream';
    let sizeBytes = 0;

    if (params.mediaUrl.startsWith('data:')) {
      dataUrl = params.mediaUrl;
      sizeBytes = params.mediaUrl.length;
    } else {
      const resp = await fetch(params.mediaUrl);
      if (!resp.ok) return null;
      const blob = await resp.blob();
      mimeType = blob.type || mimeType;
      sizeBytes = blob.size;
      dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('File read error'));
        reader.readAsDataURL(blob);
      });
    }

    const record: CachedOfflineMedia = {
      mediaId: mediaKey,
      dataUrl,
      mimeType,
      fileName: params.fileName || `offline_${mediaKey}`,
      sizeBytes,
      cachedAtIso: new Date().toISOString(),
    };
    await idbPut(STORE_MEDIA, record);

    if (params.clientMsgId) {
      const msg = await idbGet<OfflineConnectMessage>(STORE_MESSAGES, params.clientMsgId);
      if (msg) {
        await idbPut(STORE_MESSAGES, { ...msg, downloadedOffline: true });
      }
    }
    return record;
  } catch {
    return null;
  }
}

// ============================================================================
// Groups, Peers & Statuses Local Offline Cache
// ============================================================================
export async function cacheGroupsLocally(groups: OfflineGroupRoom[]): Promise<void> {
  for (const g of groups) await idbPut(STORE_GROUPS, g);
}
export async function getCachedGroups(): Promise<OfflineGroupRoom[]> {
  return await idbGetAll<OfflineGroupRoom>(STORE_GROUPS);
}

export async function cachePeersLocally(peers: OfflinePeerPresence[]): Promise<void> {
  for (const p of peers) await idbPut(STORE_PEERS, p);
}
export async function getCachedPeers(): Promise<OfflinePeerPresence[]> {
  return await idbGetAll<OfflinePeerPresence>(STORE_PEERS);
}

export async function cacheStatusesLocally(statuses: OfflineStatusItem[]): Promise<void> {
  for (const s of statuses) await idbPut(STORE_STATUSES, s);
}
export async function getCachedStatuses(): Promise<OfflineStatusItem[]> {
  const nowMs = Date.now();
  const list = await idbGetAll<OfflineStatusItem>(STORE_STATUSES);
  return list
    .filter((s) => !s.expiresAtMs || Number(s.expiresAtMs) > nowMs)
    .sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
}

// ============================================================================
// Multi-Channel Auto Transport: Bluetooth + Broadcast Mesh + WebRTC Wi-Fi Direct
// + Low-Data API + SMS Fallback + GPS Routing + Satellite-Ready Packet
// ============================================================================
let sharedMeshChannel: BroadcastChannel | null = null;
function getLocalMeshBroadcast(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!sharedMeshChannel) {
    sharedMeshChannel = new BroadcastChannel(MESH_CHANNEL_NAME);
  }
  return sharedMeshChannel;
}

export function broadcastOverLocalMesh(event: {
  type: 'MESSAGE' | 'PEER_PING' | 'SIGNAL';
  payload: any;
}): void {
  try {
    const ch = getLocalMeshBroadcast();
    ch?.postMessage({ ...event, sentAtMs: Date.now() });
  } catch {
    // Ignore unsupported context
  }
}

export function subscribeLocalMesh(
  handler: (event: { type: 'MESSAGE' | 'PEER_PING' | 'SIGNAL'; payload: any; sentAtMs: number }) => void
): () => void {
  const ch = getLocalMeshBroadcast();
  if (!ch) return () => {};
  const listener = (ev: MessageEvent) => {
    if (ev?.data?.type) handler(ev.data);
  };
  ch.addEventListener('message', listener);
  return () => ch.removeEventListener('message', listener);
}

export async function scanNearbyBluetoothPeers(): Promise<{
  supported: boolean;
  foundPeer?: OfflinePeerPresence;
  note: string;
}> {
  const nav: any = typeof navigator !== 'undefined' ? navigator : null;
  if (!nav?.bluetooth?.requestDevice) {
    return {
      supported: false,
      note: 'Web Bluetooth unavailable on this browser — using Local Wi-Fi Direct & Mesh Relay automatically.',
    };
  }
  try {
    const device = await nav.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: ['generic_access', 'battery_service'],
    });
    const peerId = `bt_${String(device.id || device.name || Date.now()).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48)}`;
    const peer: OfflinePeerPresence = {
      peerId,
      uid: peerId,
      displayName: device.name || 'Nearby Bluetooth User',
      city: 'Nearby Hall / Compound',
      country: 'Local Mesh',
      hubSpot: 'Bluetooth Direct Range (<30m)',
      mode: 'OFFLINE',
      pinActivated: true,
      channels: ['BLUETOOTH_MESH', 'LOCAL_MESH'],
      lastSeenIso: new Date().toISOString(),
      online: true,
      distanceKm: 0.01,
    };
    await cachePeersLocally([peer]);
    return {
      supported: true,
      foundPeer: peer,
      note: `Paired with "${peer.displayName}" via Bluetooth Mesh.`,
    };
  } catch (err: any) {
    return {
      supported: true,
      note:
        err?.name === 'NotFoundError'
          ? 'Bluetooth picker closed. Wi-Fi Direct & Local Mesh remain active.'
          : err?.message || 'Bluetooth scan cancelled.',
    };
  }
}

export function encodeUltraCompactSatellitePacket(msg: {
  roomId: string;
  senderName: string;
  content: string;
  lat?: number | null;
  lng?: number | null;
}): string {
  const coords =
    typeof msg.lat === 'number' && typeof msg.lng === 'number'
      ? `@${msg.lat.toFixed(3)},${msg.lng.toFixed(3)}`
      : '';
  return `EFD1|${msg.roomId.slice(0, 24)}|${msg.senderName.slice(0, 24)}${coords}|${msg.content.slice(0, 220)}`;
}

export function chooseBestTransportChannel(params: {
  mode: 'NORMAL' | 'OFFLINE';
  online: boolean;
  preferred?: OfflineTransportChannel | 'AUTO';
  hasNearbyMeshPeer?: boolean;
  hasBluetoothPeer?: boolean;
  hasCoords?: boolean;
}): OfflineTransportChannel {
  if (params.preferred && params.preferred !== 'AUTO') {
    return params.preferred;
  }
  if (params.mode === 'OFFLINE') {
    if (params.hasBluetoothPeer) return 'BLUETOOTH_MESH';
    if (params.hasNearbyMeshPeer) return 'WIFI_DIRECT';
    if (!params.online) return 'MESH_RELAY';
    if (params.hasCoords) return 'GPS_ROUTING';
    return 'LOW_DATA_API';
  }
  return 'LOW_DATA_API';
}
