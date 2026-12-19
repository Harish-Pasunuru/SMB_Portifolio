/**
 * Centralized profile & visibility configuration for Pasunuru Harish.
 * Toggle flags inside `visibility` only after approving each detail for public display.
 * Keep private contact details (such as mobile number) strictly in server-side env vars.
 */
export const profile = {
  fullName: 'Pasunuru Harish',
  firstName: 'Pasunuru',
  lastName: 'Harish',
  preferredName: 'Hari',
  brand: 'HARI',
  title: 'Aspiring Frontend Developer',
  supportingIdentity: 'Artificial Intelligence & Machine Learning Student',
  eyebrow: 'B.Tech AI & ML · Aspiring Developer',
  githubUsername: 'Harish-Pasunuru',
  professionalEmail: 'hastagharish999@gmail.com',

  primaryTagline: 'Turning Ideas Into Digital Experiences.',
  secondaryTagline: 'Learn. Build. Innovate.',

  animatedTitles: [
    'Aspiring Frontend Developer',
    'Web Developer',
    'AI & ML Student',
    'Creative Developer',
  ],

  heroIntro:
    'I am Pasunuru Harish, an Artificial Intelligence and Machine Learning student and aspiring Frontend Developer passionate about building responsive, interactive and AI-powered web applications.',

  biography: [
    'I am Pasunuru Harish, an Artificial Intelligence and Machine Learning student and aspiring Frontend Developer passionate about building responsive, interactive and AI-powered web applications.',
    'Through eight featured projects, a completed frontend development internship and participation in four hackathons, I continue to develop practical skills in frontend development, artificial intelligence, collaboration and software engineering.',
    'My goal is to transform innovative ideas into meaningful digital experiences while continuously learning and improving my technical abilities.',
  ],

  education: {
    degree: 'B.Tech in Artificial Intelligence and Machine Learning',
    expectedGraduation: '2029',
    // Controlled by `visibility.showCollege`, `visibility.showCgpa`, `visibility.showLocation`
    college: "St. Mary's Engineering College",
    cgpa: '8.10',
  },

  location: 'Hyderabad, Telangana, India',

  areasOfFocus: [
    'Responsive Web Interfaces',
    'AI-Powered Web Applications',
    'Interactive Dashboards',
    'Modern Frontend Architecture',
    'Continuous Learning & Collaboration',
  ],

  portrait: {
    src: '/images/harish-profile.webp',
    alt: 'Professional portrait photograph of Pasunuru Harish wearing a dark suit and white shirt',
    width: 900,
    height: 900,
  },

  /**
   * Privacy & approval controls.
   * Keep `showCollege`, `showCgpa`, `showLocation`, and `resume.available` as `false`
   * until you explicitly approve publishing those items or upload the sanitized PDF.
   */
  visibility: {
    showCollege: false,
    showCgpa: false,
    showLocation: false,
    showPublicEmail: true,
    showAvailabilityBadge: true,
  },

  resume: {
    available: false,
    path: '/resume/Harish-Pasunuru-Resume.pdf',
    downloadFilename: 'Harish-Pasunuru-Resume.pdf',
    note: 'Upload an approved public PDF (excluding phone number and private address) to public/resume/Harish-Pasunuru-Resume.pdf and set `available: true`.',
  },

  navItems: [
    { id: 'home', label: 'Home' },
    { id: 'projects', label: 'Projects' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'hackathons', label: 'Hackathons' },
    { id: 'certificates', label: 'Certificates' },
    { id: 'contact', label: 'Contact' },
  ],
};
