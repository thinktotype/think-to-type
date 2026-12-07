# Security Policy

## Reporting a Vulnerability

Please **do not** open a public GitHub issue with exploit details, secret leaks, or attack payloads.

Instead, report security vulnerabilities privately to the project maintainers using GitHub **Private Vulnerability Reporting** (under the repository's **Security -> Advisories** tab).

Include as much detail as possible:
- Affected route, module, or file path
- Steps to reproduce or proof of concept
- Potential impact and suggested remediation (if known)

## Protected Security Boundaries

Pull requests modifying any of the following areas require explicit maintainer (`CODEOWNERS`) review and full test verification:
- Authentication, OAuth/OIDC, sessions, and cookies (`src/lib/auth/**`, `src/app/api/auth/**`)
- Edge path guards and CSP headers (`src/middleware.ts`, `src/lib/security/**`, `next.config.ts`)
- Authoritative typing score and challenge APIs (`src/lib/typing/**`, `src/app/api/scores/**`, `src/app/api/typing/**`)
- Database schemas, D1 migrations, and deployment preflight (`prisma/**`, `scripts/**`, `.github/**`)
