import { AnimatePresence, motion } from 'framer-motion';
import { Mail, ArrowUpRight } from 'lucide-react';
import { profile } from '../data/profile';
import { visibleSocials } from '../data/socials';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useFocusTrap } from '../hooks/useFocusTrap';

function renderSocialIcon(id) {
  if (id === 'github') return <GitHubIcon size={18} />;
  if (id === 'linkedin') return <LinkedInIcon size={18} />;
  return <Mail size={18} />;
}

export function MobileMenu({ isOpen, onClose, activeSection }) {
  useBodyScrollLock(isOpen);
  const trapRef = useFocusTrap(isOpen, onClose);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="mobile-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
        >
          <motion.aside
            ref={trapRef}
            id="mobile-navigation-drawer"
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mobile-drawer__head">
              <span className="navbar__logo">
                <span className="navbar__logo-lead">{profile.brand[0]}</span>
                {profile.brand.slice(1)}
                <span className="accent-dot">.</span>
              </span>
              <span className="mobile-drawer__tag">{profile.secondaryTagline}</span>
            </div>

            <nav className="mobile-drawer__nav" aria-label="Mobile section links">
              {profile.navItems.map((item, idx) => {
                const isActive = activeSection === item.id;
                return (
                  <motion.a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`mobile-drawer__link ${isActive ? 'is-active' : ''}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * idx, duration: 0.28 }}
                    onClick={onClose}
                  >
                    <span className="mobile-drawer__idx">{String(idx + 1).padStart(2, '0')}</span>
                    <span>{item.label}</span>
                    <ArrowUpRight size={16} className="mobile-drawer__arrow" />
                  </motion.a>
                );
              })}
            </nav>

            <div className="mobile-drawer__footer">
              <a href="#contact" className="btn btn--primary mobile-drawer__cta" onClick={onClose}>
                Let&apos;s Talk
              </a>
              <div className="mobile-drawer__socials">
                {visibleSocials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target={social.external ? '_blank' : undefined}
                    rel={social.external ? 'noopener noreferrer' : undefined}
                    className="social-pill"
                    aria-label={social.label}
                    onClick={onClose}
                  >
                    {renderSocialIcon(social.id)}
                  </a>
                ))}
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
