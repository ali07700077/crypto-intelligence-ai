import {assertEquals,assertThrows} from "jsr:@std/assert@1";
import {normalizeSecurityResponse,shouldBlockSignal} from "../contract-security/core.ts";
import {evaluateSignal} from "../signal-engine/core.ts";
const good=normalizeSecurityResponse({status:"passed",risk_score:15,confidence:90,evidence:{provider:"unit"}});
Deno.test("security schema rejects malformed scores and evidence",()=>{assertEquals(good.status,"passed");assertThrows(()=>normalizeSecurityResponse({status:"passed",risk_score:101,confidence:90,evidence:{}}));assertThrows(()=>normalizeSecurityResponse({status:"passed",risk_score:1,confidence:90}));});
Deno.test("security gate blocks failed and low confidence",()=>{assertEquals(shouldBlockSignal(good),false);assertEquals(shouldBlockSignal({...good,status:"failed"}),true);assertEquals(shouldBlockSignal({...good,confidence:20}),true);});
Deno.test("risk engine blocks missing or incomplete market data",()=>{assertEquals(evaluateSignal(null,good).eligible,false);assertEquals(evaluateSignal({price_usd:1,liquidity_usd:null,volume_24h_usd:2000,price_change_24h_pct:2,observed_at:new Date().toISOString()},good).reason,"INCOMPLETE_MARKET_DATA");});
Deno.test("risk engine emits only after all gates pass",()=>{const r=evaluateSignal({price_usd:1,liquidity_usd:50000,volume_24h_usd:20000,price_change_24h_pct:5,observed_at:new Date().toISOString()},good);assertEquals(r.eligible,true);if(r.eligible){assertEquals(r.risk_score,15);assertEquals(r.confidence,85);}});
