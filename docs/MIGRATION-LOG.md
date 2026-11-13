# Migration log

Cloudflare-only migration for Think to Type. Each phase records what changed, what was verified, and what remains open. No phase is considered complete until its tests pass on this machine.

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

### 9. Known limitations / P1 handoff

- **Auth.js is still in place.** P0 deliberately avoids a half-migrated auth state. P1 replaces it with Cloudflare-native OAuth, hashed opaque D1 sessions, PKCE/state/nonce, Turnstile, revocation, and logout.
- **Scores are still client-trusted.** P2 adds server-issued challenges, replay/idempotency protection, plausibility checks, and marks leaderboard entries unverified until then.
- **No rate limiting yet.** P2 adds edge/account limits and consistent `429`/`Retry-After` behavior.
- **No CSP yet.** P2 starts in report-only mode, verifies the app, then enforces.
- **No backups/restore drill yet.** P4 adds D1 export → R2, retention, and a tested restore.
- **Staging/production are unproven.** No Cloudflare account authentication, real D1 IDs, OAuth apps, Turnstile keys, or Worker secrets were available. The preflight correctly blocks them.
- **`APP_ORIGIN` conflict for local Worker dev:** `wrangler.dev.jsonc` currently uses `http://localhost:3000` because Auth.js trusts the request host. P1 must resolve this explicitly (derive from the request origin with a strict allowlist, or use separate local origins for `next dev` and `wrangler dev`).
- **Lint warnings:** 43 pre-existing warnings remain; the React Compiler rules are downgraded, not fixed. P3 restores them after refactoring the game loops.
- **Windows packaging** is validated locally but remains secondary to a Linux CI build.

### 10. Rollback

- Code/config: `git revert` the P0 commit, or reset to the baseline commit.
- Legacy site: restore from the archive path above or from the baseline commit. Do not restore it into a deployed path without re-reviewing its wildcard CORS and localStorage auth.
- Database: P0 made no destructive schema change. `wrangler d1 migrations` was applied only to local D1.

---

## P1 — Cloudflare-native authentication and Turnstile

**Status:** Not started. Handoff items are listed in section 9 and `docs/CLOUDFLARE.md`.
