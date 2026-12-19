import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Eye, ImageOff, Lock } from 'lucide-react';
import { TiltCard } from '../animations/TiltCard';
import { GitHubIcon } from './BrandIcons';
import { getStatusVariant, isValidHttpUrl } from '../utils/formatters';

/**
 * Three strictly separated wrappers guarantee zero transform conflicts:
 *  1. `.project-card-slot` (Framer Motion layout/filter ONLY after settled)
 *  2. `.project-card-orbit-shell` (GSAP ScrollTrigger 3D orbit ONLY while orbiting)
 *  3. `TiltCard` / `.project-card` (pointer hover tilt ONLY after settled)
 *
 * Screenshot availability is intentionally decoupled from completion status:
 * missing screenshots show "Preview Pending" while the actual status stays in
 * the badge (`project.status`).
 */
export function ProjectCard({ project, isSettled = true, onSelect }) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(project.image) && !imgError;
  const hasGitHub = isValidHttpUrl(project.githubUrl);
  const hasLive = isValidHttpUrl(project.liveUrl);
  const statusVariant = getStatusVariant(project.status);

  const placeholderHint = project.image
    ? `Add screenshot at public${project.image}`
    : 'Screenshot will be added once published';

  return (
    <motion.div
      layout={isSettled}
      initial={isSettled ? { opacity: 0, scale: 0.96, y: 12 } : false}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
      className="project-card-slot"
    >
      <div className="project-card-orbit-shell">
        <TiltCard as="article" className="project-card" maxTilt={4.5} disabled={!isSettled}>
          <div className="project-card__media">
            {showImage ? (
              <img
                src={project.image}
                alt={project.imageAlt}
                width={960}
                height={540}
                loading={isSettled ? 'lazy' : 'eager'}
                decoding="async"
                className="project-card__img"
                onError={() => setImgError(true)}
              />
            ) : (
              <div
                className="project-card__placeholder"
                role="img"
                aria-label={`${project.name} — preview image pending`}
              >
                <ImageOff size={24} className="project-card__placeholder-icon" aria-hidden="true" />
                <span className="project-card__placeholder-code" aria-hidden="true">
                  {project.index}
                </span>
                <strong className="project-card__placeholder-label">Preview Pending</strong>
                <span className="project-card__placeholder-sub">{placeholderHint}</span>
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
                tabIndex={isSettled ? 0 : -1}
              >
                <Eye size={14} aria-hidden="true" />
                View Details
              </button>

              <div className="project-card__links">
                {project.repositoryVisibility === 'private' && (
                  <span
                    className="project-card__private-repository"
                    aria-label="GitHub repository is private"
                    title="Private Repository"
                  >
                    <Lock size={13} aria-hidden="true" />
                    <span>Private Repository</span>
                  </span>
                )}
                {hasGitHub && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="icon-action-btn"
                    aria-label={`View ${project.name} source code on GitHub`}
                    title="Source Code"
                    tabIndex={isSettled ? 0 : -1}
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
                    tabIndex={isSettled ? 0 : -1}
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
