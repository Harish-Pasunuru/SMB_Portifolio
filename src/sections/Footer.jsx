import { Mail, ArrowUp } from 'lucide-react';
import { profile } from '../data/profile';
import { visibleSocials } from '../data/socials';
import { GitHubIcon, LinkedInIcon } from '../components/BrandIcons';

function renderSocialIcon(id) {
  if (id === 'github') return <GitHubIcon size={17} />;
  if (id === 'linkedin') return <LinkedInIcon size={17} />;
  return <Mail size={17} />;
}

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="section-divider footer__divider" aria-hidden="true" />
      <div className="footer__glow" aria-hidden="true" />

      <div className="container footer__inner">
        <div className="footer__brand">
          <a href="#home" className="navbar__logo">
            <span className="navbar__logo-lead">{profile.brand[0]}</span>
            {profile.brand.slice(1)}
            <span className="accent-dot">.</span>
          </a>
          <p className="footer__tagline">{profile.secondaryTagline}</p>
        </div>

        <nav className="footer__nav" aria-label="Footer navigation">
          {profile.navItems.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="footer__link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="footer__actions">
          <div className="footer__socials">
            {visibleSocials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target={social.external ? '_blank' : undefined}
                rel={social.external ? 'noopener noreferrer' : undefined}
                className="social-pill"
                aria-label={social.label}
                title={social.label}
              >
                {renderSocialIcon(social.id)}
              </a>
            ))}
          </div>
          <a href="#home" className="footer__top-btn" aria-label="Back to top">
            <ArrowUp size={16} />
          </a>
        </div>
      </div>

      <div className="container footer__bottom">
        <p>
          &copy; {currentYear} {profile.fullName}. All rights reserved.
        </p>
        <p className="footer__sub">{profile.primaryTagline}</p>
      </div>
    </footer>
  );
}
