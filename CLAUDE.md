# garvitdubey.me: Portfolio

Personal portfolio of Garvit Dubey, AI Engineer & Data System Engineer. Static site first; a small chatbot API ("GD") comes after launch.

## Status
- Redesign R1–R9 (2026-12-05), the owner's 14 review changes and the localhost changes (2026-12-06) built, not committed yet. Commands marked "verified" ran clean on 2026-12-06; the others have not been run yet.
- Next: commit (owner OK), then step 6 (search UI, llms.txt, resume.json, sitemap, JSON-LD, analytics) and step 7 (deploy, incl. the Turnstile secret).

## Stack
- Site: Astro + TypeScript, static output → Cloudflare Workers Static Assets
- Search: Pagefind (index built after astro build; search UI comes in step 6)
- Fonts: General Sans and Clash Display Bold (Fontshare, self-hosted in `public/fonts/`, gitignored, downloaded by `scripts/fetch-fonts.mjs` before dev and build), Geist Mono (Fontsource)
- Motion: Lenis smooth scroll (mouse/trackpad only), 2D canvas hero effects (maths-symbol hover on the portrait, agents-building backdrop with grain), hand-written scroll effects. No GSAP or Three.js.
- Analytics: Cloudflare Web Analytics
- Contact: footer notepad posts to `/api/contact` on the site Worker (`worker/index.ts`, `wrangler.jsonc`), sent with Cloudflare Email Routing after a Turnstile check. The Turnstile site key is public (`src/data/contact.ts`). The secret is set only with `npx wrangler secret put TURNSTILE_SECRET` by the owner, never in code or chat.
- Chatbot (post-launch, not built yet): FastAPI on Cloudflare Python Workers + Workers AI in `chat-api/`. Fallback host: Render.

## Commands
- Dev: `npm run dev` (not run yet)
- Build: `npm run build` (astro build + pagefind), verified
- Preview: `npm run preview`, verified
- Test: `npm test` (Vitest), verified. Covers data schema, PDFs/assets/menu links, honest links per status, no phone number, no ";" in site text, trade-offs, dates, nav, search, reading time, contact form checks, motion and effect maths, and writing visibility.
- Lighthouse (not a dependency): `npx lighthouse@13.7.0 <preview URL>`, verified
- Type check: `npx astro check`, verified
- Chat API dev (post-launch, not built yet): `cd chat-api && uv run pywrangler dev`

## Layout
- `src/data/`: single source of truth: `profile.ts`, `experience.ts`, `projects.ts` (incl. architecture + trade-offs), `skills.ts`, `certifications.ts`
- `src/pages/`: `index`, `projects`, `projects/[slug]`, `about`, `resume`, `writing/[...slug]` (hidden); `resume.json.ts` comes in step 6
- `src/components/`: page sections; `src/scripts/`: client-side effects; `src/lib/`: pure helpers (tested)
- `src/assets/`: optimized images (hero cut-out, About avatar + photo, `certs/*.webp` previews)
- `public/`: `certificates/*.pdf`, `resume/`, `llms.txt`, `robots.txt`
- `tests/`: Vitest (`*.test.ts`)
- `src/content/writing/`: hidden until `SHOW_WRITING=true`
- `worker/`: site Worker (static assets + contact endpoint). `chat-api/`: Python Worker (post-launch)
- `_staging/`: raw local files, gitignored, never commit

## Git
- Repo: github.com/garvitdby/portfolio. Private until step 7; made public before deploy, with owner OK.
- Default branch: `main`. Never push without asking.
- No Claude co-author or "Generated with Claude Code" lines in commits or PRs.
- Never commit `_staging/` or `NOTES.md` (both gitignored).

## Site rules
- Honest positioning: never overstate status (Live / In development / Code only).
- Only verified facts: everything traces back to the resume, certificate PDFs, or the owner's own statements.
- No fake or broken links: no repo link for private or unpublished repos, and every link is checked in tests.
- No skill percentage bars. Trade-offs show on project pages; the Resume page lists skill groups.
- PaperStocks: show the live link only, no repo link.
- The downloadable resume PDF contains the owner's phone number (owner's decision). Do not put the phone number anywhere else: site text, resume.json, llms.txt, JSON-LD, or chatbot data.
- Writing stays hidden until a real post exists.
- No semicolons in site text (owner's style). A test enforces it.
- Hero portrait must stay LCP-safe (real `<img>`, preloaded, effects start after load).
- Speed (owner, 2026-12-05: heavy effects are fine, lag is not): Lighthouse mobile LCP < 2.5 s (aim for 1.5 s), CLS ≈ 0. Animate only transform and opacity. Heavy effects run only on mouse/trackpad devices, with reduced-motion fallbacks.
