import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Download, Mail, Sparkles } from 'lucide-react';
import { profile } from '../data/profile';
import { visibleSocials } from '../data/socials';
import { HeroEnergyRenderer } from '../animations/HeroEnergyRenderer';
import { AnimatedText } from '../animations/AnimatedText';
import { Magnetic } from '../animations/Magnetic';
import { GitHubIcon, LinkedInIcon } from '../components/BrandIcons';
import { useFinePointer } from '../hooks/useFinePointer';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap, ScrollTrigger } from '../animations/gsapConfig';

/**
 * Seamless polygon partition of the [0..100%] x [0..100%] hero canvas.
 * Desktop uses 4 irregular diagonal obsidian-glass shards (echoing
 * Portfolio_Reference.mp4 t=00:02–00:11):
 *   0 — Left typography pane (restored V1 content, cleared safely from seam)
 *   1 — Upper-center pane (hair, face, crown & upper portrait-masked splash)
 *   2 — Lower-center pane (collar, white shirt, suit chest & lower splash)
 *   3 — Far-right wedge (right shoulder & trailing subtle crimson smoke)
 *
 * Cuts cross the lower white shirt collar (~y=70% at face center) and past the
 * right ear (~x=86%), keeping the face intact at rest and splitting cleanly on scroll.
 */
const DESKTOP_SHARDS = [
  {
    id: 'left',
    clip: 'polygon(0% 0%, 49% 0%, 57% 82%, 47% 100%, 0% 100%)',
    seams: ['M 49 0 L 57 82 L 47 100'],
    split: { x: -24, y: -14, z: 75, rx: 4, ry: 15, rz: -5.5 }, // vw, vh, px, deg
    hover: { x: 0, y: 0 }, // Keep interactive buttons rock-solid under cursor
    hasContent: true,
    primaryPortrait: false,
  },
  {
    id: 'upper',
    clip: 'polygon(49% 0%, 90% 0%, 84% 76%, 57% 82%)',
    seams: ['M 49 0 L 57 82', 'M 57 82 L 84 76', 'M 90 0 L 84 76'],
    split: { x: 5, y: -32, z: -120, rx: 16, ry: 4, rz: 4.5 },
    hover: { x: 0, y: 0 },
    hasContent: false,
    primaryPortrait: true,
  },
  {
    id: 'lower',
    clip: 'polygon(57% 82%, 84% 76%, 91% 100%, 47% 100%)',
    seams: ['M 47 100 L 57 82 L 84 76 L 91 100'],
    split: { x: -6, y: 28, z: 110, rx: -13, ry: -3, rz: -3.5 },
    hover: { x: 0, y: 0 },
    hasContent: false,
    primaryPortrait: false,
  },
  {
    id: 'right',
    clip: 'polygon(90% 0%, 100% 0%, 100% 100%, 91% 100%, 84% 76%)',
    seams: ['M 90 0 L 84 76 L 91 100'],
    split: { x: 26, y: 9, z: 65, rx: -3, ry: -19, rz: 6.5 },
    hover: { x: 0, y: 0 },
    hasContent: false,
    primaryPortrait: false,
  },
];

/**
 * Lighter 3-pane diagonal partition for portrait phones & tablets.
 * Top seam sits around 57–62% so the restored V1 eyebrow, heading, animated
 * role row, tagline, intro, and CTA buttons breathe comfortably above the portrait.
 */
const MOBILE_SHARDS = [
  {
    id: 'm-top',
    clip: 'polygon(0% 0%, 100% 0%, 100% 57%, 0% 62%)',
    seams: ['M 0 62 L 100 57'],
    split: { x: -10, y: -15, z: 0, rx: 0, ry: 0, rz: -2.2 },
    hover: { x: 0, y: 0 },
    hasContent: true,
    primaryPortrait: false,
  },
  {
    id: 'm-mid',
    clip: 'polygon(0% 62%, 100% 57%, 100% 82%, 0% 86%)',
    seams: ['M 0 62 L 100 57', 'M 0 86 L 100 82'],
    split: { x: 14, y: -2, z: -30, rx: 0, ry: 0, rz: 1.8 },
    hover: { x: 0, y: 0 },
    hasContent: false,
    primaryPortrait: true,
  },
  {
    id: 'm-bot',
    clip: 'polygon(0% 86%, 100% 82%, 100% 100%, 0% 100%)',
    seams: ['M 0 86 L 100 82'],
    split: { x: -12, y: 15, z: 20, rx: 0, ry: 0, rz: -1.8 },
    hover: { x: 0, y: 0 },
    hasContent: false,
    primaryPortrait: false,
  },
];

function useIsCompactHero() {
  const query = '(max-width: 820px) and (min-height: 520px)';
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setCompact(e.matches);
    setCompact(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return compact;
}

/**
 * Computes the exact transform-invariant normalized portrait bitmap rectangle
 * inside `.hero-stage`, accounting for `object-fit: contain; object-position: bottom center`.
 */
function measurePortraitBox(stageEl, wrapEl, imgEl, isCompact) {
  if (!stageEl || !wrapEl) return null;
  const sw = stageEl.clientWidth;
  const sh = stageEl.clientHeight;
  if (sw <= 0 || sh <= 0) return null;

  const ww = wrapEl.offsetWidth;
  const wh = wrapEl.offsetHeight;
  const wx = isCompact ? (sw - ww) * 0.5 : wrapEl.offsetLeft;
  const wy = wrapEl.offsetTop;

  const natW = imgEl?.naturalWidth || profile.portrait.width || 1;
  const natH = imgEl?.naturalHeight || profile.portrait.height || 1;
  const natAspect = natW / natH;
  const wrapAspect = ww / Math.max(wh, 1);

  let drawW = ww;
  let drawH = wh;
  if (natAspect > wrapAspect) {
    drawH = ww / natAspect;
  } else {
    drawW = wh * natAspect;
  }

  const drawX = wx + (ww - drawW) * 0.5;
  const drawY = wy + (wh - drawH);

  return {
    x: drawX / sw,
    y: drawY / sh,
    w: drawW / sw,
    h: drawH / sh,
  };
}

export function Hero({ ready }) {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const primaryWrapRef = useRef(null);
  const primaryImgRef = useRef(null);
  const motionRefs = useRef([]);
  const canvasRefs = useRef([]);
  const scrollCueRef = useRef(null);
  const frameRef = useRef(null);
  const rendererRef = useRef(null);
  const splitProgressRef = useRef(0);

  const [hoveredId, setHoveredId] = useState(null);
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const isCompact = useIsCompactHero();

  const shards = useMemo(() => (isCompact ? MOBILE_SHARDS : DESKTOP_SHARDS), [isCompact]);
  const github = visibleSocials.find((s) => s.id === 'github');
  const linkedin = visibleSocials.find((s) => s.id === 'linkedin');

  const syncPortraitMask = useCallback(() => {
    const renderer = rendererRef.current;
    const stage = stageRef.current;
    const wrap = primaryWrapRef.current;
    const img = primaryImgRef.current;
    if (!renderer || !stage || !wrap) return;
    const box = measurePortraitBox(stage, wrap, img, isCompact);
    renderer.setPortrait(img, box);
  }, [isCompact]);

  // Shared single-context WebGL/2D silhouette-masked energy & atmosphere renderer
  useEffect(() => {
    const renderer = new HeroEnergyRenderer();
    rendererRef.current = renderer;
    renderer.setReducedMotion(reducedMotion);

    const track = trackRef.current;
    let observer = null;
    if (track && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          renderer.setVisible(Boolean(entries[0]?.isIntersecting));
        },
        { rootMargin: '0px 0px' }
      );
      observer.observe(track);
    }

    return () => {
      if (observer) observer.disconnect();
      renderer.dispose();
      rendererRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    rendererRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  // Attach shard target canvases, keep resolution matched, & align portrait mask
  useEffect(() => {
    const renderer = rendererRef.current;
    const stage = stageRef.current;
    if (!renderer || !stage) return undefined;

    const syncAll = () => {
      const activeCanvases = shards
        .map((_, idx) => canvasRefs.current[idx])
        .filter(Boolean);
      renderer.setTargets(activeCanvases);
      const rect = stage.getBoundingClientRect();
      renderer.resize(rect.width, rect.height, isCompact);
      syncPortraitMask();
    };

    syncAll();

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        const rect = stage.getBoundingClientRect();
        renderer.resize(rect.width, rect.height, isCompact);
        syncPortraitMask();
      });
      ro.observe(stage);
    } else {
      window.addEventListener('resize', syncAll, { passive: true });
    }

    return () => {
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', syncAll);
    };
  }, [shards, isCompact, syncPortraitMask]);

  // Subtle pointer parallax for the atmosphere & smoke (desktop only)
  useEffect(() => {
    if (!finePointer || reducedMotion || isCompact || !stageRef.current) return undefined;
    const stage = stageRef.current;

    const onMove = (event) => {
      const rect = stage.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      rendererRef.current?.setPointer(nx, ny);
      // Decorative frame parallax (frame shell itself stays static for the
      // locked content; only depth/slash layers consume these vars)
      if (frameRef.current) {
        frameRef.current.style.setProperty('--fx', `${(nx * 6).toFixed(2)}px`);
        frameRef.current.style.setProperty('--fy', `${(ny * 5).toFixed(2)}px`);
      }
    };

    const onLeave = () => {
      rendererRef.current?.setPointer(0, 0);
      if (frameRef.current) {
        frameRef.current.style.setProperty('--fx', '0px');
        frameRef.current.style.setProperty('--fy', '0px');
      }
      setHoveredId(null);
    };

    stage.addEventListener('mousemove', onMove, { passive: true });
    stage.addEventListener('mouseleave', onLeave, { passive: true });
    return () => {
      stage.removeEventListener('mousemove', onMove);
      stage.removeEventListener('mouseleave', onLeave);
    };
  }, [finePointer, reducedMotion, isCompact]);

  // GSAP ScrollTrigger diagonal polygon separation (smoothly reversible)
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return undefined;

    const clearTransforms = () => {
      shards.forEach((_, idx) => {
        const el = motionRefs.current[idx];
        if (el) {
          el.style.transform = '';
          el.style.opacity = '';
        }
      });
      stage.style.setProperty('--split', '0');
      track.style.pointerEvents = '';
      if (scrollCueRef.current) scrollCueRef.current.style.opacity = '';
      if (frameRef.current) frameRef.current.style.opacity = '';
    };

    if (reducedMotion) {
      clearTransforms();
      rendererRef.current?.setSplit(0);
      return undefined;
    }

    const applySplit = (rawProgress) => {
      const p = Math.max(0, Math.min(1, rawProgress));
      splitProgressRef.current = p;

      const sep = p * p * (2.2 - 1.2 * p);
      const fade = p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.28);

      const vw = window.innerWidth / 100;
      const vh = window.innerHeight / 100;

      for (let i = 0; i < shards.length; i += 1) {
        const el = motionRefs.current[i];
        if (!el) continue;
        const s = shards[i].split;
        if (p <= 0.001) {
          el.style.transform = 'translate3d(0, 0, 0)';
          el.style.opacity = '1';
        } else {
          const tx = (s.x * vw * sep).toFixed(2);
          const ty = (s.y * vh * sep).toFixed(2);
          const tz = (s.z * sep).toFixed(1);
          const rx = (s.rx * sep).toFixed(2);
          const ry = (s.ry * sep).toFixed(2);
          const rz = (s.rz * sep).toFixed(2);
          el.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
          el.style.opacity = fade.toFixed(3);
        }
      }

      stage.style.setProperty('--split', Math.min(1, p * 2.4).toFixed(3));
      track.style.pointerEvents = p > 0.5 ? 'none' : '';
      rendererRef.current?.setSplit(p);

      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = String(Math.max(0, 1 - p * 7));
      }
      if (frameRef.current) {
        // Frame shell dissolves with the split so flying shards never pass
        // behind a static ring; restores fully on scroll-back
        frameRef.current.style.opacity = String(Math.max(0, 1 - p * 1.7));
      }
      if (p > 0.06) {
        setHoveredId((prev) => (prev !== null ? null : prev));
      }
    };

    applySplit(0);

    const st = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: isCompact ? 0.3 : 0.45,
      invalidateOnRefresh: true,
      onUpdate: (self) => applySplit(self.progress),
      onRefresh: (self) => applySplit(self.progress),
    });

    return () => {
      st.kill();
      clearTransforms();
    };
  }, [shards, isCompact, reducedMotion]);

  const handleShardEnter = useCallback(
    (id) => {
      if (!finePointer || reducedMotion || isCompact) return;
      if (splitProgressRef.current < 0.06) {
        setHoveredId(id);
      }
    },
    [finePointer, reducedMotion, isCompact]
  );

  const ease = [0.16, 1, 0.3, 1];
  const isRevealed = ready || reducedMotion;

  return (
    <section
      id="home"
      ref={trackRef}
      className={`hero-track ${isCompact ? 'hero-track--compact' : ''} ${
        reducedMotion ? 'hero-track--static' : ''
      }`}
      aria-label="Introduction"
    >
      <div className="hero-sticky">
        <div
          ref={stageRef}
          className="hero-stage"
          data-split-active={reducedMotion ? 'false' : 'true'}
        >
          {shards.map((shard, index) => {
            const isHovered =
              hoveredId === shard.id && (shard.hover.x !== 0 || shard.hover.y !== 0);
            return (
              <div
                key={shard.id}
                ref={(el) => {
                  motionRefs.current[index] = el;
                }}
                className="hero-shard-motion"
              >
                <div
                  className={`hero-shard-hover ${isHovered ? 'is-hovered' : ''}`}
                  style={{
                    '--hx': `${shard.hover.x}px`,
                    '--hy': `${shard.hover.y}px`,
                  }}
                >
                  <div
                    className={`hero-shard hero-shard--${shard.id} ${
                      shard.hasContent ? 'hero-shard--interactive' : ''
                    }`}
                    style={{ clipPath: shard.clip, WebkitClipPath: shard.clip }}
                    onMouseEnter={() => handleShardEnter(shard.id)}
                  >
                    <div className="hero-shard__scene">
                      {/* Pixel-locked obsidian backdrop + silhouette-masked crimson splash + V1 diagonal lines & sparkles */}
                      <canvas
                        ref={(el) => {
                          canvasRefs.current[index] = el;
                        }}
                        className="hero-shard__energy"
                        aria-hidden="true"
                      />

                      {/* Subtle architectural surface sheen differentiating neighboring panes */}
                      <div
                        className={`hero-shard__tint hero-shard__tint--${shard.id}`}
                        aria-hidden="true"
                      />

                      {/* Synchronized transparent portrait slice — shared cached WebP cutout */}
                      <div
                        ref={shard.primaryPortrait ? primaryWrapRef : undefined}
                        className="hero-shard__portrait-wrap"
                        aria-hidden={!shard.primaryPortrait}
                      >
                        <img
                          ref={shard.primaryPortrait ? primaryImgRef : undefined}
                          src={profile.portrait.src}
                          alt={shard.primaryPortrait ? profile.portrait.alt : ''}
                          width={profile.portrait.width}
                          height={profile.portrait.height}
                          decoding="sync"
                          draggable={false}
                          onLoad={shard.primaryPortrait ? syncPortraitMask : undefined}
                          className="hero-shard__portrait-img"
                        />
                      </div>

                      {/* Natural bottom stage floor blend */}
                      <div className="hero-shard__floor-fade" aria-hidden="true" />

                      {/* Single live, accessible, restored V1 left-side typography & CTA block */}
                      {shard.hasContent && (
                        <div className="hero__content">
                          <motion.div
                            className="hero__eyebrow"
                            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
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
                                animate={
                                  isRevealed ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }
                                }
                                transition={{ duration: 0.72, delay: 0.14, ease }}
                              >
                                {profile.firstName}
                              </motion.span>
                            </span>
                            <span className="hero__heading-mask">
                              <motion.span
                                className="hero__heading-line hero__heading-line--accent"
                                initial={reducedMotion ? false : { y: '105%', opacity: 0 }}
                                animate={
                                  isRevealed ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }
                                }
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
                            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                            transition={{ duration: 0.6, delay: 0.36, ease }}
                          >
                            <span className="hero__role-slash" aria-hidden="true">
                              //
                            </span>
                            <AnimatedText phrases={profile.animatedTitles} />
                          </motion.div>

                          <motion.p
                            className="hero__tagline"
                            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                            transition={{ duration: 0.6, delay: 0.44, ease }}
                          >
                            {profile.primaryTagline}
                          </motion.p>

                          <motion.p
                            className="hero__intro"
                            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                            transition={{ duration: 0.62, delay: 0.52, ease }}
                          >
                            {profile.heroIntro}
                          </motion.p>

                          <motion.div
                            className="hero__cta-row"
                            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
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
                            animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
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
                      )}

                      {/* Crisp illuminated internal seam carried by each flying polygon */}
                      <svg
                        className="hero-shard__seam"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        {shard.seams.map((d, si) => (
                          <g key={si}>
                            <path
                              d={d}
                              fill="none"
                              className="hero-shard__seam-glow"
                              vectorEffect="non-scaling-stroke"
                            />
                            <path
                              d={d}
                              fill="none"
                              className="hero-shard__seam-core"
                              vectorEffect="non-scaling-stroke"
                            />
                          </g>
                        ))}
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Decorative 3D dashboard frame — beveled ring, corner cuts, inner
              depth, travelling edge light & crimson slashes. Overlay only:
              pointer-events none, never touches the locked content block. */}
          <div
            ref={frameRef}
            className={`hero-frame ${isRevealed ? 'is-revealed' : ''}`}
            aria-hidden="true"
          >
            <div className="hero-frame__depth" />
            <div className="hero-frame__side" />
            <div className="hero-frame__bevel">
              <span className="hero-frame__travel hero-frame__travel--h" />
              <span className="hero-frame__travel hero-frame__travel--v" />
              <span className="hero-frame__travel hero-frame__travel--bottom" />
              <span className="hero-frame__travel hero-frame__travel--left" />
            </div>
            <div className="hero-frame__bevel2" />
            <span className="hero-frame__corner hero-frame__corner--tl" />
            <span className="hero-frame__corner hero-frame__corner--tr" />
            <span className="hero-frame__corner hero-frame__corner--br" />
            <span className="hero-frame__corner hero-frame__corner--bl" />
            <span className="hero-slash hero-slash--1" />
            <span className="hero-slash hero-slash--2" />
            <span className="hero-slash hero-slash--3" />
            <span className="hero-slash hero-slash--4" />
          </div>

          {!reducedMotion && (
            <a
              ref={scrollCueRef}
              href="#stats"
              className="hero__scroll-cue"
              aria-label="Scroll to separate hero panels and view portfolio highlights"
            >
              <span className="hero__scroll-line" aria-hidden="true" />
              <span className="hero__scroll-text">Scroll</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
