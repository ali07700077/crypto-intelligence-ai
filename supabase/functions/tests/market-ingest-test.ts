import { assertEquals, assertThrows } from "jsr:@std/assert@1";
import { boundedQuery, finiteNumber, normalizePair, normalizePayload } from "../market-ingest/core.ts";

Deno.test("boundedQuery defaults to USDT", () => {
  assertEquals(boundedQuery(null), "USDT");
});

Deno.test("boundedQuery rejects empty and overlong values", () => {
  assertThrows(() => boundedQuery("   "), Error, "QUERY_REQUIRED");
  assertThrows(() => boundedQuery("x".repeat(81)), Error, "QUERY_TOO_LONG");
});

Deno.test("finiteNumber rejects NaN and infinities", () => {
  assertEquals(finiteNumber("12.5"), 12.5);
  assertEquals(finiteNumber("not-a-number"), null);
  assertEquals(finiteNumber(Infinity), null);
  assertEquals(finiteNumber(null), null);
});

Deno.test("normalizePair maps valid pair and ignores unsupported chains", () => {
  const valid = normalizePair({
    chainId: "ethereum",
    pairAddress: "0xPoOl",
    dexId: "uniswap",
    baseToken: { address: "0xbase", symbol: "ABC", name: "Alpha" },
    quoteToken: { address: "0xquote", symbol: "USDC", name: "USD Coin" },
    priceUsd: "1.25",
    liquidity: { usd: 12000 },
    volume: { h24: "2500" },
    pairCreatedAt: 1700000000000,
  });
  assertEquals(valid?.assetRows.length, 2);
  assertEquals(valid?.poolRow.network_id, "ethereum");
  assertEquals(valid?.poolRow.pool_address, "0xpool");
  assertEquals(valid?.assetRows[0].address, "0xbase");
  assertEquals(valid?.poolRow.price_usd, 1.25);
  assertEquals(valid?.poolRow.liquidity_usd, 12000);
  assertEquals(normalizePair({ chainId: "unknown", pairAddress: "pool" }), null);
  assertEquals(normalizePair({ chainId: "ethereum" }), null);
});

Deno.test("normalizePayload bounds results and rejects malformed payload", () => {
  const payload = { pairs: [
    { chainId: "ethereum", pairAddress: "p1" },
    { chainId: "unknown", pairAddress: "p2" },
    { chainId: "base", pairAddress: "p3" },
  ] };
  const result = normalizePayload(payload, 1);
  assertEquals(result.result_count, 1);
  assertEquals(result.pools.length, 1);
  assertThrows(() => normalizePayload({ data: [] }));
});
