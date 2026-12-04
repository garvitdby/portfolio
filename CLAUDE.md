# garvitdubey.me: Portfolio

Personal portfolio of Garvit Dubey, Applied AI & Data Engineer. Static site first; a small chatbot API ("GD") comes after launch.

## Status
- Astro scaffold exists. Commands marked "verified" ran clean on 2026-12-04; the others have not been run yet.

## Stack
- Site: Astro + TypeScript, static output → Cloudflare Workers Static Assets
- Search: Pagefind (built after astro build)
- Analytics: Cloudflare Web Analytics
- Chatbot (post-launch, not built yet): FastAPI on Cloudflare Python Workers + Workers AI in `chat-api/`. Fallback host: Render.

## Commands
- Dev: `npm run dev` (not run yet)
- Build: `npm run build` (astro build + pagefind), verified
- Preview: `npm run preview`, verified
- Test: `npm test` (Vitest), verified. Covers trade-off and skill-reference rules, date formatting, and writing visibility; data-schema and PDF/asset link checks still to add.
- Type check: `npx astro check`, verified
- Chat API dev (post-launch, not built yet): `cd chat-api && uv run pywrangler dev`

## Layout
- `src/data/`: single source of truth: `profile.ts`, `experience.ts`, `projects.ts` (incl. architecture + trade-offs), `skills.ts`, `certifications.ts`
- `src/components/`, `src/pages/` (`index`, `projects`, `resume.json.ts`)
- `src/assets/`: optimized images (portrait, avatar)
- `public/`: `certificates/*.pdf`, `resume/`, `llms.txt`, `robots.txt`
- `tests/`: Vitest (`*.test.ts`)
- `src/content/writing/`: hidden until `SHOW_WRITING=true`
- `chat-api/`: Python Worker (post-launch)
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
- No skill percentage bars. Show skills through real trade-offs.
- PaperStocks: show the live link only, no repo link.
- The downloadable resume PDF contains the owner's phone number (owner's decision). Do not put the phone number anywhere else: site text, resume.json, llms.txt, JSON-LD, or chatbot data.
- Writing stays hidden until a real post exists.
- Hero portrait must stay LCP-safe (no JS gating, preloaded). Target LCP < 1.5 s on Lighthouse mobile.
