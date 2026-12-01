import { MediaItem, MediaKind, SmartCategory, SynthPreset } from '../types/media';

const VIBE_RULES: {
  genre: string;
  keywords: RegExp;
  gradient: string;
  accent: string;
  bpm: number;
  preset: SynthPreset;
}[] = [
  {
    genre: 'Amapiano',
    keywords: /amapiano|piano|log\s*drum|kabza|maphorisa|tyla|private\s*school/i,
    gradient: 'from-cyan-500 via-sky-600 to-indigo-700',
    accent: '#06B6D4',
    bpm: 113,
    preset: 'amapiano',
  },
  {
    genre: 'Afrobeats',
    keywords: /afro|wine|hulengende|burna|wizkid|davido|rema|asake|zimdancehall|dancehall/i,
    gradient: 'from-violet-600 via-fuchsia-600 to-cyan-500',
    accent: '#8B5CF6',
    bpm: 108,
    preset: 'afrobeats',
  },
  {
    genre: 'Hip-Hop & Drill',
    keywords: /drill|trap|rap|808|freestyle|cypher|hip\s*hop|beats/i,
    gradient: 'from-slate-800 via-violet-800 to-indigo-900',
    accent: '#6366F1',
    bpm: 138,
    preset: 'drill',
  },
  {
    genre: 'House & Club',
    keywords: /house|club|techno|edm|dub|remix|electronic|dj\s*mix/i,
    gradient: 'from-emerald-500 via-teal-600 to-cyan-700',
    accent: '#10B981',
    bpm: 122,
    preset: 'house',
  },
  {
    genre: 'Anthem & Rock',
    keywords: /united|trafford|stretford|anthem|glory|rock|stadium/i,
    gradient: 'from-red-600 via-rose-700 to-amber-500',
    accent: '#DA291C',
    bpm: 124,
    preset: 'anthem',
  },
  {
    genre: 'Gospel & Soul',
    keywords: /gospel|worship|praise|soul|acoustic|unplugged|choral/i,
    gradient: 'from-amber-400 via-rose-500 to-purple-600',
    accent: '#F43F5E',
    bpm: 96,
    preset: 'acoustic',
  },
  {
    genre: 'Chill & Lo-Fi',
    keywords: /lofi|lo-fi|chill|study|sleep|rain|ambient|piano/i,
    gradient: 'from-amber-500 via-orange-600 to-rose-600',
    accent: '#F59E0B',
    bpm: 86,
    preset: 'lofi',
  },
];

export const SMART_CATEGORY_META: Record<
  SmartCategory,
  { title: string; subtitle: string; gradient: string }
> = {
  videos: {
    title: 'Music Videos',
    subtitle: 'Watch video or switch to pocket audio',
    gradient: 'from-violet-600 to-cyan-500',
  },
  songs: {
    title: 'Songs & Singles',
    subtitle: 'Full-length music tracks from your phone',
    gradient: 'from-emerald-500 to-teal-700',
  },
  mixes: {
    title: 'DJ Mixes & Long Sets',
    subtitle: 'Extended mixes, sessions, and live sets',
    gradient: 'from-rose-600 to-amber-500',
  },
  voice: {
    title: 'Podcasts & Voice Notes',
    subtitle: 'WhatsApp audio, recordings, and shows',
    gradient: 'from-indigo-600 to-blue-700',
  },
  clips: {
    title: 'Short Clips & Snippets',
    subtitle: 'Intros, ringtones, and quick bites',
    gradient: 'from-slate-600 to-zinc-800',
  },
};

export function cleanFileTitle(rawName: string): { title: string; artist: string } {
  const withoutExt = rawName.replace(/\.[^/.]+$/, '');
  const spaced = withoutExt
    .replace(/_/g, ' ')
    .replace(/\b(320kbps|128kbps|m4a|mp3|mp4|hd|1080p|720p|4k)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Check "Artist - Track Title" pattern
  const dashSplit = spaced.split(/\s+-\s+/);
  if (dashSplit.length >= 2 && dashSplit[0].length >= 2 && dashSplit[0].length <= 36) {
    return {
      artist: dashSplit[0].trim(),
      title: spaced,
    };
  }

  return {
    artist: 'On This Phone',
    title: spaced || rawName,
  };
}

export function classifySmartMedia(
  fileName: string,
  relativePath: string,
  mediaType: MediaKind,
  durationSec: number
): {
  smartCategory: SmartCategory;
  genre: string;
  gradient: string;
  accent: string;
  bpm: number;
  preset: SynthPreset;
  folderName: string;
} {
  const combined = `${relativePath} ${fileName}`;

  // Extract parent folder name if scanned from a phone folder
  const pathParts = relativePath.split('/').filter(Boolean);
  const folderName =
    pathParts.length >= 2 ? pathParts[pathParts.length - 2] : 'Phone Storage';

  // Detect vibe / genre
  const matchedVibe = VIBE_RULES.find((r) => r.keywords.test(combined));
  const genre = matchedVibe?.genre ?? (mediaType === 'video' ? 'Music Video' : 'Phone Music');
  const gradient = matchedVibe?.gradient ?? (mediaType === 'video'
    ? 'from-violet-600 via-indigo-600 to-cyan-500'
    : 'from-emerald-500 via-teal-600 to-cyan-600');
  const accent = matchedVibe?.accent ?? '#8B5CF6';
  const bpm = matchedVibe?.bpm ?? 112;
  const preset = matchedVibe?.preset ?? 'afrobeats';

  // Detect smart category
  let smartCategory: SmartCategory = 'songs';
  const isVoiceOrPodcast =
    /whatsapp|ptt-|aud-\d{8}|voice|recording|memo|podcast|episode|sermon/i.test(combined) ||
    /\.(opus|amr|3gp)$/i.test(fileName);
  const isMix =
    durationSec >= 480 || /\b(mix|megamix|dj\s*set|session|nonstop|mashup)\b/i.test(combined);

  if (mediaType === 'video') {
    smartCategory = durationSec > 0 && durationSec < 40 ? 'clips' : 'videos';
  } else if (isVoiceOrPodcast) {
    smartCategory = 'voice';
  } else if (isMix) {
    smartCategory = 'mixes';
  } else if (durationSec > 0 && durationSec < 45) {
    smartCategory = 'clips';
  } else {
    smartCategory = 'songs';
  }

  return { smartCategory, genre, gradient, accent, bpm, preset, folderName };
}

export function buildPhoneMediaItem(file: File, durationSec = 180): MediaItem {
  const relPath = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
  const isVid =
    file.type.startsWith('video/') || /\.(mp4|webm|mov|mkv|m4v)$/i.test(file.name);
  const mediaType: MediaKind = isVid ? 'video' : 'audio';
  const { title, artist } = cleanFileTitle(file.name);
  const meta = classifySmartMedia(file.name, relPath, mediaType, durationSec);
  const url = URL.createObjectURL(file);

  return {
    id: `phone-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    artist,
    album: meta.folderName,
    genre: meta.genre,
    bpm: meta.bpm,
    musicalKey: 'C min',
    duration: durationSec,
    mediaType,
    sourceLabel: isVid ? `Phone video · ${meta.folderName}` : `Phone audio · ${meta.folderName}`,
    smartCategory: meta.smartCategory,
    folderName: meta.folderName,
    isLocal: true,
    localUrl: url,
    coverGradient: meta.gradient,
    coverAccent: meta.accent,
    synthPreset: meta.preset,
    sizeBytes: file.size,
    dateAdded: Date.now(),
    lyrics: [
      { time: 0, text: `Playing from ${meta.folderName}: ${title}` },
      { time: 18, text: `Smart Category: ${SMART_CATEGORY_META[meta.smartCategory].title}` },
      { time: 40, text: 'Use Video / Audio switch or DJ Booth anytime' },
    ],
  };
}
