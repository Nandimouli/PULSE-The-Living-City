import { useEffect, useRef } from 'react';

interface EcgWaveformProps {
  bpm: number;
  amplitudeFactor: number; // 0.5 to 1.6
  conditionColor: string;
  reducedMotion: boolean;
}

/**
 * Samples a single P-QRS-T cardiac-style cycle at phase t in [0, 1).
 */
function sampleEcgCycle(t: number): number {
  // P wave
  if (t >= 0.1 && t < 0.18) {
    const x = (t - 0.1) / 0.08;
    return Math.sin(x * Math.PI) * 0.18;
  }
  // Q dip
  if (t >= 0.24 && t < 0.28) {
    const x = (t - 0.24) / 0.04;
    return -Math.sin(x * Math.PI) * 0.22;
  }
  // R sharp peak
  if (t >= 0.28 && t < 0.34) {
    const x = (t - 0.28) / 0.06;
    return Math.sin(x * Math.PI) * 1.0;
  }
  // S dip
  if (t >= 0.34 && t < 0.39) {
    const x = (t - 0.34) / 0.05;
    return -Math.sin(x * Math.PI) * 0.34;
  }
  // T wave
  if (t >= 0.48 && t < 0.62) {
    const x = (t - 0.48) / 0.14;
    return Math.sin(x * Math.PI) * 0.26;
  }
  return 0;
}

export function EcgWaveform({
  bpm,
  amplitudeFactor,
  conditionColor,
  reducedMotion,
}: EcgWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;
    let lastTime = performance.now();

    const drawGrid = (w: number, h: number) => {
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.07)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, rect.width);
      const h = Math.max(120, rect.height);

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      drawGrid(w, h);

      const cyclesPerSec = Math.max(0.8, bpm / 60);
      if (!reducedMotion) {
        phase = (phase + dt * cyclesPerSec) % 1;
      }

      const midY = h * 0.56;
      const amp = Math.min(h * 0.38, 42 * amplitudeFactor);
      const visibleCycles = 2.6;

      // Subtle glow pass
      ctx.beginPath();
      for (let px = 0; px <= w; px += 2) {
        const normX = px / w;
        const t = (normX * visibleCycles - phase + 10) % 1;
        const y = midY - sampleEcgCycle(t) * amp;
        if (px === 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      ctx.strokeStyle = conditionColor;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = conditionColor;
      ctx.shadowBlur = 12;
      ctx.stroke();

      // Leading pulse dot
      const headX = w * 0.96;
      const headT = (0.96 * visibleCycles - phase + 10) % 1;
      const headY = midY - sampleEcgCycle(headT) * amp;
      ctx.beginPath();
      ctx.arc(headX, headY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#F8FAFC';
      ctx.shadowColor = conditionColor;
      ctx.shadowBlur = 16;
      ctx.fill();

      ctx.restore();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [bpm, amplitudeFactor, conditionColor, reducedMotion]);

  return (
    <div className="relative w-full h-36 sm:h-44 rounded-2xl bg-[#040711]/90 border border-white/10 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label={`City ECG heartbeat waveform at ${bpm} BPM`}
      />
      <div className="absolute top-2.5 left-3 flex items-center gap-2 text-[10px] font-mono-telemetry text-[#94A3B8]">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: conditionColor }}
          aria-hidden="true"
        />
        <span>ECG TELEMETRY // {bpm} BPM</span>
      </div>
    </div>
  );
}
