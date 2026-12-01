import React, { useState } from 'react';
import {
  BadgeCheck,
  Clapperboard,
  Clock3,
  Disc3,
  FolderSearch,
  Headphones,
  Heart,
  Pause,
  Play,
  Search,
  Shuffle,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { MediaItem, Playlist, SmartCategory } from '../types/media';
import { SMART_CATEGORY_META } from '../utils/smartCategorizer';
import { formatTime } from '../utils/format';
import { TrackRow } from './TrackRow';

interface CommonProps {
  catalog: MediaItem[];
  playlists: Playlist[];
  currentTrack: MediaItem;
  isPlaying: boolean;
  likedIds: string[];
  followedArtists: string[];
  onPlay: (track: MediaItem, asVideo?: boolean) => void;
  onToggleLike: (id: string) => void;
  onAddToQueue: (track: MediaItem) => void;
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onLoadToDeck: (deck: 'A' | 'B', track: MediaItem) => void;
  onOpenPlaylist: (id: string) => void;
  onOpenArtist: (artist: string) => void;
  onToggleFollowArtist: (artist: string) => void;
}

export const SpotifyHomeView: React.FC<
  CommonProps & {
    recentIds: string[];
    onOpenDj: () => void;
    onOpenPhoneLibrary: () => void;
    onScanFiles: (files: FileList | null) => void;
  }
> = ({
  catalog,
  playlists,
  currentTrack,
  isPlaying,
  onPlay,
  onOpenPlaylist,
  onOpenArtist,
  onOpenDj,
  onOpenPhoneLibrary,
  onScanFiles,
}) => {
  const [chip, setChip] = useState<'all' | SmartCategory>('all');

  const quickShortcuts: {
    id: string;
    title: string;
    gradient: string;
    onClick: () => void;
    active: boolean;
  }[] = [
    {
      id: 'phone',
      title: 'On This Phone',
      gradient: 'from-emerald-500 to-teal-700',
      onClick: onOpenPhoneLibrary,
      active: false,
    },
    {
      id: 'liked',
      title: 'Liked Songs',
      gradient: 'from-indigo-700 via-violet-600 to-teal-300',
      onClick: () => onOpenPlaylist('liked'),
      active: false,
    },
    ...playlists.slice(0, 2).map((pl) => ({
      id: pl.id,
      title: pl.name,
      gradient:
        catalog.find((c) => c.id === pl.trackIds[0])?.coverGradient ??
        'from-violet-600 to-cyan-500',
      onClick: () => onOpenPlaylist(pl.id),
      active: false,
    })),
    ...catalog.slice(0, 4).map((t) => ({
      id: t.id,
      title: t.title,
      gradient: t.coverGradient,
      onClick: () => onPlay(t, t.mediaType === 'video'),
      active: currentTrack.id === t.id && isPlaying,
    })),
  ].slice(0, 8);

  const visibleItems = catalog.filter((item) => {
    if (chip === 'all') return true;
    return item.smartCategory === chip;
  });

  const phoneCount = catalog.filter((c) => c.isLocal).length;

  return (
    <div className="space-y-8 pb-8">
      {/* Top Filter Chips + Quick Phone Scan */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'songs', label: 'Songs' },
              { id: 'videos', label: 'Videos' },
              { id: 'mixes', label: 'DJ Mixes' },
              { id: 'voice', label: 'Podcasts & Voice' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setChip(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                chip === tab.id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-black'
                  : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 hover:bg-slate-200 dark:hover:bg-white/20'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenDj}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors whitespace-nowrap"
          >
            DJ Booth
          </button>
        </div>

        <label className="px-3.5 py-1.5 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap">
          <FolderSearch className="w-3.5 h-3.5" />
          <span>{phoneCount > 0 ? `Add Phone Media (${phoneCount})` : 'Load Phone Music'}</span>
          <input
            type="file"
            accept="audio/*,video/*,.mp3,.m4a,.wav,.ogg,.flac,.aac,.opus,.mp4,.webm,.mov"
            multiple
            className="sr-only"
            onChange={(e) => onScanFiles(e.target.files)}
          />
        </label>
      </div>

      {/* Spotify 2x4 Quick-Pick Shortcut Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {quickShortcuts.map((item) => (
          <div
            key={item.id}
            onClick={item.onClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') item.onClick();
            }}
            className="group flex items-center gap-3 rounded-md overflow-hidden bg-slate-100/90 dark:bg-white/[0.07] hover:bg-slate-200/80 dark:hover:bg-white/[0.14] transition-colors cursor-pointer pr-3"
          >
            <div
              className={`w-14 h-14 bg-gradient-to-br ${item.gradient} flex items-center justify-center text-white shrink-0`}
            >
              {item.id === 'liked' ? (
                <Heart className="w-5 h-5 fill-current" />
              ) : item.id === 'phone' ? (
                <Smartphone className="w-5 h-5" />
              ) : (
                <Disc3 className="w-5 h-5 opacity-90" />
              )}
            </div>
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-2 flex-1">
              {item.title}
            </span>
            <span
              className={`w-9 h-9 rounded-full bg-[#1DB954] text-black flex items-center justify-center shadow-lg transition-all shrink-0 ${
                item.active
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100'
              }`}
            >
              {item.active ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </span>
          </div>
        ))}
      </section>

      {/* Smart Categorized Shelves */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {chip === 'all' ? 'Ready to Play' : SMART_CATEGORY_META[chip].title}
          </h2>
          <button
            type="button"
            onClick={onOpenPhoneLibrary}
            className="text-xs font-bold text-slate-500 dark:text-zinc-400 hover:underline"
          >
            Open Smart Categories
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {visibleItems.map((track) => {
            const active = currentTrack.id === track.id && isPlaying;
            return (
              <div
                key={track.id}
                className="group p-3 rounded-lg bg-slate-50 dark:bg-[#181818] hover:bg-slate-100 dark:hover:bg-[#242424] transition-colors flex flex-col gap-3"
              >
                <div className="relative aspect-square w-full rounded-md overflow-hidden shadow-md">
                  <button
                    type="button"
                    onClick={() => onPlay(track)}
                    className={`w-full h-full bg-gradient-to-br ${track.coverGradient} p-4 flex flex-col justify-between text-left text-white`}
                  >
                    <span className="text-[11px] font-semibold opacity-90">
                      {track.isLocal ? 'On Phone' : SMART_CATEGORY_META[track.smartCategory].title}
                    </span>
                    <Disc3 className="w-8 h-8 opacity-75 self-end" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onPlay(track)}
                    aria-label={active ? `Pause ${track.title}` : `Play ${track.title}`}
                    className={`absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-[#1DB954] hover:bg-[#1ed760] hover:scale-105 text-black flex items-center justify-center shadow-xl transition-all duration-200 ${
                      active
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
                    }`}
                  >
                    {active ? (
                      <Pause className="w-5 h-5 fill-current" />
                    ) : (
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    )}
                  </button>
                </div>

                <div className="min-w-0 space-y-1">
                  <button
                    type="button"
                    onClick={() => onPlay(track)}
                    className="text-sm font-bold text-slate-900 dark:text-white truncate block w-full text-left hover:underline"
                  >
                    {track.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenArtist(track.artist)}
                    className="text-xs text-slate-500 dark:text-zinc-400 truncate block w-full text-left hover:underline"
                  >
                    {track.artist} · {track.genre}
                  </button>
                </div>

                {track.mediaType === 'video' && (
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onPlay(track, true)}
                      className="flex-1 py-1.5 rounded-md bg-slate-200/80 dark:bg-white/10 hover:bg-violet-600 hover:text-white text-[11px] font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center justify-center gap-1 transition-colors"
                    >
                      <Clapperboard className="w-3 h-3" />
                      <span>Video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onPlay(track, false)}
                      className="flex-1 py-1.5 rounded-md bg-slate-200/80 dark:bg-white/10 hover:bg-[#1DB954] hover:text-black text-[11px] font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center justify-center gap-1 transition-colors"
                    >
                      <Headphones className="w-3 h-3" />
                      <span>Audio</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Playlists Shelf */}
      <section className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Your Playlists
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {playlists.map((pl) => {
            const lead = catalog.find((c) => c.id === pl.trackIds[0]);
            return (
              <div
                key={pl.id}
                onClick={() => onOpenPlaylist(pl.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onOpenPlaylist(pl.id);
                }}
                className="group p-3 rounded-lg bg-slate-50 dark:bg-[#181818] hover:bg-slate-100 dark:hover:bg-[#242424] transition-colors cursor-pointer flex flex-col gap-3"
              >
                <div className="relative aspect-square w-full rounded-md overflow-hidden shadow-md">
                  <div
                    className={`w-full h-full bg-gradient-to-br ${
                      lead?.coverGradient ?? 'from-violet-600 to-cyan-500'
                    } p-4 flex items-end justify-between text-white`}
                  >
                    <span className="font-display font-bold text-sm leading-tight">
                      {pl.name}
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full bg-[#1DB954] text-black flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {pl.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                    {pl.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const SpotifySearchView: React.FC<
  CommonProps & {
    query: string;
    onChangeQuery: (q: string) => void;
    onOpenVideos: () => void;
    onOpenDj: () => void;
    onOpenPhoneLibrary: () => void;
  }
> = ({
  query,
  onChangeQuery,
  catalog,
  onOpenVideos,
  onOpenDj,
  onOpenPhoneLibrary,
  ...common
}) => {
  const categories = [
    { name: 'On This Phone', color: 'from-emerald-600 to-teal-800', action: onOpenPhoneLibrary },
    { name: 'Afrobeats', color: 'from-violet-600 to-fuchsia-600' },
    { name: 'Amapiano', color: 'from-cyan-600 to-blue-700' },
    { name: 'Anthem & Rock', color: 'from-red-600 to-rose-800' },
    { name: 'Hip-Hop & Drill', color: 'from-slate-700 to-zinc-900' },
    { name: 'House & Club', color: 'from-emerald-500 to-cyan-700' },
    { name: 'Music Videos', color: 'from-indigo-600 to-purple-700', action: onOpenVideos },
    { name: 'DJ Studio', color: 'from-pink-600 to-rose-700', action: onOpenDj },
  ];

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? catalog.filter(
        (c) =>
          c.title.toLowerCase().includes(trimmed) ||
          c.artist.toLowerCase().includes(trimmed) ||
          c.genre.toLowerCase().includes(trimmed) ||
          c.album.toLowerCase().includes(trimmed) ||
          (c.folderName && c.folderName.toLowerCase().includes(trimmed))
      )
    : [];

  return (
    <div className="space-y-6 pb-8">
      <div className="md:hidden relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => onChangeQuery(e.target.value)}
          placeholder="Search songs, videos, or folders..."
          className="w-full h-11 pl-10 pr-4 rounded-full bg-slate-100 dark:bg-[#242424] text-sm text-slate-900 dark:text-white focus:outline-none"
        />
      </div>

      {!trimmed ? (
        <div className="space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Browse smart categories
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => {
                  if (cat.action) cat.action();
                  else onChangeQuery(cat.name);
                }}
                className={`relative h-28 sm:h-32 rounded-xl bg-gradient-to-br ${cat.color} p-4 text-left text-white overflow-hidden hover:scale-[1.01] transition-transform shadow-sm`}
              >
                <span className="font-display font-bold text-lg">{cat.name}</span>
                <Disc3 className="w-16 h-16 opacity-25 absolute -bottom-3 -right-3 rotate-12" />
              </button>
            ))}
          </div>
        </div>
      ) : matches.length === 0 ? (
        <div className="py-16 text-center space-y-2">
          <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
            No results found for "{query}"
          </p>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Try searching another title, vibe, or scan a music folder from your phone.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Top result
            </h3>
            <div
              onClick={() => common.onPlay(matches[0])}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') common.onPlay(matches[0]);
              }}
              className="group relative p-5 rounded-xl bg-slate-100/80 dark:bg-[#181818] hover:bg-slate-200/70 dark:hover:bg-[#242424] transition-colors cursor-pointer space-y-4"
            >
              <div
                className={`w-24 h-24 rounded-lg bg-gradient-to-br ${matches[0].coverGradient} flex items-center justify-center text-white shadow-md`}
              >
                {matches[0].mediaType === 'video' ? (
                  <Clapperboard className="w-9 h-9" />
                ) : (
                  <Disc3 className="w-9 h-9" />
                )}
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold text-slate-900 dark:text-white line-clamp-1">
                  {matches[0].title}
                </div>
                <div className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
                  {SMART_CATEGORY_META[matches[0].smartCategory].title} · {matches[0].artist}
                </div>
              </div>
              <span className="absolute bottom-5 right-5 w-12 h-12 rounded-full bg-[#1DB954] text-black flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Songs &amp; Videos
            </h3>
            <div className="space-y-1">
              {matches.map((item, idx) => (
                <TrackRow
                  key={item.id}
                  index={idx}
                  track={item}
                  isActive={common.currentTrack.id === item.id}
                  isPlaying={common.isPlaying && common.currentTrack.id === item.id}
                  isLiked={common.likedIds.includes(item.id)}
                  playlists={common.playlists}
                  onPlay={common.onPlay}
                  onToggleLike={common.onToggleLike}
                  onAddToQueue={common.onAddToQueue}
                  onAddToPlaylist={common.onAddToPlaylist}
                  onLoadToDeck={common.onLoadToDeck}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const SpotifyPlaylistPage: React.FC<
  CommonProps & {
    playlistId: string;
    onDeletePlaylist: (id: string) => void;
  }
> = ({
  playlistId,
  catalog,
  playlists,
  likedIds,
  currentTrack,
  isPlaying,
  onPlay,
  onToggleLike,
  onAddToQueue,
  onAddToPlaylist,
  onLoadToDeck,
  onOpenArtist,
  onDeletePlaylist,
}) => {
  const [filterText, setFilterText] = useState('');
  const isLikedView = playlistId === 'liked';
  const playlist = playlists.find((p) => p.id === playlistId);

  const tracks = isLikedView
    ? catalog.filter((c) => likedIds.includes(c.id))
    : (playlist?.trackIds
        .map((id) => catalog.find((c) => c.id === id))
        .filter((x): x is MediaItem => Boolean(x)) ?? []);

  const filtered = filterText.trim()
    ? tracks.filter(
        (t) =>
          t.title.toLowerCase().includes(filterText.toLowerCase()) ||
          t.artist.toLowerCase().includes(filterText.toLowerCase())
      )
    : tracks;

  const totalDuration = tracks.reduce((acc, t) => acc + t.duration, 0);
  const lead = tracks[0];

  return (
    <div className="space-y-6 pb-8">
      <div
        className={`rounded-xl p-6 sm:p-8 bg-gradient-to-b ${
          isLikedView
            ? 'from-indigo-700 via-violet-800 to-slate-900/95'
            : `${lead?.coverGradient ?? 'from-violet-700 to-slate-900'}`
        } text-white flex flex-col sm:flex-row sm:items-end gap-6 shadow-md`}
      >
        <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-lg bg-black/25 backdrop-blur-sm shadow-2xl flex items-center justify-center shrink-0">
          {isLikedView ? (
            <Heart className="w-16 h-16 fill-white text-white" />
          ) : (
            <Disc3 className="w-16 h-16 text-white/90" />
          )}
        </div>
        <div className="space-y-2 min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider opacity-90">Playlist</span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance">
            {isLikedView ? 'Liked Songs' : (playlist?.name ?? 'Playlist')}
          </h1>
          <p className="text-sm text-white/85">
            {isLikedView
              ? 'Your saved favorite songs and music videos.'
              : playlist?.description}
          </p>
          <p className="text-xs text-white/80 font-mono-tabular">
            Rudboi · {tracks.length} songs · {Math.round(totalDuration / 60)} min
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => tracks[0] && onPlay(tracks[0])}
            aria-label="Play Playlist"
            className="w-14 h-14 rounded-full bg-[#1DB954] hover:bg-[#1ed760] hover:scale-105 text-black flex items-center justify-center shadow-lg transition-all disabled:opacity-40"
          >
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </button>

          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => {
              const rand = tracks[Math.floor(Math.random() * tracks.length)];
              if (rand) onPlay(rand);
            }}
            title="Shuffle Play"
            className="w-10 h-10 rounded-full border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          {!isLikedView && playlist && (
            <button
              type="button"
              onClick={() => onDeletePlaylist(playlist.id)}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Playlist</span>
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-60">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter in playlist..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-100 dark:bg-white/10 text-xs text-slate-900 dark:text-white focus:outline-none"
          />
        </div>
      </div>

      <div className="hidden sm:grid grid-cols-12 px-4 py-2 border-b border-slate-200 dark:border-white/10 text-xs font-medium text-slate-500 dark:text-zinc-400">
        <div className="col-span-6">Title</div>
        <div className="col-span-4">Folder / Album</div>
        <div className="col-span-2 flex justify-end">
          <Clock3 className="w-4 h-4" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500 dark:text-zinc-400">
          No songs in this playlist yet.
        </div>
      ) : (
        <div className="space-y-1">
          {filtered.map((item, idx) => (
            <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 items-center">
              <div className="sm:col-span-8">
                <TrackRow
                  index={idx}
                  track={item}
                  isActive={currentTrack.id === item.id}
                  isPlaying={isPlaying && currentTrack.id === item.id}
                  isLiked={likedIds.includes(item.id)}
                  playlists={playlists}
                  onPlay={onPlay}
                  onToggleLike={onToggleLike}
                  onAddToQueue={onAddToQueue}
                  onAddToPlaylist={onAddToPlaylist}
                  onLoadToDeck={onLoadToDeck}
                />
              </div>
              <div className="hidden sm:flex sm:col-span-4 items-center justify-between px-3 text-xs text-slate-500 dark:text-zinc-400">
                <button
                  type="button"
                  onClick={() => onOpenArtist(item.artist)}
                  className="truncate hover:underline text-left"
                >
                  {item.folderName || item.album}
                </button>
                <span className="font-mono-tabular shrink-0 ml-2">
                  {formatTime(item.duration)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const SpotifyArtistPage: React.FC<
  CommonProps & {
    artistName: string;
  }
> = ({ artistName, catalog, followedArtists, onToggleFollowArtist, ...common }) => {
  const artistTracks = catalog.filter((c) => c.artist === artistName);
  const sample = artistTracks[0] ?? catalog[0];
  const isFollowing = followedArtists.includes(artistName);

  return (
    <div className="space-y-6 pb-8">
      <div
        className={`rounded-xl p-6 sm:p-8 bg-gradient-to-b ${sample.coverGradient} text-white space-y-3 shadow-md`}
      >
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
          <BadgeCheck className="w-4 h-4 text-sky-300 fill-sky-500/20" />
          <span>{sample.isLocal ? 'Local Artist Folder' : 'Verified Artist'}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
          {artistName}
        </h1>
        <p className="text-sm text-white/85 font-mono-tabular">
          {artistTracks.length} track{artistTracks.length === 1 ? '' : 's'} in library
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => artistTracks[0] && common.onPlay(artistTracks[0])}
          aria-label={`Play ${artistName}`}
          className="w-14 h-14 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <Play className="w-6 h-6 fill-current ml-0.5" />
        </button>

        <button
          type="button"
          onClick={() => onToggleFollowArtist(artistName)}
          className={`px-5 py-2 rounded-full text-xs font-bold border transition-colors ${
            isFollowing
              ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-black dark:border-white'
              : 'border-slate-300 dark:border-zinc-600 text-slate-900 dark:text-white hover:border-slate-900 dark:hover:border-white'
          }`}
        >
          {isFollowing ? 'Following' : 'Follow'}
        </button>
      </div>

      <div className="space-y-2">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Tracks</h2>
        <div className="space-y-1">
          {artistTracks.map((item, idx) => (
            <TrackRow
              key={item.id}
              index={idx}
              track={item}
              isActive={common.currentTrack.id === item.id}
              isPlaying={common.isPlaying && common.currentTrack.id === item.id}
              isLiked={common.likedIds.includes(item.id)}
              playlists={common.playlists}
              onPlay={common.onPlay}
              onToggleLike={common.onToggleLike}
              onAddToQueue={common.onAddToQueue}
              onAddToPlaylist={common.onAddToPlaylist}
              onLoadToDeck={common.onLoadToDeck}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export const SpotifyLyricsView: React.FC<{
  track: MediaItem;
  currentTime: number;
  onSeek: (t: number) => void;
}> = ({ track, currentTime, onSeek }) => {
  return (
    <div
      className={`rounded-xl p-6 sm:p-10 bg-gradient-to-br ${track.coverGradient} text-white min-h-[480px] flex flex-col justify-between shadow-lg`}
    >
      <div className="flex items-center justify-between gap-4 pb-6 border-b border-white/15">
        <div>
          <span className="text-xs font-semibold opacity-80">Synced Lyrics</span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold">{track.title}</h2>
          <p className="text-sm opacity-85">{track.artist}</p>
        </div>
        <span className="font-mono-tabular text-xs opacity-80">{track.bpm} BPM</span>
      </div>

      <div className="py-6 space-y-4">
        {track.lyrics.map((line, i) => {
          const next = track.lyrics[i + 1];
          const active = currentTime >= line.time && (!next || currentTime < next.time);
          return (
            <button
              key={`${line.time}-${i}`}
              type="button"
              onClick={() => onSeek(line.time)}
              className={`block w-full text-left font-display text-xl sm:text-3xl font-bold leading-snug transition-all ${
                active
                  ? 'text-white scale-[1.01] origin-left'
                  : 'text-white/50 hover:text-white/85'
              }`}
            >
              {line.text}
            </button>
          );
        })}
      </div>

      <p className="text-xs opacity-75">Tap any lyric line to jump straight to that timestamp</p>
    </div>
  );
};
