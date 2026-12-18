import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Eye, Sparkles } from 'lucide-react';
import { TiltCard } from '../animations/TiltCard';
import { ScrollTrigger } from '../animations/gsapConfig';
import { GitHubIcon } from './BrandIcons';
import { getStatusVariant, isValidHttpUrl } from '../utils/formatters';

export function ProjectCard({ project, onSelect }) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(project.image) && !imgError;
  const hasGitHub = isValidHttpUrl(project.githubUrl);
  const hasLive = isValidHttpUrl(project.liveUrl);
  const statusVariant = getStatusVariant(project.status);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="project-card-slot"
    >
      <div className="project-card-scroll-shell">
        <TiltCard as="article" className="project-card" maxTilt={5}>
          <div className="project-card__media">
            {showImage ? (
              <img
                src={project.image}
                alt={project.imageAlt}
                width={960}
                height={540}
                loading="lazy"
                decoding="async"
                className="project-card__img"
                onLoad={() => ScrollTrigger.refresh()}
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="project-card__placeholder" aria-label={project.imageAlt}>
                <Sparkles size={28} className="project-card__placeholder-icon" />
                <span className="project-card__placeholder-code">{project.index}</span>
                <strong className="project-card__placeholder-label">In Development</strong>
                <span className="project-card__placeholder-sub">Screenshot pending upload</span>
              </div>
            )}
            <div className="project-card__media-overlay" aria-hidden="true" />
            <span className="project-card__watermark" aria-hidden="true">
              {project.index}
            </span>
            <span className={`status-badge status-badge--${statusVariant} project-card__status`}>
              <span className="status-badge__dot" aria-hidden="true" />
              {project.status}
            </span>
          </div>

          <div className="project-card__body">
            <span className="project-card__category">{project.category}</span>
            <h3 className="project-card__title">{project.name}</h3>
            <p className="project-card__desc">{project.shortDescription}</p>

            <ul className="project-card__tags" aria-label={`Technologies used in ${project.name}`}>
              {project.cardTech.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>

            <div className="project-card__actions">
              <button
                type="button"
                className="btn btn--outline btn--sm project-card__details-btn"
                onClick={() => onSelect(project)}
              >
                <Eye size={14} />
                View Details
              </button>

              <div className="project-card__links">
                {hasGitHub && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="icon-action-btn"
                    aria-label={`View ${project.name} source code on GitHub`}
                    title="Source Code"
                  >
                    <GitHubIcon size={16} />
                  </a>
                )}
                {hasLive && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="icon-action-btn icon-action-btn--accent"
                    aria-label={`Open ${project.name} live demo`}
                    title="Live Demo"
                  >
                    <ExternalLink size={16} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </TiltCard>
      </div>
    </motion.div>
  );
}