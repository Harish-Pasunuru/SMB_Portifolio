import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Award,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useFocusTrap } from '../hooks/useFocusTrap';

export function CertificateModal({ certificate, allCertificates, onSelect, onClose }) {
  const isOpen = Boolean(certificate);
  useBodyScrollLock(isOpen);
  const trapRef = useFocusTrap(isOpen, onClose);
  const [fullscreen, setFullscreen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const currentIndex = certificate
    ? allCertificates.findIndex((item) => item.id === certificate.id)
    : -1;

  useEffect(() => {
    setImgError(false);
  }, [certificate?.id]);

  useEffect(() => {
    if (!isOpen) {
      setFullscreen(false);
      return undefined;
    }
    const onKey = (event) => {
      if (event.key === 'ArrowRight' && allCertificates.length > 1) {
        const next = (currentIndex + 1) % allCertificates.length;
        onSelect(allCertificates[next]);
      } else if (event.key === 'ArrowLeft' && allCertificates.length > 1) {
        const prev = (currentIndex - 1 + allCertificates.length) % allCertificates.length;
        onSelect(allCertificates[prev]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, currentIndex, allCertificates, onSelect]);

  const showImage =
    certificate && certificate.previewAvailable && Boolean(certificate.previewImage) && !imgError;

  return (
    <AnimatePresence>
      {certificate && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={trapRef}
            className={`modal-dialog cert-modal ${fullscreen ? 'modal-dialog--fullscreen' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97, transition: { duration: 0.18 } }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="cert-modal__toolbar">
              <span className="cert-modal__counter">
                CREDENTIAL {certificate.index} / {String(allCertificates.length).padStart(2, '0')}
              </span>
              <div className="cert-modal__tool-btns">
                <button
                  type="button"
                  className="icon-action-btn"
                  aria-label="Previous certificate"
                  onClick={() =>
                    onSelect(
                      allCertificates[(currentIndex - 1 + allCertificates.length) % allCertificates.length]
                    )
                  }
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  className="icon-action-btn"
                  aria-label="Next certificate"
                  onClick={() => onSelect(allCertificates[(currentIndex + 1) % allCertificates.length])}
                >
                  <ChevronRight size={17} />
                </button>
                <button
                  type="button"
                  className="icon-action-btn"
                  aria-label={fullscreen ? 'Exit expanded view' : 'Expand certificate view'}
                  onClick={() => setFullscreen((prev) => !prev)}
                >
                  {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
                <button
                  type="button"
                  className="icon-action-btn"
                  aria-label="Close certificate preview"
                  onClick={onClose}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="cert-modal__stage">
              {showImage ? (
                <img
                  src={certificate.previewImage}
                  alt={`Sanitized public preview of ${certificate.title}`}
                  className="cert-modal__img"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="cert-modal__placeholder">
                  <div className="cert-modal__placeholder-inner">
                    <Award size={38} className="cert-card__fallback-icon" aria-hidden="true" />
                    <span className="cert-modal__placeholder-eyebrow">
                      {certificate.categoryLabel} · {certificate.organization}
                    </span>
                    <h4>{certificate.title}</h4>
                    <p className="cert-modal__placeholder-ach">{certificate.achievement}</p>
                    <p className="cert-modal__placeholder-path">
                      Place sanitized public preview at <code>public{certificate.previewImage}</code>{' '}
                      and set <code>previewAvailable: true</code> in <code>src/data/certificates.js</code>.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="cert-modal__details">
              <h3 id="cert-modal-title">{certificate.title}</h3>
              <dl className="cert-modal__grid">
                <div>
                  <dt>Organization</dt>
                  <dd>
                    {certificate.organization}
                    {certificate.platform ? ` (${certificate.platform})` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Achievement</dt>
                  <dd>{certificate.achievement}</dd>
                </div>
                <div>
                  <dt>Date</dt>
                  <dd>{certificate.issuedDate}</dd>
                </div>
                {certificate.duration && (
                  <div>
                    <dt>Duration</dt>
                    <dd>{certificate.duration}</dd>
                  </div>
                )}
                {certificate.team && (
                  <div>
                    <dt>Team</dt>
                    <dd>{certificate.team}</dd>
                  </div>
                )}
                {certificate.role && (
                  <div>
                    <dt>Role</dt>
                    <dd>{certificate.role}</dd>
                  </div>
                )}
                {certificate.project && (
                  <div>
                    <dt>Project</dt>
                    <dd>{certificate.project}</dd>
                  </div>
                )}
              </dl>

              {certificate.topics.length > 0 && (
                <div className="cert-modal__list">
                  <h4>Workshop Topics</h4>
                  <ul>
                    {certificate.topics.map((topic) => (
                      <li key={topic}>
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {certificate.associatedOrgs.length > 0 && (
                <div className="cert-modal__list">
                  <h4>Associated Organizations</h4>
                  <div className="cert-modal__chips">
                    {certificate.associatedOrgs.map((org) => (
                      <span key={org} className="chip">
                        {org}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="project-modal__callout project-modal__callout--warn" role="note">
                <ShieldAlert size={18} className="project-modal__callout-icon" />
                <div>
                  <strong>Privacy &amp; Verification Status</strong>
                  <p>{certificate.verificationNote}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
