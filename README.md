# Crypto Intelligence AI

An evidence-driven digital asset intelligence platform focused on market discovery, on-chain monitoring, contract risk assessment, and explainable research.

## Current backend

- Supabase project connected.
- Edge Function: `market-discovery`.
- Market discovery provider: DEX Screener.
- Supported networks in the function: Ethereum, BNB Chain, Base, Arbitrum, Optimism, Polygon, Avalanche, Solana, and TRON.

## Engineering principles

1. Market discovery is not a token safety assessment.
2. Every observation should retain its source and observation timestamp.
3. Separate raw data ingestion, risk checks, scoring, and investment research.
4. Never generate a positive signal without traceable evidence.
5. Keep private keys, service-role credentials, and API secrets out of source control.
6. Test changes before production deployment.

## Current known limitations

- The deployed `market-discovery` function returns JSON and does not yet persist market observations.
- A live invocation of the deployed function has not yet been independently verified.
- Token security assessment and signal-generation workflows are not yet implemented.

## Planned modules

- Market discovery and normalization
- Token and contract security checks
- Liquidity and market-quality analysis
- Wallet activity monitoring
- Explainable signal engine
- Arabic research reports
- Automated tests and deployment workflow
