import { useEffect, useRef } from 'react';
import { skillCategories, techStackItems } from '../data/skills';
import { SectionHeading } from '../components/SectionHeading';
import { SkillCard } from '../components/SkillCard';
import { TechLogo } from '../components/BrandIcons';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap } from '../animations/gsapConfig';

/**
 * Two-tier Technical Skills + My Tech Stack showcase mirroring
 * Portfolio_Reference.mp4 (t=31.0s–33.2s), without fabricated proficiency bars.
 */
export function SkillsSection() {
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.skill-card', {
        y: 30,
        opacity: 0,
        duration: 0.68,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.skills-grid',
          start: 'top 82%',
          once: true,
        },
      });
      gsap.from('.stack-tile', {
        y: 26,
        scale: 0.88,
        opacity: 0,
        duration: 0.56,
        stagger: { each: 0.045, from: 'center' },
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.stack-grid',
          start: 'top 85%',
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="skills" ref={sectionRef} className="section" aria-labelledby="skills-heading">
      <div className="container">
        <SectionHeading
          eyebrow="What I Work With"
          title="Technical Skills"
          subtitle="Focused, foundational technologies actively used in my personal projects and internship work."
          headingId="skills-heading"
        />

        <div className="skills-grid">
          {skillCategories.map((category) => (
            <SkillCard key={category.id} category={category} />
          ))}
        </div>

        <div className="stack-band">
          <div className="section-header section-header--center stack-band__header">
            <span className="section-eyebrow">Languages &amp; Tools</span>
            <h3 className="stack-band__title">
              My Tech Stack<span className="accent-dot">.</span>
            </h3>
          </div>

          <ul className="stack-grid" aria-label="Personal technology stack">
            {techStackItems.map((item) => (
              <li
                key={item.id}
                className="stack-tile"
                style={{ '--tile-accent': item.accent }}
              >
                <span className="stack-tile__glow" aria-hidden="true" />
                <span className="stack-tile__icon">
                  <TechLogo id={item.id} size={34} />
                </span>
                <span className="stack-tile__name">{item.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
