import React, { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Volume2,
  Waves,
  Zap,
} from 'lucide-react';
import { EQ_BANDS, EQ_PRESETS } from '../data/catalog';
import { DiscSkinId, EqPresetId, MediaItem } from '../types/media';
import { dspEngine } from '../audio/dspEngine';
import { generateTrackAudioBlob } from '../audio/synthEngine';
import { formatTime } from '../utils/format';
import { VinylCenterArt } from './VinylCenterArt';

interface DjBoothViewProps {
  catalog: MediaItem[];
  eqPreset: EqPresetId;
  eqGains: number[];
  bassBoost: number;
  filterSweep: number;
  echoWet: number;
  crossfadeSec: number;
  playbackRate: number;
  deckATrack: MediaItem;
  deckBTrack: MediaItem;
  skin: DiscSkinId;
  onSelectEqPreset: (preset: EqPresetId) => void;
  onChangeEqBand: (index: number, db: number) => void;
  onChangeBassBoost: (db: number) => void;
  onChangeFilterSweep: (val: number) => void;
  onChangeEchoWet: (val: number) => void;
  onChangeCrossfadeSec: (sec: number) => void;
  onChangePlaybackRate: (rate: number) => void;
  onSelectDeckTrack: (deck: 'A' | 'B', track: MediaItem) => void;
  onPauseMainPlayer: () => void;
}

export const DjBoothView: React.FC<DjBoothViewProps> = ({
  catalog,
  eqPreset,
  eqGains,
  bassBoost,
  filterSweep,
  echoWet,
  crossfadeSec,
  playbackRate,
  deckATrack,
  deckBTrack,
  skin,
  onSelectEqPreset,
  onChangeEqBand,
  onChangeBassBoost,
  onChangeFilterSweep,
  onChangeEchoWet,
  onChangeCrossfadeSec,
  onChangePlaybackRate,
  onSelectDeckTrack,
  onPauseMainPlayer,
}) => {
  const spectrumCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Dual-Deck Standalone Audio Elements for Real Mixing
  const audioARef = useRef<HTMLAudioElement | null>(null);
  const audioBRef = useRef<HTMLAudioElement | null>(null);

  const [deckAPlaying, setDeckAPlaying] = useState(false);
  const [deckBPlaying, setDeckBPlaying] = useState(false);
  const [deckATempo, setDeckATempo] = useState(1);
  const [deckBTempo, setDeckBTempo] = useState(1);
  const [deckATime, setDeckATime] = useState(0);
  const [deckBTime, setDeckBTime] = useState(0);
  const [crossfader, setCrossfader] = useState(0.5); // 0 = Full A, 1 = Full B
  const [cueA, setCueA] = useState(0);
  const [cueB, setCueB] = useState(0);

  // Load Deck Audio Blobs
  useEffect(() => {
    let active = true;
    const load = async (track: MediaItem, el: HTMLAudioElement | null) => {
      if (!el) return;
      if (track.localUrl && track.mediaType === 'audio') {
        el.src = track.localUrl;
        return;
      }
      const { url } = await generateTrackAudioBlob(
        track.id,
        track.synthPreset,
        track.bpm,
        track.duration
      );
      if (active) {
        el.src = url;
      }
    };
    void load(deckATrack, audioARef.current);
    setDeckAPlaying(false);
    setDeckATime(0);
    return () => {
      active = false;
    };
  }, [deckATrack]);

  useEffect(() => {
    let active = true;
    const load = async (track: MediaItem, el: HTMLAudioElement | null) => {
      if (!el) return;
      if (track.localUrl && track.mediaType === 'audio') {
        el.src = track.localUrl;
        return;
      }
      const { url } = await generateTrackAudioBlob(
        track.id,
        track.synthPreset,
        track.bpm,
        track.duration
      );
      if (active) {
        el.src = url;
      }
    };
    void load(deckBTrack, audioBRef.current);
    setDeckBPlaying(false);
    setDeckBTime(0);
    return () => {
      active = false;
    };
  }, [deckBTrack]);

  // Apply crossfader & tempo to Decks
  useEffect(() => {
    const volA = Math.cos(crossfader * Math.PI * 0.5);
    const volB = Math.sin(crossfader * Math.PI * 0.5);
    if (audioARef.current) {
      audioARef.current.volume = Math.min(1, Math.max(0, volA));
      audioARef.current.playbackRate = deckATempo;
    }
    if (audioBRef.current) {
      audioBRef.current.volume = Math.min(1, Math.max(0, volB));
      audioBRef.current.playbackRate = deckBTempo;
    }
  }, [crossfader, deckATempo, deckBTempo]);

  // Cleanup decks on unmount
  useEffect(() => {
    const a = audioARef.current;
    const b = audioBRef.current;
    return () => {
      a?.pause();
      b?.pause();
    };
  }, []);

  // Live FFT Spectrum Visualizer for Main Player Output
  useEffect(() => {
    const canvas = spectrumCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const data = dspEngine.getFrequencyData();
      const bars = 36;
      const bw = w / bars;
      for (let i = 0; i < bars; i++) {
        const val = (data[i] || 0) / 255;
        const barH = Math.max(4, val * (h - 8));
        ctx.fillStyle = i < 12 ? '#8B5CF6' : i < 24 ? '#06B6D4' : '#EC4899';
        ctx.beginPath();
        ctx.roundRect(i * bw + 2, h - barH, Math.max(3, bw - 4), barH, 3);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const toggleDeckPlay = async (deck: 'A' | 'B') => {
    const el = deck === 'A' ? audioARef.current : audioBRef.current;
    if (!el) return;
    onPauseMainPlayer();
    if (deck === 'A') {
      if (deckAPlaying) {
        el.pause();
        setDeckAPlaying(false);
      } else {
        await el.play().catch(() => {});
        setDeckAPlaying(true);
      }
    } else {
      if (deckBPlaying) {
        el.pause();
        setDeckBPlaying(false);
      } else {
        await el.play().catch(() => {});
        setDeckBPlaying(true);
      }
    }
  };

  const syncBpm = (targetDeck: 'A' | 'B') => {
    if (targetDeck === 'B') {
      const ratio = (deckATrack.bpm * deckATempo) / deckBTrack.bpm;
      setDeckBTempo(Math.min(1.25, Math.max(0.75, Number(ratio.toFixed(3)))));
    } else {
      const ratio = (deckBTrack.bpm * deckBTempo) / deckATrack.bpm;
      setDeckATempo(Math.min(1.25, Math.max(0.75, Number(ratio.toFixed(3)))));
    }
  };

  const triggerHotCue = (deck: 'A' | 'B', jumpSec: number) => {
    const el = deck === 'A' ? audioARef.current : audioBRef.current;
    if (!el) return;
    el.currentTime = Math.min(el.duration || 180, jumpSec);
    if (deck === 'A') setDeckATime(el.currentTime);
    else setDeckBTime(el.currentTime);
  };

  const effectiveBpmA = Math.round(deckATrack.bpm * deckATempo);
  const effectiveBpmB = Math.round(deckBTrack.bpm * deckBTempo);

  return (
    <div className="space-y-6 pb-8">
      <audio
        ref={audioARef}
        onTimeUpdate={(e) => setDeckATime(e.currentTarget.currentTime)}
        onEnded={() => setDeckAPlaying(false)}
      />
      <audio
        ref={audioBRef}
        onTimeUpdate={(e) => setDeckBTime(e.currentTarget.currentTime)}
        onEnded={() => setDeckBPlaying(false)}
      />

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Rudboi DJ Booth &amp; Studio DSP
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Dual-deck live mixer with BPM sync, crossfader, 10-band graphic EQ, and master audio FX.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <canvas
            ref={spectrumCanvasRef}
            width={220}
            height={44}
            className="rounded-xl bg-slate-900/5 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-1"
          />
        </div>
      </div>

      {/* Dual-Deck Console */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* DECK A */}
        <div className="rounded-2xl bg-white dark:bg-[#141222] border border-slate-200 dark:border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono-tabular text-xs font-bold text-violet-600 dark:text-violet-400">
                DECK A
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <select
                value={deckATrack.id}
                onChange={(e) => {
                  const found = catalog.find((c) => c.id === e.target.value);
                  if (found) onSelectDeckTrack('A', found);
                }}
                className="text-sm font-semibold bg-transparent text-slate-900 dark:text-white focus:outline-none truncate max-w-[200px]"
              >
                {catalog.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400 shrink-0">
              {effectiveBpmA} BPM · {deckATrack.musicalKey}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <div
              className={`w-24 h-24 rounded-full p-[2px] bg-gradient-to-tr from-violet-500 to-cyan-400 shrink-0 ${
                deckAPlaying ? 'animate-vinyl-spin' : ''
              }`}
            >
              <div className="w-full h-full rounded-full bg-slate-950 p-3 flex items-center justify-center">
                <VinylCenterArt skin={skin} track={deckATrack} />
              </div>
            </div>

            <div className="flex-1 space-y-3 min-w-0">
              <div className="flex items-center justify-between text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                <span>{formatTime(deckATime)}</span>
                <span>{formatTime(deckATrack.duration)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={deckATrack.duration}
                value={deckATime}
                onChange={(e) => triggerHotCue('A', Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 accent-violet-600 rudboi-slider"
              />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleDeckPlay('A')}
                    className="h-10 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {deckAPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{deckAPlaying ? 'Pause' : 'Play A'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerHotCue('A', cueA)}
                    className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 whitespace-nowrap"
                  >
                    Cue
                  </button>
                  <button
                    type="button"
                    onClick={() => setCueA(deckATime)}
                    className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 whitespace-nowrap"
                  >
                    Set Cue
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => syncBpm('A')}
                  className="h-10 px-3 rounded-xl border border-violet-200 dark:border-violet-800/70 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/40 whitespace-nowrap"
                >
                  Sync BPM
                </button>
              </div>
            </div>
          </div>

          {/* Tempo + Hot Pads */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-white/10">
            <div className="flex items-center gap-3 flex-1 min-w-[180px]">
              <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Tempo {((deckATempo - 1) * 100).toFixed(1)}%
              </span>
              <input
                type="range"
                min={0.85}
                max={1.15}
                step={0.005}
                value={deckATempo}
                onChange={(e) => setDeckATempo(Number(e.target.value))}
                className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 rudboi-slider"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {[0, 24, 56, 92].map((sec, idx) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => triggerHotCue('A', sec)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-violet-600 hover:text-white text-[11px] font-mono-tabular font-medium text-slate-700 dark:text-slate-300 transition-colors"
                >
                  HOT {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* DECK B */}
        <div className="rounded-2xl bg-white dark:bg-[#141222] border border-slate-200 dark:border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono-tabular text-xs font-bold text-cyan-600 dark:text-cyan-400">
                DECK B
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <select
                value={deckBTrack.id}
                onChange={(e) => {
                  const found = catalog.find((c) => c.id === e.target.value);
                  if (found) onSelectDeckTrack('B', found);
                }}
                className="text-sm font-semibold bg-transparent text-slate-900 dark:text-white focus:outline-none truncate max-w-[200px]"
              >
                {catalog.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400 shrink-0">
              {effectiveBpmB} BPM · {deckBTrack.musicalKey}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <div
              className={`w-24 h-24 rounded-full p-[2px] bg-gradient-to-tr from-cyan-400 to-emerald-500 shrink-0 ${
                deckBPlaying ? 'animate-vinyl-spin' : ''
              }`}
            >
              <div className="w-full h-full rounded-full bg-slate-950 p-3 flex items-center justify-center">
                <VinylCenterArt skin={skin} track={deckBTrack} />
              </div>
            </div>

            <div className="flex-1 space-y-3 min-w-0">
              <div className="flex items-center justify-between text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                <span>{formatTime(deckBTime)}</span>
                <span>{formatTime(deckBTrack.duration)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={deckBTrack.duration}
                value={deckBTime}
                onChange={(e) => triggerHotCue('B', Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 accent-cyan-500 rudboi-slider"
              />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleDeckPlay('B')}
                    className="h-10 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {deckBPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{deckBPlaying ? 'Pause' : 'Play B'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerHotCue('B', cueB)}
                    className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 whitespace-nowrap"
                  >
                    Cue
                  </button>
                  <button
                    type="button"
                    onClick={() => setCueB(deckBTime)}
                    className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 whitespace-nowrap"
                  >
                    Set Cue
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => syncBpm('B')}
                  className="h-10 px-3 rounded-xl border border-cyan-200 dark:border-cyan-800/70 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 whitespace-nowrap"
                >
                  Sync BPM
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-white/10">
            <div className="flex items-center gap-3 flex-1 min-w-[180px]">
              <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Tempo {((deckBTempo - 1) * 100).toFixed(1)}%
              </span>
              <input
                type="range"
                min={0.85}
                max={1.15}
                step={0.005}
                value={deckBTempo}
                onChange={(e) => setDeckBTempo(Number(e.target.value))}
                className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 rudboi-slider"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {[0, 24, 56, 92].map((sec, idx) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => triggerHotCue('B', sec)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-cyan-600 hover:text-white text-[11px] font-mono-tabular font-medium text-slate-700 dark:text-slate-300 transition-colors"
                >
                  HOT {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hardware Crossfader Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#141222] border border-slate-200 dark:border-white/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <Disc3 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              Dual-Deck Crossfader
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
            <span>Deck A {Math.round((1 - crossfader) * 100)}%</span>
            <span>·</span>
            <span>Deck B {Math.round(crossfader * 100)}%</span>
            <button
              type="button"
              onClick={() => setCrossfader(0.5)}
              className="ml-2 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 hover:text-violet-600 text-xs font-sans font-medium"
            >
              Center
            </button>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={crossfader}
          onChange={(e) => setCrossfader(Number(e.target.value))}
          className="w-full h-2 rounded-full bg-gradient-to-r from-violet-500/40 via-slate-300 dark:via-white/20 to-cyan-500/40 rudboi-slider"
        />
      </div>

      {/* Master 10-Band EQ & DJ FX Rack */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* 10-Band Equalizer */}
        <div className="xl:col-span-2 rounded-2xl bg-white dark:bg-[#141222] border border-slate-200 dark:border-white/10 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                10-Band Studio Equalizer
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(EQ_PRESETS) as EqPresetId[]).map((presetKey) => (
                <button
                  key={presetKey}
                  type="button"
                  onClick={() => onSelectEqPreset(presetKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    eqPreset === presetKey
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {EQ_PRESETS[presetKey].label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-2">
            {EQ_BANDS.map((freq, idx) => (
              <div key={freq} className="flex flex-col items-center gap-2">
                <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                  {eqGains[idx] > 0 ? `+${eqGains[idx]}` : eqGains[idx]}dB
                </span>
                <div className="h-28 flex items-center justify-center">
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    step={1}
                    value={eqGains[idx]}
                    onChange={(e) => onChangeEqBand(idx, Number(e.target.value))}
                    className="w-24 -rotate-90 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 rudboi-slider"
                    aria-label={`${freq} Hz band`}
                  />
                </div>
                <span className="font-mono-tabular text-[11px] text-slate-600 dark:text-slate-300">
                  {freq >= 1000 ? `${freq / 1000}k` : freq}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* DJ FX & Transitions */}
        <div className="rounded-2xl bg-white dark:bg-[#141222] border border-slate-200 dark:border-white/10 p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Master FX &amp; Transitions
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                onChangeBassBoost(0);
                onChangeFilterSweep(0);
                onChangeEchoWet(0);
                onChangePlaybackRate(1);
                onSelectEqPreset('flat');
              }}
              className="text-xs text-slate-500 hover:text-violet-600 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Bass Boost</span>
                </span>
                <span className="font-mono-tabular text-slate-500">+{bassBoost} dB</span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={1}
                value={bassBoost}
                onChange={(e) => onChangeBassBoost(Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 rudboi-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Waves className="w-3.5 h-3.5" />
                  <span>DJ Filter Sweep (LP / HP)</span>
                </span>
                <span className="font-mono-tabular text-slate-500">
                  {filterSweep === 0 ? 'Bypass' : filterSweep < 0 ? 'Low-Pass' : 'High-Pass'}
                </span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.02}
                value={filterSweep}
                onChange={(e) => onChangeFilterSweep(Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 rudboi-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 dark:text-slate-300">Club Echo / Delay</span>
                <span className="font-mono-tabular text-slate-500">{Math.round(echoWet * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.65}
                step={0.02}
                value={echoWet}
                onChange={(e) => onChangeEchoWet(Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 rudboi-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 dark:text-slate-300">Playback Speed / Pitch</span>
                <span className="font-mono-tabular text-slate-500">{playbackRate.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1.4}
                step={0.05}
                value={playbackRate}
                onChange={(e) => onChangePlaybackRate(Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 rudboi-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 dark:text-slate-300">Auto-Crossfade</span>
                <span className="font-mono-tabular text-slate-500">{crossfadeSec}s</span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={1}
                value={crossfadeSec}
                onChange={(e) => onChangeCrossfadeSec(Number(e.target.value))}
                className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 rudboi-slider"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
