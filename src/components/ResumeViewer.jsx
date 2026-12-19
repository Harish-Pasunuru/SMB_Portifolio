import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Download, ExternalLink, FileText, AlertCircle } from 'lucide-react';
import { profile } from '../data/profile';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useFocusTrap } from '../hooks/useFocusTrap';

/**
 * Responsive resume PDF preview modal with loading indicator, error state,
 * and direct download fallback. Only opened when `profile.resume.available === true`.
 */
export function ResumeViewer({ isOpen, onClose }) {
  useBodyScrollLock(isOpen);
  const trapRef = useFocusTrap(isOpen, onClose);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const { path, downloadFilename } = profile.resume;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={trapRef}
            className="modal-dialog modal-dialog--resume"
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="resume-modal__header">
              <div className="resume-modal__title-group">
                <FileText size={20} className="resume-modal__icon" />
                <div>
                  <h3 id="resume-modal-title">{profile.fullName} — Resume</h3>
                  <p>Public PDF preview</p>
                </div>
              </div>
              <div className="resume-modal__actions">
                <a href={path} download={downloadFilename} className="btn btn--primary btn--sm">
                  <Download size={15} />
                  Download PDF
                </a>
                <a
                  href={path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--glass btn--sm"
                >
                  <ExternalLink size={15} />
                  Open Tab
                </a>
                <button
                  type="button"
                  className="resume-modal__close"
                  aria-label="Close resume viewer"
                  onClick={onClose}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="resume-modal__body">
              {loading && !failed && (
                <div className="resume-modal__state">
                  <span className="spinner" aria-hidden="true" />
                  <p>Loading resume preview…</p>
                </div>
              )}

              {failed ? (
                <div className="resume-modal__state">
                  <AlertCircle size={32} />
                  <p>Inline PDF preview is unavailable in this browser.</p>
                  <a href={path} download={downloadFilename} className="btn btn--outline btn--sm">
                    <Download size={15} />
                    Download Resume PDF
                  </a>
                </div>
              ) : (
                <iframe
                  src={`${path}#view=FitH`}
                  title={`${profile.fullName} resume PDF`}
                  className="resume-modal__frame"
                  onLoad={() => setLoading(false)}
                  onError={() => {
                    setLoading(false);
                    setFailed(true);
                  }}
                />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
