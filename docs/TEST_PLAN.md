# Initial Test Plan

## A. Market discovery function
- GET with default query returns JSON.
- GET with a known search term returns a stable response envelope.
- Empty query returns HTTP 400.
- Non-GET method returns HTTP 405.
- Upstream provider non-2xx maps to HTTP 502 without leaking secrets.
- Provider timeout/network failure maps to HTTP 502.
- Malformed provider JSON is handled safely.
- Only allowlisted chain identifiers are returned.
- Missing optional provider fields remain null rather than causing runtime failure.
- Result count equals the number of returned pairs.
- Query length is bounded.

## B. Data normalization and persistence
- Chain identifiers normalize to canonical network IDs.
- Addresses are compared case-insensitively only on EVM networks; preserve case for non-EVM identifiers where required.
- Repeated ingestion of the same network/pair is idempotent.
- Provider observation time and source are retained.
- Missing contract addresses do not create false asset identities.

## C. Security and access
- anon cannot read or write private operational tables.
- authenticated users cannot read or write agent_runs or wallet_events directly.
- service_role retains backend access.
- users can only manage their own wallet watchlists.
- users can only read their own reports and subscriptions.
- public market tables expose only intentionally public fields.

## D. Signal integrity
- No positive signal without source references.
- No signal from stale observations.
- Confidence is bounded to the documented range.
- Missing security-provider coverage is represented as unknown, not safe.
- Expired signals are not presented as current.

## E. Operational observability
- Every agent run records status, start and finish times.
- Failures record a safe error summary without credentials or personal data.
- Provider latency, status and rate-limit responses are observable.

## Release rule
A test is not considered passed until it has been executed and its result captured. Planned tests must never be reported as passing tests.
