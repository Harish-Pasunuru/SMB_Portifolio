import { motion } from 'framer-motion';

export function CertificateFilters({ filters, activeFilter, counts, onChange }) {
  return (
    <div className="filter-bar" role="tablist" aria-label="Filter certificates by category">
      {filters.map((filter) => {
        const isActive = activeFilter === filter.id;
        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`filter-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => onChange(filter.id)}
          >
            {isActive && (
              <motion.span
                layoutId="cert-filter-pill"
                className="filter-btn__pill"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span>{filter.label}</span>
            <span className="filter-btn__count">{counts[filter.id] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}
