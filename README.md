# Think to Type

A typing practice application built with Next.js 16 and deployed **entirely on Cloudflare**.

## Architecture

| Layer | Service |
|---|---|
| SSR, route handlers, APIs | Cloudflare Workers via `@opennextjs/cloudflare` |
| Static assets / CDN | Cloudflare Workers Static Assets (Cloudflare edge) |
| Relational database | Cloudflare D1 (SQLite) |
| ORM | Prisma 5 + `@prisma/adapter-d1` |
| Cache / temporary data | Cloudflare KV (when a binding is configured) |
| Backups / object storage | Cloudflare R2 (Phase 11) |
| Bot protection | Cloudflare Turnstile |
| CLI / deployments | Wrangler |
| DNS, TLS, WAF | Cloudflare |

There is **no Firebase, Supabase, Vercel, Google Cloud Run, or external hosting/database fallback** in this repository. The obsolete `legacy/` Firebase static site was archived outside the project on 2026-11-13; it is recoverable from Git history and the archive path documented in the migration log.

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars   # PowerShell: Copy-Item .dev.vars.example .dev.vars
npm run dev                      # Next.js dev server (Node + local SQLite)
```

For the Wrangler/Workerd runtime with a local D1 binding:

```bash
npm run d1:apply:local -- --persist-to ./.wrangler/codex-local-d1
npm run dev:cloudflare           # Next dev with Wrangler platform proxy
# or build and preview the packaged Worker (Linux/WSL recommended)
npm run build:worker
npm run preview:worker
```

## Configuration

| File | Committed? | Purpose |
|---|---|---|
| `wrangler.dev.jsonc` | Yes | Local development, local-only D1 |
| `wrangler.staging.jsonc` | **No** (gitignored) | Staging Worker + staging D1 |
| `wrangler.production.jsonc` | **No** (gitignored) | Production Worker + production D1 |
| `*.jsonc.example` | Yes | Templates with explicit `REPLACE_WITH_*` placeholders |
| `.dev.vars` | **No** (gitignored) | Local secrets |
| `.dev.vars.example` | Yes | Names only, no values |

Never put credentials in `vars`, source files, `NEXT_PUBLIC_*` variables, or committed JSONC. Use `wrangler secret put` and `wrangler secret list`.

## Deployment

See [`docs/CLOUDFLARE.md`](docs/CLOUDFLARE.md) for the full pipeline, secret rotation, migrations, rollback, and recovery.

The short version:

```bash
npm run build:worker:staging
npm run preflight:staging
npm run deploy:staging
```

Production additionally requires explicit confirmation:

```bash
$env:CONFIRM_PRODUCTION = "think-to-type-production"   # PowerShell
npm run build:worker:production
npm run preflight:production
npm run deploy:production
```

## Security

- Google and GitHub OAuth use server-side validation, PKCE/state/nonce checks, and D1-backed hashed opaque sessions; secrets never reach the browser bundle.
- Protected mutations are authorized server-side and scoped to the authenticated user.
- Turnstile is verified server-side; D1-backed rate limits use only validated `CF-Connecting-IP` and fail closed when D1 is unavailable.
- Authenticated practice uses a server-issued, expiring, single-use challenge. The server derives score metrics and achievements from the issued prompt and final typed text; browser automation remains possible.
- Profile history is cursor-paginated; public rankings return only each account’s best verified result and are rate limited.
- Unknown routes have a branded noindex 404; unexpected rendering failures show a generic retry screen without stack or error-message details. Repository, environment, backup, and common admin-probe paths are rejected with a generic no-store 404.
- Cloudflare runs the Worker before static asset resolution for sensitive path patterns, and preflight rejects repository metadata, project config, environment, database, backup, and admin-path assets.
- A restrictive Content-Security-Policy-Report-Only header is active. It does not block resources; review browser console reports before any enforcement change.
- Security remediation is local-only until isolated Worker validation and staging checks are complete. See `docs/CLOUDFLARE.md` and `docs/MIGRATION-LOG.md`.
- Report security issues privately to the maintainers; do not open a public issue with exploit details.

## Cost

The baseline target is the Cloudflare Workers Paid plan ($5/month) because the Workers Free CPU limit (10 ms/request) is too tight for SSR + auth + D1. D1 and static-asset requests have generous included allowances. Measured estimates and assumptions live in `docs/CLOUDFLARE.md`.
