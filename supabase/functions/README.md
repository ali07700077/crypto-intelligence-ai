# Supabase Edge Functions

## Runtime
Deno 2.1.4 is pinned in GitHub Actions. Shared compiler and formatter settings live in `deno.json`.

## Functions
- `market-ingest`: authenticated GET; discovers DEX Screener pairs, upserts assets and pools, then records minute-bucketed observations.
- `contract-security`: authenticated POST; calls the configured normalized security-provider adapter and stores a contract scan. Missing or invalid provider results fail closed.
- `signal-engine`: authenticated POST; reads only stored market and contract-security evidence. It creates a candidate signal only when required fields, market thresholds, security status, risk and confidence gates all pass.

## Security provider contract
Set `CONTRACT_SECURITY_API_URL` and optionally `CONTRACT_SECURITY_API_KEY` as Supabase Edge Function secrets. The URL must implement the normalized response contract in `docs/DEPLOYMENT.md`; vendor APIs require a server-side adapter. No unverified vendor response is interpreted as a pass.

## Local checks
```sh
deno fmt supabase/functions
deno fmt --check supabase/functions
deno check supabase/functions/market-ingest/index.ts
deno check supabase/functions/contract-security/index.ts
deno check supabase/functions/signal-engine/index.ts
deno test supabase/functions/tests
```
