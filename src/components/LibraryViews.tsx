import React from 'react';
import {
  CheckCircle2,
  Clapperboard,
  Headphones,
  Play,
  Sparkles,
} from 'lucide-react';
import { MediaItem, Playlist } from '../types/media';

interface VideoHubProps {
  catalog: MediaItem[];
  onPlay: (track: MediaItem, asVideo?: boolean) => void;
}

export const VideoHubView: React.FC<VideoHubProps> = ({ catalog, onPlay }) => {
  const videos = catalog.filter((c) => c.mediaType === 'video');

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Music Videos
        </h2>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
          Watch videos from your phone or tap Audio Mode anytime to keep listening on the turntable.
        </p>
      </div>

      {videos.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500 dark:text-zinc-400">
          No videos loaded yet. Pick or scan MP4/WebM videos from your phone library.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {videos.map((v) => (
            <div
              key={v.id}
              className="rounded-xl bg-slate-50 dark:bg-[#181818] border border-slate-200 dark:border-white/10 overflow-hidden flex flex-col justify-between"
            >
              <button
                type="button"
                onClick={() => onPlay(v, true)}
                className={`relative h-44 w-full bg-gradient-to-br ${v.coverGradient} p-5 flex flex-col justify-between text-left text-white group`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-medium bg-black/35 backdrop-blur-sm px-2.5 py-1 rounded-md">
                    {v.folderName || v.sourceLabel}
                  </span>
                  <span className="w-10 h-10 rounded-full bg-[#1DB954] text-black flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </span>
                </div>
                <div>
                  <div className="font-display font-bold text-lg leading-snug line-clamp-2">
                    {v.title}
                  </div>
                  <div className="text-xs text-white/85 mt-1">
                    {v.artist} · {v.genre}
                  </div>
                </div>
              </button>

              <div className="p-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPlay(v, true)}
                  className="flex-1 py-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Clapperboard className="w-3.5 h-3.5" />
                  <span>Watch Video</span>
                </button>
                <button
                  type="button"
                  onClick={() => onPlay(v, false)}
                  className="flex-1 py-2 rounded-full bg-slate-200/80 dark:bg-white/10 hover:bg-[#1DB954] hover:text-black text-xs font-semibold text-slate-800 dark:text-zinc-200 inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>Play Audio</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const FeaturesChecklistView: React.FC<{ playlists?: Playlist[] }> = () => {
  const groups = [
    {
      title: 'Phone Music & Smart Categorization',
      items: [
        'One-tap Scan Phone Folder or Pick Songs & Videos (MP3, M4A, WAV, FLAC, OPUS, MP4, WebM)',
        'Automatic filename cleanup (extracts Artist & Title cleanly)',
        'Smart Auto-Categories: Music Videos, Songs & Singles, DJ Mixes, Podcasts & Voice Notes, Short Clips',
        'Auto-detected Vibes (Afrobeats, Amapiano, Hip-Hop & Drill, House, Gospel, Lo-Fi) & Folder filters',
        'Persistent IndexedDB phone library storage across reloads',
      ],
    },
    {
      title: 'Spotify Design & Core Experience',
      items: [
        'Authentic Spotify 3-column desktop layout + mobile bottom navigation',
        'Collapsible Your Library sidebar, 2×4 quick-picks, and Browse Smart Categories',
        'Playlist detail pages, Verified Artist profiles, Liked Songs, and Up Next queue',
        'Clean Light theme default with instant Spotify Dark (#121212 / #000000) toggle',
      ],
    },
    {
      title: 'Seamless Video & Turntable Switching',
      items: [
        'One-tap Video ↔ Audio switching ("Listening as audio" / "Return to Video") at exact timestamp',
        'Rotating Vinyl Turntable with animated tonearm and touch/mouse scratching',
        'Custom rotating discs: Rudboi Portrait, Album Art, Man Utd Crest, & 5 United Legends',
        'Picture-in-Picture support for phone videos',
      ],
    },
    {
      title: 'DJ Booth & Rudboi Exclusives',
      items: [
        'Dual-Deck DJ Mixer (Deck A & Deck B) with BPM Sync, Crossfader, and Hot Cues',
        '10-Band Graphic Equalizer + Bass Boost, DJ Filter Sweep, Echo, and live FFT Spectrum',
        '8D Spatial Orbit Audio, Vinyl Crackle ambience, and Live DJ Soundboard (Airhorn, Sub Drop, Pull-Up)',
        'Car Mode (Drive-Safe UI), Tap-to-Seek Synced Lyrics, A-B Section Looper, and Sleep Timer',
      ],
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#1DB954]" />
          <span>Rudboi Player Feature Checklist</span>
        </h2>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
          Built around your phone&apos;s music and videos with smart categorization and Spotify polish.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groups.map((group) => (
          <div
            key={group.title}
            className="rounded-xl bg-slate-50 dark:bg-[#181818] border border-slate-200 dark:border-white/10 p-5 space-y-3"
          >
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              {group.title}
            </h3>
            <ul className="space-y-2.5">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-zinc-300"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#1DB954] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
