import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { boundedQuery, normalizePayload } from "./core.ts";

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, apikey, content-type, x-client-info",
  "access-control-allow-methods": "GET, OPTIONS",
  "content-type": "application/json; charset=utf-8",
  "vary": "origin",
};

function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, ...extra } });
}

async function upsertRows(table: string, rows: unknown[], conflict: string, baseUrl: string, key: string, select = "id") {
  if (!rows.length) return [];
  const response = await fetch(
    `${baseUrl}/rest/v1/${table}?on_conflict=${encodeURIComponent(conflict)}&select=${encodeURIComponent(select)}`,
    {
      method: "POST",
      headers: {
        apikey: key,
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
        prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(rows),
      signal: AbortSignal.timeout(12_000),
    },
  );
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    throw new Error(`DATABASE_UPSERT_${table}_${response.status}: ${detail}`);
  }
  return await response.json();
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET") return json({ error: "METHOD_NOT_ALLOWED" }, 405);

  let query: string;
  try {
    query = boundedQuery(new URL(req.url).searchParams.get("q"));
  } catch (error) {
    const code = error instanceof Error ? error.message : "INVALID_QUERY";
    return json({ error: code }, code === "QUERY_REQUIRED" ? 400 : 422);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    console.error("market-ingest missing required Supabase runtime configuration");
    return json({ error: "SERVER_CONFIGURATION_ERROR" }, 500);
  }

  try {
    const upstream = await fetch(
      `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(query)}`,
      { headers: { accept: "application/json" }, signal: AbortSignal.timeout(10_000) },
    );
    if (!upstream.ok) {
      console.error("DEX Screener upstream status", upstream.status);
      return json({ error: "MARKET_PROVIDER_ERROR" }, 502, { "retry-after": "15" });
    }

    const observationTime = new Date();
    observationTime.setUTCSeconds(0, 0);
    const observedAt = observationTime.toISOString();
    const normalized = normalizePayload(await upstream.json(), 100);
    normalized.pools.forEach((pool) => {
      pool.observed_at = observedAt;
    });
    const uniqueAssets = Array.from(
      new Map(normalized.assets.map((a) => [`${a.network_id}:${a.address}:${a.source}`, a])).values(),
    );
    const storedAssets = await upsertRows(
      "assets", uniqueAssets, "network_id,address,source", supabaseUrl, serviceKey, "id,network_id,address",
    );
    const assetIds = new Map(
      storedAssets.map((asset: { id: string; network_id: string; address: string }) => [
        `${asset.network_id}:${asset.address}`,
        asset.id,
      ]),
    );
    const poolsWithAssetLinks = normalized.pools.map((pool) => {
      const { base_asset_address, quote_asset_address, ...poolFields } = pool;
      return {
        ...poolFields,
        base_asset_id: base_asset_address
          ? assetIds.get(`${pool.network_id}:${base_asset_address}`) ?? null
          : null,
        quote_asset_id: quote_asset_address
          ? assetIds.get(`${pool.network_id}:${quote_asset_address}`) ?? null
          : null,
      };
    });
    const storedPools = await upsertRows(
      "pools",
      poolsWithAssetLinks,
      "network_id,pool_address,source",
      supabaseUrl,
      serviceKey,
    );
    const observations = normalized.pools.map((pool) => ({
      network_id: pool.network_id,
      pool_address: pool.pool_address,
      source: pool.source,
      price_usd: pool.price_usd,
      liquidity_usd: pool.liquidity_usd,
      volume_24h_usd: pool.volume_24h_usd,
      price_change_24h_pct: pool.price_change_24h_pct,
      observed_at: observedAt,
    }));
    const storedObservations = await upsertRows(
      "pool_observations",
      observations,
      "network_id,pool_address,source,observed_at",
      supabaseUrl,
      serviceKey,
    );

    return json({
      provider: normalized.provider,
      query,
      discovered_pairs: normalized.result_count,
      unique_assets_upserted: storedAssets.length,
      pools_upserted: storedPools.length,
      observations_upserted: storedObservations.length,
      observed_at: observedAt,
      persistence: "upserted",
    }, 200, { "cache-control": "no-store" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    console.error("market-ingest failed", message.slice(0, 300));
    return json({ error: "INGESTION_FAILED" }, 502);
  }
});
