import React from 'react';
import {
  Car,
  Clapperboard,
  Headphones,
  Heart,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { MediaItem } from '../types/media';
import { formatTime } from '../utils/format';

interface CarModeOverlayProps {
  track: MediaItem;
  isPlaying: boolean;
  isLiked: boolean;
  isVideoMode: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleLike: () => void;
  onToggleVideoAudio: () => void;
  onClose: () => void;
}

export const CarModeOverlay: React.FC<CarModeOverlayProps> = ({
  track,
  isPlaying,
  isLiked,
  isVideoMode,
  currentTime,
  duration,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleLike,
  onToggleVideoAudio,
  onClose,
}) => {
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between p-6 sm:p-10">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-slate-300">
          <Car className="w-6 h-6 text-violet-400" />
          <span className="font-display font-bold text-lg tracking-tight">
            Rudboi Car Mode
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-12 px-5 rounded-2xl bg-white/10 hover:bg-white/20 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <X className="w-5 h-5" />
          <span>Exit Car Mode</span>
        </button>
      </div>

      {/* Giant Track Title & Progress */}
      <div className="max-w-3xl w-full mx-auto space-y-6 text-center">
        <div className="space-y-2">
          <p className="text-sm font-medium text-violet-300">
            {isVideoMode ? 'Video Mode Active' : 'Listening as Audio'} · {track.genre}
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-balance">
            {track.title}
          </h2>
          <p className="text-lg sm:text-xl text-slate-300">{track.artist}</p>
        </div>

        <div className="space-y-2">
          <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-violet-500 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between font-mono-tabular text-sm text-slate-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      {/* Oversized Drive-Safe Controls */}
      <div className="max-w-2xl w-full mx-auto space-y-5">
        <div className="grid grid-cols-3 gap-4 items-center">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous Track"
            className="h-24 rounded-3xl bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center transition-all"
          >
            <SkipBack className="w-10 h-10" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="h-28 rounded-3xl bg-violet-600 hover:bg-violet-500 active:scale-95 flex items-center justify-center shadow-xl shadow-violet-600/30 transition-all"
          >
            {isPlaying ? (
              <Pause className="w-12 h-12 fill-current" />
            ) : (
              <Play className="w-12 h-12 fill-current ml-1" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next Track"
            className="h-24 rounded-3xl bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center transition-all"
          >
            <SkipForward className="w-10 h-10" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={onToggleLike}
            className={`h-16 rounded-2xl border text-base font-semibold inline-flex items-center justify-center gap-2.5 transition-colors ${
              isLiked
                ? 'bg-rose-600 border-rose-500 text-white'
                : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            <span>{isLiked ? 'Liked' : 'Save Track'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleVideoAudio}
            className="h-16 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-base font-semibold inline-flex items-center justify-center gap-2.5 transition-colors"
          >
            {isVideoMode ? (
              <>
                <Headphones className="w-5 h-5" />
                <span>Switch to Audio</span>
              </>
            ) : (
              <>
                <Clapperboard className="w-5 h-5" />
                <span>Video Mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
