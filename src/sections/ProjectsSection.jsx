import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FolderSearch } from 'lucide-react';
import { PROJECT_FILTERS, projects } from '../data/projects';
import { SectionHeading } from '../components/SectionHeading';
import { ProjectFilters } from '../components/ProjectFilters';
import { ProjectCard } from '../components/ProjectCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap } from '../animations/gsapConfig';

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

  // 3D perspective depth fly-in entrance inspired by Portfolio_Reference.mp4 (t=15.0s–17.5s)
  useEffect(() => {
    if (reducedMotion || !stageRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.project-card', {
        opacity: 0,
        transformPerspective: 1400,
        z: -200,
        y: 64,
        rotateX: 14,
        rotateY: (i) => (i % 3 === 0 ? 10 : i % 3 === 2 ? -10 : 0),
        scale: 0.88,
        duration: 0.82,
        stagger: { each: 0.08, from: 'center' },
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, stageRef);
    return () => ctx.revert();
  }, [reducedMotion]);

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
              <AnimatePresence mode="popLayout">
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