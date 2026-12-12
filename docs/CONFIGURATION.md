# Configuration and Deployment

## Runtime configuration
The deployed Supabase Edge Function runtime supplies:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

The service-role key is used only server-side by `market-ingest`. Never copy it into a browser, Android app, GitHub file, issue, or log.

## Function
- Name: `market-ingest`
- Method: GET
- Query: `q` (defaults to USDT; maximum 80 characters)
- JWT verification: enabled
- Upstream: DEX Screener search endpoint
- Persistence: PostgREST upsert into `assets` and `pools`
- Idempotency: unique constraints on (network_id,address,source) and (network_id,pool_address,source)

## Deploy
Deploy only after the Deno tests and type checks pass. The Supabase project currently has no recorded migration history, so schema reconciliation must be completed before applying a baseline migration.

## Smoke test
Use a valid Supabase user JWT or the project's approved authenticated test client:
`GET https://<project-ref>.supabase.co/functions/v1/market-ingest?q=USDT`

Expected success response includes `persistence: "upserted"`, counts, and `observed_at`. Do not expose JWTs or service keys in shell history or screenshots.

## Known operational caveats
- Provider search results are discovery candidates, not a token safety verdict.
- This first ingestion pass stores current pool state, not a full historical time series.
- Partial persistence can occur if asset upsert succeeds but pool upsert fails; retries are safe because both writes are idempotent.
- Configure monitoring and a bounded schedule before automated recurring ingestion.
