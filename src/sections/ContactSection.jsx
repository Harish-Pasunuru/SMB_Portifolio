import { useState } from 'react';
import { Mail, Copy, Check } from 'lucide-react';
import { profile } from '../data/profile';
import { visibleSocials } from '../data/socials';
import { SectionHeading } from '../components/SectionHeading';
import { ContactForm } from '../components/ContactForm';
import { GitHubIcon, LinkedInIcon } from '../components/BrandIcons';
import { Magnetic } from '../animations/Magnetic';

function renderSocialIcon(id) {
  if (id === 'github') return <GitHubIcon size={18} />;
  if (id === 'linkedin') return <LinkedInIcon size={18} />;
  return <Mail size={18} />;
}

/**
 * Glowing centered crimson-glass contact card matching Portfolio_Reference.mp4 (t=34s–38s).
 */
export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    if (!profile.professionalEmail) return;
    try {
      await navigator.clipboard.writeText(profile.professionalEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in insecure context
    }
  };

  return (
    <section id="contact" className="section contact-section" aria-labelledby="contact-heading">
      <div className="container">
        <SectionHeading
          eyebrow="Get In Touch"
          title="Contact"
          subtitle="Interested in internship opportunities, collaborative builds, or connecting around web development and AI? Let's talk."
          headingId="contact-heading"
        />

        <div className="contact-card-wrap">
          <div className="contact-card__glow" aria-hidden="true" />
          <div className="contact-card">
            <div className="contact-card__header">
              <div className="contact-card__direct">
                <span className="contact-card__mail-badge" aria-hidden="true">
                  <Mail size={18} />
                </span>
                <div>
                  <span className="contact-card__label">Direct Inquiries</span>
                  {profile.visibility.showPublicEmail && profile.professionalEmail ? (
                    <div className="contact-card__email-row">
                      <a
                        href={`mailto:${profile.professionalEmail}`}
                        className="contact-card__email"
                      >
                        {profile.professionalEmail}
                      </a>
                      <button
                        type="button"
                        className="contact-card__copy"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        title={copied ? 'Copied!' : 'Copy email'}
                      >
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  ) : (
                    <p className="contact-card__email-hidden">Connect via GitHub or LinkedIn</p>
                  )}
                </div>
              </div>

              <div className="contact-card__right">
                {profile.visibility.showAvailabilityBadge && (
                  <span className="contact-card__status">
                    <span className="contact-card__ping" aria-hidden="true" />
                    Open to Opportunities
                  </span>
                )}
                <div className="contact-card__socials" aria-label="Professional profiles">
                  {visibleSocials.map((social) => (
                    <Magnetic key={social.id} strength={0.28}>
                      <a
                        href={social.url}
                        target={social.external ? '_blank' : undefined}
                        rel={social.external ? 'noopener noreferrer' : undefined}
                        className="social-pill"
                        aria-label={social.label}
                        title={social.label}
                      >
                        {renderSocialIcon(social.id)}
                      </a>
                    </Magnetic>
                  ))}
                </div>
              </div>
            </div>

            <div className="contact-card__divider" aria-hidden="true" />
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
