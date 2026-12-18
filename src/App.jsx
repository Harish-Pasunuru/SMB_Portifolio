import { useCallback, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { profile } from './data/profile';
import { projects } from './data/projects';
import { certificates } from './data/certificates';
import { useActiveSection } from './hooks/useActiveSection';
import { ParticleBackground } from './animations/ParticleBackground';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { MobileMenu } from './components/MobileMenu';
import { ProjectModal } from './components/ProjectModal';
import { CertificateModal } from './components/CertificateModal';
import { ResumeViewer } from './components/ResumeViewer';
import { BackToTop } from './components/BackToTop';
import { Hero } from './sections/Hero';
import { StatsSection } from './sections/StatsSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { AboutSection } from './sections/AboutSection';
import { CapabilitiesSection } from './sections/CapabilitiesSection';
import { SkillsSection } from './sections/SkillsSection';
import { ExperienceTimeline } from './sections/ExperienceTimeline';
import { HackathonTimeline } from './sections/HackathonTimeline';
import { CertificatesSection } from './sections/CertificatesSection';
import { GitHubActivity } from './sections/GitHubActivity';
import { ContactSection } from './sections/ContactSection';
import { Footer } from './sections/Footer';

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [resumeOpen, setResumeOpen] = useState(false);

  const sectionIds = useMemo(() => profile.navItems.map((item) => item.id), []);
  const activeSection = useActiveSection(sectionIds);

  const handleOpenCertificateById = useCallback((certId) => {
    const found = certificates.find((item) => item.id === certId);
    if (found) setSelectedCertificate(found);
  }, []);

  const handleOpenProjectById = useCallback((projectId) => {
    const found = projects.find((item) => item.id === projectId);
    if (found) setSelectedProject(found);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Fixed cinematic obsidian-and-crimson ambient layer */}
      <div className="ambient-stage" aria-hidden="true">
        <div className="ambient-orb ambient-orb--one" />
        <div className="ambient-orb ambient-orb--two" />
        <div className="ambient-grid" />
      </div>

      {/* Fixed floating crimson bokeh & ember particles */}
      <ParticleBackground />

      {!preloaderDone && <Preloader onComplete={handlePreloaderComplete} />}

      <div className="app-shell">
        <Navbar
          activeSection={activeSection}
          mobileOpen={mobileOpen}
          onToggleMobile={() => setMobileOpen((prev) => !prev)}
        />

        <MobileMenu
          isOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          activeSection={activeSection}
        />

        <main id="main-content">
          <Hero ready={preloaderDone} />
          <StatsSection />
          <div className="section-divider" aria-hidden="true" />

          <ProjectsSection onSelectProject={setSelectedProject} />
          <div className="section-divider" aria-hidden="true" />

          <AboutSection onOpenResume={() => setResumeOpen(true)} />
          <div className="section-divider" aria-hidden="true" />

          <CapabilitiesSection />
          <div className="section-divider" aria-hidden="true" />

          <SkillsSection />
          <div className="section-divider" aria-hidden="true" />

          <ExperienceTimeline
            onViewCertificate={handleOpenCertificateById}
            onOpenProject={handleOpenProjectById}
          />
          <div className="section-divider" aria-hidden="true" />

          <HackathonTimeline
            onViewCertificate={handleOpenCertificateById}
            onOpenProject={handleOpenProjectById}
          />
          <div className="section-divider" aria-hidden="true" />

          <CertificatesSection onSelectCertificate={setSelectedCertificate} />
          <div className="section-divider" aria-hidden="true" />

          <GitHubActivity />
          <div className="section-divider" aria-hidden="true" />

          <ContactSection />
        </main>

        <Footer />
      </div>

      <BackToTop />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <CertificateModal
        certificate={selectedCertificate}
        allCertificates={certificates}
        onSelect={setSelectedCertificate}
        onClose={() => setSelectedCertificate(null)}
      />

      {profile.resume.available && (
        <ResumeViewer isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
      )}
    </MotionConfig>
  );
}