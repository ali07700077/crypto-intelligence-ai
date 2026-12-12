# Deployment configuration

Create these GitHub Actions repository secrets (Settings → Secrets and variables → Actions):
- SUPABASE_ACCESS_TOKEN: Supabase personal access token for CLI deployment.
- SUPABASE_PROJECT_REF: target project reference.
- SUPABASE_URL: project API URL.
- SUPABASE_ANON_KEY: public anon key used only to invoke the JWT-protected Edge Function.
- SUPABASE_SERVICE_ROLE_KEY: server-side verification key used by the smoke test; never expose in logs or client apps.

Optional contract scanner secrets, configured in Supabase Edge Function secrets (not GitHub):
- CONTRACT_SECURITY_API_URL: endpoint implementing the normalized response contract documented below.
- CONTRACT_SECURITY_API_KEY: optional bearer credential.

The provider adapter must return JSON fields: status (passed|flagged|failed), risk_score (0..100), confidence (0..100), evidence (object), plus optional liquidity_usd, owner_can_mint, owner_can_pause, owner_can_blacklist, buy_tax_pct, sell_tax_pct. Unknown/unavailable providers fail closed. Do not point this variable at a raw vendor endpoint unless an adapter translates its response to this contract.

The workflow runs formatting, type checks and Deno unit tests on pushes and pull requests. On pushes to main only, it deploys the three new functions and runs two authenticated HTTP invocations plus direct PostgREST verification. JWT verification remains enabled. The existing market-discovery function is not redeployed or modified.

Note: the first live smoke test verifies market-ingest and persisted market rows. A configured security provider is required before contract-security can produce eligible scans; without it the scanner returns a fail-closed 503 and signal-engine will not generate signals.
