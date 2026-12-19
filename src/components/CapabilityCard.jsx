import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus,
  MonitorSmartphone,
  Layers,
  Sparkles,
  LayoutDashboard,
  Database,
  Rocket,
} from 'lucide-react';

const ICON_MAP = {
  MonitorSmartphone,
  Layers,
  Sparkles,
  LayoutDashboard,
  Database,
  Rocket,
};

/**
 * Interactive expandable capability row inspired by the Services & Pricing
 * accordion rows in Portfolio_Reference.mp4 (t=26.5s–29.0s).
 */
export function CapabilityCard({ capability, isOpen, onToggle }) {
  const Icon = ICON_MAP[capability.icon] || Sparkles;
  const panelId = `capability-panel-${capability.id}`;
  const btnId = `capability-btn-${capability.id}`;

  return (
    <article className={`capability-row ${isOpen ? 'is-open' : ''}`}>
      <button
        id={btnId}
        type="button"
        className="capability-row__trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <div className="capability-row__left">
          <span className="capability-row__index">{capability.index}</span>
          <span className="capability-row__icon" aria-hidden="true">
            <Icon size={20} />
          </span>
          <div className="capability-row__heading">
            <h3 className="capability-row__title">{capability.title}</h3>
            <p className="capability-row__summary">{capability.summary}</p>
          </div>
        </div>

        <div className="capability-row__right">
          <span className="capability-row__tag">{capability.shortTag}</span>
          <span className="capability-row__toggle" aria-hidden="true">
            <Plus size={18} />
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={btnId}
            className="capability-row__body-wrap"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="capability-row__body">
              <p>{capability.details}</p>
              <ul className="capability-row__highlights">
                {capability.highlights.map((item) => (
                  <li key={item} className="chip chip--accent">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
