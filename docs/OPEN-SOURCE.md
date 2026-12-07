# Open-Source Setup & Release Guide (`think-to-type`)

This repository is set up as a **single flagship open-source project** (`think-to-type`) with **Netlify Deploy Previews** for live contributor testing and **Cloudflare Workers + D1** (gated by GitHub Environments) for Staging & Production releases.

---

## 1. GitHub Repository Settings (`thinktotype/think-to-type`)

- **Repository Name:** `think-to-type`
- **Visibility:** `Public`
- **Description:**
  > Open-source tactical touch-typing platform featuring guided finger-placement lessons, interactive stories, retro typing arcade mini-games, and real-time WPM velocity telemetry. Built with Next.js & TypeScript.
- **Topics:** `typing`, `touch-typing`, `nextjs`, `typescript`, `tailwindcss`, `open-source`, `typing-game`, `wpm`, `keyboard`

### Code Owners
Update `.github/CODEOWNERS` with your exact GitHub handle (e.g. `@your-username`) or create the `maintainers` team under the `thinktotype` GitHub Organization.

### Branch Protection (`main`)
Under **Settings -> Branches -> Add branch protection rule** for `main`:
1. Enable **Require a pull request before merging** (at least 1 approval).
2. Enable **Require review from Code Owners** so security/auth/API/DB/CI edits always require your sign-off.
3. Enable **Require status checks to pass before merging**: select `Typecheck, Lint, Test & Build` (`.github/workflows/ci.yml`).
4. Disable force pushes and branch deletions.

### Deployment Environments (`staging` & `production`)
Under **Settings -> Environments** create:
1. **`staging`**: auto-deploys pushes to the `staging` branch when `CLOUDFLARE_DEPLOY_ENABLED` is `true`.
2. **`production`**: add **Required reviewers** (yourself) so merging to `main` never deploys live until you click **Approve** in GitHub Actions.

Required Environment variables/secrets (only needed once Cloudflare deploy automation is enabled):
- Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (plus Worker secrets pushed via `npx wrangler secret put --config ...`)
- Variables (`staging`): `CLOUDFLARE_DEPLOY_ENABLED=true`, `STAGING_D1_DATABASE_ID`, `STAGING_APP_ORIGIN`, `STAGING_TURNSTILE_SITE_KEY`
- Variables (`production`): `CLOUDFLARE_DEPLOY_ENABLED=true`, `PRODUCTION_D1_DATABASE_ID`, `PRODUCTION_APP_ORIGIN`, `PRODUCTION_TURNSTILE_SITE_KEY`

---

## 2. Netlify Deploy Preview Integration

1. In Netlify Dashboard, click **Add new site -> Import an existing project -> GitHub** and select **`thinktotype/think-to-type`**.
2. `netlify.toml` automatically sets `npx prisma generate && npm run build` and Node `22`.
3. Under **Site configuration -> Build & deploy -> Continuous deployment -> Branches and deploy contexts**:
   - Set **Production branch** to `main`.
   - Enable **Branch deploys** for `staging` (and optionally other non-production branches).
   - Enable **Deploy Previews** for **Any pull request against your production branch / branch deploy branches**.
4. Leave Cloudflare/OAuth/D1 secrets **unset** on Netlify:
   - Every Pull Request gets a live `deploy-preview-<id>--<site>.netlify.app` preview URL.
   - All typing practice, velocity graphs, lessons, stories, and arcade games run fully in the browser.
   - `/login`, `/profile`, and `/leaderboard` detect Netlify's runtime safely (`NETLIFY=true` and `CONTEXT` in `deploy-preview`/`branch-deploy`/`production`) and display a clean read-only sandbox notice instead of throwing server errors.

---

## 3. Vercel Redirector Integration (Optional Companion Mirror)

If you also link **`thinktotype/think-to-type`** to a **Vercel** project:
1. `vercel.json` builds cleanly with `npx prisma generate && npm run build`.
2. Any traffic arriving on the Vercel runtime (`VERCEL=1`) is gated in `src/app/layout.tsx` to render `src/components/VercelRedirect.tsx`, which redirects visitors using `window.location.replace(...)` after 2 seconds while preserving the requested path and query string.
3. To activate the redirect destination, set **`NEXT_PUBLIC_LIVE_SITE_URL`** in **Vercel -> Project Settings -> Environment Variables** (e.g. `https://your-live-domain.com`) or update `DEFAULT_LIVE_SITE_URL` in `src/lib/redirect-config.ts`.
