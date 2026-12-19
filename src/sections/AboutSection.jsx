import { useEffect, useRef } from 'react';
import { GraduationCap, MapPin, FileText, Award } from 'lucide-react';
import { profile } from '../data/profile';
import { techStackItems } from '../data/skills';
import { SectionHeading } from '../components/SectionHeading';
import { Magnetic } from '../animations/Magnetic';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap } from '../animations/gsapConfig';

/**
 * About Me section featuring the signature hanging pendulum portrait card
 * from Portfolio_Reference.mp4 (t=21.5s–25.0s).
 */
export function AboutSection({ onOpenResume }) {
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { visibility, education } = profile;

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('.about__card', {
        x: -36,
        opacity: 0,
        duration: 0.78,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
      gsap.from('.about__frame-wrap', {
        x: 36,
        y: -20,
        opacity: 0,
        duration: 0.88,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="about" ref={sectionRef} className="section about-section" aria-labelledby="about-heading">
      <div className="container">
        <div className="about__layout">
          <div className="about__left">
            <SectionHeading
              eyebrow="Student · Developer · Builder"
              title="About Me"
              align="left"
              headingId="about-heading"
            />

            <div className="about__card glass-panel">
              <div className="about__bio">
                {profile.biography.map((paragraph) => (
                  <p key={paragraph.slice(0, 28)}>{paragraph}</p>
                ))}
              </div>

              <div className="about__edu">
                <div className="about__edu-item">
                  <GraduationCap size={18} className="about__edu-icon" aria-hidden="true" />
                  <div>
                    <strong>{education.degree}</strong>
                    <span>
                      Expected Graduation: {education.expectedGraduation}
                      {visibility.showCollege ? ` · ${education.college}` : ''}
                    </span>
                  </div>
                </div>

                {visibility.showCgpa && (
                  <div className="about__edu-item">
                    <Award size={18} className="about__edu-icon" aria-hidden="true" />
                    <div>
                      <strong>Current CGPA</strong>
                      <span>{education.cgpa}</span>
                    </div>
                  </div>
                )}

                {visibility.showLocation && (
                  <div className="about__edu-item">
                    <MapPin size={18} className="about__edu-icon" aria-hidden="true" />
                    <div>
                      <strong>Location</strong>
                      <span>{profile.location}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="about__group">
                <h3 className="about__group-label">Core Technologies</h3>
                <ul className="about__chips">
                  {techStackItems.slice(0, 8).map((tech) => (
                    <li key={tech.id} className="chip">
                      {tech.name}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="about__group">
                <h3 className="about__group-label">Areas of Focus</h3>
                <ul className="about__chips">
                  {profile.areasOfFocus.map((area) => (
                    <li key={area} className="chip chip--accent">
                      {area}
                    </li>
                  ))}
                </ul>
              </div>

              {profile.resume.available && (
                <div className="about__actions">
                  <Magnetic>
                    <button type="button" className="btn btn--primary" onClick={onOpenResume}>
                      <FileText size={16} aria-hidden="true" />
                      View Resume
                    </button>
                  </Magnetic>
                </div>
              )}
            </div>
          </div>

          {/* Signature Hanging Pendulum Portrait Frame */}
          <div className="about__right">
            <div className="about__frame-wrap">
              <div className="hanging-portrait">
                <span className="hanging-portrait__pin" aria-hidden="true" />
                <div className="hanging-portrait__swing">
                  <svg
                    className="hanging-portrait__wires"
                    viewBox="0 0 280 96"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line x1="140" y1="2" x2="26" y2="94" stroke="rgba(244,244,245,0.42)" strokeWidth="1.4" />
                    <line x1="140" y1="2" x2="254" y2="94" stroke="rgba(244,244,245,0.42)" strokeWidth="1.4" />
                    <circle cx="26" cy="94" r="3" fill="#ff1744" />
                    <circle cx="254" cy="94" r="3" fill="#ff1744" />
                  </svg>

                  <figure className="hanging-portrait__card">
                    <div className="hanging-portrait__glow" aria-hidden="true" />
                    <span className="hanging-portrait__ring" aria-hidden="true" />
                    <img
                      src={profile.portrait.src}
                      alt={profile.portrait.alt}
                      width={profile.portrait.width}
                      height={profile.portrait.height}
                      loading="lazy"
                      decoding="async"
                      className="hanging-portrait__img"
                    />
                    <figcaption className="hanging-portrait__caption">
                      <span className="hanging-portrait__brand">
                        {profile.brand}
                        <span className="accent-dot">.</span>
                      </span>
                      <span className="hanging-portrait__name">{profile.fullName}</span>
                    </figcaption>
                  </figure>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
