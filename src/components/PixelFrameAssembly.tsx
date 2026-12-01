import React, { useEffect, useRef, useState } from 'react';

interface PixelFrameAssemblyProps {
  imageSrc: string;
  alt: string;
  started: boolean;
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
const PIXEL_SIZE = 3;
const CANVAS_PAD = 56;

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

export const PixelFrameAssembly: React.FC<PixelFrameAssemblyProps> = ({
  imageSrc,
  alt,
  started,
  startDelayMs = 600,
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

  // Preload transparent carved frame image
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

  // Trigger animation after startDelayMs once hero motion starts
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

  // Run 4.0s Pixel Frame Assembly animation on HiDPI transparent canvas
  useEffect(() => {
    if (!animationActive || !imageReady || size.width <= 0 || size.height <= 0) {
      return;
    }

    const canvas = canvasRef.current;
    const img = loadedImageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const frameWidth = size.width;
    const frameHeight = size.height;
    const cw = frameWidth + CANVAS_PAD * 2;
    const ch = frameHeight + CANVAS_PAD * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);

    const offsetX = CANVAS_PAD;
    const offsetY = CANVAS_PAD;
    const centerX = cw / 2;
    const centerY = ch / 2;

    // If animation already completed and only viewport resized, draw final crisp frame immediately
    if (hasCompletedRef.current) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, offsetX, offsetY, frameWidth, frameHeight);
      return;
    }

    // Sample pixels from the actual transparent carved frame image
    const offCanvas = document.createElement('canvas');
    offCanvas.width = frameWidth;
    offCanvas.height = frameHeight;
    const octx = offCanvas.getContext('2d');
    if (!octx) return;

    octx.clearRect(0, 0, frameWidth, frameHeight);
    octx.drawImage(img, 0, 0, frameWidth, frameHeight);
    const imgData = octx.getImageData(0, 0, frameWidth, frameHeight).data;

    const particles: Particle[] = [];
    for (let y = 0; y < frameHeight; y += PIXEL_SIZE) {
      for (let x = 0; x < frameWidth; x += PIXEL_SIZE) {
        const idx = (y * frameWidth + x) * 4;
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];
        const a = imgData[idx + 3];

        if (a < 80) continue;

        const targetX = offsetX + x;
        const targetY = offsetY + y;

        const normX = x / frameWidth;
        const normY = y / frameHeight;
        const distCornerX = Math.min(normX, 1 - normX);
        const distCornerY = Math.min(normY, 1 - normY);
        const cornerFactor = Math.min(1, (distCornerX + distCornerY) * 1.45);

        const randAngle = Math.random() * Math.PI * 2;
        const randDist =
          (Math.random() * 0.45 + 0.03) * Math.min(frameWidth, frameHeight);
        const startX =
          centerX + Math.cos(randAngle) * randDist + (Math.random() - 0.5) * 48;
        const startY =
          centerY + Math.sin(randAngle) * randDist + (Math.random() - 0.5) * 48;

        const swirlDir = (x < frameWidth / 2) !== (y < frameHeight / 2) ? 1 : -1;
        const swirlStrength = (0.7 + Math.random() * 1.1) * swirlDir;

        const startTimeSec = 0.4 + cornerFactor * 1.15 + Math.random() * 0.35;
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
          sizeJitter: 0.8 + Math.random() * 0.45,
        });
      }
    }

    const sparkles: Sparkle[] = [];
    for (let i = 0; i < 150; i++) {
      sparkles.push({
        angle: Math.random() * Math.PI * 2,
        radiusRatio: 0.38 + Math.random() * 0.38,
        speed: (1.0 + Math.random() * 1.5) * (Math.random() > 0.5 ? 1 : -1),
        size: Math.random() * 2.4 + 0.9,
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
        // Draw full razor-sharp Retina transparent carved frame once particles lock in
        ctx.drawImage(img, offsetX, offsetY, frameWidth, frameHeight);
      } else {
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          let localT = (elapsedSec - pt.startTimeSec) / pt.moveDurationSec;
          localT = Math.max(0, Math.min(1, localT));

          const eased = easeOutCubic(localT);

          let curX = pt.startX + (pt.targetX - pt.startX) * eased;
          let curY = pt.startY + (pt.targetY - pt.startY) * eased;

          if (localT < 0.25) {
            const floatFactor = 1 - localT / 0.25;
            curX += Math.sin(elapsedSec * 4.5 + pt.floatPhase) * 6 * floatFactor;
            curY +=
              Math.cos(elapsedSec * 4.2 + pt.floatPhase * 1.3) * 6 * floatFactor;
          }

          if (localT > 0 && localT < 1) {
            const arc = Math.sin(localT * Math.PI) * 52 * pt.swirlStrength;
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
          const rx = frameWidth * 0.54 * sp.radiusRatio * (1.22 - swirlNorm * 0.3);
          const ry =
            frameHeight * 0.54 * sp.radiusRatio * (1.22 - swirlNorm * 0.3);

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

      // Final phase (3.2s - 4.0s): Diagonal gold shimmer sweep & 4-point corner stars
      if (elapsedSec >= 3.2 && elapsedSec < 4.0) {
        const finishT = (elapsedSec - 3.2) / 0.8;
        const glintAlpha = Math.sin(finishT * Math.PI);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sweepY = offsetY + finishT * frameHeight;
        const grad = ctx.createLinearGradient(0, sweepY - 35, 0, sweepY + 35);
        grad.addColorStop(0, 'rgba(255, 223, 120, 0)');
        grad.addColorStop(0.5, `rgba(255, 223, 120, ${glintAlpha * 0.22})`);
        grad.addColorStop(1, 'rgba(255, 223, 120, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(offsetX, offsetY, frameWidth, frameHeight);
        ctx.restore();

        const leftX = offsetX;
        const rightX = offsetX + frameWidth;
        const topY = offsetY;
        const botY = offsetY + frameHeight;

        ctx.fillStyle = `rgba(255, 236, 153, ${glintAlpha * 0.95})`;
        drawFourPointStar(ctx, leftX - 10, topY + frameHeight * 0.28, 6 * glintAlpha);
        drawFourPointStar(ctx, rightX + 10, topY + frameHeight * 0.36, 5 * glintAlpha);
        drawFourPointStar(ctx, leftX - 8, botY - frameHeight * 0.25, 5 * glintAlpha);
        drawFourPointStar(ctx, rightX + 12, botY - frameHeight * 0.32, 6 * glintAlpha);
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
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_10px_24px_rgba(45,26,12,0.35)]"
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
