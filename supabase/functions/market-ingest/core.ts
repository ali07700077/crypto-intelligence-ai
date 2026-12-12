export const ALLOWED_CHAINS = new Set([
  "ethereum", "bsc", "base", "arbitrum", "optimism",
  "polygon", "avalanche", "solana", "tron",
]);

export type DexPair = {
  chainId?: unknown;
  dexId?: unknown;
  pairAddress?: unknown;
  baseToken?: { address?: unknown; symbol?: unknown; name?: unknown };
  quoteToken?: { address?: unknown; symbol?: unknown; name?: unknown };
  priceUsd?: unknown;
  liquidity?: { usd?: unknown };
  volume?: { h24?: unknown };
  priceChange?: { h24?: unknown };
  pairCreatedAt?: unknown;
  url?: unknown;
};

export type AssetRow = {
  network_id: string;
  address: string;
  symbol: string;
  name: string | null;
  source: "dexscreener";
  metadata: Record<string, unknown>;
};

export type PoolRow = {
  network_id: string;
  pool_address: string;
  base_asset_address: string | null;
  quote_asset_address: string | null;
  dex_id: string | null;
  liquidity_usd: number | null;
  volume_24h_usd: number | null;
  price_usd: number | null;
  price_change_24h_pct: number | null;
  created_on_chain_at: string | null;
  observed_at: string;
  source: "dexscreener";
};

export function boundedQuery(raw: string | null): string {
  const query = (raw ?? "USDT").trim();
  if (!query) throw new Error("QUERY_REQUIRED");
  if (query.length > 80) throw new Error("QUERY_TOO_LONG");
  return query;
}

export function finiteNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

const EVM_CHAINS = new Set(["ethereum", "bsc", "base", "arbitrum", "optimism", "polygon", "avalanche"]);

function canonicalAddress(network: string, address: string): string {
  return EVM_CHAINS.has(network) ? address.toLowerCase() : address;
}

export function normalizePair(
  pair: DexPair,
  observedAt = new Date().toISOString(),
): { assetRows: AssetRow[]; poolRow: PoolRow } | null {
  const network = String(pair.chainId ?? "").toLowerCase();
  const rawPoolAddress = typeof pair.pairAddress === "string" ? pair.pairAddress.trim() : "";
  const poolAddress = rawPoolAddress ? canonicalAddress(network, rawPoolAddress) : "";
  if (!ALLOWED_CHAINS.has(network) || !poolAddress) return null;

  const assetRows: AssetRow[] = [];
  for (const token of [pair.baseToken, pair.quoteToken]) {
    const rawAddress = typeof token?.address === "string" ? token.address.trim() : "";
    const address = rawAddress ? canonicalAddress(network, rawAddress) : "";
    if (!address) continue;
    assetRows.push({
      network_id: network,
      address,
      symbol: typeof token?.symbol === "string" ? token.symbol.slice(0, 32) : "UNKNOWN",
      name: typeof token?.name === "string" ? token.name.slice(0, 128) : null,
      source: "dexscreener",
      metadata: {},
    });
  }

  const createdMs = finiteNumber(pair.pairCreatedAt);
  const createdDate = createdMs !== null && createdMs > 0 && createdMs <= 8.64e15
    ? new Date(createdMs)
    : null;
  const createdAt = createdDate && Number.isFinite(createdDate.getTime())
    ? createdDate.toISOString()
    : null;

  return {
    assetRows,
    poolRow: {
      network_id: network,
      pool_address: poolAddress,
      base_asset_address: typeof pair.baseToken?.address === "string" ? canonicalAddress(network, pair.baseToken.address.trim()) : null,
      quote_asset_address: typeof pair.quoteToken?.address === "string" ? canonicalAddress(network, pair.quoteToken.address.trim()) : null,
      dex_id: typeof pair.dexId === "string" ? pair.dexId.slice(0, 80) : null,
      liquidity_usd: finiteNumber(pair.liquidity?.usd),
      volume_24h_usd: finiteNumber(pair.volume?.h24),
      price_usd: finiteNumber(pair.priceUsd),
      price_change_24h_pct: finiteNumber(pair.priceChange?.h24),
      created_on_chain_at: createdAt,
      observed_at: observedAt,
      source: "dexscreener",
    },
  };
}

export function normalizePayload(payload: unknown, limit = 100) {
  if (!payload || typeof payload !== "object" || !Array.isArray((payload as { pairs?: unknown }).pairs)) {
    throw new Error("INVALID_PROVIDER_PAYLOAD");
  }
  const pairs = (payload as { pairs: DexPair[] }).pairs;
  const safeLimit = Number.isInteger(limit) ? Math.min(Math.max(limit, 0), 100) : 100;
  const normalized = pairs.slice(0, safeLimit).map((pair) => normalizePair(pair)).filter((v) => v !== null);
  return {
    provider: "DEX Screener",
    result_count: normalized.length,
    assets: normalized.flatMap((v) => v.assetRows),
    pools: normalized.map((v) => v.poolRow),
  };
}
