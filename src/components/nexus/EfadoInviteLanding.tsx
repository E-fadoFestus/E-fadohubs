import React, { useEffect } from 'react';
import { Coins, Sparkles, MessageCircle, ShieldCheck, ArrowRight } from 'lucide-react';

interface EfadoInviteLandingProps {
  inviterUsername: string;
  isSignedIn: boolean;
  onJoinNow: () => void;
  onGoHome: () => void;
}

export const EfadoInviteLanding: React.FC<EfadoInviteLandingProps> = ({
  inviterUsername,
  isSignedIn,
  onJoinNow,
  onGoHome,
}) => {
  const cleanName = String(inviterUsername || '').trim().replace(/^@+/, '');

  useEffect(() => {
    if (!cleanName) return;
    try {
      localStorage.setItem('efado_pending_invite_username', cleanName.toLowerCase());
    } catch {
      // Non-blocking
    }
  }, [cleanName]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white text-slate-900 rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 px-6 py-8 text-white text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-extrabold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>EFADO Nexus Hub Invite</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            @{cleanName || 'EFADO'} invited you to EFADO Nexus Hub
          </h1>
          <p className="text-sm text-blue-50 mt-2">
            Join me on EFADO Nexus Hub, post your Moment, chat, and earn coins daily.
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div className="text-xs text-amber-950 space-y-1">
              <div className="text-sm font-black">Get 100 Bonus Coins when you start</div>
              <p>
                Your invite reward unlocks automatically once you upload a profile photo and complete 3 real actions
                (1 post or Moment + 2 comments/chats).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="font-bold text-slate-800">24h Moments &amp; Connect Chat</span>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-bold text-slate-800">One device = one earn account</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onJoinNow}
            className="w-full py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg transition"
          >
            <span>{isSignedIn ? 'Open Nexus Hub & Activate Invite' : 'Join EFADO Nexus Hub'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="w-full py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
          >
            Go to e-fado.com Home
          </button>
        </div>
      </div>
    </div>
  );
};
