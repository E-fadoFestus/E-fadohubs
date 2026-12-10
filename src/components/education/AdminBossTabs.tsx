import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Building2,
  Users,
  Store,
  Search,
  Ban,
  CheckCircle2,
  Plus,
  CalendarPlus,
  KeyRound,
  Copy,
  Check,
  Eye,
  TrendingUp,
} from 'lucide-react';
import type {
  JambPinRecord,
  JambPinStudentRecord,
  PaystackPinOrderRecord,
  JambVendorRecord,
  JambBlockedDeviceRecord,
  JambPinStatus,
} from '../../constants/jambPinConfig';

function computePinEffectiveStatus(rec: JambPinRecord): JambPinStatus {
  if (rec.status === 'BLOCKED') return 'BLOCKED';
  if (rec.status === 'EXPIRED') return 'EXPIRED';
  if (rec.expiresAt && Date.now() >= new Date(rec.expiresAt).getTime()) return 'EXPIRED';
  return rec.status || 'UNUSED';
}

/* ============================================================================
 * 1. /admin/dashboard — 6 KPI Cards + 30-Day Green Bar Chart + Last 20 Sales
 * ==========================================================================*/
interface AdminDashboardViewProps {
  pins: JambPinRecord[];
  students: JambPinStudentRecord[];
  orders: PaystackPinOrderRecord[];
  blockedDevices: JambBlockedDeviceRecord[];
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  pins,
  students,
  orders,
  blockedDevices,
}) => {
  const blockedDeviceSet = useMemo(
    () => new Set(blockedDevices.map((d) => d.deviceId)),
    [blockedDevices]
  );

  const metrics = useMemo(() => {
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const monthKey = now.toISOString().slice(0, 7);
    const weekAgoMs = now.getTime() - 7 * 86_400_000;

    let salesTodayNgn = 0;
    let salesWeekNgn = 0;
    let salesMonthNgn = 0;
    let salesAllTimeNgn = 0;
    let paystackPinsSold = 0;

    // Also include Admin batch PINs already activated by students when they weren't paid via Paystack order
    const paystackOrderPinSet = new Set<string>();

    for (const ord of orders) {
      if (ord.status !== 'SUCCESS') continue;
      const amt = Number(ord.amountNgn || 0);
      if (ord.pin) paystackOrderPinSet.add(ord.pin);
      paystackPinsSold += 1;
      salesAllTimeNgn += amt;

      const dtStr = String(ord.paidAt || ord.createdAt || '');
      const dtMs = dtStr ? new Date(dtStr).getTime() : 0;
      if (dtStr.startsWith(todayKey)) salesTodayNgn += amt;
      if (dtMs >= weekAgoMs) salesWeekNgn += amt;
      if (dtStr.startsWith(monthKey)) salesMonthNgn += amt;
    }

    // Admin/Vendor sold PINs (activated offline/cash, not double-counted against Paystack orders)
    let adminPinsSold = 0;
    for (const p of pins) {
      if (p.source === 'PAYSTACK' || paystackOrderPinSet.has(p.pin)) continue;
      const isSold = Boolean(p.isSold) || Number(p.usedCount || 0) > 0 || p.status === 'SOLD' || p.status === 'ACTIVE' || p.status === 'EXPIRED';
      if (!isSold) continue;
      adminPinsSold += 1;
      const amt = Number(p.priceNgn || 0);
      salesAllTimeNgn += amt;
      const dtStr = String(p.activatedAt || p.createdAt || '');
      const dtMs = dtStr ? new Date(dtStr).getTime() : 0;
      if (dtStr.startsWith(todayKey)) salesTodayNgn += amt;
      if (dtMs >= weekAgoMs) salesWeekNgn += amt;
      if (dtStr.startsWith(monthKey)) salesMonthNgn += amt;
    }

    // Active students count from real jamb_cbt_pin_students + any ACTIVE SINGLE PIN without student doc
    const nowMs = now.getTime();
    const seenStudentPins = new Set<string>();
    let activeStudentsCount = 0;
    for (const s of students) {
      if (s.blocked || blockedDeviceSet.has(s.deviceId)) continue;
      if (s.expiresAt && new Date(s.expiresAt).getTime() <= nowMs) continue;
      seenStudentPins.add(`${s.pinCode}::${s.deviceId}`);
      activeStudentsCount += 1;
    }
    for (const p of pins) {
      if (p.type === 'SINGLE' && computePinEffectiveStatus(p) === 'ACTIVE' && p.deviceId) {
        if (blockedDeviceSet.has(p.deviceId)) continue;
        if (!seenStudentPins.has(`${p.pin}::${p.deviceId}`)) {
          activeStudentsCount += 1;
        }
      }
    }

    return {
      salesTodayNgn,
      salesWeekNgn,
      salesMonthNgn,
      salesAllTimeNgn,
      totalPinsSold: paystackPinsSold + adminPinsSold,
      activeStudentsCount,
    };
  }, [orders, pins, students, blockedDeviceSet]);

  // 30-Day Sales Per Day Chart (Green bars) using real sales timestamps
  const dailySalesChartData = useMemo(() => {
    const map = new Map<string, number>();
    const days: { key: string; label: string }[] = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86_400_000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
      map.set(key, 0);
      days.push({ key, label });
    }

    const paystackPins = new Set<string>();
    for (const ord of orders) {
      if (ord.status !== 'SUCCESS') continue;
      if (ord.pin) paystackPins.add(ord.pin);
      const dayKey = String(ord.paidAt || ord.createdAt || '').slice(0, 10);
      if (map.has(dayKey)) {
        map.set(dayKey, (map.get(dayKey) || 0) + Number(ord.amountNgn || 0));
      }
    }
    for (const p of pins) {
      if (p.source === 'PAYSTACK' || paystackPins.has(p.pin)) continue;
      const isSold = Boolean(p.isSold) || Number(p.usedCount || 0) > 0 || p.status === 'SOLD' || p.status === 'ACTIVE' || p.status === 'EXPIRED';
      if (!isSold) continue;
      const dayKey = String(p.activatedAt || p.createdAt || '').slice(0, 10);
      if (map.has(dayKey)) {
        map.set(dayKey, (map.get(dayKey) || 0) + Number(p.priceNgn || 0));
      }
    }

    return days.map((d) => ({
      date: d.label,
      salesNgn: map.get(d.key) || 0,
    }));
  }, [orders, pins]);

  const recent20Sales = useMemo(() => orders.slice(0, 20), [orders]);

  return (
    <div className="space-y-6">
      {/* 6 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider">Total Sales Today</p>
          <p className="text-3xl font-black text-emerald-700 mt-1.5 tabular-nums">
            ₦{metrics.salesTodayNgn.toLocaleString()}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Total Sales This Week</p>
          <p className="text-3xl font-black text-[#0A4D2E] mt-1.5 tabular-nums">
            ₦{metrics.salesWeekNgn.toLocaleString()}
          </p>
        </div>

        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-extrabold text-sky-800 uppercase tracking-wider">Total Sales This Month</p>
          <p className="text-3xl font-black text-sky-700 mt-1.5 tabular-nums">
            ₦{metrics.salesMonthNgn.toLocaleString()}
          </p>
        </div>

        <div className="bg-[#0A1D4E] text-white rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-extrabold text-emerald-300 uppercase tracking-wider">Total Sales All Time</p>
          <p className="text-3xl font-black text-[#FDE047] mt-1.5 tabular-nums">
            ₦{metrics.salesAllTimeNgn.toLocaleString()}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Total PINs Sold</p>
          <p className="text-3xl font-black text-[#0A1D4E] mt-1.5 tabular-nums">
            {metrics.totalPinsSold.toLocaleString()}
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-extrabold text-amber-800 uppercase tracking-wider">Total Active Students</p>
          <p className="text-3xl font-black text-amber-700 mt-1.5 tabular-nums">
            {metrics.activeStudentsCount.toLocaleString()}
          </p>
        </div>
      </section>

      {/* 30-Day Sales Bar Chart (Green bars) */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-[#0A1D4E] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <span>Sales Per Day (Last 30 Days)</span>
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Live verified Paystack & activated PIN revenue in Nigerian Naira (₦).
            </p>
          </div>
        </div>

        <div className="w-full h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailySalesChartData} margin={{ top: 8, right: 12, left: 4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#475569' }} interval={4} />
              <YAxis
                tick={{ fontSize: 10, fill: '#475569' }}
                tickFormatter={(v) => `₦${Number(v).toLocaleString()}`}
              />
              <Tooltip
                formatter={(val: unknown) => [`₦${Number(val || 0).toLocaleString()}`, 'Sales']}
                contentStyle={{ borderRadius: '12px', borderColor: '#CBD5E1', fontSize: '12px' }}
              />
              <Bar dataKey="salesNgn" fill="#16A34A" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Last 20 Recent Sales Table */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-black text-[#0A1D4E]">Last 20 Recent Sales</h2>
          <p className="text-xs font-medium text-slate-500">
            Real-time Paystack PIN checkout log from database.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                <th className="py-3 px-3.5">Name</th>
                <th className="py-3 px-3.5">Phone</th>
                <th className="py-3 px-3.5">PIN Type</th>
                <th className="py-3 px-3.5">Amount</th>
                <th className="py-3 px-3.5">PIN</th>
                <th className="py-3 px-3.5">Reference</th>
                <th className="py-3 px-3.5">Date</th>
                <th className="py-3 px-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recent20Sales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 font-bold">
                    No PIN sales recorded yet.
                  </td>
                </tr>
              ) : (
                recent20Sales.map((ord) => (
                  <tr key={ord.reference} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3.5 font-bold text-[#0A1D4E]">{ord.buyerName}</td>
                    <td className="py-2.5 px-3.5 font-mono text-xs text-slate-700">{ord.buyerPhoneMasked}</td>
                    <td className="py-2.5 px-3.5 text-xs font-bold text-slate-700">
                      {ord.type} ({ord.durationLabel})
                    </td>
                    <td className="py-2.5 px-3.5 font-black text-[#0A4D2E] whitespace-nowrap">
                      ₦{Number(ord.amountNgn).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3.5 font-mono font-black text-[#0A1D4E] whitespace-nowrap">
                      {ord.pin || '—'}
                    </td>
                    <td className="py-2.5 px-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {ord.reference}
                    </td>
                    <td className="py-2.5 px-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {new Date(ord.paidAt || ord.createdAt).toLocaleString('en-NG')}
                    </td>
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                          ord.status === 'SUCCESS'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ord.status === 'FAILED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {ord.status === 'SUCCESS' ? 'Success' : ord.status === 'FAILED' ? 'Failed' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * 2. /admin/centres — Centre PINs + Enrolled Students + Slots/Expiry Update
 * ==========================================================================*/
interface AdminCentresViewProps {
  pins: JambPinRecord[];
  students: JambPinStudentRecord[];
  onUpdateCentre: (pinCode: string, addSlots: number, extendDays: number) => Promise<void>;
}

export const AdminCentresView: React.FC<AdminCentresViewProps> = ({
  pins,
  students,
  onUpdateCentre,
}) => {
  const [selectedPinCode, setSelectedPinCode] = useState<string | null>(null);
  const [addSlots, setAddSlots] = useState<number>(10);
  const [extendDays, setExtendDays] = useState<number>(30);
  const [saving, setSaving] = useState(false);

  const centrePins = useMemo(
    () => pins.filter((p) => p.type === 'CENTRE'),
    [pins]
  );

  const selectedCentre = useMemo(
    () => centrePins.find((p) => p.pin === selectedPinCode) || centrePins[0] || null,
    [centrePins, selectedPinCode]
  );

  const centreStudents = useMemo(() => {
    if (!selectedCentre) return [];
    return students.filter((s) => s.pinCode === selectedCentre.pin);
  }, [students, selectedCentre]);

  const handleApplyUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCentre) return;
    setSaving(true);
    try {
      await onUpdateCentre(selectedCentre.pin, addSlots, extendDays);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-black text-[#0A1D4E] flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-600" />
            <span>Centre PIN Management ({centrePins.length})</span>
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Click any Centre PIN to view enrolled students, add extra slots, or extend expiry date.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                <th className="py-3 px-3.5">Centre Name</th>
                <th className="py-3 px-3.5">Phone</th>
                <th className="py-3 px-3.5">PIN</th>
                <th className="py-3 px-3.5">Students Allowed</th>
                <th className="py-3 px-3.5">Used</th>
                <th className="py-3 px-3.5">Remaining Slots</th>
                <th className="py-3 px-3.5">Expiry Date</th>
                <th className="py-3 px-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {centrePins.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 font-bold">
                    No Centre PINs found in database yet.
                  </td>
                </tr>
              ) : (
                centrePins.map((rec) => {
                  const st = computePinEffectiveStatus(rec);
                  const remaining = Math.max(0, Number(rec.maxStudents || 0) - Number(rec.usedCount || 0));
                  const isSelected = selectedCentre?.pin === rec.pin;
                  return (
                    <tr
                      key={rec.pin}
                      onClick={() => setSelectedPinCode(rec.pin)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-amber-50' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-2.5 px-3.5 font-bold text-[#0A1D4E]">
                        {rec.activatedByName || rec.buyerName || 'Unclaimed Centre'}
                      </td>
                      <td className="py-2.5 px-3.5 font-mono text-xs text-slate-700">
                        {rec.activatedByPhoneMasked || rec.buyerPhoneMasked || '—'}
                      </td>
                      <td className="py-2.5 px-3.5 font-mono font-black text-[#0A1D4E] whitespace-nowrap">
                        {rec.pin}
                      </td>
                      <td className="py-2.5 px-3.5 font-extrabold text-slate-800">{rec.maxStudents}</td>
                      <td className="py-2.5 px-3.5 font-extrabold text-sky-700">{rec.usedCount}</td>
                      <td className="py-2.5 px-3.5 font-black text-emerald-700">{remaining}</td>
                      <td className="py-2.5 px-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {rec.expiresAt ? new Date(rec.expiresAt).toLocaleDateString('en-NG') : 'Not started'}
                      </td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                            st === 'UNUSED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : st === 'ACTIVE'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {st}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedCentre && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="text-base font-black text-[#0A1D4E]">
              Upgrade Centre: <span className="font-mono text-[#0A4D2E]">{selectedCentre.pin}</span>
            </h3>
            <p className="text-xs font-semibold text-slate-600">
              Current Limit: <strong>{selectedCentre.maxStudents}</strong> students ({selectedCentre.usedCount} used)
            </p>
            <form onSubmit={handleApplyUpdate} className="space-y-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Add Extra Student Slots
                </label>
                <input
                  type="number"
                  min={0}
                  max={2000}
                  value={addSlots}
                  onChange={(e) => setAddSlots(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Extend Expiry (Extra Days)
                </label>
                <input
                  type="number"
                  min={0}
                  max={730}
                  value={extendDays}
                  onChange={(e) => setExtendDays(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                />
              </div>
              <button
                type="submit"
                disabled={saving || (addSlots <= 0 && extendDays <= 0)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-50 text-white text-xs font-black cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 text-[#FDE047]" />
                <span>{saving ? 'Updating Centre...' : 'Apply Extra Slots / Extend Expiry'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3">
            <h3 className="text-base font-black text-[#0A1D4E]">
              Students Under {selectedCentre.pin} ({centreStudents.length})
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Date Joined</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {centreStudents.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500 font-bold">
                        No students have registered with this Centre PIN yet.
                      </td>
                    </tr>
                  ) : (
                    centreStudents.map((st) => {
                      const isExpired = st.expiresAt && Date.now() >= new Date(st.expiresAt).getTime();
                      const label = st.blocked ? 'Blocked' : isExpired ? 'Expired' : 'Active';
                      return (
                        <tr key={st.id}>
                          <td className="py-2 px-3 font-bold text-[#0A1D4E]">{st.studentName}</td>
                          <td className="py-2 px-3 font-mono text-slate-700">{st.studentPhoneMasked}</td>
                          <td className="py-2 px-3 text-slate-600">
                            {new Date(st.activatedAt).toLocaleDateString('en-NG')}
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                label === 'Active'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. /admin/students — Students List + Search + Block/Unblock Student & Device
 * ==========================================================================*/
interface AdminStudentsViewProps {
  pins: JambPinRecord[];
  students: JambPinStudentRecord[];
  blockedDevices: JambBlockedDeviceRecord[];
  onToggleStudentBlock: (payload: {
    studentId?: string;
    pinCode: string;
    deviceId: string;
    studentName: string;
    block: boolean;
  }) => Promise<void>;
}

interface UnifiedStudentRow {
  key: string;
  studentId?: string;
  studentName: string;
  phoneMasked: string;
  pinCode: string;
  deviceId: string;
  activatedAt: string;
  expiresAt: string | null;
  status: 'Active' | 'Expired' | 'Blocked';
}

export const AdminStudentsView: React.FC<AdminStudentsViewProps> = ({
  pins,
  students,
  blockedDevices,
  onToggleStudentBlock,
}) => {
  const [search, setSearch] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const blockedDeviceSet = useMemo(
    () => new Set(blockedDevices.map((d) => d.deviceId)),
    [blockedDevices]
  );

  const unifiedRows = useMemo(() => {
    const pinMap = new Map<string, JambPinRecord>();
    pins.forEach((p) => pinMap.set(p.pin, p));

    const seenPairs = new Set<string>();
    const rows: UnifiedStudentRow[] = [];

    for (const s of students) {
      const pairKey = `${s.pinCode}::${s.deviceId}`;
      seenPairs.add(pairKey);
      const pinRec = pinMap.get(s.pinCode);
      const isBlocked =
        Boolean(s.blocked) ||
        blockedDeviceSet.has(s.deviceId) ||
        (pinRec?.type === 'SINGLE' && pinRec?.status === 'BLOCKED');
      const isExpired = Boolean(s.expiresAt && Date.now() >= new Date(s.expiresAt).getTime());

      rows.push({
        key: s.id,
        studentId: s.id,
        studentName: s.studentName,
        phoneMasked: s.studentPhoneMasked || '—',
        pinCode: s.pinCode,
        deviceId: s.deviceId,
        activatedAt: s.activatedAt,
        expiresAt: s.expiresAt || null,
        status: isBlocked ? 'Blocked' : isExpired ? 'Expired' : 'Active',
      });
    }

    // Fallback for any activated Single PIN that might predate student record insertion
    for (const p of pins) {
      if (p.type !== 'SINGLE' || !p.deviceId || !p.activatedAt) continue;
      const pairKey = `${p.pin}::${p.deviceId}`;
      if (seenPairs.has(pairKey)) continue;
      const eff = computePinEffectiveStatus(p);
      const isBlocked = eff === 'BLOCKED' || blockedDeviceSet.has(p.deviceId);
      rows.push({
        key: pairKey,
        studentName: p.activatedByName || p.buyerName || 'Student',
        phoneMasked: p.activatedByPhoneMasked || p.buyerPhoneMasked || '—',
        pinCode: p.pin,
        deviceId: p.deviceId,
        activatedAt: p.activatedAt,
        expiresAt: p.expiresAt,
        status: isBlocked ? 'Blocked' : eff === 'EXPIRED' ? 'Expired' : 'Active',
      });
    }

    rows.sort((a, b) => new Date(b.activatedAt).getTime() - new Date(a.activatedAt).getTime());
    return rows;
  }, [pins, students, blockedDeviceSet]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return unifiedRows;
    return unifiedRows.filter(
      (r) =>
        r.studentName.toLowerCase().includes(q) ||
        r.phoneMasked.toLowerCase().includes(q) ||
        r.pinCode.toLowerCase().includes(q) ||
        r.deviceId.toLowerCase().includes(q)
    );
  }, [unifiedRows, search]);

  const handleToggle = async (row: UnifiedStudentRow) => {
    setBusyKey(row.key);
    try {
      await onToggleStudentBlock({
        studentId: row.studentId,
        pinCode: row.pinCode,
        deviceId: row.deviceId,
        studentName: row.studentName,
        block: row.status !== 'Blocked',
      });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-[#0A1D4E] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#0A4D2E]" />
            <span>Students Management ({filteredRows.length})</span>
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Block a student for cheating — blocks BOTH the PIN and his Device automatically.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student Name, Phone, or PIN..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E]"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
              <th className="py-3 px-3.5">Name</th>
              <th className="py-3 px-3.5">Phone</th>
              <th className="py-3 px-3.5">PIN Used</th>
              <th className="py-3 px-3.5">Device</th>
              <th className="py-3 px-3.5">Activation Date</th>
              <th className="py-3 px-3.5">Expiry Date</th>
              <th className="py-3 px-3.5">Status</th>
              <th className="py-3 px-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500 font-bold">
                  No matching students found.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.key} className="hover:bg-slate-50/80">
                  <td className="py-2.5 px-3.5 font-bold text-[#0A1D4E]">{row.studentName}</td>
                  <td className="py-2.5 px-3.5 font-mono text-xs text-slate-700">{row.phoneMasked}</td>
                  <td className="py-2.5 px-3.5 font-mono font-black text-[#0A1D4E] whitespace-nowrap">
                    {row.pinCode}
                  </td>
                  <td className="py-2.5 px-3.5 font-mono text-[11px] text-slate-600 max-w-[140px] truncate" title={row.deviceId}>
                    {row.deviceId}
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-slate-600 whitespace-nowrap">
                    {new Date(row.activatedAt).toLocaleDateString('en-NG')}
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-slate-600 whitespace-nowrap">
                    {row.expiresAt ? new Date(row.expiresAt).toLocaleDateString('en-NG') : '—'}
                  </td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                        row.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : row.status === 'Expired'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={busyKey === row.key}
                      onClick={() => void handleToggle(row)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer disabled:opacity-50 ${
                        row.status === 'Blocked'
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-rose-600 hover:bg-rose-700 text-white'
                      }`}
                    >
                      {row.status === 'Blocked' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>UNBLOCK</span>
                        </>
                      ) : (
                        <>
                          <Ban className="w-3.5 h-3.5" />
                          <span>BLOCK STUDENT</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

/* ============================================================================
 * 4. /admin/vendors — Create Vendor, Assign UNUSED PINs, Sales & Vendor View
 * ==========================================================================*/
interface AdminVendorsViewProps {
  vendors: JambVendorRecord[];
  pins: JambPinRecord[];
  onCreateVendor: (payload: { vendorName: string; phone: string; location: string }) => Promise<void>;
  onAssignPinsToVendor: (vendor: JambVendorRecord, pinCodes: string[]) => Promise<void>;
}

export const AdminVendorsView: React.FC<AdminVendorsViewProps> = ({
  vendors,
  pins,
  onCreateVendor,
  onAssignPinsToVendor,
}) => {
  const [vendorName, setVendorName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [creating, setCreating] = useState(false);

  const [assignVendorId, setAssignVendorId] = useState<string>('');
  const [assignCount, setAssignCount] = useState<number>(10);
  const [assignTypeFilter, setAssignTypeFilter] = useState<'ALL' | 'SINGLE' | 'CENTRE'>('ALL');
  const [assigning, setAssigning] = useState(false);

  const [inspectVendorId, setInspectVendorId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const unassignedUnusedPins = useMemo(
    () =>
      pins.filter(
        (p) =>
          computePinEffectiveStatus(p) === 'UNUSED' &&
          !p.isSold &&
          !p.vendorId &&
          (assignTypeFilter === 'ALL' || p.type === assignTypeFilter)
      ),
    [pins, assignTypeFilter]
  );

  const vendorStats = useMemo(() => {
    const map = new Map<
      string,
      { assigned: number; sold: number; revenueNgn: number; unused: number; pins: JambPinRecord[] }
    >();
    vendors.forEach((v) => map.set(v.id, { assigned: 0, sold: 0, revenueNgn: 0, unused: 0, pins: [] }));

    for (const p of pins) {
      if (!p.vendorId) continue;
      const bucket = map.get(p.vendorId) || {
        assigned: 0,
        sold: 0,
        revenueNgn: 0,
        unused: 0,
        pins: [],
      };
      bucket.assigned += 1;
      bucket.pins.push(p);
      const st = computePinEffectiveStatus(p);
      if (st === 'UNUSED' && !p.isSold) {
        bucket.unused += 1;
      } else if (st === 'SOLD' || p.isSold || st === 'ACTIVE' || st === 'EXPIRED') {
        bucket.sold += 1;
        bucket.revenueNgn += Number(p.priceNgn || 0);
      }
      map.set(p.vendorId, bucket);
    }
    return map;
  }, [vendors, pins]);

  const inspectedVendor = useMemo(
    () => vendors.find((v) => v.id === inspectVendorId) || null,
    [vendors, inspectVendorId]
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName.trim() || !phone.trim() || !location.trim()) return;
    setCreating(true);
    try {
      await onCreateVendor({
        vendorName: vendorName.trim(),
        phone: phone.trim(),
        location: location.trim(),
      });
      setVendorName('');
      setPhone('');
      setLocation('');
    } finally {
      setCreating(false);
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetVendor = vendors.find((v) => v.id === (assignVendorId || vendors[0]?.id));
    if (!targetVendor) return;
    const count = Math.max(1, Math.min(200, Math.floor(Number(assignCount) || 1)));
    const batchPins = unassignedUnusedPins.slice(0, count).map((p) => p.pin);
    if (batchPins.length === 0) return;

    setAssigning(true);
    try {
      await onAssignPinsToVendor(targetVendor, batchPins);
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Create Vendor */}
        <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-black text-[#0A1D4E] flex items-center gap-2">
            <Store className="w-5 h-5 text-[#0A4D2E]" />
            <span>Create Vendor</span>
          </h2>
          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">Vendor Name</label>
              <input
                type="text"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                placeholder="e.g. Lagos Cyber Hub"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="080..."
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ikeja, Lagos"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-50 text-white text-xs font-black cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#FDE047]" />
              <span>{creating ? 'Creating Vendor...' : 'Create Vendor'}</span>
            </button>
          </form>
        </section>

        {/* Assign UNUSED PINs to Vendor */}
        <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-black text-[#0A1D4E] flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-amber-600" />
              <span>Assign UNUSED PINs to Vendor</span>
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Available unassigned UNUSED PINs: <strong>{unassignedUnusedPins.length}</strong>
            </p>
          </div>
          <form onSubmit={handleAssign} className="space-y-3">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">Select Vendor</label>
              <select
                value={assignVendorId || vendors[0]?.id || ''}
                onChange={(e) => setAssignVendorId(e.target.value)}
                disabled={vendors.length === 0}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] bg-white"
              >
                {vendors.length === 0 ? (
                  <option value="">Create a vendor first</option>
                ) : (
                  vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vendorName} ({v.location})
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">PIN Type</label>
                <select
                  value={assignTypeFilter}
                  onChange={(e) => setAssignTypeFilter(e.target.value as 'ALL' | 'SINGLE' | 'CENTRE')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E] bg-white"
                >
                  <option value="ALL">Any UNUSED PIN</option>
                  <option value="SINGLE">SINGLE PINs Only</option>
                  <option value="CENTRE">CENTRE PINs Only</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Quantity to Assign</label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={assignCount}
                  onChange={(e) => setAssignCount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#0A1D4E]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={assigning || vendors.length === 0 || unassignedUnusedPins.length === 0}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-black cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{assigning ? 'Assigning PINs...' : 'Assign UNUSED PINs'}</span>
            </button>
          </form>
        </section>
      </div>

      {/* Vendors Directory + Sales Summary */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-black text-[#0A1D4E]">Vendors & Sales ({vendors.length})</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                <th className="py-3 px-3.5">Vendor Name</th>
                <th className="py-3 px-3.5">Phone</th>
                <th className="py-3 px-3.5">Location</th>
                <th className="py-3 px-3.5">Access Code</th>
                <th className="py-3 px-3.5">Assigned PINs</th>
                <th className="py-3 px-3.5">PINs Sold</th>
                <th className="py-3 px-3.5">Naira Made</th>
                <th className="py-3 px-3.5">Vendor View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendors.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 font-bold">
                    No vendors created yet.
                  </td>
                </tr>
              ) : (
                vendors.map((v) => {
                  const st = vendorStats.get(v.id) || {
                    assigned: 0,
                    sold: 0,
                    revenueNgn: 0,
                    unused: 0,
                    pins: [],
                  };
                  return (
                    <tr key={v.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3.5 font-bold text-[#0A1D4E]">{v.vendorName}</td>
                      <td className="py-2.5 px-3.5 font-mono text-xs text-slate-700">{v.phone}</td>
                      <td className="py-2.5 px-3.5 text-slate-700">{v.location}</td>
                      <td className="py-2.5 px-3.5 font-mono font-bold text-slate-800 whitespace-nowrap">
                        <span className="mr-1.5">{v.accessCode}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(`${v.id} | ${v.accessCode}`).catch(() => {});
                            setCopiedCode(v.id);
                            setTimeout(() => setCopiedCode(null), 1500);
                          }}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 inline-flex items-center cursor-pointer"
                          title="Copy Vendor ID & Access Code"
                        >
                          {copiedCode === v.id ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-600" />
                          )}
                        </button>
                      </td>
                      <td className="py-2.5 px-3.5 font-extrabold">{st.assigned} ({st.unused} unused)</td>
                      <td className="py-2.5 px-3.5 font-black text-sky-700">{st.sold}</td>
                      <td className="py-2.5 px-3.5 font-black text-emerald-700 whitespace-nowrap">
                        ₦{st.revenueNgn.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setInspectVendorId(v.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0A1D4E] hover:bg-[#13295E] text-[#FDE047] text-[11px] font-black cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Vendor PINs</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Scoped Vendor-Only PINs View */}
      {inspectedVendor && (
        <section className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 sm:p-6 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-black text-[#0A1D4E]">
                Vendor-Only View: {inspectedVendor.vendorName} ({inspectedVendor.location})
              </h3>
              <p className="text-xs font-semibold text-emerald-900">
                Showing strictly PINs assigned to {inspectedVendor.vendorName} only.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInspectVendorId(null)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
            >
              Close Vendor View
            </button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-emerald-200 bg-white">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                  <th className="py-2.5 px-3">PIN</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Price</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Buyer / Student</th>
                  <th className="py-2.5 px-3">Assigned Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(vendorStats.get(inspectedVendor.id)?.pins || []).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-500 font-bold">
                      No PINs assigned to this vendor yet.
                    </td>
                  </tr>
                ) : (
                  (vendorStats.get(inspectedVendor.id)?.pins || []).map((p) => {
                    const eff = computePinEffectiveStatus(p);
                    return (
                      <tr key={p.pin}>
                        <td className="py-2 px-3 font-mono font-black text-[#0A1D4E]">{p.pin}</td>
                        <td className="py-2 px-3 font-bold">{p.type}</td>
                        <td className="py-2 px-3 font-black text-[#0A4D2E]">
                          ₦{Number(p.priceNgn).toLocaleString()}
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              eff === 'UNUSED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : eff === 'SOLD'
                                ? 'bg-indigo-100 text-indigo-800'
                                : eff === 'ACTIVE'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {eff}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-slate-700">
                          {p.activatedByName || p.buyerName || '—'}
                        </td>
                        <td className="py-2 px-3 text-slate-600">
                          {p.assignedAt ? new Date(p.assignedAt).toLocaleDateString('en-NG') : '—'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
