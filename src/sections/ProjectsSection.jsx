import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FolderSearch } from 'lucide-react';
import { PROJECT_FILTERS, projects } from '../data/projects';
import { SectionHeading } from '../components/SectionHeading';
import { ProjectFilters } from '../components/ProjectFilters';
import { ProjectCard } from '../components/ProjectCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap, ScrollTrigger } from '../animations/gsapConfig';

export function ProjectsSection({ onSelectProject }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const stageRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const counts = useMemo(() => {
    const map = { all: projects.length };
    for (const filter of PROJECT_FILTERS) {
      if (filter.id !== 'all') {
        map[filter.id] = projects.filter((p) => p.tags.includes(filter.id)).length;
      }
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return projects;
    return projects.filter((p) => p.tags.includes(activeFilter));
  }, [activeFilter]);

  // Reversible curved 3D entrance. The outer motion slot owns layout animation,
  // while this shell owns scroll transforms so hover tilt remains independent.
  useEffect(() => {
    if (reducedMotion || !stageRef.current) return undefined;
    const mm = gsap.matchMedia();
    const section = stageRef.current.closest('#projects');
    const heading = section?.querySelector('.section-header');
    const cards = stageRef.current.querySelectorAll('.project-card-scroll-shell');

    mm.add(
      {
        desktop: '(min-width: 681px)',
        mobile: '(max-width: 680px)',
      },
      (context) => {
        const { desktop } = context.conditions;
        const radius = desktop ? 270 : 86;
        const depth = desktop ? -250 : -120;

        if (heading) {
          gsap.from(heading, {
            clipPath: 'inset(0 100% 0 0)',
            y: desktop ? 28 : 16,
            opacity: 0,
            duration: desktop ? 0.85 : 0.55,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: heading,
              start: 'top 88%',
              once: true,
            },
          });
        }

        cards.forEach((card, index) => {
          const position = cards.length === 1 ? 0.5 : index / (cards.length - 1);
          const angle = position * Math.PI;
          const arcX = Math.cos(angle) * radius;
          const arcY = Math.sin(angle) * (desktop ? -190 : -72);
          const arcRotateY = Math.cos(angle) * (desktop ? 24 : 10);
          const arcRotateZ = Math.sin(angle) * (desktop ? 11 : 5);

          gsap.fromTo(
            card,
            {
              opacity: 0,
              x: arcX,
              y: arcY + (desktop ? 92 : 38),
              z: depth,
              rotateX: desktop ? 24 : 13,
              rotateY: arcRotateY,
              rotateZ: arcRotateZ,
              scale: desktop ? 0.78 : 0.88,
              transformPerspective: desktop ? 1250 : 900,
              transformOrigin: '50% 55%',
            },
            {
              opacity: 1,
              x: 0,
              y: 0,
              z: 0,
              rotateX: 0,
              rotateY: 0,
              rotateZ: 0,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: stageRef.current,
                start: desktop ? 'top 86%' : 'top 92%',
                end: desktop ? 'bottom 46%' : 'bottom 72%',
                scrub: desktop ? 1.15 : 0.65,
                invalidateOnRefresh: true,
              },
            }
          );
        });
      }
    );

    const refresh = () => gsap.delayedCall(0.1, () => ScrollTrigger.refresh());
    window.addEventListener('load', refresh);
    refresh();

    return () => {
      window.removeEventListener('load', refresh);
      mm.revert();
    };
  }, [filtered, reducedMotion]);

  return (
    <section id="projects" className="section" aria-labelledby="projects-heading">
      <div className="container">
        <SectionHeading
          eyebrow="Featured Works"
          title="Projects"
          subtitle="Eight web, full-stack, and AI-powered applications spanning internship delivery, hackathons, and ongoing builds."
          headingId="projects-heading"
        />

        <ProjectFilters
          filters={PROJECT_FILTERS}
          activeFilter={activeFilter}
          counts={counts}
          onChange={setActiveFilter}
        />

        <div ref={stageRef} className="projects-stage">
          {filtered.length === 0 ? (
            <div className="empty-state glass-panel">
              <FolderSearch size={32} aria-hidden="true" />
              <p>No projects match this category right now.</p>
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => setActiveFilter('all')}
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="projects-grid">
              <AnimatePresence>
                {filtered.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onSelect={onSelectProject}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}