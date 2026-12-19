import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Full-viewport ambient obsidian-and-crimson atmosphere canvas (V2.1):
 *  - Smooth low-resolution drifting dark burgundy nebula clouds
 *  - Subtle, restrained diagonal illuminated accent seams with slow parallax
 *  - Three depth-parallax particle layers restoring V1's floating red sparkles,
 *    crisp warm-white/rose embers, and soft bokeh at varied depths
 *
 * Automatically scales density on mobile/low-core devices, pauses when the tab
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

    const nebula = document.createElement('canvas');
    const nCtx = nebula.getContext('2d');
    const NW = 260;
    const NH = 160;
    nebula.width = NW;
    nebula.height = NH;

    // Pre-rendered radial glow sprites avoid allocating dozens of CanvasGradients per frame
    const makeGlowSprite = (rgb, innerStop = 0.0, midAlpha = 0.36) => {
      const s = document.createElement('canvas');
      s.width = 64;
      s.height = 64;
      const sc = s.getContext('2d');
      const g = sc.createRadialGradient(32, 32, 32 * innerStop, 32, 32, 32);
      g.addColorStop(0, `rgba(${rgb}, 1)`);
      g.addColorStop(0.45, `rgba(${rgb}, ${midAlpha})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      sc.fillStyle = g;
      sc.fillRect(0, 0, 64, 64);
      return s;
    };
    const spriteBokehBright = makeGlowSprite('255, 28, 58', 0, 0.38);
    const spriteBokehDeep = makeGlowSprite('195, 14, 38', 0, 0.38);
    const spriteHalo = makeGlowSprite('255, 42, 74', 0, 0.28);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    let rafId = 0;
    let lastFrame = 0;
    let particles = [];
    let scrollOffset = window.scrollY || 0;
    let smoothScroll = scrollOffset;
    const startTime = performance.now();

    const lobes = [
      { bx: 0.2, by: 0.4, rx: 0.42, ry: 0.34, sx: 0.08, sy: 0.06, ph: 0.4, color: '126, 9, 26', a: 0.30 },
      { bx: 0.78, by: 0.28, rx: 0.38, ry: 0.32, sx: -0.07, sy: 0.05, ph: 2.1, color: '88, 6, 20', a: 0.24 },
      { bx: 0.60, by: 0.76, rx: 0.42, ry: 0.30, sx: 0.06, sy: -0.07, ph: 4.0, color: '148, 11, 32', a: 0.24 },
      { bx: 0.32, by: 0.84, rx: 0.32, ry: 0.26, sx: -0.05, sy: -0.06, ph: 5.2, color: '68, 4, 16', a: 0.22 },
      { bx: 0.50, by: 0.52, rx: 0.36, ry: 0.24, sx: 0.05, sy: 0.04, ph: 1.3, color: '176, 14, 36', a: 0.14 },
    ];

    const seedParticles = () => {
      const cores = navigator.hardwareConcurrency || 4;
      const isCompact = width < 768;
      const factor = (isCompact ? 0.5 : 1) * (cores <= 4 ? 0.8 : 1);
      const bokehCount = Math.max(8, Math.round(18 * factor));
      const midCount = Math.max(16, Math.round(34 * factor));
      const sparkCount = Math.max(20, Math.round(46 * factor));

      particles = [];

      // Far soft crimson/burgundy bokeh orbs (restored V1 presence)
      for (let i = 0; i < bokehCount; i += 1) {
        particles.push({
          kind: 'bokeh',
          depth: 0.12 + Math.random() * 0.18,
          x: Math.random() * width,
          y: Math.random() * height,
          r: 12 + Math.random() * 32,
          vx: (Math.random() - 0.46) * 0.2,
          vy: -(0.1 + Math.random() * 0.24),
          alpha: 0.11 + Math.random() * 0.2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.014,
          hue: Math.random() > 0.35 ? '255, 28, 58' : '195, 14, 38',
        });
      }

      // Mid-depth atmospheric red & rose dust motes
      for (let i = 0; i < midCount; i += 1) {
        particles.push({
          kind: 'mote',
          depth: 0.28 + Math.random() * 0.26,
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.85 + Math.random() * 1.4,
          vx: (Math.random() - 0.44) * 0.26,
          vy: -(0.14 + Math.random() * 0.32),
          alpha: 0.22 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2,
          speed: 0.014 + Math.random() * 0.022,
          hue: Math.random() > 0.4 ? '255, 48, 78' : '220, 210, 216',
        });
      }

      // Near crisp glowing floating sparkles (V1 signature)
      for (let i = 0; i < sparkCount; i += 1) {
        const isBright = Math.random() > 0.62;
        particles.push({
          kind: 'spark',
          bright: isBright,
          depth: 0.48 + Math.random() * 0.38,
          x: Math.random() * width,
          y: Math.random() * height,
          r: isBright ? 1.4 + Math.random() * 1.7 : 0.75 + Math.random() * 1.05,
          vx: (Math.random() - 0.42) * 0.34,
          vy: -(0.2 + Math.random() * 0.5),
          alpha: isBright ? 0.55 + Math.random() * 0.38 : 0.28 + Math.random() * 0.36,
          phase: Math.random() * Math.PI * 2,
          speed: 0.018 + Math.random() * 0.032,
          hue: isBright
            ? Math.random() > 0.45
              ? '255, 192, 204'
              : '255, 255, 255'
            : '255, 44, 76',
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
    };

    const drawNebula = (t, scrollNorm) => {
      if (!nCtx) return;
      nCtx.clearRect(0, 0, NW, NH);
      nCtx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < lobes.length; i += 1) {
        const l = lobes[i];
        const cx = (l.bx + Math.sin(t * l.sx + l.ph) * 0.1) * NW;
        const cy =
          (((l.by + Math.cos(t * l.sy + l.ph) * 0.09 - scrollNorm * (0.04 + i * 0.015)) % 1.2 +
            1.2) %
            1.2) *
            NH -
          NH * 0.1;
        const r = l.rx * NW * (0.92 + 0.1 * Math.sin(t * 0.18 + l.ph));
        const g = nCtx.createRadialGradient(0, 0, r * 0.04, 0, 0, r);
        g.addColorStop(0, `rgba(${l.color}, ${l.a.toFixed(3)})`);
        g.addColorStop(0.42, `rgba(${l.color}, ${(l.a * 0.42).toFixed(3)})`);
        g.addColorStop(0.76, `rgba(${l.color}, ${(l.a * 0.09).toFixed(3)})`);
        g.addColorStop(1, `rgba(${l.color}, 0)`);
        nCtx.save();
        nCtx.translate(cx, cy);
        nCtx.rotate(Math.sin(t * 0.07 + l.ph) * 0.45);
        nCtx.scale(1.35, l.ry / l.rx);
        nCtx.fillStyle = g;
        nCtx.beginPath();
        nCtx.arc(0, 0, r, 0, Math.PI * 2);
        nCtx.fill();
        nCtx.restore();
      }
      nCtx.globalCompositeOperation = 'source-over';
    };

    const drawDiagonalSeams = (t, scrollNorm) => {
      // Whisper-soft diagonal illuminated lines echoing V1 across lower sections
      const lines =
        width < 768
          ? [{ x0: 0.12, x1: 0.84, a: 0.09, ph: 0.2 }]
          : [
              { x0: 0.18, x1: 0.48, a: 0.1, ph: 0.0 },
              { x0: 0.58, x1: 0.88, a: 0.085, ph: 2.1 },
              { x0: 0.82, x1: 1.06, a: 0.065, ph: 4.3 },
            ];
      ctx.save();
      ctx.lineWidth = 1;
      for (let i = 0; i < lines.length; i += 1) {
        const l = lines[i];
        const drift = ((scrollNorm * 0.045 * (i % 2 === 0 ? 1 : -1)) % 0.18) * width;
        const pulse = 0.72 + 0.28 * Math.sin(t * 0.55 + l.ph);
        const a = l.a * pulse;
        const x1 = l.x0 * width + drift;
        const x2 = l.x1 * width + drift;
        const g = ctx.createLinearGradient(x1, 0, x2, height);
        g.addColorStop(0, 'rgba(207, 17, 44, 0)');
        g.addColorStop(0.28, `rgba(255, 36, 62, ${a.toFixed(3)})`);
        g.addColorStop(0.55, `rgba(255, 214, 222, ${(a * 0.55).toFixed(3)})`);
        g.addColorStop(0.82, `rgba(207, 17, 44, ${(a * 0.7).toFixed(3)})`);
        g.addColorStop(1, 'rgba(207, 17, 44, 0)');
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(x1, 0);
        ctx.lineTo(x2, height);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawFrame = (animate, now) => {
      const t = (now - startTime) * 0.001 + 3.0;
      smoothScroll += (scrollOffset - smoothScroll) * (animate ? 0.08 : 1);
      const scrollNorm = smoothScroll / Math.max(height, 1);

      ctx.clearRect(0, 0, width, height);

      drawNebula(animate ? t : 3.0, scrollNorm);
      ctx.save();
      ctx.globalAlpha = 0.84;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'low';
      ctx.drawImage(nebula, 0, 0, width, height);
      ctx.restore();

      drawDiagonalSeams(animate ? t : 3.0, scrollNorm);

      const spanY = height + 140;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.speed;
          const pad = p.r * 2 + 24;
          if (p.x < -pad) p.x = width + pad;
          if (p.x > width + pad) p.x = -pad;
        }

        const parallaxY =
          (((p.y - smoothScroll * p.depth * 0.24 + 70) % spanY) + spanY) % spanY - 70;
        const twinkle = 0.62 + 0.38 * Math.sin(p.phase);
        const a = p.alpha * twinkle;

        if (p.kind === 'bokeh') {
          const sp = p.hue === '255, 28, 58' ? spriteBokehBright : spriteBokehDeep;
          const d = p.r * 2;
          ctx.globalAlpha = Math.min(1, a * 1.15);
          ctx.drawImage(sp, p.x - p.r, parallaxY - p.r, d, d);
        } else {
          if (p.kind === 'spark' && p.bright && a > 0.38) {
            const hr = p.r * 4.2;
            ctx.globalAlpha = Math.min(1, a * 0.42);
            ctx.drawImage(spriteHalo, p.x - hr, parallaxY - hr, hr * 2, hr * 2);
          }
          ctx.globalAlpha = 1;
          ctx.fillStyle = `rgba(${p.hue}, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, parallaxY, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const onScroll = () => {
      scrollOffset = window.scrollY || 0;
    };

    resize();

    if (reducedMotion) {
      drawFrame(false, performance.now());
      window.addEventListener('resize', resize, { passive: true });
      return () => window.removeEventListener('resize', resize);
    }

    const loop = (now) => {
      if (!document.hidden && now - lastFrame >= 32) {
        lastFrame = now;
        drawFrame(true, now);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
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
