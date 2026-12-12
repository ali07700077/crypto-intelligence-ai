import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const ALLOWED_CHAINS = new Set([
  "ethereum", "bsc", "base", "arbitrum", "optimism",
  "polygon", "avalanche", "solana", "tron"
]);

Deno.serve(async (req: Request) => {
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "content-type": "application/json" }
    });
  }

  const url = new URL(req.url);
  const query = (url.searchParams.get("q") ?? "USDT").trim().slice(0, 80);
  if (!query) {
    return new Response(JSON.stringify({ error: "Provide q search term" }), {
      status: 400,
      headers: { "content-type": "application/json" }
    });
  }

  try {
    const upstream = await fetch(
      "https://api.dexscreener.com/latest/dex/search?q=" + encodeURIComponent(query),
      { headers: { "accept": "application/json" } }
    );
    if (!upstream.ok) {
      return new Response(JSON.stringify({
        error: "Market data provider returned an error",
        provider_status: upstream.status
      }), {
        status: 502,
        headers: { "content-type": "application/json" }
      });
    }

    const payload = await upstream.json();
    const pairs = (Array.isArray(payload.pairs) ? payload.pairs : [])
      .filter((p: any) => ALLOWED_CHAINS.has(String(p.chainId ?? "").toLowerCase()))
      .map((p: any) => ({
        chain_id: p.chainId,
        dex_id: p.dexId,
        pair_address: p.pairAddress,
        base_token: p.baseToken,
        quote_token: p.quoteToken,
        price_usd: p.priceUsd ?? null,
        liquidity_usd: p.liquidity?.usd ?? null,
        volume_24h_usd: p.volume?.h24 ?? null,
        price_change_24h_pct: p.priceChange?.h24 ?? null,
        pair_created_at: p.pairCreatedAt ?? null,
        pair_url: p.url ?? null
      }));

    return new Response(JSON.stringify({
      provider: "DEX Screener",
      query,
      result_count: pairs.length,
      supported_chains: [...ALLOWED_CHAINS],
      pairs
    }), {
      headers: {
        "content-type": "application/json",
        "cache-control": "public, max-age=30"
      }
    });
  } catch (_error) {
    return new Response(JSON.stringify({ error: "Unable to fetch market data" }), {
      status: 502,
      headers: { "content-type": "application/json" }
    });
  }
});