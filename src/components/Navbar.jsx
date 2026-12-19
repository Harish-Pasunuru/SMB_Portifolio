import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { profile } from '../data/profile';
import { Magnetic } from '../animations/Magnetic';

export function Navbar({ activeSection, mobileOpen, onToggleMobile }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        <a href="#home" className="navbar__logo" aria-label={`${profile.fullName} — back to top`}>
          <span className="navbar__logo-lead">{profile.brand[0]}</span>
          <span>{profile.brand.slice(1)}</span>
          <span className="accent-dot">.</span>
        </a>

        <nav className="navbar__nav" aria-label="Primary navigation">
          {profile.navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`navbar__link ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="navbar__underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="navbar__actions">
          <Magnetic strength={0.2}>
            <a href="#contact" className="btn btn--primary btn--sm navbar__cta">
              Let&apos;s Talk
            </a>
          </Magnetic>

          <button
            type="button"
            className="navbar__burger"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={onToggleMobile}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
