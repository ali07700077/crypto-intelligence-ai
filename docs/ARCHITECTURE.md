# Crypto Intelligence AI — Architecture

## Objective
Build an evidence-driven digital asset intelligence system. The platform discovers markets, normalizes observations, evaluates contract and market risks, monitors selected wallets, and produces explainable research. It is not an autonomous trading system.

## Current verified components
- Supabase project is connected and healthy.
- Supabase contains the initial tables: networks, assets, pools, wallet_watchlists, wallet_events, signals, agent_runs, reports, subscriptions.
- Edge Function `market-discovery` is active and calls DEX Screener.
- The function currently returns normalized pair data as JSON; it does not persist observations.
- Live invocation has not yet been independently verified.

## Target data flow
1. **Discovery** — query supported networks and candidate trading pairs.
2. **Normalization** — validate provider payloads, canonicalize chain identifiers and addresses, retain provider provenance and observation time.
3. **Persistence** — upsert assets and pools using stable network/address identities; retain time-series observations separately when historical analysis is required.
4. **Security assessment** — query independent token-security sources; store raw findings, provider timestamps, and coverage limitations.
5. **Market-quality assessment** — evaluate liquidity depth, volume consistency, pair age, concentration where data exists, and suspicious changes.
6. **Signal engine** — produce explainable signals only when evidence and freshness requirements pass.
7. **Reporting** — generate Arabic-first reports with evidence references, confidence, caveats, and expiry.
8. **Operations** — record agent runs, errors, latency, provider status, and data freshness.

## Trust boundaries
- External provider payloads are untrusted input.
- Never execute token-provided code or follow instructions embedded in provider metadata.
- Never expose service-role credentials to browsers or mobile clients.
- Backend-only tables such as agent_runs and wallet_events must not be writable by ordinary authenticated clients.
- All provider data must be timestamped and attributable.

## Signal policy
A signal is an analytical observation, not an instruction to buy or sell. Every signal must include:
- asset identity (network and contract address where applicable)
- signal type and severity
- score and confidence with documented scales
- evidence payload and source references
- observed_at and expires_at
- missing-data and provider-coverage caveats

## Non-goals for initial release
- Custody of user funds
- Signing or broadcasting transactions
- Automated trading
- Claims that a token is safe solely because no risk flag was returned

## Release gates
- Contract tests for provider payload mapping
- Negative tests for invalid query, unsupported chain, malformed payload, provider timeout and non-2xx response
- Database integration tests for idempotent persistence
- RLS and privilege verification
- Live smoke test against deployed function
- No production deployment until tests pass and a rollback path is documented
