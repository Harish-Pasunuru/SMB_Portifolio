import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Reusable section heading with tracked eyebrow, crimson accent dot, and the
 * signature brief chromatic split reveal seen in Portfolio_Reference.mp4.
 */
export function SectionHeading({ eyebrow, title, subtitle, align = 'center', headingId }) {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setRevealed(true);
      return undefined;
    }
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const cleanTitle = title.replace(/\.$/, '');

  return (
    <header
      ref={ref}
      className={`section-header ${align === 'center' ? 'section-header--center' : ''}`}
    >
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2
        id={headingId}
        className={`section-title ${revealed && !reducedMotion ? 'is-chromatic' : ''}`}
      >
        {cleanTitle}
        <span className="accent-dot">.</span>
      </h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </header>
  );
}
