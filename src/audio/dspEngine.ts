import { EQ_BANDS } from '../data/catalog';

export class RudboiDspEngine {
  private ctx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private bassBoostNode: BiquadFilterNode | null = null;
  private djFilterNode: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayWet: GainNode | null = null;
  private pannerNode: StereoPannerNode | null = null;
  private masterGain: GainNode | null = null;
  public analyser: AnalyserNode | null = null;

  private panTimer: number | null = null;
  private panPhase = 0;
  private crackleNode: AudioBufferSourceNode | null = null;
  private crackleGain: GainNode | null = null;

  private attachedElement: HTMLMediaElement | null = null;

  public ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public attachMediaElement(el: HTMLMediaElement) {
    if (this.attachedElement === el && this.sourceNode) return;
    const ctx = this.ensureContext();
    this.attachedElement = el;
    this.sourceNode = ctx.createMediaElementSource(el);

    this.eqFilters = EQ_BANDS.map((freq, idx) => {
      const filter = ctx.createBiquadFilter();
      filter.type = idx === 0 ? 'lowshelf' : idx === EQ_BANDS.length - 1 ? 'highshelf' : 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1.2;
      filter.gain.value = 0;
      return filter;
    });

    this.bassBoostNode = ctx.createBiquadFilter();
    this.bassBoostNode.type = 'lowshelf';
    this.bassBoostNode.frequency.value = 95;
    this.bassBoostNode.gain.value = 0;

    this.djFilterNode = ctx.createBiquadFilter();
    this.djFilterNode.type = 'lowpass';
    this.djFilterNode.frequency.value = 20000;
    this.djFilterNode.Q.value = 1.4;

    this.delayNode = ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.28;
    this.delayFeedback = ctx.createGain();
    this.delayFeedback.gain.value = 0.35;
    this.delayWet = ctx.createGain();
    this.delayWet.gain.value = 0;

    this.pannerNode = ctx.createStereoPanner();
    this.pannerNode.pan.value = 0;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 1.0;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.82;

    // Chain: source -> EQ[0..9] -> bassBoost -> djFilter -> panner -> masterGain -> analyser -> destination
    let node: AudioNode = this.sourceNode;
    for (const eq of this.eqFilters) {
      node.connect(eq);
      node = eq;
    }
    node.connect(this.bassBoostNode);
    this.bassBoostNode.connect(this.djFilterNode);

    // Dry path
    this.djFilterNode.connect(this.pannerNode);

    // Wet echo send
    this.djFilterNode.connect(this.delayNode);
    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.delayWet);
    this.delayWet.connect(this.pannerNode);

    this.pannerNode.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);
  }

  public set8dOrbit(enabled: boolean) {
    if (this.panTimer !== null) {
      window.clearInterval(this.panTimer);
      this.panTimer = null;
    }
    if (!this.ctx || !this.pannerNode) return;
    if (!enabled) {
      this.pannerNode.pan.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      return;
    }
    this.panTimer = window.setInterval(() => {
      if (!this.ctx || !this.pannerNode) return;
      this.panPhase += 0.08;
      this.pannerNode.pan.setTargetAtTime(Math.sin(this.panPhase) * 0.85, this.ctx.currentTime, 0.05);
    }, 50);
  }

  public setVinylCrackle(enabled: boolean) {
    const ctx = this.ensureContext();
    if (!enabled) {
      if (this.crackleGain) {
        this.crackleGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      }
      return;
    }
    if (!this.crackleNode) {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        // Warm dust pops + soft floor noise
        data[i] = Math.random() < 0.0025 ? (Math.random() * 2 - 1) * 0.75 : (Math.random() * 2 - 1) * 0.025;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800;
      bp.Q.value = 0.7;

      const g = ctx.createGain();
      g.gain.value = 0.14;
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start();
      this.crackleNode = src;
      this.crackleGain = g;
    } else if (this.crackleGain) {
      this.crackleGain.gain.setTargetAtTime(0.14, ctx.currentTime, 0.08);
    }
  }

  public playAirhorn() {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    [392, 493.88, 587.33].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 1.03, now + 0.08);
      osc.frequency.linearRampToValueAtTime(freq * 0.98, now + 0.42);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    });
  }

  public playBassDrop() {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.65);
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  public playPullUpRewind(el: HTMLMediaElement | null) {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(1100, now + 0.28);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
    if (el) {
      el.currentTime = Math.max(0, el.currentTime - 8);
    }
  }

  public setEqGains(gains: number[]) {
    if (!this.ctx) return;
    this.eqFilters.forEach((f, idx) => {
      const target = gains[idx] ?? 0;
      f.gain.setTargetAtTime(target, this.ctx!.currentTime, 0.03);
    });
  }

  public setBassBoost(amountDb: number) {
    if (!this.ctx || !this.bassBoostNode) return;
    this.bassBoostNode.gain.setTargetAtTime(amountDb, this.ctx.currentTime, 0.04);
  }

  /**
   * Sweep from -1 (deep lowpass) to 0 (bypass) to +1 (highpass)
   */
  public setDjFilterSweep(value: number) {
    if (!this.ctx || !this.djFilterNode) return;
    const now = this.ctx.currentTime;
    if (Math.abs(value) < 0.05) {
      this.djFilterNode.type = 'lowpass';
      this.djFilterNode.frequency.setTargetAtTime(20000, now, 0.03);
      this.djFilterNode.Q.setTargetAtTime(0.7, now, 0.03);
    } else if (value < 0) {
      this.djFilterNode.type = 'lowpass';
      const norm = 1 + value;
      const freq = 220 * Math.pow(65, norm);
      this.djFilterNode.frequency.setTargetAtTime(freq, now, 0.03);
      this.djFilterNode.Q.setTargetAtTime(3.2, now, 0.03);
    } else {
      this.djFilterNode.type = 'highpass';
      const freq = 40 * Math.pow(105, value);
      this.djFilterNode.frequency.setTargetAtTime(freq, now, 0.03);
      this.djFilterNode.Q.setTargetAtTime(3.2, now, 0.03);
    }
  }

  public setEchoWet(wet: number) {
    if (!this.ctx || !this.delayWet) return;
    this.delayWet.gain.setTargetAtTime(Math.max(0, Math.min(0.65, wet)), this.ctx.currentTime, 0.04);
  }

  public setMasterGain(vol: number) {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime, 0.03);
  }

  public playScratchBlip(velocity: number) {
    try {
      const ctx = this.ensureContext();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const base = 180 + Math.min(480, Math.abs(velocity) * 28);
      osc.frequency.setValueAtTime(base, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(95, ctx.currentTime + 0.055);
      g.gain.setValueAtTime(0.06, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.065);
    } catch {
      // Ignore if audio context not unlocked yet
    }
  }

  public getFrequencyData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(64);
    const arr = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(arr);
    return arr;
  }
}

export const dspEngine = new RudboiDspEngine();
