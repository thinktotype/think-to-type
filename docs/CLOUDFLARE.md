# Cloudflare deployment and operations

Status: **P0/P1 implementation and local security hardening are in progress; isolated Worker verification and staging validation remain required.** The active app uses Cloudflare-native OAuth and D1-backed opaque sessions. No remote D1 migration or deployment has been run.

## 1. Environment model

| Environment | Wrangler config | Worker name | D1 database | Secrets source |
|---|---|---|---|---|
| Local | `wrangler.dev.jsonc` | `think-to-type-local` | `think-to-type-staging-local` (local emulation) | `.dev.vars` |
| Staging | `wrangler.staging.jsonc` (gitignored) | `think-to-type-staging` | `think-to-type-staging` | `wrangler secret put --config wrangler.staging.jsonc` |
| Production | `wrangler.production.jsonc` (gitignored) | `think-to-type-production` | `think-to-type-production` | `wrangler secret put --config wrangler.production.jsonc` |

Staging and production **must never share a D1 database**. The committed `.example` files contain `REPLACE_WITH_*` values; the preflight blocks any deployment that still contains one.

## 2. Prerequisites

- Node.js 20+ and npm.
- A Cloudflare account with Workers and D1 enabled.
- Wrangler authenticated: `npx wrangler login`.
- A Cloudflare API token for CI with **Workers Scripts:Edit**, **D1:Edit**, and **Account Settings:Read** on the specific account only. Never use a Global API Key in CI.
- A Turnstile widget (site key + secret key).
- Google and GitHub OAuth apps.

## 3. First-time setup

### 3.1 Create the databases

```bash
npx wrangler d1 create think-to-type-staging
npx wrangler d1 create think-to-type-production
```

Copy each `database_id` into the corresponding real config (never into the `.example` file).

### 3.2 Create the real configs

```powershell
Copy-Item wrangler.staging.jsonc.example wrangler.staging.jsonc
Copy-Item wrangler.production.jsonc.example wrangler.production.jsonc
```

Fill in:

- `d1_databases[0].database_id`
- `vars.APP_ORIGIN` (exact HTTPS origin, no trailing slash)
- `vars.TURNSTILE_SITE_KEY` (public site key)
- Optional custom domain `routes` block for production

`wrangler.staging.jsonc` and `wrangler.production.jsonc` are gitignored by design. Do not force-add them.

### 3.3 Set Worker secrets

Run once per environment. The CLI prompts for the value and never echoes it.

```bash
npx wrangler secret put AUTH_SECRET --config wrangler.staging.jsonc
npx wrangler secret put GOOGLE_CLIENT_ID --config wrangler.staging.jsonc
npx wrangler secret put GOOGLE_CLIENT_SECRET --config wrangler.staging.jsonc
npx wrangler secret put GITHUB_CLIENT_ID --config wrangler.staging.jsonc
npx wrangler secret put GITHUB_CLIENT_SECRET --config wrangler.staging.jsonc
npx wrangler secret put TURNSTILE_SECRET_KEY --config wrangler.staging.jsonc
```

Repeat with `wrangler.production.jsonc` and production credentials. Use **separate** OAuth apps (or at minimum separate client secrets) for staging and production.

Generate `AUTH_SECRET` with at least 32 random bytes, for example:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Never store the output in a file, shell history, or chat.

### 3.4 OAuth callbacks

Register only these Cloudflare-native callback paths in the provider apps:

- Google: `https://<origin>/api/auth/google/callback`
- GitHub: `https://<origin>/api/auth/github/callback`

Use exact redirect URI matching; do not register wildcards. The callback routes are implemented, but real provider logins still need staging credentials and end-to-end verification.

Scopes: Google `openid email profile`; GitHub `read:user user:email`. Do not request offline access or store provider tokens unless a feature needs them.

### 3.5 Turnstile

1. Create a Turnstile widget in the Cloudflare dashboard.
2. Add the staging and production hostnames.
3. Put the **site key** in `vars.TURNSTILE_SITE_KEY` and the **secret key** in the Worker secret `TURNSTILE_SECRET_KEY`.
4. Server-side verification calls `https://challenges.cloudflare.com/turnstile/v0/siteverify` and validates `success`, `hostname`, `action`, and `cstimestamp`/expiry as applicable.

The site key is public. The secret key must never appear in HTML, JS, `vars`, or logs. The app verifies Siteverify success, hostname, action, and challenge freshness on the server, rejects tokens over 2,048 characters, and fails closed when verification is unavailable. Initiation rate limits run before Siteverify. Turnstile documents tokens as five-minute and single-use; replay behavior is ultimately enforced by Siteverify, whose network convergence is not guaranteed to be instantaneous. Local development may use the documented test behavior; staging and production must use real keys.

### 3.6 Authentication and limits

- Login initiation, OAuth callbacks, session lookup, logout, registration actions, username changes, typing challenge creation/start, score submission, profile reads, and leaderboard reads use configurable Worker/D1 rate limits. D1 is authoritative; rate-limit storage failure returns a service error. Optional per-action override variable names are `AUTH_INIT_LIMIT`, `AUTH_INIT_WINDOW`, `AUTH_CALLBACK_LIMIT`, `AUTH_CALLBACK_WINDOW`, `AUTH_CREATE_LIMIT`, `AUTH_CREATE_WINDOW`, `AUTH_USERNAME_LIMIT`, `AUTH_USERNAME_WINDOW`, `AUTH_SESSION_LIMIT`, `AUTH_SESSION_WINDOW`, `AUTH_LOGOUT_LIMIT`, `AUTH_LOGOUT_WINDOW`, `AUTH_CHALLENGE_LIMIT`, `AUTH_CHALLENGE_WINDOW`, `AUTH_SCORE_LIMIT`, `AUTH_SCORE_WINDOW`, `AUTH_PROFILE_LIMIT`, `AUTH_PROFILE_WINDOW`, `AUTH_LEADERBOARD_LIMIT`, and `AUTH_LEADERBOARD_WINDOW`.
- Password login and passwords are not part of this app; identity is established by Google OIDC verification or GitHub's authenticated API and verified-email data.
- OAuth scopes are limited to Google `openid email profile` and GitHub `read:user user:email`. Provider access tokens are not retained.
- Sessions use random opaque browser tokens; only token hashes are stored in D1. Cookies are HttpOnly, SameSite=Lax, and Secure on HTTPS. Logout revokes the D1 session.
- The rate-limit IP identity comes only from a valid Cloudflare `CF-Connecting-IP`; caller-supplied forwarding headers are ignored. Missing or malformed edge IPs fail closed instead of sharing an `unknown` bucket. Cloudflare must terminate public traffic so clients cannot set the trusted header themselves.

Default limits are per fixed window and are enforced in D1 after the optional edge limiter: initiation 10/minute/IP; callbacks 20/minute/IP; account creation 5/10 minutes/IP; username changes 5/10 minutes/user+IP; session reads 60/minute/IP; logout 10/minute/IP; challenge creation/start 12/minute/user and IP; score submissions 12/minute/user and IP; profile reads 30/minute/user and IP; leaderboard reads 60/minute/IP. These allow repeated 15-second practice while limiting automated bursts. Tune only after reviewing D1/Worker metrics.

### 3.7 Server-issued typing challenges and score integrity

- Authenticated practice asks the Worker for a random 32-byte challenge ID, fixed server-selected prompt, mode, duration, and expiry. The challenge row is bound to the session user; the first-key start endpoint records `startedAt` once.
- Score submissions accept only `challengeId`, `typedText`, and `idempotencyKey`. The server reads the user-owned challenge, uses elapsed server time, compares submitted characters to the stored prompt, derives WPM, accuracy, correct/incorrect/missed counts and wrong target keys, and enforces duration and 300-WPM bounds.
- On Cloudflare, a single D1 `batch()` conditionally consumes the challenge, inserts its unique verified score, and inserts qualifying achievements. Identical retries with the same idempotency key and result return the existing score; a changed result/key or second accepted score conflicts. Local Node development uses a SQLite transaction.
- Achievements are awarded from verified server results only. Existing historical scores and achievements are preserved. Historical scores default to `verified = false` and remain visible in profile history but are excluded from public rankings.
- Browser code can still automate keystrokes at a plausible speed, inspect the prompt, or tamper with local display values. The challenge prevents arbitrary score fabrication/replay and raises the cost of manipulation; it does not prove human input or stop a capable real-time bot.
- Practice prompt modes are English, JavaScript, Python, and HTML; authenticated challenge durations are 15–120 seconds. Unauthenticated practice remains local and does not submit scores.

### 3.8 Profile and leaderboard reads

- Profile score history defaults to 20 rows per page, maximum 50, using an owner-checked score ID cursor. Aggregates are computed in D1; the response includes `hasMore` and `nextCursor`.
- Public `/api/scores` responses are fixed at 50 rows or fewer and include only username and verified score metrics. SQL picks each user’s best verified score with stable WPM/accuracy/date ordering. The API and server-rendered leaderboard are rate limited and do not return email, provider image URL, or internal user IDs.
- D1 indexes cover user history ordering, one verified score per challenge, per-user provider uniqueness, challenge expiry/ownership, and leaderboard filtering/ranking.

### 3.9 CSP report-only

`next.config.ts` sends a restrictive `Content-Security-Policy-Report-Only` header. It allows only same-origin app resources plus Turnstile, the current Unsplash background, and Google/GitHub avatar hosts. The policy deliberately contains no `unsafe-inline`, `unsafe-eval`, or wildcard source and is not enforced.

For each staged browser flow, open DevTools Console and Network and check for CSP report-only violations on home, practice, learn/story, games, login, profile, results, leaderboard, Turnstile verification, and OAuth callbacks. Current Next.js pages use inline bootstrap code and React `style` attributes; these will be reported. Review each violation and remove unnecessary inline use or introduce a nonce/hash-compatible per-request rendering path before enforcement. Next nonce CSP requires dynamic rendering, which changes static/CDN behavior; OpenNext Worker response behavior must be revalidated before enabling it. Do not copy `unsafe-inline`/`unsafe-eval` into an enforced policy to silence reports.

### 3.10 Error pages and sensitive-path probes

- Unknown application routes render the branded `src/app/not-found.tsx` page with noindex metadata and an actual 404 status. Unexpected route failures use `error.tsx`; root-layout failures use `global-error.tsx`. These screens do not render error messages, stack traces, secrets, or internal IDs to visitors.
- The app has no admin panel. Edge middleware returns a minimal, no-store plain-text 404 for Git metadata, environment/configuration files, backup/database extensions, and common admin-panel scanner paths such as `/admin`, `/wp-admin`, and `/phpmyadmin`. Authorization for any future admin feature must be enforced in its server route; this path filter is not an authorization system.
- Next 16’s `proxy` convention requires Node.js by default. This Cloudflare integration keeps the edge `middleware` convention so the guard runs in the Worker’s edge middleware path supported by the current adapter.
- The Wrangler asset bindings set `run_worker_first` only for sensitive path patterns, with `html_handling` and `not_found_handling` set to `none`. This routes matching requests through middleware before a matching static asset can be returned. Do not change those asset settings without reviewing middleware bypass behavior.
- `npm run preflight:dev` also scans `.open-next/assets` and fails if repository metadata, environment files, project configuration, database/backup files, or blocked admin paths would be published. It reports the count, not sensitive file contents or names.

## 4. Build

OpenNext creates symlinks during bundling. Windows returns `EPERM` unless Developer Mode/symlink privilege is enabled. The repository includes a Windows workaround:

1. `next.config.ts` sets `output: "standalone"`.
2. `scripts/prepare-opennext-windows.mjs` replaces the standalone junction with a real directory (no-op on Linux).
3. OpenNext runs with `--skipNextBuild`.

This path was validated on Windows on 2026-11-13 (`8,804.59 KiB` upload / `2,565.22 KiB` gzip). Linux CI remains the preferred and representative build environment.

```bash
npm run build:worker:staging
```

The build must produce:

- `.open-next/worker.js`
- `.open-next/assets/` with a non-trivial file count

The preflight checks both, rejects repository metadata, env files, project configuration, admin paths, database/backup files in the asset tree, validates the D1 binding, rejects placeholder IDs, rejects secret-like `vars`, and verifies Worker secret names with `wrangler secret list`.

```bash
npm run preflight:staging
```

For a config-only check before building:

```bash
node scripts/preflight.mjs --env staging --skip-build --skip-secrets
```

## 5. Migrations

The single source of truth is `prisma/d1-migrations/*.sql`, applied by Wrangler. Prisma's schema is the type/client source; Prisma Migrate does not manage D1.

```bash
# local
npm run d1:apply:local

# staging (remote)
npm run d1:apply:staging

# production (remote) — requires explicit approval and a fresh backup
npm run d1:apply:production
```

Before any remote migration:

1. Record a D1 Time Travel bookmark or export a backup.
2. For migrations 0003–0004, run the account duplicate preflight against the intended D1 before migration 0003:

   ```sql
   SELECT "userId", "provider", COUNT(*) AS duplicate_count
   FROM "Account"
   GROUP BY "userId", "provider"
   HAVING COUNT(*) > 1;
   ```

   It must return no rows. If any rows appear, stop before applying 0003. Do not delete or detach rows automatically. Preserve a backup, identify affected provider links through a controlled operator process, and decide an account recovery plan with the account owner before rescheduling the migration. The unique-index migration intentionally fails on duplicate data rather than choosing a link.
3. Apply migrations to a fresh isolated local D1 persistence directory and run Worker tests. Keep the path separate from your normal local D1 state.
4. Apply to staging and run the smoke tests and provider/browser flows.
5. Confirm the expected schema with `wrangler d1 execute ... --command "PRAGMA table_info(...)"` and compare applied migration names.
6. Only then apply to production, with approval.

Migration 0003 adds `UNIQUE(Account.userId, Account.provider)` after the duplicate preflight. Migration 0004 adds `TypingChallenge`, verified-score columns, and query indexes. Existing scores are retained with `verified = 0`; new measurement columns are null for historical scores. No user, score, or achievement rows are deleted or backfilled with invented metrics.

For disposable test data, isolate Wrangler state explicitly:

```powershell
npm run d1:apply:local -- --persist-to ./.wrangler/codex-security-check
npx wrangler dev --config wrangler.dev.jsonc --persist-to ./.wrangler/codex-security-check
```

Do not run the shared local D1 command against a database containing user data merely to test migrations.

Destructive migrations (drop/rename/type changes) require explicit written approval and a tested restore.

## 6. Deploy

```bash
npm run deploy:staging
```

Production is gated twice: the preflight requires `CONFIRM_PRODUCTION=think-to-type-production` and the config must pass every check.

```powershell
$env:CONFIRM_PRODUCTION = "think-to-type-production"
npm run deploy:production
```

First production deploy, before secrets exist, may use `--first-deploy` on a manual preflight. Never add that flag to an automated deploy script.

## 7. Rollback

```bash
npx wrangler deployments list --config wrangler.production.jsonc
npx wrangler rollback --config wrangler.production.jsonc
```

Worker rollback does **not** roll back D1. For a bad migration:

1. Stop writes (deploy the previous Worker version).
2. Restore the D1 Time Travel bookmark, or import the last R2 export.
3. Re-run the smoke tests.
4. Document the incident and the data-loss window.

Time Travel retention: 7 days on the free plan, 30 days on paid. Long-term backups are an R2 responsibility (Phase 11), not a Time Travel responsibility.

## 8. Cost model

| Item | Allowance | Overage |
|---|---|---|
| Workers Paid | $5/month; ~10M requests + 30M CPU-ms included | ~$0.30/M requests, ~$0.02/M CPU-ms |
| Workers static assets | Free/unlimited requests | — |
| D1 | 25B rows read, 50M rows written, 5 GB included (paid) | $0.001/M reads, $1/M writes, $0.75/GB-month |
| KV | Free tier for reads/writes/storage; paid overage | Check current pricing |
| R2 | 10 GB storage + Class A/B allowances | Storage and operation overage |
| Turnstile | Free | — |

Assumptions: ~10 requests/user/day and ~20 ms CPU/request. At 1k DAU the estimate is ~$6/month; 10k DAU ~$22/month; 100k DAU ~$220/month. Measure real CPU with Wrangler tail/analytics before trusting these numbers. The Workers Free plan is not recommended because 10 ms CPU/request is too tight for SSR + auth + D1.

## 9. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `EPERM: operation not permitted, symlink` | OpenNext on Windows without symlink privilege | Run `npm run build:worker` (it invokes the dereference script); otherwise build on Linux/CI or WSL2 |
| `no such table` after deploy | Migrations not applied to that D1 | Run `d1:apply:*` against the correct config |
| Login fails with provider error | Missing/wrong secret or redirect URI | `wrangler secret list`; compare callback exactly |
| `429`/`1102` under load | CPU limit or rate limit | Check Workers analytics; raise plan or optimize query |
| `D1_ERROR: no such column` | Prisma schema and D1 migration drift | Add a migration; validate on staging first |
| Provider link migration 0003 fails on unique index | Existing user/provider duplicates | Stop; preserve a backup; investigate duplicate links and arrange account-owner-approved recovery; never auto-delete links |
| Preflight says assets incomplete | Build failed midway | Delete `.open-next`, rebuild on Linux |

## 10. Documentation map

- `README.md` — project overview and local development.
- `docs/MIGRATION-LOG.md` — what changed in each phase, with rollback notes.
- `CLOUDFLARE-STAGING-POC.md` — historical staging proof-of-concept notes.
- `SECURITY-LAUNCH-PLAN.md` — historical launch review (superseded by the current audit).
