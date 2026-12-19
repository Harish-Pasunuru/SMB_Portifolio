import { useEffect, useRef } from 'react';
import { Briefcase, GraduationCap, Compass, Award, FolderGit2, CheckCircle2, Info } from 'lucide-react';
import { experiences } from '../data/experience';
import { SectionHeading } from '../components/SectionHeading';
import { TiltCard } from '../animations/TiltCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap } from '../animations/gsapConfig';

function getTypeIcon(type) {
  if (type === 'internship') return Briefcase;
  if (type === 'education') return GraduationCap;
  return Compass;
}

export function ExperienceTimeline({ onViewCertificate, onOpenProject }) {
  const wrapRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !wrapRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.timeline__line-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top 74%',
            end: 'bottom 78%',
            scrub: 0.4,
          },
        }
      );

      gsap.from('.timeline-entry', {
        y: 36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, wrapRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="experience" className="section" aria-labelledby="experience-heading">
      <div className="container container--narrow">
        <SectionHeading
          eyebrow="Experience & Journey"
          title="Experience"
          subtitle="Completed internship work alongside my academic education, project milestones, and continuous learning path."
          headingId="experience-heading"
        />

        <div ref={wrapRef} className="timeline">
          <div className="timeline__line" aria-hidden="true">
            <div className="timeline__line-fill" />
          </div>

          {experiences.map((entry) => {
            const Icon = getTypeIcon(entry.type);
            return (
              <div
                key={entry.id}
                className={`timeline-entry ${entry.featured ? 'timeline-entry--featured' : ''}`}
              >
                <div className="timeline-entry__node" aria-hidden="true">
                  <Icon size={16} />
                </div>

                <TiltCard as="article" className="timeline-card" maxTilt={3}>
                  <div className="timeline-card__head">
                    <div>
                      <span className="timeline-card__org">{entry.organization}</span>
                      <h3 className="timeline-card__role">{entry.role}</h3>
                    </div>
                    <span
                      className={`status-badge ${
                        entry.featured ? 'status-badge--internship' : 'status-badge--running'
                      }`}
                    >
                      <span className="status-badge__dot" aria-hidden="true" />
                      {entry.status}
                    </span>
                  </div>

                  <p className="timeline-card__period">{entry.period}</p>
                  <p className="timeline-card__summary">{entry.summary}</p>

                  <ul className="timeline-card__bullets">
                    {entry.responsibilities.map((item) => (
                      <li key={item}>
                        <CheckCircle2 size={14} className="timeline-card__check" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <ul className="timeline-card__tech" aria-label={`Skills used in ${entry.role}`}>
                    {entry.tech.map((t) => (
                      <li key={t} className="chip">
                        {t}
                      </li>
                    ))}
                  </ul>

                  {entry.dateNote && (
                    <p className="timeline-card__note">
                      <Info size={13} aria-hidden="true" />
                      <span>{entry.dateNote}</span>
                    </p>
                  )}

                  {(entry.certificateId || entry.projectId) && (
                    <div className="timeline-card__actions">
                      {entry.certificateId && (
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() => onViewCertificate(entry.certificateId)}
                        >
                          <Award size={14} />
                          View Internship Certificate
                        </button>
                      )}
                      {entry.projectId && (
                        <button
                          type="button"
                          className="btn btn--glass btn--sm"
                          onClick={() => onOpenProject(entry.projectId)}
                        >
                          <FolderGit2 size={14} />
                          View VELOOP Rewards
                        </button>
                      )}
                    </div>
                  )}
                </TiltCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
