import React, { useCallback, useEffect, useState } from 'react';
import { Compass, RefreshCw, ShieldCheck } from 'lucide-react';
import { auth } from '../../firebase';
import { getBackendUrl } from '../../config/backend';

interface MasterAdminPayload {
  dateLagos: string;
  masterApiEnabled: boolean;
  intentionEngineEnabled: boolean;
  intentionsCreatedToday: number;
  completedStepsToday: number;
  activePlans: number;
  totalCompletedPlans: number;
  proofOfHelpCount: number;
  topCategories: Array<{ category: string; count: number }>;
  masterApi: {
    totalCallsToday: number;
    successCallsToday: number;
    failuresToday: number;
    fallbackCountToday: number;
    cacheHitsToday: number;
    providersBreakdown: Record<string, number>;
    configuredSecondaryProviders: string[];
  };
}

export const EfadoMasterAdminCard: React.FC = () => {
  const [stats, setStats] = useState<MasterAdminPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
      const resp = await fetch(getBackendUrl('/api/efado/intention/admin-stats'), {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await resp.json().catch(() => null);
      if (!resp.ok || !data?.success || !data?.stats) {
        setError(data?.error || 'Could not load Master API & Intention stats.');
        return;
      }
      setStats(data.stats);
    } catch {
      setError('Network error loading Master API stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  return (
    <div className="bg-indigo-950 p-6 sm:p-8 rounded-2xl border border-indigo-400/30 shadow-sm text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-lg font-black text-white flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-emerald-400" />
            Master API Gateway &amp; Intention Engine (Read-Only)
          </h3>
          <p className="text-xs text-indigo-200 mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Master API: {stats?.masterApiEnabled !== false ? 'ON' : 'OFF'} • Intention Engine:{' '}
            {stats?.intentionEngineEnabled !== false ? 'ON' : 'OFF'}
            {stats?.dateLagos ? ` • ${stats.dateLagos} (WAT)` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadStats()}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error ? (
        <div className="text-xs font-semibold text-rose-200 bg-rose-500/20 border border-rose-400/40 rounded-xl px-4 py-3">
          {error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white/10 p-4 rounded-xl border border-white/10">
              <p className="text-[11px] font-bold uppercase text-indigo-200">Intentions Today</p>
              <p className="text-xl font-black tabular-nums">{stats?.intentionsCreatedToday ?? 0}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl border border-white/10">
              <p className="text-[11px] font-bold uppercase text-indigo-200">Completed Steps Today</p>
              <p className="text-xl font-black text-emerald-300 tabular-nums">{stats?.completedStepsToday ?? 0}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl border border-white/10">
              <p className="text-[11px] font-bold uppercase text-indigo-200">Active Plans</p>
              <p className="text-xl font-black text-amber-300 tabular-nums">{stats?.activePlans ?? 0}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl border border-white/10">
              <p className="text-[11px] font-bold uppercase text-indigo-200">Proof of Help</p>
              <p className="text-xl font-black tabular-nums">{stats?.proofOfHelpCount ?? 0}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl border border-white/10">
              <p className="text-[11px] font-bold uppercase text-indigo-200">Master API Calls</p>
              <p className="text-xl font-black tabular-nums">{stats?.masterApi?.totalCallsToday ?? 0}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl border border-white/10">
              <p className="text-[11px] font-bold uppercase text-indigo-200">AI Fallbacks</p>
              <p className="text-xl font-black text-amber-300 tabular-nums">{stats?.masterApi?.fallbackCountToday ?? 0}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl border border-white/10">
              <p className="text-[11px] font-bold uppercase text-indigo-200">Cache Hits</p>
              <p className="text-xl font-black text-cyan-300 tabular-nums">{stats?.masterApi?.cacheHitsToday ?? 0}</p>
            </div>
            <div className="bg-white/10 p-4 rounded-xl border border-white/10">
              <p className="text-[11px] font-bold uppercase text-indigo-200">Failures Today</p>
              <p className="text-xl font-black text-rose-300 tabular-nums">{stats?.masterApi?.failuresToday ?? 0}</p>
            </div>
          </div>

          {(stats?.topCategories || []).length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-indigo-200">Top Categories:</span>
              {stats!.topCategories.map((c) => (
                <span key={c.category} className="px-2.5 py-1 rounded-lg bg-white/15 font-bold">
                  {c.category}: {c.count}
                </span>
              ))}
            </div>
          )}

          <p className="text-[11px] text-indigo-200">
            Read-only monitoring view — no admin control exists to debit user wallets or alter user plans.
          </p>
        </div>
      )}
    </div>
  );
};
