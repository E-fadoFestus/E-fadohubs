import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, RefreshCw, Pause, Play, Lock } from 'lucide-react';
import { arenaGameApi, ArenaGameId } from '../services/arenaGameApi';

interface GameStatRow {
  gameId: ArenaGameId;
  label: string;
  paused: boolean;
  playsToday: number;
  entryTotalToday: number;
  payoutTotalToday: number;
  profitLossToday: number;
}

interface AllGamesStatsResponse {
  dateLagos: string;
  totals: {
    playsToday: number;
    entryTotalToday: number;
    payoutTotalToday: number;
    profitLossToday: number;
  };
  games: GameStatRow[];
}

const formatNgn = (value: number) =>
  `₦${Number(value || 0).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const CeoAllGamesStatsCard: React.FC = () => {
  const [stats, setStats] = useState<AllGamesStatsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [togglingId, setTogglingId] = useState<ArenaGameId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await arenaGameApi.adminGetStats();
      const payload = (data?.stats || data) as AllGamesStatsResponse;
      if (payload && Array.isArray(payload.games)) {
        setStats(payload);
      } else {
        setError('Could not load server-locked game stats.');
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load server-locked game stats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const handleTogglePause = async (row: GameStatRow) => {
    setTogglingId(row.gameId);
    setError(null);
    try {
      await arenaGameApi.adminSetPaused(row.gameId, !row.paused);
      await loadStats();
    } catch (err: any) {
      setError(err?.message || `Failed to update ${row.label} status.`);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="bg-slate-900 p-6 sm:p-8 rounded-2xl border border-emerald-500/30 shadow-sm text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-lg font-black text-white flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-emerald-400" />
            All 6 Games — Server Lock &amp; Live Control
          </h3>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            CSPRNG Server-Authoritative • Read-only payout ledger • Pause/Resume per game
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

      {error && (
        <div className="mb-4 text-xs font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
              <th className="py-2.5 pr-3">Game</th>
              <th className="py-2.5 px-3 text-right">Plays Today</th>
              <th className="py-2.5 px-3 text-right">Entry Total</th>
              <th className="py-2.5 px-3 text-right">Payout Total</th>
              <th className="py-2.5 px-3 text-right">CEO Profit / Loss</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 pl-3 text-right">Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {(stats?.games || []).map((row) => {
              const profitPos = row.profitLossToday >= 0;
              return (
                <tr key={row.gameId} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 pr-3 font-bold text-white whitespace-nowrap">{row.label}</td>
                  <td className="py-3 px-3 text-right tabular-nums text-slate-200">{row.playsToday}</td>
                  <td className="py-3 px-3 text-right tabular-nums text-slate-200">{formatNgn(row.entryTotalToday)}</td>
                  <td className="py-3 px-3 text-right tabular-nums text-amber-300">{formatNgn(row.payoutTotalToday)}</td>
                  <td className={`py-3 px-3 text-right tabular-nums font-bold ${profitPos ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {formatNgn(row.profitLossToday)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        row.paused
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {row.paused ? 'Paused' : 'Live'}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      type="button"
                      disabled={togglingId === row.gameId}
                      onClick={() => void handleTogglePause(row)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition disabled:opacity-50 ${
                        row.paused
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-rose-600/80 hover:bg-rose-500 text-white'
                      }`}
                    >
                      {row.paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                      {row.paused ? 'Resume' : 'Pause'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {stats?.totals && (
            <tfoot>
              <tr className="border-t-2 border-slate-700 font-black text-white">
                <td className="py-3 pr-3">Total (All 6 Games)</td>
                <td className="py-3 px-3 text-right tabular-nums">{stats.totals.playsToday}</td>
                <td className="py-3 px-3 text-right tabular-nums">{formatNgn(stats.totals.entryTotalToday)}</td>
                <td className="py-3 px-3 text-right tabular-nums text-amber-300">{formatNgn(stats.totals.payoutTotalToday)}</td>
                <td
                  className={`py-3 px-3 text-right tabular-nums ${
                    stats.totals.profitLossToday >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {formatNgn(stats.totals.profitLossToday)}
                </td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};
