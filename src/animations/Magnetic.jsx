import { useRef } from 'react';
import { useFinePointer } from '../hooks/useFinePointer';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Subtle magnetic pointer pull wrapper for primary CTA buttons & icon buttons.
 * Disabled on touch devices and reduced motion.
 */
export function Magnetic({ children, strength = 0.24, className = '' }) {
  const ref = useRef(null);
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const enabled = finePointer && !reducedMotion;

  const onMove = (event) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (event.clientY - (rect.top + rect.height / 2)) * strength;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onLeave = () => {
    if (!enabled || !ref.current) return;
    ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <span
      ref={ref}
      className={`magnetic-wrap ${className}`.trim()}
      onMouseMove={enabled ? onMove : undefined}
      onMouseLeave={enabled ? onLeave : undefined}
      style={{
        display: 'inline-flex',
        transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: enabled ? 'transform' : 'auto',
      }}
    >
      {children}
    </span>
  );
}
