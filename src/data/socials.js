import { profile } from './profile';

/**
 * Centralized social & professional links.
 * Entries with `url: null` or `visible: false` remain hidden automatically.
 */
export const socials = [
  {
    id: 'email',
    label: 'Email',
    handle: profile.professionalEmail,
    url: `mailto:${profile.professionalEmail}`,
    external: false,
    visible: profile.visibility.showPublicEmail && Boolean(profile.professionalEmail),
  },
  {
    id: 'github',
    label: 'GitHub',
    handle: '@Harish-Pasunuru',
    url: 'https://github.com/Harish-Pasunuru',
    external: true,
    visible: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'harish-pasunuru',
    url: 'https://www.linkedin.com/in/harish-pasunuru-309819380',
    external: true,
    visible: true,
  },
  {
    id: 'unstop',
    label: 'Unstop',
    handle: 'Pending',
    url: null,
    external: true,
    visible: false,
  },
];

export const visibleSocials = socials.filter((item) => item.visible && Boolean(item.url));
