import React, { useMemo, useRef, useState } from 'react';
import {
  Clapperboard,
  Disc3,
  FolderOpen,
  FolderSearch,
  Mic,
  Music,
  Play,
  Scissors,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { MediaItem, Playlist, SmartCategory } from '../types/media';
import { SMART_CATEGORY_META } from '../utils/smartCategorizer';
import { formatBytes } from '../utils/format';
import { TrackRow } from './TrackRow';
import { PWAInstallButton } from './PWAInstallButton';

interface PhoneLibraryViewProps {
  catalog: MediaItem[];
  currentTrackId: string;
  isPlaying: boolean;
  likedIds: string[];
  playlists: Playlist[];
  showSamples: boolean;
  onToggleShowSamples: () => void;
  onScanFiles: (files: FileList | null) => void;
  onRemoveDeviceFile: (id: string) => void;
  onClearAllDeviceFiles: () => void;
  onPlay: (track: MediaItem, asVideo?: boolean) => void;
  onPlayCategoryQueue: (tracks: MediaItem[]) => void;
  onToggleLike: (id: string) => void;
  onAddToQueue: (track: MediaItem) => void;
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onLoadToDeck: (deck: 'A' | 'B', track: MediaItem) => void;
}

const CATEGORY_ICONS: Record<SmartCategory, React.ReactNode> = {
  videos: <Clapperboard className="w-5 h-5" />,
  songs: <Music className="w-5 h-5" />,
  mixes: <Disc3 className="w-5 h-5" />,
  voice: <Mic className="w-5 h-5" />,
  clips: <Scissors className="w-5 h-5" />,
};

export const PhoneLibraryView: React.FC<PhoneLibraryViewProps> = ({
  catalog,
  currentTrackId,
  isPlaying,
  likedIds,
  playlists,
  showSamples,
  onToggleShowSamples,
  onScanFiles,
  onRemoveDeviceFile,
  onClearAllDeviceFiles,
  onPlay,
  onPlayCategoryQueue,
  onToggleLike,
  onAddToQueue,
  onAddToPlaylist,
  onLoadToDeck,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | SmartCategory>('all');
  const [activeVibe, setActiveVibe] = useState<string>('All');
  const [activeFolder, setActiveFolder] = useState<string>('All');

  const folderInputRef = useRef<HTMLInputElement | null>(null);

  const phoneOnlyTracks = useMemo(() => catalog.filter((c) => c.isLocal), [catalog]);
  const pool = useMemo(
    () => (showSamples ? catalog : phoneOnlyTracks),
    [catalog, phoneOnlyTracks, showSamples]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<SmartCategory, number> = {
      videos: 0,
      songs: 0,
      mixes: 0,
      voice: 0,
      clips: 0,
    };
    pool.forEach((item) => {
      counts[item.smartCategory] = (counts[item.smartCategory] || 0) + 1;
    });
    return counts;
  }, [pool]);

  const vibes = useMemo(
    () => ['All', ...Array.from(new Set(pool.map((c) => c.genre)))],
    [pool]
  );

  const folders = useMemo(
    () =>
      ['All', ...Array.from(new Set(pool.map((c) => c.folderName).filter(Boolean) as string[]))],
    [pool]
  );

  const filteredTracks = useMemo(() => {
    return pool.filter((item) => {
      if (activeCategory !== 'all' && item.smartCategory !== activeCategory) return false;
      if (activeVibe !== 'All' && item.genre !== activeVibe) return false;
      if (activeFolder !== 'All' && item.folderName !== activeFolder) return false;
      return true;
    });
  }, [pool, activeCategory, activeVibe, activeFolder]);

  const totalPhoneBytes = phoneOnlyTracks.reduce((acc, t) => acc + t.sizeBytes, 0);

  return (
    <div className="space-y-6 pb-10">
      {/* Smart Phone Scanner Banner */}
      <div className="rounded-xl bg-gradient-to-br from-violet-600/10 via-cyan-500/10 to-emerald-500/10 dark:from-violet-950/50 dark:via-[#181818] dark:to-emerald-950/30 border border-slate-200 dark:border-white/10 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-violet-600 dark:text-violet-400">
              <Smartphone className="w-4 h-4" />
              <span>On This Phone · Smart Auto-Categorization</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Your Phone Music &amp; Videos
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400">
              Select a folder or files from your phone. Rudboi reads filenames, durations, and folders to sort Music Videos, Songs, DJ Mixes, and Voice Notes automatically — saved locally for instant replay.
            </p>
          </div>

          <div className="text-left sm:text-right font-mono-tabular">
            <div className="text-xs text-slate-500 dark:text-zinc-400">Phone Library</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {phoneOnlyTracks.length} files · {formatBytes(totalPhoneBytes)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Folder Picker (Scans entire folder & subfolders!) */}
          <label className="h-11 px-5 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-transform hover:scale-[1.01] whitespace-nowrap">
            <FolderSearch className="w-4 h-4" />
            <span>Scan Phone Folder</span>
            <input
              ref={(el) => {
                folderInputRef.current = el;
                if (el) {
                  el.setAttribute('webkitdirectory', '');
                  el.setAttribute('directory', '');
                }
              }}
              type="file"
              multiple
              className="sr-only"
              onChange={(e) => onScanFiles(e.target.files)}
            />
          </label>

          {/* Multi-file Picker (Great on iOS & Android pickers) */}
          <label className="h-11 px-5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black hover:opacity-90 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-opacity whitespace-nowrap">
            <Upload className="w-4 h-4" />
            <span>Pick Songs &amp; Videos</span>
            <input
              type="file"
              accept="audio/*,video/*,.mp3,.m4a,.wav,.ogg,.flac,.aac,.opus,.mp4,.webm,.mov"
              multiple
              className="sr-only"
              onChange={(e) => onScanFiles(e.target.files)}
            />
          </label>

          <button
            type="button"
            onClick={onToggleShowSamples}
            className="h-10 px-4 rounded-full border border-slate-300 dark:border-white/15 bg-white/70 dark:bg-white/5 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-white dark:hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            {showSamples ? 'Hide Starter Tracks' : 'Show Starter Tracks'}
          </button>

          {phoneOnlyTracks.length > 0 && (
            <button
              type="button"
              onClick={onClearAllDeviceFiles}
              className="h-10 px-4 rounded-full text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Imported</span>
            </button>
          )}
        </div>
      </div>

      {/* Install on Phone Banner (automatically hidden when already installed) */}
      <PWAInstallButton variant="banner" />

      {/* Smart Category Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#1DB954]" />
            <span>Smart Categories</span>
          </h2>
          {filteredTracks.length > 0 && (
            <button
              type="button"
              onClick={() => onPlayCategoryQueue(filteredTracks)}
              className="px-4 py-1.5 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Selection ({filteredTracks.length})</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`p-3.5 rounded-xl border text-left transition-all ${
              activeCategory === 'all'
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-black dark:border-white shadow-sm'
                : 'bg-slate-50 dark:bg-[#181818] border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-[#242424]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Sparkles className="w-5 h-5" />
              <span className="font-mono-tabular text-xs font-bold">{pool.length}</span>
            </div>
            <div className="text-xs font-bold truncate">Everything</div>
            <div className="text-[11px] opacity-75 truncate mt-0.5">All local media</div>
          </button>

          {(Object.keys(SMART_CATEGORY_META) as SmartCategory[]).map((catKey) => {
            const meta = SMART_CATEGORY_META[catKey];
            const count = categoryCounts[catKey];
            const selected = activeCategory === catKey;
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setActiveCategory(catKey)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selected
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-black dark:border-white shadow-sm'
                    : 'bg-slate-50 dark:bg-[#181818] border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-[#242424]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={
                      selected ? '' : 'text-violet-600 dark:text-violet-400'
                    }
                  >
                    {CATEGORY_ICONS[catKey]}
                  </span>
                  <span className="font-mono-tabular text-xs font-bold">{count}</span>
                </div>
                <div className="text-xs font-bold truncate">{meta.title}</div>
                <div className="text-[11px] opacity-75 truncate mt-0.5">{meta.subtitle}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Auto-Detected Vibes & Phone Folders */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mr-1">
            Vibe:
          </span>
          {vibes.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setActiveVibe(v)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                activeVibe === v
                  ? 'bg-[#1DB954] text-black font-semibold'
                  : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/15'
              }`}
            >
              {v}
            </button>
          ))}
        </div>

        {folders.length > 2 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mr-1 inline-flex items-center gap-1">
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Folder:</span>
            </span>
            {folders.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setActiveFolder(f)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  activeFolder === f
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-black font-semibold'
                    : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/15'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Filtered Smart List */}
      <div className="rounded-xl bg-slate-50/70 dark:bg-[#181818] border border-slate-200/80 dark:border-white/[0.06] p-2">
        {filteredTracks.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm font-medium text-slate-600 dark:text-zinc-300">
              No files in this smart category yet.
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Tap "Scan Phone Folder" or "Pick Songs &amp; Videos" above to add music from your phone.
            </p>
          </div>
        ) : (
          filteredTracks.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-1">
              <div className="flex-1 min-w-0">
                <TrackRow
                  index={idx}
                  track={item}
                  isActive={currentTrackId === item.id}
                  isPlaying={isPlaying && currentTrackId === item.id}
                  isLiked={likedIds.includes(item.id)}
                  playlists={playlists}
                  onPlay={onPlay}
                  onToggleLike={onToggleLike}
                  onAddToQueue={onAddToQueue}
                  onAddToPlaylist={onAddToPlaylist}
                  onLoadToDeck={onLoadToDeck}
                />
              </div>
              {item.isLocal && (
                <button
                  type="button"
                  onClick={() => onRemoveDeviceFile(item.id)}
                  title="Remove from phone library"
                  className="w-9 h-9 mr-1 shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
