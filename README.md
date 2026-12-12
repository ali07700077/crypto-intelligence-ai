# Crypto Intelligence AI

Evidence-driven digital asset intelligence platform for market discovery, on-chain monitoring, contract risk assessment, explainable signals, and research reporting.

## Web dashboard

The first Arabic RTL dashboard is implemented with Next.js App Router.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Copy `.env.example` to `.env.local` when configuring the public Supabase connection. Only use the project URL and anon/publishable key in browser-facing configuration. Never expose the service-role key to the browser.

## Current dashboard status

- Responsive Arabic RTL application shell and dark institutional dashboard.
- Market, liquidity, asset, signal, network, and AI-agent overview panels.
- Explicit setup-state labels: metrics remain empty until verified live data is connected.
- Dashboard is a UI foundation; it does not claim that live market data, contract scanning, or AI agents are already operational.

## Backend

Supabase Edge Functions and migrations are under `supabase/`. See `docs/ARCHITECTURE.md`, `docs/CONFIGURATION.md`, and `docs/DEPLOYMENT.md`.

## Engineering principles

1. Market discovery is not a token safety assessment.
2. Every observation retains its source and observation timestamp.
3. Separate ingestion, risk checks, scoring, and investment research.
4. Never produce a positive signal without traceable evidence.
5. Keep service-role credentials and API secrets out of source control.
6. A signal is an analytical observation, not a buy/sell instruction.
