import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import {
  Ticket,
  Landmark,
  Download,
  Printer,
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Ban,
  ShieldCheck,
  Search,
  Store,
  Loader2,
  Mail,
  MessageSquare,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  db,
  auth,
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
  addDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from '../../../firebase';
import { adminApiFetch } from '../adminApi';
import { isJambPinAdmin } from '../../../constants/jambPinConfig';
import {
  BANK_TRANSFER_DETAILS,
  EXAM_PAYMENT_LABELS,
  buildVoucherAnalytics,
  type ExamPaymentType,
  type PendingPaymentRecord,
  type VoucherRecord,
  type PinGenerationBatchRecord,
} from '../../../constants/paymentVoucherConfig';

interface AdminVoucherAndTransferModuleProps {
  mode: 'pending-payments' | 'voucher-generator';
  adminToken?: string | null;
  adminEmail?: string | null;
  defaultExam?: ExamPaymentType;
  accentTheme?: 'emerald' | 'violet';
  onRequireGoogleSync?: () => void;
  onToast?: (msg: string) => void;
  onError?: (msg: string) => void;
}

const EXAM_COLLECTION_MAP: Record<
  ExamPaymentType,
  { pinsCollection: string }
> = {
  WAEC: { pinsCollection: 'waec_cbt_pins' },
  NECO: { pinsCollection: 'neco_cbt_pins' },
  JAMB: { pinsCollection: 'jamb_cbt_pins' },
  POST_UTME: { pinsCollection: 'post_utme_cbt_pins' },
  JOB: { pinsCollection: 'job_cbt_pins' },
};

async function loadLogoDataUrl(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 192;
        canvas.height = img.naturalHeight || 192;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = '/efado_logo_192.jpg';
  });
}

async function generateScratchCardPdf(
  voucherList: VoucherRecord[],
  filenameSlug: string
): Promise<void> {
  if (voucherList.length === 0) return;

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const logoDataUrl = await loadLogoDataUrl();

  const cardsPerRow = 2;
  const rowsPerPage = 4;
  const cardsPerPage = cardsPerRow * rowsPerPage;

  const marginX = 10;
  const topOffset = 18;
  const gapX = 6;
  const gapY = 6;
  const cardW = (pageWidth - marginX * 2 - gapX) / cardsPerRow; // ~92mm
  const cardH = 62;

  const drawPageBanner = (pageNum: number, totalPages: number) => {
    pdf.setFillColor(10, 77, 46);
    pdf.rect(0, 0, pageWidth, 13, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.text(
      `E-FADO OFFICIAL SCRATCH CARD SHEET • BATCH: ${voucherList[0]?.batchName || 'PRINT'} • PAGE ${pageNum}/${totalPages}`,
      marginX,
      8.5
    );
  };

  const totalPages = Math.ceil(voucherList.length / cardsPerPage);
  drawPageBanner(1, totalPages);

  voucherList.forEach((voucher, index) => {
    const pageIndex = Math.floor(index / cardsPerPage);
    const indexOnPage = index % cardsPerPage;
    if (index > 0 && indexOnPage === 0) {
      pdf.addPage();
      drawPageBanner(pageIndex + 1, totalPages);
    }

    const col = indexOnPage % cardsPerRow;
    const row = Math.floor(indexOnPage / cardsPerRow);
    const x = marginX + col * (cardW + gapX);
    const y = topOffset + row * (cardH + gapY);

    // Card outer border & dashed cut guide
    pdf.setDrawColor(10, 77, 46);
    pdf.setLineWidth(0.6);
    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(x, y, cardW, cardH, 3, 3, 'FD');

    // Header band inside card
    const isNeco = voucher.exam === 'NECO';
    if (isNeco) {
      pdf.setFillColor(76, 29, 149);
    } else {
      pdf.setFillColor(10, 77, 46);
    }
    pdf.roundedRect(x, y, cardW, 14, 3, 3, 'F');
    pdf.rect(x, y + 8, cardW, 6, 'F');

    // e-fado logo
    if (logoDataUrl) {
      try {
        pdf.addImage(logoDataUrl, 'JPEG', x + 2.5, y + 2, 10, 10);
      } catch {
        // Fallback badge text rendered below
      }
    } else {
      pdf.setFillColor(253, 224, 71);
      pdf.circle(x + 7.5, y + 7, 4.5, 'F');
      pdf.setTextColor(10, 77, 46);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7);
      pdf.text('EF', x + 5.8, y + 8.5);
    }

    // e-fado title & Exam Name
    pdf.setTextColor(253, 224, 71);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text('e-fado.com VOUCHER CARD', x + 14.5, y + 6);

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(9.5);
    pdf.text(EXAM_PAYMENT_LABELS[voucher.exam].toUpperCase(), x + 14.5, y + 11.5);

    // Price pill top-right inside header
    pdf.setFillColor(253, 224, 71);
    pdf.roundedRect(x + cardW - 23, y + 3, 20.5, 8, 1.5, 1.5, 'F');
    pdf.setTextColor(10, 29, 78);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text(`N${Number(voucher.priceNgn).toLocaleString()}`, x + cardW - 12.75, y + 8.2, {
      align: 'center',
    });

    // Batch / Agent info
    pdf.setTextColor(71, 85, 105);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7);
    pdf.text(`BATCH: ${voucher.batchName}`, x + 3, y + 19);
    pdf.text(`STORE: ${(voucher.agentName || 'Direct Store').slice(0, 24)}`, x + cardW - 3, y + 19, {
      align: 'right',
    });

    // PIN Covered Scratch Panel
    pdf.setFillColor(226, 232, 240);
    pdf.setDrawColor(100, 116, 139);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(x + 4, y + 22.5, cardW - 8, 17, 2, 2, 'FD');

    pdf.setTextColor(100, 116, 139);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.5);
    pdf.text('PIN COVERED AREA (SCRATCH OFF FOIL)', x + cardW / 2, y + 26.8, { align: 'center' });

    pdf.setTextColor(10, 29, 78);
    pdf.setFont('courier', 'bold');
    pdf.setFontSize(10.5);
    pdf.text(voucher.code, x + cardW / 2, y + 34.8, { align: 'center' });

    // Instructions
    pdf.setTextColor(15, 23, 42);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('Instructions: Scratch, open app, enter PIN', x + cardW / 2, y + 46.5, {
      align: 'center',
    });

    pdf.setTextColor(100, 116, 139);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.8);
    pdf.text(
      `Single-Use • ${voucher.durationLabel || `${voucher.durationDays} Days`} • www.e-fado.com`,
      x + cardW / 2,
      y + 52.5,
      { align: 'center' }
    );

    pdf.setFontSize(6.2);
    pdf.text(`Status: ${voucher.status} • Valid for ${EXAM_PAYMENT_LABELS[voucher.exam]} only`, x + cardW / 2, y + 57.5, {
      align: 'center',
    });
  });

  pdf.save(`efado-scratch-cards-${filenameSlug}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

function downloadVouchersCsv(voucherList: VoucherRecord[], filenameSlug: string) {
  if (voucherList.length === 0) return;
  const headers = [
    'Voucher PIN',
    'Exam',
    'Price (NGN)',
    'Duration',
    'Batch Name',
    'Agent / Store',
    'Commission Per PIN (NGN)',
    'Status',
    'Created At',
    'Used At',
    'Used By',
    'Issued Exam PIN',
    'Blocked Reason',
  ];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = voucherList.map((v) => [
    v.code,
    EXAM_PAYMENT_LABELS[v.exam],
    v.priceNgn,
    v.durationLabel,
    v.batchName,
    v.agentName,
    v.commissionPerPinNgn,
    v.status,
    v.createdAt,
    v.usedAt || '',
    v.usedByName || '',
    v.issuedPin || '',
    v.blockedReason || '',
  ]);
  const csv =
    '\uFEFF' +
    [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `efado-vouchers-${filenameSlug}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const AdminVoucherAndTransferModule: React.FC<AdminVoucherAndTransferModuleProps> = ({
  mode,
  adminToken,
  adminEmail,
  defaultExam = 'JAMB',
  accentTheme = 'emerald',
  onRequireGoogleSync,
  onToast,
  onError,
}) => {
  const isViolet = accentTheme === 'violet';
  const primaryBg = isViolet ? 'bg-[#4C1D95]' : 'bg-[#0A4D2E]';
  const primaryHover = isViolet ? 'hover:bg-[#3B0764]' : 'hover:bg-[#083D24]';

  // Pending Payments State
  const [pendingPayments, setPendingPayments] = useState<PendingPaymentRecord[]>([]);
  const [loadingPending, setLoadingPending] = useState(false);
  const [examFilterPending, setExamFilterPending] = useState<'ALL' | ExamPaymentType>('ALL');
  const [statusFilterPending, setStatusFilterPending] = useState<'PENDING' | 'ALL' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [processingPaymentId, setProcessingPaymentId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [copiedIssuedPin, setCopiedIssuedPin] = useState<string | null>(null);

  // Voucher Generator State
  const [vExam, setVExam] = useState<ExamPaymentType>(defaultExam);
  const [vQuantity, setVQuantity] = useState<number>(100);
  const [vPriceNgn, setVPriceNgn] = useState<number>(1000);
  const [vDurationDays, setVDurationDays] = useState<number>(30);
  const [vBatchName, setVBatchName] = useState<string>('LAGOS-BATCH-1');
  const [vAgentName, setVAgentName] = useState<string>('');
  const [vCommissionNgn, setVCommissionNgn] = useState<number>(100);

  const [generatingVouchers, setGeneratingVouchers] = useState(false);
  const [lastBatchVouchers, setLastBatchVouchers] = useState<VoucherRecord[]>([]);
  const [vouchers, setVouchers] = useState<VoucherRecord[]>([]);
  const [loadingVouchers, setLoadingVouchers] = useState(false);
  const [vSearch, setVSearch] = useState('');
  const [vFilterExam, setVFilterExam] = useState<'ALL' | ExamPaymentType>('ALL');
  const [vFilterStatus, setVFilterStatus] = useState<'ALL' | 'UNUSED' | 'USED' | 'BLOCKED'>('ALL');
  const [vFilterBatch, setVFilterBatch] = useState<string>('ALL');
  const [blockingCode, setBlockingCode] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  const hasVerifiedGoogleAdmin = Boolean(
    auth.currentUser && isJambPinAdmin({ email: auth.currentUser.email })
  );

  // Load Pending Payments
  const loadPendingPayments = useCallback(async () => {
    setLoadingPending(true);
    try {
      const res = await adminApiFetch<{
        ok?: boolean;
        needsClientFirestoreSync?: boolean;
        payments?: PendingPaymentRecord[];
      }>('/api/exam-payments/admin/pending-payments', {}, adminToken);

      if (res.ok && res.data?.ok && !res.data.needsClientFirestoreSync) {
        setPendingPayments(res.data.payments || []);
        return;
      }

      if (auth.currentUser && isJambPinAdmin({ email: auth.currentUser.email })) {
        const snap = await getDocs(collection(db, 'pending_payments'));
        const list = snap.docs
          .map((d) => d.data() as PendingPaymentRecord)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setPendingPayments(list);
      } else if (res.data?.needsClientFirestoreSync && onRequireGoogleSync) {
        onRequireGoogleSync();
      }
    } catch (err: any) {
      onError?.(err?.message || 'Could not load pending bank transfers.');
    } finally {
      setLoadingPending(false);
    }
  }, [adminToken, onRequireGoogleSync, onError]);

  // Load Vouchers Inventory
  const loadVouchers = useCallback(async () => {
    setLoadingVouchers(true);
    try {
      const res = await adminApiFetch<{
        ok?: boolean;
        needsClientFirestoreSync?: boolean;
        vouchers?: VoucherRecord[];
        batches?: PinGenerationBatchRecord[];
      }>('/api/exam-payments/admin/vouchers', {}, adminToken);

      if (res.ok && res.data?.ok && !res.data.needsClientFirestoreSync) {
        setVouchers(res.data.vouchers || []);
        return;
      }

      if (auth.currentUser && isJambPinAdmin({ email: auth.currentUser.email })) {
        const vSnap = await getDocs(collection(db, 'vouchers'));
        const list = vSnap.docs
          .map((d) => d.data() as VoucherRecord)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setVouchers(list);
      } else if (res.data?.needsClientFirestoreSync && onRequireGoogleSync) {
        onRequireGoogleSync();
      }
    } catch (err: any) {
      onError?.(err?.message || 'Could not load voucher inventory.');
    } finally {
      setLoadingVouchers(false);
    }
  }, [adminToken, onRequireGoogleSync, onError]);

  useEffect(() => {
    if (mode === 'pending-payments') {
      void loadPendingPayments();
    } else {
      void loadVouchers();
    }
  }, [mode, loadPendingPayments, loadVouchers]);

  // Client-side Nexus & Email delivery helper when server needed Google Admin Sync
  const deliverClientApprovalMessages = async (
    payment: PendingPaymentRecord,
    pin: string
  ) => {
    const examLabel = EXAM_PAYMENT_LABELS[payment.exam];
    const nowIso = new Date().toISOString();
    const title = `${examLabel} Access PIN Approved`;
    const body = `Congratulations ${payment.studentName}! Your Bank Transfer of ₦${Number(payment.amountNgn).toLocaleString()} for ${examLabel} (${payment.packageLabel}) is approved. Your Official PIN is: ${pin}.`;

    try {
      await addDoc(collection(db, 'efado_notifications'), {
        userId: payment.studentUid || `phone_${payment.studentPhone.replace(/\D/g, '')}`,
        type: 'EXAM_PIN_APPROVED',
        title,
        message: body,
        pinCode: pin,
        exam: payment.exam,
        paymentId: payment.id,
        isRead: false,
        link: '/nexus',
        createdAt: nowIso,
      });
    } catch {
      // non-fatal
    }

    if (payment.studentUid) {
      try {
        await addDoc(collection(db, 'gist_chat_messages'), {
          senderId: 'efado_admin_ceo',
          senderName: 'EFADO Admissions & PIN Desk',
          receiverId: payment.studentUid,
          recipientId: payment.studentUid,
          groupId: 'post_utme_nexus_connect',
          content: `[PIN DELIVERY • ${examLabel}] ${payment.studentName}: Your PIN ${pin} is active and ready.`,
          type: 'text',
          createdAt: serverTimestamp(),
          createdAtIso: nowIso,
        });
      } catch {
        // non-fatal
      }
    }

    if (payment.studentUid || payment.studentEmail) {
      try {
        const q = payment.studentUid
          ? query(collection(db, 'email_accounts'), where('userId', '==', payment.studentUid), limit(2))
          : query(
              collection(db, 'email_accounts'),
              where('emailAddress', '==', payment.studentEmail.toLowerCase()),
              limit(2)
            );
        const accSnap = await getDocs(q);
        for (const acc of accSnap.docs) {
          await addDoc(collection(db, 'email_messages'), {
            accountId: acc.id,
            sender: BANK_TRANSFER_DETAILS.proofEmail,
            recipients: [acc.data()?.emailAddress || payment.studentEmail || 'student@e-fado.com'],
            subject: title,
            content: body,
            folder: 'inbox',
            isRead: false,
            hasAttachments: false,
            timestamp: serverTimestamp(),
          });
        }
      } catch {
        // non-fatal
      }
    }
  };

  // Approve Bank Transfer -> Generate PIN -> Send to Nexus Connect & Email
  const handleApproveTransfer = async (payment: PendingPaymentRecord) => {
    setProcessingPaymentId(payment.id);
    try {
      const res = await adminApiFetch<{
        ok?: boolean;
        code?: string;
        pin?: string;
        payment?: PendingPaymentRecord;
        preparedApproval?: {
          pinsCollection: string;
          pinDoc: any;
          batchLog: PinGenerationBatchRecord;
          updatedPayment: PendingPaymentRecord;
        };
        message?: string;
      }>(
        '/api/exam-payments/admin/pending-payments/approve',
        {
          method: 'POST',
          body: JSON.stringify({
            paymentId: payment.id,
            fallbackPayment: payment,
          }),
        },
        adminToken
      );

      if (res.ok && res.data?.ok && res.data?.pin) {
        const updated = res.data.payment || {
          ...payment,
          status: 'APPROVED' as const,
          issuedPin: res.data.pin,
        };
        setPendingPayments((prev) =>
          prev.map((p) => (p.id === payment.id ? updated : p))
        );
        onToast?.(
          `Approved ${payment.studentName}'s ${EXAM_PAYMENT_LABELS[payment.exam]} payment! PIN issued: ${res.data.pin}`
        );
        return;
      }

      if (
        res.status === 409 &&
        res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC' &&
        res.data?.preparedApproval
      ) {
        if (!auth.currentUser || !isJambPinAdmin({ email: auth.currentUser.email })) {
          onRequireGoogleSync?.();
          onError?.('Click "Sync Google Database" to approve transfers in live Firestore.');
          return;
        }
        const { pinsCollection, pinDoc, batchLog, updatedPayment } = res.data.preparedApproval;
        await setDoc(doc(db, pinsCollection, pinDoc.pin), pinDoc);
        await setDoc(doc(db, 'pin_generation', batchLog.id), batchLog);
        await updateDoc(doc(db, 'pending_payments', payment.id), {
          status: 'APPROVED',
          issuedPin: pinDoc.pin,
          reviewedByEmail: updatedPayment.reviewedByEmail,
          reviewedAt: updatedPayment.reviewedAt,
          nexusDelivered: true,
          emailDelivered: Boolean(payment.studentEmail),
          updatedAt: updatedPayment.updatedAt,
        });
        await deliverClientApprovalMessages(payment, pinDoc.pin);
        setPendingPayments((prev) =>
          prev.map((p) => (p.id === payment.id ? updatedPayment : p))
        );
        onToast?.(
          `Approved! Issued PIN ${pinDoc.pin} and delivered inside EFADO Nexus Connect & Email.`
        );
        return;
      }

      onError?.(res.data?.message || 'Could not approve pending payment.');
    } catch (err: any) {
      onError?.(err?.message || 'Failed to approve pending payment.');
    } finally {
      setProcessingPaymentId(null);
    }
  };

  // Reject Fake / Unverified Bank Transfer
  const handleRejectTransfer = async (payment: PendingPaymentRecord) => {
    setProcessingPaymentId(payment.id);
    const reason = rejectReason.trim() || 'Transfer proof could not be verified';
    try {
      const res = await adminApiFetch<{
        ok?: boolean;
        code?: string;
        preparedRejection?: {
          paymentId: string;
          status: 'REJECTED';
          rejectionReason: string;
          reviewedByEmail: string;
          reviewedAt: string;
          updatedAt: string;
        };
        message?: string;
      }>(
        '/api/exam-payments/admin/pending-payments/reject',
        {
          method: 'POST',
          body: JSON.stringify({ paymentId: payment.id, reason }),
        },
        adminToken
      );

      if (res.ok && res.data?.ok) {
        setPendingPayments((prev) =>
          prev.map((p) =>
            p.id === payment.id
              ? { ...p, status: 'REJECTED', rejectionReason: reason, reviewedAt: new Date().toISOString() }
              : p
          )
        );
        setRejectingId(null);
        setRejectReason('');
        onToast?.(`Rejected transfer ${payment.id}.`);
        return;
      }

      if (
        res.status === 409 &&
        res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC' &&
        res.data?.preparedRejection
      ) {
        if (!auth.currentUser || !isJambPinAdmin({ email: auth.currentUser.email })) {
          onRequireGoogleSync?.();
          onError?.('Click "Sync Google Database" to reject transfers.');
          return;
        }
        const pr = res.data.preparedRejection;
        await updateDoc(doc(db, 'pending_payments', payment.id), {
          status: 'REJECTED',
          rejectionReason: pr.rejectionReason,
          reviewedByEmail: pr.reviewedByEmail,
          reviewedAt: pr.reviewedAt,
          updatedAt: pr.updatedAt,
        });
        setPendingPayments((prev) =>
          prev.map((p) =>
            p.id === payment.id
              ? {
                  ...p,
                  status: 'REJECTED',
                  rejectionReason: pr.rejectionReason,
                  reviewedAt: pr.reviewedAt,
                }
              : p
          )
        );
        setRejectingId(null);
        setRejectReason('');
        onToast?.(`Rejected transfer ${payment.id}.`);
        return;
      }

      onError?.(res.data?.message || 'Could not reject payment.');
    } catch (err: any) {
      onError?.(err?.message || 'Failed to reject payment.');
    } finally {
      setProcessingPaymentId(null);
    }
  };

  // Generate Batch of Store Scratch Card Vouchers
  const handleGenerateVoucherBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingVouchers(true);
    try {
      const res = await adminApiFetch<{
        ok?: boolean;
        code?: string;
        batch?: PinGenerationBatchRecord;
        vouchers?: VoucherRecord[];
        preparedBatch?: PinGenerationBatchRecord;
        preparedVouchers?: VoucherRecord[];
        message?: string;
      }>(
        '/api/exam-payments/admin/vouchers/generate',
        {
          method: 'POST',
          body: JSON.stringify({
            exam: vExam,
            quantity: vQuantity,
            priceNgn: vPriceNgn,
            durationDays: vDurationDays,
            durationLabel: `${vDurationDays} Days Access`,
            batchName: vBatchName.trim() || 'LAGOS-BATCH-1',
            agentName: vAgentName.trim() || 'Direct Store / HQ',
            commissionPerPinNgn: vCommissionNgn,
          }),
        },
        adminToken
      );

      if (res.ok && res.data?.ok && res.data?.vouchers) {
        const created = res.data.vouchers;
        setLastBatchVouchers(created);
        setVouchers((prev) => [...created, ...prev]);
        onToast?.(
          `Generated ${created.length} ${EXAM_PAYMENT_LABELS[vExam]} Scratch Card Vouchers (${res.data.batch?.batchName}). Ready for PDF print!`
        );
        return;
      }

      if (
        res.status === 409 &&
        res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC' &&
        res.data?.preparedBatch &&
        res.data?.preparedVouchers
      ) {
        if (!auth.currentUser || !isJambPinAdmin({ email: auth.currentUser.email })) {
          onRequireGoogleSync?.();
          onError?.('Click "Sync Google Database" to save generated vouchers.');
          return;
        }
        const batchDoc = res.data.preparedBatch;
        const created = res.data.preparedVouchers;

        await setDoc(doc(db, 'pin_generation', batchDoc.id), batchDoc);
        // Commit vouchers in Firestore batch chunks of 400
        for (let i = 0; i < created.length; i += 400) {
          const chunk = created.slice(i, i + 400);
          const wb = writeBatch(db);
          for (const v of chunk) {
            wb.set(doc(db, 'vouchers', v.code), v);
          }
          await wb.commit();
        }
        setLastBatchVouchers(created);
        setVouchers((prev) => [...created, ...prev]);
        onToast?.(
          `Generated ${created.length} ${EXAM_PAYMENT_LABELS[vExam]} Scratch Card Vouchers (${batchDoc.batchName}). Ready for PDF print!`
        );
        return;
      }

      onError?.(res.data?.message || 'Could not generate voucher batch.');
    } catch (err: any) {
      onError?.(err?.message || 'Failed to generate voucher batch.');
    } finally {
      setGeneratingVouchers(false);
    }
  };

  // Block / Disable Stolen PIN (or Unblock)
  const handleToggleBlockVoucher = async (voucher: VoucherRecord) => {
    const action = voucher.status === 'BLOCKED' ? 'UNBLOCK' : 'BLOCK';
    setBlockingCode(voucher.code);
    try {
      const res = await adminApiFetch<{
        ok?: boolean;
        code?: string;
        status?: string;
        blockedAt?: string | null;
        preparedUpdate?: {
          code: string;
          status: 'BLOCKED' | 'UNUSED';
          blockedAt: string | null;
          blockedReason: string | null;
        };
        message?: string;
      }>(
        '/api/exam-payments/admin/vouchers/toggle-block',
        {
          method: 'POST',
          body: JSON.stringify({
            code: voucher.code,
            action,
            reason: action === 'BLOCK' ? 'Disabled / stolen scratch card' : '',
          }),
        },
        adminToken
      );

      if (res.ok && res.data?.ok) {
        setVouchers((prev) =>
          prev.map((v) =>
            v.code === voucher.code
              ? {
                  ...v,
                  status: action === 'BLOCK' ? 'BLOCKED' : 'UNUSED',
                  blockedAt: action === 'BLOCK' ? new Date().toISOString() : null,
                  blockedReason: action === 'BLOCK' ? 'Disabled / stolen scratch card' : null,
                }
              : v
          )
        );
        onToast?.(
          `Voucher ${voucher.code} ${action === 'BLOCK' ? 'DISABLED / BLOCKED' : 'RE-ENABLED'}.`
        );
        return;
      }

      if (
        res.status === 409 &&
        res.data?.code === 'NEEDS_CLIENT_ADMIN_SYNC' &&
        res.data?.preparedUpdate
      ) {
        if (!auth.currentUser || !isJambPinAdmin({ email: auth.currentUser.email })) {
          onRequireGoogleSync?.();
          return;
        }
        const upd = res.data.preparedUpdate;
        await updateDoc(doc(db, 'vouchers', voucher.code), {
          status: upd.status,
          blockedAt: upd.blockedAt,
          blockedReason: upd.blockedReason,
        });
        setVouchers((prev) =>
          prev.map((v) =>
            v.code === voucher.code
              ? { ...v, status: upd.status, blockedAt: upd.blockedAt, blockedReason: upd.blockedReason }
              : v
          )
        );
        onToast?.(
          `Voucher ${voucher.code} ${action === 'BLOCK' ? 'DISABLED / BLOCKED' : 'RE-ENABLED'}.`
        );
        return;
      }

      onError?.(res.data?.message || 'Could not update voucher status.');
    } catch (err: any) {
      onError?.(err?.message || 'Could not update voucher status.');
    } finally {
      setBlockingCode(null);
    }
  };

  const handlePrintPdf = async (list: VoucherRecord[], slug: string) => {
    setExportingPdf(true);
    try {
      await generateScratchCardPdf(list, slug);
    } finally {
      setExportingPdf(false);
    }
  };

  // Filtered Pending Payments
  const filteredPending = useMemo(() => {
    return pendingPayments.filter((p) => {
      if (examFilterPending !== 'ALL' && p.exam !== examFilterPending) return false;
      if (statusFilterPending !== 'ALL' && p.status !== statusFilterPending) return false;
      return true;
    });
  }, [pendingPayments, examFilterPending, statusFilterPending]);

  const pendingCounts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const p of pendingPayments) {
      if (p.status === 'APPROVED') approved += 1;
      else if (p.status === 'REJECTED') rejected += 1;
      else pending += 1;
    }
    return { pending, approved, rejected };
  }, [pendingPayments]);

  // Voucher Analytics & Filtered List
  const analytics = useMemo(() => buildVoucherAnalytics(vouchers), [vouchers]);

  const uniqueBatchNames = useMemo(() => {
    return Array.from(new Set(vouchers.map((v) => v.batchName).filter(Boolean)));
  }, [vouchers]);

  const filteredVouchers = useMemo(() => {
    const term = vSearch.trim().toUpperCase();
    return vouchers.filter((v) => {
      if (vFilterExam !== 'ALL' && v.exam !== vFilterExam) return false;
      if (vFilterStatus !== 'ALL' && v.status !== vFilterStatus) return false;
      if (vFilterBatch !== 'ALL' && v.batchName !== vFilterBatch) return false;
      if (
        term &&
        !v.code.includes(term) &&
        !v.batchName.toUpperCase().includes(term) &&
        !v.agentName.toUpperCase().includes(term) &&
        !(v.usedByName || '').toUpperCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [vouchers, vSearch, vFilterExam, vFilterStatus, vFilterBatch]);

  // =========================================================================
  // VIEW A: PENDING BANK TRANSFERS (MANUAL APPROVAL)
  // =========================================================================
  if (mode === 'pending-payments') {
    return (
      <div className="space-y-5">
        {/* Top Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
            <p className="text-xs font-bold text-amber-800">Pending Approval</p>
            <p className="text-2xl font-black text-amber-900 mt-1 tabular-nums">{pendingCounts.pending}</p>
            <p className="text-[11px] font-semibold text-amber-700">Awaiting transfer check</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
            <p className="text-xs font-bold text-emerald-800">Approved Transfers</p>
            <p className="text-2xl font-black text-emerald-900 mt-1 tabular-nums">{pendingCounts.approved}</p>
            <p className="text-[11px] font-semibold text-emerald-700">Auto-issued PIN + Nexus + Email</p>
          </div>
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4">
            <p className="text-xs font-bold text-rose-800">Rejected / Fake</p>
            <p className="text-2xl font-black text-rose-900 mt-1 tabular-nums">{pendingCounts.rejected}</p>
            <p className="text-[11px] font-semibold text-rose-700">No PIN issued</p>
          </div>
        </div>

        {/* List Panel */}
        <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#0A1D4E] flex items-center gap-2">
                <Landmark className="w-5 h-5 text-sky-700" />
                <span>Pending Bank Transfer Payments</span>
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Access Bank • {BANK_TRANSFER_DETAILS.accountName} ({BANK_TRANSFER_DETAILS.accountNumber}) • Approve auto-generates PIN &amp; notifies student in EFADO Nexus Connect &amp; Email.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={examFilterPending}
                onChange={(e) => setExamFilterPending(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E] bg-white"
              >
                <option value="ALL">All Exams</option>
                <option value="WAEC">WAEC</option>
                <option value="NECO">NECO</option>
                <option value="JAMB">JAMB</option>
                <option value="POST_UTME">POST UTME</option>
                <option value="JOB">Job Interview &amp; CBT</option>
              </select>
              <select
                value={statusFilterPending}
                onChange={(e) => setStatusFilterPending(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E] bg-white"
              >
                <option value="PENDING">Pending Only</option>
                <option value="ALL">All Transfers</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
              <button
                type="button"
                onClick={() => void loadPendingPayments()}
                disabled={loadingPending}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingPending ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {!hasVerifiedGoogleAdmin && pendingPayments.length === 0 && !loadingPending && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold text-amber-900">
              Sign in with Google Admin above (`Sync Google Database`) if pending transfers require direct client Firestore sync.
            </div>
          )}

          {filteredPending.length === 0 ? (
            <div className="py-12 text-center rounded-2xl bg-slate-50 border border-slate-200 text-slate-500 text-sm font-bold">
              {loadingPending ? 'Loading bank transfers...' : 'No bank transfer requests match this filter.'}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPending.map((payment) => {
                const isBusy = processingPaymentId === payment.id;
                const emailHref = payment.issuedPin
                  ? `mailto:${payment.studentEmail}?subject=${encodeURIComponent(
                      `Your EFADO ${EXAM_PAYMENT_LABELS[payment.exam]} PIN`
                    )}&body=${encodeURIComponent(
                      `Hello ${payment.studentName},\n\nYour Bank Transfer (₦${Number(payment.amountNgn).toLocaleString()}) has been approved!\n\nExam: ${EXAM_PAYMENT_LABELS[payment.exam]}\nOfficial PIN: ${payment.issuedPin}\nPlan: ${payment.packageLabel}\n\nOpen www.e-fado.com, tap Activate Now, and enter your PIN.\n\nEFADO Team`
                    )}`
                  : '#';

                return (
                  <div
                    key={payment.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-lg ${primaryBg} text-[#FDE047] text-[11px] font-black`}>
                          {EXAM_PAYMENT_LABELS[payment.exam]}
                        </span>
                        <span className="font-mono text-xs font-black text-slate-700">{payment.id}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                            payment.status === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : payment.status === 'REJECTED'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {payment.status}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {new Date(payment.createdAt).toLocaleString('en-NG')}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <p className="text-sm sm:text-base font-black text-[#0A1D4E]">
                          {payment.studentName}
                        </p>
                        <p className="text-sm font-black text-emerald-700">
                          ₦{Number(payment.amountNgn).toLocaleString()} ({payment.packageLabel})
                        </p>
                      </div>

                      <div className="text-xs font-semibold text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                        <span>Phone: <strong className="font-mono text-[#0A1D4E]">{payment.studentPhone}</strong></span>
                        {payment.studentEmail && (
                          <span>Email: <strong className="text-[#0A1D4E]">{payment.studentEmail}</strong></span>
                        )}
                      </div>

                      <p className="text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-2">
                        Proof Note: <span className="font-semibold text-slate-600">{payment.proofNote}</span>
                      </p>

                      {payment.status === 'APPROVED' && payment.issuedPin && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="px-3 py-1 rounded-xl bg-emerald-100 border border-emerald-300 font-mono text-xs font-black text-emerald-950">
                            PIN: {payment.issuedPin}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(payment.issuedPin!).catch(() => {});
                              setCopiedIssuedPin(payment.issuedPin);
                              setTimeout(() => setCopiedIssuedPin(null), 2000);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold cursor-pointer"
                          >
                            {copiedIssuedPin === payment.issuedPin ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedIssuedPin === payment.issuedPin ? 'Copied' : 'Copy PIN'}</span>
                          </button>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                            <MessageSquare className="w-3.5 h-3.5" />
                            Sent to EFADO Nexus Connect
                          </span>
                          {payment.studentEmail && (
                            <a
                              href={emailHref}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 text-[11px] font-black"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Email PIN</span>
                            </a>
                          )}
                        </div>
                      )}

                      {payment.status === 'REJECTED' && payment.rejectionReason && (
                        <p className="text-xs font-bold text-rose-700">
                          Reason: {payment.rejectionReason}
                        </p>
                      )}
                    </div>

                    {payment.status === 'PENDING' && (
                      <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 min-w-[180px]">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleApproveTransfer(payment)}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-black cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                        >
                          {isBusy ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                          <span>Approve &amp; Issue PIN</span>
                        </button>

                        {rejectingId === payment.id ? (
                          <div className="space-y-1.5 bg-white border border-rose-200 rounded-xl p-2">
                            <input
                              type="text"
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              placeholder="Reason (e.g. Fake alert)"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                            />
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleRejectTransfer(payment)}
                                className="flex-1 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-black cursor-pointer"
                              >
                                Confirm Reject
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectingId(null);
                                  setRejectReason('');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setRejectingId(payment.id)}
                            className="px-4 py-2.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-black cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject (Fake)</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // VIEW B: STORE VOUCHER / SCRATCH CARD GENERATOR + ANALYTICS + AGENT TRACKING
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Dashboard Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold text-slate-500">Total Generated</p>
          <p className="text-2xl font-black text-[#0A1D4E] mt-1 tabular-nums">
            {analytics.totalGenerated.toLocaleString()}
          </p>
          <p className="text-[11px] font-semibold text-slate-500">All Store Vouchers</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold text-emerald-800">Total Sold / Used</p>
          <p className="text-2xl font-black text-emerald-800 mt-1 tabular-nums">
            {analytics.totalUsed.toLocaleString()}
          </p>
          <p className="text-[11px] font-semibold text-emerald-700">1-Time Redeemed by Students</p>
        </div>
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold text-sky-800">Total Unused</p>
          <p className="text-2xl font-black text-sky-900 mt-1 tabular-nums">
            {analytics.totalUnused.toLocaleString()}
          </p>
          <p className="text-[11px] font-semibold text-sky-700">Ready on Store Cards</p>
        </div>
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold text-rose-800">Blocked / Disabled</p>
          <p className="text-2xl font-black text-rose-800 mt-1 tabular-nums">
            {analytics.totalBlocked.toLocaleString()}
          </p>
          <p className="text-[11px] font-semibold text-rose-700">Stolen or Invalidated Cards</p>
        </div>
      </div>

      {/* Voucher Batch Generator Form */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#0A1D4E] flex items-center gap-2">
              <Ticket className="w-5 h-5 text-amber-600" />
              <span>Store Voucher / Scratch Card Generator</span>
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Generate unique single-use PINs (e.g. E-FADO-WAEC-XXXX-XXXX), export printable scratch-card PDFs, and assign batches to stores.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadVouchers()}
            disabled={loadingVouchers}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingVouchers ? 'animate-spin' : ''}`} />
            <span>Refresh Inventory</span>
          </button>
        </div>

        <form onSubmit={handleGenerateVoucherBatch} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                1. Select Exam *
              </label>
              <select
                value={vExam}
                onChange={(e) => setVExam(e.target.value as ExamPaymentType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-black text-[#0A1D4E]"
              >
                <option value="WAEC">WAEC (WASSCE)</option>
                <option value="NECO">NECO (SSCE)</option>
                <option value="JAMB">JAMB UTME</option>
                <option value="POST_UTME">POST UTME</option>
                <option value="JOB">Job Interview &amp; CBT</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                2. Quantity (1 – 1,000) *
              </label>
              <input
                type="number"
                min={1}
                max={1000}
                value={vQuantity}
                onChange={(e) => setVQuantity(Math.min(1000, Math.max(1, Number(e.target.value) || 1)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-black text-[#0A1D4E]"
                required
              />
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {[10, 50, 100, 500, 1000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setVQuantity(preset)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black cursor-pointer ${
                      vQuantity === preset
                        ? `${primaryBg} text-[#FDE047]`
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                3. Price Per Card (₦ NGN) *
              </label>
              <input
                type="number"
                min={100}
                step={50}
                value={vPriceNgn}
                onChange={(e) => setVPriceNgn(Math.max(100, Number(e.target.value) || 1000))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-black text-[#0A1D4E]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                4. Batch Name *
              </label>
              <input
                type="text"
                value={vBatchName}
                onChange={(e) => setVBatchName(e.target.value.toUpperCase())}
                placeholder="e.g. LAGOS-BATCH-1"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-black text-[#0A1D4E] uppercase"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                5. Agent / Store Name (optional)
              </label>
              <input
                type="text"
                value={vAgentName}
                onChange={(e) => setVAgentName(e.target.value)}
                placeholder="e.g. Ikeja Bookshop Ltd"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0A1D4E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={3650}
                  value={vDurationDays}
                  onChange={(e) => setVDurationDays(Math.max(1, Number(e.target.value) || 30))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-black text-[#0A1D4E]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Agent Comm. (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={vCommissionNgn}
                  onChange={(e) => setVCommissionNgn(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-black text-[#0A1D4E]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={generatingVouchers}
            className={`w-full sm:w-auto px-7 py-3.5 rounded-2xl ${primaryBg} ${primaryHover} disabled:opacity-60 text-white font-black text-sm shadow-lg cursor-pointer inline-flex items-center justify-center gap-2`}
          >
            {generatingVouchers ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#FDE047]" />
                <span>Generating {vQuantity} Voucher PINs...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-[#FDE047]" />
                <span>Generate {vQuantity} {EXAM_PAYMENT_LABELS[vExam]} Vouchers</span>
              </>
            )}
          </button>
        </form>

        {/* Newly Generated Batch Quick Export Bar */}
        {lastBatchVouchers.length > 0 && (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black text-emerald-950">
                Latest Batch Ready: {lastBatchVouchers[0].batchName} ({lastBatchVouchers.length} PINs)
              </p>
              <p className="text-xs font-semibold text-emerald-800">
                Sample Code: <span className="font-mono font-black">{lastBatchVouchers[0].code}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={exportingPdf}
                onClick={() => void handlePrintPdf(lastBatchVouchers, lastBatchVouchers[0].batchName)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A1D4E] hover:bg-[#13295E] text-[#FDE047] text-xs font-black cursor-pointer shadow"
              >
                <Printer className="w-4 h-4" />
                <span>{exportingPdf ? 'Building PDF...' : 'Download PDF (Scratch Cards)'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadVouchersCsv(lastBatchVouchers, lastBatchVouchers[0].batchName)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer shadow"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Download CSV / Excel</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* By Batch Summary + Re-Print */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
            Batches &amp; Re-Print Scratch Cards ({analytics.byBatch.length})
          </h3>
          {filteredVouchers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={exportingPdf}
                onClick={() => void handlePrintPdf(filteredVouchers, 'filtered')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A1D4E] hover:bg-[#13295E] text-[#FDE047] text-xs font-black cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Filtered PDF ({filteredVouchers.length})</span>
              </button>
              <button
                type="button"
                onClick={() => downloadVouchersCsv(filteredVouchers, 'filtered')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Download CSV / Excel</span>
              </button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                <th className="py-2.5 px-3.5">Batch Name</th>
                <th className="py-2.5 px-3.5">Exam</th>
                <th className="py-2.5 px-3.5">Store / Agent</th>
                <th className="py-2.5 px-3.5">Price</th>
                <th className="py-2.5 px-3.5">Generated</th>
                <th className="py-2.5 px-3.5">Used</th>
                <th className="py-2.5 px-3.5">Unused</th>
                <th className="py-2.5 px-3.5">Blocked</th>
                <th className="py-2.5 px-3.5">Re-print / Export</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analytics.byBatch.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500 font-bold">
                    No voucher batches generated yet.
                  </td>
                </tr>
              ) : (
                analytics.byBatch.map((b) => {
                  const batchVouchers = vouchers.filter(
                    (v) => v.batchName === b.batchName && v.exam === b.exam
                  );
                  return (
                    <tr key={`${b.exam}_${b.batchName}`} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3.5 font-mono font-black text-[#0A1D4E]">
                        {b.batchName}
                      </td>
                      <td className="py-2.5 px-3.5 font-bold text-slate-700">
                        {EXAM_PAYMENT_LABELS[b.exam]}
                      </td>
                      <td className="py-2.5 px-3.5 font-semibold text-slate-700">{b.agentName}</td>
                      <td className="py-2.5 px-3.5 font-black text-emerald-700">
                        ₦{b.priceNgn.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3.5 font-black">{b.total}</td>
                      <td className="py-2.5 px-3.5 font-black text-emerald-700">{b.used}</td>
                      <td className="py-2.5 px-3.5 font-black text-sky-700">{b.unused}</td>
                      <td className="py-2.5 px-3.5 font-black text-rose-700">{b.blocked}</td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={exportingPdf}
                            onClick={() => void handlePrintPdf(batchVouchers, b.batchName)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0A1D4E] text-[#FDE047] text-[11px] font-black cursor-pointer"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Re-print PDF</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadVouchersCsv(batchVouchers, b.batchName)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-black cursor-pointer"
                          >
                            <FileSpreadsheet className="w-3 h-3" />
                            <span>CSV</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* PART 5: Agent / Store Commission Report */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-black text-[#0A1D4E] flex items-center gap-2">
            <Store className="w-5 h-5 text-amber-600" />
            <span>Agent / Store Commission Report ({analytics.byAgent.length})</span>
          </h3>
          <p className="text-xs font-medium text-slate-500">
            Tracks how many PINs each assigned Agent/Store has activated, commission earned, and net balance due.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-black border-b border-slate-200">
                <th className="py-2.5 px-3.5">Agent Name</th>
                <th className="py-2.5 px-3.5">Batch</th>
                <th className="py-2.5 px-3.5">Exam</th>
                <th className="py-2.5 px-3.5">PINs Given</th>
                <th className="py-2.5 px-3.5">PINs Used</th>
                <th className="py-2.5 px-3.5">Commission Earned</th>
                <th className="py-2.5 px-3.5">Balance (Remittable)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analytics.byAgent.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-bold">
                    Assign a batch to an Agent or Store above to track commission reports.
                  </td>
                </tr>
              ) : (
                analytics.byAgent.map((ag) => (
                  <tr key={`${ag.agentName}_${ag.batchName}_${ag.exam}`} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3.5 font-black text-[#0A1D4E]">{ag.agentName}</td>
                    <td className="py-2.5 px-3.5 font-mono font-bold text-slate-700">{ag.batchName}</td>
                    <td className="py-2.5 px-3.5 font-semibold text-slate-700">
                      {EXAM_PAYMENT_LABELS[ag.exam]}
                    </td>
                    <td className="py-2.5 px-3.5 font-black">{ag.pinsGiven}</td>
                    <td className="py-2.5 px-3.5 font-black text-emerald-700">
                      {ag.pinsUsed} <span className="text-[10px] text-slate-400">({ag.pinsUnused} left)</span>
                    </td>
                    <td className="py-2.5 px-3.5 font-bold text-amber-700">
                      ₦{ag.commissionEarnedNgn.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3.5 font-black text-[#0A1D4E]">
                      ₦{ag.balanceNgn.toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Voucher PIN Inventory & Disable/Block Control */}
      <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-black text-[#0A1D4E]">
            All Voucher PINs ({filteredVouchers.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={vSearch}
                onChange={(e) => setVSearch(e.target.value)}
                placeholder="Search PIN, batch or store..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-[#0A1D4E] bg-white"
              />
            </div>
            <select
              value={vFilterExam}
              onChange={(e) => setVFilterExam(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="ALL">All Exams</option>
              <option value="WAEC">WAEC</option>
              <option value="NECO">NECO</option>
              <option value="JAMB">JAMB</option>
              <option value="POST_UTME">POST UTME</option>
              <option value="JOB">Job Interview &amp; CBT</option>
            </select>
            <select
              value={vFilterBatch}
              onChange={(e) => setVFilterBatch(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="ALL">All Batches</option>
              {uniqueBatchNames.map((bn) => (
                <option key={bn} value={bn}>
                  {bn}
                </option>
              ))}
            </select>
            <select
              value={vFilterStatus}
              onChange={(e) => setVFilterStatus(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="UNUSED">Unused</option>
              <option value="USED">Used / Sold</option>
              <option value="BLOCKED">Blocked</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 max-h-[520px]">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 bg-slate-100 z-10">
              <tr className="text-slate-700 font-black border-b border-slate-200">
                <th className="py-2.5 px-3.5">Voucher PIN</th>
                <th className="py-2.5 px-3.5">Exam</th>
                <th className="py-2.5 px-3.5">Batch / Store</th>
                <th className="py-2.5 px-3.5">Price</th>
                <th className="py-2.5 px-3.5">Status</th>
                <th className="py-2.5 px-3.5">Redeemed By / Exam PIN</th>
                <th className="py-2.5 px-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVouchers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-bold">
                    {loadingVouchers ? 'Loading vouchers...' : 'No vouchers match this filter.'}
                  </td>
                </tr>
              ) : (
                filteredVouchers.slice(0, 250).map((v) => (
                  <tr key={v.code} className="hover:bg-slate-50">
                    <td className="py-2 px-3.5 font-mono font-black text-[#0A1D4E] whitespace-nowrap">
                      {v.code}
                    </td>
                    <td className="py-2 px-3.5 font-bold text-slate-700 whitespace-nowrap">
                      {EXAM_PAYMENT_LABELS[v.exam]}
                    </td>
                    <td className="py-2 px-3.5 text-xs">
                      <span className="font-mono font-bold text-slate-800 block">{v.batchName}</span>
                      <span className="text-[11px] text-slate-500">{v.agentName}</span>
                    </td>
                    <td className="py-2 px-3.5 font-black text-emerald-700 whitespace-nowrap">
                      ₦{Number(v.priceNgn).toLocaleString()}
                    </td>
                    <td className="py-2 px-3.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          v.status === 'USED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : v.status === 'BLOCKED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="py-2 px-3.5 text-xs text-slate-600">
                      {v.status === 'USED' ? (
                        <div>
                          <span className="font-bold text-[#0A1D4E] block">
                            {v.usedByName || 'Student'} ({v.usedByPhoneMasked || ''})
                          </span>
                          {v.issuedPin && (
                            <span className="font-mono text-[10px] text-emerald-700">
                              Exam PIN: {v.issuedPin}
                            </span>
                          )}
                        </div>
                      ) : v.status === 'BLOCKED' ? (
                        <span className="text-rose-700 font-semibold">{v.blockedReason || 'Blocked'}</span>
                      ) : (
                        <span className="text-slate-400">Available on card</span>
                      )}
                    </td>
                    <td className="py-2 px-3.5 whitespace-nowrap">
                      {v.status === 'UNUSED' && (
                        <button
                          type="button"
                          disabled={blockingCode === v.code}
                          onClick={() => void handleToggleBlockVoucher(v)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-[11px] font-black cursor-pointer"
                        >
                          <Ban className="w-3 h-3" />
                          <span>Disable / Block</span>
                        </button>
                      )}
                      {v.status === 'BLOCKED' && (
                        <button
                          type="button"
                          disabled={blockingCode === v.code}
                          onClick={() => void handleToggleBlockVoucher(v)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-black cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Unblock</span>
                        </button>
                      )}
                      {v.status === 'USED' && (
                        <span className="text-[11px] font-bold text-slate-400">Used Once</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {filteredVouchers.length > 250 && (
          <p className="text-xs font-semibold text-slate-500">
            Showing first 250 vouchers of {filteredVouchers.length}. Use Search or Batch filters, or click Download PDF / CSV above for all vouchers.
          </p>
        )}
      </section>
    </div>
  );
};
