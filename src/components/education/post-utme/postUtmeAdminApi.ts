import { getBackendUrl } from '../../../config/backend';

export async function postUtmeAdminApiFetch<T = any>(
  path: string,
  options: RequestInit = {},
  adminToken?: string | null
): Promise<{ status: number; ok: boolean; data: T }> {
  const headers = new Headers(options.headers || {});
  headers.set('X-Requested-With', 'EFADO-PostUtme-Admin');
  if (adminToken) {
    headers.set('Authorization', `Bearer ${adminToken}`);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const resp = await fetch(getBackendUrl(path), {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = (await resp.json().catch(() => ({}))) as T;
  return {
    status: resp.status,
    ok: resp.ok,
    data,
  };
}
