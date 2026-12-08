# Migration log

## v2.0.0 — Vite + React SPA & Cloudflare Pages Functions Migration

**Status:** Complete (2026-12-09)
**Scope:** Archive the v1 Next.js 16 + OpenNext codebase to branch `v1-nextjs` / tag `v1.0.0`, and migrate `main` to Think to Type **v2.0.0** (`React 19`, `Vite 6`, `React Router v7`, `Tailwind CSS v4`) hosted natively as static Pages assets paired with `functions/api/*` Cloudflare Pages Functions and direct SQL D1 queries (removing Next.js, `@opennextjs/cloudflare`, and Prisma WASM).

### Key Changes in v2.0.0

- **Frontend (`src/pages/*`, `src/components/*`, `src/App.tsx`, `src/main.tsx`):** Migrated all App Router routes (`/`, `/practice`, `/results`, `/learn`, `/learn/:slug`, `/games`, `/games/:slug`, `/leaderboard`, `/profile`, `/login`, `*`) to React Router v7 with self-hosted `Space Grotesk` and `IBM Plex Mono` font packages (`@fontsource/*`).
- **Static CDN vs. Serverless Isolation (`public/_routes.json`, `public/_headers`):** Scoped Pages Functions strictly to `/api/*` and scanner/config probe paths (`/.git*`, `/.env*`, `/wp-admin*`, etc.) so all page views and `/assets/*` serve directly from Cloudflare Pages static CDN with zero Function invocations, while retaining baseline security headers and `Content-Security-Policy-Report-Only`.
- **Zero-WASM Direct D1 Layer (`src/lib/db/types.ts`, `src/lib/db/d1.ts`, `migrations/`):** Replaced Prisma + `@prisma/adapter-d1` with a typed `AppDb` repository over native `D1Database` prepared statements and atomic `db.batch()`, preserving identical D1 tables (`0001`–`0004`), `__Host-ttt_session` opaque cookie sessions, Turnstile Siteverify checks, per-action D1 + edge rate limits, server-issued typing challenges, and verified leaderboard queries.
- **Deploy Previews & Redirector (`vercel.json`, `netlify.toml`):** Updated Netlify config for `dist` + `VITE_PREVIEW_SANDBOX=true` and switched Vercel instant `307` redirect to native edge redirect rules in `vercel.json` alongside `<VercelRedirect />`.

---

Cloudflare-only migration history from v1:

---

## P0 — Infrastructure removal and deployment foundation

**Status:** Complete (2026-11-13)
**Scope:** Remove Firebase/Supabase remnants, establish a reversible baseline, upgrade vulnerable dependencies, replace the stale deployment configuration, and prove the packaged Worker runs against local D1.

### 1. What the audit found

- No Firebase or Supabase package, SDK initialization, client, environment variable, or source reference exists outside the obsolete `legacy/` directory. `src/`, `scripts/`, `package.json`, and `package-lock.json` are clean.
- `legacy/` was a self-contained, obsolete static site (Firebase Hosting, wildcard CORS, localStorage auth) plus an early Next.js 14/MongoDB prototype. Nothing in `src/` imported or referenced it.
- The only real Firebase artifacts were `legacy/.firebaserc` (project `think-and-type`), `legacy/firebase.json`, and a hosting cache file. No service-account key, API key, or database credential was found in the checkout.
- The root `wrangler.toml` pointed Pages at `.vercel/output/static` and contained a placeholder D1 ID. It did not describe the OpenNext Worker output.
- `prisma.config.ts` referenced a Prisma skills feature that is not part of this project and caused a broken postinstall.

### 2. Removal and preservation

- `legacy/` was **archived, not destroyed**, at:
  `C:\Users\aparn\AppData\Local\Temp\opencode\think-to-type-legacy-archive-2026-11-13`
  It also remains recoverable from the baseline Git commit.
- The stale `wrangler.toml` and broken `prisma.config.ts` were removed.
- The old `postinstall: prisma skills sync` hook and the unused `@marsidev/react-turnstile` dependency were removed.
- The external Firebase project `think-and-type` may still exist in the Firebase console. This repository cannot decommission it. If it is still active, delete the Hosting site and either delete the project or rotate/disable any remaining credentials. Documentation no longer recommends Firebase as a fallback.

### 3. Files changed

| Area | Files |
|---|---|
| Repository safety | `.gitignore`, Git baseline commit `chore: baseline before Cloudflare-only migration` |
| Build/runtime | `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs` |
| Local config | `wrangler.dev.jsonc`, `.dev.vars.example` |
| Environment templates | `wrangler.staging.jsonc.example`, `wrangler.production.jsonc.example` |
| Deployment gate | `scripts/preflight.mjs` |
| Windows packaging | `scripts/prepare-opennext-windows.mjs` |
| Documentation | `README.md`, `docs/CLOUDFLARE.md`, `docs/MIGRATION-LOG.md`, status notes in `CLOUDFLARE-STAGING-POC.md` and `SECURITY-LAUNCH-PLAN.md` |
| Code fixes required by lint | `src/app/learn/[slug]/page.tsx`, `src/app/practice/page.tsx`, `src/app/profile/page.tsx`, `src/app/results/page.tsx` |

### 4. Dependency changes

| Package | Before | After | Reason |
|---|---|---|---|
| `next` | 16.3.4 | **16.4.6** | Patched stable release |
| `eslint-config-next` | 16.3.4 | **16.4.6** | Match Next |
| `wrangler` | 4.143.0 | **4.161.0** | Current stable CLI |
| `@opennextjs/cloudflare` | 1.20.6 | **1.20.17** | Patched adapter |
| `@marsidev/react-turnstile` | 1.6.1 | **removed** | Unused wrapper; Turnstile will be integrated directly in P1 |
| `prisma skills sync` postinstall | present | **removed** | Broken, unrelated tooling |

`npm audit` changed from **1 critical / 8 high / 12 moderate** to **0 critical / 0 high / 9 moderate**. `npm audit fix --force` was not used. The remaining advisories are transitive in build/lint tooling:

- `@opennextjs/cloudflare` → `glob` / `minimatch` (dev/build-time)
- `typescript-eslint` → `@typescript-eslint/*` (lint-time)

They are not shipped in the Worker runtime, but must be re-checked when upstream releases patched versions.

### 5. Deployment foundation

- `wrangler.dev.jsonc` is committed and uses a local-only D1 database (`think-to-type-staging-local`, ID prefixed `local-only-`).
- `wrangler.staging.jsonc` and `wrangler.production.jsonc` are **gitignored**. Committed `.example` templates use `REPLACE_WITH_*` placeholders.
- Every deploy and D1 script passes `--config` explicitly. There is no implicit root `wrangler.toml`.
- `scripts/preflight.mjs` blocks deployment when:
  - the config is missing or unparsable;
  - the Worker name or entry point is wrong;
  - the D1 binding is missing, misnamed, or still a placeholder;
  - staging/production `APP_ORIGIN` is not HTTPS;
  - production `workers_dev` is not `false`;
  - `CONFIRM_PRODUCTION` is not set for production;
  - required `vars` are missing or still placeholders;
  - secret-like values appear in `vars` or provider-secret patterns appear in the config;
  - `.open-next/worker.js` or `.open-next/assets` is missing/incomplete;
  - `.env`, `.git`, or database files would be published as assets;
  - required Worker secret names are absent (via `wrangler secret list`).
- Preflight smoke result: `--env dev` passes; a copied staging example fails with exit code 1 on its three placeholders.

### 6. Windows build workaround

OpenNext's copy step recreates Next's standalone junction and Windows returns `EPERM` without Developer Mode/symlink privilege. The pipeline is now:

1. `next build` with `output: "standalone"` (verified against the bundled Next 16 docs).
2. `scripts/prepare-opennext-windows.mjs` dereferences symlinks/junctions under `.next/standalone` into real directories. It no-ops on Linux.
3. `opennextjs-cloudflare build --skipNextBuild` packages `.open-next`.

This is a **local Windows workaround**, not a production recommendation. Linux CI/WSL remains the preferred build environment.

### 7. Verification performed

| Check | Result |
|---|---|
| `npm run typecheck` | Pass, no errors |
| `npm run lint` | Pass, **0 errors, 43 warnings** (pre-existing React Compiler/game-loop warnings downgraded to warnings with a P3 TODO) |
| `npm run build` | Pass; 18 routes generated |
| `npm run build:worker` | Pass; `.open-next/worker.js` + 60 static assets (1,738,192 bytes) |
| `wrangler deploy --dry-run` | Pass; **8,804.59 KiB upload / 2,565.22 KiB gzip** |
| `npm run d1:apply:local` | Pass; local D1 schema current |
| `wrangler dev` + route smoke | Pass; `/`, `/practice`, `/learn`, `/games`, `/leaderboard`, `/login` all 200 |
| `npm run test:worker` | Pass: public SSR, D1/Prisma CRUD, Auth.js session, logout invalidation, expired-session authorization |
| Secret/database tracking check | No `.env`, `.dev.vars`, `*.db`, or `*.sqlite` staged |

The dry-run bundle contains a 7.0 MB `worker.js` plus a 1.99 MB Prisma WASM engine. The gzip size fits the Workers Paid compressed limit; the Free plan limit is too tight for this bundle and its 10 ms CPU ceiling is also unsuitable for SSR/auth/D1.

### 8. Security improvements in P0

- Removed the obsolete Firebase Hosting configuration with wildcard CORS from the active tree; archived it outside the repository.
- Established a Git baseline so every subsequent change is reviewable and reversible.
- Stopped tracking local SQLite databases and real staging/production Wrangler configs; `.dev.vars` remains ignored.
- Added a deployment gate that rejects placeholder IDs, missing secrets, missing assets, publishing of `.env`/`.git`/database files, wrong environments, and unconfirmed production deploys.
- Removed an unnecessary client dependency and a broken install hook.
- Kept existing baseline headers (`nosniff`, frame denial, referrer policy, permissions policy, HSTS in production); full CSP and CORS enforcement remain P2 work.

### 9. Known limitations at the P0 cutoff

- **Auth.js was still in place at this cutoff.** It is replaced by the P1 implementation below.
- **Scores are still client-trusted.** A later phase should add server-issued challenges, replay/idempotency protection, plausibility checks, and mark leaderboard entries unverified until then.
- **Typing-score routes do not use the new auth rate limits.** Add challenge and abuse controls to score submission in a later phase.
- **No CSP yet.** P2 starts in report-only mode, verifies the app, then enforces.
- **No backups/restore drill yet.** P4 adds D1 export → R2, retention, and a tested restore.
- **Staging/production are unproven.** No Cloudflare account authentication, real D1 IDs, OAuth apps, Turnstile keys, or Worker secrets were available. The preflight correctly blocks them.
- **At the P0 cutoff, `APP_ORIGIN` behavior for local Worker dev was unresolved.** P1 uses strict origin resolution and a local-origin allowance for local development.
- **Lint warnings:** 43 pre-existing warnings remain; the React Compiler rules are downgraded, not fixed. P3 restores them after refactoring the game loops.
- **Windows packaging** is validated locally but remains secondary to a Linux CI build.

### 10. Rollback

- Code/config: `git revert` the P0 commit, or reset to the baseline commit.
- Legacy site: restore from the archive path above or from the baseline commit. Do not restore it into a deployed path without re-reviewing its wildcard CORS and localStorage auth.
- Database: P0 made no destructive schema change. `wrangler d1 migrations` was applied only to local D1.

---

## P1 — Cloudflare-native authentication and Turnstile

**Status:** Implemented and verified locally (2026-11-13). No remote migration, secret configuration, or deployment was performed.

### Implemented

- Replaced Auth.js with Google OIDC and GitHub OAuth authorization-code flows, state/PKCE validation, Google nonce and ID-token checks, verified GitHub email handling, and explicit account-link confirmation.
- Added D1-backed opaque sessions. Only SHA-256 token hashes are stored; cookies are HttpOnly, SameSite=Lax, Secure on HTTPS, and server-side revocation/expiration/logout are enforced.
- Added OAuth state, session, and rate-limit tables in `prisma/d1-migrations/0002_cloudflare_auth.sql`. Existing users, provider links, scores, usernames, achievements, and relationships are retained. Legacy provider tokens are nulled and legacy raw sessions are invalidated; users will need to sign in again after migration.
- Integrated Turnstile validation for account creation and username changes, with server-side hostname/action/freshness checks.
- Added exact-origin POST validation, Cloudflare edge plus atomic D1 rate limiting, `429`/`Retry-After`, and only use `CF-Connecting-IP` for rate-limit identities.
- Removed Auth.js routes, provider integration, dependencies, and session UI plumbing after the replacement was ready.
- Updated local smoke tests and Cloudflare setup documentation. Real OAuth credentials remain operator-configured Wrangler secrets.

### Verification

| Check | Result |
|---|---|
| `npm test -- --run` | Pass: 10 files, 106 tests |
| `npm run typecheck` | Pass |
| `npx next build --webpack` | Pass; all routes compiled |
| OpenNext Windows packaging | Pass; `.open-next/worker.js` generated |
| Wrangler local Worker smoke | Pass: public SSR, D1/Prisma, OAuth fail-closed paths, sessions, protected profile, CSRF/logout, expiry |
| Production OAuth provider round trip | Not run; no provider credentials were supplied |
| Remote D1 migration/deployment | Not run; no remote database or production state was touched |

### Launch steps remaining

1. Configure separate staging Google/GitHub apps and Turnstile keys through Wrangler secrets; register the exact callback URIs documented in `docs/CLOUDFLARE.md`.
2. Back up staging D1, apply migration 0002 there, and validate both provider logins plus logout and account linking end to end.
3. Review the remaining score-submission trust issue, CSP, leaderboard query/index work, and backup/restore drill before calling the broader security launch complete.

---

## P1 security remediation — local implementation

**Status:** Implementation changes are present locally; isolated D1/Worker verification and staging validation are still required. No remote D1 migration or deployment has been run.

### Changes in this remediation

- Moved auth initiation's D1/IP quota before Turnstile Siteverify. Only a valid `CF-Connecting-IP` is accepted for rate identities; missing/malformed values and D1 failures fail closed.
- Logout UI checks the server response, reports retryable failures, and prevents duplicate in-flight requests.
- Required exact same-origin `Origin` and same-origin Fetch Metadata on authenticated score and username mutations.
- Required Google `azp` for multiple audiences and validated the audience structure.
- Added the `Account(userId, provider)` unique index in migration 0003. The migration does not resolve duplicates automatically; operator preflight query and backup requirements are in `docs/CLOUDFLARE.md`.
- Added migration 0004 for server-issued expiring typing challenges and verified-score fields. D1 conditionally consumes a challenge, inserts the score, and grants achievements in one batch. Exact same-key/result retries are idempotent; altered replays conflict.
- Kept old scores and achievements. Historical score rows default to unverified, with no guessed metrics; only verified scores appear on public rankings.
- Added per-user/IP score and challenge limits, profile pagination, a fixed-size/rate-limited public leaderboard, and indexes for history, challenge lookup/expiry, verification, and ranking.
- Added a restrictive CSP in Report-Only mode. Inline Next.js bootstraps and React style attributes remain report-only violations until a nonce/hash-compatible enforcement design is validated.
- Expanded local unit and Worker smoke coverage, including actual D1 race/replay paths. Browser-based score verification still cannot prove human input or stop capable real-time automation.

### Migration and data handling

- 0003: adds `UNIQUE(Account.userId, Account.provider)`; must follow a no-duplicate preflight on populated staging/production D1.
- 0004: adds nullable score measurements plus `verified DEFAULT 0`, unique challenge references, `TypingChallenge`, and indexes. No existing scores, users, or achievements are deleted; no historic measurement backfill is fabricated.
- Existing D1 user rows and historical scores/achievements are preserved. Real duplicate account data cannot be inspected from this local-only task; migration 0003 must not be applied to staging until the operator preflight returns no rows.

### Verification record

Final local checks (2026-11-13):

| Check | Result |
|---|---|
| `npm test -- --run` | Pass: 13 files, 124 tests |
| `npm run typecheck` | Pass |
| `npm run lint` | Pass: 0 errors, 40 warnings |
| `npx prisma validate` / `npx prisma generate` | Pass |
| Disposable SQLite migration compatibility check | Pass: migrations 0001–0004 applied; historical scores and achievements remained intact; provider uniqueness, challenge consumption, score replay suppression, and indexes behaved as expected. This is not a Cloudflare D1 runtime test. |
| `git diff --check` | Pass; Git reported only its LF-to-CRLF working-copy notices |
| `npm run preflight:dev -- --skip-build --skip-secrets` | Pass: local dev config, D1 binding, and edge rate-limit binding validated |
| `npm run preflight:staging -- --skip-build --skip-secrets` | Blocked: `wrangler.staging.jsonc` is absent. No Cloudflare account or remote service was contacted. |
| `npm run d1:apply:local` | Blocked: Wrangler failed before reporting/applying migrations because its local network fetch failed. No remote flag was used. |
| `npx next build --webpack` | Failed before compilation output: Windows `EPERM` while creating `.next/static/chunks/app/api/typing`. |
| `npm run build:worker` | Failed in Next 16 Turbopack while spawning its CSS/PostCSS worker (`node process exited before we could connect`); OpenNext packaging was not reached. |
| `npm run test:worker` | Not run: there is no verified isolated Worker/D1 runtime to target. |

**Staging readiness:** not yet ready for isolated staging validation. Unit/type checks and SQLite migration compatibility pass, but a successful production build and real isolated Cloudflare D1/Worker smoke run are still required. Migration 0003 also requires the documented read-only duplicate-account preflight against the isolated target before application. No production credentials, remote D1, remote migration, or deployment were used.

---

## Error-page and probe-path hardening — follow-up

**Status:** Implemented locally on `main`; no deployment or database access was performed.

- Added branded 404, route error, and root-layout error pages. Runtime error details are not rendered to visitors.
- Added an Edge middleware path guard for Git/repository metadata, environment and project configuration files, database/backup artifacts, and common admin-panel scanner paths. Blocked requests receive a generic no-store 404; this is probe filtering, not authorization for any future admin feature.
- Configured Cloudflare Worker-first handling for the blocked path patterns and disabled asset HTML/404 rewrites that could bypass Next routing. Added asset-tree leak checks to preflight and blocked-path checks to the local Worker smoke script.
- Added focused tests for error-page rendering, sensitive-path matching, and middleware responses.

### Verification record

Final local checks (2026-11-14):

| Check | Result |
|---|---|
| `npm test -- --run` | Pass: 15 files, 158 tests |
| `npm run typecheck` | Pass |
| `npm run lint -- --quiet` | Pass: no lint errors |
| `npm run preflight:dev` | Pass: dev config and Worker-first path rules validated; 80 assets scanned with no blocked or sensitive asset paths |
| OpenNext static-asset config validation | Pass for `wrangler.dev.jsonc` |
| Tracked sensitive-artifact path scan | Pass; expected D1 migration SQL sources were excluded from database-dump detection |
| Live Worker HTTP smoke | Not run: no verified isolated Worker/D1 runtime was available; the smoke script contains the new route checks |
| Production build, deployment, remote D1 access | Not run |

**Staging readiness:** error pages and path filtering passed local code/config checks. A live isolated Worker/D1 smoke and successful production build are still required before staging readiness can be confirmed.
