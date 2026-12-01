import React, { useEffect, useRef, useState } from 'react';

interface PixelOrnamentAssemblyProps {
  imageSrc: string;
  alt: string;
  started?: boolean;
  startDelayMs?: number;
  className?: string;
}

interface Particle {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  color: string;
  startTimeSec: number;
  moveDurationSec: number;
  swirlStrength: number;
  floatPhase: number;
  sizeJitter: number;
}

interface Sparkle {
  angle: number;
  radiusRatio: number;
  speed: number;
  size: number;
  phase: number;
}

const DURATION_SEC = 4.0;
const PIXEL_SIZE = 2;
const CANVAS_PAD = 44;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  if (r <= 0.1) return;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.fill();
}

export const PixelOrnamentAssembly: React.FC<PixelOrnamentAssemblyProps> = ({
  imageSrc,
  alt,
  started = true,
  startDelayMs = 80,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const hasCompletedRef = useRef(false);

  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [imageReady, setImageReady] = useState(false);
  const [animationActive, setAnimationActive] = useState(false);
  const [replaySeed, setReplaySeed] = useState(0);

  // Preload ornament image
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (!active) return;
      loadedImageRef.current = img;
      setImageReady(true);
    };
    img.src = imageSrc;
    return () => {
      active = false;
    };
  }, [imageSrc]);

  // Trigger animation after startDelayMs once active
  useEffect(() => {
    if (!started) {
      hasCompletedRef.current = false;
      setAnimationActive(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setAnimationActive(true);
    }, startDelayMs);
    return () => window.clearTimeout(timer);
  }, [started, startDelayMs]);

  // Measure rendered container dimensions across devices/orientations
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const w = Math.floor(el.clientWidth);
      const h = Math.floor(el.clientHeight);
      if (w > 0 && h > 0) {
        setSize((prev) =>
          prev.width === w && prev.height === h ? prev : { width: w, height: h }
        );
      }
    };

    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Run 4.0s Pixel Ornament Assembly animation on HiDPI transparent canvas
  useEffect(() => {
    if (!animationActive || !imageReady || size.width <= 0 || size.height <= 0) {
      return;
    }

    const canvas = canvasRef.current;
    const img = loadedImageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const ornWidth = size.width;
    const ornHeight = size.height;
    const cw = ornWidth + CANVAS_PAD * 2;
    const ch = ornHeight + CANVAS_PAD * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);

    const offsetX = CANVAS_PAD;
    const offsetY = CANVAS_PAD;
    const centerX = cw / 2;
    const centerY = ch / 2;

    if (hasCompletedRef.current) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, offsetX, offsetY, ornWidth, ornHeight);
      return;
    }

    // Sample pixels from the ornament image at target dimensions
    const offCanvas = document.createElement('canvas');
    offCanvas.width = ornWidth;
    offCanvas.height = ornHeight;
    const octx = offCanvas.getContext('2d');
    if (!octx) return;

    octx.clearRect(0, 0, ornWidth, ornHeight);
    octx.drawImage(img, 0, 0, ornWidth, ornHeight);
    const imgData = octx.getImageData(0, 0, ornWidth, ornHeight).data;

    const particles: Particle[] = [];
    for (let y = 0; y < ornHeight; y += PIXEL_SIZE) {
      for (let x = 0; x < ornWidth; x += PIXEL_SIZE) {
        const idx = (y * ornWidth + x) * 4;
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];
        const a = imgData[idx + 3];

        if (a < 80) continue;

        const targetX = offsetX + x;
        const targetY = offsetY + y;

        // Center-to-wings radial factor (0 = center crown, 1 = outer scroll tips)
        const normDistX = Math.abs(x - ornWidth / 2) / (ornWidth / 2);
        const normDistY = Math.abs(y - ornHeight / 2) / (ornHeight / 2);
        const radialFactor = Math.min(
          1,
          Math.hypot(normDistX * 0.85, normDistY * 0.6)
        );

        const randAngle = Math.random() * Math.PI * 2;
        const randRadiusX =
          (Math.random() * 0.45 + 0.04) * Math.min(cw * 0.92, 240);
        const randRadiusY =
          (Math.random() * 0.45 + 0.04) * Math.min(ch * 0.85, 130);
        const startX =
          centerX + Math.cos(randAngle) * randRadiusX + (Math.random() - 0.5) * 24;
        const startY =
          centerY + Math.sin(randAngle) * randRadiusY + (Math.random() - 0.5) * 20;

        const swirlDir = (x < ornWidth / 2) !== (y < ornHeight / 2) ? 1 : -1;
        const swirlStrength = (0.7 + Math.random() * 1.1) * swirlDir;

        const startTimeSec = 0.4 + radialFactor * 1.15 + Math.random() * 0.35;
        const moveDurationSec = 1.15 + Math.random() * 0.35;

        particles.push({
          startX,
          startY,
          targetX,
          targetY,
          color: `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`,
          startTimeSec,
          moveDurationSec,
          swirlStrength,
          floatPhase: Math.random() * Math.PI * 2,
          sizeJitter: 0.9 + Math.random() * 0.6,
        });
      }
    }

    const sparkles: Sparkle[] = [];
    for (let i = 0; i < 120; i++) {
      sparkles.push({
        angle: Math.random() * Math.PI * 2,
        radiusRatio: 0.35 + Math.random() * 0.42,
        speed: (1.0 + Math.random() * 1.5) * (Math.random() > 0.5 ? 1 : -1),
        size: Math.random() * 2.0 + 0.8,
        phase: Math.random() * Math.PI * 2,
      });
    }

    let rafId = 0;
    let startTime: number | null = null;

    const render = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsedSec = Math.min(DURATION_SEC, (timestamp - startTime) / 1000);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      if (elapsedSec >= 3.35) {
        // Draw crisp Retina transparent crown ornament once particles lock in
        ctx.drawImage(img, offsetX, offsetY, ornWidth, ornHeight);
      } else {
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];

          let localT = (elapsedSec - pt.startTimeSec) / pt.moveDurationSec;
          localT = Math.max(0, Math.min(1, localT));

          const eased = easeOutCubic(localT);

          let curX = pt.startX + (pt.targetX - pt.startX) * eased;
          let curY = pt.startY + (pt.targetY - pt.startY) * eased;

          // 0.0s - 0.4s: gentle floating scatter
          if (localT < 0.25) {
            const floatFactor = 1 - localT / 0.25;
            curX += Math.sin(elapsedSec * 4.5 + pt.floatPhase) * 4.5 * floatFactor;
            curY +=
              Math.cos(elapsedSec * 4.2 + pt.floatPhase * 1.3) * 4.5 * floatFactor;
          }

          // 0.4s - 3.2s: curved swirl arc toward target
          if (localT > 0 && localT < 1) {
            const arc = Math.sin(localT * Math.PI) * 34 * pt.swirlStrength;
            const dx = pt.targetX - pt.startX;
            const dy = pt.targetY - pt.startY;
            const dist = Math.hypot(dx, dy) || 1;
            curX += (-dy / dist) * arc;
            curY += (dx / dist) * arc;
          }

          if (elapsedSec >= 3.25 || localT >= 0.96) {
            curX = pt.targetX;
            curY = pt.targetY;
          }

          const drawSize =
            elapsedSec >= 3.25 || localT > 0.9
              ? PIXEL_SIZE
              : Math.max(2, PIXEL_SIZE * pt.sizeJitter);

          ctx.fillStyle = pt.color;
          ctx.fillRect(Math.round(curX), Math.round(curY), drawSize, drawSize);
        }
      }

      // Golden Sparkles vortex during assembly phase (0.35s - 3.3s)
      if (elapsedSec > 0.35 && elapsedSec < 3.3) {
        const swirlNorm = (elapsedSec - 0.35) / 2.95;
        const swirlAlpha = Math.sin(swirlNorm * Math.PI);

        ctx.save();
        for (let i = 0; i < sparkles.length; i++) {
          const sp = sparkles[i];
          const curAngle = sp.angle + swirlNorm * 6.0 * sp.speed;
          const rx = ornWidth * 0.56 * sp.radiusRatio * (1.25 - swirlNorm * 0.3);
          const ry = ornHeight * 0.68 * sp.radiusRatio * (1.25 - swirlNorm * 0.3);

          const sx = centerX + Math.cos(curAngle) * rx;
          const sy = centerY + Math.sin(curAngle) * ry;

          const twinkle = 0.45 + 0.55 * Math.sin(elapsedSec * 12 + sp.phase);
          ctx.fillStyle = `rgba(255, 224, 102, ${swirlAlpha * twinkle * 0.85})`;
          ctx.beginPath();
          ctx.arc(sx, sy, sp.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Final phase (3.2s - 4.0s): Horizontal gold sweep & 4-point crown stars
      if (elapsedSec >= 3.2 && elapsedSec < 4.0) {
        const finishT = (elapsedSec - 3.2) / 0.8;
        const glintAlpha = Math.sin(finishT * Math.PI);

        const leftX = offsetX;
        const rightX = offsetX + ornWidth;
        const topY = offsetY;
        const botY = offsetY + ornHeight;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sweepX = leftX + finishT * ornWidth;
        const grad = ctx.createLinearGradient(sweepX - 35, 0, sweepX + 35, 0);
        grad.addColorStop(0, 'rgba(255, 223, 120, 0)');
        grad.addColorStop(0.5, `rgba(255, 223, 120, ${glintAlpha * 0.2})`);
        grad.addColorStop(1, 'rgba(255, 223, 120, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(leftX, topY, ornWidth, ornHeight);
        ctx.restore();

        ctx.fillStyle = `rgba(255, 236, 153, ${glintAlpha * 0.9})`;
        drawFourPointStar(ctx, cw / 2, topY - 10, 5.5 * glintAlpha);
        drawFourPointStar(
          ctx,
          leftX - 8,
          topY + (botY - topY) * 0.45,
          4.5 * glintAlpha
        );
        drawFourPointStar(
          ctx,
          rightX + 8,
          topY + (botY - topY) * 0.45,
          4.5 * glintAlpha
        );
        drawFourPointStar(ctx, cw / 2, botY + 10, 4.5 * glintAlpha);
      }

      if (elapsedSec < DURATION_SEC) {
        rafId = requestAnimationFrame(render);
      } else {
        hasCompletedRef.current = true;
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [animationActive, imageReady, size.width, size.height, replaySeed]);

  return (
    <div
      ref={containerRef}
      onClick={() => {
        if (animationActive) {
          hasCompletedRef.current = false;
          setReplaySeed((n) => n + 1);
        }
      }}
      className={`relative select-none ${className}`}
      role="img"
      aria-label={alt}
    >
      {animationActive && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_6px_14px_rgba(0,0,0,0.5)]"
          style={{
            width: size.width > 0 ? `${size.width + CANVAS_PAD * 2}px` : '100%',
            height: size.height > 0 ? `${size.height + CANVAS_PAD * 2}px` : '100%',
            transform: 'translateZ(0)',
          }}
        />
      )}
    </div>
  );
};
