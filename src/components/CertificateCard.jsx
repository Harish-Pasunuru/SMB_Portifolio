import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, ShieldAlert, Eye, Calendar } from 'lucide-react';
import { TiltCard } from '../animations/TiltCard';

export function CertificateCard({ certificate, onSelect }) {
  const [imgError, setImgError] = useState(false);
  const showImage = certificate.previewAvailable && Boolean(certificate.previewImage) && !imgError;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
      className="cert-card-slot"
    >
      <TiltCard as="article" className={`cert-card ${certificate.highlight ? 'is-highlight' : ''}`} maxTilt={5}>
        <button
          type="button"
          className="cert-card__preview-btn"
          aria-label={`Open preview for ${certificate.title}`}
          onClick={() => onSelect(certificate)}
        >
          {showImage ? (
            <img
              src={certificate.previewImage}
              alt={`Sanitized preview of ${certificate.title} certificate from ${certificate.organization}`}
              width={640}
              height={420}
              loading="lazy"
              decoding="async"
              className="cert-card__img"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="cert-card__fallback">
              <div className="cert-card__fallback-frame">
                <span className="cert-card__fallback-num">{certificate.index}</span>
                <Award size={26} className="cert-card__fallback-icon" aria-hidden="true" />
                <span className="cert-card__fallback-org">{certificate.organization}</span>
                <strong className="cert-card__fallback-title">{certificate.title}</strong>
                <span className="cert-card__fallback-pill">
                  <ShieldAlert size={12} aria-hidden="true" />
                  Sanitized preview pending
                </span>
              </div>
            </div>
          )}
          <span className="cert-card__hover-cue" aria-hidden="true">
            <Eye size={15} /> Preview
          </span>
        </button>

        <div className="cert-card__body">
          <div className="cert-card__top">
            <span className="cert-card__cat">{certificate.categoryLabel}</span>
            <span className="cert-card__date">
              <Calendar size={12} aria-hidden="true" />
              {certificate.issuedDate}
            </span>
          </div>
          <h3 className="cert-card__title">{certificate.title}</h3>
          <p className="cert-card__org">
            {certificate.organization}
            {certificate.platform ? ` · ${certificate.platform}` : ''}
          </p>
          <p className="cert-card__achievement">{certificate.achievement}</p>

          <button
            type="button"
            className="btn btn--outline btn--sm cert-card__open-btn"
            onClick={() => onSelect(certificate)}
          >
            <Eye size={14} />
            View Credential
          </button>
        </div>
      </TiltCard>
    </motion.div>
  );
}
