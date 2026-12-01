export type MediaKind = 'audio' | 'video';

export type SmartCategory = 'videos' | 'songs' | 'mixes' | 'voice' | 'clips';

export type SynthPreset =
  | 'afrobeats'
  | 'amapiano'
  | 'drill'
  | 'house'
  | 'lofi'
  | 'anthem'
  | 'acoustic';

export interface LyricLine {
  time: number;
  text: string;
}

export interface MediaItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  bpm: number;
  musicalKey: string;
  duration: number;
  mediaType: MediaKind;
  sourceLabel: string;
  smartCategory: SmartCategory;
  folderName?: string;
  isLocal?: boolean;
  localUrl?: string;
  coverGradient: string;
  coverAccent: string;
  synthPreset: SynthPreset;
  lyrics: LyricLine[];
  sizeBytes: number;
  playsCount?: number;
  dateAdded?: number;
}

export type DiscSkinId =
  | 'rudboi'
  | 'album'
  | 'utd-crest'
  | 'cantona'
  | 'ronaldo'
  | 'rooney'
  | 'bruno'
  | 'rashford';

export interface DiscSkinMeta {
  id: DiscSkinId;
  label: string;
  category: 'signature' | 'united';
  subtitle: string;
  number?: string;
  accentColor: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  createdAt: number;
}

export type EqPresetId =
  | 'flat'
  | 'club'
  | 'afrobeats'
  | 'vocal'
  | 'late-night'
  | 'stadium';

export interface StoredDeviceFile {
  id: string;
  item: Omit<MediaItem, 'localUrl'>;
  blob: Blob;
  savedAt: number;
}

export type NavSection =
  | 'home'
  | 'search'
  | 'videos'
  | 'dj'
  | 'device'
  | 'library'
  | 'playlist'
  | 'artist'
  | 'lyrics'
  | 'features';

export type RepeatMode = 'off' | 'all' | 'one';
