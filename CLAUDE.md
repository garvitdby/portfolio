# garvitdubey.me: Portfolio

Personal portfolio of Garvit Dubey, AI Engineer & Data System Engineer. Static site first; a small chatbot API ("GD") comes after launch.

## Status
- Live at https://garvitdubey.me since 2026-12-06 (step 7 done). Workers Builds deploys every push to `main`. www and http redirect (301) to the https apex. Commands marked "verified" ran clean on 2026-12-06; the others have not been run yet.
- Next (after launch): garvitdby.github.io redirect, then step 0 (chat Worker spike) and step 5 (GD chatbot). Step 4 (cursor-following avatar) dropped (owner, 2026-12-06).

## Stack
- Site: Astro + TypeScript, static output → Cloudflare Workers Static Assets
- Search: Pagefind (index built after astro build). Panel opens with the header icon, Ctrl/⌘-K or "/".
- Fonts: General Sans and Clash Display Bold (Fontshare, self-hosted in `public/fonts/`, gitignored, downloaded by `scripts/fetch-fonts.mjs` before dev and build), Geist Mono and Special Elite (Fontsource; Special Elite for the loader and contact notepad)
- Motion: Lenis smooth scroll (mouse/trackpad only). 2D canvas effects: hero (maths-symbol hover, agents building the photo, name and background, grain, particle scroll), project scenes (SVG), About (liquid reveal, experience runway, cert ring, Education solar-system fly-in), resume water-burst reveal. Plus loader, menu warp (flame ribbon and grain satellite) and cursor dot. No GSAP or Three.js; 3D is hand-projected.
- Analytics: Cloudflare Web Analytics
- Contact: footer notepad posts to `/api/contact` on the site Worker (`worker/index.ts`, `wrangler.jsonc`), sent with Cloudflare Email Routing after a Turnstile check. The Turnstile site key is public (`src/data/contact.ts`). The secret `TURNSTILE_SECRET` is set on the Worker by the owner (dashboard or `npx wrangler secret put`), never in code or chat.
- Chatbot (post-launch, not built yet): FastAPI on Cloudflare Python Workers + Workers AI in `chat-api/`. Fallback host: Render.

## Commands
- Dev: `npm run dev` (not run yet)
- Build: `npm run build` (astro build + pagefind), verified
- Preview: `npm run preview`, verified
- Local Worker: `npx wrangler dev` (after `npm run build`), verified
- Test: `npm test` (Vitest), verified. Covers data schema, PDFs/assets/menu links, honest links per status, no phone number, no CBI/NCB/I4C mention, no ";" in site text, trade-offs, dates, nav, search, reading time, contact form checks, motion and effect maths, and writing visibility.
- Lighthouse (not a dependency): `npx lighthouse@13.7.0 <preview or live URL>`, verified
- Type check: `npx astro check`, verified
- Chat API dev (post-launch, not built yet): `cd chat-api && uv run pywrangler dev`

## Layout
- `src/data/`: single source of truth: `profile.ts`, `experience.ts`, `projects.ts` (incl. architecture + trade-offs), `skills.ts`, `certifications.ts`
- `src/pages/`: `index`, `projects`, `projects/[slug]`, `about`, `resume`, `writing/[...slug]` (hidden), plus `resume.json.ts` and `llms.txt.ts` (both built from the data files)
- `src/components/`: page sections; `src/scripts/`: client-side effects; `src/lib/`: pure helpers (tested)
- `src/assets/`: optimized images (hero cut-out, About avatar + photo, `certs/*.webp` previews)
- `public/`: `certificates/*.pdf`, `resume/`, `robots.txt`, `_headers`
- `tests/`: Vitest (`*.test.ts`)
- `src/content/writing/`: hidden until `SHOW_WRITING=true`
- `worker/`: site Worker (static assets + contact endpoint). `chat-api/`: Python Worker (post-launch)
- `_staging/`: raw local files, gitignored, never commit

## Git
- Repo: github.com/garvitdby/portfolio, public since 2026-12-06.
- Default branch: `main`. Pushing to `main` deploys the live site. Never push without asking.
- No Claude co-author or "Generated with Claude Code" lines in commits or PRs.
- Never commit `_staging/` or `NOTES.md` (both gitignored).

## Site rules
- Honest positioning: never overstate status (Live / In development / Code only).
- Only verified facts: everything traces back to the resume, certificate PDFs, or the owner's own statements.
- No fake or broken links: no repo link for private or unpublished repos, and every link is checked in tests.
- No skill percentage bars. Trade-offs show on project pages; the Resume page lists skill groups.
- PaperStocks: show the live link only, no repo link.
- No phone number anywhere: resume PDF, site text, resume.json, llms.txt, JSON-LD, or chatbot data.
- The CBI/NCB/I4C training line stays in the resume PDF only (owner's decision). Never mention it on the site or in resume.json, llms.txt, JSON-LD or chatbot data.
- Writing stays hidden until a real post exists.
- No semicolons in site text (owner's style). A test enforces it.
- Hero portrait must stay LCP-safe (real `<img>`, preloaded, effects start after load).
- Speed (owner, 2026-12-05: heavy effects are fine, lag is not): Lighthouse mobile LCP < 2.5 s (aim for 1.5 s), CLS ≈ 0. Animate only transform and opacity. Heavy effects run only on mouse/trackpad devices, with reduced-motion fallbacks.
