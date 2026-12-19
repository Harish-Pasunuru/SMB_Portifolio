import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ExternalLink, CheckCircle2, Info, Users, ImageOff, Lock } from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { getStatusVariant, isValidHttpUrl } from '../utils/formatters';

export function ProjectModal({ project, onClose }) {
  const isOpen = Boolean(project);
  useBodyScrollLock(isOpen);
  const trapRef = useFocusTrap(isOpen, onClose);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [project?.id]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
        >
          <motion.div
            ref={trapRef}
            className="modal-dialog project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97, transition: { duration: 0.18 } }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              aria-label="Close project details"
              onClick={onClose}
            >
              <X size={20} />
            </button>

            <div className="project-modal__hero">
              {project.image && !imgError ? (
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  width={960}
                  height={540}
                  className="project-modal__img"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div
                  className="project-card__placeholder project-modal__placeholder"
                  role="img"
                  aria-label={`${project.name} — preview image pending`}
                >
                  <ImageOff size={32} className="project-card__placeholder-icon" aria-hidden="true" />
                  <span className="project-card__placeholder-code" aria-hidden="true">
                    {project.index}
                  </span>
                  <strong className="project-card__placeholder-label">Preview Pending</strong>
                  <span className="project-card__placeholder-sub">
                    {project.image
                      ? `Upload screenshot to public${project.image} · Status: ${project.status}`
                      : `Screenshot will appear once added to public/projects/${project.id}.webp · Status: ${project.status}`}
                  </span>
                </div>
              )}
            </div>

            <div className="project-modal__content">
              <div className="project-modal__meta-row">
                <span className="project-modal__index">PROJECT {project.index}</span>
                <span className={`status-badge status-badge--${getStatusVariant(project.status)}`}>
                  <span className="status-badge__dot" aria-hidden="true" />
                  {project.status}
                </span>
              </div>

              <h3 id="project-modal-title" className="project-modal__title">
                {project.name}
              </h3>
              <p className="project-modal__category">{project.category}</p>
              <p className="project-modal__desc">{project.detailedDescription}</p>

              {project.contribution && (
                <div className="project-modal__callout">
                  <Users size={18} className="project-modal__callout-icon" />
                  <div>
                    <strong>Role &amp; Contribution</strong>
                    <p>{project.contribution}</p>
                  </div>
                </div>
              )}

              {project.disclaimer && (
                <div className="project-modal__callout project-modal__callout--warn" role="note">
                  <Info size={18} className="project-modal__callout-icon" />
                  <div>
                    <strong>Important Note</strong>
                    <p>{project.disclaimer}</p>
                  </div>
                </div>
              )}

              <div className="project-modal__section">
                <h4>Key Features &amp; Focus Areas</h4>
                <ul className="project-modal__features">
                  {project.features.map((feat) => (
                    <li key={feat}>
                      <CheckCircle2 size={15} className="project-modal__check" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="project-modal__section">
                <h4>Technology Stack</h4>
                <ul className="project-modal__stack">
                  {project.techStack.map((tech) => (
                    <li key={tech} className="chip chip--accent">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>

              {project.urlNote && (
                <p className="project-modal__url-note">
                  <Info size={14} aria-hidden="true" />
                  <span>{project.urlNote}</span>
                </p>
              )}

              <div className="project-modal__footer">
                {project.repositoryVisibility === 'private' && (
                  <span
                    className="project-modal__private-repository"
                    aria-label="GitHub repository is private"
                    title="Private Repository"
                  >
                    <Lock size={14} aria-hidden="true" />
                    <span>Private Repository</span>
                  </span>
                )}
                {isValidHttpUrl(project.liveUrl) && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--primary"
                  >
                    <ExternalLink size={16} />
                    Live Demo
                  </a>
                )}
                {isValidHttpUrl(project.githubUrl) && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--glass"
                  >
                    <GitHubIcon size={16} />
                    Source Code
                  </a>
                )}
                <button type="button" className="btn btn--glass" onClick={onClose}>
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
