import React, { useRef, useState } from 'react';
import { DiscSkinId, MediaItem } from '../types/media';
import { VinylCenterArt } from './VinylCenterArt';
import { dspEngine } from '../audio/dspEngine';

interface VinylTurntableProps {
  track: MediaItem;
  isPlaying: boolean;
  skin: DiscSkinId;
  currentTime: number;
  duration: number;
  onScratchSeek: (newTime: number) => void;
  size?: 'md' | 'lg';
}

export const VinylTurntable: React.FC<VinylTurntableProps> = ({
  track,
  isPlaying,
  skin,
  currentTime,
  duration,
  onScratchSeek,
  size = 'lg',
}) => {
  const discRef = useRef<HTMLDivElement | null>(null);
  const [scratchOffsetDeg, setScratchOffsetDeg] = useState(0);
  const [isScratching, setIsScratching] = useState(false);
  const lastAngleRef = useRef<number | null>(null);
  const scratchTimeRef = useRef<number>(currentTime);

  const getPointerAngle = (clientX: number, clientY: number) => {
    const rect = discRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsScratching(true);
    lastAngleRef.current = getPointerAngle(e.clientX, e.clientY);
    scratchTimeRef.current = currentTime;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScratching || lastAngleRef.current === null) return;
    const angle = getPointerAngle(e.clientX, e.clientY);
    let delta = angle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngleRef.current = angle;

    setScratchOffsetDeg((prev) => prev + delta);
    // 360 deg scratch = 6 seconds scrub
    const nextTime = Math.max(0, Math.min(duration || 1, scratchTimeRef.current + (delta / 360) * 6));
    scratchTimeRef.current = nextTime;
    onScratchSeek(nextTime);
    if (Math.abs(delta) > 2.5) {
      dspEngine.playScratchBlip(delta);
    }
  };

  const handlePointerUp = () => {
    setIsScratching(false);
    lastAngleRef.current = null;
  };

  const isUnitedSkin = skin !== 'rudboi' && skin !== 'album';
  const dimClass =
    size === 'lg'
      ? 'w-[272px] h-[272px] sm:w-[320px] sm:h-[320px]'
      : 'w-[200px] h-[200px] sm:w-[230px] sm:h-[230px]';

  // Tonearm angle moves gently inward as song progresses
  const progressRatio = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;
  const tonearmDeg = isPlaying ? 17 + progressRatio * 14 : 2;

  return (
    <div className="relative flex items-center justify-center select-none py-2">
      {/* Outer Neon/Club Rim Halo matching screenshot */}
      <div
        className={`relative ${dimClass} rounded-full p-[3px] transition-shadow duration-300 ${
          isUnitedSkin
            ? 'bg-gradient-to-tr from-red-600 via-rose-500 to-amber-400 shadow-[0_18px_50px_-12px_rgba(218,41,28,0.45)]'
            : 'bg-gradient-to-tr from-cyan-400 via-violet-500 to-fuchsia-500 shadow-[0_18px_50px_-12px_rgba(139,92,246,0.45)]'
        }`}
      >
        {/* Interactive Spinning Vinyl Record */}
        <div
          ref={discRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          title="Drag the vinyl to scratch or scrub"
          className="relative w-full h-full rounded-full bg-[#0d0d14] cursor-grab active:cursor-grabbing overflow-hidden touch-none"
          style={{
            transform: `rotate(${scratchOffsetDeg}deg)`,
          }}
        >
          <div
            className={`w-full h-full rounded-full relative flex items-center justify-center animate-vinyl-spin ${
              !isPlaying || isScratching ? 'vinyl-paused' : ''
            }`}
          >
            {/* Realistic Vinyl Grooves */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'repeating-radial-gradient(circle at center, #0c0c12 0px, #0c0c12 2.5px, #191924 3px, #0c0c12 4.5px)',
              }}
            />
            {/* Specular Light Reflection Wedge */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none opacity-25"
              style={{
                background:
                  'conic-gradient(from 15deg, transparent 0deg, rgba(255,255,255,0.45) 28deg, transparent 58deg, transparent 195deg, rgba(255,255,255,0.35) 222deg, transparent 255deg)',
              }}
            />

            {/* Center Label Artwork (54% of vinyl diameter) */}
            <div className="relative z-10 w-[56%] h-[56%] rounded-full p-[3px] bg-gradient-to-tr from-white/25 to-white/5 shadow-inner">
              <VinylCenterArt skin={skin} track={track} />
              {/* Center Spindle Hole */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-white/75 shadow-sm pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Pivoting Metallic Tonearm (matching screenshot) */}
      <div
        className="pointer-events-none absolute -top-1 right-1 sm:right-2 w-24 h-40 origin-[72px_22px] transition-transform duration-500 ease-out z-20"
        style={{ transform: `rotate(${tonearmDeg}deg)` }}
      >
        <svg viewBox="0 0 100 165" className="w-full h-full drop-shadow-md">
          {/* Pivot Base */}
          <circle cx="72" cy="22" r="13" className="fill-slate-300 dark:fill-slate-700" />
          <circle cx="72" cy="22" r="7" className="fill-white dark:fill-slate-200" />
          {/* Arm Tube */}
          <path
            d="M72 22 L72 78 L46 118"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M72 22 L72 78 L46 118"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cartridge Headshell (cyan accent tip like screenshot) */}
          <rect
            x="33"
            y="112"
            width="18"
            height="10"
            rx="4"
            transform="rotate(-34 42 117)"
            fill={isUnitedSkin ? '#EF4444' : '#22D3EE'}
          />
        </svg>
      </div>
    </div>
  );
};
