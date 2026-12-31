import React, { useState } from 'react';
import { ImagePlus, Loader2, RefreshCw, Sparkles, Trash2, X } from 'lucide-react';
import type { UserProfile } from '../../types';
import {
  generateDailyGistOptionImage,
  saveDailyGistConfig,
  uploadDailyGistOptionImage,
  type DailyGistChoice,
  type DailyGistDoc,
} from '../../services/dailyGistService';

export interface DailyGistAdminModalProps {
  user: UserProfile;
  gist: DailyGistDoc;
  onClose: () => void;
  onSaved?: (msg: string) => void;
}

export const DailyGistAdminModal: React.FC<DailyGistAdminModalProps> = ({
  user,
  gist,
  onClose,
  onSaved,
}) => {
  const [question, setQuestion] = useState(gist.question);
  const [optionALabel, setOptionALabel] = useState(gist.optionALabel);
  const [optionBLabel, setOptionBLabel] = useState(gist.optionBLabel);
  const [optionADesc, setOptionADesc] = useState(gist.optionADesc || '');
  const [optionBDesc, setOptionBDesc] = useState(gist.optionBDesc || '');
  const [imageAUrl, setImageAUrl] = useState<string | null>(gist.imageAUrl);
  const [imageBUrl, setImageBUrl] = useState<string | null>(gist.imageBUrl);
  const [sponsorName, setSponsorName] = useState(gist.sponsorName || '');
  const [sponsorTagline, setSponsorTagline] = useState(gist.sponsorTagline || '');
  const [uploadingSide, setUploadingSide] = useState<DailyGistChoice | null>(null);
  const [generatingSide, setGeneratingSide] = useState<{ A: boolean; B: boolean }>({
    A: false,
    B: false,
  });
  const [sideError, setSideError] = useState<{ A: string | null; B: string | null }>({
    A: null,
    B: null,
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImagePick = async (side: DailyGistChoice, file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setUploadingSide(side);
    try {
      const url = await uploadDailyGistOptionImage(gist.dateKey, side, file);
      if (side === 'A') setImageAUrl(url);
      else setImageBUrl(url);
    } catch (err: any) {
      setErrorMsg(err?.message || `Could not upload Option ${side} image.`);
    } finally {
      setUploadingSide(null);
    }
  };

  const generateSingleSide = async (side: DailyGistChoice) => {
    setErrorMsg(null);
    setSideError((prev) => ({ ...prev, [side]: null }));
    setGeneratingSide((prev) => ({ ...prev, [side]: true }));
    try {
      const { url } = await generateDailyGistOptionImage({
        dateKey: gist.dateKey,
        side,
        question,
        optionLabel: side === 'A' ? optionALabel : optionBLabel,
        optionDesc: side === 'A' ? optionADesc : optionBDesc,
        adminUser: user,
      });
      if (side === 'A') setImageAUrl(url);
      else setImageBUrl(url);
    } catch (err: any) {
      setSideError((prev) => ({
        ...prev,
        [side]: err?.message || `Could not generate Option ${side} image.`,
      }));
    } finally {
      setGeneratingSide((prev) => ({ ...prev, [side]: false }));
    }
  };

  const handleGenerateBoth = async () => {
    if (!question.trim() || !optionALabel.trim() || !optionBLabel.trim()) {
      setErrorMsg('Enter the question, Option A label, and Option B label first.');
      return;
    }
    await Promise.all([generateSingleSide('A'), generateSingleSide('B')]);
  };

  const isGeneratingAny = generatingSide.A || generatingSide.B;
  const isMediaBusy = uploadingSide !== null || isGeneratingAny;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      await saveDailyGistConfig(
        gist.dateKey,
        {
          question,
          optionALabel,
          optionBLabel,
          optionADesc,
          optionBDesc,
          imageAUrl,
          imageBUrl,
          sponsorName,
          sponsorTagline,
        },
        user
      );
      onSaved?.("Today's Big Question updated live!");
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not save daily question.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Edit Today's Daily Gist"
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[18px] bg-white border border-purple-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#4B0082] text-white px-5 py-3.5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black leading-tight">Edit Today&apos;s Big Question</h2>
            <p className="text-[11px] text-purple-100 font-medium">Date key: {gist.dateKey} (WAT)</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-4 sm:p-5 space-y-4">
          {errorMsg && (
            <div className="rounded-[12px] bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Live Split Image Preview */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wide text-[#4B0082]">
              A / B Split Hero Image Preview
            </label>
            <div className="relative w-full aspect-[4/3] max-h-52 rounded-[14px] overflow-hidden grid grid-cols-2 border border-purple-200 bg-[#1E0E33]">
              <div className="relative bg-gradient-to-br from-[#210042] via-[#4B0082] to-[#7326B8] flex items-center justify-center overflow-hidden">
                {imageAUrl ? (
                  <img src={imageAUrl} alt="Option A preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-black text-white">A</span>
                )}
                {generatingSide.A && (
                  <div className="absolute inset-0 bg-[#1E0E33]/70 flex flex-col items-center justify-center gap-1 text-white text-xs font-bold">
                    <Loader2 className="w-5 h-5 animate-spin text-[#FFC107]" />
                    <span>Generating A...</span>
                  </div>
                )}
                <span className="absolute top-2 left-2 w-6 h-6 rounded-[7px] bg-[#4B0082] text-white text-xs font-black flex items-center justify-center shadow">
                  A
                </span>
              </div>
              <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[3px] bg-white z-10" />
              <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white border-2 border-[#FFC107] flex items-center justify-center shadow">
                <span className="text-[10px] font-black text-[#1E0E33] tracking-wider">VS</span>
              </div>
              <div className="relative bg-gradient-to-br from-[#8C5200] via-[#D49200] to-[#FFC107] flex items-center justify-center overflow-hidden">
                {imageBUrl ? (
                  <img src={imageBUrl} alt="Option B preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-black text-white">B</span>
                )}
                {generatingSide.B && (
                  <div className="absolute inset-0 bg-[#1E0E33]/70 flex flex-col items-center justify-center gap-1 text-white text-xs font-bold">
                    <Loader2 className="w-5 h-5 animate-spin text-[#FFC107]" />
                    <span>Generating B...</span>
                  </div>
                )}
                <span className="absolute top-2 right-2 w-6 h-6 rounded-[7px] bg-[#FFC107] text-[#1E0E33] text-xs font-black flex items-center justify-center shadow">
                  B
                </span>
              </div>
            </div>

            {/* Phase 5B: AI Image Generation Controls (previewed here, saved only on Save Live Question) */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={saving || isMediaBusy}
                onClick={() => void handleGenerateBoth()}
                className="w-full min-h-[42px] px-3 rounded-[10px] bg-[#FFE082] hover:bg-[#FFC107] disabled:opacity-50 text-[#1E0E33] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                {isGeneratingAny ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#4B0082]" />
                    Generating Images...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#4B0082]" />
                    Generate Images with AI
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={saving || uploadingSide !== null || generatingSide.A}
                  onClick={() => void generateSingleSide('A')}
                  className="min-h-[38px] px-2.5 rounded-[10px] bg-[#F3E8FF] hover:bg-[#E9D5FF] disabled:opacity-50 text-[#4B0082] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 border border-[#4B0082]/20 cursor-pointer transition"
                >
                  {generatingSide.A ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>{generatingSide.A ? 'Generating A...' : 'Regenerate A'}</span>
                </button>
                <button
                  type="button"
                  disabled={saving || uploadingSide !== null || generatingSide.B}
                  onClick={() => void generateSingleSide('B')}
                  className="min-h-[38px] px-2.5 rounded-[10px] bg-[#FFF8E1] hover:bg-[#FFE082] disabled:opacity-50 text-[#8A6100] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 border border-[#FFC107]/50 cursor-pointer transition"
                >
                  {generatingSide.B ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>{generatingSide.B ? 'Generating B...' : 'Regenerate B'}</span>
                </button>
              </div>

              {(sideError.A || sideError.B) && (
                <div className="space-y-1">
                  {sideError.A && (
                    <p className="rounded-[10px] bg-red-50 border border-red-200 px-3 py-1.5 text-[11px] font-bold text-red-700">
                      Option A: {sideError.A}
                    </p>
                  )}
                  {sideError.B && (
                    <p className="rounded-[10px] bg-red-50 border border-red-200 px-3 py-1.5 text-[11px] font-bold text-red-700">
                      Option B: {sideError.B}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <div className="flex gap-1.5">
                <label className="flex-1 min-h-[40px] px-2.5 rounded-[10px] bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#4B0082] text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer">
                  <ImagePlus className="w-4 h-4 shrink-0" />
                  <span>{uploadingSide === 'A' ? 'Uploading...' : imageAUrl ? 'Replace A' : 'Upload A'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={isMediaBusy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      void handleImagePick('A', f);
                      e.target.value = '';
                    }}
                  />
                </label>
                {imageAUrl && (
                  <button
                    type="button"
                    onClick={() => setImageAUrl(null)}
                    aria-label="Remove Option A image"
                    className="w-10 min-h-[40px] rounded-[10px] bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex gap-1.5">
                <label className="flex-1 min-h-[40px] px-2.5 rounded-[10px] bg-[#FFF3C4] hover:bg-[#FFE082] text-[#2E0052] text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer">
                  <ImagePlus className="w-4 h-4 shrink-0" />
                  <span>{uploadingSide === 'B' ? 'Uploading...' : imageBUrl ? 'Replace B' : 'Upload B'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={isMediaBusy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      void handleImagePick('B', f);
                      e.target.value = '';
                    }}
                  />
                </label>
                {imageBUrl && (
                  <button
                    type="button"
                    onClick={() => setImageBUrl(null)}
                    aria-label="Remove Option B image"
                    className="w-10 min-h-[40px] rounded-[10px] bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Question */}
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-[#1E0E33]">Daily Question (Correct English)</label>
            <textarea
              rows={2}
              maxLength={220}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[12px] bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:border-[#4B0082]"
              placeholder="e.g. Is one wife better than many wives?"
            />
          </div>

          {/* Option A */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-[#4B0082]">Option A Label</label>
              <input
                type="text"
                maxLength={80}
                value={optionALabel}
                onChange={(e) => setOptionALabel(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] bg-slate-50 border border-slate-200 text-sm font-semibold"
              />
              <input
                type="text"
                maxLength={140}
                value={optionADesc}
                onChange={(e) => setOptionADesc(e.target.value)}
                placeholder="Short summary for Option A"
                className="w-full min-h-[38px] px-3 rounded-[10px] bg-slate-50 border border-slate-200 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold text-[#8A6100]">Option B Label</label>
              <input
                type="text"
                maxLength={80}
                value={optionBLabel}
                onChange={(e) => setOptionBLabel(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-[10px] bg-slate-50 border border-slate-200 text-sm font-semibold"
              />
              <input
                type="text"
                maxLength={140}
                value={optionBDesc}
                onChange={(e) => setOptionBDesc(e.target.value)}
                placeholder="Short summary for Option B"
                className="w-full min-h-[38px] px-3 rounded-[10px] bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
          </div>

          {/* Sponsor Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-700">Sponsor Name (Optional)</label>
              <input
                type="text"
                maxLength={80}
                value={sponsorName}
                onChange={(e) => setSponsorName(e.target.value)}
                placeholder="Leave blank if open"
                className="w-full min-h-[40px] px-3 rounded-[10px] bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-extrabold text-slate-700">Sponsor Tagline (Optional)</label>
              <input
                type="text"
                maxLength={120}
                value={sponsorTagline}
                onChange={(e) => setSponsorTagline(e.target.value)}
                placeholder="e.g. Community • Culture"
                className="w-full min-h-[40px] px-3 rounded-[10px] bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] rounded-[12px] bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || isMediaBusy}
              className="flex-1 min-h-[46px] rounded-[12px] bg-[#4B0082] hover:bg-[#3A0066] disabled:opacity-60 text-white text-sm font-extrabold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Live Question'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
