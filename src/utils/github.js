const CACHE_KEY_PREFIX = 'hari_gh_cache_v1_';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function readCache(key) {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      sessionStorage.removeItem(CACHE_KEY_PREFIX + key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  try {
    sessionStorage.setItem(
      CACHE_KEY_PREFIX + key,
      JSON.stringify({ timestamp: Date.now(), data })
    );
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#a855f7',
  Python: '#3572A5',
  SQL: '#e38c00',
  Shell: '#89e051',
  Dockerfile: '#384d54',
};

export async function fetchGitHubProfileData(username, signal) {
  const cached = readCache(username);
  if (cached) return { ...cached, fromCache: true };

  const headers = { Accept: 'application/vnd.github+json' };
  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers, signal }),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&type=owner`,
      { headers, signal }
    ),
  ]);

  if (userRes.status === 403 || reposRes.status === 403) {
    const remaining = userRes.headers.get('x-ratelimit-remaining');
    const error = new Error(
      remaining === '0'
        ? 'GitHub API rate limit reached for this browser session. Visit the profile directly on GitHub.'
        : 'GitHub temporarily declined the request.'
    );
    error.code = 'RATE_LIMIT';
    throw error;
  }

  if (!userRes.ok || !reposRes.ok) {
    const error = new Error('Unable to load live GitHub profile data right now.');
    error.code = 'HTTP_ERROR';
    throw error;
  }

  const user = await userRes.json();
  const rawRepos = await reposRes.json();
  const repos = Array.isArray(rawRepos) ? rawRepos.filter((repo) => !repo.fork) : [];

  // Aggregate primary repository languages honestly (count of repos per primary language)
  const langCounts = {};
  for (const repo of repos) {
    if (repo.language) {
      langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
    }
  }
  const totalWithLang = Object.values(langCounts).reduce((sum, n) => sum + n, 0);
  const languages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({
      name,
      count,
      share: totalWithLang > 0 ? Math.round((count / totalWithLang) * 100) : 0,
      color: LANGUAGE_COLORS[name] || '#e11d48',
    }));

  // Select clean named public repositories (skip profile README repo or dot-only placeholder names)
  const displayRepos = repos
    .filter((repo) => {
      if (!repo.name) return false;
      if (repo.name.toLowerCase() === username.toLowerCase()) return false;
      if (/^[._-]+$/.test(repo.name)) return false;
      return true;
    })
    .slice(0, 6)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      description: repo.description || '',
      language: repo.language || null,
      stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
      forks: typeof repo.forks_count === 'number' ? repo.forks_count : 0,
      updatedAt: repo.updated_at,
      url: repo.html_url,
      homepage: repo.homepage && /^https?:\/\//i.test(repo.homepage) ? repo.homepage : null,
    }));

  const payload = {
    profile: {
      login: user.login,
      name: user.name || username,
      bio: user.bio || '',
      publicRepos: typeof user.public_repos === 'number' ? user.public_repos : repos.length,
      followers: typeof user.followers === 'number' ? user.followers : null,
      following: typeof user.following === 'number' ? user.following : null,
      url: user.html_url || `https://github.com/${username}`,
      avatarUrl: user.avatar_url || null,
    },
    languages,
    repos: displayRepos,
    fetchedAt: new Date().toISOString(),
  };

  writeCache(username, payload);
  return { ...payload, fromCache: false };
}

export function formatRelativeDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
