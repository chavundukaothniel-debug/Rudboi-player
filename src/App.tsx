import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Car,
  Clapperboard,
  Compass,
  Disc3,
  Headphones,
  Heart,
  Home,
  ListMusic,
  Maximize2,
  Mic2,
  MonitorSpeaker,
  Moon,
  PanelRight,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  Smartphone,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  EQ_PRESETS,
  INITIAL_CATALOG,
  INITIAL_PLAYLISTS,
} from './data/catalog';
import {
  DiscSkinId,
  EqPresetId,
  MediaItem,
  NavSection,
  Playlist,
  RepeatMode,
} from './types/media';
import { generateTrackAudioBlob } from './audio/synthEngine';
import { dspEngine } from './audio/dspEngine';
import {
  clearAllPhoneFiles,
  getAllPhoneFiles,
  removePhoneFile,
  savePhoneFile,
} from './utils/phoneLibraryDb';
import { buildPhoneMediaItem, classifySmartMedia } from './utils/smartCategorizer';
import { formatTime } from './utils/format';
import {
  FeaturesChecklistView,
  VideoHubView,
} from './components/LibraryViews';
import { PhoneLibraryView } from './components/PhoneLibraryView';
import { DjBoothView } from './components/DjBoothView';
import { NowPlayingView } from './components/NowPlayingView';
import { CarModeOverlay } from './components/CarModeOverlay';
import { VinylCenterArt } from './components/VinylCenterArt';
import { SpotifySidebar } from './components/SpotifySidebar';
import { SpotifyRightPanel } from './components/SpotifyRightPanel';
import {
  SpotifyArtistPage,
  SpotifyHomeView,
  SpotifyLyricsView,
  SpotifyPlaylistPage,
  SpotifySearchView,
} from './components/SpotifyMainViews';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

const AUDIO_VIDEO_EXT = /\.(mp3|m4a|wav|ogg|flac|aac|opus|amr|mp4|webm|mov|mkv|m4v)$/i;

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('rudboi_theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('rudboi_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Catalog (Starter + Persistent Phone Music & Videos)
  const [showSamples, setShowSamples] = useState(true);
  const [phoneItems, setPhoneItems] = useState<MediaItem[]>([]);
  const catalog = useMemo(
    () => (showSamples ? [...phoneItems, ...INITIAL_CATALOG] : phoneItems.length > 0 ? phoneItems : INITIAL_CATALOG),
    [phoneItems, showSamples]
  );

  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    try {
      const saved = localStorage.getItem('rudboi_playlists');
      return saved ? (JSON.parse(saved) as Playlist[]) : INITIAL_PLAYLISTS;
    } catch {
      return INITIAL_PLAYLISTS;
    }
  });
  const [likedIds, setLikedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('rudboi_likes');
      return saved ? (JSON.parse(saved) as string[]) : ['hulengende-wine', 'stretford-end-99'];
    } catch {
      return ['hulengende-wine', 'stretford-end-99'];
    }
  });
  const [followedArtists, setFollowedArtists] = useState<string[]>(['Hulengende', 'Red Devils Collective']);
  const [recentIds, setRecentIds] = useState<string[]>(['hulengende-wine', 'stretford-end-99']);

  useEffect(() => {
    try {
      localStorage.setItem('rudboi_playlists', JSON.stringify(playlists));
    } catch {
      // ignore
    }
  }, [playlists]);

  useEffect(() => {
    try {
      localStorage.setItem('rudboi_likes', JSON.stringify(likedIds));
    } catch {
      // ignore
    }
  }, [likedIds]);

  // Hydrate phone files from IndexedDB on load
  useEffect(() => {
    getAllPhoneFiles()
      .then((records) => {
        if (records.length === 0) return;
        const hydrated: MediaItem[] = records
          .sort((a, b) => b.savedAt - a.savedAt)
          .map((rec) => ({
            ...rec.item,
            localUrl: URL.createObjectURL(rec.blob),
          }));
        setPhoneItems(hydrated);
      })
      .catch(() => {});
  }, []);

  // Navigation & Panels
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string>('liked');
  const [selectedArtistName, setSelectedArtistName] = useState<string>('Hulengende');
  const [searchQuery, setSearchQuery] = useState('');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [rightPanelMode, setRightPanelMode] = useState<'now-playing' | 'queue' | 'devices'>('now-playing');

  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const [carModeOpen, setCarModeOpen] = useState(false);

  // Playback State
  const mediaRef = useRef<HTMLVideoElement | null>(null);
  const videoMountRef = useRef<HTMLDivElement | null>(null);

  const [currentTrack, setCurrentTrack] = useState<MediaItem>(INITIAL_CATALOG[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVideoMode, setIsVideoMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(INITIAL_CATALOG[0].duration);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [queue, setQueue] = useState<MediaItem[]>([]);
  const [selectedSkin, setSelectedSkin] = useState<DiscSkinId>('rudboi');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // DSP / DJ FX State
  const [eqPreset, setEqPreset] = useState<EqPresetId>('flat');
  const [eqGains, setEqGains] = useState<number[]>(EQ_PRESETS.flat.gains);
  const [bassBoost, setBassBoost] = useState(0);
  const [filterSweep, setFilterSweep] = useState(0);
  const [echoWet, setEchoWet] = useState(0);
  const [crossfadeSec, setCrossfadeSec] = useState(4);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [orbit8d, setOrbit8d] = useState(false);
  const [vinylCrackle, setVinylCrackle] = useState(false);
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number | null>(null);

  // DJ Decks
  const [deckATrack, setDeckATrack] = useState<MediaItem>(INITIAL_CATALOG[0]);
  const [deckBTrack, setDeckBTrack] = useState<MediaItem>(INITIAL_CATALOG[2]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    if (!mediaRef.current) return;
    mediaRef.current.volume = isMuted ? 0 : volume;
    mediaRef.current.playbackRate = playbackRate;
  }, [volume, isMuted, playbackRate]);

  const ensureDspAttached = useCallback(() => {
    if (!mediaRef.current) return;
    dspEngine.attachMediaElement(mediaRef.current);
    dspEngine.setEqGains(eqGains);
    dspEngine.setBassBoost(bassBoost);
    dspEngine.setDjFilterSweep(filterSweep);
    dspEngine.setEchoWet(echoWet);
    dspEngine.set8dOrbit(orbit8d);
  }, [eqGains, bassBoost, filterSweep, echoWet, orbit8d]);

  const loadedTrackIdRef = useRef<string | null>(null);

  const loadAndPlayTrack = useCallback(
    async (track: MediaItem, autoPlay: boolean) => {
      const el = mediaRef.current;
      if (!el) return;

      ensureDspAttached();
      setCurrentTrack(track);
      setRecentIds((prev) => [track.id, ...prev.filter((id) => id !== track.id)].slice(0, 12));
      setLoopA(null);
      setLoopB(null);

      if (loadedTrackIdRef.current !== track.id) {
        loadedTrackIdRef.current = track.id;
        setCurrentTime(0);
        setDuration(track.duration);

        let srcUrl = track.localUrl;
        if (!srcUrl) {
          const generated = await generateTrackAudioBlob(
            track.id,
            track.synthPreset,
            track.bpm,
            track.duration
          );
          srcUrl = generated.url;
        }
        el.src = srcUrl;
        el.load();
      }

      if (autoPlay) {
        try {
          await el.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    },
    [ensureDspAttached]
  );

  useEffect(() => {
    void loadAndPlayTrack(INITIAL_CATALOG[0], false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlayTrack = useCallback(
    (track: MediaItem, asVideo?: boolean) => {
      if (typeof asVideo === 'boolean') {
        setIsVideoMode(asVideo);
        if (asVideo) setNowPlayingOpen(true);
      } else if (track.id !== currentTrack.id) {
        setIsVideoMode(false);
      }

      if (track.id === currentTrack.id && loadedTrackIdRef.current === track.id) {
        const el = mediaRef.current;
        if (!el) return;
        ensureDspAttached();
        if (typeof asVideo === 'boolean' && asVideo && !isPlaying) {
          void el.play().then(() => setIsPlaying(true)).catch(() => {});
          return;
        }
        if (isPlaying && typeof asVideo !== 'boolean') {
          el.pause();
          setIsPlaying(false);
        } else {
          void el.play().then(() => setIsPlaying(true)).catch(() => {});
        }
        return;
      }

      void loadAndPlayTrack(track, true);
    },
    [currentTrack.id, ensureDspAttached, isPlaying, loadAndPlayTrack]
  );

  const handleTogglePlay = useCallback(() => {
    const el = mediaRef.current;
    if (!el) return;
    ensureDspAttached();
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      void el.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [ensureDspAttached, isPlaying]);

  const handleSeek = useCallback(
    (time: number) => {
      const el = mediaRef.current;
      if (!el) return;
      const clamped = Math.max(0, Math.min(el.duration || duration || 1, time));
      el.currentTime = clamped;
      setCurrentTime(clamped);
    },
    [duration]
  );

  const handleNext = useCallback(() => {
    if (queue.length > 0) {
      const [nextItem, ...rest] = queue;
      setQueue(rest);
      void loadAndPlayTrack(nextItem, true);
      return;
    }
    const idx = catalog.findIndex((c) => c.id === currentTrack.id);
    if (shuffle && catalog.length > 1) {
      let randIdx = idx;
      while (randIdx === idx) {
        randIdx = Math.floor(Math.random() * catalog.length);
      }
      void loadAndPlayTrack(catalog[randIdx], true);
      return;
    }
    const nextIdx = (idx + 1) % catalog.length;
    void loadAndPlayTrack(catalog[nextIdx], true);
  }, [catalog, currentTrack.id, loadAndPlayTrack, queue, shuffle]);

  const handlePrev = useCallback(() => {
    if (currentTime > 3) {
      handleSeek(0);
      return;
    }
    const idx = catalog.findIndex((c) => c.id === currentTrack.id);
    const prevIdx = (idx - 1 + catalog.length) % catalog.length;
    void loadAndPlayTrack(catalog[prevIdx], true);
  }, [catalog, currentTime, currentTrack.id, handleSeek, loadAndPlayTrack]);

  const handleTimeUpdate = () => {
    const el = mediaRef.current;
    if (!el) return;
    const t = el.currentTime;
    setCurrentTime(t);

    if (loopA !== null && loopB !== null && loopB > loopA && t >= loopB) {
      el.currentTime = loopA;
      return;
    }

    if (crossfadeSec > 0 && duration > crossfadeSec + 2) {
      const remaining = duration - t;
      if (remaining > 0 && remaining <= crossfadeSec) {
        const fadeVol = Math.max(0.15, remaining / crossfadeSec) * (isMuted ? 0 : volume);
        el.volume = fadeVol;
      } else {
        el.volume = isMuted ? 0 : volume;
      }
    }
  };

  const handleTrackEnded = () => {
    if (repeatMode === 'one') {
      handleSeek(0);
      void mediaRef.current?.play().catch(() => {});
      return;
    }
    if (repeatMode === 'off' && queue.length === 0) {
      const idx = catalog.findIndex((c) => c.id === currentTrack.id);
      if (idx === catalog.length - 1) {
        setIsPlaying(false);
        return;
      }
    }
    handleNext();
  };

  useEffect(() => {
    if (sleepSecondsLeft === null) return;
    if (sleepSecondsLeft <= 0) {
      mediaRef.current?.pause();
      setIsPlaying(false);
      setSleepSecondsLeft(null);
      showToast('Sleep timer finished — playback paused');
      return;
    }
    const timer = window.setTimeout(() => {
      setSleepSecondsLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [sleepSecondsLeft, showToast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        handleSeek(currentTime + 5);
      } else if (e.code === 'ArrowLeft') {
        handleSeek(currentTime - 5);
      } else if (e.key.toLowerCase() === 'v') {
        setIsVideoMode((v) => !v);
      } else if (e.key.toLowerCase() === 'm') {
        setIsMuted((m) => !m);
      } else if (e.key.toLowerCase() === 'd') {
        setActiveNav('dj');
        setNowPlayingOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentTime, handleSeek, handleTogglePlay]);

  // Smart Phone Folder & File Scanner with IndexedDB persistence
  const handleScanFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const validFiles = Array.from(files).filter(
        (f) =>
          f.type.startsWith('audio/') ||
          f.type.startsWith('video/') ||
          AUDIO_VIDEO_EXT.test(f.name)
      );

      if (validFiles.length === 0) {
        showToast('No supported audio or video files found in selection');
        return;
      }

      const added: MediaItem[] = validFiles.map((file) => {
        const item = buildPhoneMediaItem(file, 180);
        const relPath =
          (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;

        // Probe real duration asynchronously and re-classify mixes/clips accurately
        const probe = document.createElement(item.mediaType === 'video' ? 'video' : 'audio');
        probe.src = item.localUrl!;
        probe.onloadedmetadata = () => {
          const realDur =
            Number.isFinite(probe.duration) && probe.duration > 0
              ? Math.round(probe.duration)
              : 180;
          const refined = classifySmartMedia(file.name, relPath, item.mediaType, realDur);
          const updatedItem: MediaItem = {
            ...item,
            duration: realDur,
            smartCategory: refined.smartCategory,
            genre: refined.genre,
            folderName: refined.folderName,
          };
          setPhoneItems((prev) =>
            prev.map((p) => (p.id === item.id ? updatedItem : p))
          );
          const { localUrl: _omit, ...storable } = updatedItem;
          void savePhoneFile({
            id: updatedItem.id,
            item: storable,
            blob: file,
            savedAt: Date.now(),
          });
        };

        // Save immediately as well
        const { localUrl: _omit, ...initialStorable } = item;
        void savePhoneFile({
          id: item.id,
          item: initialStorable,
          blob: file,
          savedAt: Date.now(),
        });

        return item;
      });

      setPhoneItems((prev) => [...added, ...prev]);
      setActiveNav('device');
      showToast(
        `Smart-categorized ${added.length} phone file${added.length > 1 ? 's' : ''}`
      );
      if (added[0]) {
        void loadAndPlayTrack(added[0], true);
        setIsVideoMode(added[0].mediaType === 'video');
      }
    },
    [loadAndPlayTrack, showToast]
  );

  const handleRemoveDeviceFile = async (id: string) => {
    await removePhoneFile(id);
    setPhoneItems((prev) => prev.filter((p) => p.id !== id));
    showToast('Removed from phone library');
  };

  const handleClearAllDeviceFiles = async () => {
    await clearAllPhoneFiles();
    setPhoneItems([]);
    setShowSamples(true);
    showToast('Cleared imported phone files');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files?.length) {
      handleScanFiles(e.dataTransfer.files);
    }
  };

  const harmonicMatches = useMemo(() => {
    return catalog
      .filter((c) => c.id !== currentTrack.id)
      .sort((a, b) => Math.abs(a.bpm - currentTrack.bpm) - Math.abs(b.bpm - currentTrack.bpm))
      .slice(0, 3);
  }, [catalog, currentTrack]);

  const recentTracks = useMemo(
    () =>
      recentIds
        .map((id) => catalog.find((c) => c.id === id))
        .filter((x): x is MediaItem => Boolean(x)),
    [catalog, recentIds]
  );

  const handleSelectEqPreset = (preset: EqPresetId) => {
    setEqPreset(preset);
    const gains = [...EQ_PRESETS[preset].gains];
    setEqGains(gains);
    dspEngine.setEqGains(gains);
  };

  const handleChangeEqBand = (index: number, db: number) => {
    const next = [...eqGains];
    next[index] = db;
    setEqGains(next);
    dspEngine.setEqGains(next);
  };

  const isLocalVideoPlaying = Boolean(currentTrack.isLocal && currentTrack.mediaType === 'video');
  const showNativeVideoFrame = nowPlayingOpen && isVideoMode && isLocalVideoPlaying;
  const [videoRect, setVideoRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    if (!showNativeVideoFrame) {
      setVideoRect(null);
      return;
    }
    const updateRect = () => {
      const box = videoMountRef.current;
      if (!box) return;
      const r = box.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setVideoRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      }
    };
    updateRect();
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);
    const id = window.setInterval(updateRect, 200);
    return () => {
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
      window.clearInterval(id);
    };
  }, [showNativeVideoFrame]);

  const sharedListProps = {
    catalog,
    playlists,
    currentTrack,
    currentTrackId: currentTrack.id,
    isPlaying,
    likedIds,
    followedArtists,
    onPlay: handlePlayTrack,
    onToggleLike: (id: string) =>
      setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
    onAddToQueue: (track: MediaItem) => {
      setQueue((prev) => [...prev, track]);
      showToast(`Added "${track.title}" to Up Next`);
    },
    onAddToPlaylist: (playlistId: string, trackId: string) => {
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId && !pl.trackIds.includes(trackId)
            ? { ...pl, trackIds: [...pl.trackIds, trackId] }
            : pl
        )
      );
      showToast('Added to playlist');
    },
    onLoadToDeck: (deck: 'A' | 'B', track: MediaItem) => {
      if (deck === 'A') setDeckATrack(track);
      else setDeckBTrack(track);
      setActiveNav('dj');
      setNowPlayingOpen(false);
      showToast(`Loaded "${track.title}" to DJ Deck ${deck}`);
    },
    onOpenPlaylist: (id: string) => {
      setSelectedPlaylistId(id);
      setActiveNav('playlist');
    },
    onOpenArtist: (artist: string) => {
      setSelectedArtistName(artist);
      setActiveNav('artist');
    },
    onToggleFollowArtist: (artist: string) => {
      setFollowedArtists((prev) =>
        prev.includes(artist) ? prev.filter((a) => a !== artist) : [...prev, artist]
      );
    },
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      className="h-screen overflow-hidden flex flex-col bg-slate-100 dark:bg-black text-slate-900 dark:text-white"
    >
      {/* Persistent Native Media Element */}
      <video
        ref={mediaRef}
        playsInline
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onEnded={handleTrackEnded}
        style={
          showNativeVideoFrame && videoRect
            ? {
                position: 'fixed',
                top: videoRect.top,
                left: videoRect.left,
                width: videoRect.width,
                height: videoRect.height,
                zIndex: 45,
              }
            : undefined
        }
        className={
          showNativeVideoFrame && videoRect
            ? 'rounded-2xl object-contain bg-black'
            : 'hidden'
        }
      />

      {/* SPOTIFY TOP GLOBAL BAR */}
      <header className="h-16 px-2.5 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveNav('home')}
            className="flex items-center gap-2.5"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center text-white shadow-sm">
              <Disc3 className="w-5 h-5" />
            </div>
            <span className="font-display font-extrabold text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap hidden sm:inline">
              Rudboi Player
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveNav('home')}
            title="Home"
            className={`hidden md:flex w-10 h-10 rounded-full items-center justify-center transition-colors ${
              activeNav === 'home'
                ? 'bg-slate-900 text-white dark:bg-[#242424] dark:text-white'
                : 'bg-white dark:bg-[#1F1F1F] text-slate-600 dark:text-zinc-300 hover:scale-105'
            }`}
          >
            <Home className="w-5 h-5" />
          </button>
        </div>

        {/* Wide Spotify Search Pill */}
        <div className="flex-1 max-w-lg hidden md:flex items-center relative">
          <Search className="w-4 h-4 text-slate-500 dark:text-zinc-400 absolute left-4 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setActiveNav('search')}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeNav !== 'search') setActiveNav('search');
            }}
            placeholder="Search phone songs, videos, folders, or vibes..."
            className="w-full h-11 pl-11 pr-12 rounded-full bg-white dark:bg-[#1F1F1F] border border-slate-200 dark:border-transparent focus:border-slate-400 dark:focus:border-white/30 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 focus:outline-none transition-colors"
          />
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveNav('search');
            }}
            title="Browse smart categories"
            className="absolute right-3 w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white border-l border-slate-200 dark:border-white/10 pl-2"
          >
            <Compass className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton variant="header" />

          <button
            type="button"
            onClick={() => setActiveNav('device')}
            title="On This Phone Smart Library"
            className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-full bg-white dark:bg-[#1F1F1F] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 hover:scale-[1.02] transition-transform whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#1DB954]" />
            <span className="hidden lg:inline">Phone ({phoneItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
            className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-full bg-white dark:bg-[#1F1F1F] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 hover:scale-[1.02] transition-transform whitespace-nowrap"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-violet-600" />
                <span className="hidden sm:inline">Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCarModeOpen(true)}
            title="Car Mode"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-[#1F1F1F] border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-zinc-200 hover:scale-105 transition-transform"
          >
            <Car className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setNowPlayingOpen(true)}
            className="h-9 sm:h-10 px-3 sm:px-4 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-bold inline-flex items-center gap-1.5 sm:gap-2 hover:scale-[1.02] transition-transform whitespace-nowrap"
          >
            <Disc3 className="w-4 h-4" />
            <span>Turntable</span>
          </button>
        </div>
      </header>

      {/* SPOTIFY 3-COLUMN WORKSPACE */}
      <div className="flex-1 flex gap-2 px-2 pb-2 overflow-hidden min-h-0">
        <SpotifySidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          activeNav={activeNav}
          selectedPlaylistId={selectedPlaylistId}
          playlists={playlists}
          likedCount={likedIds.length}
          phoneFilesCount={phoneItems.length}
          catalog={catalog}
          followedArtists={followedArtists}
          onOpenPlaylist={(id) => {
            setSelectedPlaylistId(id);
            setActiveNav('playlist');
          }}
          onOpenNav={(nav) => setActiveNav(nav)}
          onOpenArtist={(artist) => {
            setSelectedArtistName(artist);
            setActiveNav('artist');
          }}
          onCreateQuickPlaylist={() => {
            const count = playlists.length + 1;
            const newPl: Playlist = {
              id: `pl-${Date.now()}`,
              name: `My Mix #${count}`,
              description: 'Created in Rudboi Player',
              trackIds: [currentTrack.id],
              createdAt: Date.now(),
            };
            setPlaylists((prev) => [newPl, ...prev]);
            setSelectedPlaylistId(newPl.id);
            setActiveNav('playlist');
            showToast(`Created "${newPl.name}"`);
          }}
          onScanFiles={handleScanFiles}
        />

        {/* Center Main Feed */}
        <main className="flex-1 rounded-xl bg-white dark:bg-[#121212] border border-slate-200/80 dark:border-white/[0.06] overflow-y-auto px-4 sm:px-6 pt-5 pb-28 md:pb-6">
          {activeNav === 'home' && (
            <SpotifyHomeView
              {...sharedListProps}
              recentIds={recentIds}
              onOpenDj={() => setActiveNav('dj')}
              onOpenPhoneLibrary={() => setActiveNav('device')}
              onScanFiles={handleScanFiles}
            />
          )}
          {activeNav === 'device' && (
            <PhoneLibraryView
              catalog={catalog}
              currentTrackId={currentTrack.id}
              isPlaying={isPlaying}
              likedIds={likedIds}
              playlists={playlists}
              showSamples={showSamples}
              onToggleShowSamples={() => setShowSamples((s) => !s)}
              onScanFiles={handleScanFiles}
              onRemoveDeviceFile={(id) => void handleRemoveDeviceFile(id)}
              onClearAllDeviceFiles={() => void handleClearAllDeviceFiles()}
              onPlay={handlePlayTrack}
              onPlayCategoryQueue={(tracks) => {
                if (!tracks.length) return;
                setQueue(tracks.slice(1));
                void loadAndPlayTrack(tracks[0], true);
              }}
              onToggleLike={sharedListProps.onToggleLike}
              onAddToQueue={sharedListProps.onAddToQueue}
              onAddToPlaylist={sharedListProps.onAddToPlaylist}
              onLoadToDeck={sharedListProps.onLoadToDeck}
            />
          )}
          {activeNav === 'search' && (
            <SpotifySearchView
              {...sharedListProps}
              query={searchQuery}
              onChangeQuery={setSearchQuery}
              onOpenVideos={() => setActiveNav('videos')}
              onOpenDj={() => setActiveNav('dj')}
              onOpenPhoneLibrary={() => setActiveNav('device')}
            />
          )}
          {activeNav === 'playlist' && (
            <SpotifyPlaylistPage
              {...sharedListProps}
              playlistId={selectedPlaylistId}
              onDeletePlaylist={(id) => {
                setPlaylists((prev) => prev.filter((p) => p.id !== id));
                setActiveNav('home');
                showToast('Playlist deleted');
              }}
            />
          )}
          {activeNav === 'artist' && (
            <SpotifyArtistPage {...sharedListProps} artistName={selectedArtistName} />
          )}
          {activeNav === 'lyrics' && (
            <SpotifyLyricsView
              track={currentTrack}
              currentTime={currentTime}
              onSeek={handleSeek}
            />
          )}
          {activeNav === 'videos' && (
            <VideoHubView catalog={catalog} onPlay={handlePlayTrack} />
          )}
          {activeNav === 'dj' && (
            <DjBoothView
              catalog={catalog}
              eqPreset={eqPreset}
              eqGains={eqGains}
              bassBoost={bassBoost}
              filterSweep={filterSweep}
              echoWet={echoWet}
              crossfadeSec={crossfadeSec}
              playbackRate={playbackRate}
              deckATrack={deckATrack}
              deckBTrack={deckBTrack}
              skin={selectedSkin}
              onSelectEqPreset={handleSelectEqPreset}
              onChangeEqBand={handleChangeEqBand}
              onChangeBassBoost={(db) => {
                setBassBoost(db);
                dspEngine.setBassBoost(db);
              }}
              onChangeFilterSweep={(val) => {
                setFilterSweep(val);
                dspEngine.setDjFilterSweep(val);
              }}
              onChangeEchoWet={(val) => {
                setEchoWet(val);
                dspEngine.setEchoWet(val);
              }}
              onChangeCrossfadeSec={setCrossfadeSec}
              onChangePlaybackRate={setPlaybackRate}
              onSelectDeckTrack={(deck, track) => {
                if (deck === 'A') setDeckATrack(track);
                else setDeckBTrack(track);
              }}
              onPauseMainPlayer={() => {
                mediaRef.current?.pause();
                setIsPlaying(false);
              }}
            />
          )}
          {activeNav === 'features' && <FeaturesChecklistView />}
        </main>

        {rightPanelOpen && (
          <SpotifyRightPanel
            mode={rightPanelMode}
            onChangeMode={setRightPanelMode}
            onClose={() => setRightPanelOpen(false)}
            onExpandFull={() => setNowPlayingOpen(true)}
            track={currentTrack}
            isPlaying={isPlaying}
            isVideoMode={isVideoMode}
            hasLocalVideoElement={isLocalVideoPlaying}
            currentTime={currentTime}
            duration={duration}
            isLiked={likedIds.includes(currentTrack.id)}
            selectedSkin={selectedSkin}
            orbit8d={orbit8d}
            vinylCrackle={vinylCrackle}
            followedArtists={followedArtists}
            queue={queue}
            harmonicMatches={harmonicMatches}
            recentTracks={recentTracks}
            onSeek={handleSeek}
            onToggleLike={() =>
              setLikedIds((prev) =>
                prev.includes(currentTrack.id)
                  ? prev.filter((x) => x !== currentTrack.id)
                  : [...prev, currentTrack.id]
              )
            }
            onSelectSkin={setSelectedSkin}
            onToggleVideoMode={() => setIsVideoMode((v) => !v)}
            onOpenArtist={(artist) => {
              setSelectedArtistName(artist);
              setActiveNav('artist');
            }}
            onToggleFollowArtist={(artist) =>
              setFollowedArtists((prev) =>
                prev.includes(artist) ? prev.filter((a) => a !== artist) : [...prev, artist]
              )
            }
            onPlayTrack={(t) => void loadAndPlayTrack(t, true)}
            onToggle8dOrbit={() => {
              const next = !orbit8d;
              setOrbit8d(next);
              dspEngine.set8dOrbit(next);
              showToast(next ? '8D Spatial Orbit Audio enabled' : '8D Spatial Audio off');
            }}
            onToggleVinylCrackle={() => {
              const next = !vinylCrackle;
              setVinylCrackle(next);
              dspEngine.setVinylCrackle(next);
            }}
            onOpenCarMode={() => setCarModeOpen(true)}
            onTriggerPullUp={() => {
              dspEngine.playPullUpRewind(mediaRef.current);
              showToast('Pull Up Rewind -8s');
            }}
          />
        )}
      </div>

      {/* SPOTIFY BOTTOM PLAYER BAR */}
      <footer className="fixed md:static bottom-14 md:bottom-0 left-0 right-0 z-30 h-[72px] md:h-[84px] bg-white dark:bg-black border-t border-slate-200 dark:border-white/[0.06] px-3 sm:px-4 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0 flex-1 md:w-[30%] md:flex-initial">
          <button
            type="button"
            onClick={() => setNowPlayingOpen(true)}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-full p-[2px] bg-gradient-to-tr from-cyan-400 to-violet-500 shrink-0 ${
              isPlaying ? 'animate-vinyl-spin' : ''
            }`}
          >
            <VinylCenterArt skin={selectedSkin} track={currentTrack} />
          </button>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setNowPlayingOpen(true)}
              className="text-sm font-semibold text-slate-900 dark:text-white truncate block w-full text-left hover:underline"
            >
              {currentTrack.title}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedArtistName(currentTrack.artist);
                setActiveNav('artist');
              }}
              className="text-xs text-slate-500 dark:text-zinc-400 truncate block w-full text-left hover:underline"
            >
              {isVideoMode ? 'Watching video · ' : ''}
              {currentTrack.artist}
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              setLikedIds((prev) =>
                prev.includes(currentTrack.id)
                  ? prev.filter((x) => x !== currentTrack.id)
                  : [...prev, currentTrack.id]
              )
            }
            aria-label="Like track"
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          >
            <Heart
              className={`w-4 h-4 ${
                likedIds.includes(currentTrack.id)
                  ? 'fill-[#1DB954] text-[#1DB954]'
                  : 'text-slate-400 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            />
          </button>
        </div>

        <div className="hidden md:flex flex-col items-center gap-1.5 w-[40%] max-w-xl">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShuffle((s) => !s)}
              aria-label="Shuffle"
              className={`transition-colors ${
                shuffle
                  ? 'text-[#1DB954]'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous"
              className="text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white"
            >
              <SkipBack className="w-5 h-5 fill-current" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-9 h-9 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black hover:scale-105 flex items-center justify-center transition-transform"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next"
              className="text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white"
            >
              <SkipForward className="w-5 h-5 fill-current" />
            </button>

            <button
              type="button"
              onClick={() =>
                setRepeatMode((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'))
              }
              aria-label="Repeat"
              className={`transition-colors ${
                repeatMode !== 'off'
                  ? 'text-[#1DB954]'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="w-full flex items-center gap-2">
            <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-zinc-400 w-9 text-right">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={currentTime}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="flex-1 h-1 rounded-full bg-slate-200 dark:bg-white/20 rudboi-slider"
            />
            <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-zinc-400 w-9">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1.5 md:w-[30%] shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="md:hidden w-10 h-10 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black flex items-center justify-center"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsVideoMode((v) => !v);
              setNowPlayingOpen(true);
            }}
            title={isVideoMode ? 'Switch to Audio Mode' : 'Return to Video'}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 text-[11px] font-semibold hover:opacity-90 whitespace-nowrap"
          >
            {isVideoMode ? (
              <>
                <Headphones className="w-3.5 h-3.5" />
                <span>Audio</span>
              </>
            ) : (
              <>
                <Clapperboard className="w-3.5 h-3.5" />
                <span>Video</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setRightPanelMode('now-playing');
              setRightPanelOpen((o) => (rightPanelMode === 'now-playing' ? !o : true));
            }}
            title="Now Playing View"
            className={`hidden xl:flex w-8 h-8 rounded-lg items-center justify-center transition-colors ${
              rightPanelOpen && rightPanelMode === 'now-playing'
                ? 'text-[#1DB954]'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <PanelRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setActiveNav(activeNav === 'lyrics' ? 'home' : 'lyrics')}
            title="Lyrics"
            className={`hidden md:flex w-8 h-8 rounded-lg items-center justify-center transition-colors ${
              activeNav === 'lyrics'
                ? 'text-[#1DB954]'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Mic2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setRightPanelMode('queue');
              setRightPanelOpen(true);
            }}
            title="Queue"
            className={`hidden xl:flex w-8 h-8 rounded-lg items-center justify-center transition-colors ${
              rightPanelOpen && rightPanelMode === 'queue'
                ? 'text-[#1DB954]'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ListMusic className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setRightPanelMode('devices');
              setRightPanelOpen(true);
            }}
            title="Audio FX & Spatial 8D"
            className={`hidden xl:flex w-8 h-8 rounded-lg items-center justify-center transition-colors ${
              rightPanelOpen && rightPanelMode === 'devices'
                ? 'text-[#1DB954]'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MonitorSpeaker className="w-4 h-4" />
          </button>

          <div className="hidden lg:flex items-center gap-1.5 w-24">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label="Mute"
              className="text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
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
              onChange={(e) => {
                setVolume(Number(e.target.value));
                setIsMuted(false);
              }}
              className="w-full h-1 rounded-full bg-slate-200 dark:bg-white/20 rudboi-slider"
            />
          </div>

          <button
            type="button"
            onClick={() => setNowPlayingOpen(true)}
            title="Fullscreen Turntable & Video"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 dark:bg-black/95 backdrop-blur-md border-t border-slate-200 dark:border-white/10 grid grid-cols-5 items-center">
        {(
          [
            { id: 'home', label: 'Home', icon: Home },
            { id: 'search', label: 'Search', icon: Search },
            { id: 'device', label: 'Phone', icon: Smartphone },
            { id: 'videos', label: 'Videos', icon: Clapperboard },
            { id: 'dj', label: 'DJ', icon: Sliders },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeNav === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveNav(tab.id)}
              className={`flex flex-col items-center justify-center h-full text-[10px] font-medium ${
                active ? 'text-[#1DB954]' : 'text-slate-500 dark:text-zinc-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Expandable Full Now Playing Turntable / Video Stage */}
      {nowPlayingOpen && (
        <NowPlayingView
          track={currentTrack}
          isPlaying={isPlaying}
          isVideoMode={isVideoMode}
          hasLocalVideoElement={isLocalVideoPlaying}
          videoMountRef={videoMountRef}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          isMuted={isMuted}
          shuffle={shuffle}
          repeatMode={repeatMode}
          isLiked={likedIds.includes(currentTrack.id)}
          selectedSkin={selectedSkin}
          orbit8d={orbit8d}
          vinylCrackle={vinylCrackle}
          loopA={loopA}
          loopB={loopB}
          sleepMinutesLeft={
            sleepSecondsLeft !== null ? Math.max(1, Math.ceil(sleepSecondsLeft / 60)) : null
          }
          queue={queue}
          harmonicMatches={harmonicMatches}
          onClose={() => setNowPlayingOpen(false)}
          onTogglePlay={handleTogglePlay}
          onSeek={handleSeek}
          onVolumeChange={(v) => {
            setVolume(v);
            setIsMuted(false);
          }}
          onToggleMute={() => setIsMuted((m) => !m)}
          onToggleShuffle={() => setShuffle((s) => !s)}
          onCycleRepeat={() =>
            setRepeatMode((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'))
          }
          onPrev={handlePrev}
          onNext={handleNext}
          onToggleLike={() =>
            setLikedIds((prev) =>
              prev.includes(currentTrack.id)
                ? prev.filter((x) => x !== currentTrack.id)
                : [...prev, currentTrack.id]
            )
          }
          onSelectSkin={setSelectedSkin}
          onToggleVideoMode={() => setIsVideoMode((v) => !v)}
          onOpenCarMode={() => setCarModeOpen(true)}
          onToggle8dOrbit={() => {
            const next = !orbit8d;
            setOrbit8d(next);
            dspEngine.set8dOrbit(next);
            showToast(next ? '8D Spatial Orbit Audio enabled' : '8D Spatial Audio off');
          }}
          onToggleVinylCrackle={() => {
            const next = !vinylCrackle;
            setVinylCrackle(next);
            dspEngine.setVinylCrackle(next);
          }}
          onSetLoopA={() => {
            setLoopA(currentTime);
            showToast(`Loop Point A set at ${formatTime(currentTime)}`);
          }}
          onSetLoopB={() => {
            setLoopB(currentTime);
            showToast(`Loop Point B set at ${formatTime(currentTime)}`);
          }}
          onClearLoop={() => {
            setLoopA(null);
            setLoopB(null);
          }}
          onSetSleepTimer={(mins) => {
            setSleepSecondsLeft(mins !== null ? mins * 60 : null);
            showToast(mins !== null ? `Sleep timer set for ${mins} minutes` : 'Sleep timer cleared');
          }}
          onPlayTrackFromQueue={(t) => void loadAndPlayTrack(t, true)}
          onTriggerPullUp={() => {
            dspEngine.playPullUpRewind(mediaRef.current);
            showToast('Pull Up Rewind -8s');
          }}
          onRequestPip={() => {
            if (mediaRef.current && document.pictureInPictureEnabled) {
              void mediaRef.current.requestPictureInPicture().catch(() => {});
            }
          }}
        />
      )}

      {/* Car Mode Overlay */}
      {carModeOpen && (
        <CarModeOverlay
          track={currentTrack}
          isPlaying={isPlaying}
          isLiked={likedIds.includes(currentTrack.id)}
          isVideoMode={isVideoMode}
          currentTime={currentTime}
          duration={duration}
          onTogglePlay={handleTogglePlay}
          onPrev={handlePrev}
          onNext={handleNext}
          onToggleLike={() =>
            setLikedIds((prev) =>
              prev.includes(currentTrack.id)
                ? prev.filter((x) => x !== currentTrack.id)
                : [...prev, currentTrack.id]
            )
          }
          onToggleVideoAudio={() => setIsVideoMode((v) => !v)}
          onClose={() => setCarModeOpen(false)}
        />
      )}

      {toastMsg && (
        <div className="fixed bottom-24 right-4 sm:right-8 z-50 px-4 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-bold shadow-lg">
          {toastMsg}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
