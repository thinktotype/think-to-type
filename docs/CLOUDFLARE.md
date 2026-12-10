# Cloudflare Pages & D1 Operations (v2)

Think to Type v2 runs as a **static React + Vite Single Page Application** on **Cloudflare Pages**, paired with **Cloudflare Pages Functions** (`/api/*`) and a zero-WASM direct **D1** SQL repository.

## 1. Environment model

| Environment | Wrangler config | Pages project | D1 database | Secrets source |
|---|---|---|---|---|
| Local | `wrangler.dev.jsonc` | `think-to-type-local` | `think-to-type-staging-local` (local emulation) | `.dev.vars` |
| Staging | `wrangler.staging.jsonc` (gitignored) | `think-to-type-staging` | `think-to-type-staging` | `wrangler pages secret put <KEY> --project-name think-to-type-staging` |
| Production | `wrangler.production.jsonc` (gitignored) | `think-to-type` | `think-to-type-production` | `wrangler pages secret put <KEY> --project-name think-to-type` |

Staging and production **must never share a D1 database**. The committed `.example` files contain `REPLACE_WITH_*` values; `scripts/preflight.mjs` blocks deployment while any placeholder remains.

## 2. Routing & Static-Asset Separation (`public/_routes.json`)

- Static assets (`dist/index.html`, `/assets/*`, `/fav_icon.webp`, `/fav_icon.png`) and SPA routes (`/`, `/practice`, `/learn/*`, `/games/*`, `/leaderboard`, `/profile`, `/login`, `/results`) are served directly by Cloudflare Pages CDN (**unlimited free requests, 0 Function invocations**).
- Only `/api/*` endpoints and common scanner/config probe paths (`/.git*`, `/.env*`, `/.dev.vars*`, `/wp-admin*`, `/wp-login.php*`, `/phpmyadmin*`, `/cgi-bin*`, `/wrangler.*`, etc.) are included in `public/_routes.json` and handled by `functions/`.

## 3. Prerequisites

- Node.js 22+ and npm.
- Wrangler authenticated: `npx wrangler login`.
- Google & GitHub OAuth apps.
- Cloudflare Turnstile widget (Site Key + Secret Key).

## 4. Setting Pages Secrets

Run once per Cloudflare Pages project:

```bash
npx wrangler pages secret put AUTH_SECRET --project-name think-to-type-staging
npx wrangler pages secret put GOOGLE_CLIENT_ID --project-name think-to-type-staging
npx wrangler pages secret put GOOGLE_CLIENT_SECRET --project-name think-to-type-staging
npx wrangler pages secret put GITHUB_CLIENT_ID --project-name think-to-type-staging
npx wrangler pages secret put GITHUB_CLIENT_SECRET --project-name think-to-type-staging
npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name think-to-type-staging
```

Generate `AUTH_SECRET` with at least 32 random bytes:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## 5. OAuth Callbacks & Same-Origin Architecture

Because both the React SPA and `/api/*` Pages Functions live on the **same Pages origin**:

- **Google Authorized JavaScript origins:**
  - `https://<your-pages-domain>` (e.g. `https://think-to-type.pages.dev`)
  - `http://localhost:8788` (local `wrangler pages dev`)
- **Google Authorized redirect URIs:**
  - `https://<your-pages-domain>/api/auth/google/callback`
  - `http://localhost:8788/api/auth/google/callback`
- **GitHub Homepage URL:** `https://<your-pages-domain>`
- **GitHub Authorization callback URL:** `https://<your-pages-domain>/api/auth/github/callback`

Scopes are minimal: Google `openid email profile`; GitHub `read:user user:email`.

## 6. Turnstile Bot Protection

- `TURNSTILE_SITE_KEY` is bound on the Pages project (`vars.TURNSTILE_SITE_KEY`) and exposed to the client via `GET /api/auth/session` (or `VITE_TURNSTILE_SITE_KEY`).
- `TURNSTILE_SECRET_KEY` stays strictly server-side as a Cloudflare Pages secret and is verified on `/api/auth/start`, `/api/auth/link`, and `/api/user/username` via `https://challenges.cloudflare.com/turnstile/v0/siteverify`.

## 7. Migrations (`migrations/`)

D1 migrations live in `migrations/*.sql` (preserved 1:1 from v1):

```bash
npm run d1:apply:local
npm run d1:apply:staging
npm run d1:apply:production
```

## 8. Local Full-Stack Verification & Deploy

```bash
npm run d1:apply:local
npm run build
npm run dev:pages
# In a second terminal:
npm run test:pages
```

To deploy:

```bash
# Staging
npm run deploy:staging

# Production
$env:CONFIRM_PRODUCTION = "think-to-type-production"
npm run deploy:production
```
