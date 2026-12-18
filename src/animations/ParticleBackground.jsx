import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Full-viewport ambient bokeh & ember particle canvas matching the deep crimson
 * atmospheric particle depth in Portfolio_Reference.mp4.
 * Scales particle density to viewport width & hardware threads, pauses when tab
 * is hidden, and renders a calm static frame under prefers-reduced-motion.
 */
export function ParticleBackground() {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let rafId = 0;
    let particles = [];

    const computeCounts = () => {
      const cores = navigator.hardwareConcurrency || 4;
      const isCompact = width < 768;
      const lowPower = cores <= 4;
      const factor = (isCompact ? 0.52 : 1) * (lowPower ? 0.78 : 1);
      return {
        sparks: Math.max(22, Math.round(62 * factor)),
        bokeh: Math.max(7, Math.round(16 * factor)),
      };
    };

    const seedParticles = () => {
      const { sparks, bokeh } = computeCounts();
      particles = [];

      for (let i = 0; i < bokeh; i += 1) {
        const radius = 10 + Math.random() * 28;
        particles.push({
          kind: 'bokeh',
          x: Math.random() * width,
          y: Math.random() * height,
          r: radius,
          vx: (Math.random() - 0.45) * 0.22,
          vy: -(0.12 + Math.random() * 0.28),
          alpha: 0.1 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.014,
          hue: Math.random() > 0.35 ? '255, 23, 68' : '225, 29, 72',
        });
      }

      for (let i = 0; i < sparks; i += 1) {
        const isBright = Math.random() > 0.72;
        particles.push({
          kind: 'spark',
          x: Math.random() * width,
          y: Math.random() * height,
          r: isBright ? 1.5 + Math.random() * 1.9 : 0.7 + Math.random() * 1.2,
          vx: (Math.random() - 0.4) * 0.32,
          vy: -(0.18 + Math.random() * 0.48),
          alpha: isBright ? 0.55 + Math.random() * 0.4 : 0.22 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.03,
          hue: isBright
            ? Math.random() > 0.45
              ? '255, 190, 204'
              : '255, 255, 255'
            : '255, 45, 85',
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
    };

    const drawFrame = (animate) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.speed;

          const pad = p.r * 2.2 + 12;
          if (p.y < -pad) {
            p.y = height + pad;
            p.x = Math.random() * width;
          }
          if (p.x < -pad) p.x = width + pad;
          if (p.x > width + pad) p.x = -pad;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(p.phase);
        const a = p.alpha * twinkle;

        if (p.kind === 'bokeh') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grad.addColorStop(0, `rgba(${p.hue}, ${(a * 1.15).toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(${p.hue}, ${(a * 0.45).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${p.hue}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${p.hue}, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    resize();

    if (reducedMotion) {
      drawFrame(false);
      window.addEventListener('resize', resize, { passive: true });
      return () => window.removeEventListener('resize', resize);
    }

    const loop = () => {
      if (!document.hidden) {
        drawFrame(true);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    rafId = window.requestAnimationFrame(loop);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
      }}
    />
  );
}