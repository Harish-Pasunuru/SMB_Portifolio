import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FolderSearch, SkipForward } from 'lucide-react';
import { PROJECT_FILTERS, projects } from '../data/projects';
import { SectionHeading } from '../components/SectionHeading';
import { ProjectFilters } from '../components/ProjectFilters';
import { ProjectCard } from '../components/ProjectCard';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { gsap, ScrollTrigger } from '../animations/gsapConfig';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const CARD_COUNT = projects.length;

function measureSlots(gridEl) {
  if (!gridEl) return null;
  const slots = Array.from(gridEl.querySelectorAll('.project-card-slot'));
  if (!slots.length) return null;

  // Use offsetLeft/offsetTop so measurements stay invariant to inner 3D transforms.
  const measured = slots.map((slot) => ({
    cx: slot.offsetLeft + slot.offsetWidth * 0.5,
    cy: slot.offsetTop + slot.offsetHeight * 0.5,
    w: slot.offsetWidth,
    h: slot.offsetHeight,
  }));

  return {
    gridW: gridEl.clientWidth,
    slotW: measured[0].w,
    slotH: measured[0].h,
    slots: measured,
  };
}

/**
 * Featured Projects section (V2.1) — Automatic, time-based 6-phase 3D orbital
 * showcase (ScrollTrigger acts strictly as an entrance trigger; NO scrub/pin):
 *   Phase A — Smooth PROJECTS. heading typography reveal (0.65s)
 *   Phase B — First project card (01) zooms dramatically from distant 3D space (0.75s)
 *   Phase C — Remaining 7 cards emerge sequentially one by one into orbit (stagger 0.19s)
 *   Phase D — Automatic continuous circular 3D elliptical rotation (2.6s; no scroll needed)
 *   Phase E — Sequential staggered 3D settlement from orbit into measured grid slots (1.5s)
 *   Phase F — Interactive responsive grid (filters, modals, links, hover tilt)
 *
 * Includes Skip to Grid, safe fast-scroll / nav-jump settlement (never traps
 * scrolling), single-run guard (never restarts on slight scroll or filter change),
 * shorter responsive mobile timing, and full prefers-reduced-motion fallback.
 */
export function ProjectsSection({ onSelectProject }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const reducedMotion = useReducedMotion();
  const [isSettled, setIsSettled] = useState(reducedMotion);
  const [phaseLabel, setPhaseLabel] = useState('Entering project showcase');

  const sectionRef = useRef(null);
  const headingWrapRef = useRef(null);
  const gridRef = useRef(null);
  const filtersWrapRef = useRef(null);
  const ringRef = useRef(null);
  const cueRef = useRef(null);

  const timelineRef = useRef(null);
  const failsafeRef = useRef(0);
  const metricsRef = useRef(null);
  const hasTriggeredRef = useRef(reducedMotion);
  const hasCompletedRef = useRef(reducedMotion);

  const counts = useMemo(() => {
    const map = { all: projects.length };
    for (const filter of PROJECT_FILTERS) {
      if (filter.id !== 'all') {
        map[filter.id] = projects.filter((p) => p.tags.includes(filter.id)).length;
      }
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return projects;
    return projects.filter((p) => p.tags.includes(activeFilter));
  }, [activeFilter]);

  const clearOrbitStyles = useCallback(() => {
    if (headingWrapRef.current) {
      headingWrapRef.current.style.opacity = '';
      headingWrapRef.current.style.transform = '';
    }
    const grid = gridRef.current;
    if (grid) {
      const shells = grid.querySelectorAll('.project-card-orbit-shell');
      const slots = grid.querySelectorAll('.project-card-slot');
      shells.forEach((shell) => {
        shell.style.transform = '';
        shell.style.opacity = '';
        shell.style.filter = '';
        shell.style.pointerEvents = '';
        shell.style.removeProperty('--orbit-focus');
        shell.classList.remove('is-orbiting');
      });
      slots.forEach((slot) => {
        slot.style.zIndex = '';
      });
    }
    if (filtersWrapRef.current) {
      filtersWrapRef.current.style.opacity = '';
      filtersWrapRef.current.style.transform = '';
      filtersWrapRef.current.style.pointerEvents = '';
    }
    if (ringRef.current) {
      ringRef.current.style.opacity = '0';
      ringRef.current.style.transform = '';
    }
    if (cueRef.current) {
      cueRef.current.style.opacity = '0';
      cueRef.current.style.pointerEvents = 'none';
    }
  }, []);

  const finishImmediately = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasTriggeredRef.current = true;
    hasCompletedRef.current = true;
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    if (failsafeRef.current) {
      window.clearTimeout(failsafeRef.current);
      failsafeRef.current = 0;
    }
    clearOrbitStyles();
    setIsSettled(true);
  }, [clearOrbitStyles]);

  const renderOrbitState = useCallback(
    (state, enter, settle) => {
      if (hasCompletedRef.current) return;
      const grid = gridRef.current;
      if (!grid) return;

      if (!metricsRef.current) {
        metricsRef.current = measureSlots(grid);
      }
      const m = metricsRef.current;
      if (!m || !m.slots.length) return;

      const slots = grid.querySelectorAll('.project-card-slot');
      const shells = grid.querySelectorAll('.project-card-orbit-shell');
      const count = Math.min(shells.length, m.slots.length);
      if (count === 0) return;

      if (headingWrapRef.current) {
        const h = clamp(state.heading, 0, 1);
        const hy = lerp(26, 0, h);
        const hs = lerp(0.96, 1, h);
        headingWrapRef.current.style.opacity = h.toFixed(3);
        headingWrapRef.current.style.transform = `translate3d(0, ${hy.toFixed(1)}px, 0) scale(${hs.toFixed(4)})`;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMob = vw < 768 || vh < 540;
      const isWide = vw >= 1120;

      // Exact analytic 3D perspective keeps Row 1, Row 2, and Row 3 cards strictly
      // on the same horizontal elliptical ring below PROJECTS. (no heading overlap).
      const orbitCX = m.gridW * 0.5;
      const frontCap = isMob
        ? clamp((vh * 0.44) / Math.max(m.slotH, 340), 0.46, 0.72)
        : clamp((vh * 0.52) / Math.max(m.slotH, 380), 0.50, 0.80);
      const backScale = frontCap * (isMob ? 0.48 : 0.42);
      const tiltY = isMob ? 20 : clamp(vh * 0.056, 30, 50);
      const orbitCY = isMob
        ? clamp(m.slotH * frontCap * 0.46 - 24, 92, 162)
        : clamp(m.slotH * frontCap * 0.54 + 28, 170, 255);

      const maxSafeRX = Math.max(
        98,
        (Math.min(vw, 1380) - m.slotW * frontCap * (isMob ? 0.88 : 0.92)) * 0.47
      );
      const radiusX = isMob
        ? Math.min(126, maxSafeRX)
        : isWide
        ? Math.min(450, maxSafeRX)
        : Math.min(300, maxSafeRX);
      const maxRotY = isMob ? 40 : 58;
      const perspective = isMob ? 1050 : 1400;

      if (ringRef.current) {
        const ra = clamp(state.ringAlpha, 0, 1);
        const rw = radiusX * 2.12 * lerp(0.55, 1.0, ra);
        const rh = Math.max(70, radiusX * 0.34 * lerp(0.55, 1.0, ra));
        ringRef.current.style.opacity = (ra * 0.92).toFixed(3);
        ringRef.current.style.width = `${rw.toFixed(1)}px`;
        ringRef.current.style.height = `${rh.toFixed(1)}px`;
        ringRef.current.style.transform = `translate3d(-50%, ${(orbitCY + tiltY * 0.55 - rh * 0.22).toFixed(1)}px, 0)`;
      }

      for (let i = 0; i < count; i += 1) {
        const shell = shells[i];
        const slot = slots[i];
        const target = m.slots[i];

        const e = clamp(enter[i].v, 0, 1);
        const s = clamp(settle[i].v, 0, 1);

        if (e <= 0.002 && s <= 0.002) {
          const sx = orbitCX - target.cx;
          const sy = orbitCY - 90 - target.cy;
          shell.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) scale(0.08)`;
          shell.style.opacity = '0';
          shell.style.pointerEvents = 'none';
          shell.style.filter = '';
          shell.style.setProperty('--orbit-focus', '0');
          shell.classList.add('is-orbiting');
          slot.style.zIndex = '1';
          continue;
        }

        const baseAngle = (i / count) * Math.PI * 2;
        const angle = baseAngle + state.orbitAngle;
        const sinA = Math.sin(angle);
        const cosA = Math.cos(angle);
        const depthNorm = (cosA + 1) * 0.5; // 0 = far back, 1 = front center

        // Live orbital target pose
        const ox = orbitCX + sinA * radiusX;
        const oy = orbitCY + cosA * tiltY + Math.sin(angle * 2) * 4.5;
        const oScale = lerp(backScale, frontCap, Math.pow(depthNorm, 1.32));
        const oRotY = sinA * maxRotY * (0.45 + 0.55 * depthNorm);
        const oRotX = lerp(isMob ? -3 : -5, isMob ? 1.5 : 3, depthNorm);
        const oRotZ = sinA * (isMob ? -1.2 : -2.2);
        const oOpacity = lerp(0.40, 1.0, Math.pow(depthNorm, 0.78));

        // Phase B (card 0) & Phase C (cards 1..7) zoom-in from distant 3D space
        const isLead = i === 0;
        const startX = isLead ? orbitCX : orbitCX + sinA * radiusX * 0.24;
        const startY = isLead ? orbitCY - 78 : orbitCY - 108;
        const startScale = isLead ? 0.12 : 0.08;
        const startRotY = isLead ? -28 : sinA * 22 - 26;
        const startRotX = isLead ? 12 : -14;
        const startRotZ = isLead ? -3 : sinA * -4;

        const curX = lerp(startX, ox, e);
        const curY = lerp(startY, oy, e);
        const curScale = lerp(startScale, oScale, e);
        const curRotY = lerp(startRotY, oRotY, e);
        const curRotX = lerp(startRotX, oRotX, e);
        const curRotZ = lerp(startRotZ, oRotZ, e);
        const curOpacity = lerp(0, oOpacity, clamp(e * 1.45, 0, 1));

        // Phase E sequential flight from orbit directly into exact grid slot
        const dx = curX - target.cx;
        const dy = curY - target.cy;
        const tx = lerp(dx, 0, s);
        const ty = lerp(dy, 0, s);
        const sc = lerp(curScale, 1, s);
        const ry = lerp(curRotY, 0, s);
        const rx = lerp(curRotX, 0, s);
        const rz = lerp(curRotZ, 0, s);
        const op = lerp(curOpacity, 1, s);
        const focus = Math.pow(depthNorm, 3.0) * e * (1 - s);
        const oZ = Math.round(10 + depthNorm * 80 * e);

        shell.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) perspective(${perspective}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        shell.style.opacity = op.toFixed(3);
        shell.style.pointerEvents = s > 0.92 ? '' : 'none';
        shell.style.setProperty('--orbit-focus', focus.toFixed(3));
        shell.classList.add('is-orbiting');
        slot.style.zIndex = String(s > 0.92 ? 2 : isLead && state.orbitAngle < 0.08 ? 95 : oZ);
      }

      if (filtersWrapRef.current) {
        const fa = clamp(state.filterAlpha, 0, 1);
        filtersWrapRef.current.style.opacity = fa.toFixed(3);
        filtersWrapRef.current.style.transform = `translate3d(0, ${((1 - fa) * 10).toFixed(1)}px, 0)`;
        filtersWrapRef.current.style.pointerEvents = fa > 0.8 ? 'auto' : 'none';
      }

      if (cueRef.current) {
        const ca = clamp(state.cueAlpha, 0, 1);
        cueRef.current.style.opacity = ca.toFixed(3);
        cueRef.current.style.pointerEvents = ca > 0.15 ? 'auto' : 'none';
      }
    },
    []
  );

  // Set up ScrollTrigger strictly as an entrance trigger + separate time-based GSAP timeline
  useEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;

    if (reducedMotion || hasCompletedRef.current || !section || !grid) {
      hasTriggeredRef.current = true;
      hasCompletedRef.current = true;
      clearOrbitStyles();
      setIsSettled(true);
      return undefined;
    }

    // If visitor loaded/jumped already past the section, settle cleanly right away
    if (section.getBoundingClientRect().bottom < window.innerHeight * 0.25) {
      finishImmediately();
      return undefined;
    }

    const state = {
      heading: 0,
      orbitAngle: 0,
      ringAlpha: 0,
      filterAlpha: 0,
      cueAlpha: 0,
    };
    const enter = Array.from({ length: CARD_COUNT }, () => ({ v: 0 }));
    const settle = Array.from({ length: CARD_COUNT }, () => ({ v: 0 }));

    // Pose initial hidden distant state cleanly
    metricsRef.current = measureSlots(grid);
    renderOrbitState(state, enter, settle);

    let rafId = 0;
    const stopRaf = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startSequence = () => {
      if (hasTriggeredRef.current || hasCompletedRef.current) return;
      hasTriggeredRef.current = true;
      metricsRef.current = measureSlots(grid);

      const isMob = window.innerWidth < 768 || window.innerHeight < 540;
      const tHead = isMob ? 0.48 : 0.62;
      const tLeadStart = isMob ? 0.28 : 0.38;
      const tLeadDur = isMob ? 0.52 : 0.72;
      const tSeqStart = isMob ? 0.86 : 1.18;
      const tSeqStagger = isMob ? 0.12 : 0.18;
      const tSeqDur = isMob ? 0.42 : 0.54;
      const tOrbitStart = isMob ? 0.94 : 1.32;
      const tOrbitDur = isMob ? 2.55 : 4.05; // spans late Phase C + full ~2.6s Phase D
      const tSettleStart = isMob ? 3.45 : 5.32;
      const tSettleStagger = isMob ? 0.085 : 0.13;
      const tSettleDur = isMob ? 0.45 : 0.6;

      // Paused timeline stepped by a smooth clamped-dt rAF clock so slow/CPU-rendered
      // devices never get prematurely frozen or truncated by lagSmoothing.
      const tl = gsap.timeline({ paused: true, defaults: { overwrite: false } });

      // Phase A — Projects heading reveal + Skip to Grid cue
      tl.to(state, { heading: 1, duration: tHead, ease: 'power3.out' }, 0);
      tl.to(state, { cueAlpha: 1, duration: 0.32, ease: 'power2.out' }, 0.18);

      // Phase B — First project card zooms forward from distant 3D space
      tl.to(enter[0], { v: 1, duration: tLeadDur, ease: 'power3.out' }, tLeadStart);
      tl.to(state, { ringAlpha: 1, duration: 0.6, ease: 'power2.out' }, tLeadStart + 0.35);

      // Phase C — Remaining 7 project cards emerge one by one sequentially
      for (let i = 1; i < CARD_COUNT; i += 1) {
        tl.to(
          enter[i],
          { v: 1, duration: tSeqDur, ease: 'power3.out' },
          tSeqStart + (i - 1) * tSeqStagger
        );
      }

      // Phase D — Continuous automatic 3D elliptical rotation (finishes with 01/02/03
      // across front-left / front-center / front-right for natural uncrossed landing)
      const targetAngle = Math.PI * 2 - 0.48;
      tl.to(state, { orbitAngle: targetAngle, duration: tOrbitDur, ease: 'power1.inOut' }, tOrbitStart);
      tl.to(
        state,
        { orbitAngle: targetAngle + 0.32, duration: 0.85, ease: 'power1.out' },
        tSettleStart - 0.05
      );

      // Phase E — Sequential orbital-to-grid transition (01 -> 08)
      tl.to(state, { ringAlpha: 0, duration: 0.52, ease: 'power2.inOut' }, tSettleStart);
      for (let i = 0; i < CARD_COUNT; i += 1) {
        tl.to(
          settle[i],
          { v: 1, duration: tSettleDur, ease: 'power3.inOut' },
          tSettleStart + i * tSettleStagger
        );
      }
      tl.to(state, { cueAlpha: 0, duration: 0.28, ease: 'power2.out' }, tSettleStart + 0.5);
      tl.to(state, { filterAlpha: 1, duration: 0.48, ease: 'power2.out' }, tSettleStart + 0.6);

      timelineRef.current = tl;
      const totalDur = tl.duration();
      let elapsed = 0;
      let lastNow = performance.now();
      let lastPhase = '';

      const tick = (now) => {
        if (hasCompletedRef.current || !timelineRef.current) return;
        const rawDt = (now - lastNow) * 0.001;
        lastNow = now;
        if (!document.hidden && rawDt > 0) {
          elapsed = Math.min(totalDur, elapsed + Math.min(rawDt, 0.14));
          tl.time(elapsed, true);
          renderOrbitState(state, enter, settle);

          const nextPhase =
            elapsed >= tSettleStart
              ? 'Settling into project grid'
              : elapsed >= tSeqStart + 0.9
              ? 'Orbiting featured projects'
              : 'Entering project showcase';
          if (nextPhase !== lastPhase) {
            lastPhase = nextPhase;
            setPhaseLabel(nextPhase);
          }

          if (elapsed >= totalDur - 0.001) {
            stopRaf();
            finishImmediately();
            return;
          }
        }
        rafId = requestAnimationFrame(tick);
      };

      tl.time(0.016, true);
      renderOrbitState(state, enter, settle);
      rafId = requestAnimationFrame(tick);

      // Generous failsafe so a card can never stay hidden if a tab is suspended
      failsafeRef.current = window.setTimeout(() => {
        stopRaf();
        finishImmediately();
      }, isMob ? 15000 : 22000);
    };

    const enterTrigger = ScrollTrigger.create({
      trigger: section,
      start: () => (window.innerWidth < 768 ? 'top 74%' : 'top 58%'),
      once: true,
      onEnter: startSequence,
    });

    // If user scrolls quickly past or navigates below #projects, settle immediately
    const passTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'bottom 20%',
      onEnter: finishImmediately,
    });

    const onResize = () => {
      if (!hasCompletedRef.current) {
        metricsRef.current = measureSlots(grid);
        renderOrbitState(state, enter, settle);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Trigger immediately if already positioned inside the threshold on mount
    if (section.getBoundingClientRect().top <= window.innerHeight * (window.innerWidth < 768 ? 0.74 : 0.58)) {
      startSequence();
    }

    return () => {
      stopRaf();
      window.removeEventListener('resize', onResize);
      enterTrigger.kill();
      passTrigger.kill();
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
      if (failsafeRef.current) {
        window.clearTimeout(failsafeRef.current);
        failsafeRef.current = 0;
      }
    };
  }, [reducedMotion, clearOrbitStyles, finishImmediately, renderOrbitState]);

  const handleFilterChange = useCallback(
    (nextFilter) => {
      finishImmediately();
      setActiveFilter(nextFilter);
    },
    [finishImmediately]
  );

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`section projects-section ${isSettled ? 'is-settled' : 'is-orbiting'}`}
      aria-labelledby="projects-heading"
    >
      <div className="projects-stage-wrap">
        <div className="container">
          <div ref={headingWrapRef} className="projects-heading-wrap">
            <SectionHeading
              eyebrow="Featured Works"
              title="Projects"
              subtitle="Eight web, full-stack, and AI-powered applications spanning internship delivery, hackathons, and ongoing builds."
              headingId="projects-heading"
            />
          </div>

          <div className="projects-controls-slot">
            <div ref={filtersWrapRef} className="projects-filters-wrap">
              <ProjectFilters
                filters={PROJECT_FILTERS}
                activeFilter={activeFilter}
                counts={counts}
                onChange={handleFilterChange}
              />
            </div>

            {!isSettled && !reducedMotion && (
              <div ref={cueRef} className="projects-orbit-cue" aria-live="off">
                <span className="projects-orbit-cue__text">{phaseLabel}</span>
                <button
                  type="button"
                  className="projects-orbit-cue__skip"
                  onClick={finishImmediately}
                >
                  <SkipForward size={13} aria-hidden="true" />
                  <span>Skip to Grid</span>
                </button>
              </div>
            )}
          </div>

          <div className="projects-stage">
            {/* Subtle elliptical luminous guide ring visible strictly during orbit */}
            <div ref={ringRef} className="projects-orbit-ring" aria-hidden="true" />

            {filtered.length === 0 ? (
              <div className="empty-state glass-panel">
                <FolderSearch size={32} aria-hidden="true" />
                <p>No projects match this category right now.</p>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => handleFilterChange('all')}
                >
                  Show All Projects
                </button>
              </div>
            ) : (
              <div ref={gridRef} className="projects-grid">
                <AnimatePresence>
                  {filtered.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      isSettled={isSettled}
                      onSelect={onSelectProject}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
