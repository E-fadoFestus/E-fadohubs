export interface EduNexusConnectPayload {
  phone: string;
  email?: string;
  name?: string;
  pin?: string;
  sector?: string;
  source?: string;
}

export interface EduNexusConnectedSession {
  phoneMasked: string;
  emailMasked?: string;
  displayName: string;
  personalRoomId: string;
  groupRoomId: string;
  groupName: string;
  sector: string;
  sectorLabel: string;
  joinedGroups: string[];
  sessionToken: string;
  lastPinCode?: string;
  connectedAtIso: string;
}

export const EDU_NEXUS_CONNECT_EVENT = 'efado:open-edu-nexus-connect';
export const EDU_NEXUS_SESSION_STORAGE_KEY = 'efado_nexus_connected_chat_v1';
export const EDU_PENDING_TAP_ACTIVATE_KEY = 'efado_pending_tap_activate_pin_v1';

export function readStoredEduNexusSession(): EduNexusConnectedSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(EDU_NEXUS_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EduNexusConnectedSession;
    if (!parsed || !parsed.personalRoomId || !parsed.sessionToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredEduNexusSession(session: EduNexusConnectedSession): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(EDU_NEXUS_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota issues
  }
}

export function resolveFallbackBuyerEmail(): string {
  if (typeof window === 'undefined') return '';
  try {
    const rawCached = localStorage.getItem('efado_cached_user');
    if (rawCached) {
      const parsed = JSON.parse(rawCached);
      const email = String(parsed?.email || '').trim();
      if (email && email.includes('@') && !email.endsWith('@buyer.e-fado.com')) {
        return email;
      }
    }
    const rawDirect = localStorage.getItem('efado_user');
    if (rawDirect) {
      const parsed = JSON.parse(rawDirect);
      const email = String(parsed?.email || '').trim();
      if (email && email.includes('@')) return email;
    }
  } catch {
    // ignore parse errors
  }
  return '';
}

export function triggerEduChatConnectPopup(payload: EduNexusConnectPayload): void {
  if (typeof window === 'undefined') return;
  const cleanPhone = String(payload.phone || '').trim();
  const cleanPin = String(payload.pin || '').trim().toUpperCase();
  const cleanEmail = String(payload.email || resolveFallbackBuyerEmail() || '').trim();
  const detail: EduNexusConnectPayload = {
    phone: cleanPhone,
    email: cleanEmail,
    name: String(payload.name || '').trim(),
    pin: cleanPin,
    sector: String(payload.sector || 'JAMB').trim().toUpperCase(),
    source: String(payload.source || 'EDUCATION_HUB').trim(),
  };

  window.dispatchEvent(new CustomEvent<EduNexusConnectPayload>(EDU_NEXUS_CONNECT_EVENT, { detail }));
}

export function savePendingTapActivatePin(data: {
  pin: string;
  sector?: string;
  name?: string;
  phone?: string;
}): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(
      EDU_PENDING_TAP_ACTIVATE_KEY,
      JSON.stringify({
        pin: String(data.pin || '').trim().toUpperCase(),
        sector: String(data.sector || 'JAMB').trim().toUpperCase(),
        name: String(data.name || '').trim(),
        phone: String(data.phone || '').trim(),
        savedAt: Date.now(),
      })
    );
  } catch {
    // ignore
  }
}

export function consumePendingTapActivatePin(): {
  pin: string;
  sector: string;
  name: string;
  phone: string;
} | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(EDU_PENDING_TAP_ACTIVATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    sessionStorage.removeItem(EDU_PENDING_TAP_ACTIVATE_KEY);
    if (!parsed || !parsed.pin) return null;
    if (parsed.savedAt && Date.now() - Number(parsed.savedAt) > 15 * 60_000) return null;
    return {
      pin: String(parsed.pin || '').trim().toUpperCase(),
      sector: String(parsed.sector || 'JAMB').trim().toUpperCase(),
      name: String(parsed.name || '').trim(),
      phone: String(parsed.phone || '').trim(),
    };
  } catch {
    return null;
  }
}
