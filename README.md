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
npm run d1:apply:local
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

- Sessions are server-issued; secrets never reach the browser bundle.
- All mutations are authorized server-side and scoped to the authenticated user.
- Turnstile, rate limiting, server-validated score challenges, CSP, and D1 indexing are implemented in the hardening phases (see `docs/MIGRATION-LOG.md`).
- Report security issues privately to the maintainers; do not open a public issue with exploit details.

## Cost

The baseline target is the Cloudflare Workers Paid plan ($5/month) because the Workers Free CPU limit (10 ms/request) is too tight for SSR + auth + D1. D1 and static-asset requests have generous included allowances. Measured estimates and assumptions live in `docs/CLOUDFLARE.md`.
