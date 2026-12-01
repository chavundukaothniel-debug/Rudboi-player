import React, { useEffect, useRef } from 'react';
import { DiscSkinId, MediaItem } from '../types/media';
import { dspEngine } from '../audio/dspEngine';

interface MusicVideoStageProps {
  track: MediaItem;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  skin: DiscSkinId;
  hasLocalVideoElement: boolean;
}

export const MusicVideoStage: React.FC<MusicVideoStageProps> = ({
  track,
  isPlaying,
  currentTime,
  duration,
  skin,
  hasLocalVideoElement,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (hasLocalVideoElement) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const freqs = dspEngine.getFrequencyData();
      let bass = 0;
      let mids = 0;
      for (let i = 0; i < 8; i++) bass += freqs[i] || 0;
      for (let i = 8; i < 24; i++) mids += freqs[i] || 0;
      bass = bass / (8 * 255);
      mids = mids / (16 * 255);

      const pulse = isPlaying ? bass * 0.65 + 0.2 : 0.12;
      phase += isPlaying ? 0.025 + bass * 0.04 : 0.004;

      // Backdrop gradient keyed to track or Manchester United theme
      const grad = ctx.createLinearGradient(0, 0, w, h);
      if (skin !== 'rudboi' && skin !== 'album') {
        grad.addColorStop(0, '#160608');
        grad.addColorStop(0.55, '#3b090e');
        grad.addColorStop(1, '#09090f');
      } else {
        grad.addColorStop(0, '#0a0717');
        grad.addColorStop(0.5, '#1e103d');
        grad.addColorStop(1, '#081b26');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Animated stage spotlights
      for (let s = 0; s < 3; s++) {
        const sx = w * (0.2 + s * 0.3) + Math.sin(phase + s * 1.7) * 55;
        const sy = h * 0.42 + Math.cos(phase * 0.8 + s) * 28;
        const rad = Math.max(90, 140 + pulse * 140);
        const radial = ctx.createRadialGradient(sx, sy, 6, sx, sy, rad);
        const col =
          skin !== 'rudboi' && skin !== 'album'
            ? 'rgba(218, 41, 28, 0.35)'
            : s === 1
              ? 'rgba(34, 211, 238, 0.28)'
              : 'rgba(139, 92, 246, 0.34)';
        radial.addColorStop(0, col);
        radial.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = radial;
        ctx.fillRect(0, 0, w, h);
      }

      // Spectrum waveform horizon
      const barCount = 48;
      const barWidth = (w - 80) / barCount;
      for (let i = 0; i < barCount; i++) {
        const val = (freqs[i % freqs.length] || (isPlaying ? Math.abs(Math.sin(phase * 2 + i * 0.4)) * 130 : 24)) / 255;
        const barH = 12 + val * (h * 0.28);
        const x = 40 + i * barWidth;
        const y = h - 54 - barH;
        ctx.fillStyle =
          skin !== 'rudboi' && skin !== 'album'
            ? `rgba(239, 68, 68, ${0.4 + val * 0.5})`
            : i % 2 === 0
              ? `rgba(167, 139, 250, ${0.45 + val * 0.5})`
              : `rgba(34, 211, 238, ${0.4 + val * 0.5})`;
        ctx.beginPath();
        ctx.roundRect(x, y, Math.max(4, barWidth - 4), barH, 3);
        ctx.fill();
      }

      // Center kinetic visual ring
      const ringR = 54 + pulse * 26;
      ctx.save();
      ctx.translate(w / 2, h * 0.4);
      ctx.rotate(phase * 0.45);
      ctx.strokeStyle = skin !== 'rudboi' && skin !== 'album' ? '#F87171' : '#22D3EE';
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-phase * 0.9);
      ctx.strokeStyle = skin !== 'rudboi' && skin !== 'album' ? '#FBBF24' : '#A78BFA';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Active Lyric Caption inside video frame
      const activeLyric =
        [...track.lyrics].reverse().find((l) => currentTime >= l.time)?.text || track.title;

      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.font = '700 20px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(track.title, w / 2, h * 0.65);

      ctx.fillStyle = 'rgba(226,232,240,0.85)';
      ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(activeLyric, w / 2, h * 0.73);

      // Progress bar hairline inside stage
      const ratio = duration > 0 ? Math.min(1, currentTime / duration) : 0;
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(40, h - 26, w - 80, 4);
      ctx.fillStyle = skin !== 'rudboi' && skin !== 'album' ? '#EF4444' : '#A78BFA';
      ctx.fillRect(40, h - 26, (w - 80) * ratio, 4);

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [track, isPlaying, currentTime, duration, skin, hasLocalVideoElement]);

  if (hasLocalVideoElement) {
    return null; // Native <video> renders directly in the parent container
  }

  return (
    <canvas
      ref={canvasRef}
      width={720}
      height={420}
      className="w-full h-full object-cover rounded-2xl shadow-lg bg-slate-950"
    />
  );
};
