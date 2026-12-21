export type BeautyLevel = 'natural' | 'beautiful' | 'premium';
export type BeautyBgMode = 'none' | 'blur' | 'efado_office' | 'lagos' | 'custom';

export interface BeautySettings {
  enabled: boolean;
  level: BeautyLevel;
  beautyStrength: number; // 0..100
  skinSmooth: number; // 0..100
  brightness: number; // 0..100 (50 = neutral)
  colorEnhance: number; // 0..100
  eyeBright: number; // 0..100
  teethWhite: number; // 0..100
  noiseReduce: boolean;
  stabilizeShake: boolean;
  voiceClarity: boolean;
  backgroundMode: BeautyBgMode;
  customBgDataUrl?: string;
  autoOptimizeLowEnd: boolean;
}

export const BEAUTY_SETTINGS_STORAGE_KEY = 'efado_ai_beauty_settings_v1';

export const BEAUTY_LEVEL_PRESETS: Record<BeautyLevel, Omit<BeautySettings, 'enabled' | 'backgroundMode' | 'customBgDataUrl' | 'autoOptimizeLowEnd'>> = {
  natural: {
    level: 'natural',
    beautyStrength: 35,
    skinSmooth: 28,
    brightness: 55,
    colorEnhance: 32,
    eyeBright: 24,
    teethWhite: 20,
    noiseReduce: true,
    stabilizeShake: true,
    voiceClarity: true,
  },
  beautiful: {
    level: 'beautiful',
    beautyStrength: 62,
    skinSmooth: 56,
    brightness: 61,
    colorEnhance: 54,
    eyeBright: 48,
    teethWhite: 44,
    noiseReduce: true,
    stabilizeShake: true,
    voiceClarity: true,
  },
  premium: {
    level: 'premium',
    beautyStrength: 86,
    skinSmooth: 78,
    brightness: 66,
    colorEnhance: 72,
    eyeBright: 70,
    teethWhite: 68,
    noiseReduce: true,
    stabilizeShake: true,
    voiceClarity: true,
  },
};

export const DEFAULT_BEAUTY_SETTINGS: BeautySettings = {
  enabled: true,
  ...BEAUTY_LEVEL_PRESETS.natural,
  backgroundMode: 'none',
  customBgDataUrl: '',
  autoOptimizeLowEnd: true,
};

export function loadBeautySettings(): BeautySettings {
  try {
    const raw = localStorage.getItem(BEAUTY_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BEAUTY_SETTINGS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_BEAUTY_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_BEAUTY_SETTINGS };
  }
}

export function saveBeautySettings(settings: BeautySettings): void {
  try {
    localStorage.setItem(BEAUTY_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function applyBeautyLevelPreset(current: BeautySettings, level: BeautyLevel): BeautySettings {
  return {
    ...current,
    ...BEAUTY_LEVEL_PRESETS[level],
    enabled: true,
    level,
  };
}

export function buildCssFilterString(settings: BeautySettings, lowPower = false): string {
  if (!settings.enabled) return 'none';
  const k = Math.max(0.15, Math.min(1.2, settings.beautyStrength / 100 + 0.15));
  const brightDelta = ((settings.brightness - 50) / 50) * 0.22;
  const brightness = Math.max(0.85, Math.min(1.28, 1 + brightDelta + k * 0.04));
  const contrast = Math.max(0.95, Math.min(1.16, 1 + (settings.colorEnhance / 100) * 0.09 + (settings.teethWhite / 100) * 0.03));
  const saturate = Math.max(0.95, Math.min(1.32, 1 + (settings.colorEnhance / 100) * 0.22));
  const sepia = lowPower ? 0.02 : 0.04;
  return `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${saturate.toFixed(3)}) sepia(${sepia.toFixed(2)})`;
}

function drawVirtualBackground(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  w: number,
  h: number,
  settings: BeautySettings,
  customBgImg: HTMLImageElement | null
) {
  if (settings.backgroundMode === 'blur') {
    ctx.save();
    ctx.filter = 'blur(12px) brightness(0.92)';
    ctx.drawImage(source, -12, -12, w + 24, h + 24);
    ctx.restore();
    return;
  }

  if (settings.backgroundMode === 'efado_office') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#06281F');
    grad.addColorStop(0.55, '#0A4D2E');
    grad.addColorStop(1, '#0A1D4E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle studio light arcs & architectural panels
    ctx.fillStyle = 'rgba(212,160,23,0.14)';
    ctx.beginPath();
    ctx.arc(w * 0.85, h * 0.2, Math.max(w, h) * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = Math.max(1, w * 0.004);
    for (let i = 1; i <= 4; i++) {
      const x = (w / 5) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(253,224,71,0.75)';
    ctx.font = `800 ${Math.max(11, Math.round(w * 0.032))}px system-ui, sans-serif`;
    ctx.fillText('EFADO STUDIO', Math.round(w * 0.04), Math.round(h * 0.1));
    return;
  }

  if (settings.backgroundMode === 'lagos') {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#061326');
    sky.addColorStop(0.55, '#0A2540');
    sky.addColorStop(0.85, '#1E3A5F');
    sky.addColorStop(1, '#B45309');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stylized skyline silhouette
    ctx.fillStyle = 'rgba(5, 10, 22, 0.78)';
    const bars = [
      [0.02, 0.45, 0.08],
      [0.11, 0.36, 0.07],
      [0.19, 0.52, 0.09],
      [0.68, 0.42, 0.08],
      [0.77, 0.3, 0.09],
      [0.87, 0.46, 0.11],
    ];
    for (const [bx, by, bw] of bars) {
      ctx.fillRect(w * bx, h * by, w * bw, h * (1 - by));
    }

    // Warm city bokeh dots
    ctx.fillStyle = 'rgba(253,224,71,0.5)';
    for (let i = 0; i < 14; i++) {
      const gx = ((i * 73) % 100) / 100;
      const gy = 0.58 + (((i * 29) % 32) / 100);
      ctx.beginPath();
      ctx.arc(w * gx, h * gy, Math.max(1.5, w * 0.006), 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (settings.backgroundMode === 'custom' && customBgImg && customBgImg.complete && customBgImg.naturalWidth > 0) {
    ctx.drawImage(customBgImg, 0, 0, w, h);
    return;
  }

  // fallback blur
  ctx.save();
  ctx.filter = 'blur(8px)';
  ctx.drawImage(source, 0, 0, w, h);
  ctx.restore();
}

export function applyBeautyToCanvasFrame(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  w: number,
  h: number,
  settings: BeautySettings,
  opts: {
    lowPower?: boolean;
    customBgImg?: HTMLImageElement | null;
    mirror?: boolean;
    shakePhase?: number;
  } = {}
): void {
  const { lowPower = false, customBgImg = null, mirror = false } = opts;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }

  if (!settings.enabled) {
    ctx.drawImage(source, 0, 0, w, h);
    ctx.restore();
    return;
  }

  // Stabilize shake: slight steady crop zoom absorbs edge jitter
  const zoom = settings.stabilizeShake ? 1.06 : 1.0;
  const dw = w * zoom;
  const dh = h * zoom;
  const dx = (w - dw) / 2;
  const dy = (h - dh) / 2;

  const filterStr = buildCssFilterString(settings, lowPower);

  // Virtual Background / Blur Portrait Mode
  if (settings.backgroundMode !== 'none' && !lowPower) {
    drawVirtualBackground(ctx, source, w, h, settings, customBgImg);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.54, w * 0.36, h * 0.45, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = filterStr;
    ctx.drawImage(source, dx, dy, dw, dh);
    ctx.restore();
  } else {
    ctx.save();
    ctx.filter = filterStr;
    ctx.drawImage(source, dx, dy, dw, dh);
    ctx.restore();
  }

  // Skin Smooth + Blemish Softening (gentle soft-light blur composite — preserves natural identity)
  const smoothAlpha = Math.min(0.42, (settings.skinSmooth / 100) * (settings.beautyStrength / 100) * 0.46);
  if (smoothAlpha > 0.04 && !lowPower) {
    const blurPx = settings.noiseReduce ? 4.5 : 3.2;
    ctx.save();
    ctx.globalAlpha = smoothAlpha;
    ctx.globalCompositeOperation = 'soft-light';
    ctx.filter = `blur(${blurPx}px) brightness(1.06)`;
    ctx.drawImage(source, dx, dy, dw, dh);
    ctx.restore();

    // Subtle veil for blemish reduction without washing out eyes/hair
    ctx.save();
    ctx.globalAlpha = smoothAlpha * 0.38;
    ctx.globalCompositeOperation = 'screen';
    ctx.filter = `blur(${(blurPx * 0.8).toFixed(1)}px)`;
    ctx.drawImage(source, dx, dy, dw, dh);
    ctx.restore();
  }

  // Fresh glowing lift (Eye Bright & Teeth White / natural studio fill light)
  const glowAlpha = Math.min(0.18, ((settings.eyeBright + settings.teethWhite) / 200) * 0.16);
  if (glowAlpha > 0.02) {
    const fill = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.05, w * 0.5, h * 0.45, Math.max(w, h) * 0.52);
    fill.addColorStop(0, `rgba(255, 250, 240, ${glowAlpha.toFixed(3)})`);
    fill.addColorStop(0.65, `rgba(255, 244, 224, ${(glowAlpha * 0.3).toFixed(3)})`);
    fill.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Subtle warm edge vignette to make face pop cleanly
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,20,16,0.16)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

export function createVoiceClarityAudioStream(
  rawStream: MediaStream,
  enabled: boolean
): { audioTrack: MediaStreamTrack | null; cleanup: () => void } {
  const rawTrack = rawStream.getAudioTracks()[0];
  if (!rawTrack) return { audioTrack: null, cleanup: () => {} };
  if (!enabled || typeof window === 'undefined') {
    return { audioTrack: rawTrack, cleanup: () => {} };
  }
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return { audioTrack: rawTrack, cleanup: () => {} };
    const ac = new AudioCtx();
    const src = ac.createMediaStreamSource(new MediaStream([rawTrack]));

    const highpass = ac.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 110; // cuts wind/fan rumble

    const clarity = ac.createBiquadFilter();
    clarity.type = 'peaking';
    clarity.frequency.value = 2800; // crisp vocal presence
    clarity.Q.value = 1.1;
    clarity.gain.value = 3.2;

    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -24;
    comp.ratio.value = 3.2;

    const dest = ac.createMediaStreamDestination();
    src.connect(highpass);
    highpass.connect(clarity);
    clarity.connect(comp);
    comp.connect(dest);

    const processedTrack = dest.stream.getAudioTracks()[0] || rawTrack;
    return {
      audioTrack: processedTrack,
      cleanup: () => {
        try { ac.close(); } catch {}
      },
    };
  } catch {
    return { audioTrack: rawTrack, cleanup: () => {} };
  }
}

export async function startRealtimeBeautyStream(
  sourceStream: MediaStream,
  getSettings: () => BeautySettings,
  opts: { lowData?: boolean; mirror?: boolean } = {}
): Promise<{
  stream: MediaStream;
  stop: () => void;
  getStats: () => { avgMs: number; throttled: boolean; fps: number };
}> {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.srcObject = sourceStream;
  await video.play().catch(() => {});

  const w = opts.lowData ? 426 : 640;
  const h = opts.lowData ? 240 : 480;
  const fps = opts.lowData ? 15 : 24;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { alpha: false });

  let customBgImg: HTMLImageElement | null = null;
  let lastCustomUrl = '';
  let stopped = false;
  let rafId = 0;
  let lastDraw = 0;
  let avgMs = 4;
  let throttled = false;

  const frameIntervalMs = Math.floor(1000 / fps);

  const loop = (now: number) => {
    if (stopped) return;
    if (ctx && video.readyState >= 2 && now - lastDraw >= frameIntervalMs) {
      lastDraw = now;
      const t0 = performance.now();
      const s = getSettings();

      if (s.customBgDataUrl && s.customBgDataUrl !== lastCustomUrl) {
        lastCustomUrl = s.customBgDataUrl;
        const img = new Image();
        img.src = s.customBgDataUrl;
        customBgImg = img;
      }

      const useLowPower = Boolean(s.autoOptimizeLowEnd && (throttled || avgMs > 42));
      applyBeautyToCanvasFrame(ctx, video, w, h, s, {
        lowPower: useLowPower,
        customBgImg,
        mirror: opts.mirror,
      });

      const dt = performance.now() - t0;
      avgMs = avgMs * 0.8 + dt * 0.2;
      if (s.autoOptimizeLowEnd && avgMs > 55) throttled = true;
      else if (avgMs < 25) throttled = false;
    }
    rafId = window.requestAnimationFrame(loop);
  };
  rafId = window.requestAnimationFrame(loop);

  const canvasStream = canvas.captureStream(fps);
  const { audioTrack, cleanup: cleanupAudio } = createVoiceClarityAudioStream(
    sourceStream,
    getSettings().voiceClarity
  );

  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
  if (audioTrack) combinedTracks.push(audioTrack);
  const outStream = new MediaStream(combinedTracks);

  return {
    stream: outStream,
    stop: () => {
      stopped = true;
      window.cancelAnimationFrame(rafId);
      canvasStream.getTracks().forEach((t) => t.stop());
      cleanupAudio();
      video.srcObject = null;
    },
    getStats: () => ({ avgMs: Math.round(avgMs), throttled, fps }),
  };
}

export async function polishPhotoToDataUrl(
  src: string | File | Blob,
  settings: BeautySettings
): Promise<string> {
  const url = typeof src === 'string' ? src : URL.createObjectURL(src);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Could not load photo for polish.'));
      i.src = url;
    });

    const maxDim = 1280;
    let w = img.naturalWidth || 800;
    let h = img.naturalHeight || 800;
    if (Math.max(w, h) > maxDim) {
      const ratio = maxDim / Math.max(w, h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable.');

    let customBgImg: HTMLImageElement | null = null;
    if (settings.backgroundMode === 'custom' && settings.customBgDataUrl) {
      customBgImg = new Image();
      customBgImg.src = settings.customBgDataUrl;
    }

    applyBeautyToCanvasFrame(ctx, img, w, h, settings, { lowPower: false, customBgImg });
    return canvas.toDataURL('image/jpeg', 0.9);
  } finally {
    if (typeof src !== 'string') URL.revokeObjectURL(url);
  }
}

export async function polishVideoBlob(
  blob: Blob,
  settings: BeautySettings,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  const url = URL.createObjectURL(blob);
  const video = document.createElement('video');
  video.src = url;
  video.muted = false;
  video.playsInline = true;

  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Could not read video for AI Polish.'));
    });

    const rawW = video.videoWidth || 480;
    const rawH = video.videoHeight || 480;
    const maxW = 640;
    const scale = rawW > maxW ? maxW / rawW : 1;
    const w = Math.round(rawW * scale);
    const h = Math.round(rawH * scale);

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return blob;

    let customBgImg: HTMLImageElement | null = null;
    if (settings.backgroundMode === 'custom' && settings.customBgDataUrl) {
      customBgImg = new Image();
      customBgImg.src = settings.customBgDataUrl;
    }

    const canvasStream = canvas.captureStream(24);
    const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

    // Preserve audio track if supported by browser captureStream
    const vidStream = (video as any).captureStream?.() || (video as any).mozCaptureStream?.();
    if (vidStream && vidStream.getAudioTracks().length > 0) {
      const { audioTrack } = createVoiceClarityAudioStream(vidStream, settings.voiceClarity);
      if (audioTrack) tracks.push(audioTrack);
    }

    const combined = new MediaStream(tracks);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
      ? 'video/webm;codecs=vp8,opus'
      : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : '';

    const chunks: BlobPart[] = [];
    const mr = mimeType ? new MediaRecorder(combined, { mimeType }) : new MediaRecorder(combined);
    mr.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const done = new Promise<Blob>((resolve) => {
      mr.onstop = () => resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
    });

    mr.start(250);
    await video.play();

    const duration = Math.max(0.5, video.duration || 1);
    const draw = () => {
      if (video.paused || video.ended) return;
      applyBeautyToCanvasFrame(ctx, video, w, h, settings, { customBgImg });
      onProgress?.(Math.min(99, Math.round((video.currentTime / duration) * 100)));
      window.requestAnimationFrame(draw);
    };
    window.requestAnimationFrame(draw);

    await new Promise<void>((resolve) => {
      video.onended = () => resolve();
      window.setTimeout(resolve, Math.min(62000, duration * 1000 + 800));
    });

    mr.stop();
    const out = await done;
    onProgress?.(100);
    return out.size > 0 ? out : blob;
  } finally {
    video.pause();
    video.src = '';
    URL.revokeObjectURL(url);
  }
}
