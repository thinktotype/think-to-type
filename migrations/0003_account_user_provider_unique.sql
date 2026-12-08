-- Enforce the existing account-linking policy: one identity per provider per user.
-- This index intentionally fails if duplicate links exist; it does not delete or
-- detach accounts. Operators must run the duplicate preflight documented in
-- docs/CLOUDFLARE.md before applying this migration to a populated database.
CREATE UNIQUE INDEX "Account_userId_provider_key" ON "Account"("userId", "provider");
