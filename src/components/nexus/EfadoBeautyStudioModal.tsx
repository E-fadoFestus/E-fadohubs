import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Lock,
  Send,
  Shield,
  Sliders,
  Sparkles,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  applyBeautyLevelPreset,
  applyBeautyToCanvasFrame,
  buildCssFilterString,
  polishPhotoToDataUrl,
  polishVideoBlob,
  type BeautyBgMode,
  type BeautyLevel,
  type BeautySettings,
} from './efadoBeautyEngine';

const BG_OPTIONS: Array<{ id: BeautyBgMode; label: string }> = [
  { id: 'none', label: 'Original' },
  { id: 'blur', label: 'Blur' },
  { id: 'efado_office', label: 'EFADO Office' },
  { id: 'lagos', label: 'Lagos' },
  { id: 'custom', label: 'Custom Photo' },
];

/* ===========================
 * 1. BEAUTY SETTINGS MODAL (LIVE PREVIEW + CONTROLS)
 * =========================== */
export const BeautySettingsModal: React.FC<{
  open: boolean;
  settings: BeautySettings;
  onChange: (next: BeautySettings) => void;
  onClose: () => void;
  title?: string;
}> = ({ open, settings, onChange, onClose, title = 'EFADO AI Beauty Settings' }) => {
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const customImgRef = useRef<HTMLImageElement | null>(null);
  const settingsRef = useRef<BeautySettings>(settings);
  const [splitPct, setSplitPct] = useState(50);
  const [showCompare, setShowCompare] = useState(true);
  const [camActive, setCamActive] = useState(false);
  const [renderMs, setRenderMs] = useState(0);

  useEffect(() => {
    settingsRef.current = settings;
    if (settings.customBgDataUrl) {
      const img = new Image();
      img.src = settings.customBgDataUrl;
      customImgRef.current = img;
    }
  }, [settings]);

  useEffect(() => {
    if (!open) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCamActive(false);
      return;
    }
    let stopped = false;
    let rafId = 0;

    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 480 }, height: { ideal: 360 }, facingMode: 'user' },
          audio: false,
        });
        if (stopped) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        if (previewVideoRef.current) {
          previewVideoRef.current.srcObject = s;
          await previewVideoRef.current.play().catch(() => {});
        }
        setCamActive(true);

        const render = () => {
          if (stopped) return;
          const v = previewVideoRef.current;
          const c = previewCanvasRef.current;
          if (v && c && v.readyState >= 2) {
            const ctx = c.getContext('2d');
            if (ctx) {
              const t0 = performance.now();
              applyBeautyToCanvasFrame(ctx, v, c.width, c.height, settingsRef.current, {
                customBgImg: customImgRef.current,
                mirror: true,
              });
              setRenderMs(Math.max(1, Math.round(performance.now() - t0)));
            }
          }
          rafId = window.requestAnimationFrame(render);
        };
        rafId = window.requestAnimationFrame(render);
      } catch {
        setCamActive(false);
      }
    })();

    return () => {
      stopped = true;
      window.cancelAnimationFrame(rafId);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white text-slate-900 shadow-2xl border border-emerald-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#0A4D2E] via-[#126038] to-[#0A1D4E] text-white flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{title}</span>
            </h3>
            <p className="text-[10px] text-emerald-100 inline-flex items-center gap-1 mt-0.5">
              <Lock className="w-3 h-3" />
              On-device privacy · Never stored or sent to server · {camActive ? `${renderMs}ms live` : 'Ready'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {/* Live Before / After Camera Preview */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video shadow-inner">
            <video
              ref={previewVideoRef}
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
            />
            <canvas
              ref={previewCanvasRef}
              width={480}
              height={270}
              className="absolute inset-0 w-full h-full object-cover"
              style={
                showCompare
                  ? { clipPath: `inset(0 0 0 ${splitPct}%)` }
                  : undefined
              }
            />
            {!camActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/80 p-4 text-center">
                <Video className="w-8 h-8 mb-2 text-emerald-400" />
                <p className="font-semibold">Allow camera to preview your live EFADO AI Beauty filter.</p>
                <p className="text-[11px] opacity-75 mt-1">Settings below will apply automatically when your call starts.</p>
              </div>
            )}
            {settings.enabled && (
              <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-black/65 text-amber-300 text-[10px] font-bold inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> EFADO AI Beauty ON
              </span>
            )}
            {showCompare && camActive && (
              <>
                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-bold">
                  Before
                </span>
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-emerald-600/90 text-white text-[10px] font-bold">
                  After ({settings.level})
                </span>
                <div
                  className="absolute inset-y-0 w-0.5 bg-amber-300 pointer-events-none"
                  style={{ left: `${splitPct}%` }}
                />
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => onChange({ ...settings, enabled: e.target.checked })}
              />
              <span>Enable EFADO AI Beauty</span>
            </label>
            <label className="inline-flex items-center gap-1.5 font-semibold text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={showCompare}
                onChange={(e) => setShowCompare(e.target.checked)}
              />
              <span>Before / After Slider</span>
            </label>
          </div>

          {showCompare && camActive && (
            <input
              type="range"
              min={0}
              max={100}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              className="w-full accent-[#0A4D2E]"
              aria-label="Before and after comparison slider"
            />
          )}

          {/* Polish Level Presets */}
          <div className="space-y-1.5">
            <p className="font-bold text-[#0A1D4E]">Polish Level</p>
            <div className="grid grid-cols-3 gap-2">
              {(['natural', 'beautiful', 'premium'] as BeautyLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onChange(applyBeautyLevelPreset(settings, lvl))}
                  className={`py-2 rounded-xl font-bold capitalize cursor-pointer border ${
                    settings.level === lvl && settings.enabled
                      ? 'bg-[#0A4D2E] text-amber-300 border-[#0A4D2E]'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-emerald-50'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Fine Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            {(
              [
                { key: 'beautyStrength', label: 'Beauty Level' },
                { key: 'skinSmooth', label: 'Skin Smooth' },
                { key: 'brightness', label: 'Brightness' },
                { key: 'colorEnhance', label: 'Colour Enhance' },
                { key: 'eyeBright', label: 'Eye Bright' },
                { key: 'teethWhite', label: 'Teeth White' },
              ] as const
            ).map((item) => (
              <label key={item.key} className="space-y-1 block">
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span>{item.label}</span>
                  <span className="tabular-nums text-[#0A4D2E]">{settings[item.key]}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings[item.key]}
                  onChange={(e) => onChange({ ...settings, enabled: true, [item.key]: Number(e.target.value) })}
                  className="w-full accent-[#1E7A46]"
                />
              </label>
            ))}
          </div>

          {/* Background Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-[#0A1D4E]">Background</p>
              <label className="text-[11px] font-bold text-emerald-700 hover:underline inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3 h-3" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const dataUrl = String(reader.result || '');
                      if (dataUrl) onChange({ ...settings, enabled: true, backgroundMode: 'custom', customBgDataUrl: dataUrl });
                    };
                    reader.readAsDataURL(f);
                  }}
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BG_OPTIONS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => onChange({ ...settings, enabled: true, backgroundMode: bg.id })}
                  className={`px-3 py-1.5 rounded-xl font-semibold border cursor-pointer ${
                    settings.backgroundMode === bg.id
                      ? 'bg-[#0A1D4E] text-amber-300 border-[#0A1D4E]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Smart Call Enhancement Toggles */}
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {(
              [
                { key: 'noiseReduce', label: 'Reduce Video Noise' },
                { key: 'stabilizeShake', label: 'Stabilize Shake' },
                { key: 'voiceClarity', label: 'Voice Clarity DSP' },
                { key: 'autoOptimizeLowEnd', label: 'Auto-Smooth Low Phone' },
              ] as const
            ).map((opt) => (
              <label key={opt.key} className="flex items-center gap-2 p-2 rounded-xl bg-emerald-50/70 border border-emerald-200/70 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings[opt.key])}
                  onChange={(e) => onChange({ ...settings, [opt.key]: e.target.checked })}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50">
          <span className="text-[11px] font-semibold text-slate-600 inline-flex items-center gap-1">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            Honest &amp; natural · Same face
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#0A4D2E] text-white text-xs font-bold cursor-pointer"
          >
            Save &amp; Apply
          </button>
        </div>
      </div>
    </div>
  );
};

/* ===========================
 * 2. PHOTO / VIDEO POLISH STUDIO (BEFORE / AFTER SLIDER + SEND)
 * =========================== */
export const MediaPolishModal: React.FC<{
  open: boolean;
  mediaKind: 'photo' | 'video';
  rawBlob: Blob | null;
  rawPreviewUrl: string;
  settings: BeautySettings;
  onChangeSettings: (next: BeautySettings) => void;
  onClose: () => void;
  onSend: (finalBlob: Blob, polished: boolean, level: BeautyLevel) => Promise<void>;
  onFeedback: (msg: string) => void;
}> = ({
  open,
  mediaKind,
  rawBlob,
  rawPreviewUrl,
  settings,
  onChangeSettings,
  onClose,
  onSend,
  onFeedback,
}) => {
  const [splitPct, setSplitPct] = useState(50);
  const [polishing, setPolishing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [sending, setSending] = useState(false);
  const [polishedPhotoUrl, setPolishedPhotoUrl] = useState('');
  const [polishedBlob, setPolishedBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!open) {
      setPolishedPhotoUrl('');
      setPolishedBlob(null);
      setProgress(0);
      setPolishing(false);
    }
  }, [open, rawPreviewUrl]);

  // Instant photo preview updates as user changes Natural / Beautiful / Premium
  useEffect(() => {
    if (!open || mediaKind !== 'photo' || !rawPreviewUrl) return;
    let active = true;
    (async () => {
      try {
        const out = await polishPhotoToDataUrl(rawPreviewUrl, settings);
        if (active) setPolishedPhotoUrl(out);
      } catch {
        // leave preview fallback to CSS filter
      }
    })();
    return () => {
      active = false;
    };
  }, [open, mediaKind, rawPreviewUrl, settings]);

  if (!open || !rawPreviewUrl) return null;

  const liveFilter = buildCssFilterString(settings);

  const handleRunVideoPolish = async () => {
    if (!rawBlob) return;
    setPolishing(true);
    setProgress(5);
    try {
      const out = await polishVideoBlob(rawBlob, settings, setProgress);
      setPolishedBlob(out);
      onFeedback(`EFADO AI Polish (${settings.level}) complete! Preview or send now.`);
    } catch (err: any) {
      onFeedback(err?.message || 'Could not polish video on this device.');
    } finally {
      setPolishing(false);
    }
  };

  const handleSendChosen = async (usePolished: boolean) => {
    if (!rawBlob) return;
    setSending(true);
    try {
      let finalBlob = rawBlob;
      if (usePolished) {
        if (mediaKind === 'photo') {
          const dataUrl = polishedPhotoUrl || (await polishPhotoToDataUrl(rawPreviewUrl, settings));
          const res = await fetch(dataUrl);
          finalBlob = await res.blob();
        } else {
          finalBlob = polishedBlob || (await polishVideoBlob(rawBlob, settings, setProgress));
        }
      }
      await onSend(finalBlob, usePolished, settings.level);
      onClose();
    } catch (err: any) {
      onFeedback(err?.message || 'Could not send media.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white text-slate-900 shadow-2xl border border-emerald-200 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-3.5 bg-gradient-to-r from-[#0A4D2E] to-[#0A1D4E] text-white flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{mediaKind === 'photo' ? 'EFADO AI Photo Polish' : 'EFADO AI Video Polish'}</span>
            </h3>
            <p className="text-[10px] text-emerald-100">
              Colour · Brightness · Skin Smooth · Noise Reduce · Stabilize · Voice Clarity
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {/* Interactive Before / After Preview */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video shadow-md">
            {mediaKind === 'photo' ? (
              <>
                <img src={rawPreviewUrl} alt="Original" className="absolute inset-0 w-full h-full object-contain bg-black" />
                <img
                  src={polishedPhotoUrl || rawPreviewUrl}
                  alt="Polished"
                  className="absolute inset-0 w-full h-full object-contain bg-black"
                  style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
                />
              </>
            ) : (
              <>
                <video src={rawPreviewUrl} controls className="w-full h-full object-contain bg-black" style={{ filter: 'none' }} />
                <div
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
                >
                  <video
                    src={rawPreviewUrl}
                    muted
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-contain"
                    style={{ filter: liveFilter }}
                  />
                </div>
              </>
            )}
            <div className="absolute inset-y-0 w-0.5 bg-amber-300 pointer-events-none" style={{ left: `${splitPct}%` }} />
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-bold">
              Before
            </span>
            <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
              After · EFADO AI
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-semibold text-slate-600">
              <span>Slide to compare Before / After</span>
              <span className="tabular-nums">{splitPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={splitPct}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              className="w-full accent-[#0A4D2E]"
            />
          </div>

          {/* Polish Level */}
          <div className="grid grid-cols-3 gap-2">
            {(['natural', 'beautiful', 'premium'] as BeautyLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  onChangeSettings(applyBeautyLevelPreset(settings, lvl));
                  setPolishedBlob(null);
                }}
                className={`py-2 rounded-xl font-bold capitalize cursor-pointer border ${
                  settings.level === lvl
                    ? 'bg-[#0A4D2E] text-amber-300 border-[#0A4D2E]'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-emerald-50'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {mediaKind === 'video' && (
            <div className="space-y-2">
              <button
                type="button"
                disabled={polishing}
                onClick={() => void handleRunVideoPolish()}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#0A4D2E] to-[#1E7A46] text-amber-300 font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {polishing ? <Loader2 className="w-4 h-4 animate-spin" /> : polishedBlob ? <CheckCircle2 className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                <span>
                  {polishing
                    ? `Polishing on your device... ${progress}%`
                    : polishedBlob
                      ? 'Video Polished! Ready to Send'
                      : 'Polish with EFADO AI'}
                </span>
              </button>
              {polishing && (
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full bg-[#1E7A46] transition-all" style={{ width: `${progress}%` }} />
                </div>
              )}
            </div>
          )}

          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            Natural, fresh look with zero identity change. Processed 100% locally on your phone.
          </p>
        </div>

        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex gap-2">
          <button
            type="button"
            disabled={sending || polishing}
            onClick={() => void handleSendChosen(false)}
            className="flex-1 py-2.5 rounded-xl bg-slate-200 text-slate-900 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            Send Original
          </button>
          <button
            type="button"
            disabled={sending || polishing}
            onClick={() => void handleSendChosen(true)}
            className="flex-1 py-2.5 rounded-xl bg-[#0A4D2E] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{sending ? 'Sending...' : 'Send Polished'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
