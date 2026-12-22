/**
 * Real client-side Voice Polish DSP engine (Web Audio OfflineAudioContext).
 * Applies:
 *  - 85 Hz high-pass filter (cuts rumble, wind & AC hum)
 *  - Soft noise-floor gate (reduces background hiss between spoken phrases)
 *  - 3.2 kHz presence peaking EQ (+3.5 dB for crisp vocal clarity)
 *  - Dynamics compression (threshold -24 dB, ratio 4:1)
 *  - Peak normalization to -1 dBFS
 * Outputs a valid 16-bit PCM WAV Blob ready to upload and play on any device.
 */

function encodeWavPcm16(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels || 1);
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, channels[ch][i] || 0));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

function applySoftNoiseGate(buffer: AudioBuffer) {
  const gateThreshold = 0.012; // ~ -38 dBFS
  const attenuation = 0.22;
  const attackSamples = Math.max(1, Math.floor(buffer.sampleRate * 0.008));
  const releaseSamples = Math.max(1, Math.floor(buffer.sampleRate * 0.06));

  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    let env = 0;
    let gain = 1;
    for (let i = 0; i < data.length; i++) {
      const abs = Math.abs(data[i]);
      const coeff = abs > env ? 1 / attackSamples : 1 / releaseSamples;
      env += (abs - env) * coeff;
      const targetGain = env < gateThreshold ? attenuation : 1;
      gain += (targetGain - gain) * 0.02;
      data[i] *= gain;
    }
  }
}

function normalizeToMinusOneDb(buffer: AudioBuffer) {
  let peak = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
  }
  if (peak <= 0.0001) return;
  const targetPeak = Math.pow(10, -1 / 20); // -1 dBFS ≈ 0.891
  const scale = Math.min(6, targetPeak / peak);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.max(-1, Math.min(1, data[i] * scale));
    }
  }
}

export interface PolishedVoiceResult {
  blob: Blob;
  mimeType: string;
  fileName: string;
  polished: boolean;
}

export async function polishVoiceBlob(rawBlob: Blob, originalFileName?: string): Promise<PolishedVoiceResult> {
  const baseName = (originalFileName || `voice-${Date.now()}`).replace(/\.[^.]+$/, '');
  const AudioCtx =
    typeof window !== 'undefined'
      ? (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)
      : null;

  if (!AudioCtx || typeof OfflineAudioContext === 'undefined') {
    throw new Error('Voice polish audio processing is not supported on this browser.');
  }

  const arrayBuffer = await rawBlob.arrayBuffer();
  const decodeCtx = new AudioCtx();
  let decoded: AudioBuffer;
  try {
    decoded = await decodeCtx.decodeAudioData(arrayBuffer.slice(0));
  } finally {
    await decodeCtx.close().catch(() => {});
  }

  const channels = Math.min(2, decoded.numberOfChannels || 1);
  const sampleRate = decoded.sampleRate || 48000;
  const offline = new OfflineAudioContext(channels, decoded.length, sampleRate);

  const source = offline.createBufferSource();
  source.buffer = decoded;

  // 1. High-pass filter at 85 Hz to remove rumble & wind
  const highPass = offline.createBiquadFilter();
  highPass.type = 'highpass';
  highPass.frequency.value = 85;
  highPass.Q.value = 0.707;

  // 2. Presence peaking EQ at 3.2 kHz (+3.5 dB) for clear speech
  const presenceEq = offline.createBiquadFilter();
  presenceEq.type = 'peaking';
  presenceEq.frequency.value = 3200;
  presenceEq.Q.value = 1.1;
  presenceEq.gain.value = 3.5;

  // 3. Soft low-pass at 12 kHz to reduce high hiss
  const lowPass = offline.createBiquadFilter();
  lowPass.type = 'lowpass';
  lowPass.frequency.value = 12000;
  lowPass.Q.value = 0.707;

  // 4. Dynamics compressor (-24 dB threshold, 4:1 ratio)
  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.value = -24;
  compressor.knee.value = 18;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.005;
  compressor.release.value = 0.12;

  source.connect(highPass);
  highPass.connect(presenceEq);
  presenceEq.connect(lowPass);
  lowPass.connect(compressor);
  compressor.connect(offline.destination);

  source.start(0);
  const rendered = await offline.startRendering();

  applySoftNoiseGate(rendered);
  normalizeToMinusOneDb(rendered);

  const wavBlob = encodeWavPcm16(rendered);
  return {
    blob: wavBlob,
    mimeType: 'audio/wav',
    fileName: `${baseName}-polished.wav`,
    polished: true,
  };
}
