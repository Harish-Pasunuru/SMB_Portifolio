[![HARI. — Pasunuru Harish, frontend developer and AI & ML student. Visit the portfolio.](./hari-portfolio.svg)](https://portifolio-liard-zeta.vercel.app/)

# HARI. — Pasunuru Harish

[**Explore the portfolio ↗**](https://portifolio-liard-zeta.vercel.app/) · [Projects](#eight-projects) · [Local setup](#run-locally) · [LinkedIn](https://www.linkedin.com/in/harish-pasunuru-309819380)

I’m Hari, a B.Tech student studying Artificial Intelligence and Machine Learning. I built this portfolio to show how I approach frontend problems, from keeping a player’s XP after a refresh to helping someone compare two flood simulations.

**Try it with a keyboard.** Open Projects, pick a filter and open a project. Press `Esc` to close the details. Check where focus returns. Then try the same path with reduced motion enabled.

## Eight projects

<details open>
<summary><strong>VELOOP Rewards · Frontend internship</strong></summary>

What happens after a player wins a round? XP Catcher connects the game result to the dashboard, level progression and activity history. The demo keeps progress in browser storage.

</details>

<details>
<summary><strong>CityPulse AI · Urban simulation</strong></summary>

Compare the same simulated storm before and after a drainage change. The 3D view and map help visitors explore how water depth varies by zone.

</details>

<details>
<summary><strong>Find_Out · Team PIRATES</strong></summary>

Two profiles use the same logo. Which one belongs to the brand? Our project helps people review evidence of possible impersonation. I contributed to the React frontend. We qualified for Round 2 of HacXLerate 2026.

</details>

<details>
<summary><strong>CareConnect · Hospital discovery</strong></summary>

Compare nearby hospitals by location and health concern, check distances and record appointment details. The interface supports multiple languages.

</details>

<details>
<summary><strong>Siera AI · Conversational interface</strong></summary>

A personal assistant that connects a web chat interface to an AI model through an API.

</details>

<details>
<summary><strong>EliteKart · Shopping and checkout</strong></summary>

A storefront with account access, product listings, reviews and a demonstration checkout with UPI QR and cash-on-delivery options.

</details>

<details>
<summary><strong>FleetFlow · Vehicle rentals</strong></summary>

A management dashboard for vehicle availability, rental records, customers, employees, payments, maintenance and tracking.

</details>

<details>
<summary><strong>FutureFlow AI · In development</strong></summary>

A career recommendation project. I’m exploring how to explain why a suggested career fits someone’s interests.

</details>

## Inside the portfolio

| Experience | Implementation |
| --- | --- |
| Opening sequence | The counter tracks document and portrait readiness. A timeout keeps the page accessible if an asset stalls. |
| Hero and project cards | Framer Motion, GSAP with ScrollTrigger, and Canvas provide the diagonal hero transition, background effects and project reveals. |
| Desktop and mobile | A sticky navigation bar tracks the active section. Smaller screens use a drawer. Touch devices skip fine-pointer effects. |
| Keyboard and motion | A skip link, visible focus, focus management in dialogs and reduced-motion support provide alternate ways to explore the same content. |
| GitHub activity | Public GitHub API responses are cached in session storage for ten minutes. The section handles offline and rate-limit states. |
| Contact | A Vercel function validates submissions and sends mail through Resend when configured. |

The portfolio also includes a hanging portrait, six expandable development capabilities, a skills grid, an experience timeline and a filterable certificate gallery. Project, internship, hackathon and certificate counts come from the content files.

My hackathon timeline covers HacXLerate 2026, INNOVEX 2026, THINK SPRINT 3.0 and 404 Hackathon.

## Run locally

Install Node.js and npm, then open a terminal in the repository root.

```bash
npm install
npm run dev
```

Open the address Vite prints in the terminal. For a production preview, stop the development server with Ctrl+C and run these commands.

```bash
npm run build
npm run preview
```

The local Vite preview serves the frontend. Use a Vercel preview deployment to test the serverless contact endpoint.

## Maintenance guide

<details>
<summary><strong>Where to edit content, components and animations</strong></summary>

- [src/data/](./src/data/) contains profile details, projects, skills, capabilities, experience, hackathons, certificates and social links.
- [src/App.jsx](./src/App.jsx) assembles the page from [sections](./src/sections/) and [components](./src/components/).
- [src/animations/](./src/animations/) contains particle effects, card tilt and motion helpers.
- [src/hooks/](./src/hooks/) handles pointer type, reduced motion, active sections, scroll locking and keyboard focus.
- [src/styles/](./src/styles/) contains design tokens, global rules, animations and layout styles.
- [src/utils/](./src/utils/) contains GitHub requests, formatting and validation.
- [api/contact.js](./api/contact.js) handles form requests. [vercel.json](./vercel.json) and [vite.config.js](./vite.config.js) configure deployment and builds.

The frontend uses React, Vite, JavaScript, CSS, Lucide React, Framer Motion, GSAP and Canvas. Offscreen canvas effects pause, and the build splits dependencies into chunks.

</details>

<details>
<summary><strong>Portrait, screenshots, certificates and resume</strong></summary>

Use a transparent 900 × 900 WebP for `public/images/harish-profile.webp`.

Place 16:9 screenshots in `public/projects/`. Match the filenames in [projects.js](./src/data/projects.js), including letter case.

| Project | Filename |
| --- | --- |
| VELOOP Rewards | `veloop-rewards.webp` |
| CityPulse AI | `citypulse-ai.webp` |
| Find_Out | `find-out.webp` |
| CareConnect | `careconnect.webp` |
| Siera AI | `siera-ai.webp` |
| EliteKart | `elitekart.webp` |
| FleetFlow | `fleetflow.webp` |
| FutureFlow AI | `futureflow-ai.webp` |

Keep a missing screenshot’s image field set to `null` until the file is available. Track project status separately.

Store certificate previews in `public/certificates/`. Use `veloop-internship.webp`, `be10x-ai-workshop.webp`, `hacxlerate-2026.webp`, `innovex-2026.webp`, `think-sprint-3.webp` and `404-hackathon.webp`. Mask private IDs, QR codes and personal details before publishing. Enable each uploaded preview with `previewAvailable: true` in [certificates.js](./src/data/certificates.js).

Place a public copy of the resume without a personal phone number or street address at `public/resume/Harish-Pasunuru-Resume.pdf`. Set `resume.available` to `true` in [profile.js](./src/data/profile.js) to show the resume buttons.

The profile flags `showCollege`, `showCgpa`, `showLocation` and `showPublicEmail` control what appears on screen. Values in source files and public assets can still be read. Remove anything private before committing and keep originals outside the public repository.

</details>

<details>
<summary><strong>Configure email delivery with Vercel and Resend</strong></summary>

Keep `VITE_CONTACT_ENABLED=false` until delivery is configured. To create a local settings file, copy [.env.example](./.env.example) to `.env.local` and keep it out of Git.

In Vercel, open **Project → Settings → Environment Variables**. Use a verified [Resend](https://resend.com/) sender and set the following values.

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | Private server-side key |
| `CONTACT_FROM_EMAIL` | Verified sender address |
| `CONTACT_RECIPIENT_EMAIL` | Inbox that should receive messages |
| `CONTACT_ALLOWED_ORIGINS` | Optional comma-separated list of allowed site origins |
| `VITE_CONTACT_ENABLED` | `true` when delivery is configured |

Keep secrets out of variables prefixed with `VITE_`, which are exposed to the browser. The endpoint includes validation, a honeypot, submission timing checks and per-IP rate limiting. Redeploy and confirm a test message reaches the recipient inbox.

</details>

<details>
<summary><strong>Deploy and check the site</strong></summary>

1. Push the reviewed changes to GitHub. For a new deployment, [import the repository into Vercel](https://vercel.com/new).
2. Select **Vite**, set the build command to `npm run build` and use `dist` for the output directory.
3. Check the public domain in `index.html`, `public/robots.txt` and `public/sitemap.xml`.
4. Preview the site on desktop and mobile. Test filters, modal focus, image loading, reduced motion and the contact form state before publishing.

</details>

---

[Pasunuru Harish](https://github.com/Harish-Pasunuru) · [Portfolio](https://portifolio-liard-zeta.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/harish-pasunuru-309819380)
