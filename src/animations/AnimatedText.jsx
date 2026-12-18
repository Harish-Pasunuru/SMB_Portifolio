import { useEffect, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Smooth typewriter / character-reveal cycling headline for the Hero titles.
 * Renders the primary title immediately without flicker under prefers-reduced-motion.
 */
export function AnimatedText({ phrases, typingSpeed = 58, deletingSpeed = 30, pauseMs = 1900 }) {
  const reducedMotion = useReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayText, setDisplayText] = useState(phrases[0] || '');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (reducedMotion || !phrases.length) {
      setDisplayText(phrases[0] || '');
      return undefined;
    }

    const current = phrases[phraseIndex];
    let timer;

    if (!isDeleting && displayText === current) {
      timer = window.setTimeout(() => setIsDeleting(true), pauseMs);
    } else if (isDeleting && displayText === '') {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    } else {
      const nextLen = isDeleting ? displayText.length - 1 : displayText.length + 1;
      timer = window.setTimeout(
        () => setDisplayText(current.slice(0, nextLen)),
        isDeleting ? deletingSpeed : typingSpeed
      );
    }

    return () => window.clearTimeout(timer);
  }, [displayText, isDeleting, phraseIndex, phrases, typingSpeed, deletingSpeed, pauseMs, reducedMotion]);

  return (
    <span className="animated-title" aria-live="polite" aria-atomic="true">
      <span className="animated-title__text">{displayText}</span>
      {!reducedMotion && <span className="animated-title__cursor" aria-hidden="true" />}
    </span>
  );
}