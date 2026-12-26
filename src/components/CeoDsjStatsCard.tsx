import React, { useCallback, useEffect, useState } from 'react';
import { Flame, RefreshCw, ShieldCheck } from 'lucide-react';
import { auth } from '../firebase';
import { getBackendUrl } from '../config/backend';

interface DsjAdminStatsToday {
  dateLagos: string;
  totalBetToday: number;
  totalPayoutToday: number;
  ceoProfitToday: number;
  actualRtpToday: number;
  roundsCount: number;
  crashedRoundsCount: number;
  instantCrashCount: number;
  biggestWin: number;
  rtpTargetPercent: number;
  minStake: number;
  maxStake: number;
  maxWinCap: number;
  maxCrashMultiplier: number;
}

const formatNgn = (value: number) =>
  `₦${Number(value || 0).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const CeoDsjStatsCard: React.FC = () => {
  const [stats, setStats] = useState<DsjAdminStatsToday | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = auth.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
      const resp = await fetch(getBackendUrl('/api/game/dsj/admin-stats'), {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await resp.json().catch(() => null);
      if (!resp.ok || !data?.success || !data?.stats) {
        setError(data?.error || 'Could not load live Deep Sea Jet stats.');
        return;
      }
      setStats(data.stats);
    } catch {
      setError('Network error loading Deep Sea Jet stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const profitPositive = (stats?.ceoProfitToday ?? 0) >= 0;

  return (
    <div className="bg-slate-900 p-6 sm:p-8 rounded-2xl border border-cyan-500/30 shadow-sm text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-lg font-black text-white flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-cyan-400" />
            Deep Sea Jet — Today&apos;s Live Stats (Read-Only)
          </h3>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Server CSPRNG • Target RTP {stats?.rtpTargetPercent ?? 97}% • Max Crash {stats?.maxCrashMultiplier ?? 100}x
            {stats?.dateLagos ? ` • ${stats.dateLagos} (WAT)` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadStats()}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 transition disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error ? (
        <div className="text-xs font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3">
          {error}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Total Bet Today</p>
              <p className="text-xl font-black text-white tabular-nums">{formatNgn(stats?.totalBetToday ?? 0)}</p>
            </div>
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Total Payout Today</p>
              <p className="text-xl font-black text-amber-300 tabular-nums">{formatNgn(stats?.totalPayoutToday ?? 0)}</p>
            </div>
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">CEO Profit Today</p>
              <p className={`text-xl font-black tabular-nums ${profitPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                {formatNgn(stats?.ceoProfitToday ?? 0)}
              </p>
            </div>
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Actual RTP Today</p>
              <p className="text-xl font-black text-cyan-300 tabular-nums">{(stats?.actualRtpToday ?? 0).toFixed(2)}%</p>
            </div>
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Rounds Today</p>
              <p className="text-xl font-black text-white tabular-nums">
                {stats?.roundsCount ?? 0}
                <span className="text-xs font-bold text-slate-400 ml-2">
                  ({stats?.instantCrashCount ?? 0} instant 1.00x)
                </span>
              </p>
            </div>
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Biggest Win Today</p>
              <p className="text-xl font-black text-emerald-300 tabular-nums">{formatNgn(stats?.biggestWin ?? 0)}</p>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-4">
            Limits: Min ₦{(stats?.minStake ?? 50).toLocaleString()} • Max ₦{(stats?.maxStake ?? 10000).toLocaleString()} • Max Win ₦{(stats?.maxWinCap ?? 100000).toLocaleString()}/round. Read-only monitoring view — crash points are decided purely by server cryptography and cannot be altered manually.
          </p>
        </>
      )}
    </div>
  );
};
