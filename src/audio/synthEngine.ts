import { SynthPreset } from '../types/media';

const PRESET_CONFIGS: Record<
  SynthPreset,
  {
    rootMidi: number;
    scale: number[];
    chords: number[][];
    bassPattern: number[];
    kickPattern: number[];
    snarePattern: number[];
    hatSubdiv: number;
    leadWave: OscillatorType;
    padWave: OscillatorType;
  }
> = {
  afrobeats: {
    rootMidi: 54, // F#3
    scale: [0, 2, 3, 5, 7, 8, 10],
    chords: [
      [0, 3, 7, 10],
      [-2, 2, 5, 10],
      [-4, 0, 3, 7],
      [-5, -1, 2, 7],
    ],
    bassPattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0],
    kickPattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snarePattern: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0],
    hatSubdiv: 4,
    leadWave: 'triangle',
    padWave: 'sine',
  },
  amapiano: {
    rootMidi: 48, // C3
    scale: [0, 2, 3, 5, 7, 8, 10],
    chords: [
      [0, 3, 7, 10, 14],
      [-4, 0, 3, 7, 10],
      [-5, -2, 2, 5, 9],
      [-7, -4, 0, 3, 7],
    ],
    bassPattern: [1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0],
    kickPattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    hatSubdiv: 4,
    leadWave: 'sine',
    padWave: 'triangle',
  },
  drill: {
    rootMidi: 43, // G2
    scale: [0, 2, 3, 5, 7, 8, 11],
    chords: [
      [0, 3, 7],
      [-4, 0, 3],
      [-5, -1, 2],
      [0, 3, 7],
    ],
    bassPattern: [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1],
    kickPattern: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    hatSubdiv: 4,
    leadWave: 'sawtooth',
    padWave: 'triangle',
  },
  house: {
    rootMidi: 45, // A2
    scale: [0, 2, 3, 5, 7, 9, 10],
    chords: [
      [0, 3, 7, 10],
      [-2, 2, 5, 9],
      [-5, -2, 2, 5],
      [-4, 0, 3, 7],
    ],
    bassPattern: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1],
    kickPattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSubdiv: 4,
    leadWave: 'sawtooth',
    padWave: 'sawtooth',
  },
  lofi: {
    rootMidi: 50, // D3
    scale: [0, 2, 4, 7, 9, 11],
    chords: [
      [0, 4, 7, 11],
      [2, 5, 9, 12],
      [-3, 0, 4, 7],
      [-5, -1, 2, 7],
    ],
    bassPattern: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0],
    kickPattern: [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hatSubdiv: 2,
    leadWave: 'sine',
    padWave: 'sine',
  },
  anthem: {
    rootMidi: 52, // E3
    scale: [0, 2, 4, 5, 7, 9, 11],
    chords: [
      [0, 4, 7, 12],
      [-5, -1, 2, 7],
      [-3, 0, 4, 9],
      [-7, -3, 0, 4],
    ],
    bassPattern: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    kickPattern: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0],
    hatSubdiv: 4,
    leadWave: 'sawtooth',
    padWave: 'triangle',
  },
  acoustic: {
    rootMidi: 48, // C3
    scale: [0, 2, 4, 7, 9],
    chords: [
      [0, 4, 7, 12],
      [-5, -1, 2, 7],
      [-3, 0, 4, 7],
      [-7, -3, 0, 5],
    ],
    bassPattern: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    kickPattern: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    snarePattern: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    hatSubdiv: 2,
    leadWave: 'triangle',
    padWave: 'sine',
  },
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function encodeWav(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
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
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  writeStr(36, 'data');
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      let sample = channels[ch][i];
      if (sample > 1) sample = 1;
      else if (sample < -1) sample = -1;
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

const trackBlobCache = new Map<string, string>();
const trackRawBlobCache = new Map<string, Blob>();

export async function generateTrackAudioBlob(
  id: string,
  preset: SynthPreset,
  bpm: number,
  durationSec: number
): Promise<{ url: string; blob: Blob }> {
  const existingUrl = trackBlobCache.get(id);
  const existingBlob = trackRawBlobCache.get(id);
  if (existingUrl && existingBlob) {
    return { url: existingUrl, blob: existingBlob };
  }

  const sampleRate = 22050;
  const totalSamples = Math.floor(durationSec * sampleRate);
  const ctx = new OfflineAudioContext(2, totalSamples, sampleRate);
  const cfg = PRESET_CONFIGS[preset];

  const master = ctx.createGain();
  master.gain.value = 0.72;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -12;
  compressor.ratio.value = 4;
  master.connect(compressor);
  compressor.connect(ctx.destination);

  // Shared noise buffer for crisp hats & snares
  const noiseLen = Math.floor(sampleRate * 0.25);
  const noiseBuf = ctx.createBuffer(1, noiseLen, sampleRate);
  const noiseData = noiseBuf.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) {
    noiseData[i] = Math.random() * 2 - 1;
  }

  const stepSec = 60 / bpm / 4; // 16th note duration
  const totalSteps = Math.floor(durationSec / stepSec);

  for (let step = 0; step < totalSteps; step++) {
    const t = step * stepSec;
    const bar = Math.floor(step / 16);
    const stepInBar = step % 16;
    const chordIdx = bar % cfg.chords.length;
    const chord = cfg.chords[chordIdx];

    // Arrangement energy curve: intro -> groove -> chorus -> bridge -> outro
    const progress = t / durationSec;
    const isIntro = progress < 0.08;
    const isOutro = progress > 0.91;
    const isDrop = (progress >= 0.22 && progress <= 0.55) || (progress >= 0.65 && progress <= 0.9);

    // 1. Pad / Electric Piano Chords on beat 0 of every bar
    if (stepInBar === 0) {
      const barDur = stepSec * 16;
      chord.forEach((semi, voiceIdx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = cfg.padWave;
        osc.frequency.value = midiToFreq(cfg.rootMidi + 12 + semi);
        osc.detune.value = (voiceIdx % 2 === 0 ? 1 : -1) * 5;
        filter.type = 'lowpass';
        filter.frequency.value = isDrop ? 2400 : 1400;

        const amp = (isOutro ? 0.05 : 0.085) / chord.length;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(amp, t + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, Math.min(durationSec, t + barDur - 0.02));

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        osc.start(t);
        osc.stop(Math.min(durationSec, t + barDur));
      });
    }

    // 2. Kick Drum
    if (!isIntro && cfg.kickPattern[stepInBar]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(preset === 'amapiano' ? 120 : 145, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(isDrop ? 0.62 : 0.45, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.23);
    }

    // 3. Snare / Rimshot
    if (!isIntro && !isOutro && cfg.snarePattern[stepInBar]) {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = preset === 'afrobeats' ? 1750 : 2200;
      bp.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      nSrc.connect(bp);
      bp.connect(g);
      g.connect(master);
      nSrc.start(t);
      nSrc.stop(t + 0.12);
    }

    // 4. Crisp Shaker / Hi-hat
    if (step % (4 / cfg.hatSubdiv) === 0 && !isOutro) {
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6500;
      const g = ctx.createGain();
      const accent = stepInBar % 4 === 2 ? 0.11 : 0.055;
      g.gain.setValueAtTime(accent, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      nSrc.connect(hp);
      hp.connect(g);
      g.connect(master);
      nSrc.start(t);
      nSrc.stop(t + 0.05);
    }

    // 5. Sub / Log Drum Bassline
    if (!isIntro && cfg.bassPattern[stepInBar]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = preset === 'amapiano' ? 'triangle' : 'sine';
      const bassNote = cfg.rootMidi - 12 + chord[0];
      osc.frequency.setValueAtTime(midiToFreq(bassNote), t);
      if (preset === 'drill' && stepInBar >= 12) {
        osc.frequency.exponentialRampToValueAtTime(midiToFreq(bassNote + 7), t + stepSec * 1.4);
      }
      g.gain.setValueAtTime(isDrop ? 0.42 : 0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + stepSec * 1.8);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + stepSec * 1.9);
    }

    // 6. Melodic Pluck Hook during Chorus / Drop
    if (isDrop && (stepInBar % 3 === 0 || stepInBar === 14)) {
      const noteIdx = (step + bar * 2) % cfg.scale.length;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      osc.type = cfg.leadWave;
      osc.frequency.value = midiToFreq(cfg.rootMidi + 24 + cfg.scale[noteIdx]);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2800, t);
      lp.frequency.exponentialRampToValueAtTime(550, t + stepSec * 1.5);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + stepSec * 1.6);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + stepSec * 1.7);
    }
  }

  const rendered = await ctx.startRendering();
  const wavBlob = encodeWav(rendered);
  const url = URL.createObjectURL(wavBlob);
  trackBlobCache.set(id, url);
  trackRawBlobCache.set(id, wavBlob);
  return { url, blob: wavBlob };
}
