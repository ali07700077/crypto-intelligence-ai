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
  dex_id: string | null;
  liquidity_usd: number | null;
  volume_24h_usd: number | null;
  price_usd: number | null;
  created_on_chain_at: string | null;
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

export function normalizePair(pair: DexPair): { assetRows: AssetRow[]; poolRow: PoolRow } | null {
  const network = String(pair.chainId ?? "").toLowerCase();
  const poolAddress = typeof pair.pairAddress === "string" ? pair.pairAddress.trim() : "";
  if (!ALLOWED_CHAINS.has(network) || !poolAddress) return null;

  const assetRows: AssetRow[] = [];
  for (const token of [pair.baseToken, pair.quoteToken]) {
    const address = typeof token?.address === "string" ? token.address.trim() : "";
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
  const createdAt = createdMs !== null && createdMs > 0
    ? new Date(createdMs).toISOString()
    : null;

  return {
    assetRows,
    poolRow: {
      network_id: network,
      pool_address: poolAddress,
      dex_id: typeof pair.dexId === "string" ? pair.dexId.slice(0, 80) : null,
      liquidity_usd: finiteNumber(pair.liquidity?.usd),
      volume_24h_usd: finiteNumber(pair.volume?.h24),
      price_usd: finiteNumber(pair.priceUsd),
      created_on_chain_at: createdAt,
      source: "dexscreener",
    },
  };
}

export function normalizePayload(payload: unknown, limit = 100) {
  if (!payload || typeof payload !== "object" || !Array.isArray((payload as { pairs?: unknown }).pairs)) {
    throw new Error("INVALID_PROVIDER_PAYLOAD");
  }
  const pairs = (payload as { pairs: DexPair[] }).pairs;
  const normalized = pairs.map(normalizePair).filter((v): v is NonNullable<typeof v> => v !== null).slice(0, limit);
  return {
    provider: "DEX Screener",
    result_count: normalized.length,
    assets: normalized.flatMap((v) => v.assetRows),
    pools: normalized.map((v) => v.poolRow),
  };
}
