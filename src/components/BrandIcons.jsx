/**
 * Crisp inline SVG platform & technology logos.
 * Self-contained so they load instantaneously with zero external CDN requests.
 */

export function GitHubIcon({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11.03 11.03 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.77.12 3.06.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.26 5.67.42.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function LinkedInIcon({ size = 18, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export function TechLogo({ id, size = 34 }) {
  switch (id) {
    case 'html':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#E34F26" d="M5.9 27.6 3.7 3h24.6l-2.2 24.6L16 30.4 5.9 27.6Z" />
          <path fill="#EF652A" d="M16 28.3l8.1-2.2 1.9-21.1H16v23.3Z" />
          <path fill="#EBEBEB" d="M16 14.1h-4l-.3-3.1H16V8H8.4l.1.8.8 8.3H16v-3Zm0 7.9-.1.1-3.4-.9-.2-2.4h-3l.4 4.8 6.2 1.7.1-.1V22Z" />
          <path fill="#FFFFFF" d="M16 14.1v3h3.7l-.4 3.9-3.3.9v3.1l6.2-1.7.1-.5.7-7.9.1-.8H16Zm0-6.1v3h7.3l.1-.7.1-1.5.1-.8H16Z" />
        </svg>
      );

    case 'css':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#1572B6" d="M5.9 27.6 3.7 3h24.6l-2.2 24.6L16 30.4 5.9 27.6Z" />
          <path fill="#33A9DC" d="M16 28.3l8.1-2.2 1.9-21.1H16v23.3Z" />
          <path fill="#FFFFFF" d="M16 14.1h4.1l.3-3.1H16V8h7.7l-.1.8-.8 8.3H16v-3Z" />
          <path fill="#EBEBEB" d="M16 22l-.1.1-3.4-.9-.2-2.4h-3l.4 4.8 6.2 1.7.1-.1V22Z" />
          <path fill="#FFFFFF" d="M19.8 17l-.4 4.1-3.4.9v3.1l6.2-1.7.1-.5.5-5.9h-3Z" />
          <path fill="#EBEBEB" d="M16 8v3H8.6l-.1-.7-.1-1.5-.1-.8H16Zm0 6.1v3h-3.4l-.1-.7-.1-1.5-.1-.8H16Z" />
        </svg>
      );

    case 'javascript':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <rect width="26" height="26" x="3" y="3" rx="3" fill="#F7DF1E" />
          <path
            fill="#111111"
            d="M19.7 23c.5.9 1.2 1.6 2.5 1.6 1.1 0 1.8-.5 1.8-1.3 0-.9-.7-1.2-1.9-1.7l-.7-.3c-1.9-.8-3.1-1.8-3.1-3.9 0-1.9 1.5-3.4 3.8-3.4 1.6 0 2.8.6 3.7 2.1l-2 1.3c-.4-.8-.9-1.1-1.7-1.1-.8 0-1.2.5-1.2 1.1 0 .8.5 1.1 1.6 1.6l.7.3c2.2.9 3.5 1.9 3.5 4.1 0 2.3-1.8 3.6-4.3 3.6-2.4 0-3.9-1.1-4.7-2.6l2-1.4Zm-8.8.2c.4.7.8 1.3 1.6 1.3.8 0 1.3-.3 1.3-1.6v-8.6h2.5V23c0 2.6-1.5 3.8-3.8 3.8-2 0-3.2-1-3.8-2.3l2.2-1.3Z"
          />
        </svg>
      );

    case 'react':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="2.7" fill="#61DAFB" />
          <ellipse cx="16" cy="16" rx="12" ry="4.7" stroke="#61DAFB" strokeWidth="1.7" />
          <ellipse cx="16" cy="16" rx="12" ry="4.7" stroke="#61DAFB" strokeWidth="1.7" transform="rotate(60 16 16)" />
          <ellipse cx="16" cy="16" rx="12" ry="4.7" stroke="#61DAFB" strokeWidth="1.7" transform="rotate(120 16 16)" />
        </svg>
      );

    case 'python':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <path
            fill="#3776AB"
            d="M15.9 3.5c-6.1 0-5.7 2.6-5.7 2.6v2.7h5.8v.8H7.8S4 9.2 4 15.3c0 6.1 3.4 5.9 3.4 5.9h2v-2.8s-.1-3.4 3.3-3.4h5.7s3.2.1 3.2-3.1V6.7s.5-3.2-5.7-3.2Zm-3.1 1.9a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"
          />
          <path
            fill="#FFD43B"
            d="M16.1 28.5c6.1 0 5.7-2.6 5.7-2.6v-2.7H16v-.8h8.2s3.8.4 3.8-5.7c0-6.1-3.4-5.9-3.4-5.9h-2v2.8s.1 3.4-3.3 3.4h-5.7s-3.2-.1-3.2 3.1v5.2s-.5 3.2 5.7 3.2Zm3.1-1.9a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z"
          />
        </svg>
      );

    case 'sql':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <ellipse cx="16" cy="8" rx="10" ry="4" fill="#F29111" fillOpacity="0.22" stroke="#F29111" strokeWidth="1.9" />
          <path d="M6 8v16c0 2.2 4.5 4 10 4s10-1.8 10-4V8" stroke="#F29111" strokeWidth="1.9" />
          <path d="M6 16c0 2.2 4.5 4 10 4s10-1.8 10-4" stroke="#F29111" strokeWidth="1.7" />
        </svg>
      );

    case 'supabase':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <path
            fill="#3ECF8E"
            d="M17.8 28.1c-.7.9-2.2.4-2.2-.8V18h10.1c1.8 0 2.8 2.1 1.7 3.5l-9.6 6.6Z"
          />
          <path
            fill="#24B47E"
            d="M14.2 3.9c.7-.9 2.2-.4 2.2.8V14H6.3c-1.8 0-2.8-2.1-1.7-3.5l9.6-6.6Z"
          />
          <path fill="#3ECF8E" d="M16.4 14h9.3c1.8 0 2.8 2.1 1.7 3.5L17.8 28.1c-.7.9-2.2.4-2.2-.8V14h.8Z" opacity="0.9" />
        </svg>
      );

    case 'firebase':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#FFA000" d="M6.6 24.4 10 5.3c.2-.9 1.4-1.1 1.8-.3l3.6 6.7-8.8 12.7Z" />
          <path fill="#F57F17" d="M16 14.3 12.3 7.2 6.6 24.4 16 14.3Z" opacity="0.85" />
          <path fill="#FFCA28" d="M25.4 24.4 23 9.7c-.2-.9-1.2-1.2-1.8-.6L6.6 24.4l8.3 4.6c.7.4 1.5.4 2.2 0l8.3-4.6Z" />
        </svg>
      );

    case 'git':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <path
            fill="#F05032"
            d="M28.6 14.7 17.3 3.4a1.9 1.9 0 0 0-2.6 0l-2.4 2.4 3 3a2.2 2.2 0 0 1 2.8 2.8l2.9 2.9a2.2 2.2 0 1 1-1.3 1.2l-2.7-2.7v7.1a2.2 2.2 0 1 1-1.8-.1v-7.2a2.2 2.2 0 0 1-1.2-2.9L11 7 3.4 14.7a1.9 1.9 0 0 0 0 2.6l11.3 11.3a1.9 1.9 0 0 0 2.6 0l11.3-11.3a1.9 1.9 0 0 0 0-2.6Z"
          />
        </svg>
      );

    case 'github':
      return <GitHubIcon size={size} className="tech-logo-light" />;

    case 'vercel':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
          <path fill="#FFFFFF" d="M16 5.5 29 27H3L16 5.5Z" />
        </svg>
      );

    case 'ai-api':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="7" y="7" width="18" height="18" rx="4.5" stroke="#FF1744" strokeWidth="1.9" fill="rgba(255,23,68,0.14)" />
          <path d="M16 11.2 17.3 14.7 20.8 16 17.3 17.3 16 20.8 14.7 17.3 11.2 16 14.7 14.7 16 11.2Z" fill="#FB7185" />
          <path d="M12 3v4M20 3v4M12 25v4M20 25v4M3 12h4M3 20h4M25 12h4M25 20h4" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
}
