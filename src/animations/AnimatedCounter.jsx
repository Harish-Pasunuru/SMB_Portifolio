import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { padTwo } from '../utils/formatters';

/**
 * Scroll-triggered eased numeric counter (formatted zero-padded, e.g. 08).
 */
export function AnimatedCounter({ target, duration = 1200, pad = true }) {
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState(reducedMotion ? target : 0);
  const elRef = useRef(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      setValue(target);
      return undefined;
    }
    const node = elRef.current;
    if (!node) return undefined;

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || startedRef.current) return;
        startedRef.current = true;
        const start = performance.now();

        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(eased * target));
          if (progress < 1) {
            rafId = window.requestAnimationFrame(tick);
          } else {
            setValue(target);
          }
        };

        rafId = window.requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, duration, reducedMotion]);

  return (
    <span ref={elRef} className="stat-card__number">
      {pad ? padTwo(value) : value}
    </span>
  );
}
