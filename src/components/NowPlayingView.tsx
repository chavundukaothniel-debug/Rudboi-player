import React, { useState } from 'react';
import {
  Car,
  ChevronDown,
  Clapperboard,
  Disc3,
  Flame,
  Headphones,
  Heart,
  ListMusic,
  Orbit,
  Pause,
  PictureInPicture2,
  Play,
  Repeat,
  Repeat1,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DISC_SKINS } from '../data/catalog';
import { DiscSkinId, MediaItem, RepeatMode } from '../types/media';
import { formatTime } from '../utils/format';
import { VinylTurntable } from './VinylTurntable';
import { MusicVideoStage } from './MusicVideoStage';
import { dspEngine } from '../audio/dspEngine';

interface NowPlayingViewProps {
  track: MediaItem;
  isPlaying: boolean;
  isVideoMode: boolean;
  hasLocalVideoElement: boolean;
  videoMountRef: React.RefObject<HTMLDivElement | null>;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeatMode: RepeatMode;
  isLiked: boolean;
  selectedSkin: DiscSkinId;
  orbit8d: boolean;
  vinylCrackle: boolean;
  loopA: number | null;
  loopB: number | null;
  sleepMinutesLeft: number | null;
  queue: MediaItem[];
  harmonicMatches: MediaItem[];
  onClose: () => void;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleLike: () => void;
  onSelectSkin: (skin: DiscSkinId) => void;
  onToggleVideoMode: () => void;
  onOpenCarMode: () => void;
  onToggle8dOrbit: () => void;
  onToggleVinylCrackle: () => void;
  onSetLoopA: () => void;
  onSetLoopB: () => void;
  onClearLoop: () => void;
  onSetSleepTimer: (mins: number | null) => void;
  onPlayTrackFromQueue: (track: MediaItem) => void;
  onTriggerPullUp: () => void;
  onRequestPip: () => void;
}

export const NowPlayingView: React.FC<NowPlayingViewProps> = ({
  track,
  isPlaying,
  isVideoMode,
  hasLocalVideoElement,
  videoMountRef,
  currentTime,
  duration,
  volume,
  isMuted,
  shuffle,
  repeatMode,
  isLiked,
  selectedSkin,
  orbit8d,
  vinylCrackle,
  loopA,
  loopB,
  sleepMinutesLeft,
  queue,
  harmonicMatches,
  onClose,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onPrev,
  onNext,
  onToggleLike,
  onSelectSkin,
  onToggleVideoMode,
  onOpenCarMode,
  onToggle8dOrbit,
  onToggleVinylCrackle,
  onSetLoopA,
  onSetLoopB,
  onClearLoop,
  onSetSleepTimer,
  onPlayTrackFromQueue,
  onTriggerPullUp,
  onRequestPip,
}) => {
  const [sideTab, setSideTab] = useState<'lyrics' | 'queue' | 'fx'>('lyrics');
  const [showSleepMenu, setShowSleepMenu] = useState(false);

  const unitedSkins = DISC_SKINS.filter((s) => s.category === 'united');

  return (
    <div className="fixed inset-0 z-40 bg-slate-50 dark:bg-[#0B0914] text-slate-900 dark:text-white flex flex-col overflow-y-auto">
      {/* Top Bar matching screenshot */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-8 h-16 bg-slate-50/90 dark:bg-[#0B0914]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-white/5">
        <button
          type="button"
          onClick={onClose}
          className="h-11 px-3 -ml-2 rounded-xl inline-flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
        >
          <ChevronDown className="w-5 h-5" />
          <span className="text-sm font-medium">
            {isVideoMode ? 'Watching video' : 'Listening as audio'}
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          {isVideoMode && hasLocalVideoElement && (
            <button
              type="button"
              onClick={onRequestPip}
              title="Picture-in-Picture"
              className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
            >
              <PictureInPicture2 className="w-5 h-5" />
            </button>
          )}

          {/* Sleep Timer */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSleepMenu((v) => !v)}
              title="Sleep Timer"
              className={`h-11 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                sleepMinutesLeft !== null
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
              }`}
            >
              <Timer className="w-4 h-4" />
              {sleepMinutesLeft !== null && (
                <span className="font-mono-tabular">{sleepMinutesLeft}m</span>
              )}
            </button>
            {showSleepMenu && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShowSleepMenu(false)} />
                <div className="absolute right-0 top-12 z-30 w-44 rounded-xl bg-white dark:bg-[#171526] border border-slate-200 dark:border-white/10 shadow-xl py-1.5 text-xs">
                  <div className="px-3 py-1 text-[11px] text-slate-400">Sleep Timer</div>
                  {[5, 15, 30, 45, 60].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        onSetSleepTimer(m);
                        setShowSleepMenu(false);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-white/10 flex justify-between"
                    >
                      <span>Fade out in {m} min</span>
                    </button>
                  ))}
                  {sleepMinutesLeft !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        onSetSleepTimer(null);
                        setShowSleepMenu(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      Cancel Timer
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Car Mode Icon matching screenshot */}
          <button
            type="button"
            onClick={onOpenCarMode}
            title="Car Mode (Drive Safe UI)"
            className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
          >
            <Car className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content Grid (Responsive Mobile Single Column -> Desktop 2-Column Stage) */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Center Primary Stage */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-5">
          {/* Turntable OR Video Viewport */}
          {isVideoMode ? (
            <div className="w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-white/10 shadow-xl relative">
              {/* Target container where persistent <video> renders when playing local video */}
              <div
                ref={videoMountRef}
                className={hasLocalVideoElement ? 'w-full h-full' : 'hidden'}
              />
              {!hasLocalVideoElement && (
                <MusicVideoStage
                  track={track}
                  isPlaying={isPlaying}
                  currentTime={currentTime}
                  duration={duration}
                  skin={selectedSkin}
                  hasLocalVideoElement={false}
                />
              )}
            </div>
          ) : (
            <div className="w-full flex flex-col items-center space-y-4">
              <VinylTurntable
                track={track}
                isPlaying={isPlaying}
                skin={selectedSkin}
                currentTime={currentTime}
                duration={duration}
                onScratchSeek={onSeek}
                size="lg"
              />

              {/* Segmented Disc Switcher matching screenshot + Manchester United Editions */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectSkin('rudboi')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    selectedSkin === 'rudboi'
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white/15 dark:border-white/25'
                      : 'bg-white dark:bg-transparent text-slate-600 dark:text-slate-300 border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  Rudboi portrait
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSkin('album')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    selectedSkin === 'album'
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white/15 dark:border-white/25'
                      : 'bg-white dark:bg-transparent text-slate-600 dark:text-slate-300 border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  Album art
                </button>

                {/* Manchester United Rotating Discs */}
                <select
                  aria-label="Manchester United vinyl skin"
                  value={unitedSkins.some((s) => s.id === selectedSkin) ? selectedSkin : ''}
                  onChange={(e) => {
                    if (e.target.value) onSelectSkin(e.target.value as DiscSkinId);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    unitedSkins.some((s) => s.id === selectedSkin)
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white dark:bg-[#141222] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-white/15'
                  }`}
                >
                  <option value="" disabled className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    Man Utd Discs
                  </option>
                  {unitedSkins.map((s) => (
                    <option
                      key={s.id}
                      value={s.id}
                      className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Track Header + Like + Offline Download */}
          <div className="w-full max-w-md space-y-4 pt-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h1 className="font-display text-xl sm:text-2xl font-bold leading-snug text-slate-900 dark:text-white truncate">
                  {track.title}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {track.sourceLabel} · {track.artist} · {track.bpm} BPM
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onToggleLike}
                  aria-label="Like track"
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      isLiked ? 'fill-rose-500 text-rose-500' : 'text-violet-500'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Seekbar + Tabular Timestamps */}
            <div className="space-y-1.5">
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={currentTime}
                onChange={(e) => onSeek(Number(e.target.value))}
                className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/15 accent-violet-500 rudboi-slider"
              />
              <div className="flex items-center justify-between font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                <span>{formatTime(currentTime)}</span>
                {loopA !== null && (
                  <span className="text-violet-600 dark:text-violet-400">
                    Loop {formatTime(loopA)}–{loopB !== null ? formatTime(loopB) : '...'}
                  </span>
                )}
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Primary Transport Controls matching screenshot */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-label="Toggle shuffle"
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                  shuffle
                    ? 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                }`}
              >
                <Shuffle className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous"
                className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-800 dark:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
              >
                <SkipBack className="w-6 h-6 fill-current" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-16 h-16 rounded-full bg-violet-500 hover:bg-violet-400 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-violet-500/30 transition-all"
              >
                {isPlaying ? (
                  <Pause className="w-7 h-7 fill-current" />
                ) : (
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onNext}
                aria-label="Next"
                className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-800 dark:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
              >
                <SkipForward className="w-6 h-6 fill-current" />
              </button>

              <button
                type="button"
                onClick={onCycleRepeat}
                aria-label="Cycle repeat"
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                  repeatMode !== 'off'
                    ? 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                }`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="w-5 h-5" />
                ) : (
                  <Repeat className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Volume Row */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-white/15 rudboi-slider"
              />
              <span className="font-mono-tabular text-xs text-slate-500 w-9 text-right">
                {Math.round((isMuted ? 0 : volume) * 100)}%
              </span>
            </div>

            {/* Primary Video ↔ Audio Switcher Button matching screenshot */}
            <button
              type="button"
              onClick={onToggleVideoMode}
              className="w-full h-12 rounded-2xl bg-violet-500 hover:bg-violet-400 text-white text-sm font-semibold flex items-center justify-center gap-2.5 shadow-md shadow-violet-500/20 transition-colors"
            >
              {isVideoMode ? (
                <>
                  <Headphones className="w-4 h-4" />
                  <span>Switch to Audio (Vinyl Mode)</span>
                </>
              ) : (
                <>
                  <Clapperboard className="w-4 h-4" />
                  <span>Return to Video</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side Panel: Synced Lyrics / Harmonic Queue / Live DJ Soundboard & A-B Loop */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#141222] border border-slate-200 dark:border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/5">
            {(
              [
                { id: 'lyrics', label: 'Synced Lyrics' },
                { id: 'queue', label: 'Up Next & Match' },
                { id: 'fx', label: 'Unique FX' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSideTab(t.id)}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  sideTab === t.id
                    ? 'bg-white dark:bg-violet-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {sideTab === 'lyrics' && (
            <div className="space-y-2 max-h-[390px] overflow-y-auto pr-1">
              <p className="text-xs text-slate-400 pb-1">
                Tap any lyric line to jump straight to that moment
              </p>
              {track.lyrics.map((line, i) => {
                const nextLine = track.lyrics[i + 1];
                const active =
                  currentTime >= line.time && (!nextLine || currentTime < nextLine.time);
                return (
                  <button
                    key={`${line.time}-${i}`}
                    type="button"
                    onClick={() => onSeek(line.time)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors flex items-start gap-3 ${
                      active
                        ? 'bg-violet-50 dark:bg-violet-950/45 text-violet-700 dark:text-violet-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="font-mono-tabular text-xs opacity-70 pt-0.5 shrink-0">
                      {formatTime(line.time)}
                    </span>
                    <span>{line.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          {sideTab === 'queue' && (
            <div className="space-y-4 max-h-[390px] overflow-y-auto pr-1">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  <ListMusic className="w-3.5 h-3.5" />
                  <span>Up Next Queue ({queue.length})</span>
                </div>
                {queue.length === 0 ? (
                  <p className="text-xs text-slate-400 py-2">
                    Queue is empty. Add songs from your library.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {queue.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => onPlayTrackFromQueue(q)}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-left"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {q.title}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {q.artist} · {q.bpm} BPM
                          </div>
                        </div>
                        <Play className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/10">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Smart BPM Harmonic Match ({track.bpm} BPM)</span>
                </div>
                <div className="space-y-1.5">
                  {harmonicMatches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onPlayTrackFromQueue(m)}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-violet-50 dark:hover:bg-violet-950/35 text-left"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {m.title}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {m.bpm} BPM · {m.musicalKey} · {m.genre}
                        </div>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-emerald-600 dark:text-emerald-400 shrink-0">
                        Match
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {sideTab === 'fx' && (
            <div className="space-y-4">
              {/* 8D Spatial & Vinyl Crackle */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onToggle8dOrbit}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    orbit8d
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Orbit className="w-4 h-4 mb-1.5" />
                  <div className="text-xs font-semibold">8D Orbit Audio</div>
                  <div className="text-[11px] opacity-80">
                    {orbit8d ? 'Spinning around head' : 'Stereo centered'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onToggleVinylCrackle}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    vinylCrackle
                      ? 'bg-amber-600 border-amber-600 text-white'
                      : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Disc3 className="w-4 h-4 mb-1.5" />
                  <div className="text-xs font-semibold">Vinyl Crackle</div>
                  <div className="text-[11px] opacity-80">
                    {vinylCrackle ? 'Warm analog needle' : 'Clean digital'}
                  </div>
                </button>
              </div>

              {/* A-B Section Looper */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    A-B Section Looper
                  </span>
                  {(loopA !== null || loopB !== null) && (
                    <button
                      type="button"
                      onClick={onClearLoop}
                      className="text-rose-500 hover:underline font-medium"
                    >
                      Clear Loop
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onSetLoopA}
                    className="py-2 px-3 rounded-lg bg-white dark:bg-[#141222] border border-slate-200 dark:border-white/10 text-xs font-medium hover:border-violet-500"
                  >
                    Set A ({loopA !== null ? formatTime(loopA) : '--:--'})
                  </button>
                  <button
                    type="button"
                    onClick={onSetLoopB}
                    className="py-2 px-3 rounded-lg bg-white dark:bg-[#141222] border border-slate-200 dark:border-white/10 text-xs font-medium hover:border-violet-500"
                  >
                    Set B ({loopB !== null ? formatTime(loopB) : '--:--'})
                  </button>
                </div>
              </div>

              {/* Instant Live DJ Soundboard */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Live DJ Soundboard FX
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => dspEngine.playAirhorn()}
                    className="py-2.5 px-2 rounded-xl bg-rose-50 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 text-xs font-semibold flex flex-col items-center gap-1 active:scale-95 transition-transform"
                  >
                    <Flame className="w-4 h-4" />
                    <span>Airhorn</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => dspEngine.playBassDrop()}
                    className="py-2.5 px-2 rounded-xl bg-violet-50 dark:bg-violet-950/35 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800/60 text-xs font-semibold flex flex-col items-center gap-1 active:scale-95 transition-transform"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Sub Drop</span>
                  </button>
                  <button
                    type="button"
                    onClick={onTriggerPullUp}
                    className="py-2.5 px-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/35 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/60 text-xs font-semibold flex flex-col items-center gap-1 active:scale-95 transition-transform"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Pull Up -8s</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
