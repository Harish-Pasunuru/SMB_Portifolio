import { useEffect, useState } from 'react';

/**
 * Tracks the currently active section ID using live bounding rects so positions
 * stay accurate across GSAP ScrollTrigger pinning, sticky tracks, and resizes.
 */
export function useActiveSection(sectionIds) {
  const [activeId, setActiveId] = useState(sectionIds[0] || 'home');

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionIds.length) return undefined;

    let rafId = 0;
    const updateActive = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const viewportH = window.innerHeight;
      const marker = scrollY + Math.min(viewportH * 0.34, 280);

      if (scrollY + viewportH >= document.documentElement.scrollHeight - 48) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      const measured = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          if (!el) return null;
          // If GSAP wrapped the section inside a pin-spacer, measure the spacer's document top
          const anchor = el.parentElement?.classList.contains('pin-spacer')
            ? el.parentElement
            : el;
          return { id, top: anchor.getBoundingClientRect().top + scrollY };
        })
        .filter(Boolean)
        .sort((a, b) => a.top - b.top);

      if (!measured.length) return;

      let current = measured[0].id;
      for (let i = 0; i < measured.length; i += 1) {
        if (measured[i].top <= marker) {
          current = measured[i].id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sectionIds]);

  return activeId;
}
