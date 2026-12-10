# Cloudflare Pages & D1 Operations (v2)

Think to Type v2 runs as a **static React + Vite Single Page Application** on **Cloudflare Pages**, paired with **Cloudflare Pages Functions** (`/api/*`) and a direct **D1** SQL repository.

## 1. Environment model

| Environment | Wrangler config | Pages project | D1 database | Secrets source |
|---|---|---|---|---|
| Local | `wrangler.dev.jsonc` | `think-to-type-local` | `think-to-type-staging-local` (local emulation) | `.dev.vars` |
| Production | `wrangler.production.jsonc` (gitignored) | `thinktotype` (`https://thinktotype.pages.dev`) | `think-to-type-production` | `wrangler pages secret put <KEY> --project-name thinktotype` |
| Alias Redirectors | Edge `_redirects` | `think-to-type`, `think2type` | — | Redirect-only (`/* https://thinktotype.pages.dev/:splat 301`) |

## 2. Routing & Static-Asset Separation (`public/_routes.json`)

- Static assets (`dist/index.html`, `/assets/*`, `/fav_icon.webp`, `/fav_icon.png`) and SPA routes (`/`, `/practice`, `/learn/*`, `/games/*`, `/leaderboard`, `/profile`, `/login`, `/results`) are served directly by Cloudflare Pages CDN (**unlimited free requests, 0 Function invocations**).
- Only `/api/*` endpoints and common scanner/config probe paths (`/.git*`, `/.env*`, `/.dev.vars*`, `/wp-admin*`, `/wp-login.php*`, `/phpmyadmin*`, `/cgi-bin*`, `/wrangler.*`, etc.) are included in `public/_routes.json` and handled by `functions/`.

## 3. Prerequisites

- Node.js 22+ and npm.
- Wrangler authenticated: `npx wrangler login`.
- Google & GitHub OAuth apps.
- Cloudflare Turnstile widget (`thinktotype.pages.dev`).

## 4. Setting Pages Secrets

Run once on `thinktotype`:

```bash
npx wrangler pages secret put AUTH_SECRET --project-name thinktotype
npx wrangler pages secret put GOOGLE_CLIENT_ID --project-name thinktotype
npx wrangler pages secret put GOOGLE_CLIENT_SECRET --project-name thinktotype
npx wrangler pages secret put GITHUB_CLIENT_ID --project-name thinktotype
npx wrangler pages secret put GITHUB_CLIENT_SECRET --project-name thinktotype
npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name thinktotype
```

## 5. OAuth Callbacks & Same-Origin Architecture

Both the React SPA and `/api/*` Pages Functions live on **`https://thinktotype.pages.dev`**:

- **Google Authorized JavaScript origins:**
  - `https://thinktotype.pages.dev`
  - `http://localhost:8788`
  - `http://localhost:3000`
- **Google Authorized redirect URIs:**
  - `https://thinktotype.pages.dev/api/auth/google/callback`
  - `http://localhost:8788/api/auth/google/callback`
  - `http://localhost:3000/api/auth/google/callback`
- **GitHub Homepage URL:** `https://thinktotype.pages.dev`
- **GitHub Authorization callback URL:** `https://thinktotype.pages.dev/api/auth/github/callback`

Scopes are minimal: Google `openid email profile`; GitHub `read:user user:email`.

## 6. Turnstile Bot Protection

- `TURNSTILE_SITE_KEY` is bound in `wrangler.production.jsonc` (`vars.TURNSTILE_SITE_KEY`) and exposed to the client via `GET /api/auth/session`.
- `TURNSTILE_SECRET_KEY` stays strictly server-side as a Cloudflare Pages secret and is verified via `https://challenges.cloudflare.com/turnstile/v0/siteverify`.

## 7. Migrations & Deployment

```bash
# Local
npm run d1:apply:local
npm run build
npm run dev:pages

# Production + Redirect Aliases
npm run d1:apply:production
$env:CONFIRM_PRODUCTION = "thinktotype-production"
npm run deploy:production
npm run deploy:redirects
```
