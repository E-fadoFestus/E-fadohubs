// Procedural Hydrophone & Oceanic Synthesizer for Deep Sea Jet
// Faithful 1:1 acoustic emulation of authentic Efado / Crash game sound synthesis
// Built on the standard Web Audio API with zero external assets

class HydrophoneSoundSystem {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  // Real Efado Engine Synthesis Nodes
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private turbineWhineOsc: OscillatorNode | null = null;
  private turbineGain: GainNode | null = null;
  private propLfo: OscillatorNode | null = null;
  private propLfoGain: GainNode | null = null;
  private engineMasterGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;

  // Aerodynamic Wind / Hydrodynamic Flow Node
  private windNode: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;

  private isEngineRunning: boolean = false;
  private lastMilestonePassed: number = 1;
  private engineStopTimeout: ReturnType<typeof setTimeout> | null = null;
  private pendingTimers: Set<ReturnType<typeof setTimeout>> = new Set();
  private activeOneShotNodes: Set<{ stop?: () => void; disconnect: () => void }> = new Set();

  private initCtx() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private trackTimeout(fn: () => void, ms: number) {
    const id = setTimeout(() => {
      this.pendingTimers.delete(id);
      fn();
    }, ms);
    this.pendingTimers.add(id);
    return id;
  }

  private trackOneShot(source: OscillatorNode | AudioBufferSourceNode, gain: GainNode) {
    const wrappedSource = {
      stop: () => {
        try { source.stop(); } catch {}
      },
      disconnect: () => {
        try { source.disconnect(); } catch {}
        try { gain.disconnect(); } catch {}
      }
    };
    this.activeOneShotNodes.add(wrappedSource);
    source.onended = () => {
      wrappedSource.disconnect();
      this.activeOneShotNodes.delete(wrappedSource);
    };
  }

  private safeStopAndDisconnectNode(node: any) {
    if (!node) return;
    try {
      if (typeof node.stop === 'function') {
        node.stop();
      }
    } catch {}
    try {
      if (typeof node.disconnect === 'function') {
        node.disconnect();
      }
    } catch {}
  }

  /**
   * Synchronously captures and clears all active engine node pointers so a new
   * engine start can never collide with a fading/stopping prior engine instance.
   */
  private takeEngineNodes() {
    const nodes = {
      osc1: this.engineOsc1,
      osc2: this.engineOsc2,
      turbine: this.turbineWhineOsc,
      turbineGain: this.turbineGain,
      lfo: this.propLfo,
      lfoGain: this.propLfoGain,
      filter: this.engineFilter,
      masterGain: this.engineMasterGain,
      wind: this.windNode,
      windFilter: this.windFilter,
      windGain: this.windGain,
    };

    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.turbineWhineOsc = null;
    this.turbineGain = null;
    this.propLfo = null;
    this.propLfoGain = null;
    this.engineFilter = null;
    this.engineMasterGain = null;
    this.windNode = null;
    this.windFilter = null;
    this.windGain = null;
    this.isEngineRunning = false;

    return nodes;
  }

  private disposeEngineNodes(nodes: ReturnType<HydrophoneSoundSystem['takeEngineNodes']>) {
    this.safeStopAndDisconnectNode(nodes.osc1);
    this.safeStopAndDisconnectNode(nodes.osc2);
    this.safeStopAndDisconnectNode(nodes.turbine);
    this.safeStopAndDisconnectNode(nodes.turbineGain);
    this.safeStopAndDisconnectNode(nodes.lfo);
    this.safeStopAndDisconnectNode(nodes.lfoGain);
    this.safeStopAndDisconnectNode(nodes.filter);
    this.safeStopAndDisconnectNode(nodes.masterGain);
    this.safeStopAndDisconnectNode(nodes.wind);
    this.safeStopAndDisconnectNode(nodes.windFilter);
    this.safeStopAndDisconnectNode(nodes.windGain);
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopAllSounds();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  // Pre-dive countdown radar pulse
  public playSonarPing() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1480, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.35);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.trackOneShot(osc, gain);

      osc.start(now);
      osc.stop(now + 1.0);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  // Countdown second blip
  public playCountdownTick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.05);

      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.trackOneShot(osc, gain);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // ignore
    }
  }

  // Start authentic Efado dual-turbine & propeller drone (strictly single-instance)
  public startEngineSound(_initialMultiplier: number = 1.0) {
    // Always stop and dispose any existing engine chain BEFORE creating a new one
    this.stopEngineSound(true);
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      this.lastMilestonePassed = 1;

      // 1. Master Engine Gain (enveloping the startup rev)
      this.engineMasterGain = this.ctx.createGain();
      this.engineMasterGain.gain.setValueAtTime(0.001, now);
      // Smooth takeoff rev-up envelope (spools up into flight humming)
      this.engineMasterGain.gain.exponentialRampToValueAtTime(0.08, now + 0.4);

      // 2. Main Dual Sawtooth/Triangle Oscillators (Detuned Chorus Drone)
      const baseFreq = 98; // Low mechanical drone at 1.00x
      this.engineOsc1 = this.ctx.createOscillator();
      this.engineOsc2 = this.ctx.createOscillator();

      this.engineOsc1.type = 'sawtooth';
      this.engineOsc1.frequency.setValueAtTime(baseFreq, now);

      this.engineOsc2.type = 'triangle';
      this.engineOsc2.frequency.setValueAtTime(baseFreq * 1.012, now); // Detuned for mechanical thickness

      // 3. Lowpass acoustic filter with resonance to keep engine beefy yet piercing
      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.setValueAtTime(280, now);
      this.engineFilter.Q.setValueAtTime(3.2, now);

      // 4. Propeller / Rotor Blade Chopper (LFO Tremolo)
      this.propLfo = this.ctx.createOscillator();
      this.propLfo.type = 'sine';
      this.propLfo.frequency.setValueAtTime(14, now);

      this.propLfoGain = this.ctx.createGain();
      this.propLfoGain.gain.setValueAtTime(0.025, now);

      this.propLfo.connect(this.propLfoGain.gain);

      // 5. High-Pitched Turbine Whine (Jet Compressor Whistle)
      this.turbineWhineOsc = this.ctx.createOscillator();
      this.turbineWhineOsc.type = 'sine';
      this.turbineWhineOsc.frequency.setValueAtTime(baseFreq * 3.4, now);

      this.turbineGain = this.ctx.createGain();
      this.turbineGain.gain.setValueAtTime(0.015, now);
      this.turbineWhineOsc.connect(this.turbineGain);
      this.turbineGain.connect(this.engineMasterGain);

      // Route oscillators through filter and master gain
      this.engineOsc1.connect(this.engineFilter);
      this.engineOsc2.connect(this.engineFilter);
      this.engineFilter.connect(this.engineMasterGain);
      this.engineMasterGain.connect(this.ctx.destination);

      // 6. Aerodynamic Airflow / Fluid Wind Whoosh (Filtered Procedural Noise)
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5;
      }

      this.windNode = this.ctx.createBufferSource();
      this.windNode.buffer = noiseBuffer;
      this.windNode.loop = true;

      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.setValueAtTime(320, now);
      this.windFilter.Q.setValueAtTime(1.5, now);

      this.windGain = this.ctx.createGain();
      this.windGain.gain.setValueAtTime(0.02, now);

      this.windNode.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.ctx.destination);

      // Start all nodes
      this.engineOsc1.start(now);
      this.engineOsc2.start(now);
      this.turbineWhineOsc.start(now);
      this.propLfo.start(now);
      this.windNode.start(now);

      this.isEngineRunning = true;
    } catch (e) {
      console.warn('Audio engine start error:', e);
      this.stopEngineSound(true);
    }
  }

  // Continuous real Efado frequency escalation matching accelerating multiplier
  public updateEngineSound(multiplier: number) {
    if (this.isMuted || !this.isEngineRunning || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const safeMult = Math.max(1.0, multiplier);

      const baseFreq = 98 * Math.pow(safeMult, 0.44);
      const turbineFreq = baseFreq * 3.4;
      const filterCutoff = Math.min(2800, 280 + Math.pow(safeMult, 0.6) * 160);
      const propSpeed = Math.min(38, 14 + (safeMult - 1) * 2.6);

      if (this.engineOsc1) {
        this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
      }
      if (this.engineOsc2) {
        this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.012, now, 0.05);
      }
      if (this.turbineWhineOsc) {
        this.turbineWhineOsc.frequency.setTargetAtTime(turbineFreq, now, 0.05);
      }
      if (this.engineFilter) {
        this.engineFilter.frequency.setTargetAtTime(filterCutoff, now, 0.05);
      }
      if (this.propLfo) {
        this.propLfo.frequency.setTargetAtTime(propSpeed, now, 0.05);
      }

      if (this.windFilter) {
        this.windFilter.frequency.setTargetAtTime(Math.min(2400, 320 + safeMult * 90), now, 0.06);
      }
      if (this.windGain) {
        this.windGain.gain.setTargetAtTime(Math.min(0.07, 0.02 + Math.log10(safeMult) * 0.035), now, 0.06);
      }

      const currentInt = Math.floor(safeMult);
      const milestones = [2, 3, 5, 10, 20, 50, 100, 250, 500];
      if (milestones.includes(currentInt) && currentInt > this.lastMilestonePassed) {
        this.lastMilestonePassed = currentInt;
        this.playMilestonePing(currentInt);
      }
    } catch {
      // ignore
    }
  }

  // Milestone Tension Ping
  public playMilestonePing(milestone: number) {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(960 + Math.min(1000, milestone * 30), now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.18);

      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.trackOneShot(osc, gain);

      osc.start(now);
      osc.stop(now + 0.18);
    } catch {
      // ignore
    }
  }

  // Stop engine sound immediately or with smooth 50ms fadeout on captured local nodes
  public stopEngineSound(immediate: boolean = false) {
    if (this.engineStopTimeout) {
      clearTimeout(this.engineStopTimeout);
      this.engineStopTimeout = null;
    }

    const captured = this.takeEngineNodes();
    const hasAnyNode = Object.values(captured).some(Boolean);
    if (!hasAnyNode) return;

    if (immediate || !this.ctx) {
      this.disposeEngineNodes(captured);
      return;
    }

    try {
      const now = this.ctx.currentTime;
      if (captured.masterGain) {
        captured.masterGain.gain.setTargetAtTime(0.0001, now, 0.02);
      }
      if (captured.windGain) {
        captured.windGain.gain.setTargetAtTime(0.0001, now, 0.02);
      }

      this.engineStopTimeout = setTimeout(() => {
        this.engineStopTimeout = null;
        this.disposeEngineNodes(captured);
      }, 50);
    } catch {
      this.disposeEngineNodes(captured);
    }
  }

  // Stop ALL ongoing & scheduled sounds completely (called when user leaves the game)
  public stopAllSounds() {
    this.stopEngineSound(true);

    for (const t of this.pendingTimers) {
      clearTimeout(t);
    }
    this.pendingTimers.clear();

    for (const node of this.activeOneShotNodes) {
      try { node.stop?.(); } catch {}
      try { node.disconnect(); } catch {}
    }
    this.activeOneShotNodes.clear();
  }

  // Critical pressure warning klaxon
  public playPressureAlert() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(560, now);
      osc.frequency.setValueAtTime(440, now + 0.1);

      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.trackOneShot(osc, gain);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {
      console.warn('Audio alert error:', e);
    }
  }

  // Hull breach / Implosion crash ("Flew Away / Implosion")
  public playImplosionCrash() {
    this.stopEngineSound(true);
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;

      const whooshOsc = this.ctx.createOscillator();
      const whooshGain = this.ctx.createGain();
      whooshOsc.type = 'sawtooth';
      whooshOsc.frequency.setValueAtTime(260, now);
      whooshOsc.frequency.exponentialRampToValueAtTime(1400, now + 0.25);
      whooshOsc.frequency.exponentialRampToValueAtTime(80, now + 0.6);

      whooshGain.gain.setValueAtTime(0.25, now);
      whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      whooshOsc.connect(whooshGain);
      whooshGain.connect(this.ctx.destination);
      this.trackOneShot(whooshOsc, whooshGain);
      whooshOsc.start(now);
      whooshOsc.stop(now + 0.6);

      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(140, now);
      subOsc.frequency.exponentialRampToValueAtTime(22, now + 0.9);

      subGain.gain.setValueAtTime(0.45, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      subOsc.connect(subGain);
      subGain.connect(this.ctx.destination);
      this.trackOneShot(subOsc, subGain);
      subOsc.start(now);
      subOsc.stop(now + 1.2);

      const bufferSize = Math.floor(this.ctx.sampleRate * 0.7);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.15));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(500, now);
      filter.frequency.linearRampToValueAtTime(80, now + 0.7);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.35, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      this.trackOneShot(noise, noiseGain);

      noise.start(now);
    } catch (e) {
      console.warn('Audio crash error:', e);
    }
  }

  // Authentic Efado Golden Cashout Chime
  public playCashoutChime() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;

      const clickOsc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(2400, now);
      clickOsc.frequency.exponentialRampToValueAtTime(600, now + 0.03);

      clickGain.gain.setValueAtTime(0.3, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

      clickOsc.connect(clickGain);
      clickGain.connect(this.ctx.destination);
      this.trackOneShot(clickOsc, clickGain);
      clickOsc.start(now);
      clickOsc.stop(now + 0.03);

      const chordNotes = [1318.5, 1661.2, 1975.5, 2637.0];
      chordNotes.forEach((freq, idx) => {
        const noteTime = now + idx * 0.045;
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, noteTime);

        gain.gain.setValueAtTime(0.22, noteTime);
        gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.55);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        this.trackOneShot(osc, gain);

        osc.start(noteTime);
        osc.stop(noteTime + 0.55);
      });

      this.trackTimeout(() => {
        if (!this.ctx || this.isMuted) return;
        try {
          const t2 = this.ctx.currentTime;
          const shimmer = this.ctx.createOscillator();
          const sGain = this.ctx.createGain();
          shimmer.type = 'sine';
          shimmer.frequency.setValueAtTime(3135.9, t2);
          sGain.gain.setValueAtTime(0.12, t2);
          sGain.gain.exponentialRampToValueAtTime(0.001, t2 + 0.35);

          shimmer.connect(sGain);
          sGain.connect(this.ctx.destination);
          this.trackOneShot(shimmer, sGain);
          shimmer.start(t2);
          shimmer.stop(t2 + 0.35);
        } catch {}
      }, 120);
    } catch (e) {
      console.warn('Audio cashout error:', e);
    }
  }

  // Quick UI Button Click
  public playClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(950, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.035);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.trackOneShot(osc, gain);

      osc.start(now);
      osc.stop(now + 0.035);
    } catch {
      // ignore
    }
  }

  // Tactile chip stack drop sound
  public playChipAdd() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(700, now + 0.025);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      this.trackOneShot(osc, gain);

      osc.start(now);
      osc.stop(now + 0.025);
    } catch {
      // ignore
    }
  }
}

export const soundManager = new HydrophoneSoundSystem();
