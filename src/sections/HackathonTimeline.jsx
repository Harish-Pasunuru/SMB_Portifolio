import { useEffect, useRef } from 'react';
import { hackathons } from '../data/hackathons';
import { SectionHeading } from '../components/SectionHeading';
import { HackathonCard } from '../components/HackathonCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap } from '../animations/gsapConfig';

export function HackathonTimeline({ onViewCertificate, onOpenProject }) {
  const wrapRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !wrapRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.hackathon-item', {
        y: 34,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 82%',
          once: true,
        },
      });
    }, wrapRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="hackathons" className="section" aria-labelledby="hackathons-heading">
      <div className="container">
        <SectionHeading
          eyebrow="Competitive Building"
          title="Hackathons"
          subtitle="Four national and online hackathons focused on rapid collaboration, prototyping, and real-world problem solving."
          headingId="hackathons-heading"
        />

        <div ref={wrapRef} className="hackathons-grid">
          {hackathons.map((hackathon) => (
            <HackathonCard
              key={hackathon.id}
              hackathon={hackathon}
              onViewCertificate={onViewCertificate}
              onOpenProject={onOpenProject}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
