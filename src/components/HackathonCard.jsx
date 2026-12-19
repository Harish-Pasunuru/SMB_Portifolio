import { Award, Users, FolderGit2, Building2, Calendar } from 'lucide-react';
import { TiltCard } from '../animations/TiltCard';

export function HackathonCard({ hackathon, onViewCertificate, onOpenProject }) {
  return (
    <div className={`hackathon-item ${hackathon.highlightAchievement ? 'is-featured' : ''}`}>
      <div className="hackathon-item__node" aria-hidden="true">
        <span>{hackathon.index}</span>
      </div>

      <TiltCard as="article" className="hackathon-card" maxTilt={4}>
        <div className="hackathon-card__top">
          <div className="hackathon-card__labels">
            <span className="hackathon-card__category">{hackathon.category}</span>
            {hackathon.confirmedDate && (
              <span className="hackathon-card__date">
                <Calendar size={12} aria-hidden="true" />
                {hackathon.confirmedDate}
              </span>
            )}
          </div>
          <span
            className={`hackathon-card__badge ${
              hackathon.highlightAchievement ? 'hackathon-card__badge--highlight' : ''
            }`}
          >
            <Award size={13} aria-hidden="true" />
            {hackathon.achievement}
          </span>
        </div>

        <h3 className="hackathon-card__title">{hackathon.name}</h3>
        <p className="hackathon-card__desc">{hackathon.description}</p>

        <dl className="hackathon-card__meta">
          {hackathon.organizer && (
            <div>
              <dt>
                <Building2 size={13} aria-hidden="true" /> Organizer
              </dt>
              <dd>
                {hackathon.organizer}
                {hackathon.platform ? ` · via ${hackathon.platform}` : ''}
              </dd>
            </div>
          )}
          {hackathon.team && (
            <div>
              <dt>
                <Users size={13} aria-hidden="true" /> Team
              </dt>
              <dd>
                {hackathon.team}
                {hackathon.role ? ` (${hackathon.role})` : ''}
              </dd>
            </div>
          )}
          {hackathon.projectName && (
            <div>
              <dt>
                <FolderGit2 size={13} aria-hidden="true" /> Project
              </dt>
              <dd>{hackathon.projectName}</dd>
            </div>
          )}
        </dl>

        {hackathon.associatedOrgs.length > 0 && (
          <div className="hackathon-card__orgs">
            <span className="hackathon-card__orgs-label">Associated organizations:</span>
            <ul>
              {hackathon.associatedOrgs.map((org) => (
                <li key={org} className="chip">
                  {org}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="hackathon-card__actions">
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => onViewCertificate(hackathon.certificateId)}
          >
            <Award size={14} />
            View Certificate
          </button>
          {hackathon.relatedProjectId && (
            <button
              type="button"
              className="btn btn--glass btn--sm"
              onClick={() => onOpenProject(hackathon.relatedProjectId)}
            >
              <FolderGit2 size={14} />
              Related Project
            </button>
          )}
        </div>
      </TiltCard>
    </div>
  );
}
