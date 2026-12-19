import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Smooth zero-layout-shift typewriter cycling headline for the Hero titles.
 * Uses an invisible longest-phrase grid sizer so typing/deleting never shifts
 * surrounding elements or the blinking cursor baseline.
 * Renders the primary title immediately under prefers-reduced-motion.
 */
export function AnimatedText({
  phrases,
  typingSpeed = 58,
  deletingSpeed = 30,
  pauseMs = 1900,
  betweenMs = 340,
}) {
  const reducedMotion = useReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayText, setDisplayText] = useState(phrases[0] || '');
  const [isDeleting, setIsDeleting] = useState(false);

  const longestPhrase = useMemo(() => {
    if (!phrases.length) return '';
    return phrases.reduce((a, b) => (b.length > a.length ? b : a), phrases[0]);
  }, [phrases]);

  useEffect(() => {
    if (reducedMotion || !phrases.length) {
      setDisplayText(phrases[0] || '');
      return undefined;
    }

    const current = phrases[phraseIndex] || '';
    let timer;

    if (!isDeleting && displayText === current) {
      timer = window.setTimeout(() => setIsDeleting(true), pauseMs);
    } else if (isDeleting && displayText === '') {
      timer = window.setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % phrases.length);
      }, betweenMs);
    } else {
      const nextLen = isDeleting ? displayText.length - 1 : displayText.length + 1;
      timer = window.setTimeout(
        () => setDisplayText(current.slice(0, Math.max(0, nextLen))),
        isDeleting ? deletingSpeed : typingSpeed
      );
    }

    return () => window.clearTimeout(timer);
  }, [
    displayText,
    isDeleting,
    phraseIndex,
    phrases,
    typingSpeed,
    deletingSpeed,
    pauseMs,
    betweenMs,
    reducedMotion,
  ]);

  return (
    <span className="animated-title" aria-live="polite" aria-atomic="true">
      <span className="animated-title__sizer" aria-hidden="true">
        {longestPhrase}
        <span className="animated-title__cursor animated-title__cursor--ghost" />
      </span>
      <span className="animated-title__live">
        <span className="animated-title__text">{displayText}</span>
        {!reducedMotion && <span className="animated-title__cursor" aria-hidden="true" />}
      </span>
    </span>
  );
}
