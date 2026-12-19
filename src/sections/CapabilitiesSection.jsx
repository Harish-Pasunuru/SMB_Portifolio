import { useEffect, useRef, useState } from 'react';
import { capabilities } from '../data/capabilities';
import { SectionHeading } from '../components/SectionHeading';
import { CapabilityCard } from '../components/CapabilityCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap } from '../animations/gsapConfig';

export function CapabilitiesSection() {
  const [openId, setOpenId] = useState(null);
  const listRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !listRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.capability-row', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: listRef.current,
          start: 'top 82%',
          once: true,
        },
      });
    }, listRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="capabilities" className="section" aria-labelledby="capabilities-heading">
      <div className="container container--narrow">
        <SectionHeading
          eyebrow="What I Build"
          title="Development Capabilities"
          subtitle="Core areas of web development and AI integration practiced across academic builds, hackathons, and internship work. Select any row to expand."
          headingId="capabilities-heading"
        />

        <div ref={listRef} className="capabilities-list">
          {capabilities.map((cap) => (
            <CapabilityCard
              key={cap.id}
              capability={cap}
              isOpen={openId === cap.id}
              onToggle={() => setOpenId((prev) => (prev === cap.id ? null : cap.id))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
