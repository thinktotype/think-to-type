# Cloudflare deployment and operations

Status: **P0 complete — deployment foundation**. Auth is still Auth.js in P0 and is replaced by the Cloudflare-native implementation in P1. Sections marked **(P1)** will be finalized during that phase.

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

Current Auth.js (P0) callback paths:

- Google: `https://<origin>/api/auth/callback/google`
- GitHub: `https://<origin>/api/auth/callback/github`

The Cloudflare-native auth implementation (P1) uses:

- Google: `https://<origin>/api/auth/google/callback`
- GitHub: `https://<origin>/api/auth/github/callback`

Register both sets during the P1 cutover, then remove the Auth.js callbacks after staging validation. Exact redirect URI matching is required by both providers; no wildcards.

Scopes: Google `openid email profile`; GitHub `read:user user:email`. Do not request offline access or store provider tokens unless a feature needs them.

### 3.5 Turnstile

1. Create a Turnstile widget in the Cloudflare dashboard.
2. Add the staging and production hostnames.
3. Put the **site key** in `vars.TURNSTILE_SITE_KEY` and the **secret key** in the Worker secret `TURNSTILE_SECRET_KEY`.
4. Server-side verification calls `https://challenges.cloudflare.com/turnstile/v0/siteverify` and validates `success`, `hostname`, `action`, and `cstimestamp`/expiry as applicable.

The site key is public. The secret key must never appear in HTML, JS, `vars`, or logs.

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

The preflight checks both, rejects `.env`/`.git`/database files in the asset tree, validates the D1 binding, rejects placeholder IDs, rejects secret-like `vars`, and verifies Worker secret names with `wrangler secret list`.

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
2. Apply to local D1 and run the app.
3. Apply to staging and run the smoke tests.
4. Confirm the expected schema with `wrangler d1 execute ... --command "PRAGMA table_info(...)"`.
5. Only then apply to production, with approval.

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
| Preflight says assets incomplete | Build failed midway | Delete `.open-next`, rebuild on Linux |

## 10. Documentation map

- `README.md` — project overview and local development.
- `docs/MIGRATION-LOG.md` — what changed in each phase, with rollback notes.
- `CLOUDFLARE-STAGING-POC.md` — historical staging proof-of-concept notes.
- `SECURITY-LAUNCH-PLAN.md` — historical launch review (superseded by the current audit).
