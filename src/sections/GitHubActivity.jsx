import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, RefreshCw, BookMarked, Star, GitFork, AlertCircle, Info } from 'lucide-react';
import { profile } from '../data/profile';
import { SectionHeading } from '../components/SectionHeading';
import { GitHubIcon } from '../components/BrandIcons';
import { TiltCard } from '../animations/TiltCard';
import { fetchGitHubProfileData, formatRelativeDate, LANGUAGE_COLORS } from '../utils/github';

export function GitHubActivity() {
  const [state, setState] = useState({ status: 'loading', data: null, error: '' });
  const profileUrl = `https://github.com/${profile.githubUsername}`;

  const load = useCallback((signal) => {
    setState((prev) => ({ ...prev, status: 'loading', error: '' }));
    fetchGitHubProfileData(profile.githubUsername, signal)
      .then((data) => {
        setState({ status: 'success', data, error: '' });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({
          status: 'error',
          data: null,
          error: err.message || 'Unable to reach the public GitHub API right now.',
        });
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const { status, data, error } = state;

  return (
    <section id="github" className="section" aria-labelledby="github-heading">
      <div className="container">
        <SectionHeading
          eyebrow="Open Source"
          title="GitHub Activity"
          subtitle="Live snapshot of public repositories fetched directly from GitHub's public REST API (no tokens exposed, never fabricated)."
          headingId="github-heading"
        />

        {status === 'loading' && (
          <div className="gh-loading" aria-busy="true" aria-label="Loading GitHub repositories">
            <div className="gh-skeleton gh-skeleton--bar" />
            <div className="gh-repos-grid">
              {[1, 2, 3].map((n) => (
                <div key={n} className="gh-skeleton gh-skeleton--card" />
              ))}
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="gh-fallback glass-panel" role="status">
            <AlertCircle size={28} className="gh-fallback__icon" aria-hidden="true" />
            <h3>Live GitHub preview is temporarily unavailable</h3>
            <p>{error}</p>
            <div className="gh-fallback__actions">
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary btn--sm"
              >
                <GitHubIcon size={16} />
                Visit GitHub Profile
                <ExternalLink size={14} />
              </a>
              <button
                type="button"
                className="btn btn--glass btn--sm"
                onClick={() => load()}
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          </div>
        )}

        {status === 'success' && data && (
          <div className="gh-content">
            <div className="gh-summary glass-panel">
              <div className="gh-summary__left">
                <span className="gh-summary__icon" aria-hidden="true">
                  <GitHubIcon size={24} />
                </span>
                <div>
                  <h3 className="gh-summary__handle">@{data.profile.login}</h3>
                  {data.profile.bio && <p className="gh-summary__bio">{data.profile.bio}</p>}
                </div>
              </div>

              <div className="gh-summary__metrics">
                <div className="gh-metric">
                  <strong>{data.profile.publicRepos}</strong>
                  <span>Public Repos</span>
                </div>
                {data.profile.followers !== null && (
                  <div className="gh-metric">
                    <strong>{data.profile.followers}</strong>
                    <span>Followers</span>
                  </div>
                )}
                {data.profile.following !== null && (
                  <div className="gh-metric">
                    <strong>{data.profile.following}</strong>
                    <span>Following</span>
                  </div>
                )}
              </div>

              <a
                href={data.profile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline btn--sm"
              >
                <span>Open Profile</span>
                <ExternalLink size={14} />
              </a>
            </div>

            {data.languages.length > 0 && (
              <div className="gh-langs glass-panel">
                <div className="gh-langs__head">
                  <h4>Primary Repository Languages</h4>
                  <span>Share across owned public repositories</span>
                </div>
                <div className="gh-langs__bar" aria-hidden="true">
                  {data.languages.map((lang) => (
                    <span
                      key={lang.name}
                      style={{
                        width: `${Math.max(lang.share, 4)}%`,
                        backgroundColor: lang.color,
                      }}
                      title={`${lang.name}: ${lang.count} repo${lang.count === 1 ? '' : 's'} (${lang.share}%)`}
                    />
                  ))}
                </div>
                <ul className="gh-langs__legend">
                  {data.languages.map((lang) => (
                    <li key={lang.name}>
                      <span
                        className="gh-langs__dot"
                        style={{ backgroundColor: lang.color }}
                        aria-hidden="true"
                      />
                      <strong>{lang.name}</strong>
                      <span>
                        {lang.count} ({lang.share}%)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {data.repos.length === 0 ? (
              <div className="empty-state glass-panel">
                <BookMarked size={28} aria-hidden="true" />
                <p>No public repositories returned at this moment.</p>
              </div>
            ) : (
              <div className="gh-repos-grid">
                {data.repos.map((repo) => (
                  <TiltCard key={repo.id} as="article" className="gh-repo-card" maxTilt={4}>
                    <div className="gh-repo-card__top">
                      <BookMarked size={16} className="gh-repo-card__icon" aria-hidden="true" />
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gh-repo-card__name"
                      >
                        {repo.name}
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    </div>
                    <p className="gh-repo-card__desc">
                      {repo.description || 'Public repository on GitHub.'}
                    </p>
                    <div className="gh-repo-card__meta">
                      {repo.language && (
                        <span className="gh-repo-card__lang">
                          <span
                            className="gh-langs__dot"
                            style={{ backgroundColor: LANGUAGE_COLORS[repo.language] || '#e11d48' }}
                            aria-hidden="true"
                          />
                          {repo.language}
                        </span>
                      )}
                      {repo.stars > 0 && (
                        <span className="gh-repo-card__stat">
                          <Star size={12} aria-hidden="true" /> {repo.stars}
                        </span>
                      )}
                      {repo.forks > 0 && (
                        <span className="gh-repo-card__stat">
                          <GitFork size={12} aria-hidden="true" /> {repo.forks}
                        </span>
                      )}
                      {repo.updatedAt && (
                        <span className="gh-repo-card__updated">
                          Updated {formatRelativeDate(repo.updatedAt)}
                        </span>
                      )}
                    </div>
                  </TiltCard>
                ))}
              </div>
            )}

            <p className="gh-note">
              <Info size={13} aria-hidden="true" />
              <span>
                Note: GitHub&apos;s full contribution heatmap requires an authenticated GraphQL
                token and is intentionally omitted to avoid exposing credentials or showing
                estimated figures. View the live contribution calendar directly on{' '}
                <a href={profileUrl} target="_blank" rel="noopener noreferrer">
                  github.com/{profile.githubUsername}
                </a>
                .
              </span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
