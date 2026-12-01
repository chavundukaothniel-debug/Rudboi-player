import React, { useEffect, useState } from 'react';
import { Disc3 } from 'lucide-react';
import { DiscSkinId, MediaItem } from '../types/media';

interface VinylCenterArtProps {
  skin: DiscSkinId;
  track: MediaItem;
  sizeClass?: string;
}

let cachedPortraitUrl: string | null = null;

function useExtractedRudboiPortrait(): string | null {
  const [dataUrl, setDataUrl] = useState<string | null>(cachedPortraitUrl);

  useEffect(() => {
    if (cachedPortraitUrl) {
      setDataUrl(cachedPortraitUrl);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/assets/aistudio/Screenshot_20261201_210532_da1c401c.jpg';
    img.onload = () => {
      try {
        const size = 440;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.save();
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.clip();

        // Rotate upright (~180 deg) from the spinning state in the source screenshot
        ctx.translate(size / 2, size / 2);
        ctx.rotate((184 * Math.PI) / 180);

        // Source inner vinyl circle center in 1080x2340 screenshot
        const sx = 324;
        const sy = 552;
        const sw = 432;
        const sh = 432;
        ctx.drawImage(img, sx, sy, sw, sh, -size * 0.54, -size * 0.54, size * 1.08, size * 1.08);
        ctx.restore();

        const out = canvas.toDataURL('image/jpeg', 0.92);
        cachedPortraitUrl = out;
        setDataUrl(out);
      } catch {
        // Fallback handled in render
      }
    };
  }, []);

  return dataUrl;
}

const PLAYER_INFO: Record<
  Exclude<DiscSkinId, 'rudboi' | 'album' | 'utd-crest'>,
  { name: string; num: string; subtitle: string; kitAccent: string }
> = {
  cantona: { name: 'CANTONA', num: '7', subtitle: 'THE KING · 1992–97', kitAccent: '#F59E0B' },
  ronaldo: { name: 'RONALDO', num: '7', subtitle: 'VIVA CR7 · STRETFORD', kitAccent: '#FBBF24' },
  rooney: { name: 'ROONEY', num: '10', subtitle: '253 GOALS · RECORD', kitAccent: '#FFFFFF' },
  bruno: { name: 'FERNANDES', num: '8', subtitle: 'CLUB CAPTAIN · M16', kitAccent: '#FDE047' },
  rashford: { name: 'RASHFORD', num: '10', subtitle: 'WYTHENSHAWE BORN', kitAccent: '#F8FAFC' },
};

export const VinylCenterArt: React.FC<VinylCenterArtProps> = ({
  skin,
  track,
  sizeClass = 'w-full h-full',
}) => {
  const portraitUrl = useExtractedRudboiPortrait();

  if (skin === 'rudboi') {
    return (
      <div className={`relative rounded-full overflow-hidden bg-slate-950 ${sizeClass}`}>
        {portraitUrl ? (
          <img
            src={portraitUrl}
            alt="Rudboi Media vinyl portrait"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-500 flex flex-col items-center justify-center text-white p-3 text-center">
            <Disc3 className="w-8 h-8 mb-1 opacity-90" />
            <span className="font-display font-bold text-xs tracking-wide">RUDBOI MEDIA</span>
          </div>
        )}
      </div>
    );
  }

  if (skin === 'album') {
    return (
      <div
        className={`relative rounded-full overflow-hidden bg-gradient-to-br ${track.coverGradient} flex flex-col items-center justify-center p-4 text-center text-white ${sizeClass}`}
      >
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 flex flex-col items-center">
          <span className="text-[10px] font-medium tracking-widest uppercase opacity-85 truncate max-w-[110px]">
            {track.genre}
          </span>
          <span className="font-display font-bold text-sm leading-tight mt-1 line-clamp-2 max-w-[120px]">
            {track.title}
          </span>
          <span className="text-[11px] opacity-85 mt-1 truncate max-w-[110px]">{track.artist}</span>
        </div>
      </div>
    );
  }

  if (skin === 'utd-crest') {
    return (
      <div className={`relative rounded-full overflow-hidden bg-[#120709] flex items-center justify-center ${sizeClass}`}>
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <defs>
            <radialGradient id="utdBg" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#DA291C" />
              <stop offset="75%" stopColor="#881313" />
              <stop offset="100%" stopColor="#1A0506" />
            </radialGradient>
            <linearGradient id="utdGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="98" fill="url(#utdBg)" />
          <circle cx="100" cy="100" r="90" fill="none" stroke="url(#utdGold)" strokeWidth="2.5" strokeDasharray="4 3" />
          <circle cx="100" cy="100" r="78" fill="none" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1" />
          {/* Shield */}
          <path
            d="M64 56 L136 56 L136 106 C136 132 100 152 100 152 C100 152 64 132 64 106 Z"
            fill="#B91C1C"
            stroke="url(#utdGold)"
            strokeWidth="3.5"
          />
          {/* Top Ship Sail Motif */}
          <path d="M84 72 L116 72 L110 82 L90 82 Z" fill="url(#utdGold)" />
          <path d="M98 60 L102 60 L102 72 L98 72 Z" fill="url(#utdGold)" />
          {/* Red Devil Trident Emblem */}
          <path
            d="M100 88 L100 132 M90 95 L90 110 C90 116 110 116 110 110 L110 95 M87 95 L90 89 L93 95 M97 88 L100 82 L103 88 M107 95 L110 89 L113 95"
            fill="none"
            stroke="url(#utdGold)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="100" y="34" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="800" letterSpacing="2">
            MANCHESTER
          </text>
          <text x="100" y="175" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800" letterSpacing="2.5">
            UNITED FC
          </text>
        </svg>
      </div>
    );
  }

  const player = PLAYER_INFO[skin];
  return (
    <div className={`relative rounded-full overflow-hidden bg-[#140507] flex items-center justify-center ${sizeClass}`}>
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <linearGradient id={`kit-${skin}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="55%" stopColor="#DA291C" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="98" fill={`url(#kit-${skin})`} />
        {/* White & Black Kit Collar Stripe */}
        <circle cx="100" cy="100" r="90" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.9" />
        <circle cx="100" cy="100" r="85" fill="none" stroke="#111827" strokeWidth="3" />
        {/* Jersey silhouette subtle backdrop */}
        <path
          d="M52 72 L76 58 L88 64 L112 64 L124 58 L148 72 L138 96 L128 92 L128 148 L72 148 L72 92 L62 96 Z"
          fill="#000000"
          fillOpacity="0.18"
          stroke="#FFFFFF"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <text
          x="100"
          y="46"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="12"
          fontWeight="800"
          letterSpacing="2"
        >
          {player.name}
        </text>
        <text
          x="100"
          y="122"
          textAnchor="middle"
          fill={player.kitAccent}
          fontSize="54"
          fontWeight="900"
          fontFamily="Outfit, sans-serif"
        >
          {player.num}
        </text>
        <text
          x="100"
          y="168"
          textAnchor="middle"
          fill="#FDE047"
          fontSize="8.5"
          fontWeight="700"
          letterSpacing="1.6"
        >
          {player.subtitle}
        </text>
      </svg>
    </div>
  );
};
