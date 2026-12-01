import React from 'react';
import {
  Car,
  Clapperboard,
  Disc3,
  Flame,
  Headphones,
  Heart,
  ListMusic,
  Maximize2,
  Orbit,
  Play,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { DISC_SKINS } from '../data/catalog';
import { DiscSkinId, MediaItem } from '../types/media';
import { VinylTurntable } from './VinylTurntable';
import { MusicVideoStage } from './MusicVideoStage';
import { dspEngine } from '../audio/dspEngine';
import { SMART_CATEGORY_META } from '../utils/smartCategorizer';

interface SpotifyRightPanelProps {
  mode: 'now-playing' | 'queue' | 'devices';
  onChangeMode: (mode: 'now-playing' | 'queue' | 'devices') => void;
  onClose: () => void;
  onExpandFull: () => void;
  track: MediaItem;
  isPlaying: boolean;
  isVideoMode: boolean;
  hasLocalVideoElement: boolean;
  currentTime: number;
  duration: number;
  isLiked: boolean;
  selectedSkin: DiscSkinId;
  orbit8d: boolean;
  vinylCrackle: boolean;
  followedArtists: string[];
  queue: MediaItem[];
  harmonicMatches: MediaItem[];
  recentTracks: MediaItem[];
  onSeek: (t: number) => void;
  onToggleLike: () => void;
  onSelectSkin: (skin: DiscSkinId) => void;
  onToggleVideoMode: () => void;
  onOpenArtist: (artist: string) => void;
  onToggleFollowArtist: (artist: string) => void;
  onPlayTrack: (track: MediaItem) => void;
  onToggle8dOrbit: () => void;
  onToggleVinylCrackle: () => void;
  onOpenCarMode: () => void;
  onTriggerPullUp: () => void;
}

export const SpotifyRightPanel: React.FC<SpotifyRightPanelProps> = ({
  mode,
  onChangeMode,
  onClose,
  onExpandFull,
  track,
  isPlaying,
  isVideoMode,
  hasLocalVideoElement,
  currentTime,
  duration,
  isLiked,
  selectedSkin,
  orbit8d,
  vinylCrackle,
  followedArtists,
  queue,
  harmonicMatches,
  recentTracks,
  onSeek,
  onToggleLike,
  onSelectSkin,
  onToggleVideoMode,
  onOpenArtist,
  onToggleFollowArtist,
  onPlayTrack,
  onToggle8dOrbit,
  onToggleVinylCrackle,
  onOpenCarMode,
  onTriggerPullUp,
}) => {
  const unitedSkins = DISC_SKINS.filter((s) => s.category === 'united');
  const isFollowing = followedArtists.includes(track.artist);

  return (
    <aside className="hidden xl:flex flex-col w-[336px] shrink-0 rounded-xl bg-white dark:bg-[#121212] border border-slate-200/80 dark:border-white/[0.06] overflow-hidden">
      {/* Header */}
      <div className="px-4 h-14 flex items-center justify-between gap-2 border-b border-slate-100 dark:border-white/[0.06] shrink-0">
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'now-playing', label: 'Now Playing' },
              { id: 'queue', label: 'Queue' },
              { id: 'devices', label: 'Audio FX' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeMode(tab.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === tab.id
                  ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-white/10'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onExpandFull}
            title="Expand Fullscreen Turntable / Video"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close panel"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {mode === 'now-playing' && (
          <>
            {isVideoMode ? (
              <div className="space-y-3">
                <div className="w-full aspect-video rounded-xl overflow-hidden bg-black border border-slate-200 dark:border-white/10">
                  {hasLocalVideoElement ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 text-white bg-slate-900">
                      <Clapperboard className="w-7 h-7 text-violet-400 mb-2" />
                      <p className="text-xs font-semibold">Phone video playing</p>
                      <button
                        type="button"
                        onClick={onExpandFull}
                        className="mt-2 px-3 py-1.5 rounded-full bg-violet-600 text-xs font-semibold"
                      >
                        Open Video Theater
                      </button>
                    </div>
                  ) : (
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
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-3">
                <VinylTurntable
                  track={track}
                  isPlaying={isPlaying}
                  skin={selectedSkin}
                  currentTime={currentTime}
                  duration={duration}
                  onScratchSeek={onSeek}
                  size="md"
                />
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSelectSkin('rudboi')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                      selectedSkin === 'rudboi'
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-black dark:border-white'
                        : 'border-slate-200 dark:border-white/15 text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    Rudboi
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSkin('album')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                      selectedSkin === 'album'
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-black dark:border-white'
                        : 'border-slate-200 dark:border-white/15 text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    Album Art
                  </button>
                  <select
                    aria-label="Manchester United Vinyl Skin"
                    value={unitedSkins.some((s) => s.id === selectedSkin) ? selectedSkin : ''}
                    onChange={(e) => {
                      if (e.target.value) onSelectSkin(e.target.value as DiscSkinId);
                    }}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium border cursor-pointer ${
                      unitedSkins.some((s) => s.id === selectedSkin)
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-transparent border-slate-200 dark:border-white/15 text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    <option value="" disabled className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white">
                      Man Utd
                    </option>
                    {unitedSkins.map((s) => (
                      <option
                        key={s.id}
                        value={s.id}
                        className="bg-white dark:bg-zinc-900 text-slate-900 dark:text-white"
                      >
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={onExpandFull}
                    className="font-display font-bold text-lg text-slate-900 dark:text-white hover:underline text-left line-clamp-1"
                  >
                    {track.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenArtist(track.artist)}
                    className="text-sm text-slate-500 dark:text-zinc-400 hover:underline text-left block truncate"
                  >
                    {track.artist}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleLike}
                  aria-label="Like"
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isLiked ? 'fill-[#1DB954] text-[#1DB954]' : 'text-slate-400 dark:text-zinc-400'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleVideoMode}
                className="w-full h-10 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                {isVideoMode ? (
                  <>
                    <Headphones className="w-3.5 h-3.5" />
                    <span>Switch to Audio (Turntable)</span>
                  </>
                ) : (
                  <>
                    <Clapperboard className="w-3.5 h-3.5" />
                    <span>Return to Video</span>
                  </>
                )}
              </button>
            </div>

            {/* Smart Category & Source Card */}
            <div className="rounded-xl overflow-hidden bg-slate-50 dark:bg-[#1F1F1F] border border-slate-200/80 dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => onOpenArtist(track.artist)}
                className={`w-full h-24 bg-gradient-to-br ${track.coverGradient} p-4 flex flex-col justify-between text-left text-white`}
              >
                <span className="text-[11px] font-semibold opacity-90">
                  {SMART_CATEGORY_META[track.smartCategory].title}
                </span>
                <span className="font-display font-bold text-lg truncate">{track.artist}</span>
              </button>
              <div className="p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-zinc-400">
                    {track.folderName ? `Folder: ${track.folderName}` : track.album}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleFollowArtist(track.artist)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                      isFollowing
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-black dark:border-white'
                        : 'border-slate-300 dark:border-zinc-600 text-slate-800 dark:text-white'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Smart-tagged as {track.genre} · {track.bpm} BPM · {track.musicalKey}.
                </p>
              </div>
            </div>
          </>
        )}

        {mode === 'queue' && (
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-bold text-slate-500 dark:text-zinc-400 mb-2 flex items-center gap-1.5">
                <ListMusic className="w-3.5 h-3.5" />
                <span>Next in queue ({queue.length})</span>
              </h3>
              {queue.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400 py-2">
                  Queue is empty. Smart BPM Matches are ready below.
                </p>
              ) : (
                <div className="space-y-1">
                  {queue.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onPlayTrack(item)}
                      className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-left"
                    >
                      <div
                        className={`w-10 h-10 rounded-md bg-gradient-to-br ${item.coverGradient} flex items-center justify-center text-white shrink-0`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          {item.artist}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06]">
              <h3 className="text-xs font-bold text-slate-500 dark:text-zinc-400 mb-2">
                Harmonic BPM Matches ({track.bpm} BPM)
              </h3>
              <div className="space-y-1">
                {harmonicMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPlayTrack(item)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-left"
                  >
                    <div
                      className={`w-10 h-10 rounded-md bg-gradient-to-br ${item.coverGradient} flex items-center justify-center text-white shrink-0`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                        {item.bpm} BPM · {item.musicalKey}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {recentTracks.length > 0 && (
              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                <h3 className="text-xs font-bold text-slate-500 dark:text-zinc-400 mb-2">
                  Recently Played
                </h3>
                <div className="space-y-1">
                  {recentTracks.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onPlayTrack(item)}
                      className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-left"
                    >
                      <div
                        className={`w-9 h-9 rounded-md bg-gradient-to-br ${item.coverGradient} shrink-0`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-slate-800 dark:text-zinc-200 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          {item.artist}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {mode === 'devices' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggle8dOrbit}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  orbit8d
                    ? 'bg-violet-600 border-violet-600 text-white'
                    : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-200'
                }`}
              >
                <Orbit className="w-4 h-4 mb-1.5" />
                <div className="text-xs font-semibold">8D Spatial</div>
                <div className="text-[11px] opacity-80">{orbit8d ? 'Active' : 'Off'}</div>
              </button>

              <button
                type="button"
                onClick={onToggleVinylCrackle}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  vinylCrackle
                    ? 'bg-amber-600 border-amber-600 text-white'
                    : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-200'
                }`}
              >
                <Disc3 className="w-4 h-4 mb-1.5" />
                <div className="text-xs font-semibold">Vinyl Crackle</div>
                <div className="text-[11px] opacity-80">{vinylCrackle ? 'Warm' : 'Off'}</div>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenCarMode}
              className="w-full p-3 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white"
            >
              <span className="flex items-center gap-2">
                <Car className="w-4 h-4 text-violet-500" />
                <span>Launch Car Mode UI</span>
              </span>
              <span className="text-slate-400">Open</span>
            </button>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                Live DJ Soundboard
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => dspEngine.playAirhorn()}
                  className="py-2.5 px-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-xs font-semibold flex flex-col items-center gap-1"
                >
                  <Flame className="w-4 h-4" />
                  <span>Airhorn</span>
                </button>
                <button
                  type="button"
                  onClick={() => dspEngine.playBassDrop()}
                  className="py-2.5 px-2 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-300 text-xs font-semibold flex flex-col items-center gap-1"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Sub Drop</span>
                </button>
                <button
                  type="button"
                  onClick={onTriggerPullUp}
                  className="py-2.5 px-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-300 text-xs font-semibold flex flex-col items-center gap-1"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Pull Up</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
