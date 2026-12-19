/**
 * Development capabilities (replaces the services & pricing section in the reference video).
 * No pricing, client counts, or paid service claims are included.
 */
export const capabilities = [
  {
    id: 'responsive-web',
    index: '01',
    title: 'Responsive Web Development',
    shortTag: 'Multi-Device',
    icon: 'MonitorSmartphone',
    summary: 'Building responsive websites that adapt to desktop, tablet and mobile devices.',
    details:
      'Crafting fluid CSS Grid and Flexbox layouts with accessible typography, touch-friendly controls, and consistent visual hierarchy from compact 320px phones through widescreen 1920px displays.',
    highlights: ['Mobile-First Layouts', 'Fluid Typography', 'Cross-Browser Consistency', 'Semantic HTML'],
  },
  {
    id: 'frontend-ui',
    index: '02',
    title: 'Frontend UI Development',
    shortTag: 'Interface Craft',
    icon: 'Layers',
    summary: 'Creating interactive, modern and user-friendly interfaces.',
    details:
      'Structuring reusable React components with smooth, intentional animations, clear visual feedback, keyboard navigation, and reduced-motion support so interfaces feel responsive without sacrificing readability.',
    highlights: ['React Components', 'Modern CSS Architecture', 'Accessible Controls', 'Micro-Interactions'],
  },
  {
    id: 'ai-api',
    index: '03',
    title: 'AI API Integration',
    shortTag: 'Applied AI',
    icon: 'Sparkles',
    summary: 'Integrating AI models and APIs into practical web applications.',
    details:
      'Connecting frontend chat, analysis, and recommendation flows to AI APIs via clean, environment-protected endpoints—handling streaming/loading states, error boundaries, and honest fallback notices.',
    highlights: ['Conversational Interfaces', 'Prompt & Error Handling', 'Server-Side Key Safety', 'Fallback States'],
  },
  {
    id: 'interactive-apps',
    index: '04',
    title: 'Interactive Web Applications',
    shortTag: 'Dynamic UX',
    icon: 'LayoutDashboard',
    summary: 'Developing dynamic dashboards and engaging user experiences.',
    details:
      'Building stateful client-side experiences including filterable catalogs, progression trackers, modals, mini-games, and multi-view dashboards—demonstrated in projects like VELOOP Rewards and Siera AI.',
    highlights: ['State Management', 'Interactive Filtering', 'Client-Side Persistence', 'Engaging Workflows'],
  },
  {
    id: 'database-connected',
    index: '05',
    title: 'Database-Connected Applications',
    shortTag: 'Data Layer',
    icon: 'Database',
    summary: 'Building applications connected to supported database services.',
    details:
      'Integrating frontend applications with structured relational queries and hosted backend platforms such as SQL, Supabase, and Firebase for clean data storage, retrieval, and user workflows.',
    highlights: ['SQL Queries', 'Supabase', 'Firebase', 'Structured Data Modeling'],
  },
  {
    id: 'website-deployment',
    index: '06',
    title: 'Website Deployment',
    shortTag: 'Shipping',
    icon: 'Rocket',
    summary: 'Deploying and maintaining web applications using modern hosting platforms.',
    details:
      'Managing Git/GitHub repositories, configuring clean Vite production builds, environment variables, security headers, and continuous deployments on platforms such as Vercel.',
    highlights: ['Git & GitHub', 'Vercel Hosting', 'Environment Hygiene', 'Build Optimization'],
  },
];
