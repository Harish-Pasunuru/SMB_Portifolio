import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Download, Mail, Sparkles } from 'lucide-react';
import { profile } from '../data/profile';
import { visibleSocials } from '../data/socials';
import { LightningBackground } from '../animations/LightningBackground';
import { AnimatedText } from '../animations/AnimatedText';
import { Magnetic } from '../animations/Magnetic';
import { GitHubIcon, LinkedInIcon } from '../components/BrandIcons';
import { useFinePointer } from '../hooks/useFinePointer';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap } from '../animations/gsapConfig';

export function Hero({ ready }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const platesRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();

  const github = visibleSocials.find((s) => s.id === 'github');
  const linkedin = visibleSocials.find((s) => s.id === 'linkedin');

  // Desktop fine-pointer subtle multi-layer parallax
  useEffect(() => {
    if (!finePointer || reducedMotion || !stageRef.current) return undefined;
    const stage = stageRef.current;

    const handleMove = (event) => {
      const rect = stage.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;

      if (portraitWrapRef.current) {
        portraitWrapRef.current.style.transform = `translate3d(${(nx * -18).toFixed(1)}px, ${(ny * -12).toFixed(1)}px, 0)`;
      }
      if (platesRef.current) {
        platesRef.current.style.transform = `translate3d(${(nx * 14).toFixed(1)}px, ${(ny * 10).toFixed(1)}px, 0) scale(1.03)`;
      }
    };

    const handleLeave = () => {
      if (portraitWrapRef.current) portraitWrapRef.current.style.transform = 'translate3d(0, 0, 0)';
      if (platesRef.current) platesRef.current.style.transform = 'translate3d(0, 0, 0) scale(1.02)';
    };

    stage.addEventListener('mousemove', handleMove, { passive: true });
    stage.addEventListener('mouseleave', handleLeave, { passive: true });
    return () => {
      stage.removeEventListener('mousemove', handleMove);
      stage.removeEventListener('mouseleave', handleLeave);
    };
  }, [finePointer, reducedMotion]);

  // GSAP scroll-linked diagonal cinematic split & parallax depth on exit
  // (inspired by Portfolio_Reference.mp4 t=7.0s–10.5s)
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.to('.hero__portrait-scroll', {
        yPercent: 10,
        scale: 0.96,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.hero__slash-bar--top', {
        xPercent: -14,
        opacity: 0.92,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: '35% top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.hero__slash-bar--bottom', {
        xPercent: 14,
        opacity: 0.85,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: '35% top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const ease = [0.16, 1, 0.3, 1];
  const revealState = ready || reducedMotion ? 'visible' : 'hidden';

  return (
    <section id="home" ref={sectionRef} className="hero" aria-label="Introduction">
      <div ref={stageRef} className="hero__stage">
        {/* Layered angled geometric metallic-obsidian plates (reference t=2s–6s) */}
        <div ref={platesRef} className="hero__plates" aria-hidden="true">
          <div className="hero__plate hero__plate--left" />
          <div className="hero__plate hero__plate--mid" />
          <div className="hero__plate hero__plate--right" />
          <svg
            className="hero__seams"
            viewBox="0 0 1440 820"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="seamGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff1744" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#e11d48" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#ff1744" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="laserSweep" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e11d48" stopOpacity="0" />
                <stop offset="35%" stopColor="#ff1744" stopOpacity="0.95" />
                <stop offset="70%" stopColor="#ffe4e6" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ff1744" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line x1="330" y1="0" x2="720" y2="820" stroke="url(#seamGlow)" strokeWidth="2.2" />
            <line x1="690" y1="0" x2="1080" y2="820" stroke="url(#seamGlow)" strokeWidth="1.6" strokeOpacity="0.65" />
            <line x1="1040" y1="0" x2="1390" y2="820" stroke="url(#seamGlow)" strokeWidth="1.2" strokeOpacity="0.4" />
            <line x1="520" y1="810" x2="1440" y2="410" stroke="url(#laserSweep)" strokeWidth="2.6" />
          </svg>
        </div>

        {/* Dynamic crackling crimson lightning arcs */}
        <LightningBackground />

        {/* Scroll-linked diagonal slice bars */}
        <div className="hero__slash-bars" aria-hidden="true">
          <span className="hero__slash-bar hero__slash-bar--top" />
          <span className="hero__slash-bar hero__slash-bar--bottom" />
        </div>

        {/* Foreground Grid */}
        <div className="hero__grid container">
          <div className="hero__content">
            <motion.div
              className="hero__eyebrow"
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={revealState === 'visible' ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.55, delay: 0.08, ease }}
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>{profile.eyebrow}</span>
            </motion.div>

            <h1 className="hero__heading">
              <span className="hero__heading-mask">
                <motion.span
                  className="hero__heading-line hero__heading-line--first"
                  initial={reducedMotion ? false : { y: '105%', opacity: 0 }}
                  animate={revealState === 'visible' ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
                  transition={{ duration: 0.72, delay: 0.14, ease }}
                >
                  {profile.firstName}
                </motion.span>
              </span>
              <span className="hero__heading-mask">
                <motion.span
                  className="hero__heading-line hero__heading-line--accent"
                  initial={reducedMotion ? false : { y: '105%', opacity: 0 }}
                  animate={revealState === 'visible' ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
                  transition={{ duration: 0.78, delay: 0.24, ease }}
                >
                  {profile.lastName}
                  <span className="hero__heading-dot">.</span>
                </motion.span>
              </span>
            </h1>

            <motion.div
              className="hero__role-row"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={revealState === 'visible' ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.6, delay: 0.36, ease }}
            >
              <span className="hero__role-slash" aria-hidden="true">//</span>
              <AnimatedText phrases={profile.animatedTitles} />
            </motion.div>

            <motion.p
              className="hero__tagline"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={revealState === 'visible' ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.6, delay: 0.44, ease }}
            >
              {profile.primaryTagline}
            </motion.p>

            <motion.p
              className="hero__intro"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={revealState === 'visible' ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.62, delay: 0.52, ease }}
            >
              {profile.heroIntro}
            </motion.p>

            <motion.div
              className="hero__cta-row"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={revealState === 'visible' ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.64, delay: 0.6, ease }}
            >
              <Magnetic>
                <a href="#projects" className="btn btn--glass hero__btn-primary">
                  <span>Explore My Work</span>
                  <ArrowDownRight size={16} aria-hidden="true" />
                </a>
              </Magnetic>

              {profile.resume.available && (
                <Magnetic>
                  <a
                    href={profile.resume.path}
                    download={profile.resume.downloadFilename}
                    className="btn btn--outline"
                  >
                    <Download size={15} aria-hidden="true" />
                    <span>Download Resume</span>
                  </a>
                </Magnetic>
              )}

              <Magnetic>
                <a href="#contact" className="btn btn--glass">
                  <Mail size={15} aria-hidden="true" />
                  <span>Get In Touch</span>
                </a>
              </Magnetic>
            </motion.div>

            <motion.div
              className="hero__social-row"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={revealState === 'visible' ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.6, delay: 0.7, ease }}
            >
              {github && (
                <Magnetic strength={0.28}>
                  <a
                    href={github.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero__social-btn"
                    aria-label="Visit Pasunuru Harish on GitHub"
                  >
                    <GitHubIcon size={17} />
                    <span>GitHub</span>
                  </a>
                </Magnetic>
              )}
              {linkedin && (
                <Magnetic strength={0.28}>
                  <a
                    href={linkedin.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero__social-btn"
                    aria-label="Visit Pasunuru Harish on LinkedIn"
                  >
                    <LinkedInIcon size={17} />
                    <span>LinkedIn</span>
                  </a>
                </Magnetic>
              )}
            </motion.div>
          </div>

          {/* Right: Cinematic Portrait Stage */}
          <motion.div
            className="hero__visual"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 24 }}
            animate={revealState === 'visible' ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.94, y: 24 }}
            transition={{ duration: 0.88, delay: 0.25, ease }}
          >
            <div className="hero__portrait-scroll">
              <div ref={portraitWrapRef} className="hero__portrait-parallax">
                {/* Billowing crimson aura clouds behind portrait */}
                <div className="hero__aura hero__aura--outer" aria-hidden="true" />
                <div className="hero__aura hero__aura--core" aria-hidden="true" />

                {/* Futuristic geometric frame & angled HUD ring */}
                <div className="hero__geo-frame" aria-hidden="true">
                  <span className="hero__corner hero__corner--tl" />
                  <span className="hero__corner hero__corner--tr" />
                  <span className="hero__corner hero__corner--bl" />
                  <span className="hero__corner hero__corner--br" />
                  <svg className="hero__hud-ring" viewBox="0 0 420 420" fill="none">
                    <circle
                      cx="210"
                      cy="210"
                      r="186"
                      stroke="rgba(255, 23, 68, 0.34)"
                      strokeWidth="1.2"
                      strokeDasharray="10 14"
                    />
                    <circle
                      cx="210"
                      cy="210"
                      r="158"
                      stroke="rgba(244, 244, 245, 0.14)"
                      strokeWidth="1"
                      strokeDasharray="48 18 8 18"
                    />
                  </svg>
                </div>

                {/* Crisp floating portrait — original features & proportions untouched */}
                <div className="hero__portrait-float">
                  <img
                    src={profile.portrait.src}
                    alt={profile.portrait.alt}
                    width={profile.portrait.width}
                    height={profile.portrait.height}
                    fetchpriority="high"
                    decoding="sync"
                    className="hero__portrait-img"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom fade into main canvas */}
        <div className="hero__bottom-fade" aria-hidden="true" />

        {/* Subtle scroll cue */}
        <a href="#stats" className="hero__scroll-cue" aria-label="Scroll to portfolio statistics">
          <span className="hero__scroll-line" aria-hidden="true" />
          <span className="hero__scroll-text">Scroll</span>
        </a>
      </div>
    </section>
  );
}