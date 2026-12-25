import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Flame,
  Gift,
  Share2,
  Trophy,
  Wallet,
} from 'lucide-react';
import {
  type EfadoGrowthDashboard,
  type EfadoSponsoredTask,
  buildInviteUsername,
  getInviteLink,
  getInviteShareMessage,
  submitSponsoredTask,
} from '../../services/efadoGrowthApi';

export interface EfadoEarnCardProps {
  user: {
    uid: string;
    displayName?: string;
    photoURL?: string;
    username?: string;
    handle?: string;
    referralCode?: string;
  };
  dashboard: EfadoGrowthDashboard | null;
  onRefresh: () => void;
  onOpenCoinsWallet: () => void;
}

export const EfadoEarnCard: React.FC<EfadoEarnCardProps> = ({
  user,
  dashboard,
  onRefresh,
  onOpenCoinsWallet,
}) => {
  const [proofInputs, setProofInputs] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [taskFeedback, setTaskFeedback] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  if (!dashboard) return null;

  const daily = dashboard.daily;
  const completedCount = daily?.completedCount || 0;
  const isGold = Boolean(daily?.isGold);
  const progressPct = Math.min(100, Math.round((completedCount / 5) * 100));
  const inviteUsername = buildInviteUsername(user);
  const inviteLink = getInviteLink(inviteUsername);
  const shareMessage = getInviteShareMessage(inviteUsername);

  const tasks = [
    {
      label: 'Post 1 good post in Nexus Hub',
      reward: '50 Coins',
      done: Boolean(daily?.postDone),
    },
    {
      label: `Comment on 5 different posts (${Math.min(5, daily?.commentsProgress || 0)}/5)`,
      reward: '30 Coins',
      done: Boolean(daily?.commentsDone),
    },
    {
      label: 'Post 1 Moment today',
      reward: '30 Coins',
      done: Boolean(daily?.momentDone),
    },
    {
      label: `Chat with 2 friends in Connect (${Math.min(2, daily?.chatsProgress || 0)}/2)`,
      reward: '20 Coins',
      done: Boolean(daily?.chatsDone),
    },
    {
      label: 'Invite 1 friend who registers',
      reward: '200 Coins pending',
      done: Boolean(daily?.inviteDone),
    },
  ];

  const handleSubmitTask = async (task: EfadoSponsoredTask) => {
    setSubmittingId(task.id);
    setTaskFeedback((prev) => ({ ...prev, [task.id]: '' }));
    try {
      const res = await submitSponsoredTask({
        taskId: task.id,
        userId: user.uid,
        userName: user.displayName || 'EFADO Member',
        proof: (proofInputs[task.id] || '').trim(),
      });
      setTaskFeedback((prev) => ({ ...prev, [task.id]: res.message || 'Submitted!' }));
      onRefresh();
    } catch (err: any) {
      setTaskFeedback((prev) => ({ ...prev, [task.id]: err?.message || 'Could not submit task.' }));
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Daily Earn Card (turns GOLD at 4/5) */}
      <section
        className={`p-4 sm:p-5 rounded-[16px] border-2 shadow-sm space-y-3.5 transition-colors ${
          isGold
            ? 'bg-gradient-to-br from-[#FEF3C7] via-[#FDE68A] to-[#FCD34D] border-[#D97706]'
            : 'bg-[#FFFFFF] border-[#E5E7EB]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[18px] sm:text-[20px] font-extrabold text-[#111111] flex items-center gap-2">
              <span>💰 Today's Earn Card</span>
              {isGold && (
                <span className="px-2 py-0.5 rounded-md bg-[#92400E] text-white text-[12px] font-extrabold">
                  GOLD
                </span>
              )}
            </h3>
            <p className="text-[13px] font-bold text-[#444444]">
              Resets daily 12:00am Nigeria time · {completedCount}/5 done
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-[13px] font-extrabold inline-flex items-center gap-1">
              <Flame className="w-4 h-4" />
              <span>{dashboard.streakDays || 0} days streak</span>
            </span>
            <button
              type="button"
              onClick={onOpenCoinsWallet}
              className="min-h-[40px] px-3 rounded-[10px] bg-[#111111] text-white text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Wallet className="w-4 h-4 text-[#FDE047]" />
              <span>🪙 {Number(dashboard.coins?.availableCoins || 0).toLocaleString()}</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="w-full h-3 rounded-full bg-black/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isGold ? 'bg-[#92400E]' : 'bg-[#4F46E5]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="text-[12px] font-bold text-[#444444]">
            Free daily cap: {daily?.freeCoinsEarnedToday || 0}/{daily?.dailyFreeCap || 300} Coins today · Pending:{' '}
            {Number(dashboard.coins?.pendingCoins || 0).toLocaleString()} Coins
          </p>
        </div>

        {/* Tasks List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {tasks.map((t) => (
            <div
              key={t.label}
              className={`p-3 rounded-[12px] border flex items-center justify-between gap-2 ${
                t.done
                  ? 'bg-[#E6F9EC] border-[#86EFAC] text-[#14532D]'
                  : 'bg-[#FFFFFF]/90 border-[#E5E7EB] text-[#111111]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {t.done ? (
                  <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-[#4F46E5] shrink-0" />
                )}
                <span className="text-[14px] font-bold truncate">{t.label}</span>
              </div>
              <span className="text-[12px] font-extrabold shrink-0">{t.reward}</span>
            </div>
          ))}
        </div>

        {/* Rapid Connect Invite Share Loop */}
        <div className="p-3 rounded-[12px] bg-[#EEF2FF] border border-[#C7D2FE] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[14px] font-extrabold text-[#312E81] flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-[#4F46E5]" />
              <span>Invite link (200 Coins you · 100 Coins friend)</span>
            </span>
            {dashboard.inviteStats.pendingInvites > 0 && (
              <span className="text-[12px] font-bold text-[#92400E] bg-[#FEF3C7] px-2 py-0.5 rounded-md">
                {dashboard.inviteStats.pendingInvites} Invite pending
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
              target="_blank"
              rel="noreferrer"
              className="min-h-[42px] px-3.5 rounded-[10px] bg-[#15803D] text-white text-[13px] font-bold inline-flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteLink)}&quote=${encodeURIComponent(shareMessage)}`}
              target="_blank"
              rel="noreferrer"
              className="min-h-[42px] px-3.5 rounded-[10px] bg-[#1D4ED8] text-white text-[13px] font-bold inline-flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              <span>Facebook</span>
            </a>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(inviteLink).catch(() => {});
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
              }}
              className="min-h-[42px] px-3.5 rounded-[10px] bg-[#111111] text-white text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Sponsored Task Cards (Funded by Sponsor first) */}
      {dashboard.sponsoredTasks.map((task) => {
        const isFull = task.status === 'full' || task.spotsLeft <= 0;
        return (
          <article
            key={task.id}
            className="p-4 sm:p-5 rounded-[16px] bg-[#FFFFFF] border-2 border-[#0F4C8C] shadow-sm space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-md bg-[#0F4C8C] text-white text-[13px] font-extrabold">
                Sponsored Task 💰 Earn ₦{task.rewardPerUser.toLocaleString()}
              </span>
              <span
                className={`px-2.5 py-1 rounded-md text-[13px] font-extrabold ${
                  isFull
                    ? 'bg-[#FEE2E2] text-[#991B1B]'
                    : 'bg-[#FEF3C7] text-[#92400E]'
                }`}
              >
                {isFull ? 'Task Full' : `Only ${task.spotsLeft} spots left`}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {task.flyerUrl && (
                <img
                  src={task.flyerUrl}
                  alt={task.sponsorName}
                  className="w-full sm:w-28 h-28 rounded-[12px] object-cover border border-[#E5E7EB] shrink-0"
                />
              )}
              <div className="space-y-1.5 min-w-0 flex-1">
                <h4 className="text-[16px] font-extrabold text-[#111111]">{task.sponsorName}</h4>
                <p className="text-[14px] font-medium text-[#222222] whitespace-pre-wrap">
                  {task.instruction}
                </p>
                {task.taskLink && (
                  <a
                    href={task.taskLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[14px] font-bold text-[#0F4C8C] underline"
                  >
                    <span>Open Task Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {task.mySubmissionStatus ? (
              <div className="p-3 rounded-[10px] bg-[#DBEAFE] text-[#1E40AF] text-[14px] font-bold">
                Submission status: {task.mySubmissionStatus.toUpperCase()}
              </div>
            ) : isFull ? (
              <div className="p-3 rounded-[10px] bg-[#FEE2E2] text-[#991B1B] text-[14px] font-bold">
                Task Full — watch for the next sponsored campaign!
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                {task.proofRequired && (
                  <input
                    type="text"
                    value={proofInputs[task.id] || ''}
                    onChange={(e) => setProofInputs((p) => ({ ...p, [task.id]: e.target.value }))}
                    placeholder="Paste proof link or username/handle..."
                    className="flex-1 min-h-[46px] px-3.5 rounded-[12px] bg-[#F8F9FB] border border-[#D1D5DB] text-[14px] font-medium text-[#111111]"
                  />
                )}
                <button
                  type="button"
                  disabled={submittingId === task.id}
                  onClick={() => handleSubmitTask(task)}
                  className="min-h-[46px] px-5 rounded-[12px] bg-[#15803D] hover:bg-[#166534] text-white text-[15px] font-bold disabled:opacity-60 cursor-pointer shrink-0"
                >
                  {submittingId === task.id ? 'Submitting...' : 'Submit Task'}
                </button>
              </div>
            )}
            {taskFeedback[task.id] && (
              <p className="text-[13px] font-bold text-[#14532D]">{taskFeedback[task.id]}</p>
            )}
          </article>
        );
      })}

      {/* Weekly Top 5 Leaderboard */}
      <section className="p-4 rounded-[16px] bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm space-y-2.5">
        <h3 className="text-[16px] font-extrabold text-[#111111] flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#D97706]" />
          <span>🏆 Top Earners This Week</span>
        </h3>
        {dashboard.leaderboard.length === 0 ? (
          <p className="text-[14px] font-semibold text-[#444444]">
            Be the first earner on this week's board! Complete today's Earn Card tasks above.
          </p>
        ) : (
          <ol className="space-y-2">
            {dashboard.leaderboard.map((entry, idx) => (
              <li
                key={entry.userId}
                className="flex items-center justify-between gap-2 p-2.5 rounded-[12px] bg-[#F8F9FB] border border-[#E5E7EB]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#4F46E5] text-white text-[13px] font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  {entry.photoURL ? (
                    <img src={entry.photoURL} alt={entry.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#4F46E5] font-extrabold text-[13px] flex items-center justify-center shrink-0">
                      {entry.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-[14px] font-bold text-[#111111] truncate">{entry.name}</span>
                </div>
                <span className="text-[14px] font-extrabold text-[#92400E] shrink-0">
                  🪙 {entry.coins.toLocaleString()}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
};

export default EfadoEarnCard;
