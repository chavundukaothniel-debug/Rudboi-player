import React, { useState } from 'react';
import {
  CheckSquare,
  Clapperboard,
  Disc3,
  FolderSearch,
  Heart,
  Library,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Plus,
  Sliders,
  Smartphone,
  User,
} from 'lucide-react';
import { MediaItem, NavSection, Playlist } from '../types/media';

interface SpotifySidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeNav: NavSection;
  selectedPlaylistId: string;
  playlists: Playlist[];
  likedCount: number;
  phoneFilesCount: number;
  catalog: MediaItem[];
  followedArtists: string[];
  onOpenPlaylist: (id: string) => void;
  onOpenNav: (nav: NavSection) => void;
  onOpenArtist: (artist: string) => void;
  onCreateQuickPlaylist: () => void;
  onScanFiles: (files: FileList | null) => void;
}

export const SpotifySidebar: React.FC<SpotifySidebarProps> = ({
  collapsed,
  onToggleCollapse,
  activeNav,
  selectedPlaylistId,
  playlists,
  likedCount,
  phoneFilesCount,
  catalog,
  followedArtists,
  onOpenPlaylist,
  onOpenNav,
  onOpenArtist,
  onCreateQuickPlaylist,
  onScanFiles,
}) => {
  const [filter, setFilter] = useState<'all' | 'playlists' | 'artists'>('all');
  const artists = Array.from(new Set(catalog.map((c) => c.artist)));

  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 rounded-xl bg-white dark:bg-[#121212] border border-slate-200/80 dark:border-white/[0.06] overflow-hidden transition-all duration-200 ${
        collapsed ? 'w-[76px]' : 'w-[272px] xl:w-[296px]'
      }`}
    >
      {/* Library Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand Your Library' : 'Collapse Your Library'}
          className="flex items-center gap-2.5 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors min-w-0"
        >
          <Library className="w-6 h-6 shrink-0" />
          {!collapsed && (
            <span className="font-display font-bold text-sm tracking-tight whitespace-nowrap">
              Your Library
            </span>
          )}
        </button>

        {!collapsed && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onCreateQuickPlaylist}
              title="Create playlist"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {collapsed && (
        <div className="flex justify-center pb-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Chips */}
      {!collapsed && (
        <div className="px-4 pb-3 flex items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'playlists', label: 'Playlists' },
              { id: 'artists', label: 'Artists' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-black'
                  : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200 hover:bg-slate-200 dark:hover:bg-white/15'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Scrollable Library Items */}
      <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
        {/* On This Phone & Smart Categories */}
        {filter !== 'artists' && (
          <button
            type="button"
            onClick={() => onOpenNav('device')}
            className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors text-left ${
              activeNav === 'device'
                ? 'bg-slate-100 dark:bg-white/10'
                : 'hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
            }`}
          >
            <div className="w-12 h-12 rounded-md bg-[#1DB954] flex items-center justify-center text-black shrink-0 shadow-sm">
              <Smartphone className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  On This Phone
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                  <Pin className="w-3 h-3 text-[#1DB954] shrink-0 fill-current" />
                  <span>Smart Library · {phoneFilesCount} files</span>
                </div>
              </div>
            )}
          </button>
        )}

        {/* Liked Songs */}
        {filter !== 'artists' && (
          <button
            type="button"
            onClick={() => onOpenPlaylist('liked')}
            className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors text-left ${
              activeNav === 'playlist' && selectedPlaylistId === 'liked'
                ? 'bg-slate-100 dark:bg-white/10'
                : 'hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
            }`}
          >
            <div className="w-12 h-12 rounded-md bg-gradient-to-br from-indigo-700 via-violet-600 to-teal-300 flex items-center justify-center text-white shrink-0 shadow-sm">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  Liked Songs
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                  Playlist · {likedCount} songs
                </div>
              </div>
            )}
          </button>
        )}

        {/* Video Hub & DJ Booth */}
        {filter === 'all' && (
          <>
            <button
              type="button"
              onClick={() => onOpenNav('videos')}
              className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors text-left ${
                activeNav === 'videos'
                  ? 'bg-slate-100 dark:bg-white/10'
                  : 'hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
              }`}
            >
              <div className="w-12 h-12 rounded-md bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white shrink-0">
                <Clapperboard className="w-5 h-5" />
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    Music Videos
                  </div>
                  <div className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                    Video Hub · Audio Switch
                  </div>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenNav('dj')}
              className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors text-left ${
                activeNav === 'dj'
                  ? 'bg-slate-100 dark:bg-white/10'
                  : 'hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
              }`}
            >
              <div className="w-12 h-12 rounded-md bg-gradient-to-br from-rose-600 to-amber-500 flex items-center justify-center text-white shrink-0">
                <Sliders className="w-5 h-5" />
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    Rudboi DJ Booth
                  </div>
                  <div className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                    Dual-Deck Mixer · 10-Band EQ
                  </div>
                </div>
              )}
            </button>
          </>
        )}

        {/* User Playlists */}
        {filter !== 'artists' &&
          playlists.map((pl) => {
            const firstTrack = catalog.find((c) => c.id === pl.trackIds[0]);
            const grad = firstTrack?.coverGradient ?? 'from-slate-600 to-slate-800';
            const isSelected = activeNav === 'playlist' && selectedPlaylistId === pl.id;
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => onOpenPlaylist(pl.id)}
                className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors text-left ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-white/10'
                    : 'hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-md bg-gradient-to-br ${grad} flex items-center justify-center text-white shrink-0`}
                >
                  <Disc3 className="w-5 h-5 opacity-90" />
                </div>
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {pl.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                      Playlist · {pl.trackIds.length} songs
                    </div>
                  </div>
                )}
              </button>
            );
          })}

        {/* Artists */}
        {filter === 'artists' &&
          artists.map((artist) => {
            const sample = catalog.find((c) => c.artist === artist);
            const isFollowing = followedArtists.includes(artist);
            return (
              <button
                key={artist}
                type="button"
                onClick={() => onOpenArtist(artist)}
                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100/80 dark:hover:bg-white/[0.06] transition-colors text-left"
              >
                <div
                  className={`w-12 h-12 rounded-full bg-gradient-to-br ${
                    sample?.coverGradient ?? 'from-violet-600 to-cyan-500'
                  } flex items-center justify-center text-white shrink-0`}
                >
                  <User className="w-5 h-5" />
                </div>
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {artist}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                      Artist {isFollowing ? '· Following' : ''}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
      </div>

      {/* Bottom Phone Scanner Action */}
      <div className="p-3 border-t border-slate-100 dark:border-white/[0.06] space-y-1.5">
        <label
          title="Scan or pick music & video files from your phone"
          className="w-full h-10 px-3 rounded-lg bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <FolderSearch className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="truncate">Add Phone Music &amp; Video</span>}
          <input
            type="file"
            accept="audio/*,video/*,.mp3,.m4a,.wav,.ogg,.flac,.aac,.opus,.mp4,.webm,.mov"
            multiple
            className="sr-only"
            onChange={(e) => onScanFiles(e.target.files)}
          />
        </label>

        {!collapsed && (
          <button
            type="button"
            onClick={() => onOpenNav('features')}
            className={`w-full h-9 px-3 rounded-lg flex items-center gap-2 text-xs font-medium transition-colors ${
              activeNav === 'features'
                ? 'text-[#16A34A] dark:text-[#1DB954] bg-emerald-50 dark:bg-emerald-950/30'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Feature Checklist</span>
          </button>
        )}
      </div>
    </aside>
  );
};
