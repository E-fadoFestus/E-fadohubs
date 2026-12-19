import React, { useEffect, useState } from 'react';
import {
  X,
  Play,
  Download,
  Award,
  Star,
  FileText,
  Lock,
  CheckCircle2,
  Loader2,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { getBackendUrl } from '../../config/backend';
import type {
  SeminarCertificateInfo,
  SeminarMaterialRecord,
  SeminarReplayRecord,
} from '../../constants/seminarManagerConfig';

interface SeminarPostClassModalProps {
  open: boolean;
  onClose: () => void;
  code: string;
  groupId?: string;
  topic?: string;
  initialTab?: 'replay' | 'materials' | 'certificate' | 'feedback';
}

export const SeminarPostClassModal: React.FC<SeminarPostClassModalProps> = ({
  open,
  onClose,
  code,
  groupId,
  topic,
  initialTab = 'replay',
}) => {
  const [tab, setTab] = useState<'replay' | 'materials' | 'certificate' | 'feedback'>(initialTab);
  const [loading, setLoading] = useState(false);
  const [replay, setReplay] = useState<SeminarReplayRecord | null>(null);
  const [replayMsg, setReplayMsg] = useState<string | null>(null);
  const [materials, setMaterials] = useState<SeminarMaterialRecord[]>([]);
  const [resolvedGroup, setResolvedGroup] = useState<string>(groupId || '');
  const [cert, setCert] = useState<SeminarCertificateInfo | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open || !code.trim()) return;
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    setReplayMsg(null);

    const cleanCode = code.trim().toUpperCase();
    Promise.all([
      fetch(getBackendUrl(`/api/seminar-manager/replay?code=${encodeURIComponent(cleanCode)}`))
        .then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => null) }))
        .catch(() => ({ ok: false, data: null })),
      fetch(getBackendUrl(`/api/seminar-manager/materials?code=${encodeURIComponent(cleanCode)}`))
        .then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => null) }))
        .catch(() => ({ ok: false, data: null })),
      fetch(getBackendUrl(`/api/seminar-manager/certificate?code=${encodeURIComponent(cleanCode)}`))
        .then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => null) }))
        .catch(() => ({ ok: false, data: null })),
    ])
      .then(([repRes, matRes, certRes]) => {
        if (!active) return;
        if (repRes.ok && repRes.data?.replay) {
          setReplay(repRes.data.replay as SeminarReplayRecord);
        } else {
          setReplay(null);
          setReplayMsg(
            repRes.data?.message ||
              'No active replay published yet (replays remain available for 7 days after class).'
          );
        }
        if (matRes.ok && Array.isArray(matRes.data?.materials)) {
          setMaterials(matRes.data.materials as SeminarMaterialRecord[]);
          if (matRes.data?.groupId) setResolvedGroup(String(matRes.data.groupId));
        }
        if (certRes.ok && certRes.data?.certificate) {
          setCert(certRes.data.certificate as SeminarCertificateInfo);
          if (certRes.data.certificate.groupId) setResolvedGroup(String(certRes.data.certificate.groupId));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, code]);

  const handleDownloadCertificatePdf = async () => {
    if (!cert || !cert.eligible) return;
    setGeneratingPdf(true);
    setErrorMsg(null);
    try {
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const w = pdf.internal.pageSize.getWidth();
      const h = pdf.internal.pageSize.getHeight();

      // Elegant certificate frame
      pdf.setFillColor(246, 249, 255);
      pdf.rect(0, 0, w, h, 'F');
      pdf.setDrawColor(10, 29, 78);
      pdf.setLineWidth(3);
      pdf.rect(10, 10, w - 20, h - 20);
      pdf.setDrawColor(75, 0, 181);
      pdf.setLineWidth(1);
      pdf.rect(14, 14, w - 28, h - 28);

      // Header branding
      pdf.setTextColor(75, 0, 181);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(14);
      pdf.text('EFADO LIVE SEMINAR ACADEMY', w / 2, 34, { align: 'center' });

      pdf.setTextColor(10, 29, 78);
      pdf.setFontSize(34);
      pdf.text('CERTIFICATE OF COMPLETION', w / 2, 54, { align: 'center' });

      pdf.setDrawColor(214, 177, 94);
      pdf.setLineWidth(1.2);
      pdf.line(w / 2 - 60, 62, w / 2 + 60, 62);

      pdf.setTextColor(71, 85, 105);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(14);
      pdf.text('This certifies that', w / 2, 78, { align: 'center' });

      pdf.setTextColor(10, 29, 78);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(28);
      pdf.text(cert.studentName, w / 2, 95, { align: 'center' });

      pdf.setTextColor(71, 85, 105);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(13);
      pdf.text('has successfully completed the EFADO Live Seminar course:', w / 2, 110, { align: 'center' });

      pdf.setTextColor(0, 102, 245);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(20);
      pdf.text(cert.course, w / 2, 124, { align: 'center' });

      // Details grid
      pdf.setTextColor(30, 41, 59);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text(
        `Group: ${cert.groupId}   |   Duration: ${cert.hoursLabel} / day   |   Days Completed: ${cert.attendedDays}/${cert.requiredDays}`,
        w / 2,
        140,
        { align: 'center' }
      );
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(11);
      pdf.text(
        `Access Code: ${cert.code}   |   Date: ${cert.completedDate}   |   Certificate ID: ${cert.certificateId}`,
        w / 2,
        150,
        { align: 'center' }
      );

      // QR Verification Code
      const qrDataUrl = await QRCode.toDataURL(cert.verifyUrl, {
        width: 240,
        margin: 1,
        color: { dark: '#0A1D4E', light: '#FFFFFF' },
      });
      pdf.addImage(qrDataUrl, 'PNG', w - 62, h - 62, 36, 36);
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      pdf.text('Scan to Verify', w - 44, h - 22, { align: 'center' });

      // Signature line
      pdf.setDrawColor(10, 29, 78);
      pdf.setLineWidth(0.5);
      pdf.line(28, h - 38, 98, h - 38);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(10, 29, 78);
      pdf.text('EFADO Lead Facilitator', 63, h - 32, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(100, 116, 139);
      pdf.text('https://www.e-fado.com', 63, h - 26, { align: 'center' });

      pdf.save(`EFADO_Certificate_${cert.code}.pdf`);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not generate PDF certificate.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    setErrorMsg(null);
    setFeedbackSuccess(null);
    try {
      const res = await fetch(getBackendUrl('/api/seminar-manager/feedback'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          rating,
          comment: comment.trim(),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setErrorMsg(json?.message || 'Could not submit feedback.');
        return;
      }
      setFeedbackSuccess(json.message || 'Thank you! Your feedback has been saved.');
      setComment('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not submit feedback.');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[2600] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden text-[#0A1D4E]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0A1D4E] via-[#1E2978] to-[#4B00B5] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-sky-200">
              {resolvedGroup || 'EFADO Class'} · {code}
            </p>
            <h2 className="text-lg font-black leading-tight">
              {topic || 'Seminar Replay, Notes & Certificate'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="grid grid-cols-4 gap-1 p-2 bg-slate-100 border-b border-slate-200">
          {[
            { id: 'replay', label: 'Replay', icon: Play },
            { id: 'materials', label: 'Notes', icon: FileText },
            { id: 'certificate', label: 'Certificate', icon: Award },
            { id: 'feedback', label: 'Rate 1-5★', icon: Star },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id as any);
                  setErrorMsg(null);
                }}
                className={`py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition-all ${
                  active ? 'bg-[#0066F5] text-white shadow-sm' : 'text-slate-700 hover:bg-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 min-h-[240px]">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-[#4B00B5]" />
              <p className="text-xs font-bold">Loading your class resources...</p>
            </div>
          ) : (
            <>
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {tab === 'replay' && (
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-600">
                    Replays stay available for <span className="text-[#0A1D4E]">7 days after class</span> with your EFADO code.
                  </p>
                  {replay ? (
                    <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-emerald-950">{replay.topic}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black">
                          7-Day Replay
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-emerald-900">
                        Available until: {new Date(replay.expiresAtIso).toLocaleDateString()}
                      </p>
                      <a
                        href={replay.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 px-4 rounded-xl bg-[#0066F5] hover:bg-[#0052CC] text-white text-sm font-black flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4" />
                        <span>Watch Class Replay</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-1">
                      <Play className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-xs font-bold text-slate-600">{replayMsg}</p>
                    </div>
                  )}
                </div>
              )}

              {tab === 'materials' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-600">
                      Private PDF &amp; Slides for <span className="text-[#4B00B5]">{resolvedGroup || 'your group'}</span> only.
                    </p>
                    <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                  {materials.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-1">
                      <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-xs font-bold text-slate-600">
                        No PDF notes uploaded for your group yet. Check back after class!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {materials.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-black text-[#0A1D4E] truncate">{m.title}</p>
                            <p className="text-[11px] font-semibold text-slate-500">
                              {m.fileName} · {m.sizeLabel}
                            </p>
                          </div>
                          <a
                            href={m.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 rounded-xl bg-[#0A1D4E] hover:bg-slate-800 text-white text-xs font-black inline-flex items-center gap-1.5 shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'certificate' && (
                <div className="space-y-4">
                  {cert ? (
                    <div className="rounded-2xl border-2 border-purple-200 bg-purple-50/60 p-4 space-y-3 text-center">
                      <Award className={`w-10 h-10 mx-auto ${cert.eligible ? 'text-emerald-600' : 'text-[#4B00B5]'}`} />
                      <div>
                        <h3 className="text-base font-black text-[#0A1D4E]">{cert.course}</h3>
                        <p className="text-xs font-bold text-slate-600 mt-1">
                          Attendance: <span className="text-[#4B00B5]">{cert.attendedDays} / {cert.requiredDays} Day(s)</span> · Total Time: {cert.totalMinutes} min(s)
                        </p>
                      </div>
                      {cert.eligible ? (
                        <>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Certificate Ready · ID: {cert.certificateId}</span>
                          </div>
                          <button
                            type="button"
                            disabled={generatingPdf}
                            onClick={() => void handleDownloadCertificatePdf()}
                            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {generatingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                            <span>{generatingPdf ? 'Generating PDF...' : 'Download PDF Certificate (with QR)'}</span>
                          </button>
                        </>
                      ) : (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                          Complete all {cert.requiredDays} day(s) of your seminar to unlock your Auto PDF Certificate with QR verification.
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-slate-500 text-center py-6">
                      Activate your EFADO code and attend class to track your certificate progress.
                    </p>
                  )}
                </div>
              )}

              {tab === 'feedback' && (
                <form onSubmit={handleSubmitFeedback} className="space-y-4">
                  <div className="text-center space-y-2">
                    <p className="text-sm font-black text-[#0A1D4E]">Rate your EFADO Seminar Class</p>
                    <div className="flex items-center justify-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1.5 rounded-lg hover:bg-amber-50 transition-transform hover:scale-110 cursor-pointer"
                        >
                          <Star
                            className={`w-8 h-8 ${
                              star <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <p className="text-xs font-bold text-amber-700">{rating} out of 5 Stars</p>
                  </div>

                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    placeholder="Share what you learned or how we can improve..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#4B00B5]"
                  />

                  {feedbackSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{feedbackSuccess}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submittingFeedback}
                    className="w-full py-3 rounded-xl bg-[#4B00B5] hover:bg-[#3A008F] disabled:opacity-60 text-white text-sm font-black cursor-pointer"
                  >
                    {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
