export function padTwo(num) {
  return String(num).padStart(2, '0');
}

export function getStatusVariant(status) {
  const s = String(status || '').toLowerCase();
  if (s.includes('internship')) return 'internship';
  if (s.includes('completed')) return 'completed';
  if (s.includes('running')) return 'running';
  return 'development';
}

export function isValidHttpUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
