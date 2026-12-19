import { useEffect, useState } from 'react';

/**
 * Returns true only on devices with a fine hover-capable pointer (e.g. mouse/trackpad).
 * Used to disable pointer-dependent tilt, parallax, and magnetic effects on touch devices.
 */
export function useFinePointer() {
  const [fine, setFine] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = (event) => setFine(event.matches);
    setFine(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  return fine;
}
