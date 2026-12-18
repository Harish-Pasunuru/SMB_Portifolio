import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Generates a subdivided midpoint-displaced jagged bolt between two points.
 */
function buildBolt(x1, y1, x2, y2, displace, depth) {
  let pts = [
    { x: x1, y: y1 },
    { x: x2, y: y2 },
  ];
  let offset = displace;
  for (let d = 0; d < depth; d += 1) {
    const next = [];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = (a.x + b.x) / 2 + (Math.random() - 0.5) * offset;
      const my = (a.y + b.y) / 2 + (Math.random() - 0.5) * offset;
      next.push(a, { x: mx, y: my });
    }
    next.push(pts[pts.length - 1]);
    pts = next;
    offset *= 0.54;
  }
  return pts;
}

/**
 * Cinematic crimson lightning-inspired arcs for the Hero stage.
 * Inspired by the diagonal glowing crimson energy seams and rear portrait arcs
 * in Portfolio_Reference.mp4. Uses smooth deliberate fade-in/out cadence
 * (no harsh strobing) and automatically pauses when scrolled offscreen.
 */
export function LightningBackground() {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let rafId = 0;
    let inView = true;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect ? rect.width : window.innerWidth;
      height = rect ? rect.height : window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const makeArcs = () => {
      const isNarrow = width < 768;
      // Primary diagonal seams + sweeping energy arc around the portrait zone
      return [
        {
          // Steep upper-left diagonal seam cutting toward lower center (reference signature)
          pts: buildBolt(width * 0.28, -10, width * (isNarrow ? 0.85 : 0.6), height + 10, 32, 5),
          baseAlpha: 0.42,
          phase: 0.4,
          freq: 0.011,
          width: 1.5,
        },
        {
          // Upper-right diagonal arc behind portrait
          pts: buildBolt(width * (isNarrow ? 0.52 : 0.64), -10, width * (isNarrow ? 0.92 : 0.94), height * 0.62, 58, 5),
          baseAlpha: 0.5,
          phase: 2.1,
          freq: 0.014,
          width: 1.6,
        },
        {
          // Dynamic low diagonal sweep shooting upward behind the portrait shoulder (reference t=3s)
          pts: buildBolt(width * (isNarrow ? 0.08 : 0.46), height * 0.98, width * 0.98, height * (isNarrow ? 0.46 : 0.52), 26, 5),
          baseAlpha: 0.55,
          phase: 4.0,
          freq: 0.01,
          width: 1.8,
        },
        {
          // Secondary right-edge crackle framing the portrait aura
          pts: buildBolt(width * (isNarrow ? 0.14 : 0.56), height * 0.22, width * (isNarrow ? 0.34 : 0.72), height * 0.86, 46, 5),
          baseAlpha: 0.34,
          phase: 1.2,
          freq: 0.013,
          width: 1.2,
        },
      ];
    };

    resize();
    let arcs = makeArcs();
    let frameCount = 0;

    const strokePath = (pts, color, lineWidth, blur) => {
      if (pts.length < 2) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i += 1) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (blur > 0) {
        ctx.shadowColor = '#ff1744';
        ctx.shadowBlur = blur;
      }
      ctx.stroke();
      ctx.restore();
    };

    const render = (animate) => {
      ctx.clearRect(0, 0, width, height);

      if (animate) {
        frameCount += 1;
        // Gently refresh one jagged arc path every ~55 frames when its intensity dips low
        for (let i = 0; i < arcs.length; i += 1) {
          arcs[i].phase += arcs[i].freq;
        }
        if (frameCount % 68 === 0) {
          const idx = (frameCount / 68) % arcs.length;
          const refreshed = makeArcs()[idx];
          if (refreshed) {
            arcs[idx].pts = refreshed.pts;
          }
        }
      }

      for (let i = 0; i < arcs.length; i += 1) {
        const arc = arcs[i];
        const wave = animate ? 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(arc.phase), 2) : 0.55;
        const alpha = arc.baseAlpha * wave;
        if (alpha < 0.04) continue;

        // Soft wide crimson outer glow
        strokePath(arc.pts, `rgba(225, 29, 72, ${(alpha * 0.55).toFixed(3)})`, arc.width * 3.8, 18);
        // Mid neon red core
        strokePath(arc.pts, `rgba(255, 23, 68, ${(alpha * 0.9).toFixed(3)})`, arc.width * 1.4, 8);
        // Crisp pale rose hot filament
        strokePath(arc.pts, `rgba(255, 224, 232, ${(alpha * 0.72).toFixed(3)})`, arc.width * 0.55, 0);
      }
    };

    if (reducedMotion) {
      render(false);
      const onResize = () => {
        resize();
        arcs = makeArcs();
        render(false);
      };
      window.addEventListener('resize', onResize, { passive: true });
      return () => window.removeEventListener('resize', onResize);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    const onResize = () => {
      resize();
      arcs = makeArcs();
    };

    const loop = () => {
      if (inView && !document.hidden) {
        render(true);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="hero__lightning-canvas"
    />
  );
}