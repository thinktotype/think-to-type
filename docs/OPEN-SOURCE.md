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

## 2. Netlify Redirect Integration (`thinktotype/think-to-type`, branch `main`)

1. Connect **both** Netlify redirector sites (`think-to-type` and `thinktotype`) directly to **`thinktotype/think-to-type`** (`main`).
2. `netlify.toml` runs `node scripts/build-redirector.mjs --out .netlify-redirect` into `.netlify-redirect` and forces a `301` edge redirect (`/* -> https://thinktotype.pages.dev/:splat`).
3. Leave **Base directory**, **Package directory**, **Build command**, **Publish directory**, and **Functions directory** blank in Netlify UI, and remove `@netlify/plugin-nextjs` / Runtime (`NETLIFY_NEXT_PLUGIN_SKIP = "true"` is also set).
4. Leave Cloudflare/OAuth/D1 secrets unset on Netlify.

---

## 3. Vercel Redirector & `/v1` Archive Glance (`thinktotype/think-to-type`, branch `main`)

Connect Vercel (`thinktotype.vercel.app`) to the single canonical repo **`thinktotype/think-to-type`** (`main`):
1. `vercel.json` builds `.vercel-redirect` (`framework: null`, install skipped) and issues an instant edge `301` redirect for `/` and every path except `/v1` (`/(?!v1(?:/|$)).+`) to `https://thinktotype.pages.dev`.
2. Navigating manually to `/v1` on Vercel rewrites to `/v1/index.html` and serves the self-contained static **v1.0 Archive Glance** (`scripts/v1-glance.html`) without running `npm run build` or touching Cloudflare Pages `dist/`.
3. Keep **Root Directory** blank in Vercel Project Settings with **Framework Preset** = `Other` (no UI overrides). `SudiptaSanki/think-to-type` is archived/mirror-only.
