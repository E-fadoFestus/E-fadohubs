import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ShieldBan,
  ShieldCheck,
  Coins,
  Users,
  TrendingUp,
  ExternalLink,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { auth } from '../../firebase';
import { getBackendUrl } from '../../config/backend';

interface AdminSubmission {
  id: string;
  userId: string;
  userName: string;
  proof: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAtMs: number;
}

interface AdminSponsoredTask {
  id: string;
  sponsorName: string;
  flyerUrl: string;
  instruction: string;
  taskLink: string;
  totalBudgetPaid: number;
  rewardPerUser: number;
  maxUsers: number;
  userPool: number;
  ceoProfit: number;
  approvedCount: number;
  spotsLeft: number;
  proofRequired: boolean;
  sponsorPaid: boolean;
  status: 'live' | 'full' | 'draft_unpaid' | 'paused';
  expiresAtMs: number;
  createdAtMs: number;
  submissions: AdminSubmission[];
}

async function adminHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const token = await auth.currentUser?.getIdToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  } catch {
    // Cookie session fallback still applies
  }
  return headers;
}

export const NexusEarnAdminPanel: React.FC = () => {
  const [tasks, setTasks] = useState<AdminSponsoredTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Create form state
  const [sponsorName, setSponsorName] = useState('');
  const [flyerUrl, setFlyerUrl] = useState('');
  const [instruction, setInstruction] = useState('');
  const [taskLink, setTaskLink] = useState('');
  const [totalBudgetPaid, setTotalBudgetPaid] = useState('');
  const [rewardPerUser, setRewardPerUser] = useState('');
  const [maxUsers, setMaxUsers] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [proofRequired, setProofRequired] = useState(true);
  const [sponsorPaid, setSponsorPaid] = useState(false);

  // Earn Ban / Cancel Coins form
  const [banUserId, setBanUserId] = useState('');
  const [banReason, setBanReason] = useState('');
  const [cancelCoinsAmount, setCancelCoinsAmount] = useState('');
  const [banBusy, setBanBusy] = useState(false);

  const budgetCalc = useMemo(() => {
    const total = Math.max(0, Number(totalBudgetPaid || 0));
    const reward = Math.max(0, Number(rewardPerUser || 0));
    const max = Math.max(0, Math.floor(Number(maxUsers || 0)));
    const userPool = reward * max;
    const ceoProfit = total - userPool;
    return { total, reward, max, userPool, ceoProfit };
  }, [totalBudgetPaid, rewardPerUser, maxUsers]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await adminHeaders();
      const res = await fetch(getBackendUrl('/api/nexus/growth/admin/sponsored-tasks'), {
        headers,
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
      setTasks(Array.isArray(data?.tasks) ? data.tasks : []);
    } catch (err: any) {
      setFeedback({ ok: false, text: err?.message || 'Could not load sponsored tasks.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const totalCeoProfit = useMemo(
    () => tasks.reduce((sum, t) => sum + (t.sponsorPaid ? Number(t.ceoProfit || 0) : 0), 0),
    [tasks]
  );

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!sponsorName.trim() || !instruction.trim()) {
      setFeedback({ ok: false, text: 'Sponsor Name and Task Instruction are required.' });
      return;
    }
    if (budgetCalc.reward <= 0 || budgetCalc.max <= 0) {
      setFeedback({ ok: false, text: 'Reward Per User and Max Users must be greater than 0.' });
      return;
    }
    if (budgetCalc.total < budgetCalc.userPool) {
      setFeedback({
        ok: false,
        text: `Total Budget (₦${budgetCalc.total.toLocaleString()}) must cover the User Pool (₦${budgetCalc.userPool.toLocaleString()}).`,
      });
      return;
    }
    setSubmitting(true);
    try {
      const headers = await adminHeaders();
      const res = await fetch(getBackendUrl('/api/nexus/growth/admin/sponsored-tasks'), {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          sponsorName: sponsorName.trim(),
          flyerUrl: flyerUrl.trim(),
          instruction: instruction.trim(),
          taskLink: taskLink.trim(),
          totalBudgetPaid: budgetCalc.total,
          rewardPerUser: budgetCalc.reward,
          maxUsers: budgetCalc.max,
          expiresAt: expiresAt || undefined,
          proofRequired,
          sponsorPaid,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to create task.');
      setFeedback({
        ok: true,
        text: sponsorPaid
          ? `Task is LIVE! CEO Profit locked: ₦${budgetCalc.ceoProfit.toLocaleString()}`
          : 'Saved as Draft (Unpaid). Hard lock prevents going live until Sponsor Paid = YES.',
      });
      setSponsorName('');
      setFlyerUrl('');
      setInstruction('');
      setTaskLink('');
      setTotalBudgetPaid('');
      setRewardPerUser('');
      setMaxUsers('');
      setExpiresAt('');
      setProofRequired(true);
      setSponsorPaid(false);
      await loadTasks();
    } catch (err: any) {
      setFeedback({ ok: false, text: err?.message || 'Error creating task.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePaidAndLive = async (task: AdminSponsoredTask, nextPaid: boolean, nextStatus: string) => {
    setFeedback(null);
    try {
      const headers = await adminHeaders();
      const res = await fetch(getBackendUrl(`/api/nexus/growth/admin/sponsored-tasks/${encodeURIComponent(task.id)}`), {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ sponsorPaid: nextPaid, status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Update failed.');
      setFeedback({ ok: true, text: `Updated "${task.sponsorName}" → ${data.status}` });
      await loadTasks();
    } catch (err: any) {
      setFeedback({ ok: false, text: err?.message || 'Could not update task.' });
    }
  };

  const handleReviewSubmission = async (
    taskId: string,
    userId: string,
    decision: 'approved' | 'rejected'
  ) => {
    setFeedback(null);
    try {
      const headers = await adminHeaders();
      const res = await fetch(
        getBackendUrl(
          `/api/nexus/growth/admin/submissions/${encodeURIComponent(taskId)}/${encodeURIComponent(userId)}/review`
        ),
        {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({ decision }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Review failed.');
      setFeedback({
        ok: true,
        text:
          decision === 'approved'
            ? `Approved! Credited ${data.creditedCoins} Coins (${data.spotsLeft} spots left).`
            : 'Submission rejected.',
      });
      await loadTasks();
    } catch (err: any) {
      setFeedback({ ok: false, text: err?.message || 'Could not review submission.' });
    }
  };

  const handleEarnBan = async (banned: boolean) => {
    setFeedback(null);
    if (!banUserId.trim()) {
      setFeedback({ ok: false, text: 'Enter the user UID first.' });
      return;
    }
    setBanBusy(true);
    try {
      const headers = await adminHeaders();
      const res = await fetch(getBackendUrl('/api/nexus/growth/admin/earn-ban'), {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          userId: banUserId.trim(),
          banned,
          reason: banReason.trim(),
          cancelCoinsAmount: banned ? Math.max(0, Number(cancelCoinsAmount || 0)) : 0,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Action failed.');
      setFeedback({
        ok: true,
        text: banned
          ? `Earn paused for ${banUserId.trim()} (Chat remains active). Remaining Available: ${data.availableCoins}, Pending: ${data.pendingCoins}.`
          : `Earn restored for ${banUserId.trim()}.`,
      });
      setCancelCoinsAmount('');
    } catch (err: any) {
      setFeedback({ ok: false, text: err?.message || 'Could not update Earn ban.' });
    } finally {
      setBanBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header summary */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>Nexus Earn &amp; Sponsored Tasks</span>
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Sponsor must pay FIRST. Tasks stay locked in Draft until <b>Sponsor Paid = YES</b>.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-right">
            <div className="text-[10px] font-bold uppercase text-emerald-700">Paid CEO Profit</div>
            <div className="text-lg font-black text-emerald-900 tabular-nums">
              ₦{totalCeoProfit.toLocaleString()}
            </div>
          </div>
          <button
            type="button"
            onClick={loadTasks}
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs font-bold border ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Create Sponsored Task */}
      <form
        onSubmit={handleCreateTask}
        className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-black text-slate-900">
          <Plus className="w-4 h-4 text-blue-600" />
          <span>Create Sponsored Task (CEO Profit Calculator)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-bold text-slate-700">Sponsor Name *</span>
            <input
              type="text"
              required
              value={sponsorName}
              onChange={(e) => setSponsorName(e.target.value)}
              placeholder="e.g. Bonny Island Mart"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-700">Flyer Image URL</span>
            <input
              type="url"
              value={flyerUrl}
              onChange={(e) => setFlyerUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="space-y-1 sm:col-span-2">
            <span className="font-bold text-slate-700">Task Instruction *</span>
            <textarea
              required
              rows={2}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Follow page, comment your name, and paste screenshot link or handle..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-700">Task Link</span>
            <input
              type="url"
              value={taskLink}
              onChange={(e) => setTaskLink(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-700">Expiry Date</span>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-700">Total Budget Paid (₦) *</span>
            <input
              type="number"
              min={0}
              required
              value={totalBudgetPaid}
              onChange={(e) => setTotalBudgetPaid(e.target.value)}
              placeholder="e.g. 50000"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-700">Reward Per User (₦ / Coins) *</span>
            <input
              type="number"
              min={1}
              required
              value={rewardPerUser}
              onChange={(e) => setRewardPerUser(e.target.value)}
              placeholder="e.g. 200"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-700">Max Users *</span>
            <input
              type="number"
              min={1}
              required
              value={maxUsers}
              onChange={(e) => setMaxUsers(e.target.value)}
              placeholder="e.g. 150"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>

          {/* Auto-calc box */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-500">User Pool</div>
              <div className="text-sm font-black text-slate-900 tabular-nums">
                ₦{budgetCalc.userPool.toLocaleString()}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase text-emerald-700 flex items-center gap-1 justify-end">
                <TrendingUp className="w-3 h-3" />
                <span>CEO Profit</span>
              </div>
              <div
                className={`text-sm font-black tabular-nums ${
                  budgetCalc.ceoProfit < 0 ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                ₦{budgetCalc.ceoProfit.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-bold text-slate-800 pt-1">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={proofRequired}
              onChange={(e) => setProofRequired(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Proof Required (YES)</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={sponsorPaid}
              onChange={(e) => setSponsorPaid(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span className={sponsorPaid ? 'text-emerald-700' : 'text-amber-700'}>
              Sponsor Paid (YES — allow live)
            </span>
          </label>
        </div>

        {!sponsorPaid && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] font-semibold text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Hard lock active: task will be saved as Draft (Unpaid) and hidden from Nexus Feed until Sponsor Paid is checked.</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition disabled:opacity-60"
        >
          {submitting ? 'Saving...' : sponsorPaid ? 'Publish Live Sponsored Task' : 'Save as Draft (Unpaid)'}
        </button>
      </form>

      {/* Anti-fraud / Earn Ban Tool */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
        <div className="text-sm font-black text-slate-900 flex items-center gap-2">
          <ShieldBan className="w-4 h-4 text-rose-600" />
          <span>Anti-Fraud: Pause Earn / Cancel Coins (Never bans Chat)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input
            type="text"
            value={banUserId}
            onChange={(e) => setBanUserId(e.target.value)}
            placeholder="User UID"
            className="rounded-xl border border-slate-300 px-3 py-2"
          />
          <input
            type="text"
            value={banReason}
            onChange={(e) => setBanReason(e.target.value)}
            placeholder="Reason (e.g. spam farming)"
            className="rounded-xl border border-slate-300 px-3 py-2"
          />
          <input
            type="number"
            min={0}
            value={cancelCoinsAmount}
            onChange={(e) => setCancelCoinsAmount(e.target.value)}
            placeholder="Coins to cancel (optional)"
            className="rounded-xl border border-slate-300 px-3 py-2"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={banBusy}
            onClick={() => handleEarnBan(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
          >
            <ShieldBan className="w-3.5 h-3.5" />
            <span>Pause Earn &amp; Cancel Coins</span>
          </button>
          <button
            type="button"
            disabled={banBusy}
            onClick={() => handleEarnBan(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Restore Earn Access</span>
          </button>
        </div>
      </div>

      {/* Active & Draft Sponsored Tasks */}
      <div className="space-y-4">
        <h3 className="text-sm font-black text-slate-900">
          Sponsored Tasks ({tasks.length})
        </h3>
        {loading ? (
          <div className="bg-white rounded-3xl p-8 text-center text-xs text-slate-500 border border-slate-200">
            Loading sponsored tasks...
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center text-xs text-slate-500 border border-dashed border-slate-300">
            No sponsored tasks yet. Create one above after receiving sponsor payment.
          </div>
        ) : (
          tasks.map((task) => {
            const pendingSubs = (task.submissions || []).filter((s) => s.status === 'pending');
            return (
              <div
                key={task.id}
                className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base font-black text-slate-900">{task.sponsorName}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          task.status === 'live'
                            ? 'bg-emerald-100 text-emerald-800'
                            : task.status === 'full'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {task.status === 'draft_unpaid' ? 'Draft (Unpaid)' : task.status}
                      </span>
                      <span className="text-[11px] font-bold text-slate-600">
                        Paid: {task.sponsorPaid ? 'YES' : 'NO'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{task.instruction}</p>
                    {task.taskLink && (
                      <a
                        href={task.taskLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:underline"
                      >
                        <span>Open task link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                      <div className="text-[10px] text-slate-500 font-bold">Budget</div>
                      <div className="font-black tabular-nums">₦{Number(task.totalBudgetPaid).toLocaleString()}</div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                      <div className="text-[10px] text-slate-500 font-bold">Pool</div>
                      <div className="font-black tabular-nums">₦{Number(task.userPool).toLocaleString()}</div>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
                      <div className="text-[10px] text-emerald-700 font-bold">CEO Profit</div>
                      <div className="font-black text-emerald-900 tabular-nums">
                        ₦{Number(task.ceoProfit).toLocaleString()}
                      </div>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-1.5">
                      <div className="text-[10px] text-blue-700 font-bold flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>Spots</span>
                      </div>
                      <div className="font-black text-blue-900 tabular-nums">
                        {task.spotsLeft}/{task.maxUsers}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  {!task.sponsorPaid && (
                    <button
                      type="button"
                      onClick={() => handleTogglePaidAndLive(task, true, 'live')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition"
                    >
                      Confirm Sponsor Paid &amp; Go Live
                    </button>
                  )}
                  {task.status === 'live' && (
                    <button
                      type="button"
                      onClick={() => handleTogglePaidAndLive(task, true, 'paused')}
                      className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold transition"
                    >
                      Pause Task
                    </button>
                  )}
                  {task.status === 'paused' && task.sponsorPaid && (
                    <button
                      type="button"
                      onClick={() => handleTogglePaidAndLive(task, true, 'live')}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                    >
                      Resume Live
                    </button>
                  )}
                  <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 font-bold">
                    <Coins className="w-3.5 h-3.5" />
                    <span>₦{Number(task.rewardPerUser).toLocaleString()} / user</span>
                  </span>
                </div>

                {/* Submissions */}
                {task.submissions && task.submissions.length > 0 && (
                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <div className="text-xs font-black text-slate-800">
                      Submissions ({pendingSubs.length} pending / {task.submissions.length} total)
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {task.submissions.map((sub) => (
                        <div
                          key={sub.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 rounded-xl p-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900">
                              {sub.userName}{' '}
                              <span className="text-[10px] font-mono text-slate-500">({sub.userId})</span>
                            </div>
                            <div className="text-slate-600 break-words">
                              Proof: {sub.proof || 'No proof text'}
                            </div>
                          </div>
                          {sub.status === 'pending' ? (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleReviewSubmission(task.id, sub.userId, 'approved')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReviewSubmission(task.id, sub.userId, 'rejected')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </div>
                          ) : (
                            <span
                              className={`uppercase font-extrabold text-[10px] px-2 py-1 rounded-lg ${
                                sub.status === 'approved'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {sub.status}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
