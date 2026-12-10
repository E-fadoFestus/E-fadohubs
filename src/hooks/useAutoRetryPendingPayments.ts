import { useEffect, useRef } from 'react';
import { auth } from '../firebase';

const STORAGE_KEY = 'efado_auto_retry_refs';
const MAX_TRACK_AGE_MS = 60 * 60 * 1000; // 1 hour
const RETRY_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const MIN_ATTEMPT_GAP_MS = 3 * 60 * 1000;

export interface TrackedPendingPayment {
  reference: string;
  gateway?: string;
  productType?: string;
  sector?: string;
  buyerPhone?: string;
  buyerEmail?: string;
  createdAtMs: number;
  lastAttemptAtMs?: number;
}

export function getTrackedPendingReferences(): TrackedPendingPayment[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cutoff = Date.now() - MAX_TRACK_AGE_MS;
    const valid = parsed.filter(
      (item: any) =>
        item &&
        typeof item.reference === 'string' &&
        item.reference.trim().length >= 6 &&
        Number(item.createdAtMs || 0) >= cutoff
    );
    if (valid.length !== parsed.length) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
    }
    return valid;
  } catch {
    return [];
  }
}

export function trackPendingPaymentReference(
  reference: string,
  meta?: {
    gateway?: string;
    productType?: string;
    sector?: string;
    buyerPhone?: string;
    buyerEmail?: string;
  }
): void {
  if (typeof window === 'undefined') return;
  const cleanRef = String(reference || '').trim();
  if (!cleanRef || cleanRef.length < 6) return;
  try {
    const existing = getTrackedPendingReferences().filter((item) => item.reference !== cleanRef);
    const next: TrackedPendingPayment[] = [
      {
        reference: cleanRef,
        gateway: meta?.gateway,
        productType: meta?.productType,
        sector: meta?.sector,
        buyerPhone: meta?.buyerPhone,
        buyerEmail: meta?.buyerEmail,
        createdAtMs: Date.now(),
        lastAttemptAtMs: 0,
      },
      ...existing,
    ].slice(0, 20);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Non-fatal
  }
}

export function clearTrackedPaymentReference(reference: string): void {
  if (typeof window === 'undefined') return;
  const cleanRef = String(reference || '').trim();
  if (!cleanRef) return;
  try {
    const filtered = getTrackedPendingReferences().filter((item) => item.reference !== cleanRef);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // Non-fatal
  }
}

function updateAttemptTimestamp(reference: string): void {
  if (typeof window === 'undefined') return;
  try {
    const items = getTrackedPendingReferences().map((item) =>
      item.reference === reference ? { ...item, lastAttemptAtMs: Date.now() } : item
    );
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Non-fatal
  }
}

export function useAutoRetryPendingPayments(options?: {
  enabled?: boolean;
  onFulfilled?: (result: any) => void;
}) {
  const onFulfilledRef = useRef(options?.onFulfilled);
  onFulfilledRef.current = options?.onFulfilled;
  const runningRef = useRef(false);

  useEffect(() => {
    if (options?.enabled === false || typeof window === 'undefined') return;

    const runSweep = async (forceFirst = false) => {
      if (runningRef.current) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

      const items = getTrackedPendingReferences();
      if (items.length === 0) return;

      runningRef.current = true;
      try {
        const token = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token) headers.Authorization = `Bearer ${token}`;

        const now = Date.now();
        for (const item of items) {
          if (!forceFirst && item.lastAttemptAtMs && now - item.lastAttemptAtMs < MIN_ATTEMPT_GAP_MS) {
            continue;
          }
          updateAttemptTimestamp(item.reference);
          try {
            const resp = await fetch('/api/payments/verify-and-fulfill', {
              method: 'POST',
              headers,
              body: JSON.stringify({
                reference: item.reference,
                gateway: item.gateway,
                productType: item.productType,
                sector: item.sector,
                email: item.buyerEmail,
                phone: item.buyerPhone,
              }),
            });
            const data = await resp.json().catch(() => null);
            if (data && data.ok && (data.status === 'VERIFIED' || data.status === 'ALREADY_VERIFIED')) {
              clearTrackedPaymentReference(item.reference);
              try {
                window.dispatchEvent(new CustomEvent('efado:payment-fulfilled', { detail: data }));
              } catch {
                // Ignore dispatch issues
              }
              onFulfilledRef.current?.(data);
            }
          } catch {
            // Retry on next 5-min window
          }
        }
      } finally {
        runningRef.current = false;
      }
    };

    const initialTimer = window.setTimeout(() => {
      void runSweep(true);
    }, 3500);

    const intervalId = window.setInterval(() => {
      void runSweep(false);
    }, RETRY_INTERVAL_MS);

    const handleOnline = () => {
      void runSweep(true);
    };

    window.addEventListener('online', handleOnline);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
    };
  }, [options?.enabled]);
}
