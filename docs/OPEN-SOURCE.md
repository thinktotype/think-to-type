# Open-Source Setup & Release Guide (`think-to-type`)

This repository is set up as a **single flagship open-source project** (`think-to-type`) with **Netlify Deploy Previews** for live contributor testing and **Cloudflare Pages + Pages Functions + D1** (gated by GitHub Environments) for Staging & Production releases.

---

## 1. GitHub Repository Settings (`thinktotype/think-to-type`)

- **Repository Name:** `think-to-type`
- **Visibility:** `Public`
- **Description:**
  > Open-source tactical touch-typing platform featuring guided finger-placement lessons, interactive stories, retro typing arcade mini-games, and real-time WPM velocity telemetry. Built with React, Vite & TypeScript.
- **Topics:** `typing`, `touch-typing`, `react`, `vite`, `typescript`, `tailwindcss`, `open-source`, `typing-game`, `wpm`, `keyboard`
- **Archive Branch / Legacy Tag:** `v1-nextjs` branch & tag `v1.0.0` preserve the earlier Next.js 16 codebase.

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
- Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (plus Pages secrets pushed via `npx wrangler pages secret put <KEY> --project-name ...`)
- Variables (`staging`): `CLOUDFLARE_DEPLOY_ENABLED=true`, `STAGING_D1_DATABASE_ID`, `STAGING_APP_ORIGIN`, `STAGING_TURNSTILE_SITE_KEY`
- Variables (`production`): `CLOUDFLARE_DEPLOY_ENABLED=true`, `PRODUCTION_D1_DATABASE_ID`, `PRODUCTION_APP_ORIGIN`, `PRODUCTION_TURNSTILE_SITE_KEY`

---

## 2. Netlify Deploy Preview Integration

1. In Netlify Dashboard, click **Add new site -> Import an existing project -> GitHub** and select **`thinktotype/think-to-type`**.
2. `netlify.toml` automatically sets `npm run build` (`dist`), `VITE_PREVIEW_SANDBOX="true"`, SPA fallback redirects (`/* -> /index.html`), and Node `22`.
3. Under **Site configuration -> Build & deploy -> Continuous deployment -> Branches and deploy contexts**:
   - Set **Production branch** to `main`.
   - Enable **Branch deploys** for `staging`.
   - Enable **Deploy Previews** for pull requests.
4. Leave Cloudflare/OAuth/D1 secrets **unset** on Netlify:
   - All typing practice, velocity graphs, lessons, stories, and arcade games run fully in the browser.
   - `/login`, `/profile`, and `/leaderboard` detect preview sandbox mode and display a clean read-only sandbox notice instead of throwing errors.

---

## 3. Vercel Redirector Integration (Optional Companion Mirror)

If you also link your GitHub repository to a **Vercel** project:
1. `vercel.json` builds with Vite (`dist/`) and configures an instant edge `307` redirect (`/:path*` -> `https://think-to-type.pages.dev/:path*`) so visitors arriving on `.vercel.app` are redirected immediately with zero render lag.
2. When built under `VERCEL=1`, `src/components/VercelRedirect.tsx` also provides zero-delay `window.location.replace(...)` fallback handling.
3. To change the destination later, update `redirects[0].destination` in `vercel.json` and `VITE_LIVE_SITE_URL` / `DEFAULT_LIVE_SITE_URL` in `src/lib/redirect-config.ts`.
