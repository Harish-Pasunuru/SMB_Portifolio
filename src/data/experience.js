/**
 * Centralized professional experience & developer journey timeline.
 * `type: 'internship'` entries with `completed: true` drive the dynamic stats counter.
 * Exact internship start date is intentionally omitted because it is unconfirmed.
 */
export const experiences = [
  {
    id: 'veloop-internship',
    type: 'internship',
    completed: true,
    featured: true,
    role: 'Frontend Development Intern',
    organization: 'VELOOP Rewards',
    period: 'One Month · Certificate Issued: 10 December 2026',
    status: 'Successfully Completed',
    dateNote: 'Exact start date not yet confirmed; duration and completion certificate date verified.',
    summary:
      'Completed a one-month frontend development internship focused on building a responsive, gamified rewards dashboard and interactive user progression features.',
    responsibilities: [
      'Developed a responsive rewards dashboard.',
      'Implemented interactive XP earning experiences.',
      'Developed the XP Catcher mini-game.',
      'Implemented level progression.',
      'Developed reward milestones.',
      'Worked with React, JavaScript and CSS.',
      'Improved responsive layouts.',
      'Developed interactive user experiences.',
    ],
    tech: ['React', 'JavaScript', 'CSS'],
    certificateId: 'veloop-internship',
    projectId: 'veloop-rewards',
  },
  {
    id: 'btech-aiml',
    type: 'education',
    completed: false,
    featured: false,
    role: 'B.Tech — Artificial Intelligence & Machine Learning',
    organization: 'Undergraduate Degree Program',
    period: 'Expected Graduation: 2029',
    status: 'In Progress',
    dateNote: 'Institution name and CGPA are hidden by default until approved in src/data/profile.js.',
    summary:
      'Pursuing an undergraduate engineering degree in Artificial Intelligence and Machine Learning while pairing coursework with hands-on web development and applied AI exploration.',
    responsibilities: [
      'Studying foundational computer science, programming, and AI/ML concepts.',
      'Connecting AI APIs and analytical thinking with practical web interfaces.',
      'Building collaborative problem-solving habits through team projects and hackathons.',
    ],
    tech: ['Python', 'SQL', 'AI & ML Foundations'],
    certificateId: null,
    projectId: null,
  },
  {
    id: 'academic-projects',
    type: 'milestone',
    completed: false,
    featured: false,
    role: 'Academic & Personal Project Development',
    organization: 'Independent & Collaborative Builds',
    period: 'Ongoing',
    status: '8 Featured Projects',
    dateNote: null,
    summary:
      'Designing, coding, and deploying web applications spanning healthcare discovery, urban simulation, digital risk protection, e-commerce, fleet management, and personal AI assistance.',
    responsibilities: [
      'Transitioned from foundational HTML, CSS, and JavaScript apps to component-based React projects.',
      'Explored API integration, serverless endpoints, and database-connected dashboards.',
      'Published live deployments on Vercel and documented repositories on GitHub.',
    ],
    tech: ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'Vercel'],
    certificateId: null,
    projectId: null,
  },
  {
    id: 'hackathon-journey',
    type: 'milestone',
    completed: false,
    featured: false,
    role: 'Hackathon Participation & Continuous Learning',
    organization: 'National & Online Events',
    period: '2026 — Ongoing',
    status: '4 Hackathons Participated',
    dateNote: null,
    summary:
      'Participated across four hackathons—including qualifying for Round 2 at HacXLerate 2026 with Team PIRATES—and completed the AI Tools & Claude Workshop by be10X (29 November 2026).',
    responsibilities: [
      'Collaborated under time constraints on frontend architecture, ideation, and UI delivery.',
      'Explored AI-assisted coding, debugging, presentations, and data analysis workflows.',
      'Continuously refining frontend engineering, accessibility, and deployment practices.',
    ],
    tech: ['Collaboration', 'AI API Integration', 'GitHub'],
    certificateId: null,
    projectId: null,
  },
];
