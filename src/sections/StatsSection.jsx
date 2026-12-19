import { useEffect, useMemo, useRef } from 'react';
import { FolderGit2, Briefcase, Trophy, Award } from 'lucide-react';
import { projects } from '../data/projects';
import { experiences } from '../data/experience';
import { hackathons } from '../data/hackathons';
import { certificates } from '../data/certificates';
import { AnimatedCounter } from '../animations/AnimatedCounter';
import { TiltCard } from '../animations/TiltCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap } from '../animations/gsapConfig';

/**
 * Animated portfolio statistics band calculated dynamically from centralized data.
 * Layout mirrors the unified glowing dark-glass stats panel in Portfolio_Reference.mp4 (t=11.0s).
 */
export function StatsSection() {
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const stats = useMemo(() => {
    const completedInternships = experiences.filter(
      (item) => item.type === 'internship' && item.completed
    ).length;

    return [
      {
        id: 'projects',
        value: projects.length,
        label: 'Featured Projects',
        icon: FolderGit2,
      },
      {
        id: 'internship',
        value: completedInternships,
        label: 'Completed Internship',
        icon: Briefcase,
      },
      {
        id: 'hackathons',
        value: hackathons.length,
        label: 'Hackathons Participated',
        icon: Trophy,
      },
      {
        id: 'certificates',
        value: certificates.length,
        label: 'Certificates Earned',
        icon: Award,
      },
    ];
  }, []);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.stat-card', {
        y: 36,
        opacity: 0,
        scale: 0.94,
        duration: 0.72,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="stats" ref={sectionRef} className="stats-section" aria-label="Portfolio highlights">
      <div className="container">
        <div className="stats-strip glass-panel">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <TiltCard key={stat.id} className="stat-card" maxTilt={5}>
                <span className="stat-card__icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <div className="stat-card__value-wrap">
                  <AnimatedCounter target={stat.value} />
                </div>
                <span className="stat-card__label">{stat.label}</span>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
