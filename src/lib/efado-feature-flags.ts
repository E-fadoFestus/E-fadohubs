/**
 * Server-side feature flags for EFADO Master API Gateway & Intention Engine.
 * Default to enabled (true) unless explicitly set to 'false' or '0' in env.
 * Turning either flag off leaves all existing EFADO hubs working untouched.
 */
export function isMasterApiEnabled(): boolean {
  const raw = String(process.env.EFADO_MASTER_API_ENABLED ?? 'true').trim().toLowerCase();
  return raw !== 'false' && raw !== '0' && raw !== 'off';
}

export function isIntentionEngineEnabled(): boolean {
  const raw = String(process.env.EFADO_INTENTION_ENABLED ?? 'true').trim().toLowerCase();
  return raw !== 'false' && raw !== '0' && raw !== 'off';
}
