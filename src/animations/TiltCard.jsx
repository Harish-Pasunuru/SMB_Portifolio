import { useEffect, useRef } from 'react';
import { useFinePointer } from '../hooks/useFinePointer';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Interactive 3D perspective tilt surface with radial crimson cursor glow.
 * Automatically degrades to a crisp static surface on touch devices, reduced
 * motion, or while `disabled` (e.g. during an outer GSAP orbital transition)
 * so only one controller owns transforms at any time.
 */
export function TiltCard({
  as: Tag = 'div',
  className = '',
  maxTilt = 5,
  disabled = false,
  children,
  style,
  ...rest
}) {
  const ref = useRef(null);
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const enabled = finePointer && !reducedMotion && !disabled;

  useEffect(() => {
    if (!enabled && ref.current) {
      ref.current.style.transform = '';
      ref.current.style.transition = '';
    }
  }, [enabled]);

  const handleMove = (event) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;
    ref.current.style.transition =
      'transform 100ms ease-out, border-color 320ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 320ms cubic-bezier(0.16, 1, 0.3, 1)';
    ref.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    ref.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    ref.current.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(0)`;
  };

  const handleLeave = () => {
    if (!enabled || !ref.current) return;
    ref.current.style.transition =
      'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), border-color 320ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 320ms cubic-bezier(0.16, 1, 0.3, 1)';
    ref.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)';
  };

  return (
    <Tag
      ref={ref}
      className={`tilt-card ${className}`.trim()}
      onMouseMove={enabled ? handleMove : undefined}
      onMouseLeave={enabled ? handleLeave : undefined}
      style={style}
      {...rest}
    >
      <span className="tilt-card__spotlight" aria-hidden="true" />
      {children}
    </Tag>
  );
}
