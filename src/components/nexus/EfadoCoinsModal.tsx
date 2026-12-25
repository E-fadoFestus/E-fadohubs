import React, { useState } from 'react';
import {
  X,
  Coins,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  Share2,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownLeft,
  Info,
} from 'lucide-react';
import {
  EfadoCoinsAccount,
  EfadoCoinsHistoryItem,
  buildInviteUsername,
  getInviteLink,
  getInviteShareMessage,
} from '../../services/efadoGrowthApi';

interface EfadoCoinsModalProps {
  open: boolean;
  onClose: () => void;
  user: {
    uid: string;
    displayName?: string;
    username?: string;
    handle?: string;
    referralCode?: string;
  };
  coins: EfadoCoinsAccount | null;
  history: EfadoCoinsHistoryItem[];
  inviteStats: { totalInvites: number; pendingInvites: number; completedInvites: number };
}

function formatCoinsDate(ms: number): string {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleString('en-NG', {
      timeZone: 'Africa/Lagos',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(ms).toLocaleDateString();
  }
}

export const EfadoCoinsModal: React.FC<EfadoCoinsModalProps> = ({
  open,
  onClose,
  user,
  coins,
  history,
  inviteStats,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const available = Number(coins?.availableCoins || 0);
  const pending = Number(coins?.pendingCoins || 0);
  const totalEarned = Number(coins?.totalEarnedCoins || 0);
  const totalSpent = Number(coins?.totalSpentCoins || 0);

  const username = buildInviteUsername(user);
  const inviteLink = getInviteLink(username);
  const shareMessage = getInviteShareMessage(username);
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteLink)}&quote=${encodeURIComponent(shareMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[160] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-br from-amber-500 via-amber-400 to-yellow-400 text-slate-950 px-5 pt-5 pb-6 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close EFADO Coins Wallet"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/30 hover:bg-white/50 flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-950/80 mb-1">
            <Coins className="w-4 h-4" />
            <span>EFADO Coins Wallet</span>
          </div>
          <div className="text-3xl font-black tracking-tight tabular-nums">
            🪙 {available.toLocaleString()} Coins = ₦{available.toLocaleString()}
          </div>
          <p className="text-xs font-semibold text-amber-950/80 mt-1">
            Separate from your Naira Wallet · 100 Coins = ₦100
          </p>

          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="bg-white/40 backdrop-blur rounded-2xl p-2.5">
              <div className="text-[10px] font-bold uppercase text-amber-950/70">Available</div>
              <div className="text-base font-black tabular-nums">{available.toLocaleString()}</div>
            </div>
            <div className="bg-white/40 backdrop-blur rounded-2xl p-2.5">
              <div className="text-[10px] font-bold uppercase text-amber-950/70">Pending (24h)</div>
              <div className="text-base font-black tabular-nums">{pending.toLocaleString()}</div>
            </div>
            <div className="bg-white/40 backdrop-blur rounded-2xl p-2.5">
              <div className="text-[10px] font-bold uppercase text-amber-950/70">Spent</div>
              <div className="text-base font-black tabular-nums">{totalSpent.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {coins?.earnBanned && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2.5 text-rose-800 text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Earn rewards paused</div>
                <p className="mt-0.5">
                  {coins.earnBanReason || 'Your account is restricted from earning coins. Your chat and posts still work normally.'}
                </p>
              </div>
            </div>
          )}

          {/* Phase 1 rules */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 space-y-1.5">
            <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
              <Info className="w-4 h-4 text-blue-600" />
              <span>Phase 1 Coin Rules</span>
            </div>
            <p>• Earned coins stay <b>Pending</b> for 24 hours, then unlock automatically to <b>Available</b>.</p>
            <p>• Spendable <b>inside EFADO only</b> in Phase 1: Airtime/Data (VTU) and Boost Post (500 Coins / 24h).</p>
            <p>• No bank withdrawal in Phase 1. Total earned so far: <b>{totalEarned.toLocaleString()} Coins</b>.</p>
          </div>

          {/* Invite loop summary */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <Share2 className="w-4 h-4 text-blue-600" />
                  <span>Invite &amp; Earn 200 Coins</span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Friend completes profile photo + 3 real actions (1 post/Moment + 2 comments/chats).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-white rounded-xl border border-blue-100 px-3 py-2">
                <div className="text-slate-500 font-semibold">Invite pending</div>
                <div className="text-base font-black text-amber-600 tabular-nums">{inviteStats.pendingInvites}</div>
              </div>
              <div className="bg-white rounded-xl border border-blue-100 px-3 py-2">
                <div className="text-slate-500 font-semibold">Completed invites</div>
                <div className="text-base font-black text-emerald-600 tabular-nums">{inviteStats.completedInvites}</div>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
              <span className="text-xs text-slate-700 truncate flex-1 font-mono">{inviteLink}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
              >
                Share to WhatsApp
              </a>
              <a
                href={fbHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
              >
                Share to Facebook
              </a>
            </div>
          </div>

          {/* History */}
          <div>
            <h3 className="text-sm font-black text-slate-900 mb-2">Coins History</h3>
            {history.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                No coin activity yet. Complete today&apos;s Earn Card tasks or post a Moment to start earning.
              </div>
            ) : (
              <div className="space-y-2">
                {history.map((item) => {
                  const isCredit = item.type === 'credit';
                  const isPending = item.status === 'pending';
                  const isCancelled = item.status === 'cancelled';
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-600'
                              : isCredit
                              ? isPending
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {isPending ? (
                            <Clock className="w-4 h-4" />
                          ) : isCredit ? (
                            <ArrowDownLeft className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">{item.label}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                            <span>{formatCoinsDate(item.createdAtMs)}</span>
                            <span
                              className={`uppercase font-extrabold text-[10px] ${
                                isCancelled
                                  ? 'text-rose-600'
                                  : isPending
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {item.status}
                            </span>
                            {isPending && item.unlockAtMs ? (
                              <span className="text-[10px] text-slate-400">
                                · unlocks {formatCoinsDate(item.unlockAtMs)}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`text-sm font-black tabular-nums shrink-0 ${
                          isCancelled
                            ? 'text-slate-400 line-through'
                            : isCredit
                            ? 'text-emerald-700'
                            : 'text-blue-700'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {Number(item.amount || 0).toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>All EFADO Coins credits are verified server-side.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
