# HARI. — Pasunuru Harish Developer Portfolio

A cinematic, black-and-red personal developer portfolio built with **React**, **Vite**, **Framer Motion**, **GSAP (ScrollTrigger)**, **Lucide React**, and **HTML5 Canvas** effects, inspired by the provided reference video (`Portfolio_Reference.mp4`).

> **Tagline:** Turning Ideas Into Digital Experiences. · *Learn. Build. Innovate.*

---

## Features & Architecture

- **Cinematic Preloader** — Top-left rolling odometer counter (`00%` → `100%`), kinetic crimson tagline, actual document/portrait readiness tracking with a timeout failsafe, and reduced-motion bypass.
- **Sticky Glass Navigation & Mobile Drawer** — `HARI.` branding, scroll-tracked active section indicator, animated slide-in drawer with focus trap and auto-close on navigation.
- **Cinematic Hero Stage** — Angled beveled obsidian-and-crimson slash plates, Canvas lightning-inspired arcs (`LightningBackground`), billowing crimson portrait aura, layered red rim lighting on the cutout portrait, HUD frame, desktop pointer parallax, and scroll-linked diagonal split bars.
- **Dynamic Animated Statistics** — `08` Featured Projects, `01` Completed Internship, `04` Hackathons Participated, and `06` Certificates Earned — computed dynamically from centralized data files.
- **Featured Projects Showcase** — All 8 projects with 3D perspective fly-in entrance, category filter bar (`All Projects`, `Frontend`, `Artificial Intelligence`, `Full-Stack`, `Internship`), 3D tilt hover cards, and an accessible detail modal.
- **About Me & Hanging Portrait** — Biography, education overview (with privacy toggles for college, CGPA, and location), core technologies, areas of focus, and a gently swinging pendulum-framed portrait.
- **Development Capabilities** — 6 expandable crimson-bloom accordion rows (no pricing or client claims).
- **Technical Skills & My Tech Stack** — Categorized personal skills plus 12 glowing glass icon tiles with self-contained inline SVG logos (no invented proficiency percentages).
- **Professional Experience Timeline** — Vertical animated spine line with glowing nodes highlighting the completed **VELOOP Rewards** internship and learning milestones.
- **Hackathon Journey** — All 4 hackathons (`HacXLerate 2026` Round 2 Qualified highlighted, `INNOVEX 2026`, `THINK SPRINT 3.0`, `404 Hackathon`).
- **Certificates Gallery** — All 6 credentials with dynamic category filters, privacy-safe pending preview fallbacks, and an expandable keyboard-navigable preview modal.
- **Live GitHub Activity** — Unauthenticated public REST API integration with 10-minute `sessionStorage` caching, language distribution, repository cards, loading skeletons, and rate-limit/offline fallback.
- **Contact Section & Serverless Endpoint** — Glowing crimson-glass contact card with copyable email, animated social links, full client/server validation, honeypot + elapsed-time spam protection, per-IP rate limiting, and a Vercel serverless handler (`api/contact.js`) using Resend.
- **Accessibility & Performance** — Semantic HTML, skip link, visible focus states, focus-trapped modals, `prefers-reduced-motion` support, touch-device pointer-effect disabling, offscreen canvas pausing, and chunk splitting.

---

## Project Structure

```text
portfolio/
├── api/
│   └── contact.js                 # Vercel serverless function (Resend integration)
├── public/
│   ├── certificates/              # Drop sanitized .webp previews here
│   ├── images/
│   │   └── harish-profile.webp    # Cutout portrait (900x900 transparent WebP)
│   ├── projects/                  # Genuine project screenshots (.webp, 16:9)
│   ├── resume/                    # Drop approved Harish-Pasunuru-Resume.pdf here
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── animations/                # ParticleBackground, LightningBackground, TiltCard, Magnetic, GSAP config
│   ├── components/                # Preloader, Navbar, MobileMenu, Cards, Filters, Modals, ContactForm, ResumeViewer
│   ├── data/                      # Centralized content (profile, projects, skills, capabilities, experience, hackathons, certificates, socials)
│   ├── hooks/                     # useReducedMotion, useFinePointer, useActiveSection, useBodyScrollLock, useFocusTrap
│   ├── sections/                  # Hero, Stats, Projects, About, Capabilities, Skills, Experience, Hackathons, Certificates, GitHub, Contact, Footer
│   ├── styles/                    # tokens.css, animations.css, global.css, components.css, sections.css
│   ├── utils/                     # validators.js, github.js, formatters.js
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Copy environment template
cp .env.example .env.local

# 3. Start development server
npm run dev

# 4. Build for production
npm run build

# 5. Preview production build locally
npm run preview
```

---

## Asset Placement & Privacy Controls

### 1. Portrait
- `public/images/harish-profile.webp` (transparent-background cutout of your headshot, preserving original features and proportions).

### 2. Project Screenshots (16:9 `.webp`)
Replace any live-captured preview with your own screenshot using the exact case-sensitive filenames below:
- `public/projects/veloop-rewards.webp`
- `public/projects/citypulse-ai.webp`
- `public/projects/find-out.webp`
- `public/projects/careconnect.webp`
- `public/projects/siera-ai.webp`
- `public/projects/elitekart.webp`
- `public/projects/fleetflow.webp`
- `public/projects/futureflow-ai.webp` (currently `image: null` in `src/data/projects.js` — update once available)

### 3. Sanitized Certificate Previews
Keep original raw PDFs/photos **outside** `public/` (e.g. in a git-ignored `private/` folder). Before publishing, export cropped previews with private credential IDs, QR codes, and unnecessary personal details masked:
- `public/certificates/veloop-internship.webp`
- `public/certificates/be10x-ai-workshop.webp`
- `public/certificates/hacxlerate-2026.webp`
- `public/certificates/innovex-2026.webp`
- `public/certificates/think-sprint-3.webp`
- `public/certificates/404-hackathon.webp`

Then set `previewAvailable: true` for each uploaded item in `src/data/certificates.js`.

### 4. Resume PDF
1. Prepare a public resume excluding phone number and private address.
2. Place it at `public/resume/Harish-Pasunuru-Resume.pdf`.
3. Set `resume.available: true` in `src/data/profile.js` to reveal the Hero **Download Resume** and About **View Resume** buttons.

### 5. Profile Visibility Flags (`src/data/profile.js`)
- `showCollege`: `false` (enable only if you approve displaying your college name)
- `showCgpa`: `false` (enable only if you approve displaying your CGPA)
- `showLocation`: `false` (enable only if you approve displaying your location)
- `showPublicEmail`: `true` (flip to `false` anytime to hide the public contact address)

---

## Enabling the Contact Form (Vercel + Resend)

By default (`VITE_CONTACT_ENABLED=false`), the contact form clearly notes that submission is paused so it never displays a fake success message. To activate real delivery:

1. Create a free API key at [Resend](https://resend.com).
2. In **Vercel → Project → Settings → Environment Variables**, add:
   - `RESEND_API_KEY` — your Resend API key (server-only)
   - `CONTACT_FROM_EMAIL` — verified sender, e.g. `Portfolio <onboarding@resend.dev>`
   - `CONTACT_RECIPIENT_EMAIL` — `hastagharish999@gmail.com`
   - `CONTACT_ALLOWED_ORIGINS` — optional comma-separated origins, e.g. `https://your-site.vercel.app`
   - `VITE_CONTACT_ENABLED` — `true`
3. Redeploy on Vercel.

---

## GitHub Upload & Vercel Deployment

```bash
git init
git add .
git commit -m "Initial portfolio implementation for Pasunuru Harish"
git branch -M main
git remote add origin https://github.com/Harish-Pasunuru/<your-repo-name>.git
git push -u origin main
```

1. Visit [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Confirm framework preset **Vite**, build command `npm run build`, output directory `dist`.
3. Add environment variables if enabling the contact form, then click **Deploy**.
4. Update the placeholder domain in `public/robots.txt` and `public/sitemap.xml` with your live Vercel URL.
