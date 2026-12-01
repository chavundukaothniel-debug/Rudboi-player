import React, { useState } from 'react';
import {
  Clapperboard,
  Disc3,
  Heart,
  ListPlus,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Smartphone,
} from 'lucide-react';
import { MediaItem, Playlist } from '../types/media';
import { formatTime } from '../utils/format';

interface TrackRowProps {
  index: number;
  track: MediaItem;
  isActive: boolean;
  isPlaying: boolean;
  isLiked: boolean;
  playlists: Playlist[];
  onPlay: (track: MediaItem, asVideo?: boolean) => void;
  onToggleLike: (id: string) => void;
  onAddToQueue: (track: MediaItem) => void;
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onLoadToDeck: (deck: 'A' | 'B', track: MediaItem) => void;
}

export const TrackRow: React.FC<TrackRowProps> = ({
  index,
  track,
  isActive,
  isPlaying,
  isLiked,
  playlists,
  onPlay,
  onToggleLike,
  onAddToQueue,
  onAddToPlaylist,
  onLoadToDeck,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      className={`group relative flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
        isActive
          ? 'bg-slate-100 dark:bg-white/10'
          : 'hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
      }`}
    >
      {/* Index / Play trigger */}
      <button
        type="button"
        onClick={() => onPlay(track)}
        aria-label={isActive && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        className="w-8 h-8 shrink-0 flex items-center justify-center rounded-md text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        {isActive && isPlaying ? (
          <Pause className="w-4 h-4 text-[#1DB954] fill-current" />
        ) : (
          <>
            <span className="font-mono-tabular text-xs group-hover:hidden">
              {index + 1}
            </span>
            <Play className="w-4 h-4 hidden group-hover:block fill-current" />
          </>
        )}
      </button>

      {/* Cover Thumbnail */}
      <button
        type="button"
        onClick={() => onPlay(track)}
        className={`relative w-10 h-10 shrink-0 rounded-md bg-gradient-to-br ${track.coverGradient} flex items-center justify-center text-white shadow-sm overflow-hidden`}
      >
        {track.mediaType === 'video' ? (
          <Clapperboard className="w-4 h-4 opacity-95" />
        ) : (
          <Disc3 className="w-4 h-4 opacity-95" />
        )}
      </button>

      {/* Title & Clean Unboxed Metadata */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => onPlay(track)}
            className={`text-sm font-semibold truncate text-left hover:underline ${
              isActive
                ? 'text-[#16A34A] dark:text-[#1DB954]'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {track.title}
          </button>
          {track.isLocal && (
            <span title="Stored on this device" className="shrink-0 inline-flex">
              <Smartphone className="w-3.5 h-3.5 text-violet-500" />
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
          <span className="truncate">{track.artist}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{track.genre}</span>
          {track.folderName && (
            <>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline truncate max-w-[110px]">{track.folderName}</span>
            </>
          )}
          {track.mediaType === 'video' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-violet-600 dark:text-violet-400 font-medium shrink-0">Video</span>
            </>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-1 shrink-0">
        {track.mediaType === 'video' && (
          <button
            type="button"
            onClick={() => onPlay(track, true)}
            title="Watch Video"
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <Clapperboard className="w-3.5 h-3.5 text-violet-500" />
            <span>Video</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onToggleLike(track.id)}
          aria-label={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
          className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-[#1DB954] transition-colors"
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#1DB954] text-[#1DB954]' : ''}`} />
        </button>

        <span className="hidden sm:inline-block w-11 text-right font-mono-tabular text-xs text-slate-500 dark:text-zinc-400 pr-1">
          {formatTime(track.duration)}
        </span>

        {/* Options Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Track options"
            className="w-8 h-8 flex items-center justify-center rounded-full text-slate-500 dark:text-zinc-400 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-9 z-40 w-52 rounded-xl bg-white dark:bg-[#242424] border border-slate-200 dark:border-white/10 shadow-xl py-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onAddToQueue(track);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <ListPlus className="w-3.5 h-3.5" />
                  <span>Add to queue</span>
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    onLoadToDeck('A', track);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left flex items-center justify-between text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <span>Load to DJ Deck A</span>
                  <span className="font-mono-tabular text-[11px] text-violet-500">A</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLoadToDeck('B', track);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left flex items-center justify-between text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <span>Load to DJ Deck B</span>
                  <span className="font-mono-tabular text-[11px] text-cyan-500">B</span>
                </button>
                {playlists.length > 0 && (
                  <>
                    <div className="my-1 border-t border-slate-100 dark:border-white/10" />
                    <div className="px-3.5 py-1 text-[11px] text-slate-400">Add to playlist</div>
                    {playlists.map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => {
                          onAddToPlaylist(pl.id, track.id);
                          setMenuOpen(false);
                        }}
                        className="w-full px-3.5 py-1.5 text-left flex items-center gap-2 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/10 truncate"
                      >
                        <Plus className="w-3 h-3 shrink-0" />
                        <span className="truncate">{pl.name}</span>
                      </button>
                    ))}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
