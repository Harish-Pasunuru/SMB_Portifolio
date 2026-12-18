import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ShieldCheck, Award } from 'lucide-react';
import { CERTIFICATE_FILTERS, certificates } from '../data/certificates';
import { SectionHeading } from '../components/SectionHeading';
import { CertificateFilters } from '../components/CertificateFilters';
import { CertificateCard } from '../components/CertificateCard';

export function CertificatesSection({ onSelectCertificate }) {
  const [activeFilter, setActiveFilter] = useState('all');

  const counts = useMemo(() => {
    const map = { all: certificates.length };
    for (const filter of CERTIFICATE_FILTERS) {
      if (filter.id !== 'all') {
        map[filter.id] = certificates.filter((c) => c.category === filter.id).length;
      }
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return certificates;
    return certificates.filter((c) => c.category === activeFilter);
  }, [activeFilter]);

  return (
    <section id="certificates" className="section" aria-labelledby="certificates-heading">
      <div className="container">
        <SectionHeading
          eyebrow="Credentials & Achievements"
          title="Certificates"
          subtitle="Six credentials covering internship completion, workshop learning, and hackathon participation."
          headingId="certificates-heading"
        />

        <CertificateFilters
          filters={CERTIFICATE_FILTERS}
          activeFilter={activeFilter}
          counts={counts}
          onChange={setActiveFilter}
        />

        <p className="certs-privacy-note">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>
            To protect privacy, original PDFs, QR codes, and external document links are excluded
            from public display. Sanitized image previews will appear automatically once uploaded to{' '}
            <code>public/certificates/</code>.
          </span>
        </p>

        {filtered.length === 0 ? (
          <div className="empty-state glass-panel">
            <Award size={30} aria-hidden="true" />
            <p>No certificates in this category.</p>
          </div>
        ) : (
          <div className="certs-grid">
            <AnimatePresence mode="popLayout">
              {filtered.map((cert) => (
                <CertificateCard
                  key={cert.id}
                  certificate={cert}
                  onSelect={onSelectCertificate}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}