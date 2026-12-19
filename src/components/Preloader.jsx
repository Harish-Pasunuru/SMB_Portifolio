import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { profile } from '../data/profile';
import { useReducedMotion } from '../hooks/useReducedMotion';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function RollingDigit({ char }) {
  const num = Number(char);
  return (
    <span className="preloader__digit-slot" aria-hidden="true">
      <span
        className="preloader__digit-rail"
        style={{ transform: `translateY(-${num * 10}%)` }}
      >
        {DIGITS.map((d) => (
          <span key={d} className="preloader__digit">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * Cinematic preloader inspired by Portfolio_Reference.mp4 (t=0.0s–2.0s):
 * - Top-left bold rolling odometer counter (00 -> 100)
 * - Centered uppercase kinetic tagline with glowing crimson highlight words
 * - Tracks real document readiness + hero portrait preload with a strict
 *   timeout failsafe so it never stalls when a resource fails.
 */
export function Preloader({ onComplete }) {
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(reducedMotion ? 100 : 0);
  const [glitching, setGlitching] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (reducedMotion) {
      const quick = window.setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 160);
      return () => window.clearTimeout(quick);
    }

    let cancelled = false;
    let docReady = document.readyState === 'complete';
    let imgReady = false;
    let current = 0;

    const markImgReady = () => {
      imgReady = true;
    };

    const preloadImg = new Image();
    preloadImg.onload = markImgReady;
    preloadImg.onerror = markImgReady; // never block on failed asset
    preloadImg.src = profile.portrait.src;
    if (preloadImg.complete) imgReady = true;

    const onLoad = () => {
      docReady = true;
    };
    window.addEventListener('load', onLoad, { once: true });

    const startTime = performance.now();
    const minDuration = 1050;
    const hardTimeout = 2300;
    let rafId = 0;
    let exitTimer = 0;
    let doneTimer = 0;
    let finished = false;

    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      setProgress(100);
      setGlitching(true);
      exitTimer = window.setTimeout(() => {
        if (!cancelled) setVisible(false);
      }, 280);
      doneTimer = window.setTimeout(() => {
        if (!cancelled) onComplete?.();
      }, 720);
    };

    const step = (now) => {
      if (cancelled || finished) return;
      const elapsed = now - startTime;
      const timeRatio = Math.min(elapsed / minDuration, 1);
      const assetCap = (docReady ? 0.5 : 0.28) + (imgReady ? 0.5 : 0.28);
      const target = Math.min(
        100,
        elapsed >= hardTimeout ? 100 : Math.round(timeRatio * assetCap * 100)
      );

      if (target > current) {
        current += Math.max(1, Math.ceil((target - current) * 0.28));
        if (current > target) current = target;
        setProgress(current);
      }

      if (current >= 100 && elapsed >= minDuration) {
        finish();
      } else {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    const safety = window.setTimeout(finish, hardTimeout);

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(safety);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('load', onLoad);
    };
  }, [onComplete, reducedMotion]);

  const padded = String(progress).padStart(progress === 100 ? 3 : 2, '0');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className={`preloader ${glitching ? 'preloader--exit-glitch' : ''}`}
          role="status"
          aria-live="polite"
          aria-label={`Loading portfolio, ${progress} percent`}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: reducedMotion ? 1 : 1.03,
            transition: { duration: reducedMotion ? 0.15 : 0.48, ease: [0.16, 1, 0.3, 1] },
          }}
        >
          <div className="preloader__scanline" aria-hidden="true" />
          <div className="preloader__top">
            <div className="preloader__counter" aria-hidden="true">
              {padded.split('').map((ch, idx) => (
                <RollingDigit key={`${padded.length}-${idx}`} char={ch} />
              ))}
              <span className="preloader__percent">%</span>
            </div>
            <div className="preloader__brand">
              <span className="preloader__brand-first">{profile.brand[0]}</span>
              {profile.brand.slice(1)}
              <span className="accent-dot">.</span>
            </div>
          </div>

          <div className="preloader__center">
            <motion.p
              className={`preloader__statement ${glitching ? 'is-glitch' : ''}`}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              THE <span className="preloader__hl">DEVELOPER</span> WHO TURNS{' '}
              <span className="preloader__hl">IDEAS</span>
              <br />
              INTO <span className="preloader__hl">DIGITAL EXPERIENCES</span>
            </motion.p>
            <span className="preloader__sub">{profile.secondaryTagline}</span>
          </div>

          <div className="preloader__bar-track" aria-hidden="true">
            <div
              className="preloader__bar-fill"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
          <span className="sr-only">Loading {progress}%</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
